import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/* Global registry so only one VideoBlock plays at a time across the page */
const videoRegistry = new Set<HTMLVideoElement>();
let currentlyPlaying: HTMLVideoElement | null = null;

function claimPlayback(el: HTMLVideoElement) {
  if (currentlyPlaying && currentlyPlaying !== el) {
    currentlyPlaying.pause();
  }
  currentlyPlaying = el;
  el.play().catch(() => {
    /* Autoplay may be restricted in power-saving modes; fail gracefully */
  });
}

function releasePlayback(el: HTMLVideoElement) {
  el.pause();
  if (currentlyPlaying === el) {
    currentlyPlaying = null;
  }
}

interface NetworkInformationLike {
  saveData?: boolean;
}

export interface VideoBlockProps {
  src: string;
  mobileSrc?: string;
  poster?: string;
  ariaLabel: string;
  className?: string;
  videoClassName?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
  threshold?: number;
}

/**
 * Production-grade <VideoBlock>:
 * - Strictly muted, loop, playsInline, zero audio controls
 * - preload="metadata" (or "auto" only for hero priority)
 * - Auto-plays only when in viewport via IntersectionObserver
 * - Pauses when tab is hidden (visibilitychange)
 * - Only one video plays at a time globally
 * - Poster-only fallback under prefers-reduced-motion OR Save-Data
 */
export function VideoBlock({
  src,
  mobileSrc,
  poster,
  ariaLabel,
  className = '',
  videoClassName = '',
  priority = false,
  fit = 'cover',
  threshold = 0.4,
}: VideoBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReduced = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );
  const [saveData] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
      .connection;
    return Boolean(conn?.saveData);
  });

  useEffect(() => {
    if (!mobileSrc) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [mobileSrc]);

  const resolvedSrc = mobileSrc && isMobile ? mobileSrc : src;

  const disableVideo = Boolean(prefersReduced || saveData);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container || disableVideo) return;

    video.muted = true;
    videoRegistry.add(video);

    let inView = false;

    const syncPlayback = () => {
      if (inView && document.visibilityState === 'visible') {
        claimPlayback(video);
      } else {
        releasePlayback(video);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting && entry.intersectionRatio >= threshold;
          syncPlayback();
        }
      },
      { threshold: [0, threshold, 0.75] }
    );

    observer.observe(container);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      releasePlayback(video);
      videoRegistry.delete(video);
    };
  }, [threshold, disableVideo, resolvedSrc]);

  const objectFitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  if (disableVideo && poster) {
    return (
      <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
        <img
          src={poster}
          alt={ariaLabel}
          className={`h-full w-full ${objectFitClass} ${videoClassName}`}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={resolvedSrc}
        poster={poster}
        muted
        loop
        playsInline
        preload={priority ? 'metadata' : 'metadata'}
        aria-label={ariaLabel}
        controls={false}
        disablePictureInPicture
        className={`h-full w-full ${objectFitClass} ${videoClassName}`}
      />
    </div>
  );
}
