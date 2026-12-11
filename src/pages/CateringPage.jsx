import React, { useEffect, useMemo, useState } from 'react';
import { Check, Sparkles, Calculator, Flame } from 'lucide-react';
import { fetchCateringCatalog, calculateCateringQuote } from '../api/client';
import { CUISINE_FAMILY_MEDIA } from '../data/brandData';

const DEFAULT_CATALOG = {
  cuisines: [
    {
      id: 'british',
      name: 'British Heritage',
      accent: '#EC4899',
      basePerHeadGbp: 24,
      description: 'Slow-roasted Sunday carvery, artisanal pies, and traditional British puddings.',
      dishes: [
        { id: 'uk-1', name: 'Herb-Crusted Roast Sirloin & Yorkshire Pudding', course: 'Main', surchargeGbp: 4.5, tags: ['Halal Option'] },
        { id: 'uk-2', name: 'Wild Mushroom & Stilton Wellington', course: 'Main', surchargeGbp: 2.0, tags: ['V'] },
      ],
    },
    {
      id: 'indian',
      name: 'Indian Royal & South',
      accent: '#EA580C',
      basePerHeadGbp: 22,
      description: 'Dosa Corner live counters, Lucknowi dum biryanis, and royal mithai.',
      dishes: [
        { id: 'in-1', name: 'Live Mysore & Ghee Roast Dosa Bar', course: 'Starter', surchargeGbp: 3.0, tags: ['V', 'VG', 'GF'] },
        { id: 'in-2', name: 'Awadhi Saffron Lamb Dum Biryani', course: 'Main', surchargeGbp: 3.5, tags: ['Halal', 'GF'] },
      ],
    },
    {
      id: 'african',
      name: 'West & East African',
      accent: '#F97316',
      basePerHeadGbp: 23,
      description: 'Smoky party Jollof, suya-spiced skewers, egusi stew, and sweet plantain.',
      dishes: [
        { id: 'af-1', name: 'Firewood Smoky Party Jollof & Kelewele', course: 'Main', surchargeGbp: 2.0, tags: ['VG', 'GF', 'Halal'] },
        { id: 'af-2', name: 'Chargrilled Beef Suya Skewers with Yaji', course: 'Starter', surchargeGbp: 3.0, tags: ['Halal', 'GF'] },
      ],
    },
    {
      id: 'chinese',
      name: 'Cantonese & Szechuan',
      accent: '#DB2777',
      basePerHeadGbp: 23,
      description: 'Hand-folded dim sum baskets, crispy aromatic duck, and wok-fired noodles.',
      dishes: [
        { id: 'cn-1', name: 'Steamed Crystal Dim Sum Trio Basket', course: 'Starter', surchargeGbp: 3.0, tags: ['Halal', 'V Option'] },
        { id: 'cn-2', name: 'Crispy Aromatic Duck & Mandarin Pancakes', course: 'Main', surchargeGbp: 4.0, tags: ['Halal'] },
      ],
    },
    {
      id: 'turkish',
      name: 'Anatolian Turkish',
      accent: '#FB923C',
      basePerHeadGbp: 24,
      description: 'Oak-charred Adana & shish ocakbasi grills, mezze spreads, and Gaziantep baklava.',
      dishes: [
        { id: 'tr-1', name: 'Royal Cold Mezze & Warm Lavash Bread', course: 'Starter', surchargeGbp: 2.0, tags: ['V'] },
        { id: 'tr-2', name: 'Ocakbasi Charcoal Adana & Lamb Shish', course: 'Main', surchargeGbp: 4.0, tags: ['Halal', 'GF'] },
      ],
    },
  ],
  serviceTiers: [
    { id: 'buffet', name: 'Grand Grazing & Chafing Buffet', multiplier: 1.0, perHeadAddGbp: 0, description: 'Stylized brass & slate buffet islands.' },
    { id: 'silver_service', name: 'Silver Service Plated Banquet', multiplier: 1.18, perHeadAddGbp: 6, description: 'Dedicated table waiters & synchronized plating.' },
    { id: 'royal_live', name: 'Royal Live-Theatre Gala', multiplier: 1.3, perHeadAddGbp: 10, description: 'On-site chefs across global stations + table styling.' },
  ],
  liveStations: [
    { id: 'dosa-station', name: 'Dosa Corner Live Tawa Theatre', flatFeeGbp: 450, perHeadGbp: 3.5 },
    { id: 'ocakbasi-grill', name: 'Turkish Charcoal Ocakbasi Pit', flatFeeGbp: 550, perHeadGbp: 4.5 },
    { id: 'mocktail-bar', name: 'Botanical Mocktail & Chai Bar', flatFeeGbp: 350, perHeadGbp: 3.0 },
    { id: 'dimsum-steamer', name: 'Bamboo Dim Sum & Bao Cart', flatFeeGbp: 400, perHeadGbp: 3.5 },
  ],
};

