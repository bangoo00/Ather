export function formatPercent(rate: number | null, digits = 0): string {
  if (rate === null) return "—";
  return `${(rate * 100).toFixed(digits)}%`;
}

export function formatDecimal(value: number | null, digits = 1): string {
  if (value === null) return "—";
  return value.toFixed(digits);
}

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
