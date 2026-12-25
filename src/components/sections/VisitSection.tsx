import { useEffect, useState } from 'react';
import { ArrowUpRight, Clock, MapPin, Sparkles } from 'lucide-react';
import { CAFE_INFO } from '../../data/cafe';
import { getLiveOpenStatus, type LiveOpenStatus } from '../../lib/hours';
import { InView, Magnetic } from '../motion/MotionPrimitives';
import { InstagramIcon } from '../ui/InstagramIcon';

export function VisitSection() {
  const [status, setStatus] = useState<LiveOpenStatus>(() => getLiveOpenStatus());
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setStatus(getLiveOpenStatus()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="visit"
      className="relative border-t border-maroon/12 bg-cream py-24 text-ink sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Details Card */}
          <InView className="flex flex-col justify-between rounded-2xl border border-maroon/15 bg-sand/75 p-7 shadow-[0_14px_38px_rgba(31,18,24,0.07)] sm:p-10 lg:col-span-5">
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-berry uppercase">
                  <span aria-hidden="true" className="h-px w-8 bg-gold" />
                  <span>Visit Us</span>
                </div>

                {/* Live Asia/Kolkata Open/Closed Badge */}
                <span
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-medium ${
                    status.isOpen
                      ? 'border-gold/60 bg-cream text-ink'
                      : 'border-maroon/25 bg-maroon/10 text-maroon'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      status.isOpen ? 'bg-gold' : 'bg-maroon'
                    }`}
                  />
                  <span>
                    {status.label} · {status.detail}
                  </span>
                </span>
              </div>

              <h2 className="font-serif text-[clamp(2.2rem,3.8vw,3.3rem)] font-normal leading-[1.08] text-ink">
                {CAFE_INFO.brandName}
              </h2>

              <div className="mt-8 space-y-6 text-sm text-ink/90">
                <div className="flex items-start gap-3.5 border-b border-maroon/12 pb-5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">
                      Address
                    </p>
                    <p className="mt-1 leading-relaxed">{CAFE_INFO.address}</p>
                    <p className="mt-1 text-xs text-muted">
                      Plus code: {CAFE_INFO.plusCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-b border-maroon/12 pb-5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
                  <div className="w-full">
                    <p className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">
                      Opening Hours
                    </p>
                    <p className="mt-1 font-medium text-maroon">
                      {CAFE_INFO.hoursSummary}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs text-muted sm:grid-cols-2">
                      {CAFE_INFO.hours.map((row) => (
                        <div
                          key={row.day}
                          className="flex items-baseline justify-between gap-3"
                        >
                          <span className="font-medium text-ink/80">
                            {row.day.slice(0, 3)}
                          </span>
                          <span className="whitespace-nowrap">{row.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">
                      Experience &amp; Social
                    </p>
                    <p className="mt-1 leading-relaxed">
                      {CAFE_INFO.services.join(' · ')}
                    </p>
                    <a
                      href={CAFE_INFO.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-gold mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-maroon"
                    >
                      <InstagramIcon className="h-4 w-4 text-gold" strokeWidth={1.6} />
                      <span>{CAFE_INFO.instagramHandle}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Magnetic className="flex-1">
                <a
                  href={CAFE_INFO.googleDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-maroon px-5 py-3.5 text-xs font-medium tracking-[0.1em] text-cream uppercase transition-colors duration-300 hover:bg-berry"
                >
                  <span>Get Directions</span>
                  <ArrowUpRight className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Magnetic>
              <a
                href={CAFE_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-court/35 bg-cream px-5 py-3.5 text-xs font-medium tracking-[0.1em] text-court uppercase transition-colors duration-300 hover:bg-court hover:text-cream"
              >
                <span>View on Maps</span>
              </a>
            </div>
          </InView>

          {/* Click-to-Load Google Maps Facade (saves heavy third-party iframe cost on load) */}
          <InView
            delay={0.12}
            className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl border border-maroon/15 bg-sand/70 lg:col-span-7"
          >
            {mapLoaded ? (
              <iframe
                title={`${CAFE_INFO.brandName} location on Google Maps`}
                src={CAFE_INFO.googleMapsEmbedUrl}
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-popups"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full min-h-[420px] w-full border-0"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/50 bg-maroon text-gold">
                  <MapPin className="h-6 w-6" strokeWidth={1.6} />
                </div>
                <h3 className="font-serif text-2xl text-ink">
                  {CAFE_INFO.neighborhood}, {CAFE_INFO.city}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-muted">
                  {CAFE_INFO.address}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMapLoaded(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-maroon px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-cream uppercase transition-colors hover:bg-berry"
                  >
                    <MapPin className="h-3.5 w-3.5 text-gold" />
                    <span>Load Interactive Map</span>
                  </button>
                  <a
                    href={CAFE_INFO.googleDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-maroon/25 bg-cream px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-ink uppercase hover:border-gold"
                  >
                    <span>Directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-maroon" />
                  </a>
                </div>
              </div>
            )}
          </InView>
        </div>
      </div>
    </section>
  );
}
