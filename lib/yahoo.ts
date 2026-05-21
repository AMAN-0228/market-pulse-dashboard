import YahooFinance from 'yahoo-finance2';
import type { LiveQuote, StockHolding } from '@/types/portfolio';
import { TTLCache } from './cache';

const NSE_FALLBACK: Record<string, string> = {
  'BSE:532174': 'ICICIBANK.NS',
  'BSE:544252': 'BAJAJHFL.NS',
  'BSE:542651': 'KPITTECH.NS',
  'BSE:544028': 'TATATECH.NS',
  'BSE:544107': 'BLSE.NS',
  'BSE:532790': 'TANLA.NS',
  'BSE:532540': 'TATACONSUM.NS',
  'BSE:500331': 'PIDILITIND.NS',
  'BSE:500400': 'TATAPOWER.NS',
  'BSE:542323': 'KPIGREEN.NS',
  'BSE:532667': 'SUZLON.NS',
  'BSE:542851': 'GENSOL.NS',
  'BSE:543517': 'HARIOMPIPE.NS',
  'BSE:542652': 'POLYCAB.NS',
  'BSE:543318': 'CLEAN.NS',
  'BSE:506401': 'DEEPAKNTR.NS',
  'BSE:541557': 'FINEORG.NS',
  'BSE:533282': 'GRAVITA.NS',
  'BSE:540719': 'SBILIFE.NS',
};

const MAX_PLAUSIBLE_CMP = 200_000;

function isPlausibleCmp(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0 &&
    value < MAX_PLAUSIBLE_CMP
  );
}

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

type CmpResult = Pick<LiveQuote, 'cmp' | 'fetchedAt' | 'error'>;
const cmpCache = new TTLCache<CmpResult>(12_000);

export function tickerFor(holding: StockHolding): string {
  const suffix = holding.exchange === 'NSE' ? 'NS' : 'BO';
  return `${holding.exchangeCode}.${suffix}`;
}

export async function fetchYahooQuotes(
  holdings: StockHolding[],
): Promise<Record<string, CmpResult>> {
  const results: Record<string, CmpResult> = {};
  const toFetch: StockHolding[] = [];

  for (const holding of holdings) {
    const cached = cmpCache.get(holding.id);
    if (cached) {      
      results[holding.id] = cached;
    } else {
      toFetch.push(holding);
    }
  }

  if (toFetch.length === 0) return results;

  const fresh = await fetchYahooQuotesUncached(toFetch);

  for (const holding of toFetch) {
    const live = fresh[holding.id];
    if (live.cmp !== null) {
      cmpCache.set(holding.id, live);
      results[holding.id] = live;
      continue;
    }
    const stale = cmpCache.getStale(holding.id);
    if (stale && stale.cmp !== null) {
      results[holding.id] = {
        ...stale,
        error: 'stale cache (live fetch returned no data)',
      };
      continue;
    }
    cmpCache.set(holding.id, live);
    results[holding.id] = live;
  }

  return results;
}

type QuoteShape = { symbol?: string; regularMarketPrice?: number };

async function fetchYahooQuotesUncached(
  holdings: StockHolding[],
): Promise<Record<string, CmpResult>> {
  const now = Date.now();
  const primarySymbols = holdings.map(tickerFor);

  const primaryByTicker = new Map<string, number>();
  try {
    const batchResults = (await yahooFinance.quote(
      primarySymbols,
      {},
      { validateResult: false },
    )) as QuoteShape[];
    for (const result of batchResults) {
      if (result?.symbol && isPlausibleCmp(result.regularMarketPrice)) {
        primaryByTicker.set(result.symbol, result.regularMarketPrice);
      }
    }
  } catch (error) {
    console.error('[yahoo] batch fetch failed:', error);
  }

  const fallbackJobs: Array<{
    holding: StockHolding;
    promise: Promise<QuoteShape | null>;
  }> = [];
  for (const holding of holdings) {
    if (primaryByTicker.has(tickerFor(holding))) continue;
    const altSymbol = NSE_FALLBACK[holding.id];
    if (!altSymbol) continue;
    fallbackJobs.push({
      holding,
      promise: yahooFinance
        .quote(altSymbol, {}, { validateResult: false })
        .then((value) => value as QuoteShape)
        .catch(() => null),
    });
  }
  const fallbackSettled = await Promise.allSettled(
    fallbackJobs.map((job) => job.promise),
  );
  const fallbackById = new Map<string, number>();
  fallbackSettled.forEach((settled, index) => {
    if (settled.status !== 'fulfilled' || !settled.value) return;
    const value = settled.value;
    if (isPlausibleCmp(value.regularMarketPrice)) {
      fallbackById.set(fallbackJobs[index].holding.id, value.regularMarketPrice);
    }
  });

  const quotes: Record<string, CmpResult> = {};
  for (const holding of holdings) {
    const fromPrimary = primaryByTicker.get(tickerFor(holding));
    const fromFallback = fallbackById.get(holding.id);
    const cmp = fromPrimary ?? fromFallback ?? null;
    quotes[holding.id] = {
      cmp: applyDevJitter(cmp),
      fetchedAt: now,
      error: cmp === null ? 'no Yahoo data on primary or fallback' : undefined,
    };
  }
  return quotes;
}

function applyDevJitter(cmp: number | null): number | null {
  if (cmp === null) return null;
  if (process.env.ENVIRONMENT !== 'develop') return cmp;
  const delta = (Math.random() - 0.5) * 0.01;
  return Number((cmp * (1 + delta)).toFixed(2));
}
