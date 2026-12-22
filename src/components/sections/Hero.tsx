import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, MapPin } from 'lucide-react';
import { CAFE_INFO, HERO_LOOP_WORDS, MEDIA_ASSETS } from '../../data/cafe';
import { Magnetic, TextEffect, TextLoop } from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [activeClip, setActiveClip] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-maroon"
    >
      {/* Dual-video crossfade playlist: both herovideo.mp4 & herovideo2.mp4 play */}
      <motion.div
        style={prefersReduced ? undefined : { y: mediaY }}
        className="absolute inset-0 will-change-transform"
      >
        {MEDIA_ASSETS.heroPlaylist.map((clip, idx) => {
          const isActive = idx === activeClip;
          return (
            <div
              key={clip.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none -z-10'
              }`}
            >
              <VideoBlock
                src={clip.src}
                mobileSrc={clip.mobileSrc}
                poster={clip.poster}
                ariaLabel={clip.ariaLabel}
                priority={idx === 0}
                loop={false}
                onEnded={() =>
                  setActiveClip((prev) => (prev + 1) % MEDIA_ASSETS.heroPlaylist.length)
                }
                className="h-full w-full"
              />
            </div>
          );
        })}

        {/* Deep maroon + ink scrim for crisp contrast against bright video frames */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/94 via-maroon/58 to-ink/42"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink/75 via-maroon/30 to-transparent"
        />
      </motion.div>

      {/* Foreground Content */}
      <motion.div
        style={prefersReduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-36 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24"
      >
        <div className="max-w-3xl">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 flex items-center gap-3 text-xs tracking-[0.22em] text-blush uppercase"
          >
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>
              {CAFE_INFO.brandName} · {CAFE_INFO.addressShort}
            </span>
          </motion.div>

          <TextEffect
            as="h1"
            delay={0.1}
            className="font-serif text-[clamp(2.65rem,6.2vw,5.25rem)] font-normal leading-[1.03] tracking-[-0.015em] text-cream"
          >
            {CAFE_INFO.tagline}
          </TextEffect>

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-wrap items-baseline gap-x-1.5 max-w-[60ch] text-base leading-relaxed text-sand sm:text-lg"
          >
            <span>
              Specialty coffee, seasonal signatures, and manual pourovers crafted for
            </span>
            <TextLoop
              items={HERO_LOOP_WORDS}
              className="font-serif text-xl italic text-blush sm:text-2xl"
            />
          </motion.p>

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4"
          >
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
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg border border-sand/55 bg-ink/45 px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-cream uppercase transition-colors duration-300 hover:border-gold hover:bg-ink/70 sm:w-auto"
              >
                <MapPin className="h-4 w-4 text-gold" strokeWidth={1.6} />
                <span>Find Us</span>
              </a>
            </Magnetic>
          </motion.div>
        </div>

        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.85 }}
          className="mt-12 hidden items-center justify-between border-t border-cream/15 pt-5 text-xs tracking-[0.16em] text-sand/90 uppercase sm:flex"
        >
          <span>{CAFE_INFO.hoursSummary}</span>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2" aria-label="Hero video switcher">
              {MEDIA_ASSETS.heroPlaylist.map((clip, idx) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => setActiveClip(idx)}
                  aria-label={`Play hero reel ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeClip ? 'w-6 bg-gold' : 'w-2 bg-sand/45 hover:bg-sand'
                  }`}
                />
              ))}
            </div>
            <a href="#story" className="link-gold text-cream hover:text-blush">
              Our story
            </a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
