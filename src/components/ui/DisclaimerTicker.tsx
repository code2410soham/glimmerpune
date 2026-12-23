import { useState } from 'react';
import { CAFE_INFO } from '../../data/cafe';

const STATIC_TEXT =
  'UNOFFICIAL CONCEPT PREVIEW · Not the official Glimmer Coffee Bar website · Designed independently, not affiliated with or endorsed by Glimmer Coffee Bar · All logos, photos and videos belong to Glimmer Coffee Bar · Official updates: @glimmerpune on Instagram';

function TickerSegment({ isDuplicate = false }: { isDuplicate?: boolean }) {
  return (
    <span
      aria-hidden={isDuplicate ? true : undefined}
      className="inline-flex shrink-0 items-center whitespace-nowrap"
    >
      <span>
        UNOFFICIAL CONCEPT PREVIEW · Not the official Glimmer Coffee Bar
        website · Designed independently, not affiliated with or endorsed by
        Glimmer Coffee Bar · All logos, photos and videos belong to Glimmer
        Coffee Bar · Official updates:{' '}
        <a
          href={CAFE_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isDuplicate ? -1 : 0}
          className="underline decoration-gold underline-offset-2 transition-colors hover:text-blush"
        >
          @glimmerpune
        </a>{' '}
        on Instagram
      </span>
      <span aria-hidden="true" className="mx-5 text-gold">
        ◆
      </span>
    </span>
  );
}

/**
 * Slim full-width unofficial concept preview disclaimer ticker.
 * Sticky directly below the navbar, pauses on hover/focus/touch,
 * static sr-only copy for screen readers, swipeable static line under prefers-reduced-motion.
 */
export function DisclaimerTicker() {
  const [touchPaused, setTouchPaused] = useState(false);

  return (
    <div
      role="note"
      aria-label="Unofficial concept preview disclaimer"
      data-paused={touchPaused}
      onTouchStart={() => setTouchPaused(true)}
      onTouchEnd={() => setTouchPaused(false)}
      className="disclaimer-ticker-group relative flex h-9 w-full items-center overflow-hidden border-y border-gold/30 bg-maroon text-cream sm:h-11"
    >
      {/* Static non-moving text for screen readers */}
      <p className="sr-only">{STATIC_TEXT}</p>

      {/* Motion-reduced: static swipeable line; Standard: seamless infinite marquee */}
      <div className="disclaimer-ticker-track flex w-max items-center pl-5 text-[12px] font-medium tracking-[0.09em] uppercase">
        <TickerSegment />
        <TickerSegment isDuplicate />
      </div>
    </div>
  );
}
