const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const config = require('./config/env');
const { initRedis } = require('./config/redis');
const { initDatabasePools } = require('./db/pool');
const { createApiRateLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const healthRoutes = require('./routes/health');
const locationsRoutes = require('./routes/locations');
const cateringRoutes = require('./routes/catering');
const bookingsRoutes = require('./routes/bookings');

function createApp() {
  initRedis();
  initDatabasePools();

  const app = express();

  // Trust NGINX Load Balancer headers (Nodes 1-2)
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(compression());
  app.use(cors({
    origin: config.clientOrigin === '*' ? true : [config.clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  }));
  app.use(express.json({ limit: '1mb' }));

  // Attach active cluster worker node ID on every response for load-balancer verification
  app.use((req, res, next) => {
    res.setHeader('X-Served-By-Node', config.nodeId);
    next();
  });

  app.use('/api', createApiRateLimiter());

  app.use('/api/health', healthRoutes);
  app.use('/api/locations', locationsRoutes);
  app.use('/api/catering-quote', cateringRoutes);
  app.use('/api/bookings', bookingsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(`[${config.nodeId}] MS Group UK Core API listening on port ${config.port} (${config.nodeRole})`);
    if (process.send) process.send('ready');
  });

  const shutdown = () => {
    console.log(`[${config.nodeId}] Graceful shutdown initiated`);
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

module.exports = { createApp };
