const express = require('express');
const crypto = require('crypto');
const { z } = require('zod');
const { CATERING_CATALOG } = require('../db/seedData');
const { saveCateringQuote } = require('../db/pool');
const { getJSON, setJSON, publishEvent } = require('../config/redis');
const config = require('../config/env');

const router = express.Router();

const quoteSchema = z.object({
  guestCount: z.number().int().min(20).max(5000),
  selectedCuisines: z.array(z.enum(['british', 'indian', 'african', 'chinese', 'turkish'])).min(1),
  selectedDishIds: z.array(z.string()).default([]),
  serviceTier: z.enum(['buffet', 'silver_service', 'royal_live']).default('buffet'),
  liveStationIds: z.array(z.string()).default([]),
  customerEmail: z.string().email().optional().or(z.literal('')),
});

function getVolumeDiscountRate(guestCount) {
  if (guestCount >= 500) return 0.14;
  if (guestCount >= 250) return 0.09;
  if (guestCount >= 120) return 0.05;
  return 0;
}

/**
 * GET /api/catering-quote/catalog
 * Returns the 5 global cuisines, dishes, service tiers, and live stations.
 */
router.get('/catalog', async (req, res, next) => {
  try {
    const cacheKey = 'msgroup:catering:catalog';
    const cached = await getJSON(cacheKey);
    if (cached) {
      return res.json({
        source: 'redis-cache',
        servedByNode: config.nodeId,
        catalog: cached,
      });
    }

    await setJSON(cacheKey, CATERING_CATALOG, 600);
    return res.json({
      source: 'catalog-seed',
      servedByNode: config.nodeId,
      catalog: CATERING_CATALOG,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/catering-quote
 * Stateless dynamic multi-cuisine catering calculator & quote generator.
 */
router.post('/', async (req, res, next) => {
  try {
    const parsed = quoteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid catering configuration payload',
        details: parsed.error.flatten(),
        servedByNode: config.nodeId,
      });
    }

    const { guestCount, selectedCuisines, selectedDishIds, serviceTier, liveStationIds, customerEmail } = parsed.data;

    const cuisineMap = new Map(CATERING_CATALOG.cuisines.map((c) => [c.id, c]));
    const activeCuisines = selectedCuisines.map((id) => cuisineMap.get(id)).filter(Boolean);

    // Base per-head average across selected global cuisines + fusion complexity fee for multi-cuisine spreads
    const avgCuisineBase =
      activeCuisines.reduce((sum, c) => sum + c.basePerHeadGbp, 0) / activeCuisines.length;
    const multiCuisinePremium = Math.max(0, activeCuisines.length - 1) * 2.5;

    // Dish surcharges
    const allDishes = activeCuisines.flatMap((c) => c.dishes);
    const chosenDishes = allDishes.filter((d) => selectedDishIds.includes(d.id));
    const dishSurchargePerHead = chosenDishes.reduce((sum, d) => sum + d.surchargeGbp, 0);

    // Service tier
    const tier = CATERING_CATALOG.serviceTiers.find((t) => t.id === serviceTier) || CATERING_CATALOG.serviceTiers[0];

    // Live stations
    const stations = CATERING_CATALOG.liveStations.filter((s) => liveStationIds.includes(s.id));
    const stationPerHead = stations.reduce((sum, s) => sum + s.perHeadGbp, 0);
    const stationFlatTotal = stations.reduce((sum, s) => sum + s.flatFeeGbp, 0);

    const grossPerHead = (avgCuisineBase + multiCuisinePremium + dishSurchargePerHead) * tier.multiplier + tier.perHeadAddGbp + stationPerHead;
    const discountRate = getVolumeDiscountRate(guestCount);
    const netPerHead = Number((grossPerHead * (1 - discountRate)).toFixed(2));
    const totalEstimateGbp = Number((netPerHead * guestCount + stationFlatTotal).toFixed(2));

    const quoteReference = `MSQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const quoteRecord = {
      quoteReference,
      guestCount,
      selectedCuisines,
      selectedDishes: chosenDishes.map((d) => ({ id: d.id, name: d.name, course: d.course })),
      serviceTier: tier.id,
      liveStations: stations.map((s) => ({ id: s.id, name: s.name })),
      breakdown: {
        avgCuisineBase: Number(avgCuisineBase.toFixed(2)),
        multiCuisinePremium,
        dishSurchargePerHead: Number(dishSurchargePerHead.toFixed(2)),
        serviceTierName: tier.name,
        stationFlatTotal,
        volumeDiscountPct: Math.round(discountRate * 100),
      },
      pricePerHeadGbp: netPerHead,
      totalEstimateGbp,
      customerEmail: customerEmail || null,
      servedByNode: config.nodeId,
      createdAt: new Date().toISOString(),
    };

    await saveCateringQuote(quoteRecord);
    await setJSON(`msgroup:quote:${quoteReference}`, quoteRecord, 3600);
    await publishEvent('msgroup:notifications', {
      type: 'CATERING_QUOTE_CREATED',
      quoteReference,
      guestCount,
      totalEstimateGbp,
    });

    return res.status(201).json(quoteRecord);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
