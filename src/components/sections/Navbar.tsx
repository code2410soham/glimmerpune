import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';
import { AnimatedBackground, Magnetic } from '../motion/MotionPrimitives';
import { DisclaimerTicker } from '../ui/DisclaimerTicker';
import { InstagramIcon } from '../ui/InstagramIcon';

const NAV_LINKS = [
  { id: 'story', label: 'Story', href: '#story' },
  { id: 'menu', label: 'Menu', href: '#menu' },
  { id: 'space', label: 'Space', href: '#about' },
  { id: 'reviews', label: 'Reviews', href: '#reviews' },
  { id: 'visit', label: 'Visit', href: '#visit' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    if (!mobileOpen) return;

    const drawer = drawerRef.current;
    const focusables = drawer
      ? Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          )
        )
      : [];
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`transition-colors duration-300 ${
          scrolled
            ? 'border-b border-maroon/12 bg-cream py-2.5 text-ink shadow-[0_6px_24px_rgba(31,18,24,0.06)]'
            : 'border-b border-cream/10 bg-ink/55 py-3 text-cream'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <a
          href="#top"
          className="group flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-gold"
          aria-label={`${CAFE_INFO.brandName} home`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-maroon/15 bg-cream p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-[1.03]">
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

        {/* Single-line tablet & desktop nav */}
        <nav aria-label="Primary navigation" className="hidden items-center md:flex">
          <AnimatedBackground enableHover className="gap-0.5 lg:gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                data-id={link.id}
                href={link.href}
                className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm tracking-[0.02em] transition-colors duration-300 lg:px-3.5 ${
                  scrolled
                    ? 'text-ink/85 hover:text-ink'
                    : 'text-cream/90 hover:text-cream'
                }`}
              >
                {link.label}
              </a>
            ))}
          </AnimatedBackground>
        </nav>

        <div className="hidden shrink-0 items-center gap-3 md:flex lg:gap-4">
          <a
            href={CAFE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${CAFE_INFO.instagramHandle} on Instagram`}
            className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-300 hover:text-gold ${
              scrolled ? 'text-maroon' : 'text-cream/90'
            }`}
          >
            <InstagramIcon className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </a>

          <Magnetic>
            <a
              href="#visit"
              className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg bg-maroon px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-cream uppercase transition-colors duration-300 hover:bg-berry lg:px-5"
            >
              Visit Us
            </a>
          </Magnetic>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors md:hidden ${
            scrolled
              ? 'border-maroon/20 text-ink hover:border-gold'
              : 'border-cream/25 text-cream hover:border-gold'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        </div>
      </div>

      {/* Slim sticky disclaimer ticker directly below navbar */}
      <DisclaimerTicker />

      {/* Focus-trapped Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            ref={drawerRef}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[104px] z-30 border-b border-maroon/15 bg-cream px-6 py-8 text-ink shadow-[0_18px_40px_rgba(31,18,24,0.14)] md:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-maroon/10 pb-2 font-serif text-2xl text-ink transition-colors hover:text-maroon"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-4 flex items-center justify-between pt-1">
                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-ink"
                >
                  <InstagramIcon className="h-4 w-4 text-gold" strokeWidth={1.6} />
                  <span>{CAFE_INFO.instagramHandle}</span>
                </a>
                <a
                  href="#visit"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-maroon px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-cream uppercase"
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
