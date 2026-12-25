import { useEffect, useId, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { FORCE_DESKTOP_ON_MOBILE } from '../../config';
import { useLiteMode } from '../../context/useLiteMode';
import { useVideoManager } from '../../context/useVideoManager';

export interface VideoBlockProps {
  src: string;
  mobileSrc?: string;
  poster?: string;
  ariaLabel: string;
  className?: string;
  videoClassName?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
}

/**
 * Shared-manager <VideoBlock>:
 * - Lazy-loads source (`data-src` -> `src`) only when near viewport (`rootMargin: 320px`)
 * - Registers with VideoManagerContext (desktop max 6, mobile max 3 closest to viewport centre)
 * - Strictly muted (`video.muted = true` + attributes), playsInline, webkit-playsinline, loop
 * - Retries play() on canplay & loadeddata
 * - Shows subtle "Tap to play" overlay if autoplay is blocked (e.g. iOS Low Power Mode)
 * - Under prefers-reduced-motion: poster + visible Play/Pause toggle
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
}: VideoBlockProps) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const {
    register,
    unregister,
    setInView,
    autoplayBlocked,
    unlockAll,
    prefersReduced,
    saveData,
  } = useVideoManager();

  const { isLite, isTouch } = useLiteMode();
  const [isMobile, setIsMobile] = useState(() =>
    !FORCE_DESKTOP_ON_MOBILE && typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );
  const [sourceLoaded, setSourceLoaded] = useState(priority);
  const [reducedPlaying, setReducedPlaying] = useState(false);

  const objectFitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  useEffect(() => {
    if (FORCE_DESKTOP_ON_MOBILE || !mobileSrc) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [mobileSrc]);

  const targetSrc = (isTouch || isMobile) && mobileSrc ? mobileSrc : src;

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    video.muted = true;
    video.playsInline = true;

    register({ id, video, container, priority });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setSourceLoaded(true);
            setInView(id, true);
          } else {
            setInView(id, false);
          }
        }
      },
      { rootMargin: '320px 0px', threshold: 0.01 }
    );

    observer.observe(container);

    const retryPlay = () => {
      if (prefersReduced || saveData) return;
      setInView(id, true);
    };

    video.addEventListener('canplay', retryPlay);
    video.addEventListener('loadeddata', retryPlay);

    return () => {
      observer.disconnect();
      video.removeEventListener('canplay', retryPlay);
      video.removeEventListener('loadeddata', retryPlay);
      unregister(id);
    };
  }, [id, priority, register, setInView, unregister, prefersReduced, saveData]);

  const toggleReducedPlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    setSourceLoaded(true);
    if (reducedPlaying) {
      video.pause();
      setReducedPlaying(false);
    } else {
      video.muted = true;
      void video.play().catch(() => {});
      setReducedPlaying(true);
    }
  };

  if (isLite && !priority && poster) {
    return (
      <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
        <img
          src={poster}
          alt={ariaLabel}
          loading="lazy"
          decoding="async"
          className={`h-full w-full ${objectFitClass} ${videoClassName}`}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={sourceLoaded ? targetSrc : undefined}
        data-src={targetSrc}
        poster={poster}
        muted
        loop
        playsInline
        webkit-playsinline="true"
        autoPlay={!prefersReduced && !saveData && sourceLoaded}
        preload={priority ? 'auto' : 'metadata'}
        aria-label={ariaLabel}
        controls={false}
        disablePictureInPicture
        className={`h-full w-full ${objectFitClass} ${videoClassName}`}
      />

      {autoplayBlocked && !prefersReduced && !saveData && (
        <button
          type="button"
          onClick={unlockAll}
          aria-label={`Tap to play ${ariaLabel}`}
          className="absolute bottom-3 left-3 z-20 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-gold/60 bg-maroon/90 px-3 py-1.5 text-xs font-medium text-cream shadow-md"
        >
          <Play className="h-3.5 w-3.5 fill-gold text-gold" />
          <span>Tap to play</span>
        </button>
      )}

      {prefersReduced && (
        <button
          type="button"
          onClick={toggleReducedPlayback}
          aria-label={reducedPlaying ? 'Pause video' : 'Play video'}
          className="absolute bottom-3 right-3 z-20 flex h-11 w-11 items-center justify-center rounded-lg border border-gold/60 bg-maroon/90 text-cream shadow-md transition-colors hover:bg-maroon"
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
