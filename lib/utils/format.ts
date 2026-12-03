import { BUSINESS_CONFIG } from "@/lib/config/business";

/**
 * Formats a numeric price in Nigerian Naira (₦).
 * Uses `en-NG` locale formatting with zero decimal places for clean retail display
 * unless fractional kobo exists.
 */
export function formatNaira(amount: number | string): string {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(numeric)) {
    return `${BUSINESS_CONFIG.currency.symbol}0`;
  }
  const hasDecimals = Math.round(numeric * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(numeric);

  return `${BUSINESS_CONFIG.currency.symbol}${formatted}`;
}

/**
 * Formats plain numeric price string (without currency symbol) for WhatsApp messages
 * where ₦ is prepended explicitly.
 */
export function formatPriceNumber(amount: number | string): string {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(numeric)) return "0";
  const hasDecimals = Math.round(numeric * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(numeric);
}

/**
 * Generates a URL-safe lowercase slug from a product name.
 */
export function generateSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
