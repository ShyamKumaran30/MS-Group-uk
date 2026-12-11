const { Pool } = require('pg');
const config = require('../config/env');
const { VENUES } = require('./seedData');

let primaryPool = null;
let replicaPool = null;
let dbConnected = false;

// In-memory persistence fallback for standalone dev when PostgreSQL nodes 14-15 are offline
const memoryBookings = new Map();
const memoryQuotes = new Map();

function initDatabasePools() {
  if (!config.databasePrimaryUrl) {
    return;
  }

  primaryPool = new Pool({
    connectionString: config.databasePrimaryUrl,
    max: 15,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2500,
  });

  replicaPool = new Pool({
    connectionString: config.databaseReplicaUrl,
    max: 25,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2500,
  });

  primaryPool.query('SELECT 1')
    .then(() => {
      dbConnected = true;
      console.log(`[${config.nodeId}] Connected to PostgreSQL Primary & Replica`);
    })
    .catch(() => {
      dbConnected = false;
    });
}

async function queryRead(sql, params = []) {
  if (dbConnected && replicaPool) {
    return replicaPool.query(sql, params);
  }
  return null;
}

async function queryWrite(sql, params = []) {
  if (dbConnected && primaryPool) {
    return primaryPool.query(sql, params);
  }
  return null;
}

async function getVenues({ category, city } = {}) {
  if (dbConnected && replicaPool) {
    try {
      const conditions = [];
      const values = [];
      if (category) {
        values.push(category);
        conditions.push(`category = $${values.length}`);
      }
      if (city) {
        values.push(city);
        conditions.push(`LOWER(city) = LOWER($${values.length})`);
      }
      const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const res = await replicaPool.query(`SELECT * FROM venues ${whereClause} ORDER BY name ASC`, values);
      if (res.rows.length > 0) {
        return res.rows;
      }
    } catch {
      // Fall back to seed catalog if schema hasn't been seeded yet
    }
  }

  return VENUES.filter((v) => {
    if (category && v.category !== category) return false;
    if (city && v.city.toLowerCase() !== city.toLowerCase()) return false;
    return true;
  });
}

async function getVenueBySlug(slug) {
  const all = await getVenues();
  return all.find((v) => v.slug === slug) || null;
}

async function saveBooking(booking) {
  memoryBookings.set(booking.referenceCode, booking);

  if (dbConnected && primaryPool) {
    try {
      await primaryPool.query(
        `INSERT INTO bookings (
          reference_code, booking_type, venue_slug, customer_name, customer_email,
          customer_phone, event_date, time_slot, guest_count, cuisines,
          decor_theme, entertainment_options, estimated_budget_gbp, special_requests,
          status, handled_by_node
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [
          booking.referenceCode,
          booking.bookingType,
          booking.venueSlug,
          booking.customerName,
          booking.customerEmail,
          booking.customerPhone,
          booking.eventDate,
          booking.timeSlot || null,
          booking.guestCount,
          JSON.stringify(booking.cuisines || []),
          booking.decorTheme || null,
          JSON.stringify(booking.entertainmentOptions || []),
          booking.estimatedBudgetGbp || null,
          booking.specialRequests || null,
          booking.status,
          booking.handledByNode,
        ]
      );
    } catch (err) {
      console.warn(`[${config.nodeId}] DB booking insert fallback active: ${err.message}`);
    }
  }
  return booking;
}

async function findBookingByReference(referenceCode) {
  if (memoryBookings.has(referenceCode)) {
    return memoryBookings.get(referenceCode);
  }
  if (dbConnected && replicaPool) {
    try {
      const res = await replicaPool.query('SELECT * FROM bookings WHERE reference_code = $1', [referenceCode]);
      if (res.rows[0]) return res.rows[0];
    } catch {
      return null;
    }
  }
  return null;
}

async function saveCateringQuote(quote) {
  memoryQuotes.set(quote.quoteReference, quote);
  if (dbConnected && primaryPool) {
    try {
      await primaryPool.query(
        `INSERT INTO catering_quotes (
          quote_reference, guest_count, selected_cuisines, selected_dishes,
          service_tier, live_stations, price_per_head_gbp, total_estimate_gbp, customer_email
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          quote.quoteReference,
          quote.guestCount,
          JSON.stringify(quote.selectedCuisines),
          JSON.stringify(quote.selectedDishes),
          quote.serviceTier,
          JSON.stringify(quote.liveStations),
          quote.pricePerHeadGbp,
          quote.totalEstimateGbp,
          quote.customerEmail || null,
        ]
      );
    } catch (err) {
      console.warn(`[${config.nodeId}] DB quote insert fallback active: ${err.message}`);
    }
  }
  return quote;
}

function getDatabaseStatus() {
  return {
    mode: dbConnected ? 'postgresql-primary-replica' : 'seeded-in-memory-fallback',
    connected: dbConnected,
    primaryConfigured: Boolean(config.databasePrimaryUrl),
    replicaConfigured: Boolean(config.databaseReplicaUrl),
  };
}

module.exports = {
  initDatabasePools,
  queryRead,
  queryWrite,
  getVenues,
  getVenueBySlug,
  saveBooking,
  findBookingByReference,
  saveCateringQuote,
  getDatabaseStatus,
};
