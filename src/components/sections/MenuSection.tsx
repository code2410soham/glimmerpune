import { useState, useEffect, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Expand, RotateCw } from 'lucide-react';
import {
  MENU_POSTERS,
  POSTER_MENU_ITEMS,
  POUR_VIDEOS,
  type MenuPoster,
} from '../../data/cafe';
import { FEATURES } from '../../config/features';
import { POSTER_DETAILS_MAP } from '../../data/menu';
import {
  AnimatedBackground,
  InView,
  Spotlight,
} from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

const MENU_TABS = ['All', 'Signature Coffees', 'Manual Brews'] as const;

function triggerSparkleBurst(x: number, y: number) {
  window.dispatchEvent(
    new CustomEvent('glimmer:sparkle-burst', { detail: { x, y } })
  );
}

export function MenuSection() {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] =
    useState<(typeof MENU_TABS)[number]>('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [flippedId, setFlippedId] = useState<string | null>(null);

  const selected: MenuPoster | null =
    selectedIndex !== null ? MENU_POSTERS[selectedIndex] : null;

  const filteredItems =
    activeTab === 'All'
      ? POSTER_MENU_ITEMS
      : POSTER_MENU_ITEMS.filter((item) => item.category === activeTab);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedIndex !== null) {
          setSelectedIndex(null);
        } else if (flippedId !== null) {
          setFlippedId(null);
        }
        return;
      }
      if (selectedIndex === null) return;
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
    window.addEventListener('keydown', onKeyDown);
    if (selectedIndex !== null) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedIndex, flippedId]);

  const handlePosterInteract = (
    e: MouseEvent<HTMLElement>,
    poster: MenuPoster,
    index: number
  ) => {
    if (FEATURES.sparkleCursor) {
      triggerSparkleBurst(e.clientX, e.clientY);
    }
    const details = POSTER_DETAILS_MAP[poster.src];
    if (FEATURES.posterFlipCards && details) {
      setFlippedId((prev) => (prev === poster.id ? null : poster.id));
    } else {
      setSelectedIndex(index);
    }
  };

  return (
    <section
      id="menu"
      className="relative bg-maroon py-24 text-cream sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-blush/20 pb-10 md:flex-row md:items-end">
          <InView className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-blush uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              <span>
                {FEATURES.courtside ? 'Courtside Menu' : 'Signature Menu & Specials'}
              </span>
            </div>
            <h2 className="font-serif text-[clamp(1.75rem,6vw,3rem)] font-normal leading-[1.08] text-cream text-balance">
              Pours crafted for every mood
            </h2>
            <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-sand sm:text-base">
              From dessert-inspired iced signatures to delicate floral pourovers,
              explore what is pouring at the bar.
            </p>
          </InView>

          <AnimatedBackground
            defaultValue="All"
            onValueChange={(val) =>
              setActiveTab(val as (typeof MENU_TABS)[number])
            }
            className="flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-xl border border-blush/20 bg-ink/35 p-1.5"
          >
            {MENU_TABS.map((tab) => (
              <button
                key={tab}
                data-id={tab}
                type="button"
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium tracking-[0.06em] uppercase transition-colors ${
                  activeTab === tab
                    ? 'text-cream'
                    : 'text-sand/80 hover:text-cream'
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
              className="rounded-xl border border-blush/20 bg-ink/30 p-6 transition-colors hover:border-gold/55"
            >
              <span className="text-[11px] font-medium tracking-[0.16em] text-gold uppercase">
                {entry.category}
              </span>
              <h3 className="mt-2 font-serif text-2xl font-normal text-cream">
                {entry.name}
              </h3>
              <p className="mt-2 text-sm text-sand/85">{entry.note}</p>
            </Spotlight>
          ))}
        </div>

        {/* Whole Un-cropped Posters with Flip Cards (where details exist) + Lightbox */}
        <div className="mt-16">
          <InView className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h3 className="font-serif text-[clamp(1.8rem,3vw,2.6rem)] font-normal text-cream">
              Seasonal &amp; Feature Posters
            </h3>
            <p className="text-xs tracking-[0.14em] text-blush/85 uppercase">
              Tap a poster to flip or enlarge
            </p>
          </InView>

          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 xl:grid-cols-4">
            {MENU_POSTERS.map((poster, index) => {
              const details = POSTER_DETAILS_MAP[poster.src];
              const isFlippable = Boolean(FEATURES.posterFlipCards && details);
              const isFlipped = isFlippable && flippedId === poster.id;

              return (
                <InView
                  key={poster.id}
                  delay={Math.min((index % 4) * 0.05, 0.2)}
                  className="w-[76vw] max-w-[300px] shrink-0 snap-center sm:w-auto sm:max-w-none"
                >
                  <div
                    className="relative h-full"
                    style={{ perspective: '1200px' }}
                  >
                    <div
                      className="relative flex h-full flex-col rounded-2xl border border-blush/20 bg-ink/35 p-2.5 transition-transform duration-500 hover:-translate-y-1 hover:border-gold/60"
                      style={{
                        transformStyle: 'preserve-3d',
                        transform:
                          !prefersReduced && isFlipped
                            ? 'rotateY(180deg)'
                            : 'rotateY(0deg)',
                      }}
                    >
                      {/* Front Face */}
                      <button
                        type="button"
                        onClick={(e) => handlePosterInteract(e, poster, index)}
                        aria-expanded={isFlippable ? isFlipped : undefined}
                        className={`flex h-full w-full flex-col text-left focus-visible:outline-gold ${
                          isFlipped ? 'pointer-events-none opacity-0' : 'z-10 opacity-100'
                        } transition-opacity duration-300`}
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-ink/60">
                          <img
                            src={poster.src}
                            alt={poster.alt}
                            width={poster.width}
                            height={poster.height}
                            loading="lazy"
                            decoding="async"
                            className="h-auto w-full object-contain transition-transform duration-500 hover:scale-[1.02]"
                          />
                        </div>
                        <div className="flex items-start justify-between gap-3 px-2 pb-2 pt-3.5">
                          <div>
                            <h4 className="font-serif text-xl font-normal text-cream">
                              {poster.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-sand/80">
                              {poster.caption}
                            </p>
                          </div>
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blush/25 text-gold">
                            {isFlippable ? (
                              <RotateCw className="h-3.5 w-3.5" />
                            ) : (
                              <Expand className="h-3.5 w-3.5" />
                            )}
                          </span>
                        </div>
                      </button>

                      {/* Back Face (only rendered for items with real details in menu.ts) */}
                      {isFlippable && details && (
                        <div
                          className={`absolute inset-2.5 flex flex-col justify-between rounded-xl border border-gold/40 bg-ink p-5 text-cream transition-opacity duration-300 ${
                            isFlipped
                              ? 'pointer-events-auto z-20 opacity-100'
                              : 'pointer-events-none z-0 opacity-0'
                          }`}
                          style={{
                            backfaceVisibility: 'hidden',
                            transform: prefersReduced
                              ? 'none'
                              : 'rotateY(180deg)',
                          }}
                        >
                          <div>
                            <p className="text-[11px] font-medium tracking-[0.16em] text-gold uppercase">
                              {details.category}
                            </p>
                            <h4 className="mt-2 font-serif text-2xl text-cream">
                              {details.name}
                            </h4>
                            <p className="mt-3 text-sm leading-relaxed text-sand">
                              {details.shortDescription}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-1.5">
                              {details.flavourTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded border border-blush/25 bg-maroon/40 px-2 py-0.5 text-[11px] text-blush"
                                >
                                  {tag}
                                </span>
                              ))}
                              {details.toppingTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded border border-gold/30 px-2 py-0.5 text-[11px] text-gold"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            {details.price && (
                              <p className="mt-4 font-serif text-xl text-gold">
                                {details.price}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 border-t border-blush/20 pt-4">
                            <button
                              type="button"
                              onClick={() => setFlippedId(null)}
                              className="min-h-[40px] rounded-lg border border-blush/25 px-3 py-1.5 text-xs uppercase text-sand hover:border-gold hover:text-cream"
                            >
                              Flip back
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedIndex(index)}
                              className="min-h-[40px] rounded-lg bg-maroon px-3.5 py-1.5 text-xs font-medium uppercase text-cream hover:bg-berry"
                            >
                              Full poster
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </InView>
              );
            })}
          </div>
        </div>

        {/* Behind the Pour Reel Row */}
        <div className="mt-24 border-t border-blush/20 pt-16">
          <InView className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-blush uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                <span>At the Bar</span>
              </div>
              <h3 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-normal leading-tight text-cream">
                Behind the pour
              </h3>
            </div>
            <p className="text-xs tracking-[0.12em] text-blush/85 uppercase">
              Fresh from @glimmerpune
            </p>
          </InView>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {POUR_VIDEOS.map((vid, idx) => (
              <InView key={vid.id} delay={idx * 0.06}>
                <div className="overflow-hidden rounded-2xl border border-blush/20 bg-ink/35 p-2">
                  <VideoBlock
                    src={vid.src}
                    poster={vid.poster}
                    ariaLabel={vid.ariaLabel}
                    className="aspect-[9/16] w-full rounded-xl bg-ink"
                  />
                  <div className="px-2 pb-1.5 pt-3">
                    <p className="font-serif text-lg text-cream">{vid.title}</p>
                    <p className="text-xs text-sand/80">{vid.caption}</p>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/94 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close poster preview"
              className="fixed right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-lg border border-sand/30 bg-maroon text-cream transition-colors hover:border-gold hover:text-gold"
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
              className="fixed left-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-sand/30 bg-maroon/90 text-cream transition-colors hover:border-gold hover:text-gold sm:flex"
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
              className="fixed right-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-sand/30 bg-maroon/90 text-cream transition-colors hover:border-gold hover:text-gold sm:flex"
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
              className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden rounded-2xl border border-blush/25 bg-ink shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
            >
              <img
                src={selected.src}
                alt={selected.alt}
                className="max-h-[78vh] w-auto object-contain"
              />
              <figcaption className="flex items-center justify-between gap-4 border-t border-blush/20 px-5 py-3.5 text-cream">
                <div>
                  <p className="font-serif text-xl">{selected.title}</p>
                  <p className="text-xs text-sand/80">{selected.caption}</p>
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
