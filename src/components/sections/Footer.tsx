import { ArrowUpRight } from 'lucide-react';
import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';
import { InstagramIcon } from '../ui/InstagramIcon';

const FOOTER_LINKS = [
  { label: 'Story', href: '#story' },
  { label: 'Menu & Specials', href: '#menu' },
  { label: 'The Space', href: '#about' },
  { label: 'Guest Love', href: '#reviews' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Visit', href: '#visit' },
];

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function Footer({ onOpenPrivacy, onOpenTerms }: FooterProps) {

  return (
    <footer className="border-t border-gold/35 bg-espresso pb-20 text-ivory wood-grain-dark md:pb-0">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sand/30 bg-ivory p-0.5">
                <img
                  src={MEDIA_ASSETS.logo}
                  alt={`${CAFE_INFO.brandName} logo`}
                  width={48}
                  height={48}
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <span className="block font-serif text-2xl font-normal tracking-[0.02em] text-ivory sm:text-3xl">
                  {CAFE_INFO.brandName}
                </span>
                <span className="block text-xs text-sand/75">
                  {CAFE_INFO.addressShort}
                </span>
              </div>
            </a>

            <p className="mt-5 max-w-sm font-serif text-lg italic text-sand/90">
              “{CAFE_INFO.tagline}”
            </p>

            <div className="mt-6">
              <a
                href={CAFE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sand/25 px-4 py-2.5 text-xs tracking-[0.1em] text-ivory uppercase transition-colors hover:border-gold hover:text-gold"
              >
                <InstagramIcon className="h-4 w-4 text-gold" strokeWidth={1.6} />
                <span>{CAFE_INFO.instagramHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.2em] text-gold uppercase">
              Explore
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-sand/85">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="link-gold inline-flex min-h-[36px] items-center hover:text-ivory"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit & Legal Column */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-medium tracking-[0.2em] text-gold uppercase">
              Visit &amp; Compliance
            </h3>
            <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-sand/80">
              <p>{CAFE_INFO.address}</p>
              <p className="pt-1 text-ivory">{CAFE_INFO.hoursSummary}</p>
              <p className="text-xs text-sand/70">
                {CAFE_INFO.services.join(' · ')}
              </p>
              <p className="pt-2 text-xs text-sand/65">
                FSSAI Lic. No.:{' '}
                {CAFE_INFO.fssaiNumber || '[TODO: Add FSSAI Licence Number]'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-sand/15 pt-7 text-xs text-sand/65 sm:flex-row sm:items-center">
          <p>
            © {CURRENT_YEAR} {CAFE_INFO.brandName} · Pune
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="link-gold text-sand/80 hover:text-ivory"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={onOpenTerms}
              className="link-gold text-sand/80 hover:text-ivory"
            >
              Terms of Use
            </button>
            <a href="#top" className="link-gold text-sand/80 hover:text-ivory">
              Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
