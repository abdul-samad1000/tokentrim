import type { QualityTier } from "./tiers";

const usdWhole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usdCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Whole dollars from $100 up, cents below, and never a "-$0.00". */
export function formatUsd(amount: number): string {
  const value = Math.abs(amount) < 0.005 ? 0 : amount;
  return Math.abs(value) >= 100 ? usdWhole.format(value) : usdCents.format(value);
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

const TIER_LABEL: Record<QualityTier, string> = {
  1: "Frontier",
  2: "Strong",
  3: "Capable",
  4: "Basic",
};

export function tierLabel(tier: QualityTier | null): string {
  return tier === null ? "Unrated" : TIER_LABEL[tier];
}
