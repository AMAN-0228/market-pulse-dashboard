import holdingsData from '@/data/holdings.json';
import type { StockHolding } from '@/types/portfolio';

export function loadHoldings(): StockHolding[] {
  return holdingsData as StockHolding[];
}
