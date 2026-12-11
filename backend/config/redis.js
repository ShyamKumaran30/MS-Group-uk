const Redis = require('ioredis');
const config = require('./env');

/**
 * In-memory TTL fallback used only when REDIS_URL is unconfigured or unreachable
 * during standalone local development. In 15-node production, Nodes 12-13 handle all state.
 */
class InMemoryCacheFallback {
  constructor() {
    this.store = new Map();
    this.listeners = new Map();
  }

  async get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key, value, mode, ttlSeconds) {
    const expiresAt = mode === 'EX' && ttlSeconds ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { value, expiresAt });
    return 'OK';
  }

  async publish(channel, message) {
    const handlers = this.listeners.get(channel) || [];
    handlers.forEach((fn) => fn(channel, message));
    return handlers.length;
  }
}

let redisClient = null;
let redisConnected = false;
const fallbackStore = new InMemoryCacheFallback();

function initRedis() {
  if (!config.redisUrl) {
    return null;
  }
  if (redisClient) return redisClient;

  redisClient = new Redis(config.redisUrl, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    retryStrategy(times) {
      if (times > 3) return null; // Stop retrying in standalone dev
      return Math.min(times * 250, 1500);
    },
    lazyConnect: true,
  });

  redisClient.on('ready', () => {
    redisConnected = true;
    console.log(`[${config.nodeId}] Connected to Redis Cluster`);
  });

  redisClient.on('error', (err) => {
    if (redisConnected) {
      console.warn(`[${config.nodeId}] Redis connection degraded: ${err.message}`);
    }
    redisConnected = false;
  });

  redisClient.connect().catch(() => {
    redisConnected = false;
  });

  return redisClient;
}

async function getJSON(key) {
  const client = redisConnected ? redisClient : fallbackStore;
  const raw = await client.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function setJSON(key, value, ttlSeconds = 300) {
  const client = redisConnected ? redisClient : fallbackStore;
  await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
}

async function publishEvent(channel, payload) {
  const client = redisConnected ? redisClient : fallbackStore;
  await client.publish(channel, JSON.stringify({
    ...payload,
    emittedByNode: config.nodeId,
    timestamp: new Date().toISOString(),
  }));
}

function getRedisStatus() {
  return {
    mode: redisConnected ? 'redis-cluster' : 'in-memory-fallback',
    connected: redisConnected,
    configured: Boolean(config.redisUrl),
  };
}

module.exports = {
  initRedis,
  getRawClient: () => (redisConnected ? redisClient : null),
  getJSON,
  setJSON,
  publishEvent,
  getRedisStatus,
};
