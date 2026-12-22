import { Info } from 'lucide-react';
import { CAFE_INFO } from '../../data/cafe';
import { InView } from '../motion/MotionPrimitives';
import { InstagramIcon } from '../ui/InstagramIcon';

interface EnquirySectionProps {
  onOpenPrivacy: () => void;
}

/**
 * Concept Preview Enquiry Section:
 * Real form submission & visitor data collection are disabled while this site
 * is an unofficial concept preview. Visitors are directed to @glimmerpune for
 * official café enquiries, or the designer's contact for concept feedback.
 */
export function EnquirySection({ onOpenPrivacy }: EnquirySectionProps) {
  return (
    <section
      id="enquire"
      className="border-t border-maroon/12 bg-cream py-20 text-ink sm:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        <InView className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-berry uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>Concept Preview · Demo Only</span>
          </div>
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-ink">
            Connect with Glimmer officially
          </h2>
          <p className="mt-5 max-w-[55ch] text-sm leading-relaxed text-muted sm:text-base">
            This is an unofficial concept preview, so form submissions and
            visitor data collection are disabled. For official café updates or
            enquiries, reach out directly to {CAFE_INFO.instagramHandle} on
            Instagram.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-maroon px-5 py-3 text-xs font-medium tracking-[0.08em] text-cream uppercase transition-colors hover:bg-berry"
            >
              <InstagramIcon className="h-4 w-4 text-gold" strokeWidth={1.6} />
              <span>Official Instagram {CAFE_INFO.instagramHandle}</span>
            </a>
          </div>
        </InView>

        <InView delay={0.1} className="lg:col-span-7">
          <div className="space-y-5 rounded-2xl border border-maroon/15 bg-sand/65 p-6 shadow-[0_10px_32px_rgba(31,18,24,0.06)] sm:p-8">
            <div className="flex items-start gap-3 rounded-xl border border-gold/45 bg-cream/90 p-4 text-xs leading-relaxed text-ink">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-maroon" />
              <p>
                <strong>Demo only:</strong> Interactive enquiry fields are
                disabled in this unofficial concept preview. No visitor data is
                collected or sent on behalf of Glimmer Coffee Bar. Concept
                feedback: [TODO: your email/WhatsApp].
              </p>
            </div>

            <fieldset disabled className="space-y-4 opacity-70">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="demo-name"
                    className="block text-xs font-medium tracking-[0.12em] text-ink uppercase"
                  >
                    Name
                  </label>
                  <input
                    id="demo-name"
                    type="text"
                    readOnly
                    placeholder="Demo only — disabled"
                    className="mt-2 w-full rounded-lg border border-maroon/20 bg-cream px-4 py-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="demo-email"
                    className="block text-xs font-medium tracking-[0.12em] text-ink uppercase"
                  >
                    Email
                  </label>
                  <input
                    id="demo-email"
                    type="email"
                    readOnly
                    placeholder="Demo only — disabled"
                    className="mt-2 w-full rounded-lg border border-maroon/20 bg-cream px-4 py-3 text-sm text-ink"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="demo-message"
                  className="block text-xs font-medium tracking-[0.12em] text-ink uppercase"
                >
                  Message
                </label>
                <textarea
                  id="demo-message"
                  rows={3}
                  readOnly
                  placeholder="Demo only — no submissions accepted on this preview"
                  className="mt-2 w-full rounded-lg border border-maroon/20 bg-cream px-4 py-3 text-sm text-ink"
                />
              </div>

              <button
                type="button"
                disabled
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-lg bg-maroon/60 px-6 py-3 text-xs font-medium tracking-[0.1em] text-cream uppercase"
              >
                Demo Only — Submissions Disabled
              </button>
            </fieldset>

            <p className="text-xs text-muted">
              Read our{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="underline decoration-gold underline-offset-2 hover:text-ink"
              >
                Privacy Policy
              </button>{' '}
              notice.
            </p>
          </div>
        </InView>
      </div>
    </section>
  );
}
