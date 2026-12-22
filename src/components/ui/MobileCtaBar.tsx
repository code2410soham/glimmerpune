import { MapPin, Phone } from 'lucide-react';
import { CAFE_INFO } from '../../data/cafe';
import { InstagramIcon } from './InstagramIcon';

/**
 * Sticky mobile CTA bar (thumb-friendly 44px+ targets, safe-area inset aware).
 */
export function MobileCtaBar() {
  return (
    <nav
      aria-label="Quick mobile actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-plum/15 bg-ivory/95 px-3 py-2 shadow-[0_-8px_28px_rgba(41,32,25,0.1)] md:hidden"
      style={{
        backdropFilter: 'blur(8px)',
        paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        {CAFE_INFO.phone && (
          <a
            href={`tel:${CAFE_INFO.phone.replace(/\s+/g, '')}`}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-plum/20 bg-sand/35 px-3 text-xs font-medium tracking-[0.06em] text-espresso uppercase"
          >
            <Phone className="h-3.5 w-3.5 text-plum" />
            <span>Call</span>
          </a>
        )}
        <a
          href={CAFE_INFO.googleDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-plum px-3 text-xs font-medium tracking-[0.06em] text-ivory uppercase"
        >
          <MapPin className="h-3.5 w-3.5 text-gold" />
          <span>Directions</span>
        </a>
        <a
          href={CAFE_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-plum/20 bg-ivory px-3 text-xs font-medium tracking-[0.06em] text-plum uppercase"
        >
          <InstagramIcon className="h-3.5 w-3.5 text-gold" />
          <span>Instagram</span>
        </a>
      </div>
    </nav>
  );
}
