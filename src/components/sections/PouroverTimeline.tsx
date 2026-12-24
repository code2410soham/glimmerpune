import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FEATURES } from '../../config/features';
import { InView } from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

interface TimelineStep {
  id: string;
  number: string;
  title: string;
  caption: string;
  mediaType: 'video' | 'image';
  src: string;
  poster?: string;
  alt: string;
}

/*
 * 5-step story grounded strictly in what is visible in the actual Glimmer videos & posters:
 * menuvideo.mp4 (whole-bean bags), menu9.jpg (two glass drippers), interior1.mp4 (Espresso & Slow Bar),
 * menu16.mp4 (layered ruby iced drink), menu15.mp4 (Glimmer cup on blue court).
 */
const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 'step-roast',
    number: '01',
    title: 'Whole-bean trials',
    caption: 'Roasted bags on the bar — tasting and dialling in every origin before it joins the menu.',
    mediaType: 'video',
    src: '/media/menuvideo.mp4',
    poster: '/media/menuvideo-poster.jpg',
    alt: 'Whole-bean coffee bags on the counter at Glimmer Coffee Bar.',
  },
  {
    id: 'step-filter',
    number: '02',
    title: 'Pour, taste, repeat',
    caption: 'Side-by-side glass pourover drippers testing clarity and balance.',
    mediaType: 'image',
    src: '/media/menu9.jpg',
    alt: 'Two glass pour-over drippers side by side at Glimmer Coffee Bar.',
  },
  {
    id: 'step-bar',
    number: '03',
    title: 'Espresso Bar & Slow Bar',
    caption: 'Warm light across both bars — pulling espresso and brewing manual filters.',
    mediaType: 'video',
    src: '/media/interior1.mp4',
    poster: '/media/interior1-poster.jpg',
    alt: 'Glimmer Espresso Bar and Slow Bar counter.',
  },
  {
    id: 'step-craft',
    number: '04',
    title: 'Layered finishes',
    caption: 'Chilled, colour-layered pours finished with playful garnishes.',
    mediaType: 'video',
    src: '/media/menu16.mp4',
    poster: '/media/menu16-poster.jpg',
    alt: 'Layered ruby-red iced drink garnished on a wooden board.',
  },
  {
    id: 'step-cup',
    number: '05',
    title: 'Courtside in hand',
    caption: 'Ready to carry out beside the courts in Koregaon Park Annexe.',
    mediaType: 'video',
    src: '/media/menu15.mp4',
    poster: '/media/menu15-poster.jpg',
    alt: 'Glimmer takeaway cup on the blue court.',
  },
];

export function PouroverTimeline() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!FEATURES.pouroverTimeline || prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 }
    );

    for (const el of stepRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [prefersReduced]);

  if (!FEATURES.pouroverTimeline) return null;

  const activeStep = TIMELINE_STEPS[activeIndex] ?? TIMELINE_STEPS[0];

  return (
    <section
      id="journey"
      aria-label="From bean to cup"
      className="border-t border-maroon/12 bg-cream py-20 text-ink sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <InView className="mb-12 border-b border-maroon/12 pb-8">
          <div className="mb-3 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-berry uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>From Bean to Cup</span>
          </div>
          <h2 className="font-serif text-[clamp(2rem,4vw,3.3rem)] font-normal leading-[1.08] text-ink">
            Every drink gets its moment
          </h2>
        </InView>

        {prefersReduced ? (
          /* Reduced-motion fallback: static stacked steps */
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {TIMELINE_STEPS.map((step) => (
              <article
                key={step.id}
                className="overflow-hidden rounded-2xl border border-maroon/15 bg-sand/55 p-4"
              >
                {step.mediaType === 'video' ? (
                  <VideoBlock
                    src={step.src}
                    poster={step.poster}
                    ariaLabel={step.alt}
                    className="aspect-[4/5] w-full rounded-xl bg-ink"
                  />
                ) : (
                  <img
                    src={step.src}
                    alt={step.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full rounded-xl bg-ink object-contain"
                  />
                )}
                <div className="pt-4">
                  <span className="text-xs font-medium tracking-[0.16em] text-gold uppercase">
                    Step {step.number}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted">{step.caption}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Sticky scroll-driven layout */
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Step rail + narrative triggers */}
            <div className="space-y-6 lg:col-span-6">
              {TIMELINE_STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={step.id}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    data-step-index={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`cursor-pointer rounded-2xl border p-6 transition-all duration-300 ${
                      isActive
                        ? 'border-gold bg-sand/75 shadow-[0_12px_32px_rgba(31,18,24,0.08)]'
                        : 'border-maroon/12 bg-cream opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                          isActive
                            ? 'bg-maroon text-cream'
                            : 'border border-maroon/25 text-maroon'
                        }`}
                      >
                        {step.number}
                      </span>
                      <h3 className="font-serif text-2xl text-ink">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {step.caption}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Right: Sticky media stage + step progress dots */}
            <div className="lg:col-span-6">
              <div className="sticky top-32 rounded-2xl border border-maroon/15 bg-maroon p-3 shadow-[0_18px_48px_rgba(31,18,24,0.16)]">
                {activeStep.mediaType === 'video' ? (
                  <VideoBlock
                    key={activeStep.id}
                    src={activeStep.src}
                    poster={activeStep.poster}
                    ariaLabel={activeStep.alt}
                    className="aspect-[4/5] w-full rounded-xl bg-ink"
                  />
                ) : (
                  <img
                    src={activeStep.src}
                    alt={activeStep.alt}
                    className="aspect-[4/5] w-full rounded-xl bg-ink object-contain"
                  />
                )}

                <div className="flex items-center justify-between gap-4 px-2 pb-1 pt-3 text-cream">
                  <span className="font-serif text-lg">{activeStep.title}</span>
                  <div className="flex items-center gap-2">
                    {TIMELINE_STEPS.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Jump to step ${s.number}: ${s.title}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeIndex ? 'w-6 bg-gold' : 'w-2 bg-sand/40'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
