import { formatPercentSigned, formatSignedINR } from '@/lib/format';
import { cn } from '@/lib/utils';

interface GainLossCellProps {
  value: number | null;
  percent?: number | null;
}

export function GainLossCell({ value, percent }: GainLossCellProps) {
  const main = formatSignedINR(value);
  const sub = percent !== undefined ? ` (${formatPercentSigned(percent)})` : '';
  return (
    <span className={cn('inline-block', colorClass(value))}>
      {main}
      {sub}
    </span>
  );
}

function colorClass(value: number | null): string {
  if (value === null) return 'text-muted-foreground';
  if (value > 0) return 'text-green-600 font-medium';
  if (value < 0) return 'text-red-600 font-medium';
  return 'text-foreground';
}
