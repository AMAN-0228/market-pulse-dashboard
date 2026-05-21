import type { PortfolioResponse } from '@/types/portfolio';

interface DataStatusProps {
  response: PortfolioResponse;
}

export function DataStatus({ response }: DataStatusProps) {
  const allStocks = response.sectors.flatMap((sector) => sector.stocks);
  const total = allStocks.length;
  const missing = allStocks.filter((stock) => stock.cmp === null);

  if (missing.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        All {total} stocks live
      </span>
    );
  }

  const names = missing.map((stock) => stock.name).join(', ');
  return (
    <span
      className="text-xs text-amber-600 tabular-nums"
      title={`Missing CMP for: ${names}`}
    >
      {missing.length} of {total} missing data
    </span>
  );
}
