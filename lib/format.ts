export function formatCurrency(value: number, currency = "USD"): string {
  const hasCents = !Number.isInteger(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatTargetCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(ratio: number, digits = 1): string {
  const sign = ratio > 0 ? "+" : ratio < 0 ? "-" : "";
  return `${sign}${(Math.abs(ratio) * 100).toFixed(digits)}%`;
}

export function computeUpside(price: number | null, target: number): number | null {
  if (price === null || price === 0) return null;
  return (target - price) / price;
}

export function formatUpside(upside: number | null): string {
  if (upside === null) return "N/A";
  return formatPercent(upside);
}


