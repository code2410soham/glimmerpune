import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { Navbar } from './components/sections/Navbar';
import { Hero } from './components/sections/Hero';
import { MarqueeStrip } from './components/ui/MarqueeStrip';
import { AboutSection } from './components/sections/AboutSection';
import { MenuSection } from './components/sections/MenuSection';
import { ReviewsSection } from './components/sections/ReviewsSection';
import { FaqSection } from './components/sections/FaqSection';
import { VisitSection } from './components/sections/VisitSection';
import { EnquirySection } from './components/sections/EnquirySection';
import { Footer } from './components/sections/Footer';
import { LegalModal, type LegalDocType } from './components/sections/LegalModal';
import { DesktopCursor, ScrollProgress } from './components/motion/MotionPrimitives';
import { MobileCtaBar } from './components/ui/MobileCtaBar';
import { ScrollToTop } from './components/ui/ScrollToTop';
import { CAFE_INFO, MEDIA_ASSETS } from './data/cafe';

function NotFoundView() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center text-espresso">
      <img
        src={MEDIA_ASSETS.logo}
        alt={`${CAFE_INFO.brandName} logo`}
        width={72}
        height={72}
        className="mb-6 h-16 w-16 rounded-2xl border border-plum/15 bg-ivory p-1 object-contain"
      />
      <p className="text-xs font-medium tracking-[0.2em] text-muted uppercase">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-serif text-4xl text-espresso sm:text-5xl">
        Nothing brewing on this page.
      </h1>
      <p className="mt-4 max-w-md text-sm text-muted">
        Return to {CAFE_INFO.brandName} in Koregaon Park Annexe, Pune.
      </p>
      <a
        href="/"
        className="mt-8 inline-flex min-h-[44px] items-center rounded-lg bg-plum px-6 py-3 text-xs font-medium tracking-[0.1em] text-ivory uppercase hover:bg-walnut"
      >
        Back to Glimmer
      </a>
    </main>
  );
}

export function App() {
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const isKnownRoute =
    window.location.pathname === '/' ||
    window.location.pathname === '/index.html';

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -64 });
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  if (!isKnownRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <NotFoundView />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="grain-surface min-h-screen bg-ivory text-espresso">
        <ScrollProgress />
        <DesktopCursor />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-plum focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content">
          <Hero />
          <MarqueeStrip />
          <MenuSection />
          <AboutSection />
          <ReviewsSection />
          <FaqSection />
          <VisitSection />
          <EnquirySection onOpenPrivacy={() => setLegalDoc('privacy')} />
        </main>

        <Footer
          onOpenPrivacy={() => setLegalDoc('privacy')}
          onOpenTerms={() => setLegalDoc('terms')}
        />

        <MobileCtaBar />
        <ScrollToTop />

        <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
      </div>
    </MotionConfig>
  );
}

export default App;
