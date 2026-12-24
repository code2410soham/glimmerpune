// @vitest-environment jsdom
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, waitFor, cleanup } from '@testing-library/react';
import {
  getKolkataDateString,
  loadSpecialsWithCache,
  parseAndFilterSpecials,
  sanitizePlainText,
  type SpecialItem,
} from '../specialsCore';
import { TodaysSpecialsStrip } from '../../components/sections/TodaysSpecialsStrip';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('specialsCore — IST date boundary & validation', () => {
  const sampleCsv = [
    'active,title,description,price,tag,image,start_date,end_date,order',
    'TRUE,Xmas Roast,Spiced seasonal pour,₹260,Limited,menu5.jpg,2026-12-25,2026-12-25,2',
    'TRUE,Always Special,House favourite,,Daily,menu3.jpg,,,1',
    'FALSE,Hidden Item,Should never show,₹100,Off,menu2.jpg,,,3',
    'TRUE,Bad Image,Injected URL,₹100,Bad,https://evil.com/x.jpg,,,4',
    'TRUE,Path Traversal,Bad path,₹100,Bad,../secret.jpg,,,5',
    'TRUE,,Missing title,₹100,Bad,menu4.jpg,,,6',
  ].join('\n');

  it('includes 2026-12-25 special at 23:59 IST and excludes it at 00:01 IST next day', () => {
    // 23:59 IST on 2026-12-25 == 18:29 UTC on 2026-12-25
    const at2359Ist = new Date('2026-12-25T18:29:00Z');
    expect(getKolkataDateString(at2359Ist)).toBe('2026-12-25');
    const beforeMidnight = parseAndFilterSpecials(sampleCsv, at2359Ist);
    expect(beforeMidnight.map((i) => i.title)).toEqual([
      'Always Special',
      'Xmas Roast',
    ]);

    // 00:01 IST on 2026-12-26 == 18:31 UTC on 2026-12-25
    const at0001Ist = new Date('2026-12-25T18:31:00Z');
    expect(getKolkataDateString(at0001Ist)).toBe('2026-12-26');
    const afterMidnight = parseAndFilterSpecials(sampleCsv, at0001Ist);
    expect(afterMidnight.map((i) => i.title)).toEqual(['Always Special']);
  });

  it('strips HTML tags, control characters, and URLs, and trims long text', () => {
    const dirty =
      '<b>Hello</b>\u0007 World https://spam.example.com ' + 'a'.repeat(100);
    const cleaned = sanitizePlainText(dirty, 60);
    expect(cleaned.startsWith('Hello World aaaa')).toBe(true);
    expect(cleaned.length).toBeLessThanOrEqual(60);
    expect(cleaned).not.toContain('<b>');
    expect(cleaned).not.toContain('https://');
  });

  it('caps returned specials at 6 items sorted by order', () => {
    const rows = ['active,title,description,price,tag,image,start_date,end_date,order'];
    for (let i = 8; i >= 1; i--) {
      rows.push(`TRUE,Item ${i},Desc ${i},,,menu1.jpg,,,${i}`);
    }
    const items = parseAndFilterSpecials(rows.join('\n'), new Date('2026-12-25T10:00:00Z'));
    expect(items).toHaveLength(6);
    expect(items[0].title).toBe('Item 1');
    expect(items[5].title).toBe('Item 6');
  });

  it('returns cached data when fetch fails, or empty array when no cache exists', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failingFetch = vi.fn().mockRejectedValue(new Error('Network down'));

    const emptyCache: { items: SpecialItem[] } = { items: [] };
    const res1 = await loadSpecialsWithCache(
      'https://example.com/secret-sheet.csv',
      emptyCache,
      failingFetch as unknown as typeof fetch
    );
    expect(res1).toEqual([]);

    const warmCache: { items: SpecialItem[] } = {
      items: [
        {
          title: 'Cached Pour',
          description: 'Still warm',
          image: 'menu5.jpg',
          order: 1,
        },
      ],
    };
    const res2 = await loadSpecialsWithCache(
      'https://example.com/secret-sheet.csv',
      warmCache,
      failingFetch as unknown as typeof fetch
    );
    expect(res2).toHaveLength(1);
    expect(res2[0].title).toBe('Cached Pour');
    expect(consoleSpy).toHaveBeenCalled();
  });
});

describe('TodaysSpecialsStrip', () => {
  it('hides the strip completely when API returns an empty list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ items: [] }),
      })
    );

    const { container } = render(<TodaysSpecialsStrip />);
    await waitFor(() => {
      expect(container.firstChild).toBeNull();
    });
  });
});
