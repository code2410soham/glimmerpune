import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { LiteModeContext } from './useLiteMode';

interface NavExtra extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

function detectInitialCapabilities() {
  if (typeof window === 'undefined') {
    return { isLite: false, isTouch: false, isLowEnd: false };
  }
  const nav = navigator as NavExtra;
  const saveData = Boolean(nav.connection?.saveData);
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const isLowEnd = cores <= 4 || mem <= 4;
  const isLite = saveData || mem <= 2;
  return { isLite, isTouch, isLowEnd };
}

export function LiteModeProvider({ children }: { children: ReactNode }) {
  const [caps] = useState(detectInitialCapabilities);
  const [fpsLite, setFpsLite] = useState(false);

  // Measure real frame rate briefly after load; if sustained <40fps for ~2s, switch to lite
  useEffect(() => {
    if (caps.isLite || fpsLite) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let frames = 0;
    let start = 0;
    let lowWindows = 0;
    let active = true;

    const sample = (now: number) => {
      if (!active) return;
      if (start === 0) start = now;
      frames += 1;
      const elapsed = now - start;
      if (elapsed >= 1000) {
        const fps = (frames * 1000) / elapsed;
        frames = 0;
        start = now;
        if (fps < 40 && document.visibilityState === 'visible') {
          lowWindows += 1;
          if (lowWindows >= 2) {
            setFpsLite(true);
            return;
          }
        } else {
          lowWindows = 0;
          // Stop monitoring after 4 healthy seconds to save CPU
          if (now > 6000) return;
        }
      }
      rafId = requestAnimationFrame(sample);
    };

    const timer = window.setTimeout(() => {
      rafId = requestAnimationFrame(sample);
    }, 1500);

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [caps.isLite, fpsLite]);

  const value = useMemo(
    () => ({
      isLite: caps.isLite || fpsLite,
      isTouch: caps.isTouch,
      isLowEnd: caps.isLowEnd || fpsLite,
    }),
    [caps, fpsLite]
  );

  return (
    <LiteModeContext.Provider value={value}>{children}</LiteModeContext.Provider>
  );
}
