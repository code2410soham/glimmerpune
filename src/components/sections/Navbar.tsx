import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';
import { AnimatedBackground, Magnetic } from '../motion/MotionPrimitives';
import { InstagramIcon } from '../ui/InstagramIcon';

const NAV_LINKS = [
  { id: 'story', label: 'Story', href: '#story' },
  { id: 'menu', label: 'Menu', href: '#menu' },
  { id: 'space', label: 'The Space', href: '#about' },
  { id: 'reviews', label: 'Guest Love', href: '#reviews' },
  { id: 'visit', label: 'Visit', href: '#visit' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'border-b border-plum/12 bg-ivory/95 py-2.5 text-espresso shadow-[0_6px_28px_rgba(41,32,25,0.06)]'
          : 'border-b border-ivory/10 bg-espresso/28 py-3.5 text-ivory'
      }`}
      style={{ backdropFilter: scrolled ? 'blur(6px)' : 'none' }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Official Logo (~44px high) */}
        <a
          href="#top"
          className="group flex min-h-[44px] items-center gap-3 focus-visible:outline-gold"
          aria-label={`${CAFE_INFO.brandName} home`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-plum/15 bg-ivory p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-[1.03]">
            <img
              src={MEDIA_ASSETS.logo}
              alt={`${CAFE_INFO.brandName} logo`}
              width={44}
              height={44}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="font-serif text-xl font-medium tracking-[0.02em] sm:text-2xl">
            Glimmer
          </span>
        </a>

        {/* Desktop Nav with Motion-Primitives AnimatedBackground */}
        <nav aria-label="Primary navigation" className="hidden items-center md:flex">
          <AnimatedBackground enableHover className="gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                data-id={link.id}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm tracking-[0.03em] transition-colors duration-300 ${
                  scrolled
                    ? 'text-espresso/85 hover:text-espresso'
                    : 'text-ivory/90 hover:text-ivory'
                }`}
              >
                {link.label}
              </a>
            ))}
          </AnimatedBackground>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <a
            href={CAFE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${CAFE_INFO.instagramHandle} on Instagram`}
            className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-300 hover:text-gold ${
              scrolled ? 'text-plum' : 'text-ivory/90'
            }`}
          >
            <InstagramIcon className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </a>

          <Magnetic>
            <a
              href="#visit"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-plum px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-ivory uppercase transition-colors duration-300 hover:bg-walnut"
            >
              Visit Us
            </a>
          </Magnetic>
        </div>

        {/* Mobile Menu Button (44px touch target) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors md:hidden ${
            scrolled
              ? 'border-plum/20 text-espresso hover:border-gold'
              : 'border-ivory/25 text-ivory hover:border-gold'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[68px] z-30 border-b border-plum/15 bg-ivory px-6 py-8 text-espresso shadow-[0_18px_40px_rgba(41,32,25,0.14)] md:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-plum/10 pb-2 font-serif text-2xl text-espresso transition-colors hover:text-plum"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-4 flex items-center justify-between pt-1">
                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-espresso"
                >
                  <InstagramIcon className="h-4 w-4 text-gold" strokeWidth={1.6} />
                  <span>{CAFE_INFO.instagramHandle}</span>
                </a>
                <a
                  href="#visit"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-plum px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-ivory uppercase"
                >
                  Visit Us
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
