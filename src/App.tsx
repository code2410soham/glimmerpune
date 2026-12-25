import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { LiteModeProvider } from './context/LiteModeContext';
import { VideoManagerProvider } from './context/VideoManagerContext';
import { Navbar } from './components/sections/Navbar';
import { Hero } from './components/sections/Hero';
import { TodaysSpecialsStrip } from './components/sections/TodaysSpecialsStrip';
import { RightNowStrip } from './components/sections/RightNowStrip';
import { MarqueeStrip } from './components/ui/MarqueeStrip';
import { CourtsideDivider } from './components/ui/CourtsideDivider';
import { MenuSection } from './components/sections/MenuSection';
import { MobileCtaBar } from './components/ui/MobileCtaBar';
import { DisclaimerTicker } from './components/ui/DisclaimerTicker';
import { ScrollToTop } from './components/ui/ScrollToTop';
import { SparkleLayer } from './components/ui/SparkleLayer';
import { SeasonalOverlay } from './components/ui/SeasonalOverlay';
import { MiniLoader } from './components/ui/MiniLoader';
import { CAFE_INFO, MEDIA_ASSETS } from './data/cafe';

type LegalDocType = 'privacy' | 'terms' | null;

// Code-split below-the-fold sections & features
const DrinkBuilder = lazy(() =>
  import('./components/sections/DrinkBuilder').then((m) => ({
    default: m.DrinkBuilder,
  }))
);
const PouroverTimeline = lazy(() =>
  import('./components/sections/PouroverTimeline').then((m) => ({
    default: m.PouroverTimeline,
  }))
);
const AboutSection = lazy(() =>
  import('./components/sections/AboutSection').then((m) => ({
    default: m.AboutSection,
  }))
);
const ReviewsSection = lazy(() =>
  import('./components/sections/ReviewsSection').then((m) => ({
    default: m.ReviewsSection,
  }))
);
const VisitSection = lazy(() =>
  import('./components/sections/VisitSection').then((m) => ({
    default: m.VisitSection,
  }))
);
const FaqSection = lazy(() =>
  import('./components/sections/FaqSection').then((m) => ({
    default: m.FaqSection,
  }))
);
const EnquirySection = lazy(() =>
  import('./components/sections/EnquirySection').then((m) => ({
    default: m.EnquirySection,
  }))
);
const Footer = lazy(() =>
  import('./components/sections/Footer').then((m) => ({
    default: m.Footer,
  }))
);
const LegalModal = lazy(() =>
  import('./components/sections/LegalModal').then((m) => ({
    default: m.LegalModal,
  }))
);

function NotFoundView() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <DisclaimerTicker />
      <main className="flex min-h-[640px] flex-col items-center justify-center px-6 py-20 text-center">
        <img
          src={MEDIA_ASSETS.logo}
          alt={`${CAFE_INFO.brandName} logo`}
          width={72}
          height={72}
          className="mb-6 h-16 w-16 rounded-2xl border border-maroon/15 bg-cream object-contain p-1"
        />
        <p className="text-xs font-medium tracking-[0.2em] text-berry uppercase">
          404 · Page Not Found
        </p>
        <h1 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">
          Nothing brewing on this page.
        </h1>
        <p className="mt-4 max-w-md text-sm text-muted">
          Return to the {CAFE_INFO.brandName} concept preview.
        </p>
        <a
          href="/"
          className="mt-8 inline-flex min-h-[44px] items-center rounded-lg bg-maroon px-6 py-3 text-xs font-medium tracking-[0.1em] text-cream uppercase hover:bg-berry"
        >
          Back to Preview
        </a>
      </main>
    </div>
  );
}

export function App() {
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [heroReady, setHeroReady] = useState(false);

  const isKnownRoute =
    window.location.pathname === '/' ||
    window.location.pathname === '/index.html';

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isTouch) return;

    const lenis = new Lenis({
      duration: 1.05,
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
      lenis.scrollTo(el as HTMLElement, { offset: -108 });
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
      <LiteModeProvider>
        <VideoManagerProvider>
          <div className="grain-surface min-h-screen bg-cream text-ink">
            <MiniLoader readyToDismiss={heroReady} />
            <SparkleLayer />
            <SeasonalOverlay />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-maroon focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
          >
            Skip to main content
          </a>

          <Navbar />

          <main id="main-content">
            <Hero onHeroReady={() => setHeroReady(true)} />
            <TodaysSpecialsStrip />
            <RightNowStrip />
            <MarqueeStrip />
            <CourtsideDivider />
            <MenuSection />
            <Suspense fallback={<div className="min-h-[300px] bg-cream" />}>
              <div className="cv-auto">
                <DrinkBuilder />
              </div>
              <CourtsideDivider />
              <div className="cv-auto">
                <PouroverTimeline />
              </div>
              <CourtsideDivider />
              <div className="cv-auto">
                <AboutSection />
              </div>
              <div className="cv-auto">
                <ReviewsSection />
              </div>
              <div className="cv-auto">
                <VisitSection />
              </div>
              <div className="cv-auto">
                <FaqSection />
              </div>
              <div className="cv-auto">
                <EnquirySection onOpenPrivacy={() => setLegalDoc('privacy')} />
              </div>
            </Suspense>
          </main>

          <Suspense fallback={null}>
            <Footer
              onOpenPrivacy={() => setLegalDoc('privacy')}
              onOpenTerms={() => setLegalDoc('terms')}
            />
          </Suspense>

          <MobileCtaBar />
          <ScrollToTop />

          {legalDoc && (
            <Suspense fallback={null}>
              <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
            </Suspense>
          )}
          </div>
        </VideoManagerProvider>
      </LiteModeProvider>
    </MotionConfig>
  );
}

export default App;
