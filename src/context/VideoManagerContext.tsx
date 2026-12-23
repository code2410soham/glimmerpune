import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import { FORCE_DESKTOP_ON_MOBILE } from '../config';
import {
  VideoManagerContext,
  type ManagedEntry,
} from './useVideoManager';

interface NetworkInfoLike {
  saveData?: boolean;
}

export function VideoManagerProvider({ children }: { children: ReactNode }) {
  const prefersReduced = Boolean(useReducedMotion());
  const [saveData] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: NetworkInfoLike })
      .connection;
    return Boolean(conn?.saveData);
  });
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const entriesRef = useRef<Map<string, ManagedEntry>>(new Map());
  const unlockedRef = useRef(false);

  const tryPlayElement = useCallback(async (video: HTMLVideoElement) => {
    video.muted = true;
    video.playsInline = true;
    try {
      await video.play();
    } catch (err) {
      if (
        err instanceof DOMException &&
        err.name === 'NotAllowedError' &&
        !unlockedRef.current
      ) {
        setAutoplayBlocked(true);
      }
    }
  }, []);

  const reconcile = useCallback(() => {
    if (prefersReduced || saveData) return;

    if (document.visibilityState !== 'visible') {
      for (const entry of entriesRef.current.values()) {
        entry.video.pause();
      }
      return;
    }

    const isMobile =
      !FORCE_DESKTOP_ON_MOBILE &&
      window.matchMedia('(max-width: 767px)').matches;
    const maxConcurrent = isMobile ? 3 : 6;
    const viewportCenter = window.innerHeight / 2;

    const candidates: ManagedEntry[] = [];
    for (const entry of entriesRef.current.values()) {
      if (!entry.inView) {
        entry.video.pause();
        continue;
      }
      const rect = entry.container.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      entry.distanceFromCenter = Math.abs(center - viewportCenter);
      candidates.push(entry);
    }

    // Priority (hero) first, then closest to viewport centre
    candidates.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority ? -1 : 1;
      return a.distanceFromCenter - b.distanceFromCenter;
    });

    const activeIds = new Set(
      candidates.slice(0, maxConcurrent).map((c) => c.id)
    );

    for (const entry of candidates) {
      if (activeIds.has(entry.id)) {
        if (entry.video.paused && entry.video.src) {
          void tryPlayElement(entry.video);
        }
      } else {
        entry.video.pause();
      }
    }
  }, [prefersReduced, saveData, tryPlayElement]);

  const unlockAll = useCallback(() => {
    unlockedRef.current = true;
    setAutoplayBlocked(false);
    reconcile();
  }, [reconcile]);

  const register = useCallback(
    (entry: Omit<ManagedEntry, 'inView' | 'distanceFromCenter'>) => {
      entriesRef.current.set(entry.id, {
        ...entry,
        inView: entry.priority,
        distanceFromCenter: 0,
      });
      reconcile();
    },
    [reconcile]
  );

  const unregister = useCallback((id: string) => {
    entriesRef.current.delete(id);
  }, []);

  const setInView = useCallback(
    (id: string, inView: boolean) => {
      const existing = entriesRef.current.get(id);
      if (!existing) return;
      existing.inView = inView;
      reconcile();
    },
    [reconcile]
  );

  useEffect(() => {
    const onVisibility = () => reconcile();
    const onPageShow = () => reconcile();
    const onFirstInteraction = () => {
      if (!unlockedRef.current) {
        unlockedRef.current = true;
        setAutoplayBlocked(false);
      }
      reconcile();
    };

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        reconcile();
      });
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onFirstInteraction, {
      once: true,
      passive: true,
    });
    window.addEventListener('pointerdown', onFirstInteraction, {
      once: true,
      passive: true,
    });

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('pointerdown', onFirstInteraction);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [reconcile]);

  const value = useMemo(
    () => ({
      register,
      unregister,
      setInView,
      autoplayBlocked,
      unlockAll,
      prefersReduced,
      saveData,
    }),
    [
      register,
      unregister,
      setInView,
      autoplayBlocked,
      unlockAll,
      prefersReduced,
      saveData,
    ]
  );

  return (
    <VideoManagerContext.Provider value={value}>
      {children}
    </VideoManagerContext.Provider>
  );
}
