import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import {
  MENU_POSTERS,
  POSTER_MENU_ITEMS,
  POUR_VIDEOS,
  type MenuPoster,
} from '../../data/cafe';
import {
  AnimatedBackground,
  InView,
  Spotlight,
} from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

const MENU_TABS = ['All', 'Signature Coffees', 'Manual Brews'] as const;

/**
 * Brand-first Menu & Specials section:
 * 1. Signature Coffees & Manual Brews list (derived strictly from poster text)
 * 2. Complete gallery of all 13 official posters (whole, un-cropped, keyboard lightbox)
 * 3. "Behind the Pour" reel row (menu6, menu15, menu16, menuvideo)
 */
export function MenuSection() {
  const [activeTab, setActiveTab] =
    useState<(typeof MENU_TABS)[number]>('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected: MenuPoster | null =
    selectedIndex !== null ? MENU_POSTERS[selectedIndex] : null;

  const filteredItems =
    activeTab === 'All'
      ? POSTER_MENU_ITEMS
      : POSTER_MENU_ITEMS.filter((item) => item.category === activeTab);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight')
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % MENU_POSTERS.length
        );
      if (e.key === 'ArrowLeft')
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + MENU_POSTERS.length) % MENU_POSTERS.length
        );
    };
    if (selectedIndex !== null) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedIndex]);

  return (
    <section
      id="menu"
      className="relative bg-espresso py-24 text-ivory wood-grain-dark sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-sand/15 pb-10 md:flex-row md:items-end">
          <InView className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-sand uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              <span>Signature Menu &amp; Specials</span>
            </div>
            <h2 className="font-serif text-[clamp(2.2rem,4.2vw,3.6rem)] font-normal leading-[1.06] text-ivory">
              Pours crafted for every mood
            </h2>
            <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-sand/85 sm:text-base">
              From dessert-inspired iced signatures to delicate floral pourovers,
              explore what is pouring at the bar.
            </p>
          </InView>

          {/* Filter Tabs with Motion-Primitives AnimatedBackground */}
          <AnimatedBackground
            defaultValue="All"
            onValueChange={(val) =>
              setActiveTab(val as (typeof MENU_TABS)[number])
            }
            className="flex flex-wrap gap-1.5 rounded-xl border border-sand/15 bg-walnut/25 p-1.5"
          >
            {MENU_TABS.map((tab) => (
              <button
                key={tab}
                data-id={tab}
                type="button"
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium tracking-[0.06em] uppercase transition-colors ${
                  activeTab === tab
                    ? 'text-ivory'
                    : 'text-sand/75 hover:text-ivory'
                }`}
              >
                {tab}
              </button>
            ))}
          </AnimatedBackground>
        </div>

        {/* Poster-Grounded Menu Highlights */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((entry) => (
            <Spotlight
              key={entry.id}
              className="rounded-xl border border-sand/16 bg-plum/22 p-6 transition-colors hover:border-gold/45"
            >
              <span className="text-[11px] font-medium tracking-[0.16em] text-gold uppercase">
                {entry.category}
              </span>
              <h3 className="mt-2 font-serif text-2xl font-normal text-ivory">
                {entry.name}
              </h3>
              <p className="mt-2 text-sm text-sand/80">{entry.note}</p>
            </Spotlight>
          ))}
        </div>

        {/* All 13 Official Posters (whole, un-cropped, click for lightbox) */}
        <div className="mt-16">
          <InView className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h3 className="font-serif text-[clamp(1.8rem,3vw,2.6rem)] font-normal text-ivory">
              Seasonal &amp; Feature Posters
            </h3>
            <p className="text-xs tracking-[0.14em] text-sand/75 uppercase">
              Tap any poster to enlarge
            </p>
          </InView>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MENU_POSTERS.map((poster, index) => (
              <InView
                key={poster.id}
                delay={Math.min((index % 4) * 0.05, 0.2)}
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`View full poster: ${poster.title}`}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-sand/18 bg-walnut/24 p-2.5 text-left transition-all duration-500 hover:-translate-y-1 hover:rotate-[0.4deg] hover:border-gold/55 hover:shadow-[0_18px_40px_rgba(0,0,0,0.32)] focus-visible:outline-gold"
                >
                  <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-espresso/85">
                    <img
                      src={poster.src}
                      alt={poster.alt}
                      width={poster.width}
                      height={poster.height}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-3 px-2 pb-2 pt-3.5">
                    <div>
                      <h4 className="font-serif text-xl font-normal text-ivory">
                        {poster.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-sand/75">
                        {poster.caption}
                      </p>
                    </div>
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sand/20 text-gold transition-colors group-hover:border-gold group-hover:bg-plum">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              </InView>
            ))}
          </div>
        </div>

        {/* Behind the Pour Reel Row */}
        <div className="mt-24 border-t border-sand/15 pt-16">
          <InView className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-sand uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                <span>At the Bar</span>
              </div>
              <h3 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-normal leading-tight text-ivory">
                Behind the pour
              </h3>
            </div>
            <p className="text-xs tracking-[0.12em] text-sand/75 uppercase">
              Fresh from @glimmerpune
            </p>
          </InView>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {POUR_VIDEOS.map((vid, idx) => (
              <InView key={vid.id} delay={idx * 0.06}>
                <div className="overflow-hidden rounded-2xl border border-sand/18 bg-walnut/24 p-2">
                  <VideoBlock
                    src={vid.src}
                    poster={vid.poster}
                    ariaLabel={vid.ariaLabel}
                    className="aspect-[9/16] w-full rounded-xl bg-espresso"
                  />
                  <div className="px-2 pb-1.5 pt-3">
                    <p className="font-serif text-lg text-ivory">{vid.title}</p>
                    <p className="text-xs text-sand/75">{vid.caption}</p>
                  </div>
                </div>
              </InView>
            ))}
          </div>
        </div>
      </div>

      {/* Keyboard-Accessible Poster Lightbox */}
      <AnimatePresence>
        {selected && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/94 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close poster preview"
              className="fixed right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-lg border border-sand/30 bg-espresso text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex(
                  (selectedIndex - 1 + MENU_POSTERS.length) % MENU_POSTERS.length
                );
              }}
              aria-label="Previous poster"
              className="fixed left-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-sand/30 bg-espresso/90 text-ivory transition-colors hover:border-gold hover:text-gold sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex((selectedIndex + 1) % MENU_POSTERS.length);
              }}
              aria-label="Next poster"
              className="fixed right-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-sand/30 bg-espresso/90 text-ivory transition-colors hover:border-gold hover:text-gold sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.figure
              key={selected.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden rounded-2xl border border-sand/20 bg-espresso shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
            >
              <img
                src={selected.src}
                alt={selected.alt}
                className="max-h-[78vh] w-auto object-contain"
              />
              <figcaption className="flex items-center justify-between gap-4 border-t border-sand/15 px-5 py-3.5 text-ivory">
                <div>
                  <p className="font-serif text-xl">{selected.title}</p>
                  <p className="text-xs text-sand/75">{selected.caption}</p>
                </div>
                <span className="shrink-0 text-xs tracking-[0.14em] text-gold">
                  {selectedIndex + 1} / {MENU_POSTERS.length}
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
