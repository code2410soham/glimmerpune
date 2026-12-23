import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, MapPin, Pause, Play } from 'lucide-react';
import { CAFE_INFO, HERO_LOOP_WORDS, MEDIA_ASSETS } from '../../data/cafe';
import { FORCE_DESKTOP_ON_MOBILE } from '../../config';
import { useVideoManager } from '../../context/useVideoManager';
import { Magnetic, TextEffect, TextLoop } from '../motion/MotionPrimitives';

const PLAYLIST = MEDIA_ASSETS.heroPlaylist;

/**
 * True stacked A/B looping Hero video playlist:
 * herovideo.mp4 -> herovideo2.mp4 -> herovideo.mp4 ... forever
 * with ~0.8s crossfade via timeupdate (duration - 0.8s) + ended fallback.
 * Never uses the `loop` attribute. Resumes on visibilitychange, pageshow,
 * orientationchange, and scroll-back.
 */
export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([
    null,
    null,
  ]);
  const { prefersReduced, saveData } = useVideoManager();

  const [isMobile, setIsMobile] = useState(() =>
    !FORCE_DESKTOP_ON_MOBILE && typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );

  // `activeSlot` (0 = A, 1 = B), `slotClip` holds the playlist index loaded in each slot
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [slotClip, setSlotClip] = useState<[number, number]>([0, 1]);
  const [reducedPlaying, setReducedPlaying] = useState(false);
  const [tapToPlay, setTapToPlay] = useState(false);

  const transitioningRef = useRef(false);
  const activeSlotRef = useRef<0 | 1>(0);
  const inViewRef = useRef(true);

  useEffect(() => {
    if (FORCE_DESKTOP_ON_MOBILE) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const getSrc = useCallback(
    (clipIdx: number) => {
      const clip = PLAYLIST[clipIdx % PLAYLIST.length];
      return isMobile ? clip.mobileSrc : clip.src;
    },
    [isMobile]
  );

  const safePlay = useCallback(async (el: HTMLVideoElement | null) => {
    if (!el) return;
    el.muted = true;
    el.playsInline = true;
    try {
      await el.play();
      setTapToPlay(false);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setTapToPlay(true);
      }
    }
  }, []);

  const advancePlaylist = useCallback(() => {
    if (transitioningRef.current || prefersReduced || saveData) return;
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

    // After 800ms crossfade completes, pause old slot and preload the following clip
    window.setTimeout(() => {
      if (currentVideo) {
        currentVideo.pause();
      }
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
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const syncActive = () => {
      const activeVideo = videoRefs.current[activeSlotRef.current];
      if (!activeVideo) return;
      if (prefersReduced || saveData) {
        activeVideo.pause();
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
    observer.observe(heroEl);

    const onOrientation = () => syncActive();
    document.addEventListener('visibilitychange', syncActive);
    window.addEventListener('pageshow', syncActive);
    window.addEventListener('orientationchange', onOrientation);

    // Initial play
    syncActive();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncActive);
      window.removeEventListener('pageshow', syncActive);
      window.removeEventListener('orientationchange', onOrientation);
    };
  }, [prefersReduced, saveData, safePlay]);

  const handleTimeUpdate = (slot: 0 | 1) => {
    if (slot !== activeSlotRef.current || transitioningRef.current) return;
    const video = videoRefs.current[slot];
    if (!video || !Number.isFinite(video.duration) || video.duration <= 1.2) {
      return;
    }
    if (video.currentTime >= video.duration - 0.8) {
      advancePlaylist();
    }
  };

  const handleEnded = (slot: 0 | 1) => {
    if (slot !== activeSlotRef.current) return;
    advancePlaylist();
  };

  const handleTapToPlay = () => {
    const activeVideo = videoRefs.current[activeSlotRef.current];
    void safePlay(activeVideo);
  };

  const toggleReducedPlayback = () => {
    const activeVideo = videoRefs.current[activeSlotRef.current];
    if (!activeVideo) return;
    if (reducedPlaying) {
      activeVideo.pause();
      setReducedPlaying(false);
    } else {
      void safePlay(activeVideo);
      setReducedPlaying(true);
    }
  };

  const activeClipIdx = slotClip[activeSlot];

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative flex h-[clamp(620px,56.25vw,820px)] w-full items-end overflow-hidden bg-maroon"
    >
      {/* Stacked A/B Hero Video Elements (full-bleed from top=0) */}
      <div className="absolute inset-0">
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
              src={getSrc(clipIdx)}
              poster={clip.poster}
              muted
              playsInline
              webkit-playsinline="true"
              autoPlay={isActive && !prefersReduced && !saveData}
              preload="auto"
              controls={false}
              disablePictureInPicture
              aria-label={clip.ariaLabel}
              onTimeUpdate={() => handleTimeUpdate(slot)}
              onEnded={() => handleEnded(slot)}
              onCanPlay={() => {
                if (
                  isActive &&
                  !prefersReduced &&
                  !saveData &&
                  inViewRef.current
                ) {
                  void safePlay(videoRefs.current[slot]);
                }
              }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[800ms] ease-out ${
                isActive ? 'z-0 opacity-100' : '-z-10 opacity-0'
              }`}
            />
          );
        })}

        {/* Deep maroon + ink scrim for crisp WCAG AA contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/94 via-maroon/62 to-ink/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink/78 via-maroon/35 to-transparent"
        />
      </div>

      {/* Foreground Content (clears sticky navbar + ticker at top, sits in lower frame) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 sm:pb-16 sm:pt-36 lg:px-12 lg:pb-20">
        <div className="max-w-3xl">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs tracking-[0.2em] text-blush uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>
              {CAFE_INFO.brandName} · {CAFE_INFO.addressShort}
            </span>
          </div>

          <TextEffect
            as="h1"
            className="font-serif text-[clamp(2.25rem,9vw,4.5rem)] font-normal leading-[1.06] tracking-[-0.015em] text-cream text-balance"
          >
            {CAFE_INFO.tagline}
          </TextEffect>

          <p className="mt-5 flex max-w-[60ch] flex-wrap items-baseline gap-x-1.5 text-base leading-relaxed text-sand sm:text-lg">
            <span>
              Specialty coffee, seasonal signatures, and manual pourovers crafted
              for
            </span>
            <TextLoop
              items={HERO_LOOP_WORDS}
              className="font-serif text-xl italic text-blush sm:text-2xl"
            />
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:mt-9 sm:flex-row sm:items-center sm:gap-4">
            <Magnetic>
              <a
                href="#menu"
                className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-maroon px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-cream uppercase shadow-[0_12px_30px_rgba(31,18,24,0.36)] transition-colors duration-300 hover:bg-berry sm:w-auto"
              >
                <span>View Menu</span>
                <ArrowDownRight className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </Magnetic>

            <Magnetic>
              <a
                href="#visit"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg border border-sand/60 bg-ink/50 px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-cream uppercase transition-colors duration-300 hover:border-gold hover:bg-ink/75 sm:w-auto"
              >
                <MapPin className="h-4 w-4 text-gold" strokeWidth={1.6} />
                <span>Find Us</span>
              </a>
            </Magnetic>

            {tapToPlay && !prefersReduced && (
              <button
                type="button"
                onClick={handleTapToPlay}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-gold/60 bg-ink/70 px-4 py-2 text-xs font-medium tracking-[0.08em] text-cream uppercase"
              >
                <Play className="h-3.5 w-3.5 fill-gold text-gold" />
                <span>Tap to play video</span>
              </button>
            )}

            {prefersReduced && (
              <button
                type="button"
                onClick={toggleReducedPlayback}
                aria-label={reducedPlaying ? 'Pause hero video' : 'Play hero video'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-gold/60 bg-ink/70 px-4 py-2 text-xs font-medium tracking-[0.08em] text-cream uppercase"
              >
                {reducedPlaying ? (
                  <Pause className="h-3.5 w-3.5 text-gold" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-gold" />
                )}
                <span>{reducedPlaying ? 'Pause video' : 'Play video'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 hidden items-center justify-between border-t border-cream/15 pt-5 text-xs tracking-[0.16em] text-sand/90 uppercase sm:flex">
          <span>{CAFE_INFO.hoursSummary}</span>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2" role="status" aria-live="polite">
              <span className="sr-only">
                Playing hero reel {activeClipIdx + 1} of {PLAYLIST.length}
              </span>
              {PLAYLIST.map((clip, idx) => (
                <span
                  key={clip.id}
                  aria-hidden="true"
                  className={`h-2 rounded-full transition-all duration-500 ${
                    idx === activeClipIdx ? 'w-6 bg-gold' : 'w-2 bg-sand/45'
                  }`}
                />
              ))}
            </div>
            <a href="#story" className="link-gold text-cream hover:text-blush">
              Our story
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
