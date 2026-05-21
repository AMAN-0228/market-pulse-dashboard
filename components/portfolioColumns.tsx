import type { ColumnDef } from '@tanstack/react-table';
import type { EnrichedStock } from '@/types/portfolio';
import {
  formatDecimal,
  formatINR,
  formatInteger,
  formatPercent,
} from '@/lib/format';
import { GainLossCell } from './GainLossCell';

export const portfolioColumns: ColumnDef<EnrichedStock>[] = [
  {
    accessorKey: 'name',
    header: 'Particulars',
    cell: ({ getValue }) => (
      <span className="font-medium">{getValue() as string}</span>
    ),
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
