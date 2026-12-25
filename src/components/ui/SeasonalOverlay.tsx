import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FEATURES } from '../../config/features';
import { useLiteMode } from '../../context/useLiteMode';
import { getActiveSeason, type SeasonId } from '../../data/season';

const SNOW_SPECKS = [
  { left: '4%', delay: '0s', duration: '11s', size: 4 },
  { left: '11%', delay: '2.5s', duration: '13s', size: 3 },
  { left: '89%', delay: '1.2s', duration: '12s', size: 4 },
  { left: '94%', delay: '4s', duration: '14s', size: 3 },
  { left: '97%', delay: '0.6s', duration: '10s', size: 3.5 },
  { left: '2%', delay: '3.2s', duration: '15s', size: 3 },
];

/**
 * Subtle seasonal decorative particles along screen edges only.
 * Respects FEATURES.seasonal & prefers-reduced-motion (static under reduced-motion).
 */
export function SeasonalOverlay() {
  const prefersReduced = useReducedMotion();
  const { isTouch, isLowEnd, isLite } = useLiteMode();
  const [seasonId] = useState<SeasonId | null>(() => {
    if (!FEATURES.seasonal || typeof window === 'undefined') return null;
    return getActiveSeason()?.id ?? null;
  });

  if (
    !FEATURES.seasonal ||
    seasonId !== 'christmas' ||
    isTouch ||
    isLowEnd ||
    isLite
  ) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {SNOW_SPECKS.map((flake, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-full bg-gold/55"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            top: prefersReduced ? `${15 + i * 13}%` : '-12px',
            animation: prefersReduced
              ? 'none'
              : `seasonal-fall ${flake.duration} linear ${flake.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
