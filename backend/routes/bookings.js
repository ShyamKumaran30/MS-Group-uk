const express = require('express');
const crypto = require('crypto');
const { z } = require('zod');
const { saveBooking, findBookingByReference } = require('../db/pool');
const { getJSON, setJSON, publishEvent } = require('../config/redis');
const config = require('../config/env');

const router = express.Router();

const bookingSchema = z.object({
  bookingType: z.enum(['table_reservation', 'party_hall_inquiry', 'a_to_z_event']),
  venueSlug: z.string().min(2).max(100),
  customerName: z.string().min(2).max(160),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(32),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  timeSlot: z.string().max(32).optional(),
  guestCount: z.number().int().min(1).max(3000),
  cuisines: z.array(z.string()).default([]),
  decorTheme: z.string().max(120).optional(),
  entertainmentOptions: z.array(z.string()).default([]),
  estimatedBudgetGbp: z.number().nonnegative().optional(),
  specialRequests: z.string().max(1000).optional(),
});

/**
 * POST /api/bookings
 * Handles restaurant table reservations (Dosa Corner / Birmingham Chicken)
 * and A-to-Z Party Hall event inquiries. Publishes real-time alerts via Redis Pub/Sub.
 */
router.post('/', async (req, res, next) => {
  try {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed for booking request',
        details: parsed.error.flatten(),
        servedByNode: config.nodeId,
      });
    }

    const payload = parsed.data;
    const prefix = payload.bookingType === 'table_reservation' ? 'MST' : 'MSE';
    const referenceCode = `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const booking = {
      referenceCode,
      ...payload,
      status: payload.bookingType === 'table_reservation' ? 'confirmed' : 'concierge_review',
      handledByNode: config.nodeId,
      createdAt: new Date().toISOString(),
    };

    await saveBooking(booking);
    await setJSON(`msgroup:booking:${referenceCode}`, booking, 3600);

    // Notify real-time WebSocket Nodes 9-11 across the cluster
    await publishEvent('msgroup:notifications', {
      type: 'NEW_BOOKING',
      referenceCode,
      bookingType: booking.bookingType,
      venueSlug: booking.venueSlug,
      guestCount: booking.guestCount,
      eventDate: booking.eventDate,
    });

    return res.status(201).json({
      message:
        booking.bookingType === 'table_reservation'
          ? 'Table reservation confirmed with MS Group UK.'
          : 'A-to-Z Event inquiry received. Our West Midlands concierge team has been alerted in real time.',
      booking,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/bookings/:reference
 */
router.get('/:reference', async (req, res, next) => {
  try {
    const { reference } = req.params;
    const cached = await getJSON(`msgroup:booking:${reference}`);
    if (cached) {
      return res.json({ source: 'redis-cache', servedByNode: config.nodeId, booking: cached });
    }

    const booking = await findBookingByReference(reference);
    if (!booking) {
      return res.status(404).json({
        error: `Booking reference '${reference}' not found`,
        servedByNode: config.nodeId,
      });
    }

    await setJSON(`msgroup:booking:${reference}`, booking, 3600);
    return res.json({ source: 'database', servedByNode: config.nodeId, booking });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
