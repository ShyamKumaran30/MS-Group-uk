const config = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    servedByNode: config.nodeId,
  });
}

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error',
    details: err.details || undefined,
    servedByNode: config.nodeId,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
