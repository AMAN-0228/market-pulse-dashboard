import * as cheerio from 'cheerio';
import type { LiveQuote, StockHolding } from '@/types/portfolio';
import { TTLCache } from './cache';

function googleUrl(holding: StockHolding): string {
  const exchangeSegment = holding.exchange === 'NSE' ? 'NSE' : 'BOM';
  return `https://www.google.com/finance/quote/${holding.exchangeCode}:${exchangeSegment}`;
}

const GOOGLE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  Cookie: 'CONSENT=YES+',
};

type GoogleResult = Pick<LiveQuote, 'peRatio' | 'latestEarnings' | 'error'>;

const fundamentalsCache = new TTLCache<GoogleResult>(12_000);

export async function fetchGoogleFundamentals(
  holdings: StockHolding[],
): Promise<Record<string, GoogleResult>> {
  const results: Record<string, GoogleResult> = {};
  const toFetch: StockHolding[] = [];

  for (const holding of holdings) {
    const cached = fundamentalsCache.get(holding.id);
    if (cached) {
      results[holding.id] = cached;
    } else {
      toFetch.push(holding);
    }
  }

  if (toFetch.length === 0) return results;

  const fresh = await fetchGoogleFundamentalsUncached(toFetch);

  for (const holding of toFetch) {
    const live = fresh[holding.id];
    const hasUsefulData = live.peRatio !== null || live.latestEarnings !== null;
    if (hasUsefulData) {
      fundamentalsCache.set(holding.id, live);
      results[holding.id] = live;
      continue;
    }
    const stale = fundamentalsCache.getStale(holding.id);
    const staleHasData =
      stale && (stale.peRatio !== null || stale.latestEarnings !== null);
    if (staleHasData) {
      results[holding.id] = {
        ...stale,
        error: 'stale cache (live scrape returned no data)',
      };
      continue;
    }
    fundamentalsCache.set(holding.id, live);
    results[holding.id] = live;
  }

  return results;
}

async function fetchGoogleFundamentalsUncached(
  holdings: StockHolding[],
): Promise<Record<string, GoogleResult>> {
  const settledResults = await Promise.allSettled(
    holdings.map((holding) => fetchOneFundamentals(holding)),
  );
  const quotes: Record<string, GoogleResult> = {};
  settledResults.forEach((settled, index) => {
    const holding = holdings[index];
    if (settled.status === 'fulfilled') {
      quotes[holding.id] = settled.value;
    } else {
      quotes[holding.id] = {
        peRatio: null,
        latestEarnings: null,
        error: `google: ${String(settled.reason).slice(0, 100)}`,
      };
    }
  });
  return quotes;
}

async function fetchOneFundamentals(
  holding: StockHolding,
): Promise<GoogleResult> {
  try {
    const response = await fetch(googleUrl(holding), {
      headers: GOOGLE_HEADERS,
      cache: 'no-store',
    });
    if (!response.ok) {
      return {
        peRatio: null,
        latestEarnings: null,
        error: `google: HTTP ${response.status}`,
      };
    }
    const html = await response.text();
    return parseFundamentals(html);
  } catch (error) {
    return {
      peRatio: null,
      latestEarnings: null,
      error: `google: ${String(error).slice(0, 100)}`,
    };
  }
}

function parseFundamentals(html: string): GoogleResult {
  const $ = cheerio.load(html);
  let peRatio: number | null = null;
  let latestEarnings: number | null = null;

  $('div.KxsRFb').each((_, element) => {
    const $row = $(element);
    const label = $row.find('div.SwQK7').text().trim();
    const value = $row.find('div.dO6ijd').text().trim();
    if (label === 'P/E ratio') {
      peRatio = parseNumeric(value);
    } else if (label === 'EPS') {
      latestEarnings = parseNumeric(value);
    }
  });

  return { peRatio, latestEarnings };
}

function parseNumeric(text: string): number | null {
  const cleaned = text.replace(/[₹,\s]/g, '');
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}
