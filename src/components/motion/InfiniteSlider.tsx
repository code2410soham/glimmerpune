import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  type AnimationPlaybackControls,
} from 'framer-motion';
import { cn } from '../../lib/utils';

export interface InfiniteSliderProps {
  children: ReactNode;
  gap?: number;
  /** Normal speed in pixels per second */
  speed?: number;
  /** Slower speed in pixels per second on hover (e.g. 20) */
  speedOnHover?: number;
  /** Scroll right instead of left */
  reverse?: boolean;
  /** External pause override */
  paused?: boolean;
  className?: string;
}

/**
 * Motion-Primitives InfiniteSlider with smooth hover-speed deceleration (`speedOnHover`).
 * Uses GPU-accelerated translateX via MotionValue + ResizeObserver.
 */
export function InfiniteSlider({
  children,
  gap = 20,
  speed = 55,
  speedOnHover = 20,
  reverse = false,
  paused = false,
  className,
}: InfiniteSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [contentSize, setContentSize] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(speed);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const translation = useMotionValue(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const measure = () => {
      // Track contains 2 identical copies; half the scrollWidth + gap/2 is one cycle
      const half = (el.scrollWidth + gap) / 2;
      if (half > 0) setContentSize(half);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gap, children]);

  useEffect(() => {
    if (contentSize <= 0) return;

    if (paused) {
      return;
    }

    const from = reverse ? -contentSize : 0;
    const to = reverse ? 0 : -contentSize;

    let controls: AnimationPlaybackControls;

    if (isTransitioning) {
      const current = translation.get();
      const remainingDistance = Math.abs(to - current);
      const transitionDuration = remainingDistance / Math.max(currentSpeed, 1);

      controls = animate(translation, [current, to], {
        ease: 'linear',
        duration: transitionDuration,
        onComplete: () => {
          setIsTransitioning(false);
        },
      });
    } else {
      const fullDuration = contentSize / Math.max(currentSpeed, 1);
      controls = animate(translation, [from, to], {
        ease: 'linear',
        duration: fullDuration,
        repeat: Infinity,
        repeatType: 'loop',
        repeatDelay: 0,
        onRepeat: () => {
          translation.set(from);
        },
      });
    }

    return () => controls?.stop();
  }, [
    translation,
    currentSpeed,
    contentSize,
    gap,
    isTransitioning,
    reverse,
    paused,
  ]);

  const hoverProps =
    speedOnHover !== undefined
      ? {
          onMouseEnter: () => {
            setIsTransitioning(true);
            setCurrentSpeed(speedOnHover);
          },
          onMouseLeave: () => {
            setIsTransitioning(true);
            setCurrentSpeed(speed);
          },
        }
      : {};

  return (
    <div className={cn('overflow-hidden', className)}>
      <motion.div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={{
          x: translation,
          gap: `${gap}px`,
        }}
        {...hoverProps}
      >
        {children}
        {children}
      </motion.div>
    </div>
  );
}
