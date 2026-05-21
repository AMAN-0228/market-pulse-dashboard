import type { PortfolioTotals } from '@/types/portfolio';
import { formatINR } from '@/lib/format';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { GainLossCell } from './GainLossCell';

interface SummaryCardsProps {
  totals: PortfolioTotals;
}

export function SummaryCards({ totals }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardDescription>Total Invested</CardDescription>
          <CardTitle className="text-2xl tabular-nums">
            {formatINR(totals.totalInvestment)}
          </CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Present Value</CardDescription>
          <CardTitle className="text-2xl tabular-nums">
            {formatINR(totals.totalPresentValue)}
          </CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Gain / Loss</CardDescription>
          <CardTitle className="text-2xl tabular-nums">
            <GainLossCell
              value={totals.totalGainLoss}
              percent={totals.totalGainLossPercent}
            />
          </CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
