import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import { CAFE_INFO } from '../../data/cafe';
import { InView, Magnetic } from '../motion/MotionPrimitives';
import { InstagramIcon } from '../ui/InstagramIcon';

const INDIAN_PHONE_REGEX = /^(\+91[\s-]?)?[6-9]\d{9}$/;

const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(80, 'Name must be under 80 characters.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(120, 'Email must be under 120 characters.'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || INDIAN_PHONE_REGEX.test(val),
      'Enter a valid 10-digit Indian mobile number (e.g. +91 9876543210).'
    ),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a short note (at least 10 characters).')
    .max(600, 'Message must be under 600 characters.'),
  consent: z.boolean().refine((v) => v === true, {
    message: 'Please accept our Privacy Policy to send an enquiry.',
  }),
  /* Honeypot field — must stay empty */
  companyWebsite: z.string().max(0).optional(),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

interface EnquirySectionProps {
  onOpenPrivacy: () => void;
}

export function EnquirySection({ onOpenPrivacy }: EnquirySectionProps) {
  const [submitted, setSubmitted] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [lastSubmitMs, setLastSubmitMs] = useState(0);

  const formEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT as
    | string
    | undefined;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      message: '',
      consent: false,
      companyWebsite: '',
    },
  });

  const onSubmit = async (data: EnquiryValues) => {
    /* Honeypot silent drop */
    if (data.companyWebsite && data.companyWebsite.length > 0) return;

    /* Client-side rate limiting (15s cooldown) */
    const now = window.performance.now();
    if (lastSubmitMs > 0 && now - lastSubmitMs < 15_000) {
      setRateLimited(true);
      return;
    }
    setRateLimited(false);
    setLastSubmitMs(now);

    if (formEndpoint) {
      const res = await fetch(formEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone || 'Not provided',
          message: data.message,
        }),
      });
      if (!res.ok) {
        throw new Error('Submission failed');
      }
      setSubmitted(true);
      reset();
      return;
    }

    /* Clean fallback when no serverless endpoint is configured */
    setSubmitted(true);
    reset();
  };

  return (
    <section
      id="enquire"
      className="border-t border-plum/12 bg-ivory py-20 text-espresso wood-grain-subtle sm:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        <InView className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-muted uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>Say Hello</span>
          </div>
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-espresso">
            Group mornings, pop-ups &amp; enquiries
          </h2>
          <p className="mt-5 max-w-[55ch] text-sm leading-relaxed text-muted sm:text-base">
            Planning a courtside coffee morning, private gathering, or brand
            collaboration in Pune? Send us a note or reach out directly on
            Instagram.
          </p>

          <div className="mt-8">
            <a
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border border-plum/20 bg-sand/30 px-5 py-3 text-xs font-medium tracking-[0.08em] text-plum uppercase transition-colors hover:border-gold"
            >
              <InstagramIcon className="h-4 w-4 text-gold" strokeWidth={1.6} />
              <span>DM {CAFE_INFO.instagramHandle}</span>
            </a>
          </div>
        </InView>

        <InView delay={0.1} className="lg:col-span-7">
          {submitted ? (
            <div
              role="status"
              className="rounded-2xl border border-gold/45 bg-sand/30 p-8 text-espresso sm:p-10"
            >
              <CheckCircle2 className="h-8 w-8 text-plum" strokeWidth={1.5} />
              <h3 className="mt-4 font-serif text-3xl text-espresso">
                {formEndpoint ? 'Thank you — message received.' : 'Ready to connect.'}
              </h3>
              <p className="mt-3 max-w-[55ch] text-sm leading-relaxed text-muted">
                {formEndpoint
                  ? 'We have received your note and will get back to you soon.'
                  : 'Direct email delivery is not yet connected on this site. Please message us on @glimmerpune on Instagram for the fastest reply.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-plum px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-ivory uppercase hover:bg-walnut"
                >
                  <InstagramIcon className="h-4 w-4 text-gold" />
                  <span>Message @glimmerpune</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="min-h-[44px] rounded-lg border border-plum/20 px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-espresso uppercase hover:border-gold"
                >
                  Send another note
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5 rounded-2xl border border-plum/15 bg-sand/25 p-6 shadow-[0_10px_32px_rgba(41,32,25,0.05)] sm:p-8"
            >
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="companyWebsite">Company Website</label>
                <input
                  id="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('companyWebsite')}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block text-xs font-medium tracking-[0.12em] text-espresso uppercase"
                  >
                    Name *
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    autoComplete="name"
                    {...register('name')}
                    aria-invalid={Boolean(errors.name)}
                    className="mt-2 w-full rounded-lg border border-plum/20 bg-ivory px-4 py-3 text-sm text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-xs text-plum">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="block text-xs font-medium tracking-[0.12em] text-espresso uppercase"
                  >
                    Email *
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    autoComplete="email"
                    {...register('email')}
                    aria-invalid={Boolean(errors.email)}
                    className="mt-2 w-full rounded-lg border border-plum/20 bg-ivory px-4 py-3 text-sm text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    placeholder="you@example.com"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1.5 text-xs text-plum">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-phone"
                  className="block text-xs font-medium tracking-[0.12em] text-espresso uppercase"
                >
                  Mobile (Optional · India +91)
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  autoComplete="tel"
                  {...register('phone')}
                  aria-invalid={Boolean(errors.phone)}
                  className="mt-2 w-full rounded-lg border border-plum/20 bg-ivory px-4 py-3 text-sm text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  placeholder="+91 98765 43210"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1.5 text-xs text-plum">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-message"
                  className="block text-xs font-medium tracking-[0.12em] text-espresso uppercase"
                >
                  Message *
                </label>
                <textarea
                  id="enquiry-message"
                  rows={4}
                  {...register('message')}
                  aria-invalid={Boolean(errors.message)}
                  className="mt-2 w-full rounded-lg border border-plum/20 bg-ivory px-4 py-3 text-sm text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  placeholder="Tell us what you have in mind..."
                />
                {errors.message && (
                  <p role="alert" className="mt-1.5 text-xs text-plum">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <div>
                <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-xs leading-relaxed text-muted">
                  <input
                    type="checkbox"
                    {...register('consent')}
                    className="mt-1 h-4 w-4 rounded border-plum/30 accent-plum"
                  />
                  <span>
                    I consent to {CAFE_INFO.brandName} processing my details to
                    respond to this enquiry in accordance with the{' '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="underline decoration-gold underline-offset-2 hover:text-espresso"
                    >
                      Privacy Policy
                    </button>
                    .
                  </span>
                </label>
                {errors.consent && (
                  <p role="alert" className="mt-1 text-xs text-plum">
                    {errors.consent.message}
                  </p>
                )}
              </div>

              {rateLimited && (
                <p role="alert" className="text-xs text-plum">
                  Please wait a few seconds before submitting again.
                </p>
              )}

              <Magnetic>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-plum px-7 py-3.5 text-xs font-medium tracking-[0.1em] text-ivory uppercase transition-colors hover:bg-walnut disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5 text-gold" />
                  <span>{isSubmitting ? 'Sending…' : 'Send Enquiry'}</span>
                </button>
              </Magnetic>
            </form>
          )}
        </InView>
      </div>
    </section>
  );
}
