import { aggregatePortfolio } from '@/lib/aggregator';
import { loadHoldings } from '@/lib/portfolio';
import { fetchAllQuotes } from '@/lib/quotes';
import { PortfolioDashboard } from '@/components/PortfolioDashboard';

export default async function HomePage() {
  const holdings = loadHoldings();
  const quotes = await fetchAllQuotes(holdings);
  const initialData = aggregatePortfolio(holdings, quotes);

  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-8">
      <PortfolioDashboard initialData={initialData} />
    </main>
  );
}
