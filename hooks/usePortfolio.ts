'use client';

import { useQuery } from '@tanstack/react-query';
import type { PortfolioResponse } from '@/types/portfolio';

const POLL_INTERVAL_MS = 15_000;

async function fetchPortfolio(): Promise<PortfolioResponse> {
  const response = await fetch('/api/portfolio');
  if (!response.ok) {
    throw new Error(`Portfolio fetch failed: HTTP ${response.status}`);
  }
  return response.json();
}

export function usePortfolio(initialData?: PortfolioResponse) {
  return useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchPortfolio,
    refetchInterval: POLL_INTERVAL_MS,
    initialData,
  });
}
