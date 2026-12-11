import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, MapPin, ChefHat, Crown, Box, Image as ImageIcon } from 'lucide-react';
import ErrorBoundary from '../components/ErrorBoundary';
import { STORY_CHAPTERS, SHOWCASE_GALLERY, CUISINE_FAMILY_MEDIA } from '../data/brandData';

gsap.registerPlugin(ScrollTrigger);

const Hero3DScene = lazy(() => import('../components/three/Hero3DScene'));
const Chapter3DShowcase = lazy(() => import('../components/three/Chapter3DShowcase'));

function SceneLoader({ label = 'Loading 3D Stage...' }) {
  return (
    <div className="flex items-center justify-center h-full min-h-[280px] rounded-2xl border border-blush-200 bg-blush-50 text-xs uppercase tracking-widest text-flame-600 font-semibold">
      {label}
    </div>
  );
}

export default function StoryHome() {
  const containerRef = useRef(null);
  const [floorplanLayout, setFloorplanLayout] = useState('banquet');
  const [activeFamilyCuisine, setActiveFamilyCuisine] = useState('british');
  const [chapterModes, setChapterModes] = useState({
    'chapter-dosa': 'photo',
    'chapter-chicken': 'photo',
    'chapter-catering': 'photo',
    'chapter-events': 'photo',
  });

  function setChapterView(chapterId, mode) {
    setChapterModes((prev) => ({ ...prev, [chapterId]: mode }));
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.utils.toArray('.story-chapter').forEach((chapterEl) => {
        gsap.from(chapterEl, {
          y: 44,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: chapterEl,
            start: 'top 80%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="bg-transparent">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-16 lg:pt-36 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-blush-300 bg-blush-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blush-600">
              <Sparkles className="w-3.5 h-3.5 text-flame-600" />
              West Midlands Hospitality Collective
            </div>

            <h1 className="hero-stagger font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-plum-950">
              A Culinary Story Written Across{' '}
              <span className="italic text-flame-600 font-editorial font-semibold">
                Five Continents
              </span>
            </h1>

            <p className="hero-stagger editorial-dropcap text-base sm:text-lg text-plum-700 leading-relaxed max-w-xl">
              Welcome to MS Group UK—home to Dudley’s flagship South Indian sanctuary Dosa Corner,
              Birmingham’s celebrated flame-grilled chicken shops, global multi-cuisine catering,
              and grand party halls orchestrated from A to Z.
            </p>

            <div className="hero-stagger flex flex-wrap gap-4 pt-2">
              <Link
                to="/venues"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 hover:brightness-105 transition"
              >
                Explore Dudley &amp; Brum Venues
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/catering"
                className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 px-6 py-3.5 text-sm font-semibold text-rose-800 hover:from-pink-200 hover:to-rose-200 transition shadow-sm"
              >
                5-Cuisine Quote Builder
              </Link>
            </div>

            <div className="hero-stagger grid grid-cols-3 gap-4 pt-6 border-t border-blush-200">
              <div>
                <p className="font-serif text-2xl text-flame-600 font-bold">4+</p>
                <p className="text-xs text-plum-700">West Midlands Venues</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-blush-600 font-bold">5</p>
                <p className="text-xs text-plum-700">Global Catering Cuisines</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-flame-600 font-bold">900</p>
                <p className="text-xs text-plum-700">Max Gala Capacity</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ErrorBoundary>
              <Suspense fallback={<SceneLoader label="Initializing 3D Motion Video..." />}>
                <Hero3DScene />
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      </section>

      {/* Three Pillars Quick Navigation Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              tag: 'Dudley Flagship',
              title: 'Dosa Corner Restaurant',
              desc: '72-hour fermented dosas, Chettinad specials & brass filter coffee.',
              to: '/venues?city=Dudley',
            },
            {
              tag: 'Birmingham Chain',
              title: 'MS Chicken Shops',
              desc: 'Alum Rock, Sparkhill & Aston late-night crispy & peri-peri kitchens.',
              to: '/venues?city=Birmingham',
            },
            {
              tag: 'Events & Catering',
              title: '5 Cuisines & Party Halls',
              desc: 'Sovereign Ballroom & Sapphire Pavilion with A-to-Z execution.',
              to: '/events',
            },
          ].map((pillar) => (
            <Link
              key={pillar.title}
              to={pillar.to}
              className="glass-panel rounded-2xl p-6 hover:border-flame-500 transition group"
            >
              <span className="text-[11px] uppercase tracking-[0.2em] text-blush-600 font-bold">
                {pillar.tag}
              </span>
              <h3 className="font-serif text-xl font-bold text-plum-950 mt-1 group-hover:text-flame-600 transition">
                {pillar.title}
              </h3>
              <p className="text-xs text-plum-700 mt-2 leading-relaxed">{pillar.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Narrative Chapters */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 space-y-16">
        {STORY_CHAPTERS.slice(1).map((chapter, index) => {
          const reversed = index % 2 === 1;
          const activeMode = chapterModes[chapter.id] || 'photo';

          return (
            <div
              key={chapter.id}
              className="story-chapter glass-panel rounded-3xl p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
            >
              <div className={`lg:col-span-6 space-y-5 ${reversed ? 'lg:order-2' : ''}`}>
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-flame-600 font-bold">
                  <span>{chapter.roman}</span>
                  <span className="h-px w-8 bg-blush-300" />
                  <span className="text-blush-600">{chapter.eyebrow}</span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-plum-950 leading-tight">
                  {chapter.title}
                </h2>

                <p className="text-plum-700 leading-relaxed">{chapter.subtitle}</p>

                <div className="inline-flex items-center gap-2 rounded-xl bg-blush-50 border border-blush-200 px-4 py-2.5 text-xs font-semibold text-plum-900">
                  {chapter.modelType === 'dosa' && <MapPin className="w-4 h-4 text-flame-600" />}
                  {chapter.modelType === 'chicken' && <ChefHat className="w-4 h-4 text-flame-600" />}
                  {chapter.modelType === 'catering' && <Sparkles className="w-4 h-4 text-blush-600" />}
                  {chapter.modelType === 'ballroom' && <Crown className="w-4 h-4 text-flame-600" />}
                  <span>{chapter.highlight}</span>
                </div>

                {/* View Mode Switcher */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setChapterView(chapter.id, 'photo')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      activeMode === 'photo'
                        ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-sm'
                        : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Showcase View
                  </button>

                  {chapter.secondaryImage && (
                    <button
                      type="button"
                      onClick={() => setChapterView(chapter.id, 'cutaway')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        activeMode === 'cutaway'
                          ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-sm'
                          : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                      3D Hall Cutaway
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setChapterView(chapter.id, '3d')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      activeMode === '3d'
                        ? 'bg-gradient-to-r from-rose-600 to-flame-500 text-white shadow-sm'
                        : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    Interactive 3D Stage
                  </button>
                </div>

                {chapter.modelType === 'ballroom' && activeMode === '3d' && (
                  <div className="pt-2">
                    <p className="text-[11px] uppercase tracking-wider text-plum-500 font-semibold mb-2">
                      Interactive 3D Floorplan Mode
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: 'banquet', label: 'Royal Banquet' },
                        { id: 'mandap', label: 'Grand Mandap' },
                        { id: 'theatre', label: 'Theatre Gala' },
                        { id: 'cocktail', label: 'Cocktail Lounge' },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setFloorplanLayout(mode.id)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            floorplanLayout === mode.id
                              ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white'
                              : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {chapter.ctaTo && (
                  <div className="pt-2">
                    <Link
                      to={chapter.ctaTo}
                      className="inline-flex items-center gap-2 text-sm font-bold text-flame-600 hover:text-blush-600 group"
                    >
                      {chapter.ctaLabel}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                )}
              </div>

              <div className={`lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                {activeMode === 'photo' && chapter.image ? (
                  chapter.id === 'chapter-catering' ? (
                    <div className="space-y-3">
                      <div className="rounded-2xl overflow-hidden border border-blush-200 bg-white shadow-lg">
                        <img
                          src={CUISINE_FAMILY_MEDIA[activeFamilyCuisine].image}
                          alt={CUISINE_FAMILY_MEDIA[activeFamilyCuisine].alt}
                          className="w-full h-64 sm:h-72 object-cover transition duration-500"
                        />
                        <div className="bg-gradient-to-r from-white to-blush-50 px-4 py-3 border-t border-blush-100">
                          <p className="text-xs font-bold text-flame-600 uppercase tracking-wider">
                            {CUISINE_FAMILY_MEDIA[activeFamilyCuisine].cuisineLabel} Family Table
                          </p>
                          <p className="text-xs text-plum-700 mt-0.5">
                            {CUISINE_FAMILY_MEDIA[activeFamilyCuisine].caption}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.values(CUISINE_FAMILY_MEDIA).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveFamilyCuisine(item.id)}
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              activeFamilyCuisine === item.id
                                ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white'
                                : 'border border-rose-300 bg-gradient-to-r from-pink-100 to-rose-100 text-rose-800 hover:from-pink-200 hover:to-rose-200'
                            }`}
                          >
                            {item.cuisineLabel.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl overflow-hidden border border-blush-200 bg-white shadow-lg">
                      <img
                        src={chapter.image}
                        alt={chapter.imageAlt || chapter.title}
                        className="w-full h-72 sm:h-80 object-cover hover:scale-[1.02] transition duration-500"
                      />
                    </div>
                  )
                ) : activeMode === 'cutaway' && chapter.secondaryImage ? (
                  <div className="rounded-2xl overflow-hidden border border-blush-200 bg-white shadow-lg">
                    <img
                      src={chapter.secondaryImage}
                      alt={chapter.secondaryImageAlt || chapter.title}
                      className="w-full h-72 sm:h-80 object-cover"
                    />
                  </div>
                ) : (
                  <ErrorBoundary>
                    <Suspense fallback={<SceneLoader />}>
                      <Chapter3DShowcase
                        mode={chapter.modelType}
                        floorplanLayout={floorplanLayout}
                      />
                    </Suspense>
                  </ErrorBoundary>
                )}
              </div>
            </div>
          );
        })}

        {/* Families Across All 5 Global Cuisines */}
        <div className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-flame-600 font-bold">
                Welcome Every Family
              </p>
              <h3 className="font-serif text-3xl font-bold text-plum-950 mt-1">
                Five Cuisines. Five Cultures. One Family Table.
              </h3>
            </div>
            <Link to="/catering" className="text-xs font-bold text-blush-600 hover:text-flame-600">
              Configure Your Multi-Cuisine Menu &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {Object.values(CUISINE_FAMILY_MEDIA).map((fam) => (
              <Link
                key={fam.id}
                to="/catering"
                className="group rounded-2xl overflow-hidden border border-blush-200 bg-white shadow-md hover:border-flame-500 transition flex flex-col"
              >
                <div className="overflow-hidden h-44">
                  <img
                    src={fam.image}
                    alt={fam.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-4 bg-gradient-to-b from-white to-blush-50 flex-1">
                  <span className="text-[10px] uppercase tracking-widest text-flame-600 font-bold">
                    {fam.cuisineLabel}
                  </span>
                  <p className="text-xs text-plum-700 mt-1 leading-relaxed">{fam.caption}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Complete Visual Showcase Gallery */}
        <div className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-blush-600 font-bold">
                Curated Visual Portfolio
              </p>
              <h3 className="font-serif text-3xl font-bold text-plum-950 mt-1">
                Inside the World of MS Group UK
              </h3>
            </div>
            <Link to="/events" className="text-xs font-bold text-flame-600 hover:text-blush-600">
              View All Venues &amp; 3D Halls &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SHOWCASE_GALLERY.map((item, idx) => (
              <div
                key={item.src}
                className={`group rounded-2xl overflow-hidden border border-blush-200 bg-white shadow-md ${
                  idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className="overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-56 sm:h-64 object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="bg-gradient-to-r from-white to-blush-50 p-4 border-t border-blush-100">
                  <p className="font-serif text-lg text-plum-950 font-bold">{item.title}</p>
                  <p className="text-xs text-flame-600 font-medium mt-0.5">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Brand Crest Manifesto Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-blush-200 bg-gradient-to-br from-white via-blush-50 to-flame-50 p-8 sm:p-12 text-center space-y-5 shadow-lg"
        >
          <img
            src="/images/ms-group-uk-logo.jpg"
            alt="MS Group UK Official Emblem"
            className="mx-auto h-28 w-28 rounded-full object-cover border-4 border-flame-500 shadow-lg shadow-flame-500/20"
          />
          <h3 className="font-serif text-3xl text-plum-950 font-bold">
            One Group. Every Celebration. Zero Compromise.
          </h3>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-plum-700">
            Whether it is a Friday night masala dosa in Dudley, a family peri-peri feast in Birmingham,
            or a 650-guest wedding orchestrated from decor to final encore—MS Group UK delivers with precision.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <Link
              to="/events"
              className="rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md hover:brightness-105 transition"
            >
              Start A-to-Z Event Wizard
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
