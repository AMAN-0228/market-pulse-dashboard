import { memo } from 'react';
import type { Row } from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import type { EnrichedStock } from '@/types/portfolio';
import { TableCell, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  LEFT_ALIGNED_COLUMNS,
  MOBILE_HIDDEN_COLUMNS,
} from './portfolioColumns';

interface StockRowProps {
  row: Row<EnrichedStock>;
}

function StockRowImpl({ row }: StockRowProps) {
  return (
    <TableRow>
      {row.getVisibleCells().map((cell) => (
        <TableCell
          key={cell.id}
          className={cn(
            'tabular-nums',
            LEFT_ALIGNED_COLUMNS.has(cell.column.id) ? 'text-left' : 'text-right',
            MOBILE_HIDDEN_COLUMNS.has(cell.column.id) && 'hidden md:table-cell',
          )}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

export const StockRow = memo(StockRowImpl, (prev, next) => {
  const prevStock = prev.row.original;
  const nextStock = next.row.original;
  return (
    prevStock.cmp === nextStock.cmp &&
    prevStock.peRatio === nextStock.peRatio &&
    prevStock.latestEarnings === nextStock.latestEarnings &&
    prevStock.stale === nextStock.stale &&
    prevStock.freshFetchResult.cmp.success ===
      nextStock.freshFetchResult.cmp.success &&
    prevStock.freshFetchResult.fundamentals.success ===
      nextStock.freshFetchResult.fundamentals.success
  );
});
