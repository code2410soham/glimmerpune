import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Pause, Play, Star } from 'lucide-react';
import {
  CAFE_INFO,
  GOOGLE_REVIEWS,
  MEDIA_ASSETS,
  type GoogleReview,
} from '../../data/cafe';
import { InfiniteSlider } from '../motion/InfiniteSlider';
import { InView } from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

function ReviewCard({ review }: { review: GoogleReview }) {
  return (
    <article
      tabIndex={0}
      className="flex w-[310px] shrink-0 flex-col justify-between rounded-2xl border border-blush/20 bg-ink/35 p-6 text-cream shadow-[0_12px_32px_rgba(0,0,0,0.22)] transition-colors hover:border-gold/55 focus-visible:outline-gold sm:w-[360px]"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div
            role="img"
            aria-label={`${review.rating} out of 5 stars`}
            className="flex items-center gap-1"
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < review.rating
                    ? 'fill-gold text-gold'
                    : 'text-blush/25'
                }`}
              />
            ))}
          </div>
          <span className="rounded-md border border-court/40 bg-court/20 px-2 py-0.5 text-[10px] font-medium tracking-[0.1em] text-cream uppercase">
            Google
          </span>
        </div>

        <p className="line-clamp-5 font-serif text-lg italic leading-relaxed text-cream/95 sm:text-xl">
          “{review.quote}”
        </p>
      </div>

      <footer className="mt-5 flex items-baseline justify-between gap-2 border-t border-blush/15 pt-4">
        <div>
          <p className="text-sm font-medium text-blush">{review.author}</p>
          {review.meta && (
            <p className="text-[11px] text-sand/70">{review.meta}</p>
          )}
        </div>
        <span className="shrink-0 text-[11px] text-sand/70">{review.date}</span>
      </footer>
    </article>
  );
}

/**
 * Guest Love section powered by Motion-Primitives InfiniteSlider (speedOnHover={20}):
 * - Smoothly decelerates on hover instead of abrupt stop
 * - 2 opposite-direction rows on desktop, 1 row on mobile
 * - Swipeable scroll-snap fallback under prefers-reduced-motion
 */
export function ReviewsSection() {
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();

  const rowOne = GOOGLE_REVIEWS.slice(0, 5);
  const rowTwo = GOOGLE_REVIEWS.slice(4);

  return (
    <section
      id="reviews"
      className="relative overflow-hidden bg-maroon py-24 text-cream sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-blush/20 pb-10 md:flex-row md:items-end">
          <InView>
            <div className="mb-4 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-blush uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              <span>Guest Love</span>
            </div>
            <h2 className="font-serif text-[clamp(2.2rem,4.2vw,3.5rem)] font-normal leading-[1.06] text-cream">
              From our Pune regulars
            </h2>
          </InView>

          <InView delay={0.1} className="flex flex-wrap items-center gap-3">
            <a
              href={CAFE_INFO.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-xl border border-blush/25 bg-ink/35 px-4 py-2.5 transition-colors hover:border-gold"
            >
              <div role="img" aria-label="5 out of 5 stars" className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                ))}
              </div>
              <span className="font-serif text-lg font-medium text-cream sm:text-xl">
                {CAFE_INFO.rating.toFixed(1)} · {CAFE_INFO.reviewCount} Google reviews
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            {!prefersReduced && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={
                  paused ? 'Resume scrolling reviews' : 'Pause scrolling reviews'
                }
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-blush/25 bg-ink/35 text-gold transition-colors hover:border-gold"
              >
                {paused ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
              </button>
            )}
          </InView>
        </div>
      </div>

      {/* InfiniteSlider Marquee (with speedOnHover=20) or scroll-snap under reduced-motion */}
      {prefersReduced ? (
        <div
          aria-label="Customer reviews"
          className="mx-auto mt-10 flex max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12"
        >
          {GOOGLE_REVIEWS.map((review) => (
            <div key={review.id} className="snap-start">
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      ) : (
        <div
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="marquee-edge-fade mt-12 space-y-5"
        >
          <InfiniteSlider speed={58} speedOnHover={20} gap={20} paused={paused}>
            {rowOne.map((rev) => (
              <ReviewCard key={`r1-${rev.id}`} review={rev} />
            ))}
          </InfiniteSlider>

          <div className="hidden md:block">
            <InfiniteSlider
              speed={52}
              speedOnHover={20}
              gap={20}
              reverse
              paused={paused}
            >
              {rowTwo.map((rev) => (
                <ReviewCard key={`r2-${rev.id}`} review={rev} />
              ))}
            </InfiniteSlider>
          </div>
        </div>
      )}

      {/* Vertical guest visit videos + Read all link */}
      <div className="mx-auto mt-16 max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-[0.18em] text-gold uppercase">
              Evenings at Glimmer
            </p>
            <h3 className="mt-3 font-serif text-3xl font-normal text-cream">
              See the courtyard in motion
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-sand/85">
              Tree-lined outdoor tables, courtside conversations, and unhurried
              coffee until 11:00 PM.
            </p>
            <a
              href={CAFE_INFO.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-gold mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-blush uppercase hover:text-cream"
            >
              <span>Read all {CAFE_INFO.reviewCount} reviews on Google</span>
              <ArrowUpRight className="h-4 w-4 text-gold" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
            {MEDIA_ASSETS.reviewVideos.map((vid, idx) => (
              <InView key={vid.id} delay={idx * 0.08}>
                <div className="overflow-hidden rounded-2xl border border-blush/20 bg-ink/40 p-2 shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
                  <VideoBlock
                    src={vid.src}
                    poster={vid.poster}
                    ariaLabel={vid.ariaLabel}
                    className="aspect-[9/16] w-full rounded-xl bg-ink"
                  />
                  <div className="px-2.5 pb-1.5 pt-3 text-cream">
                    <p className="font-serif text-lg">{vid.title}</p>
                    <p className="text-xs text-sand/80">{vid.caption}</p>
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
