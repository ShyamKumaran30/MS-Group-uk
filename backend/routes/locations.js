const express = require('express');
const { getJSON, setJSON } = require('../config/redis');
const { getVenues, getVenueBySlug } = require('../db/pool');
const config = require('../config/env');

const router = express.Router();

/**
 * GET /api/locations
 * Supports filtering by ?category=restaurant|chicken_shop|party_hall and ?city=Dudley|Birmingham.
 * Cached in Redis (Nodes 12-13) for 300s to keep API workers stateless and sub-5ms.
 */
router.get('/', async (req, res, next) => {
  try {
    const { category = '', city = '' } = req.query;
    const cacheKey = `msgroup:locations:${category || 'all'}:${city || 'all'}`.toLowerCase();

    const cached = await getJSON(cacheKey);
    if (cached) {
      return res.json({
        source: 'redis-cache',
        servedByNode: config.nodeId,
        count: cached.length,
        locations: cached,
      });
    }

    const locations = await getVenues({
      category: category || undefined,
      city: city || undefined,
    });

    await setJSON(cacheKey, locations, 300);

    return res.json({
      source: 'database',
      servedByNode: config.nodeId,
      count: locations.length,
      locations,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/locations/:slug
 */
router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cacheKey = `msgroup:location:${slug}`;
    const cached = await getJSON(cacheKey);
    if (cached) {
      return res.json({
        source: 'redis-cache',
        servedByNode: config.nodeId,
        location: cached,
      });
    }

    const venue = await getVenueBySlug(slug);
    if (!venue) {
      return res.status(404).json({
        error: `Venue '${slug}' not found`,
        servedByNode: config.nodeId,
      });
    }

    await setJSON(cacheKey, venue, 300);
    return res.json({
      source: 'database',
      servedByNode: config.nodeId,
      location: venue,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
