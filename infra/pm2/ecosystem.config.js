/**
 * PM2 Process Manager Configuration — MS Group UK
 * Supports zero-downtime `pm2 reload ecosystem.config.js` across API and Real-Time nodes.
 */
module.exports = {
  apps: [
    {
      name: 'ms-group-core-api',
      script: './backend/server.js',
      instances: process.env.PM2_API_INSTANCES || 'max',
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '512M',
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 8000,
      env: {
        NODE_ENV: 'development',
        PORT: 4000,
        NODE_ROLE: 'core-api-worker',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000,
        NODE_ROLE: 'core-api-worker',
      },
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
    {
      name: 'ms-group-realtime',
      script: './backend/realtime.js',
      instances: process.env.PM2_RT_INSTANCES || 2,
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '384M',
      kill_timeout: 5000,
      env: {
        NODE_ENV: 'development',
        REALTIME_PORT: 4100,
        NODE_ROLE: 'realtime-ws-worker',
      },
      env_production: {
        NODE_ENV: 'production',
        REALTIME_PORT: 4100,
        NODE_ROLE: 'realtime-ws-worker',
      },
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
