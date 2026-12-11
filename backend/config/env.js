const os = require('os');
require('dotenv').config();

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  realtimePort: Number(process.env.REALTIME_PORT || 4100),
  nodeId: process.env.NODE_ID || `${os.hostname()}-${process.pid}`,
  nodeRole: process.env.NODE_ROLE || 'core-api-worker',
  hostname: os.hostname(),
  redisUrl: process.env.REDIS_URL || '',
  databasePrimaryUrl: process.env.DATABASE_PRIMARY_URL || '',
  databaseReplicaUrl: process.env.DATABASE_REPLICA_URL || process.env.DATABASE_PRIMARY_URL || '',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

module.exports = config;
