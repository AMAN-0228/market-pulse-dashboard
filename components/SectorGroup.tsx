import type { Row } from '@tanstack/react-table';
import type { EnrichedStock, SectorSummary } from '@/types/portfolio';
import { TableHead, TableRow } from '@/components/ui/table';
import { StockRow } from './StockRow';

interface SectorGroupProps {
  sector: SectorSummary;
  rows: Row<EnrichedStock>[];
  columnCount: number;
}

export function SectorGroup({ sector, rows, columnCount }: SectorGroupProps) {
  return (
    <>
      <TableRow className="bg-muted/60 hover:bg-muted/60">
        <TableHead
          scope="rowgroup"
          colSpan={columnCount}
          className="font-semibold uppercase tracking-wide text-xs text-foreground"
        >
          {sector.name}
        </TableHead>
      </TableRow>
      {rows.map((row) => (
        <StockRow key={row.id} row={row} />
      ))}
    </>
  );
}
