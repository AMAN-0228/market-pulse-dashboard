import * as cheerio from 'cheerio';
import type { FreshFetchResult, StockHolding } from '@/types/portfolio';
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

export interface FundamentalsFetchResult {
  peRatio: number | null;
  latestEarnings: number | null;
  stale: boolean;
  freshFetch: FreshFetchResult;
}

type ParsedFundamentals = {
  peRatio: number | null;
  latestEarnings: number | null;
};

type AttemptOutcome = ParsedFundamentals & { errorMessage?: string };

const fundamentalsCache = new TTLCache<FundamentalsFetchResult>(12_000);

export async function fetchGoogleFundamentals(
  holdings: StockHolding[],
): Promise<Record<string, FundamentalsFetchResult>> {
  const results: Record<string, FundamentalsFetchResult> = {};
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
    const attempt = fresh[holding.id];
    const attemptHasData =
      attempt.peRatio !== null || attempt.latestEarnings !== null;
    if (attemptHasData) {
      fundamentalsCache.set(holding.id, attempt);
      results[holding.id] = attempt;
      continue;
    }
    const stale = fundamentalsCache.getStale(holding.id);
    const staleHasData =
      stale && (stale.peRatio !== null || stale.latestEarnings !== null);
    if (staleHasData) {
      results[holding.id] = {
        peRatio: stale.peRatio,
        latestEarnings: stale.latestEarnings,
        stale: true,
        freshFetch: {
          ...attempt.freshFetch,
          valueFetchedAt: stale.freshFetch.valueFetchedAt,
        },
      };
      continue;
    }
    results[holding.id] = attempt;
  }

  return results;
}

async function fetchGoogleFundamentalsUncached(
  holdings: StockHolding[],
): Promise<Record<string, FundamentalsFetchResult>> {
  const now = Date.now();
  const settledResults = await Promise.allSettled(
    holdings.map((holding) => fetchOneFundamentals(holding)),
  );
  const quotes: Record<string, FundamentalsFetchResult> = {};
  settledResults.forEach((settled, index) => {
    const holding = holdings[index];
    const outcome: AttemptOutcome =
      settled.status === 'fulfilled'
        ? settled.value
        : {
            peRatio: null,
            latestEarnings: null,
            errorMessage: `google: ${String(settled.reason).slice(0, 100)}`,
          };
    quotes[holding.id] = toFundamentalsResult(outcome, now);
  });
  return quotes;
}

function toFundamentalsResult(
  outcome: AttemptOutcome,
  now: number,
): FundamentalsFetchResult {
  const hasData = outcome.peRatio !== null || outcome.latestEarnings !== null;
  if (hasData) {
    return {
      peRatio: outcome.peRatio,
      latestEarnings: outcome.latestEarnings,
      stale: false,
      freshFetch: { success: true, fetchedAt: now, valueFetchedAt: now },
    };
  }
  return {
    peRatio: null,
    latestEarnings: null,
    stale: false,
    freshFetch: {
      success: false,
      message: outcome.errorMessage ?? 'google: no data parsed',
      fetchedAt: now,
    },
  };
}

async function fetchOneFundamentals(
  holding: StockHolding,
): Promise<AttemptOutcome> {
  try {
    const response = await fetch(googleUrl(holding), {
      headers: GOOGLE_HEADERS,
      cache: 'no-store',
    });
    if (!response.ok) {
      return {
        peRatio: null,
        latestEarnings: null,
        errorMessage: `google: HTTP ${response.status}`,
      };
    }
    const html = await response.text();
    return parseFundamentals(html);
  } catch (error) {
    return {
      peRatio: null,
      latestEarnings: null,
      errorMessage: `google: ${String(error).slice(0, 100)}`,
    };
  }
}

function parseFundamentals(html: string): ParsedFundamentals {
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
