import type { ColumnDef } from '@tanstack/react-table';
import { AlertTriangle } from 'lucide-react';
import type { EnrichedStock } from '@/types/portfolio';
import {
  formatDecimal,
  formatINR,
  formatInteger,
  formatPercent,
} from '@/lib/format';
import { GainLossCell } from './GainLossCell';

function describeIssue(stock: EnrichedStock): string | null {
  const reasons: string[] = [];
  if (stock.stale) reasons.push('Showing cached data');
  if (!stock.freshFetchResult.cmp.success) {
    reasons.push(`CMP: ${stock.freshFetchResult.cmp.message ?? 'fetch failed'}`);
  }
  if (!stock.freshFetchResult.fundamentals.success) {
    reasons.push(
      `Fundamentals: ${stock.freshFetchResult.fundamentals.message ?? 'fetch failed'}`,
    );
  }
  return reasons.length > 0 ? reasons.join(' • ') : null;
}

export const portfolioColumns: ColumnDef<EnrichedStock>[] = [
  {
    accessorKey: 'name',
    header: 'Particulars',
    cell: ({ row, getValue }) => {
      const issue = describeIssue(row.original);
      return (
        <span className="inline-flex items-center gap-1.5 font-medium">
          {issue && (
            <span
              role="tooltip"
              aria-label={issue}
              className="group relative inline-flex cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1 hidden w-max max-w-xs whitespace-pre-line rounded bg-slate-900 px-2 py-1 text-xs font-normal normal-case tracking-normal text-white shadow-lg group-hover:block">
                {issue}
              </span>
            </span>
          )}
          {getValue() as string}
        </span>
      );
    },
  },
  {
    accessorKey: 'purchasePrice',
    header: 'Purchase Price',
    cell: ({ getValue }) => formatINR(getValue() as number),
  },
  {
    accessorKey: 'quantity',
    header: 'Qty',
    cell: ({ getValue }) => formatInteger(getValue() as number),
  },
  {
    accessorKey: 'investment',
    header: 'Investment',
    cell: ({ getValue }) => formatINR(getValue() as number),
  },
  {
    accessorKey: 'portfolioPercent',
    header: 'Portfolio (%)',
    cell: ({ getValue }) => formatPercent(getValue() as number),
  },
  {
    accessorKey: 'exchange',
    header: 'NSE/BSE',
    cell: ({ getValue }) => (
      <span className="font-mono text-sm">{getValue() as string}</span>
    ),
  },
  {
    accessorKey: 'cmp',
    header: 'CMP',
    cell: ({ getValue }) => formatINR(getValue() as number | null),
  },
  {
    accessorKey: 'presentValue',
    header: 'Present Value',
    cell: ({ getValue }) => formatINR(getValue() as number | null),
  },
  {
    accessorKey: 'gainLoss',
    header: 'Gain/Loss',
    cell: ({ getValue }) => (
      <GainLossCell value={getValue() as number | null} />
    ),
  },
  {
    accessorKey: 'peRatio',
    header: 'P/E Ratio',
    cell: ({ getValue }) => formatDecimal(getValue() as number | null),
  },
  {
    accessorKey: 'latestEarnings',
    header: 'Latest Earnings',
    cell: ({ getValue }) => formatDecimal(getValue() as number | null),
  },
];

export const LEFT_ALIGNED_COLUMNS = new Set<string>(['name', 'exchange']);

export const MOBILE_HIDDEN_COLUMNS = new Set<string>([
  'portfolioPercent',
  'exchange',
  'peRatio',
  'latestEarnings',
]);