export default function CateringPage() {
  const [catalog, setCatalog] = useState(DEFAULT_CATALOG);
  const [guestCount, setGuestCount] = useState(180);
  const [selectedCuisines, setSelectedCuisines] = useState(['indian', 'british']);
  const [selectedDishIds, setSelectedDishIds] = useState(['in-1', 'uk-1']);
  const [serviceTier, setServiceTier] = useState('silver_service');
  const [liveStationIds, setLiveStationIds] = useState(['dosa-station']);
  const [customerEmail, setCustomerEmail] = useState('');

  const [serverQuote, setServerQuote] = useState(null);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    fetchCateringCatalog()
      .then((res) => {
        if (res?.catalog) setCatalog(res.catalog);
      })
      .catch(() => {});
  }, []);

  function toggleCuisine(id) {
    setSelectedCuisines((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  }

  function toggleItem(list, setter, id) {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  const livePreview = useMemo(() => {
    const active = catalog.cuisines.filter((c) => selectedCuisines.includes(c.id));
    const avgBase = active.reduce((s, c) => s + c.basePerHeadGbp, 0) / Math.max(1, active.length);
    const fusion = Math.max(0, active.length - 1) * 2.5;
    const dishes = active.flatMap((c) => c.dishes).filter((d) => selectedDishIds.includes(d.id));
    const dishAdd = dishes.reduce((s, d) => s + d.surchargeGbp, 0);
    const tier = catalog.serviceTiers.find((t) => t.id === serviceTier) || catalog.serviceTiers[0];
    const stations = catalog.liveStations.filter((st) => liveStationIds.includes(st.id));
    const stationPerHead = stations.reduce((s, st) => s + st.perHeadGbp, 0);
    const stationFlat = stations.reduce((s, st) => s + st.flatFeeGbp, 0);

    const discount = guestCount >= 500 ? 0.14 : guestCount >= 250 ? 0.09 : guestCount >= 120 ? 0.05 : 0;
    const gross = (avgBase + fusion + dishAdd) * tier.multiplier + tier.perHeadAddGbp + stationPerHead;
    const perHead = Number((gross * (1 - discount)).toFixed(2));
    const total = Number((perHead * guestCount + stationFlat).toFixed(2));
    return { perHead, total, discountPct: Math.round(discount * 100), stationFlat };
  }, [catalog, guestCount, selectedCuisines, selectedDishIds, serviceTier, liveStationIds]);

  async function handleGenerateOfficialQuote(e) {
    e.preventDefault();
    setCalculating(true);
    try {
      const quote = await calculateCateringQuote({
        guestCount: Number(guestCount),
        selectedCuisines,
        selectedDishIds,
        serviceTier,
        liveStationIds,
        customerEmail,
      });
      setServerQuote(quote);
    } finally {
      setCalculating(false);
    }
  }

  const visibleCuisines = catalog.cuisines.filter((c) => selectedCuisines.includes(c.id));

  return (
    <div className="bg-transparent min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-10">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-blush-600 font-bold">
            5-Cuisine Interactive Configurator
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-plum-950 mt-2">
            Global Catering Menu &amp; Quote Builder
          </h1>
          <p className="text-plum-700 mt-2 max-w-2xl text-sm sm:text-base">
            Blend British, Indian, African, Chinese, and Turkish culinary traditions into one cohesive
            banquet with real-time per-head pricing and live chef stations.
          </p>
        </div>

        <div className="rounded-3xl overflow-hidden border border-blush-200 bg-white shadow-xl">
          <img
            src="/images/global-cuisines-banner.jpg"
            alt="British, Indian, African, Chinese & Turkish Under One Roof — MS Group UK Catering"
            className="w-full h-56 sm:h-72 lg:h-80 object-cover"
          />
          <div className="bg-gradient-to-r from-blush-50 to-flame-50 px-6 py-3.5 border-t border-blush-200">
            <p className="text-xs uppercase tracking-[0.2em] text-flame-600 font-bold">
              British &bull; Indian &bull; African &bull; Chinese &bull; Turkish
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Builder Controls */}
          <div className="lg:col-span-8 space-y-8">
            {/* Step 1: Select Cuisines */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-bold text-plum-950">1. Choose Global Cuisines</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {catalog.cuisines.map((c) => {
                  const active = selectedCuisines.includes(c.id);
                  const media = CUISINE_FAMILY_MEDIA[c.id];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCuisine(c.id)}
                      className={`text-left rounded-2xl overflow-hidden border-2 transition flex flex-col ${
                        active
                          ? 'border-rose-600 bg-gradient-to-br from-rose-100 to-pink-100 shadow-md'
                          : 'border-rose-200 bg-pink-50/90 hover:bg-rose-100/80 hover:border-rose-400'
                      }`}
                    >
                      {media && (
                        <div className="relative h-32 w-full overflow-hidden border-b border-blush-100">
                          <img
                            src={media.image}
                            alt={media.alt}
                            className="h-full w-full object-cover"
                          />
                          {active && (
                            <span className="absolute top-2 right-2 rounded-full bg-flame-600 p-1 text-white shadow">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      )}
                      <div className="p-4 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-plum-950">{c.name}</span>
                          {!media && active && <Check className="w-4 h-4 text-flame-600" />}
                        </div>
                        <p className="text-xs text-blush-600 font-semibold mt-1">From &pound;{c.basePerHeadGbp}/head</p>
                        <p className="text-[11px] text-plum-700 mt-1.5 line-clamp-2">{c.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Signature Dishes */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-bold text-plum-950">2. Curate Signature Dishes</h2>
              <div className="space-y-6">
                {visibleCuisines.map((cuisine) => {
                  const media = CUISINE_FAMILY_MEDIA[cuisine.id];
                  return (
                    <div key={cuisine.id} className="space-y-3">
                      <div className="flex items-center gap-3">
                        {media && (
                          <img
                            src={media.image}
                            alt={media.alt}
                            className="h-10 w-14 rounded-lg object-cover border border-blush-200 shrink-0"
                          />
                        )}
                        <div>
                          <h3 className="text-xs uppercase tracking-widest text-blush-600 font-bold">
                            {cuisine.name}
                          </h3>
                          {media && (
                            <p className="text-[11px] text-plum-500">{media.caption}</p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {cuisine.dishes.map((dish) => {
                        const chosen = selectedDishIds.includes(dish.id);
                        return (
                          <button
                            key={dish.id}
                            type="button"
                            onClick={() => toggleItem(selectedDishIds, setSelectedDishIds, dish.id)}
                            className={`text-left rounded-xl p-3.5 border transition ${
                              chosen
                                ? 'border-flame-500 bg-flame-50'
                                : 'border-blush-200 bg-white hover:border-blush-400'
                            }`}
                          >
                            <div className="flex justify-between gap-2">
                              <span className="text-sm font-semibold text-plum-950">{dish.name}</span>
                              <span className="text-xs font-bold text-flame-600 shrink-0">+&pound;{dish.surchargeGbp.toFixed(2)}</span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-plum-500">
                              <span>{dish.course}</span>
                              <span>&bull;</span>
                              <span>{dish.tags?.join(', ')}</span>
                            </div>
                          </button>
                        );
                      })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Guest Count, Service Tier & Live Stations */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-plum-950">3. Scale, Service Tier &amp; Live Theatres</h2>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-plum-700 font-medium">Estimated Guest Count</span>
                  <span className="font-serif text-xl text-flame-600 font-bold">{guestCount} Guests</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="1200"
                  step="10"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full accent-flame-600"
                />
                <div className="flex justify-between text-[11px] text-plum-500 mt-1">
                  <span>20 (Intimate)</span>
                  <span>120+ (5% off)</span>
                  <span>250+ (9% off)</span>
                  <span>500+ (14% off)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {catalog.serviceTiers.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setServiceTier(tier.id)}
                    className={`text-left rounded-2xl p-4 border-2 transition ${
                      serviceTier === tier.id
                        ? 'border-rose-600 bg-gradient-to-br from-rose-100 to-pink-100'
                        : 'border-rose-200 bg-pink-50/80 hover:bg-rose-100/70'
                    }`}
                  >
                    <p className="text-sm font-bold text-plum-950">{tier.name}</p>
                    <p className="text-[11px] text-plum-700 mt-1">{tier.description}</p>
                  </button>
                ))}
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-flame-600 font-bold mb-3 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-flame-600" />
                  Optional Live Culinary Stations
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {catalog.liveStations.map((st) => {
                    const active = liveStationIds.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => toggleItem(liveStationIds, setLiveStationIds, st.id)}
                        className={`text-left rounded-xl p-3.5 border transition ${
                          active
                            ? 'border-rose-600 bg-gradient-to-r from-rose-100 to-pink-100'
                            : 'border-rose-200 bg-pink-50/80 hover:bg-rose-100/70'
                        }`}
                      >
                        <div className="flex justify-between text-sm font-semibold text-plum-950">
                          <span>{st.name}</span>
                          {active && <Check className="w-4 h-4 text-flame-600" />}
                        </div>
                        <p className="text-xs text-plum-700 mt-1">
                          &pound;{st.flatFeeGbp} rig + &pound;{st.perHeadGbp.toFixed(2)}/head
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Quote Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <form onSubmit={handleGenerateOfficialQuote} className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-2 text-blush-600 text-xs uppercase tracking-widest font-bold">
                <Calculator className="w-4 h-4 text-flame-600" />
                Dynamic Pricing Engine
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-blush-50 to-flame-50 border border-blush-200 p-5 space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs text-plum-700 font-medium">Estimated Per Head</span>
                  <span className="font-serif text-3xl font-bold text-flame-600">
                    &pound;{livePreview.perHead.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline border-t border-blush-200 pt-3">
                  <span className="text-xs text-plum-700 font-medium">Total Banquet Estimate</span>
                  <span className="font-serif text-2xl font-bold text-plum-950">
                    &pound;{livePreview.total.toLocaleString('en-GB', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {livePreview.discountPct > 0 && (
                  <p className="text-xs font-semibold text-blush-600">
                    Includes {livePreview.discountPct}% volume hospitality discount
                  </p>
                )}
              </div>

              <input
                type="email"
                placeholder="Email to receive formal PDF quote (optional)"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full rounded-xl border border-blush-300 bg-white px-3.5 py-2.5 text-sm text-plum-950 placeholder:text-plum-500"
              />

              <button
                type="submit"
                disabled={calculating}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md hover:brightness-105 transition"
              >
                <Sparkles className="w-4 h-4" />
                {calculating ? 'Locking Quote...' : 'Lock Official Catering Quote'}
              </button>

              {serverQuote && (
                <div className="rounded-2xl border border-flame-300 bg-flame-50 p-4 text-xs space-y-1.5">
                  <p className="font-bold text-flame-700">
                    Quote Locked: {serverQuote.quoteReference}
                  </p>
                  <p className="text-plum-950">
                    Official Total: &pound;{serverQuote.totalEstimateGbp.toLocaleString('en-GB', { minimumFractionDigits: 2 })} (&pound;{serverQuote.pricePerHeadGbp}/head)
                  </p>
                  <p className="text-plum-700">Calculated by node: {serverQuote.servedByNode}</p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
