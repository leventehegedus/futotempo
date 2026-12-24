import { formatNumber } from '../format';
import { parseNumber } from '../parse';

/**
 * Formatting and parsing of times and paces. Round to whole seconds first, then split
 * into fields, so 59.5 s becomes 1:00 and never 0:60.
 */

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

/** h:mm:ss when at least an hour, otherwise m:ss. */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Pace in m:ss (per km, or whatever unit the caller means). */
export const formatPace = formatDuration;

/**
 * Parse "h:mm:ss", "mm:ss" or plain seconds into seconds. Returns null when invalid.
 * Minutes and seconds after the first field must be below 60.
 */
export function parseDuration(input: string): number | null {
  const text = input.trim();
  if (!/^\d+(:\d{1,2}){0,2}$/.test(text)) return null;
  const parts = text.split(':').map(Number);
  if (parts.slice(1).some((p) => p >= 60)) return null;
  return parts.reduce((acc, p) => acc * 60 + p, 0);
}

/** Hours, minutes and seconds fields into seconds. Returns null when invalid. */
export function hmsToSeconds(h: number, m: number, s: number): number | null {
  if (![h, m, s].every((x) => Number.isInteger(x) && x >= 0)) return null;
  if (m >= 60 || s >= 60) return null;
  return h * 3600 + m * 60 + s;
}

/** Parse a distance in km, accepting decimal comma or point. Returns null when invalid. */
export function parseKm(input: string): number | null {
  const km = parseNumber(input);
  return km !== null && km > 0 ? km : null;
}

/** Distance in km with Hungarian decimal comma, trailing zeros trimmed (12.5 -> "12,5"). */
export function formatKm(km: number, maxDecimals = 4): string {
  return formatNumber(km, maxDecimals);
}

/** Distance with its unit: whole metres below 1 km, otherwise km (800 -> "800 m", 9600 -> "9,6 km"). */
export function formatDistance(metres: number): string {
  return metres >= 1000 ? `${formatKm(metres / 1000)} km` : `${formatNumber(metres, 0)} m`;
}

/**
 * Parse a clock value typed by a user: "h:mm:ss" or "mm:ss"; a plain number means minutes
 * ("50" -> 50:00, "5" -> 5:00). Returns seconds or null.
 */
export function parseClock(input: string): number | null {
  const text = input.trim();
  if (/^\d+$/.test(text)) return Number(text) * 60;
  return text.includes(':') ? parseDuration(text) : null;
}
