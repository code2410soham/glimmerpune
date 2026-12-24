export type SeasonId = 'christmas' | 'summer' | 'diwali' | 'default';

export interface SeasonConfig {
  id: SeasonId;
  label: string;
  greeting: string;
  /** Inclusive month/day (1-indexed) */
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  accentNote?: string;
}

/*
 * Seasonal definitions.
 * Note: logo.png currently includes a Santa hat — TODO: switch to the standard logo outside Christmas season.
 * TODO: Update Diwali start/end dates each year (do not guess).
 */
export const SEASONS: SeasonConfig[] = [
  {
    id: 'christmas',
    label: 'Christmas Season',
    greeting: 'Merry Christmas from Glimmer',
    startMonth: 12,
    startDay: 15,
    endMonth: 1,
    endDay: 2,
    accentNote: 'Warm winter pours in Koregaon Park Annexe',
  },
  {
    id: 'summer',
    label: 'Pune Summer',
    greeting: 'Chilled pours for Pune afternoons',
    startMonth: 3,
    startDay: 1,
    endMonth: 5,
    endDay: 31,
  },
  /* TODO: Uncomment and set exact lunar Diwali dates each year:
  {
    id: 'diwali',
    label: 'Diwali',
    greeting: 'Festive greetings from Glimmer',
    startMonth: 10,
    startDay: 1,
    endMonth: 10,
    endDay: 10,
  },
  */
];

export function getActiveSeason(now = new Date()): SeasonConfig | null {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    month: 'numeric',
    day: 'numeric',
  });
  const parts = formatter.formatToParts(now);
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
  const md = month * 100 + day;

  for (const s of SEASONS) {
    const start = s.startMonth * 100 + s.startDay;
    const end = s.endMonth * 100 + s.endDay;
    if (start <= end) {
      if (md >= start && md <= end) return s;
    } else {
      // Wraps year boundary (e.g. Dec 15 -> Jan 2)
      if (md >= start || md <= end) return s;
    }
  }
  return null;
}
