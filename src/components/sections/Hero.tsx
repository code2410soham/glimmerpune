import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, MapPin } from 'lucide-react';
import { CAFE_INFO, HERO_LOOP_WORDS, MEDIA_ASSETS } from '../../data/cafe';
import { Magnetic, TextEffect, TextLoop } from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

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
      className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-espresso"
    >
      {/* Full-bleed muted hero video */}
      <motion.div
        style={prefersReduced ? undefined : { y: mediaY }}
        className="absolute inset-0 will-change-transform"
      >
        <VideoBlock
          src={MEDIA_ASSETS.heroVideoDesktop}
          mobileSrc={MEDIA_ASSETS.heroVideoMobile}
          poster={MEDIA_ASSETS.heroPoster}
          ariaLabel="Glimmer Coffee Bar in Koregaon Park Annexe, Pune"
          priority
          threshold={0.1}
          className="h-full w-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-espresso/92 via-espresso/45 to-espresso/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-espresso/70 via-espresso/20 to-transparent"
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
            className="mb-5 flex items-center gap-3 text-xs tracking-[0.22em] text-sand uppercase"
          >
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>
              {CAFE_INFO.brandName} · {CAFE_INFO.addressShort}
            </span>
          </motion.div>

          <TextEffect
            as="h1"
            delay={0.1}
            className="font-serif text-[clamp(2.65rem,6.2vw,5.2rem)] font-normal leading-[1.04] tracking-[-0.015em] text-ivory"
          >
            {CAFE_INFO.tagline}
          </TextEffect>

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-[60ch] text-base leading-relaxed text-sand/95 sm:text-lg"
          >
            Specialty coffee, seasonal signatures, and manual pourovers crafted
            for <TextLoop items={HERO_LOOP_WORDS} className="font-serif italic text-gold" />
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
                className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-plum px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-ivory uppercase shadow-[0_12px_30px_rgba(41,32,25,0.34)] transition-colors duration-300 hover:bg-walnut sm:w-auto"
              >
                <span>View Menu</span>
                <ArrowDownRight className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </Magnetic>

            <Magnetic>
              <a
                href="#visit"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg border border-sand/55 bg-espresso/40 px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-ivory uppercase transition-colors duration-300 hover:border-gold hover:bg-espresso/65 sm:w-auto"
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
          className="mt-12 hidden items-center justify-between border-t border-ivory/15 pt-5 text-xs tracking-[0.16em] text-sand/85 uppercase sm:flex"
        >
          <span>{CAFE_INFO.hoursSummary}</span>
          <a href="#story" className="link-gold text-sand/90 hover:text-ivory">
            Our story
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
