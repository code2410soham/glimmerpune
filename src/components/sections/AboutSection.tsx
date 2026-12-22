import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';
import { InView } from '../motion/MotionPrimitives';
import { VideoBlock } from '../ui/VideoBlock';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative bg-ivory py-24 text-espresso wood-grain-subtle sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Interior Walkthrough Video */}
          <InView className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-plum/15 bg-espresso shadow-[0_18px_48px_rgba(41,32,25,0.14)]">
              <VideoBlock
                src={MEDIA_ASSETS.interiorVideo}
                poster={MEDIA_ASSETS.displayImage2}
                ariaLabel="Interior and outdoor seating atmosphere at Glimmer Coffee Bar"
                className="aspect-[4/5] w-full sm:aspect-[9/11]"
              />
            </div>
            <p className="mt-3.5 text-xs tracking-[0.14em] text-muted uppercase">
              {CAFE_INFO.neighborhood} · {CAFE_INFO.city}
            </p>
          </InView>

          {/* Space Story + Layered Display Imagery */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <InView>
              <div className="mb-5 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-muted uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                <span>The Space</span>
              </div>
              <h2 className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-normal leading-[1.08] tracking-[-0.01em] text-espresso">
                A calm corner under the trees, lit for evening pours.
              </h2>
              <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.8] text-muted sm:text-base">
                Step inside for quiet indoor seating or linger outside in the
                tree-lined courtyard. Whether you are stopping by post-match or
                settling in with friends until late evening, the space moves at
                your pace.
              </p>
            </InView>

            {/* Layered display posters (un-cropped) */}
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5">
              <InView delay={0.1}>
                <div className="overflow-hidden rounded-2xl border border-plum/12 bg-sand/25 p-2 shadow-[0_12px_32px_rgba(41,32,25,0.08)]">
                  <img
                    src={MEDIA_ASSETS.displayImage1}
                    alt="Glimmer display poster: A different kind of balance."
                    width={1080}
                    height={1350}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-xl object-contain transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
              </InView>
              <InView delay={0.2} className="sm:mt-10">
                <div className="overflow-hidden rounded-2xl border border-plum/12 bg-sand/25 p-2 shadow-[0_12px_32px_rgba(41,32,25,0.08)]">
                  <img
                    src={MEDIA_ASSETS.displayImage2}
                    alt="Glimmer display poster: Every good idea starts somewhere. Ours started with coffee."
                    width={1080}
                    height={1350}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-xl object-contain transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
              </InView>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
