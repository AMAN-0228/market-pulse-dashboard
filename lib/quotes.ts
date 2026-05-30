import type { LiveQuote, StockHolding } from '@/types/portfolio';
import { fetchGoogleFundamentals } from './google';
import { fetchYahooQuotes } from './yahoo';

export async function fetchAllQuotes(
  holdings: StockHolding[],
): Promise<Record<string, LiveQuote>> {
  const [cmpResults, fundamentalsResults] = await Promise.all([
    fetchYahooQuotes(holdings),
    fetchGoogleFundamentals(holdings),
  ]);

  const quotes: Record<string, LiveQuote> = {};
  for (const holding of holdings) {
    const cmpResult = cmpResults[holding.id];
    const fundamentalsResult = fundamentalsResults[holding.id];

    quotes[holding.id] = {
      cmp: cmpResult.cmp,
      peRatio: fundamentalsResult.peRatio,
      latestEarnings: fundamentalsResult.latestEarnings,
      stale: cmpResult.stale || fundamentalsResult.stale,
      freshFetchResult: {
        cmp: cmpResult.freshFetch,
        fundamentals: fundamentalsResult.freshFetch,
      },
    };
  }
  return quotes;
}
