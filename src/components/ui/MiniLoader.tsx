import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FEATURES } from '../../config/features';
import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';

const STORAGE_KEY = 'glimmer_loader_seen';

interface MiniLoaderProps {
  readyToDismiss: boolean;
}

/**
 * Logo-based intro (<1.6s total):
 * - Skippable by click or any key
 * - Shown once per session (sessionStorage in try/catch)
 * - Skipped for prefers-reduced-motion and Save-Data
 * - Never blocks LCP: page renders underneath and loader fades as soon as hero is ready
 */
export function MiniLoader({ readyToDismiss }: MiniLoaderProps) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (!FEATURES.miniLoader || typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (conn?.saveData) return false;
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* Ignore storage restrictions */
    }
  };

  useEffect(() => {
    if (!visible) return;
    // Hard cap at 1.4s total; dismiss earlier if hero poster/video is ready after brief brand beat
    const maxTimer = window.setTimeout(dismiss, 1400);
    let readyTimer: number | undefined;
    if (readyToDismiss) {
      readyTimer = window.setTimeout(dismiss, 450);
    }

    const onKey = () => dismiss();
    window.addEventListener('keydown', onKey, { once: true });

    return () => {
      window.clearTimeout(maxTimer);
      if (readyTimer) window.clearTimeout(readyTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, readyToDismiss]);

  return (
    <AnimatePresence>
      {visible && !prefersReduced && (
        <motion.div
          role="presentation"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[80] flex cursor-pointer flex-col items-center justify-center bg-maroon text-cream"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4 px-6 text-center"
          >
            <img
              src={MEDIA_ASSETS.logo}
              alt={`${CAFE_INFO.brandName} logo`}
              width={72}
              height={72}
              className="h-18 w-18 rounded-2xl border border-gold/40 bg-cream p-1 object-contain"
            />
            <p className="font-serif text-2xl tracking-wide text-cream">
              {CAFE_INFO.brandName}
            </p>
            <span className="text-[11px] tracking-[0.18em] text-blush/80 uppercase">
              Tap or press any key to skip
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
