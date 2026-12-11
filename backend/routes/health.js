const express = require('express');
const config = require('../config/env');
const { getRedisStatus } = require('../config/redis');
const { getDatabaseStatus } = require('../db/pool');

const router = express.Router();

/**
 * GET /api/health
 * Reports active worker node ID, hostname, role, uptime, and memory metrics
 * to verify load-balancing across the 15-server cluster.
 */
router.get('/', (req, res) => {
  const mem = process.memoryUsage();
  res.status(200).json({
    status: 'healthy',
    service: 'ms-group-uk-api',
    node: {
      nodeId: config.nodeId,
      hostname: config.hostname,
      role: config.nodeRole,
      pid: process.pid,
      nodeVersion: process.version,
    },
    metrics: {
      uptimeSeconds: Math.round(process.uptime()),
      rssMB: Number((mem.rss / 1024 / 1024).toFixed(2)),
      heapUsedMB: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
      heapTotalMB: Number((mem.heapTotal / 1024 / 1024).toFixed(2)),
    },
    dependencies: {
      redis: getRedisStatus(),
      database: getDatabaseStatus(),
    },
    clusterArchitecture: {
      totalNodes: 15,
      loadBalancers: 'Nodes 1-2 (NGINX)',
      coreApiWorkers: 'Nodes 3-8 (Express Stateless)',
      realtimeWorkers: 'Nodes 9-11 (Socket.io + Redis Pub/Sub)',
      cacheCluster: 'Nodes 12-13 (Redis Primary/Replica)',
      databaseCluster: 'Nodes 14-15 (PostgreSQL Primary/Replica)',
    },
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
