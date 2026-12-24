import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { FEATURES } from '../../config/features';

/**
 * Subtle courtside hairline SVG divider with a tiny ball that rolls/bounces
 * along the baseline on scroll (transform only, disabled in reduced-motion).
 */
export function CourtsideDivider({
  dark = false,
}: {
  dark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const ballX = useTransform(scrollYProgress, [0, 1], ['-38%', '38%']);
  const ballY = useTransform(scrollYProgress, [0, 0.35, 0.5, 0.65, 1], [0, -10, 0, -6, 0]);

  if (!FEATURES.courtside) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative overflow-hidden py-4 ${
        dark ? 'bg-maroon' : 'bg-cream'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center px-5 sm:px-8 lg:px-12">
        <svg
          viewBox="0 0 1200 24"
          className="h-6 w-full opacity-35"
          fill="none"
          preserveAspectRatio="none"
        >
          <line
            x1="0"
            y1="12"
            x2="1200"
            y2="12"
            stroke={dark ? '#F2C9D0' : '#4D192B'}
            strokeWidth="1"
          />
          <line
            x1="600"
            y1="2"
            x2="600"
            y2="22"
            stroke="#C49A59"
            strokeWidth="1.5"
          />
          <circle
            cx="600"
            cy="12"
            r="5"
            stroke="#C49A59"
            strokeWidth="1"
          />
        </svg>

        {!prefersReduced && (
          <motion.svg
            viewBox="0 0 16 16"
            style={{ x: ballX, y: ballY }}
            className="pointer-events-none absolute h-3.5 w-3.5 will-change-transform"
          >
            <circle cx="8" cy="8" r="6" fill="#C49A59" />
            <circle
              cx="8"
              cy="8"
              r="6"
              stroke={dark ? '#1F1218' : '#F7F0E6'}
              strokeWidth="1"
              fill="none"
            />
          </motion.svg>
        )}
      </div>
    </div>
  );
}
