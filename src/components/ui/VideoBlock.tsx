import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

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
  loop?: boolean;
  onEnded?: () => void;
}

/**
 * Resilient <VideoBlock>:
 * - All visible videos play simultaneously (no single-video lock)
 * - video.muted = true via ref + muted, loop, playsInline, autoPlay
 * - Retries play() on mount, canplay, loadeddata, and visibilitychange
 * - Pauses only when far off-screen (generous 250px rootMargin) & auto-resumes on re-entry
 * - Under prefers-reduced-motion: renders a small visible Play/Pause toggle
 * - Strictly muted, zero audio UI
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
  loop = true,
  onEnded,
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
  const [reducedPlaying, setReducedPlaying] = useState(false);

  useEffect(() => {
    if (!mobileSrc) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [mobileSrc]);

  const resolvedSrc = mobileSrc && isMobile ? mobileSrc : src;

  const tryPlay = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    video.playsInline = true;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        /* Browser autoplay policy may defer until interaction/canplay */
      });
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    video.muted = true;

    if (prefersReduced || saveData) {
      video.pause();
      return;
    }

    let inViewport = priority;

    const sync = () => {
      if (inViewport && document.visibilityState === 'visible') {
        tryPlay(video);
      } else {
        video.pause();
      }
    };

    const onCanPlay = () => {
      if (inViewport && document.visibilityState === 'visible') {
        tryPlay(video);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewport = entry.isIntersecting;
          sync();
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );

    observer.observe(container);
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('loadeddata', onCanPlay);
    document.addEventListener('visibilitychange', sync);

    if (priority) {
      tryPlay(video);
    }

    return () => {
      observer.disconnect();
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('loadeddata', onCanPlay);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [prefersReduced, saveData, priority, resolvedSrc, tryPlay]);

  const toggleReducedPlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedPlaying) {
      video.pause();
      setReducedPlaying(false);
    } else {
      tryPlay(video);
      setReducedPlaying(true);
    }
  };

  const objectFitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={resolvedSrc}
        poster={poster}
        muted
        loop={loop}
        playsInline
        autoPlay={!prefersReduced && !saveData}
        preload={priority ? 'auto' : 'metadata'}
        aria-label={ariaLabel}
        controls={false}
        disablePictureInPicture
        onEnded={onEnded}
        className={`h-full w-full ${objectFitClass} ${videoClassName}`}
      />

      {prefersReduced && (
        <button
          type="button"
          onClick={toggleReducedPlayback}
          aria-label={reducedPlaying ? 'Pause video' : 'Play video'}
          className="absolute bottom-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-lg border border-gold/60 bg-maroon/90 text-cream shadow-md transition-colors hover:bg-maroon"
        >
          {reducedPlaying ? (
            <Pause className="h-4 w-4 text-gold" />
          ) : (
            <Play className="h-4 w-4 text-gold" />
          )}
        </button>
      )}
    </div>
  );
}
