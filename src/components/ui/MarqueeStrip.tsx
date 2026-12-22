import { CAFE_INFO, MARQUEE_PHRASES, MEDIA_ASSETS } from '../../data/cafe';
import { InView } from '../motion/MotionPrimitives';

export function MarqueeStrip() {
  const repeated = [...MARQUEE_PHRASES, ...MARQUEE_PHRASES];

  return (
    <>
      <div
        className="relative overflow-hidden border-y border-gold/25 bg-maroon py-4 text-cream"
        aria-label="Glimmer Coffee Bar highlights"
      >
        <div className="animate-marquee items-center">
          {repeated.map((phrase, idx) => (
            <div key={`${phrase}-${idx}`} className="flex shrink-0 items-center">
              <span className="font-serif text-lg tracking-wide text-cream/95 sm:text-xl">
                {phrase}
              </span>
              <span
                aria-hidden="true"
                className="mx-7 inline-block h-1.5 w-1.5 rotate-45 bg-gold"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Brand Manifesto */}
      <section
        id="story"
        className="border-b border-maroon/12 bg-cream py-20 text-ink sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 md:grid-cols-12 lg:px-12">
          <InView className="mx-auto w-full max-w-[300px] md:col-span-5 md:mx-0">
            <div className="overflow-hidden rounded-2xl border border-maroon/15 bg-sand p-2 shadow-[0_14px_38px_rgba(31,18,24,0.09)]">
              <img
                src={MEDIA_ASSETS.coverPage}
                alt="Glimmer — The Glimmer of Pune illustration showing the coffee bar beside a padel court."
                width={1080}
                height={1350}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-xl object-contain"
              />
            </div>
          </InView>

          <InView delay={0.1} className="md:col-span-7">
            <div className="mb-4 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-berry uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              <span>The Manifesto</span>
            </div>
            <h2 className="font-serif text-[clamp(2.1rem,4vw,3.4rem)] font-normal leading-[1.08] text-ink">
              {CAFE_INFO.tagline}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.8] text-muted sm:text-base">
              Born courtside in Koregaon Park Annexe, {CAFE_INFO.brandName} is
              equal parts craft coffee bar and neighbourhood hangout — where
              dessert-inspired iced signatures sit beside thoughtful manual
              pourovers, toasted sourdough, and easy open-air conversation from
              8:00 AM until 11:00 PM.
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {CAFE_INFO.services.map((service) => (
                <span
                  key={service}
                  className="rounded-lg border border-maroon/18 bg-sand/70 px-4 py-2 text-xs font-medium tracking-[0.08em] text-maroon uppercase"
                >
                  {service}
                </span>
              ))}
              <span className="rounded-lg border border-court/25 bg-court/10 px-4 py-2 text-xs font-medium tracking-[0.08em] text-court uppercase">
                Courtside · Pune
              </span>
            </div>
          </InView>
        </div>
      </section>
    </>
  );
}
