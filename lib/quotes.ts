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
    const cmp = cmpResults[holding.id];
    const fundamentals = fundamentalsResults[holding.id];
    const errors = [cmp.error, fundamentals.error].filter(Boolean).join(' | ');
    quotes[holding.id] = {
      cmp: cmp.cmp,
      peRatio: fundamentals.peRatio,
      latestEarnings: fundamentals.latestEarnings,
      fetchedAt: cmp.fetchedAt,
      error: errors || undefined,
    };
  }
  return quotes;
}
