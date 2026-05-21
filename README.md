# Market Pulse Dashboard

A live portfolio dashboard for 26 Indian stocks across 6 sectors. CMP from Yahoo Finance, P/E and EPS scraped from Google Finance. Auto-refreshes every 15 seconds.

## Setup

Requires Node 18+ and pnpm.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

Other commands:

```bash
pnpm build   # production build
pnpm start   # serve the production build
pnpm lint    # ESLint
```

No API keys or environment variables are required to run the app. The optional `ENVIRONMENT=develop` flag in `.env.local` enables a small price jitter so the UI visibly ticks when the Indian markets are closed; leave it unset for real data.

## Architecture

Server-side aggregation, client-side polling. The browser receives finished JSON; all heavy lifting happens in the API route.

```
client (15s poll) ──▶ /api/portfolio
                        │
                        ├── loadHoldings()        data/holdings.json
                        ├── fetchAllQuotes()      Yahoo + Google in parallel
                        └── aggregatePortfolio()  pure derivation
```

`fetchAllQuotes` calls Yahoo (`lib/yahoo.ts`) and Google (`lib/google.ts`) concurrently via `Promise.all`. Each provider has its own 12-second TTL cache (`lib/cache.ts`) keyed by `holding.id`. Cache hits are served immediately; misses go upstream and write the result back into the cache. A stale-cache fallback keeps the last known good value visible when a fresh fetch fails.

The aggregator is a pure function: holdings plus quotes in, sector-grouped totals out. No side effects, no I/O, easy to test.

On the client, TanStack Query polls `/api/portfolio` every 15 seconds and feeds the response into a TanStack Table. Static columns (name, quantity, investment) are memoized so only the live fields trigger row re-renders.

For the engineering tradeoffs behind these choices — caching policy, parallelism, scraping fragility, production gaps — see `TECHNICAL_DOC.md`.

## Tech stack

- Next.js 14 (App Router) with TypeScript
- Tailwind CSS and shadcn/ui for primitives
- TanStack Query for client polling
- TanStack Table for column orchestration
- yahoo-finance2 for CMP
- cheerio for Google Finance HTML parsing
- pnpm as the package manager

## Project layout

```
app/
  api/portfolio/route.ts   GET handler
  page.tsx                 server component, initial SSR fetch
  providers.tsx            QueryClientProvider
components/
  PortfolioDashboard.tsx   client-side root, owns the polling
  PortfolioTable.tsx       sector-grouped table
  StockRow.tsx             memoized row
  SummaryCards.tsx         portfolio totals
  SectorChips.tsx          per-sector summary cards
  DataStatus.tsx           "N of M missing data" indicator
  LastUpdated.tsx          relative-time label with its own 1s clock
  ui/                      shadcn primitives (button, card, input, table)
hooks/
  usePortfolio.ts          useQuery wrapper, 15s refetchInterval
lib/
  aggregator.ts            pure portfolio derivation
  yahoo.ts                 batch CMP fetch with BSE-to-NSE fallback
  google.ts                P/E and EPS scrape via cheerio
  quotes.ts                Yahoo + Google orchestrator
  cache.ts                 TTL cache
  format.ts                INR and percentage formatters
  portfolio.ts             loadHoldings()
data/
  holdings.json            26 stocks, hand-curated
types/
  portfolio.ts             shared types
```

## How polling and caching interact

Client polls every 15 seconds. Server cache TTL is 12 seconds. The cache window is intentionally shorter than the poll interval so the cache always expires slightly before the next poll arrives — every client request reaches a fresh upstream fetch under steady state, while concurrent requests within a single 12-second window share one fetch.

The visible effect: CMP holds steady for roughly 12 seconds, then changes on the next poll. If you have `ENVIRONMENT=develop` set, you can watch this directly — the jittered value updates on cache expiry, not on every poll.

## Markets and data freshness

NSE and BSE trade 09:15 to 15:30 IST, Monday to Friday. Outside those hours, Yahoo returns the previous close on every call, so the dashboard correctly shows the same CMP across polls. The `updated Xs ago` label and the network requests still tick — the underlying price simply isn't moving.

## Known limitations

These are scoped to v1 and discussed at more length in `TECHNICAL_DOC.md`.

- No grand total row inside the table. The total appears in the summary cards above.
- No per-sector summary row inside the table. Sector totals appear as chips above the table.
- No client-side error UI. A failed `/api/portfolio` call keeps the last successful payload on screen without a banner.
- No "market closed" badge. Stale prices outside market hours look the same as live ones.
- In-memory cache only. Cold starts on serverless platforms wipe it; multi-instance deploys do not share it.
- Google scraping is fragile by construction. Class names are obfuscated and can change without notice.
- The Yahoo BSE-to-NSE fallback map (`lib/yahoo.ts`) is hand-maintained. Changing `data/holdings.json` requires updating it.
- Holdings were transcribed from the source Excel by hand. An automated extraction script was scoped out of v1.
- No tests.
- No authentication. The portfolio is a single shared instance.
- No rate limiting on the API route.

## Development tips

The TTL cache lives in module-level state, which Next's hot reloader resets on every save. During `pnpm dev` the cache effectively never has hits; expect every request to fan out to upstream. The cache behavior described above is only observable in `pnpm build` plus `pnpm start`, or with a few-second cooldown between manual requests on a stable dev process.

To watch the polling without waiting for market hours, set `ENVIRONMENT=develop` in `.env.local` and restart the dev server. CMP values will shift by up to half a percent on each cache expiry, which is enough to confirm the polling pipeline end to end.

## License

Private project, no license set.
