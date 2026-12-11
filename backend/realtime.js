const http = require('http');
const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const Redis = require('ioredis');
const config = require('./config/env');

/**
 * Nodes 9-11: Real-time Order & Event Notification Microservice.
 * Uses Socket.io + Redis Pub/Sub Adapter so all 15 cluster nodes stay synchronized.
 */
async function startRealtimeServer() {
  const httpServer = http.createServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        status: 'healthy',
        role: 'realtime-ws-worker',
        nodeId: config.nodeId,
        uptimeSeconds: Math.round(process.uptime()),
      }));
      return;
    }
    res.writeHead(200);
    res.end('MS Group UK Real-Time Notification Node');
  });

  const io = new Server(httpServer, {
    cors: {
      origin: [config.clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST'],
    },
  });

  if (config.redisUrl) {
    try {
      const pubClient = new Redis(config.redisUrl, { lazyConnect: true, maxRetriesPerRequest: 2 });
      const subClient = pubClient.duplicate();
      const channelSubscriber = pubClient.duplicate();

      await Promise.all([pubClient.connect(), subClient.connect(), channelSubscriber.connect()]);
      io.adapter(createAdapter(pubClient, subClient));

      await channelSubscriber.subscribe('msgroup:notifications');
      channelSubscriber.on('message', (channel, message) => {
        if (channel === 'msgroup:notifications') {
          try {
            const event = JSON.parse(message);
            io.emit('cluster:notification', { ...event, relayedByNode: config.nodeId });
          } catch {
            // Ignore malformed messages
          }
        }
      });

      console.log(`[${config.nodeId}] Socket.io Redis Pub/Sub Adapter attached`);
    } catch (err) {
      console.warn(`[${config.nodeId}] Starting Socket.io without Redis adapter (standalone mode): ${err.message}`);
    }
  }

  io.on('connection', (socket) => {
    socket.emit('cluster:connected', {
      nodeId: config.nodeId,
      message: 'Connected to MS Group UK real-time hospitality feed',
    });

    socket.on('venue:subscribe', (venueSlug) => {
      if (typeof venueSlug === 'string') {
        socket.join(`venue:${venueSlug}`);
      }
    });
  });

  httpServer.listen(config.realtimePort, () => {
    console.log(`[${config.nodeId}] Real-time WebSocket node listening on port ${config.realtimePort}`);
  });
}

if (require.main === module) {
  startRealtimeServer();
}

module.exports = { startRealtimeServer };
