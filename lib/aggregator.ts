import type {
  EnrichedStock,
  LiveQuote,
  PortfolioResponse,
  PortfolioTotals,
  SectorSummary,
  StockHolding,
} from '@/types/portfolio';

export function aggregatePortfolio(
  holdings: StockHolding[],
  quotes: Record<string, LiveQuote>,
): PortfolioResponse {
  const grandInvestment = holdings.reduce(
    (sum, holding) => sum + holding.purchasePrice * holding.quantity,
    0,
  );

  const enriched: EnrichedStock[] = holdings.map((holding) =>
    enrichHolding(holding, quotes[holding.id], grandInvestment),
  );

  const sectors = groupBySector(enriched).map(([name, stocks]) =>
    summarizeSector(name, stocks),
  );

  return {
    sectors,
    totals: summarizeTotals(sectors),
    lastUpdated: Date.now(),
  };
}

function enrichHolding(
  holding: StockHolding,
  quote: LiveQuote | undefined,
  grandInvestment: number,
): EnrichedStock {
  const investment = holding.purchasePrice * holding.quantity;
  const cmp = quote?.cmp ?? null;
  const presentValue = cmp !== null ? cmp * holding.quantity : null;
  const gainLoss = presentValue !== null ? presentValue - investment : null;
  const gainLossPercent =
    gainLoss !== null && investment > 0 ? (gainLoss / investment) * 100 : null;

  return {
    ...holding,
    investment,
    portfolioPercent: grandInvestment > 0 ? (investment / grandInvestment) * 100 : 0,
    cmp,
    presentValue,
    gainLoss,
    gainLossPercent,
    peRatio: quote?.peRatio ?? null,
    latestEarnings: quote?.latestEarnings ?? null,
    stale: quote?.stale ?? false,
    freshFetchResult: quote?.freshFetchResult ?? {
      cmp: { success: false, message: 'no quote available', fetchedAt: Date.now() },
      fundamentals: { success: false, message: 'no quote available', fetchedAt: Date.now() },
    },
  };
}

function groupBySector(stocks: EnrichedStock[]): Array<[string, EnrichedStock[]]> {
  const bySector = new Map<string, EnrichedStock[]>();
  for (const stock of stocks) {
    const bucket = bySector.get(stock.sector) ?? [];
    bucket.push(stock);
    bySector.set(stock.sector, bucket);
  }
  return Array.from(bySector.entries());
}

function summarizeSector(name: string, stocks: EnrichedStock[]): SectorSummary {
  const totalInvestment = stocks.reduce((sum, stock) => sum + stock.investment, 0);
  const totalPresentValue = stocks.reduce((sum, stock) => sum + (stock.presentValue ?? 0), 0);
  const totalGainLoss = totalPresentValue - totalInvestment;
  const totalGainLossPercent =
    totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0;
  const staleCount = stocks.reduce((sum, stock) => sum + (stock.stale ? 1 : 0), 0);

  return {
    name,
    stocks,
    totalInvestment,
    totalPresentValue,
    totalGainLoss,
    totalGainLossPercent,
    staleCount,
    totalCount: stocks.length,
  };
}

function summarizeTotals(sectors: SectorSummary[]): PortfolioTotals {
  const totalInvestment = sectors.reduce((sum, sector) => sum + sector.totalInvestment, 0);
  const totalPresentValue = sectors.reduce((sum, sector) => sum + sector.totalPresentValue, 0);
  const totalGainLoss = totalPresentValue - totalInvestment;
  const totalGainLossPercent =
    totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0;
  const staleCount = sectors.reduce((sum, sector) => sum + sector.staleCount, 0);
  const totalCount = sectors.reduce((sum, sector) => sum + sector.totalCount, 0);

  return {
    totalInvestment,
    totalPresentValue,
    totalGainLoss,
    totalGainLossPercent,
    staleCount,
    totalCount,
  };
}
