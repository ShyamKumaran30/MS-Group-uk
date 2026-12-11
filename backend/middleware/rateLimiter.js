const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { getRawClient } = require('../config/redis');

/**
 * Creates a stateless distributed rate limiter backed by Redis (Nodes 12-13)
 * when available, ensuring all 6 Core API workers (Nodes 3-8) share counters.
 */
function createApiRateLimiter() {
  const client = getRawClient();

  const options = {
    windowMs: 60 * 1000, // 1 minute
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many requests across the MS Group cluster. Please retry shortly.',
    },
  };

  if (client) {
    options.store = new RedisStore({
      sendCommand: (...args) => client.call(...args),
      prefix: 'msgroup:rl:',
    });
  }

  return rateLimit(options);
}

module.exports = { createApiRateLimiter };
