import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, Clock, Phone, ExternalLink, CalendarCheck, Search, UtensilsCrossed } from 'lucide-react';
import { fetchLocations, submitBooking } from '../api/client';
import { FALLBACK_VENUES } from '../data/brandData';

function getVenueBanner(venue) {
  if (venue.slug.includes('dosa-corner')) {
    return {
      src: '/images/dosa-corner-platter.jpg',
      alt: 'Dosa Corner Dudley signature golden masala dosa platter',
    };
  }
  if (venue.slug.includes('sovereign-ballroom')) {
    return {
      src: '/images/ballroom-pavilion-split.jpg',
      alt: 'The Sovereign Ballroom & Sapphire Pavilion',
    };
  }
  if (venue.slug.includes('sapphire-pavilion')) {
    return {
      src: '/images/party-halls-3d-cutaway.jpg',
      alt: 'MS Group 3D Party Halls cutaway showcase',
    };
  }
  return {
    src: '/images/ms-group-quadrant-hero.jpg',
    alt: `${venue.name} dining and culinary showcase`,
  };
}

export default function VenuesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servedByNode, setServedByNode] = useState('');
  const [cityFilter, setCityFilter] = useState(searchParams.get('city') || 'All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [menuQuery, setMenuQuery] = useState('');

  const [selectedVenue, setSelectedVenue] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    eventDate: '',
    timeSlot: '19:30',
    guestCount: 4,
    specialRequests: '',
  });
  const [bookingResult, setBookingResult] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchLocations()
      .then((data) => {
        if (!active) return;
        setVenues(data.locations || FALLBACK_VENUES);
        setServedByNode(data.servedByNode || '');
      })
      .catch(() => {
        if (active) setVenues(FALLBACK_VENUES);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredVenues = useMemo(() => {
    return venues.filter((v) => {
      if (cityFilter !== 'All' && v.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
      if (categoryFilter !== 'All' && v.category !== categoryFilter) return false;
      return true;
    });
  }, [venues, cityFilter, categoryFilter]);

  async function handleReserveSubmit(e) {
    e.preventDefault();
    if (!selectedVenue) return;
    setSubmitting(true);
    setBookingError('');
    try {
      const response = await submitBooking({
        bookingType: 'table_reservation',
        venueSlug: selectedVenue.slug,
        ...bookingForm,
        guestCount: Number(bookingForm.guestCount),
      });
      setBookingResult(response);
    } catch (err) {
      setBookingError(err?.response?.data?.error || 'Could not confirm reservation. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-transparent min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-blush-200 pb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-blush-600 font-bold">
              Dudley &amp; Birmingham Locations
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-plum-950 mt-2">
              Venues, Menus &amp; Reservations
            </h1>
            <p className="text-plum-700 mt-2 max-w-2xl text-sm sm:text-base">
              From our flagship Dosa Corner in Dudley to Birmingham’s late-night chicken kitchens and
              grand party halls—browse live dishes or reserve a table instantaneously.
            </p>
          </div>

          {servedByNode && (
            <span className="self-start rounded-full border border-blush-300 bg-blush-50 px-3.5 py-1.5 text-xs text-plum-700">
              Served by cluster node: <strong className="text-flame-600">{servedByNode}</strong>
            </span>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'Dudley', 'Birmingham'].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setCityFilter(city);
                  if (city === 'All') searchParams.delete('city');
                  else searchParams.set('city', city);
                  setSearchParams(searchParams);
                }}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  cityFilter.toLowerCase() === city.toLowerCase()
                    ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-sm'
                    : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                }`}
              >
                {city === 'All' ? 'All Cities' : city}
              </button>
            ))}

            {[
              { id: 'All', label: 'All Concepts' },
              { id: 'restaurant', label: 'Dosa Corner' },
              { id: 'chicken_shop', label: 'Chicken Shops' },
              { id: 'party_hall', label: 'Party Halls' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  categoryFilter === cat.id
                    ? 'bg-gradient-to-r from-rose-600 to-flame-500 text-white shadow-sm'
                    : 'border border-pink-300 bg-pink-100 text-rose-800 hover:bg-pink-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-flame-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
              placeholder="Filter dishes (e.g. Dosa, Peri)..."
              className="w-full rounded-full border border-blush-300 bg-white pl-10 pr-4 py-2 text-xs text-plum-950 placeholder:text-plum-500 focus:outline-none focus:border-flame-500"
            />
          </div>
        </div>

        {/* Venue Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-blush-50 animate-pulse border border-blush-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredVenues.map((venue) => {
              const matchingMenu = (venue.menu || []).filter((item) =>
                !menuQuery
                  ? true
                  : `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(menuQuery.toLowerCase())
              );
              const banner = getVenueBanner(venue);

              return (
                <div key={venue.slug} className="glass-panel rounded-3xl overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative h-48 w-full overflow-hidden border-b border-blush-200">
                      <img
                        src={banner.src}
                        alt={banner.alt}
                        className="h-full w-full object-cover hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-white/95 border border-flame-300 px-3 py-1 text-xs font-bold text-flame-600 shadow-sm">
                        {venue.capacity} Covers
                      </span>
                    </div>

                    <div className="p-6 sm:p-8 space-y-4">
                      <div>
                        <span className="text-[11px] uppercase tracking-[0.2em] text-blush-600 font-bold">
                          {venue.brand} &bull; {venue.city}
                        </span>
                        <h2 className="font-serif text-2xl font-bold text-plum-950 mt-1">{venue.name}</h2>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-plum-700">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-flame-600 shrink-0 mt-0.5" />
                          <span>{venue.address}, {venue.postcode}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Phone className="w-4 h-4 text-flame-600 shrink-0 mt-0.5" />
                          <span>{venue.phone}</span>
                        </div>
                        <div className="flex items-start gap-2 sm:col-span-2">
                          <Clock className="w-4 h-4 text-blush-500 shrink-0 mt-0.5" />
                          <span>
                            Mon–Thu: {venue.openingHours?.monThu} &bull; Fri–Sat: {venue.openingHours?.friSat}
                          </span>
                        </div>
                      </div>

                      {matchingMenu.length > 0 && (
                        <div className="pt-3 border-t border-blush-200 space-y-2.5">
                          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-flame-600 font-bold">
                            <UtensilsCrossed className="w-3.5 h-3.5" />
                            Live Menu Highlights
                          </p>
                          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {matchingMenu.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-xl bg-blush-50/70 border border-blush-200 p-3 flex justify-between gap-4"
                              >
                                <div>
                                  <p className="text-sm font-semibold text-plum-950">
                                    {item.name}
                                    {item.dietaryTags?.length > 0 && (
                                      <span className="ml-2 text-[10px] text-blush-600 font-semibold">
                                        [{item.dietaryTags.join(', ')}]
                                      </span>
                                    )}
                                  </p>
                                  <p className="text-xs text-plum-700 mt-0.5">{item.description}</p>
                                </div>
                                <span className="text-sm font-bold text-flame-600 shrink-0">
                                  &pound;{Number(item.priceGbp).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 px-6 sm:px-8 pb-6 sm:pb-8 pt-2">
                    {venue.category === 'party_hall' ? (
                      <Link
                        to={`/events?venue=${venue.slug}`}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:brightness-105 transition"
                      >
                        <CalendarCheck className="w-4 h-4" />
                        Plan Event in 3D Hall
                      </Link>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVenue(venue);
                            setBookingResult(null);
                            setBookingError('');
                          }}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:brightness-105 transition"
                        >
                          <CalendarCheck className="w-4 h-4" />
                          Reserve Table
                        </button>
                        <a
                          href={venue.orderingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 px-4 py-2.5 text-xs font-semibold text-rose-800 hover:from-pink-200 hover:to-rose-200 transition"
                        >
                          Order Online
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Table Reservation Modal */}
        {selectedVenue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-950/35 backdrop-blur-sm p-4">
            <div className="glass-panel rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 bg-white">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-blush-600 font-bold">Instant Table Reservation</p>
                  <h3 className="font-serif text-2xl font-bold text-plum-950 mt-1">{selectedVenue.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVenue(null)}
                  className="text-plum-500 hover:text-flame-600 text-sm font-semibold"
                >
                  Close
                </button>
              </div>

              {bookingResult ? (
                <div className="rounded-2xl border border-flame-300 bg-flame-50 p-5 space-y-2 text-sm">
                  <p className="font-bold text-flame-700">{bookingResult.message}</p>
                  <p className="text-plum-900">
                    Reference Code:{' '}
                    <strong className="text-blush-600">{bookingResult.booking?.referenceCode}</strong>
                  </p>
                  <p className="text-xs text-plum-700">
                    Handled by node: {bookingResult.booking?.handledByNode}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReserveSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      type="text"
                      placeholder="Full Name"
                      value={bookingForm.customerName}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                      className="rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address"
                      value={bookingForm.customerEmail}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerEmail: e.target.value })}
                      className="rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="UK Mobile / Phone"
                      value={bookingForm.customerPhone}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                      className="rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                    <input
                      required
                      type="date"
                      value={bookingForm.eventDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, eventDate: e.target.value })}
                      className="rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                    <select
                      value={bookingForm.timeSlot}
                      onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                      className="rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                    >
                      <option value="13:00">13:00 Lunch</option>
                      <option value="18:30">18:30 Early Dinner</option>
                      <option value="19:30">19:30 Prime Dinner</option>
                      <option value="21:00">21:00 Late Seating</option>
                    </select>
                    <input
                      required
                      type="number"
                      min="1"
                      max="40"
                      placeholder="Guests"
                      value={bookingForm.guestCount}
                      onChange={(e) => setBookingForm({ ...bookingForm, guestCount: e.target.value })}
                      className="rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Dietary notes or celebration details (optional)"
                    value={bookingForm.specialRequests}
                    onChange={(e) => setBookingForm({ ...bookingForm, specialRequests: e.target.value })}
                    className="w-full rounded-xl border border-blush-300 bg-blush-50/40 px-3.5 py-2.5 text-sm text-plum-950"
                  />

                  {bookingError && <p className="text-xs text-blush-600 font-semibold">{bookingError}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-gradient-to-r from-flame-600 to-blush-500 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:brightness-105 disabled:opacity-60 transition"
                  >
                    {submitting ? 'Confirming...' : 'Confirm Table Reservation'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
