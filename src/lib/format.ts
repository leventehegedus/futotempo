/** Hungarian number display. Display only: callers compute from unrounded values. */

/** Fixed decimals with a decimal comma (12.345, 1 -> "12,3"). */
export function formatDecimal(value: number, decimals: number): string {
  return value.toFixed(decimals).replace('.', ',');
}

/** Up to `maxDecimals` decimals, trailing zeros trimmed, decimal comma (12.50 -> "12,5"). */
export function formatNumber(value: number, maxDecimals = 4): string {
  return Number(value.toFixed(maxDecimals)).toString().replace('.', ',');
}

/** Rounded to a whole number with Hungarian digit grouping (12345.6 -> "12 346"). */
export function formatInteger(value: number): string {
  return Math.round(value).toLocaleString('hu-HU');
}

/** "a–b", or a single value when both ends display the same. */
export function formatRange(low: number, high: number, format: (v: number) => string): string {
  const a = format(low);
  const b = format(high);
  return a === b ? a : `${a}–${b}`;
}
