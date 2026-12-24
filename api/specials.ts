import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  loadSpecialsWithCache,
  type SpecialItem,
} from '../src/lib/specialsCore.js';

interface ReqLike extends IncomingMessage {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface ResLike extends ServerResponse {
  status?: (code: number) => ResLike;
  json?: (body: unknown) => void;
}

const ALLOWED_ORIGINS = new Set([
  'https://glimmerpune.vercel.app',
  'http://localhost:5173',
  'http://localhost:4173',
]);

const lastGoodCache: { items: SpecialItem[] } = { items: [] };

/* Simple in-memory per-IP rate limiter (60 req / min) */
const rateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 60;
}

export default async function handler(req: ReqLike, res: ResLike) {
  const originHeader = req.headers.origin;
  const origin = typeof originHeader === 'string' ? originHeader : '';

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket?.remoteAddress || 'unknown';

  if (isRateLimited(ip)) {
    res.statusCode = 429;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Too many requests' }));
    return;
  }

  const items = await loadSpecialsWithCache(
    process.env.SPECIALS_CSV_URL,
    lastGoodCache
  );

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=3600'
  );
  res.end(JSON.stringify({ items }));
}
