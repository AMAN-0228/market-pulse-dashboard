'use client';

import { useEffect, useState } from 'react';

interface LastUpdatedProps {
  updatedAt: number;
  isFetching?: boolean;
}

export function LastUpdated({ updatedAt, isFetching }: LastUpdatedProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  const secondsAgo = Math.max(0, Math.floor((now - updatedAt) / 1000));
  const label = isFetching ? 'refreshing…' : `updated ${secondsAgo}s ago`;
  return (
    <span className="text-xs text-muted-foreground tabular-nums">{label}</span>
  );
}
