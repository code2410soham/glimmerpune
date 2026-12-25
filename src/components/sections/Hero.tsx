import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, MapPin, Pause, Play } from 'lucide-react';
import { CAFE_INFO, HERO_LOOP_WORDS, MEDIA_ASSETS } from '../../data/cafe';
import { FEATURES } from '../../config/features';
import { getActiveSeason } from '../../data/season';
import { getTimeAwareState, type TimeAwareState } from '../../lib/hours';
import { useLiteMode } from '../../context/useLiteMode';
import { useVideoManager } from '../../context/useVideoManager';
import { Magnetic, TextEffect, TextLoop } from '../motion/MotionPrimitives';

const PLAYLIST = MEDIA_ASSETS.heroPlaylist;

/**
 * Clean 16:9 framed Hero video stage (max-w-[1440px] centered on bg-cream):
 * - ZERO text, gradients, or tints overlaid on the video
 * - Play/Pause & reel indicator dots sit cleanly BELOW the video stage
 * - 2-col editorial text block below with time-aware greeting, seasonal greeting,
 *   live Open/Closed badge (aria-live="polite"), and CTAs
 * - Stacked A/B playlist (herovideo -> herovideo2 -> herovideo) with 0.8s crossfade
 */
export function Hero({ onHeroReady }: { onHeroReady?: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([
    null,
    null,
  ]);
  const { prefersReduced, saveData } = useVideoManager();
  const { isTouch, isLite } = useLiteMode();

  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [slotClip, setSlotClip] = useState<[number, number]>([0, 1 % PLAYLIST.length]);
  const [isPlaying, setIsPlaying] = useState(() => !prefersReduced && !saveData);
  const [tapToPlay, setTapToPlay] = useState(false);
  const [nextUnlocked, setNextUnlocked] = useState(false);
  const useMobileEncode = isTouch || isLite || saveData;

  const [timeState, setTimeState] = useState<TimeAwareState | null>(() =>
    FEATURES.timeAware && typeof window !== 'undefined'
      ? getTimeAwareState()
      : null
  );
  const [seasonGreeting] = useState<string | null>(() =>
    FEATURES.seasonal && typeof window !== 'undefined'
      ? getActiveSeason()?.greeting ?? null
      : null
  );

  const transitioningRef = useRef(false);
  const activeSlotRef = useRef<0 | 1>(0);
  const inViewRef = useRef(true);
  const manualPauseRef = useRef(false);

  useEffect(() => {
    if (!FEATURES.timeAware) return;
    const id = window.setInterval(() => setTimeState(getTimeAwareState()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const safePlay = useCallback(async (el: HTMLVideoElement | null) => {
    if (!el) return;
    el.muted = true;
    el.playsInline = true;
    try {
      await el.play();
      setTapToPlay(false);
      setIsPlaying(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setTapToPlay(true);
        setIsPlaying(false);
      }
    }
  }, []);

  const advancePlaylist = useCallback(() => {
    if (transitioningRef.current || prefersReduced || saveData || manualPauseRef.current) {
      return;
    }
    transitioningRef.current = true;

    const currentSlot = activeSlotRef.current;
    const nextSlot: 0 | 1 = currentSlot === 0 ? 1 : 0;
    const nextVideo = videoRefs.current[nextSlot];
    const currentVideo = videoRefs.current[currentSlot];

    if (nextVideo) {
      nextVideo.currentTime = 0;
      void safePlay(nextVideo);
    }

    activeSlotRef.current = nextSlot;
    setActiveSlot(nextSlot);

    window.setTimeout(() => {
      if (currentVideo) currentVideo.pause();
      setSlotClip((prev) => {
        const nextClipIdx = (prev[nextSlot] + 1) % PLAYLIST.length;
        const updated: [number, number] = [...prev] as [number, number];
        updated[currentSlot] = nextClipIdx;
        return updated;
      });
      transitioningRef.current = false;
    }, 820);
  }, [prefersReduced, saveData, safePlay]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const syncActive = () => {
      const activeVideo = videoRefs.current[activeSlotRef.current];
      if (!activeVideo) return;
      if (prefersReduced || saveData || manualPauseRef.current) {
        activeVideo.pause();
        setIsPlaying(false);
        return;
      }
      if (inViewRef.current && document.visibilityState === 'visible') {
        void safePlay(activeVideo);
      } else {
        activeVideo.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewRef.current = entry.isIntersecting;
          syncActive();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(stageEl);

    document.addEventListener('visibilitychange', syncActive);
    window.addEventListener('pageshow', syncActive);
    window.addEventListener('orientationchange', syncActive);

    syncActive();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncActive);
      window.removeEventListener('pageshow', syncActive);
      window.removeEventListener('orientationchange', syncActive);
    };
  }, [prefersReduced, saveData, safePlay]);

  const handleTimeUpdate = (slot: 0 | 1) => {
    if (slot !== activeSlotRef.current || transitioningRef.current) return;
    const video = videoRefs.current[slot];
    if (!video || !Number.isFinite(video.duration) || video.duration <= 1.2) return;
    if (video.currentTime >= video.duration - 0.8) {
      advancePlaylist();
    }
  };

  const handleEnded = (slot: 0 | 1) => {
    if (slot !== activeSlotRef.current) return;
    advancePlaylist();
  };

  const togglePlayback = () => {
    const activeVideo = videoRefs.current[activeSlotRef.current];
    if (!activeVideo) return;
    if (isPlaying) {
      manualPauseRef.current = true;
      activeVideo.pause();
      setIsPlaying(false);
    } else {
      manualPauseRef.current = false;
      void safePlay(activeVideo);
    }
  };

  const activeClipIdx = slotClip[activeSlot];

  return (
    <section
      id="top"
      className="bg-cream pb-14 pt-36 text-ink sm:pb-20 sm:pt-40"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Clean 16:9 Framed Video Stage — zero text/scrims over video */}
        <div
          ref={stageRef}
          className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-maroon/15 bg-ink shadow-[0_20px_56px_rgba(31,18,24,0.14)]"
        >
          {([0, 1] as const).map((slot) => {
            const clipIdx = slotClip[slot];
            const clip = PLAYLIST[clipIdx];
            const isActive = activeSlot === slot;
            return (
              <video
                key={`hero-slot-${slot}`}
                ref={(el) => {
                  videoRefs.current[slot] = el;
                }}
                src={
                  isActive || nextUnlocked
                    ? useMobileEncode
                      ? clip.mobileSrc
                      : clip.src
                    : undefined
                }
                poster={clip.poster}
                muted
                playsInline
                webkit-playsinline="true"
                autoPlay={isActive && !prefersReduced && !saveData}
                preload={isActive ? 'auto' : nextUnlocked ? 'metadata' : 'none'}
                controls={false}
                disablePictureInPicture
                aria-label={clip.ariaLabel}
                onTimeUpdate={() => handleTimeUpdate(slot)}
                onEnded={() => handleEnded(slot)}
                onLoadedData={() => {
                  if (slot === 0) {
                    setNextUnlocked(true);
                    onHeroReady?.();
                  }
                }}
                onCanPlay={() => {
                  if (slot === 0) {
                    setNextUnlocked(true);
                    onHeroReady?.();
                  }
                  if (
                    isActive &&
                    !prefersReduced &&
                    !saveData &&
                    !manualPauseRef.current &&
                    inViewRef.current
                  ) {
                    void safePlay(videoRefs.current[slot]);
                  }
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[800ms] ease-out ${
                  isActive ? 'z-10 opacity-100' : 'z-0 opacity-0'
                }`}
              />
            );
          })}
        </div>

        {/* Controls strictly BELOW the video stage */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-maroon/12 pb-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? 'Pause hero video' : 'Play hero video'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-maroon/20 bg-sand/65 px-3.5 py-1.5 text-xs font-medium tracking-[0.08em] text-ink uppercase transition-colors hover:border-gold"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-maroon" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-maroon" />
                  <span>{tapToPlay ? 'Tap to play' : 'Play'}</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2" role="status" aria-live="polite">
              <span className="sr-only">
                Playing hero reel {activeClipIdx + 1} of {PLAYLIST.length}
              </span>
              {PLAYLIST.map((clip, idx) => (
                <span
                  key={clip.id}
                  aria-hidden="true"
                  className={`h-2 rounded-full transition-all duration-500 ${
                    idx === activeClipIdx ? 'w-6 bg-maroon' : 'w-2 bg-maroon/25'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.14em] text-muted uppercase">
            {seasonGreeting && (
              <span className="rounded-lg border border-gold/45 bg-sand/65 px-3 py-1 font-medium text-maroon">
                {seasonGreeting}
              </span>
            )}
            <span aria-live="polite">
              {timeState ? timeState.badgeText : CAFE_INFO.hoursSummary}
            </span>
          </div>
        </div>

        {/* 2-Column Editorial Text Block below the video stage */}
        <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-medium tracking-[0.2em] text-berry uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              <span>
                {timeState ? `${timeState.greeting} · ` : ''}
                {CAFE_INFO.brandName} · {CAFE_INFO.addressShort}
              </span>
            </div>

            <TextEffect
              as="h1"
              className="font-serif text-[clamp(2.25rem,5.2vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.015em] text-ink text-balance"
            >
              {CAFE_INFO.tagline}
            </TextEffect>
          </div>

          <div className="lg:col-span-5">
            <p className="flex max-w-[60ch] flex-wrap items-baseline gap-x-1.5 text-base leading-relaxed text-muted">
              <span>
                Specialty coffee, seasonal signatures, and manual pourovers crafted for
              </span>
              <TextLoop
                items={HERO_LOOP_WORDS}
                className="font-serif text-xl italic text-maroon"
              />
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Magnetic>
                <a
                  href="#menu"
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-maroon px-6 py-3 text-xs font-medium tracking-[0.08em] text-cream uppercase shadow-[0_10px_24px_rgba(31,18,24,0.18)] transition-colors duration-300 hover:bg-berry"
                >
                  <span>View Menu</span>
                  <ArrowDownRight className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>
              </Magnetic>

              <Magnetic>
                <a
                  href="#visit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg border border-maroon/25 bg-sand/65 px-6 py-3 text-xs font-medium tracking-[0.08em] text-ink uppercase transition-colors duration-300 hover:border-gold hover:bg-sand"
                >
                  <MapPin className="h-4 w-4 text-maroon" strokeWidth={1.6} />
                  <span>Find Us</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
