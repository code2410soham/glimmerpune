import { useEffect, useState, useRef, type TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
} from 'lucide-react';
import { CAFE_INFO, GOOGLE_REVIEWS, MEDIA_ASSETS } from '../../data/cafe';
import { InView } from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

export function ReviewsSection() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();
  const touchStartX = useRef<number | null>(null);

  const count = GOOGLE_REVIEWS.length;
  const activeReview = GOOGLE_REVIEWS[index];

  const next = () => setIndex((prev) => (prev + 1) % count);
  const prev = () => setIndex((prev) => (prev - 1 + count) % count);

  useEffect(() => {
    if (paused || prefersReduced) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => window.clearInterval(id);
  }, [paused, prefersReduced, count]);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta < -48) next();
    if (delta > 48) prev();
    touchStartX.current = null;
  };

  return (
    <section
      id="reviews"
      className="relative bg-ivory py-24 text-espresso wood-grain-subtle sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-plum/15 pb-10 md:flex-row md:items-end">
          <InView>
            <div className="mb-4 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-muted uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              <span>Guest Love</span>
            </div>
            <h2 className="font-serif text-[clamp(2.2rem,4.2vw,3.5rem)] font-normal leading-[1.06] text-espresso">
              From our Pune regulars
            </h2>
          </InView>

          <InView delay={0.1}>
            <a
              href={CAFE_INFO.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[44px] flex-wrap items-center gap-3 rounded-xl border border-plum/20 bg-sand/35 px-5 py-3 shadow-[0_8px_24px_rgba(41,32,25,0.06)] transition-colors hover:border-gold"
            >
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                ))}
              </div>
              <span className="font-serif text-xl font-medium text-espresso">
                {CAFE_INFO.rating.toFixed(1)} · {CAFE_INFO.reviewCount} Google reviews
              </span>
              <ArrowUpRight className="h-4 w-4 text-plum transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </InView>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Carousel */}
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="flex flex-col justify-between rounded-2xl border border-plum/15 bg-sand/30 p-7 shadow-[0_14px_38px_rgba(41,32,25,0.07)] sm:p-10 lg:col-span-6"
          >
            <div>
              <div className="mb-6 flex items-center justify-between gap-4">
                <div
                  className="flex items-center gap-1"
                  aria-label={`${activeReview.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < activeReview.rating
                          ? 'fill-gold text-gold'
                          : 'text-plum/25'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs tracking-[0.12em] text-muted uppercase">
                  {activeReview.date}
                </span>
              </div>

              <div className="min-h-[210px] sm:min-h-[230px]">
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={activeReview.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-serif text-xl italic leading-relaxed text-espresso sm:text-[24px]">
                      “{activeReview.quote}”
                    </p>
                    <footer className="mt-6">
                      <p className="text-sm font-medium text-plum">
                        {activeReview.author}
                      </p>
                      {activeReview.meta && (
                        <p className="text-xs text-muted">{activeReview.meta}</p>
                      )}
                    </footer>
                  </motion.blockquote>
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-plum/12 pt-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous review"
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-plum/20 bg-ivory text-espresso transition-colors hover:border-gold hover:text-plum"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next review"
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-plum/20 bg-ivory text-espresso transition-colors hover:border-gold hover:text-plum"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume auto-play' : 'Pause auto-play'}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-plum/20 bg-ivory text-plum transition-colors hover:border-gold"
                >
                  {paused ? (
                    <Play className="h-3.5 w-3.5" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" />
                  )}
                </button>
                <span className="ml-1 text-xs tracking-[0.12em] text-muted">
                  {index + 1} / {count}
                </span>
              </div>

              <a
                href={CAFE_INFO.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-gold min-h-[44px] text-xs font-medium tracking-[0.12em] text-plum uppercase"
              >
                Read all reviews
                <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
              </a>
            </div>
          </div>

          {/* Vertical customer videos */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            {MEDIA_ASSETS.reviewVideos.map((vid, idx) => (
              <InView key={vid.id} delay={idx * 0.08} className="h-full">
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-plum/15 bg-espresso p-2 shadow-[0_14px_38px_rgba(41,32,25,0.12)]">
                  <VideoBlock
                    src={vid.src}
                    poster={vid.poster}
                    ariaLabel={vid.ariaLabel}
                    className="aspect-[9/16] w-full flex-1 rounded-xl bg-espresso"
                  />
                  <div className="px-2.5 pb-1.5 pt-3 text-ivory">
                    <p className="font-serif text-lg">{vid.title}</p>
                    <p className="text-xs text-sand/75">{vid.caption}</p>
                  </div>
                </div>
              </InView>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
