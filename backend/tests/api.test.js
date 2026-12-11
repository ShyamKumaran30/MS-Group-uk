const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');

let server;
let baseUrl;

describe('MS Group UK Stateless Core API', () => {
  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns node telemetry and cluster architecture', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-served-by-node'));
    const body = await res.json();
    assert.equal(body.status, 'healthy');
    assert.equal(body.clusterArchitecture.totalNodes, 15);
    assert.ok(body.node.nodeId);
    assert.ok(typeof body.metrics.uptimeSeconds === 'number');
  });

  it('GET /api/locations returns Dosa Corner Dudley, Birmingham Chicken Shops, and Party Halls', async () => {
    const res = await fetch(`${baseUrl}/api/locations`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.count >= 6);
    const slugs = body.locations.map((v) => v.slug);
    assert.ok(slugs.includes('dosa-corner-dudley'));
    assert.ok(slugs.includes('ms-chicken-alum-rock'));
    assert.ok(slugs.includes('sovereign-ballroom-dudley'));
  });

  it('POST /api/catering-quote calculates dynamic 5-cuisine per-head pricing', async () => {
    const res = await fetch(`${baseUrl}/api/catering-quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestCount: 250,
        selectedCuisines: ['indian', 'turkish', 'british'],
        selectedDishIds: ['in-1', 'tr-2', 'uk-1'],
        serviceTier: 'silver_service',
        liveStationIds: ['dosa-station'],
      }),
    });
    assert.equal(res.status, 201);
    const quote = await res.json();
    assert.ok(quote.quoteReference.startsWith('MSQ-'));
    assert.ok(quote.pricePerHeadGbp > 0);
    assert.ok(quote.totalEstimateGbp > quote.pricePerHeadGbp * 250);
    assert.equal(quote.breakdown.volumeDiscountPct, 9);
  });

  it('POST /api/bookings creates and retrieves a table reservation or event inquiry', async () => {
    const createRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingType: 'a_to_z_event',
        venueSlug: 'sovereign-ballroom-dudley',
        customerName: 'Aarav Patel',
        customerEmail: 'aarav@example.co.uk',
        customerPhone: '07700900123',
        eventDate: '2027-06-18',
        timeSlot: '18:00',
        guestCount: 400,
        cuisines: ['indian', 'african', 'british'],
        decorTheme: 'Royal Gold & Ivory Mandap',
        entertainmentOptions: ['Live Dhol & DJ', '360 Photo Booth'],
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.ok(created.booking.referenceCode.startsWith('MSE-'));

    const getRes = await fetch(`${baseUrl}/api/bookings/${created.booking.referenceCode}`);
    assert.equal(getRes.status, 200);
    const fetched = await getRes.json();
    assert.equal(fetched.booking.customerName, 'Aarav Patel');
  });
});
