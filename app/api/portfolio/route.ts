import { NextResponse } from 'next/server';
import { aggregatePortfolio } from '@/lib/aggregator';
import { loadHoldings } from '@/lib/portfolio';
import { fetchAllQuotes } from '@/lib/quotes';

export const dynamic = 'force-dynamic';

export async function GET() {
  const holdings = loadHoldings();
  const quotes = await fetchAllQuotes(holdings);
  const response = aggregatePortfolio(holdings, quotes);
  return NextResponse.json(response);
}
