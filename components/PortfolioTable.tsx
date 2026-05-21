'use client';

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type Row,
} from '@tanstack/react-table';
import type { EnrichedStock, PortfolioResponse } from '@/types/portfolio';
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { SectorGroup } from './SectorGroup';
import {
  LEFT_ALIGNED_COLUMNS,
  MOBILE_HIDDEN_COLUMNS,
  portfolioColumns,
} from './portfolioColumns';

interface PortfolioTableProps {
  response: PortfolioResponse;
}

export function PortfolioTable({ response }: PortfolioTableProps) {
  const data = response.sectors.flatMap((sector) => sector.stocks);

  const table = useReactTable({
    data,
    columns: portfolioColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  const rowsBySector = groupRowsBySector(table.getRowModel().rows);
  const columnCount = portfolioColumns.length;

  return (
    <Table>
      <TableCaption className="sr-only">
        Portfolio holdings: {data.length} stocks across {response.sectors.length}{' '}
        sectors, refreshing every 15 seconds.
      </TableCaption>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow
            key={headerGroup.id}
            className="bg-muted/40 hover:bg-muted/40"
          >
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                scope="col"
                className={cn(
                  LEFT_ALIGNED_COLUMNS.has(header.column.id) ? 'text-left' : 'text-right',
                  MOBILE_HIDDEN_COLUMNS.has(header.column.id) && 'hidden md:table-cell',
                )}
              >
                {flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {response.sectors.map((sector) => (
          <SectorGroup
            key={sector.name}
            sector={sector}
            rows={rowsBySector.get(sector.name) ?? []}
            columnCount={columnCount}
          />
        ))}
      </TableBody>
    </Table>
  );
}

function groupRowsBySector(
  rows: Row<EnrichedStock>[],
): Map<string, Row<EnrichedStock>[]> {
  const grouped = new Map<string, Row<EnrichedStock>[]>();
  for (const row of rows) {
    const sectorName = row.original.sector;
    const bucket = grouped.get(sectorName) ?? [];
    bucket.push(row);
    grouped.set(sectorName, bucket);
  }
  return grouped;
}
