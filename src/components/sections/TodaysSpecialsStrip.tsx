import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { MENU_POSTERS } from '../../data/cafe';
import fallbackSpecials from '../../data/specials.fallback.json';
import { type SpecialItem } from '../../types/specials';

const REFRESH_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

export function TodaysSpecialsStrip() {
  const prefersReduced = useReducedMotion();
  const [items, setItems] = useState<SpecialItem[]>(
    fallbackSpecials as SpecialItem[]
  );
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty'>('loading');

  useEffect(() => {
    let active = true;

    const fetchSpecials = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/specials', {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('Failed to load specials');
        const data = (await res.json()) as { items?: SpecialItem[] };
        if (!active) return;
        const list = Array.isArray(data.items) ? data.items : [];
        setItems(list);
        setStatus(list.length > 0 ? 'ready' : 'empty');
      } catch {
        if (!active) return;
        setItems([]);
        setStatus('empty');
      }
    };

    void fetchSpecials();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchSpecials();
      }
    }, REFRESH_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchSpecials();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  if (status === 'empty' || (status === 'ready' && items.length === 0)) {
    return null;
  }

  return (
    <section
      aria-label="Today at Glimmer"
      className="border-y border-maroon/12 bg-sand/35 py-10 text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-berry uppercase">
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <h2 className="font-sans text-xs font-medium tracking-[0.18em] text-berry uppercase">
            Today at Glimmer
          </h2>
        </div>

        {status === 'loading' ? (
          <div
            aria-busy="true"
            aria-label="Loading today's specials"
            className="mt-5 flex gap-4 overflow-hidden"
          >
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-28 w-72 shrink-0 animate-pulse rounded-2xl border border-maroon/10 bg-cream/80"
              />
            ))}
          </div>
        ) : (
          <ul className="mt-5 flex snap-x snap-mandatory flex-wrap gap-4 overflow-x-auto pb-1 sm:flex-nowrap">
            {items.map((item, idx) => {
              const matchedPoster = MENU_POSTERS.find(
                (p) => p.src === `/media/${item.image}`
              );
              const href = matchedPoster ? '#menu' : '#menu';

              return (
                <motion.li
                  key={`${item.title}-${idx}`}
                  initial={
                    prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.4,
                    delay: prefersReduced ? 0 : idx * 0.05,
                  }}
                  className="min-w-[260px] flex-1 snap-start sm:max-w-[320px]"
                >
                  <a
                    href={href}
                    className="group flex h-full items-center gap-4 rounded-2xl border border-maroon/15 bg-cream p-3 shadow-[0_6px_20px_rgba(31,18,24,0.05)] transition-colors hover:border-gold"
                  >
                    <img
                      src={`/media/${item.image}`}
                      alt={item.title}
                      width={80}
                      height={100}
                      loading="lazy"
                      decoding="async"
                      className="h-24 w-20 shrink-0 rounded-xl bg-sand/50 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        {item.tag && (
                          <span className="truncate rounded border border-gold/45 bg-sand/50 px-2 py-0.5 text-[10px] font-medium tracking-[0.1em] text-maroon uppercase">
                            {item.tag}
                          </span>
                        )}
                        {item.price && (
                          <span className="shrink-0 font-serif text-base font-medium text-maroon">
                            {item.price}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 truncate font-serif text-xl text-ink group-hover:text-maroon">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </a>
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
