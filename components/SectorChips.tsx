import type { SectorSummary } from '@/types/portfolio';
import { formatINR, formatPercentSigned } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface SectorChipsProps {
  sectors: SectorSummary[];
}

export function SectorChips({ sectors }: SectorChipsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {sectors.map((sector) => (
        <SectorChip key={sector.name} sector={sector} />
      ))}
    </div>
  );
}

function SectorChip({ sector }: { sector: SectorSummary }) {
  const changeClass = chipColor(sector.totalGainLoss);
  return (
    <Card className="px-4 py-3 space-y-0.5">
      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {sector.name}
      </div>
      <div className="text-sm tabular-nums">
        {formatINR(sector.totalPresentValue)}
      </div>
      <div className={cn('text-sm font-medium tabular-nums', changeClass)}>
        {formatPercentSigned(sector.totalGainLossPercent)}
      </div>
    </Card>
  );
}

function chipColor(value: number): string {
  if (value > 0) return 'text-green-600';
  if (value < 0) return 'text-red-600';
  return 'text-muted-foreground';
}
