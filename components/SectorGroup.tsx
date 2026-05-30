'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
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
  const [isCollapsed, setIsCollapsed] = useState(false);

  function toggle() {
    setIsCollapsed((value) => !value);
  }

  return (
    <>
      <TableRow
        role="button"
        tabIndex={0}
        aria-expanded={!isCollapsed}
        aria-controls={`sector-${sector.name}`}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggle();
          }
        }}
        className="cursor-pointer border-t-2 border-slate-300 bg-slate-100 hover:bg-slate-200"
      >
        <TableHead
          scope="rowgroup"
          colSpan={columnCount}
          className="py-3 text-sm font-bold uppercase tracking-wider text-slate-700"
        >
          <span className="inline-flex items-center gap-3">
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
            )}
            {sector.name}
            <span className="text-xs font-medium normal-case tracking-normal text-slate-500">
              ({sector.totalCount})
            </span>
            {sector.staleCount > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium normal-case tracking-normal text-amber-700">
                {sector.staleCount} of {sector.totalCount} stale
              </span>
            )}
          </span>
        </TableHead>
      </TableRow>
      {!isCollapsed &&
        rows.map((row) => <StockRow key={row.id} row={row} />)}
    </>
  );
}
