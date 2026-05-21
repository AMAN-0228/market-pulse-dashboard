'use client';

import { usePortfolio } from '@/hooks/usePortfolio';
import type { PortfolioResponse } from '@/types/portfolio';
import { DataStatus } from './DataStatus';
import { LastUpdated } from './LastUpdated';
import { PortfolioTable } from './PortfolioTable';
import { SectorChips } from './SectorChips';
import { SummaryCards } from './SummaryCards';

interface PortfolioDashboardProps {
  initialData: PortfolioResponse;
}

export function PortfolioDashboard({ initialData }: PortfolioDashboardProps) {
  const query = usePortfolio(initialData);
  const data = query.data ?? initialData;
  const updatedAt = query.dataUpdatedAt || data.lastUpdated;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Portfolio Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Live CMP from Yahoo Finance, P/E + EPS scraped from Google Finance.
            Auto-refreshes every 15 seconds.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <DataStatus response={data} />
          <LastUpdated updatedAt={updatedAt} isFetching={query.isFetching} />
        </div>
      </header>
      <SummaryCards totals={data.totals} />
      <SectorChips sectors={data.sectors} />
      <PortfolioTable response={data} />
    </div>
  );
}
