/**
 * Deterministic formatters. Hand-written instead of `Intl` so the server and a
 * client component always print the same characters (no hydration mismatch
 * from ICU differences). Peruvian commercial convention: comma thousands,
 * point decimals, "S/" for soles.
 */

/** The demo's fixed "today". Nothing reads the real clock. */
export const DEMO_TODAY_LABEL = "Lunes 19 de octubre de 2026";

function groupThousands(integer: string): string {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatNumber(value: number, digits = 0): string {
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(digits);
  const [integer = "0", decimals] = fixed.split(".");
  const body = decimals === undefined ? groupThousands(integer) : `${groupThousands(integer)}.${decimals}`;
  return negative ? `−${body}` : body;
}

/** `0.084` → `"8.4%"`. */
export function formatPercent(ratio: number, digits = 1): string {
  return `${formatNumber(ratio * 100, digits)}%`;
}

/** `1450` → `"S/ 1,450"`. */
export function formatSoles(value: number, digits = 0): string {
  return `S/ ${formatNumber(value, digits)}`;
}

/** Seconds → `"4:07"`. */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

/** Minutes since an event → `"hace 12 min"`, `"hace 3 h"`, `"hace 2 d"`. */
export function formatAgo(minutes: number): string {
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  return `hace ${Math.floor(hours / 24)} d`;
}

/** A signed delta in points: `+4.2 pts`, `−1.0 pts`. */
export function formatDeltaPoints(value: number, digits = 1): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "±";
  return `${sign}${formatNumber(Math.abs(value), digits)} pts`;
}
