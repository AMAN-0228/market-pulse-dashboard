const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrSignedFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
});

const decimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const decimalSignedFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
});

const integerFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export const NULL_DISPLAY = '—';

export function formatINR(amount: number | null): string {
  if (amount === null) return NULL_DISPLAY;
  return inrFormatter.format(amount);
}

export function formatSignedINR(amount: number | null): string {
  if (amount === null) return NULL_DISPLAY;
  return inrSignedFormatter.format(amount);
}

export function formatPercent(value: number | null): string {
  if (value === null) return NULL_DISPLAY;
  return `${decimalFormatter.format(value)}%`;
}

export function formatPercentSigned(value: number | null): string {
  if (value === null) return NULL_DISPLAY;
  return `${decimalSignedFormatter.format(value)}%`;
}

export function formatDecimal(value: number | null): string {
  if (value === null) return NULL_DISPLAY;
  return decimalFormatter.format(value);
}

export function formatInteger(value: number | null): string {
  if (value === null) return NULL_DISPLAY;
  return integerFormatter.format(value);
}
