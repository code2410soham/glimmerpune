import Papa from 'papaparse';
import { z } from 'zod';
import { type SpecialItem } from '../types/specials.js';

export type { SpecialItem };

export const ALLOWED_MEDIA_FILES = new Set<string>([
  'coverpage.jpg',
  'displayimage.jpg',
  'displayimage2.jpg',
  'herovideo-poster.jpg',
  'herovideo2-poster.jpg',
  'herovideo3-poster.jpg',
  'interior1-poster.jpg',
  'menu1.jpg',
  'menu2.jpg',
  'menu3.jpg',
  'menu4.jpg',
  'menu5.jpg',
  'menu6-poster.jpg',
  'menu7.jpg',
  'menu8.jpg',
  'menu9.jpg',
  'menu10.jpg',
  'menu11.jpg',
  'menu12.jpg',
  'menu13.jpg',
  'menu14.jpg',
  'menu15-poster.jpg',
  'menu16-poster.jpg',
  'menuvideo-poster.jpg',
  'reviewvideo1-poster.jpg',
  'reviewvideo2-poster.jpg',
]);

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function stripControlChars(str: string): string {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    out += code < 32 || code === 127 ? ' ' : str[i];
  }
  return out;
}

/**
 * Strips HTML tags, ASCII control characters, and URLs; trims and caps length.
 */
export function sanitizePlainText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  const withoutControls = stripControlChars(input);
  const cleaned = withoutControls
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/www\.\S+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, maxLen).trim();
}

export function getKolkataDateString(now = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now); // YYYY-MM-DD
}

const RawRowSchema = z.object({
  active: z
    .string()
    .transform((v) => v.trim().toUpperCase())
    .refine((v) => v === 'TRUE', 'Row is not active'),
  title: z
    .string()
    .transform((v) => sanitizePlainText(v, 60))
    .refine((v) => v.length >= 1, 'Title is required'),
  description: z
    .string()
    .optional()
    .default('')
    .transform((v) => sanitizePlainText(v, 140)),
  price: z
    .string()
    .optional()
    .default('')
    .transform((v) => sanitizePlainText(v, 20)),
  tag: z
    .string()
    .optional()
    .default('')
    .transform((v) => sanitizePlainText(v, 30)),
  image: z
    .string()
    .transform((v) => v.trim())
    .refine(
      (v) =>
        v.length > 0 &&
        !v.includes('..') &&
        !v.includes('/') &&
        !v.includes('\\') &&
        ALLOWED_MEDIA_FILES.has(v),
      'Image must be an allowed local media filename'
    ),
  start_date: z
    .string()
    .optional()
    .default('')
    .transform((v) => v.trim())
    .refine((v) => v === '' || DATE_REGEX.test(v), 'Invalid start_date'),
  end_date: z
    .string()
    .optional()
    .default('')
    .transform((v) => v.trim())
    .refine((v) => v === '' || DATE_REGEX.test(v), 'Invalid end_date'),
  order: z
    .union([z.string(), z.number()])
    .optional()
    .default('999')
    .transform((v) => {
      const n = Number(String(v).trim());
      return Number.isFinite(n) ? n : NaN;
    })
    .refine((n) => Number.isFinite(n), 'Order must be numeric'),
});

export function parseAndFilterSpecials(
  csvText: string,
  now = new Date()
): SpecialItem[] {
  const parsed = Papa.parse<Record<string, unknown>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const todayIst = getKolkataDateString(now);
  const valid: SpecialItem[] = [];

  for (const raw of parsed.data) {
    const result = RawRowSchema.safeParse(raw);
    if (!result.success) continue;

    const row = result.data;
    if (row.start_date && todayIst < row.start_date) continue;
    if (row.end_date && todayIst > row.end_date) continue;

    valid.push({
      title: row.title,
      description: row.description,
      ...(row.price ? { price: row.price } : {}),
      ...(row.tag ? { tag: row.tag } : {}),
      image: row.image,
      order: row.order,
    });
  }

  return valid.sort((a, b) => a.order - b.order).slice(0, 6);
}

export async function loadSpecialsWithCache(
  csvUrl: string | undefined,
  cache: { items: SpecialItem[] },
  fetcher: typeof fetch = fetch,
  now = new Date()
): Promise<SpecialItem[]> {
  if (!csvUrl) {
    return cache.items;
  }

  try {
    const response = await fetcher(csvUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const text = await response.text();
    const items = parseAndFilterSpecials(text, now);
    cache.items = items;
    return items;
  } catch (err) {
    // Log error type without ever exposing csvUrl
    const msg = err instanceof Error ? err.message : 'Unknown fetch error';
    console.error('[specials] CSV fetch/parse failed:', msg);
    return cache.items;
  }
}
