export type Exchange = 'NSE' | 'BSE';

export interface StockHolding {
  id: string;
  name: string;
  purchasePrice: number;
  quantity: number;
  exchange: Exchange;
  exchangeCode: string;
  sector: string;
}

export interface FreshFetchResult {
  success: boolean;
  message?: string;
  fetchedAt: number;
  valueFetchedAt?: number;
}

export interface LiveQuote {
  cmp: number | null;
  peRatio: number | null;
  latestEarnings: number | null;
  stale: boolean;
  freshFetchResult: {
    cmp: FreshFetchResult;
    fundamentals: FreshFetchResult;
  };
}

export interface EnrichedStock extends StockHolding {
  investment: number;
  portfolioPercent: number;
  cmp: number | null;
  presentValue: number | null;
  gainLoss: number | null;
  gainLossPercent: number | null;
  peRatio: number | null;
  latestEarnings: number | null;
  stale: boolean;
  freshFetchResult: {
    cmp: FreshFetchResult;
    fundamentals: FreshFetchResult;
  };
}

export interface SectorSummary {
  name: string;
  stocks: EnrichedStock[];
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  staleCount: number;
  totalCount: number;
}

export interface PortfolioTotals {
  totalInvestment: number;
  totalPresentValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  staleCount: number;
  totalCount: number;
}

export interface PortfolioResponse {
  sectors: SectorSummary[];
  totals: PortfolioTotals;
  lastUpdated: number;
}
