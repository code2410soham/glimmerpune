import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { FEATURES } from '../../config/features';
import { MENU_ITEMS, type MenuEntry, type TimeOfDay } from '../../data/menu';
import { getTimeAwareState } from '../../lib/hours';
import { InView } from '../motion/MotionPrimitives';

const WINDOW_LABELS: Record<TimeOfDay, string> = {
  morning: 'Morning pours',
  afternoon: 'Afternoon picks',
  evening: 'Evening favourites',
};

/**
 * Time-aware strip highlighting 3 real drinks from menu.ts tagged for the current IST window.
 * Renders neutral default until hydrated so there is zero flash or hydration mismatch.
 */
export function RightNowStrip() {
  const [windowPart, setWindowPart] = useState<TimeOfDay | null>(null);
  const [statusLabel, setStatusLabel] = useState<string>('');

  useEffect(() => {
    if (!FEATURES.timeAware) return;
    const sync = () => {
      const state = getTimeAwareState();
      setWindowPart(state.menuWindow);
      setStatusLabel(state.badgeText);
    };
    sync();
    const id = window.setInterval(sync, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!FEATURES.timeAware || !windowPart) return null;

  const picks: MenuEntry[] = MENU_ITEMS.filter((item) =>
    item.timeOfDay.includes(windowPart)
  ).slice(0, 3);

  if (picks.length === 0) return null;

  return (
    <section
      aria-label="Right now at Glimmer"
      className="border-b border-maroon/12 bg-sand/45 py-12 text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <InView className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-berry uppercase">
              <Clock className="h-3.5 w-3.5 text-gold" />
              <h2 className="font-sans text-xs font-medium tracking-[0.18em] text-berry uppercase">
                Right now at Glimmer · {WINDOW_LABELS[windowPart]}
              </h2>
            </div>
          </div>
          <span
            aria-live="polite"
            className="rounded-lg border border-maroon/18 bg-cream px-3 py-1 text-xs font-medium text-maroon"
          >
            {statusLabel}
          </span>
        </InView>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {picks.map((item) => (
            <a
              key={item.id}
              href="#menu"
              className="group flex items-center gap-4 rounded-2xl border border-maroon/15 bg-cream p-3 shadow-[0_6px_20px_rgba(31,18,24,0.05)] transition-all hover:border-gold"
            >
              <img
                src={item.poster}
                alt={item.posterAlt}
                width={80}
                height={100}
                loading="lazy"
                decoding="async"
                className="h-24 w-20 shrink-0 rounded-xl bg-sand/50 object-contain"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium tracking-[0.14em] text-berry uppercase">
                  {item.category}
                </p>
                <h3 className="mt-1 font-serif text-xl text-ink group-hover:text-maroon">
                  {item.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted">
                  {item.shortDescription}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
