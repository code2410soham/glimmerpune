import { memo, useEffect, useRef, useState } from 'react';
import { MapPin, Menu, X } from 'lucide-react';
import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';
import { useLiteMode } from '../../context/useLiteMode';
import { AnimatedBackground } from '../motion/MotionPrimitives';
import { DisclaimerTicker } from '../ui/DisclaimerTicker';
import { InstagramIcon } from '../ui/InstagramIcon';

const NAV_LINKS = [
  { id: 'story', label: 'Story', href: '#story' },
  { id: 'menu', label: 'Menu', href: '#menu' },
  { id: 'about', label: 'Space', href: '#about' },
  { id: 'reviews', label: 'Reviews', href: '#reviews' },
  { id: 'visit', label: 'Visit', href: '#visit' },
];

/**
 * Floating creative brand header:
 * - Solid warm cream surface (NO backdrop-filter/blur), max-w-[1280px], 12px from top, radius 14px
 * - Hairline gold border, subtle shadow; compacts slightly on scroll down (>80px) via CSS attribute
 * - Zero React scroll re-renders: scroll progress & compact state driven via rAF + refs/CSS vars
 * - Wordmark collapses smoothly on scroll-down, brief glimmer sweep on logo hover/focus
 * - Active-section indicator via IntersectionObserver (`aria-current="location"`)
 * - 2px gold scroll progress line along bottom edge (`transform: scaleX`)
 * - Sticky disclaimer ticker sits directly beneath the floating bar
 */
export const Navbar = memo(function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const { isLite } = useLiteMode();

  const [activeSection, setActiveSection] = useState<string>('story');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Scroll-direction compacting + scaleX progress bar in rAF (zero React re-renders)
  useEffect(() => {
    let lastY = window.scrollY;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const progress = Math.min(Math.max(y / maxScroll, 0), 1);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const header = headerRef.current;
      if (header) {
        const scrollingDown = y > 80 && y > lastY + 2;
        const scrollingUp = y < lastY - 2 || y <= 80;
        if (scrollingDown) {
          header.setAttribute('data-compact', 'true');
        } else if (scrollingUp) {
          header.setAttribute('data-compact', 'false');
        }
        header.setAttribute('data-elevated', y > 16 ? 'true' : 'false');
      }
      lastY = y;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Track active section with IntersectionObserver
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Focus trap & scroll lock for narrow mobile drawer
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
    <header
      ref={headerRef}
      data-compact="false"
      data-elevated="false"
      className="site-floating-header fixed inset-x-0 top-0 z-40"
    >
      {/* Floating Bar Wrapper (12px from top, max-w 1280px, solid cream, hairline gold border) */}
      <div className="px-3 pt-3 sm:px-5">
        <div className="floating-bar relative mx-auto max-w-[1280px] overflow-hidden rounded-[14px] border border-gold/45 bg-cream text-ink transition-transform duration-300">
          <div className="floating-bar-inner flex items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
            {/* Logo Badge + Collapsing Wordmark + Glimmer Hover Sweep */}
            <a
              href="#top"
              className="logo-glimmer group flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-gold"
              aria-label={`${CAFE_INFO.brandName} home`}
            >
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-maroon/15 bg-cream p-0.5">
                <img
                  src={MEDIA_ASSETS.logo}
                  alt={`${CAFE_INFO.brandName} logo`}
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="logo-wordmark font-serif text-xl font-medium tracking-[0.02em] text-ink sm:text-2xl">
                Glimmer
              </span>
            </a>

            {/* Desktop Nav with AnimatedBackground sliding highlight & aria-current */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center md:flex"
            >
              <AnimatedBackground
                enableHover
                defaultValue={activeSection}
                className="gap-0.5 lg:gap-1"
              >
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <a
                      key={link.id}
                      data-id={link.id}
                      href={link.href}
                      aria-current={isActive ? 'location' : undefined}
                      className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm tracking-[0.02em] transition-colors duration-200 ${
                        isActive
                          ? 'font-medium text-maroon'
                          : 'text-ink/80 hover:text-maroon'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </AnimatedBackground>
            </nav>

            {/* Right Actions */}
            <div className="hidden shrink-0 items-center gap-2.5 md:flex lg:gap-3">
              <a
                href={CAFE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow ${CAFE_INFO.instagramHandle} on Instagram`}
                className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-maroon/15 text-maroon transition-colors hover:border-gold hover:bg-sand/60"
              >
                <InstagramIcon className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </a>

              <a
                href="#visit"
                className={`${
                  isLite ? '' : 'btn-light-sweep'
                } relative inline-flex min-h-[44px] items-center overflow-hidden whitespace-nowrap rounded-[10px] bg-maroon px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-cream uppercase transition-colors hover:bg-berry`}
              >
                Visit Us
              </a>
            </div>

            {/* Narrow/Mobile Menu Toggle (<768px only when forced-desktop is off) */}
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={
                mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-maroon/20 text-ink transition-colors hover:border-gold md:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* 2px Gold Scroll Progress Line on Header Bottom Edge (transform: scaleX only) */}
          <div
            ref={progressRef}
            aria-hidden="true"
            className="h-[2px] w-full origin-left bg-gold"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Slim Sticky Disclaimer Ticker directly below floating bar */}
      <div className="mt-2">
        <DisclaimerTicker />
      </div>

      {/* Full-Screen Overlay Menu for narrow (<768px) layouts */}
      {mobileOpen && (
        <nav
          ref={drawerRef}
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-cream px-6 py-6 text-ink md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-serif text-2xl font-medium text-maroon">
              Glimmer
            </span>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                toggleBtnRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-maroon/20 text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[52px] items-center border-b border-maroon/12 font-serif text-3xl text-ink transition-colors hover:text-maroon"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-maroon/15 pt-5">
            <a
              href={CAFE_INFO.googleDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[10px] bg-maroon px-4 text-xs font-medium tracking-[0.08em] text-cream uppercase"
            >
              <MapPin className="h-4 w-4 text-gold" />
              <span>Directions</span>
            </a>
            <a
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[10px] border border-maroon/20 px-4 text-xs font-medium tracking-[0.08em] text-maroon uppercase"
            >
              <InstagramIcon className="h-4 w-4 text-gold" />
              <span>Instagram</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
});
