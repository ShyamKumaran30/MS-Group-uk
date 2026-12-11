import React, { Suspense, lazy, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Crown, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import ErrorBoundary from '../components/ErrorBoundary';
import { DECOR_THEMES, ENTERTAINMENT_OPTIONS } from '../data/brandData';
import { submitBooking } from '../api/client';

const Chapter3DShowcase = lazy(() => import('../components/three/Chapter3DShowcase'));

const PARTY_HALLS = [
  { slug: 'sovereign-ballroom-dudley', name: 'The Sovereign Ballroom (Dudley)', maxGuests: 650 },
  { slug: 'sapphire-pavilion-birmingham', name: 'The Midland Sapphire Pavilion (Birmingham)', maxGuests: 450 },
  { slug: 'external-uk-marquee', name: 'External UK Marquee / Bespoke Venue', maxGuests: 1500 },
];

const VIRTUAL_3D_LAYOUTS = [
  { id: 'banquet', label: 'Banquet (650)', img: '/images/hall-banquet.jpg', desc: 'Grand chandelier ballroom' },
  { id: 'mandap', label: 'Royal Mandap', img: '/images/hall-mandap.jpg', desc: 'Golden floral mandap stage' },
  { id: 'theatre', label: 'Theatre (900)', img: '/images/hall-theatre.jpg', desc: 'Tiered gala auditorium' },
  { id: 'cocktail', label: 'Cocktail Gala', img: '/images/hall-cocktail.jpg', desc: 'Illuminated bar & band lounge' },
];

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const [floorplanLayout, setFloorplanLayout] = useState('banquet');
  const [venueViewMode, setVenueViewMode] = useState('interactive3d');
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    venueSlug: searchParams.get('venue') || 'sovereign-ballroom-dudley',
    eventDate: '',
    timeSlot: '18:00',
    guestCount: 300,
    decorTheme: DECOR_THEMES[0],
    cuisines: ['indian', 'british'],
    entertainmentOptions: ['Live Dhol & Bhangra Troupe'],
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    specialRequests: '',
  });

  function toggleArrayField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((x) => x !== value)
        : [...prev[field], value],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const response = await submitBooking({
        bookingType: 'a_to_z_event',
        ...form,
        guestCount: Number(form.guestCount),
      });
      setSubmittedBooking(response);
    } catch (err) {
      setErrorMsg(err?.response?.data?.error || 'Unable to submit inquiry. Please verify required fields.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-transparent min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-12">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-rose-600 font-bold flex items-center gap-2">
            <Crown className="w-4 h-4 text-rose-600" />
            Party Halls &amp; A-to-Z Event Concierge
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-plum-950 mt-2">
            Virtual 3D Venue &amp; Event Studio
          </h1>
          <p className="text-plum-700 mt-2 max-w-2xl text-sm sm:text-base">
            Preview our ballroom configurations in live 3D depth—Banquet, Royal Mandap, Theatre, and
            Cocktail Gala—and configure every element of your celebration from A to Z.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Virtual 3D Hall Showcase */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'interactive3d', label: 'Virtual 3D Venue' },
                { id: 'cutaway', label: '3D Party Halls Cutaway' },
                { id: 'halls', label: 'Ballroom & Pavilion' },
              ].map((view) => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setVenueViewMode(view.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    venueViewMode === view.id
                      ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-sm'
                      : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>

            {venueViewMode === 'cutaway' ? (
              <div className="rounded-2xl overflow-hidden border border-rose-200 bg-blush-50 shadow-xl">
                <img
                  src="/images/party-halls-3d-cutaway.jpg"
                  alt="MS Group 3D Party Halls — Sovereign Ballroom, Sapphire Pavilion, Private Banquet Hall"
                  className="w-full h-80 sm:h-[420px] object-cover"
                />
              </div>
            ) : venueViewMode === 'halls' ? (
              <div className="rounded-2xl overflow-hidden border border-rose-200 bg-blush-50 shadow-xl">
                <img
                  src="/images/ballroom-pavilion-split.jpg"
                  alt="The Sovereign Ballroom and Sapphire Pavilion"
                  className="w-full h-80 sm:h-[420px] object-cover"
                />
              </div>
            ) : (
              <ErrorBoundary>
                <Suspense
                  fallback={
                    <div className="h-96 rounded-2xl border border-rose-200 bg-blush-50 flex items-center justify-center text-xs uppercase tracking-widest text-rose-600 font-semibold">
                      Loading Virtual 3D Venue...
                    </div>
                  }
                >
                  <Chapter3DShowcase
                    mode="ballroom"
                    floorplanLayout={floorplanLayout}
                    heightClass="h-80 sm:h-[420px]"
                  />
                </Suspense>
              </ErrorBoundary>
            )}

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <p className="text-xs uppercase tracking-widest text-rose-600 font-bold">
                Virtual 3D Hall Configuration (Click to Preview in 3D)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {VIRTUAL_3D_LAYOUTS.map((layout) => {
                  const isActive = floorplanLayout === layout.id && venueViewMode === 'interactive3d';
                  return (
                    <button
                      key={layout.id}
                      type="button"
                      onClick={() => {
                        setFloorplanLayout(layout.id);
                        setVenueViewMode('interactive3d');
                      }}
                      className={`rounded-xl overflow-hidden border-2 text-left transition ${
                        isActive
                          ? 'border-rose-600 bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-md'
                          : 'border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-900 hover:from-pink-200 hover:to-rose-200'
                      }`}
                    >
                      <img
                        src={layout.img}
                        alt={layout.label}
                        className="h-14 w-full object-cover"
                      />
                      <div className="p-2">
                        <p className="text-[11px] font-bold leading-tight">{layout.label}</p>
                        <p className={`text-[10px] mt-0.5 ${isActive ? 'text-pink-100' : 'text-rose-700'}`}>
                          {layout.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Multi-Step A-to-Z Event Wizard */}
          <div className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-rose-200 pb-4">
              <h2 className="font-serif text-2xl font-bold text-plum-950">A-to-Z Event Inquiry Wizard</h2>
              <span className="text-xs font-bold text-rose-700 bg-rose-100 border border-rose-300 rounded-full px-3 py-1">
                Step {step} of 4
              </span>
            </div>

            {submittedBooking ? (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-6 space-y-3">
                <div className="flex items-center gap-2 text-rose-700 font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{submittedBooking.message}</span>
                </div>
                <p className="text-sm text-plum-950">
                  Event Reference:{' '}
                  <strong className="text-rose-600">{submittedBooking.booking?.referenceCode}</strong>
                </p>
                <p className="text-xs text-plum-700">
                  Dispatched via node {submittedBooking.booking?.handledByNode} &bull; Live alert published to concierge cluster.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedBooking(null);
                    setStep(1);
                  }}
                  className="mt-2 rounded-full border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 px-4 py-2 text-xs font-semibold text-rose-800"
                >
                  Plan Another Celebration
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-plum-700 font-semibold mb-2">
                        Select Venue
                      </label>
                      <select
                        value={form.venueSlug}
                        onChange={(e) => setForm({ ...form, venueSlug: e.target.value })}
                        className="w-full rounded-xl border border-rose-300 bg-blush-50 px-4 py-3 text-sm text-plum-950"
                      >
                        {PARTY_HALLS.map((hall) => (
                          <option key={hall.slug} value={hall.slug}>
                            {hall.name} — Up to {hall.maxGuests} guests
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-plum-700 font-semibold mb-2">
                          Preferred Date
                        </label>
                        <input
                          required
                          type="date"
                          value={form.eventDate}
                          onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                          className="w-full rounded-xl border border-rose-300 bg-blush-50 px-4 py-3 text-sm text-plum-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-plum-700 font-semibold mb-2">
                          Guest Count
                        </label>
                        <input
                          required
                          type="number"
                          min="30"
                          max="2000"
                          value={form.guestCount}
                          onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
                          className="w-full rounded-xl border border-rose-300 bg-blush-50 px-4 py-3 text-sm text-plum-950"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <label className="block text-xs uppercase tracking-wider text-plum-700 font-semibold">
                      Select A-to-Z Decor &amp; Stage Theme
                    </label>
                    <div className="space-y-2.5">
                      {DECOR_THEMES.map((theme) => (
                        <button
                          key={theme}
                          type="button"
                          onClick={() => setForm({ ...form, decorTheme: theme })}
                          className={`w-full text-left rounded-xl p-3.5 border text-sm font-semibold transition ${
                            form.decorTheme === theme
                              ? 'border-rose-600 bg-gradient-to-r from-rose-600 to-pink-500 text-white'
                              : 'border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-900 hover:from-pink-200 hover:to-rose-200'
                          }`}
                        >
                          {theme}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-plum-700 font-semibold mb-2">
                        Global Catering Cuisines
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {['british', 'indian', 'african', 'chinese', 'turkish'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => toggleArrayField('cuisines', c)}
                            className={`rounded-full px-4 py-1.5 text-xs uppercase tracking-wider font-semibold transition ${
                              form.cuisines.includes(c)
                                ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white'
                                : 'border border-rose-300 bg-pink-100 text-rose-800 hover:bg-pink-200'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-plum-700 font-semibold mb-2">
                        Entertainment &amp; Production
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {ENTERTAINMENT_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleArrayField('entertainmentOptions', opt)}
                            className={`text-left rounded-xl p-3 border text-xs font-semibold transition ${
                              form.entertainmentOptions.includes(opt)
                                ? 'border-rose-600 bg-gradient-to-r from-rose-600 to-pink-500 text-white'
                                : 'border-rose-300 bg-pink-100 text-rose-900 hover:bg-pink-200'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        type="text"
                        placeholder="Your Full Name"
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        className="rounded-xl border border-rose-300 bg-blush-50 px-3.5 py-2.5 text-sm text-plum-950"
                      />
                      <input
                        required
                        type="email"
                        placeholder="Email Address"
                        value={form.customerEmail}
                        onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                        className="rounded-xl border border-rose-300 bg-blush-50 px-3.5 py-2.5 text-sm text-plum-950"
                      />
                    </div>
                    <input
                      required
                      type="tel"
                      placeholder="UK Mobile / Contact Number"
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      className="w-full rounded-xl border border-rose-300 bg-blush-50 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                    <textarea
                      rows={3}
                      placeholder="Tell us about your ceremony schedule, valet needs, or AV requirements..."
                      value={form.specialRequests}
                      onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
                      className="w-full rounded-xl border border-rose-300 bg-blush-50 px-3.5 py-2.5 text-sm text-plum-950"
                    />
                  </div>
                )}

                {errorMsg && <p className="text-xs text-rose-600 font-semibold">{errorMsg}</p>}

                <div className="flex items-center justify-between pt-4 border-t border-rose-200">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 px-4 py-2 text-xs font-semibold text-rose-800 hover:from-pink-200 hover:to-rose-200"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Back
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:brightness-105 transition"
                    >
                      Continue
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60 shadow-md"
                    >
                      {submitting ? 'Submitting...' : 'Submit A-to-Z Event Inquiry'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
