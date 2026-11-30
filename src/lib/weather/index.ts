/**
 * Weather-adjusted pace (section 3B.2).
 * Dew point: Magnus formula, a = 17.62, b = 243.12 °C.
 * Slowdown: coach Mark Hadley's temperature + dew point chart (°F sum), a coaching rule of
 * thumb, https://maximumperformancerunning.blogspot.com/2013/07/temperature-dew-point.html
 * Wind, sun, surface, cold and air quality give qualitative warnings only.
 */

const A = 17.62;
const B = 243.12;

/** Dew point in °C from air temperature (°C) and relative humidity (%). */
export function dewPointC(tempC: number, rhPercent: number): number {
  const g = Math.log(rhPercent / 100) + (A * tempC) / (B + tempC);
  return (B * g) / (A - g);
}

export function cToF(c: number): number {
  return (c * 9) / 5 + 32;
}

/** Temperature + dew point, both in °F. */
export function heatSumF(tempC: number, rhPercent: number): number {
  return cToF(tempC) + cToF(dewPointC(tempC, rhPercent));
}

/**
 * Bands keyed by their upper limit (inclusive). Decimals fall into the band whose upper limit
 * they do not exceed, so 100.4 belongs to 101-110. Above 180: no target pace.
 */
export const HEAT_BANDS = [
  { upTo: 100, low: 0, high: 0 },
  { upTo: 110, low: 0, high: 0.5 },
  { upTo: 120, low: 0.5, high: 1 },
  { upTo: 130, low: 1, high: 2 },
  { upTo: 140, low: 2, high: 3 },
  { upTo: 150, low: 3, high: 4.5 },
  { upTo: 160, low: 4.5, high: 6 },
  { upTo: 170, low: 6, high: 8 },
  { upTo: 180, low: 8, high: 10 },
] as const;

export type Slowdown =
  { ok: true; lowPct: number; highPct: number } | { ok: false; reason: 'tooHot' };

export type SessionType = 'continuous' | 'repetitions';

/** Slowdown percentage range for a heat sum; repetitions use half the percentage. */
export function slowdown(sumF: number, session: SessionType): Slowdown {
  const band = HEAT_BANDS.find((b) => sumF <= b.upTo);
  if (!band) return { ok: false, reason: 'tooHot' };
  const k = session === 'repetitions' ? 0.5 : 1;
  return { ok: true, lowPct: band.low * k, highPct: band.high * k };
}

export interface AdjustedPace {
  sumF: number;
  dewPointC: number;
  slowdown: Slowdown;
  /** Adjusted pace range in s/km (fast = least slowdown), null when too hot. */
  pace: { fast: number; slow: number } | null;
  /** Finish time range in seconds for the distance, null when too hot or no distance. */
  finish: { fast: number; slow: number } | null;
}

export function adjustPace(input: {
  tempC: number;
  rhPercent: number;
  paceSec: number;
  distanceKm: number | null;
  session: SessionType;
}): AdjustedPace {
  const dp = dewPointC(input.tempC, input.rhPercent);
  const sumF = cToF(input.tempC) + cToF(dp);
  const s = slowdown(sumF, input.session);
  if (!s.ok) return { sumF, dewPointC: dp, slowdown: s, pace: null, finish: null };
  const pace = {
    fast: input.paceSec * (1 + s.lowPct / 100),
    slow: input.paceSec * (1 + s.highPct / 100),
  };
  const d = input.distanceKm;
  return {
    sumF,
    dewPointC: dp,
    slowdown: s,
    pace,
    finish: d === null ? null : { fast: pace.fast * d, slow: pace.slow * d },
  };
}

export type WeatherWarning = 'wind' | 'sun' | 'slippery' | 'cold' | 'airQuality';

/** European air quality index bands from which a caution is shown (ours: "moderate" or worse). */
export const EAQI_CAUTION_FROM = 3;

/**
 * Qualitative warnings switched on by optional inputs. No percentages. Work without a
 * temperature too (wind only, for example); the cold warning needs one.
 */
export function weatherWarnings(input: {
  tempC: number | null;
  windKmh: number | null;
  fullSun: boolean;
  slippery: boolean;
  eaqi: number | null;
}): WeatherWarning[] {
  const w: WeatherWarning[] = [];
  if (input.windKmh !== null && input.windKmh > 0) w.push('wind');
  if (input.fullSun) w.push('sun');
  if (input.slippery) w.push('slippery');
  if (input.tempC !== null && input.tempC < 0) w.push('cold');
  if (input.eaqi !== null && input.eaqi >= EAQI_CAUTION_FROM) w.push('airQuality');
  return w;
}

/** App input limits (ours). */
export const WEATHER_LIMITS = {
  tempC: { min: -30, max: 50 },
  rh: { min: 1, max: 100 },
  windKmh: { min: 0, max: 150 },
  eaqi: { min: 1, max: 6 },
} as const;
