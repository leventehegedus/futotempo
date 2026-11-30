/**
 * Weather-adjusted pace (section 3B.2).
 * Dew point: Magnus formula, a = 17.62, b = 243.12 °C.
 * Slowdown: coach Mark Hadley's temperature + dew point chart, a coaching rule of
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

/** Temperature + dew point, both in °C. */
export function heatSumC(tempC: number, rhPercent: number): number {
  return tempC + dewPointC(tempC, rhPercent);
}

/**
 * The source chart's limits (100, 110, ... 180) are sums of two Fahrenheit readings. The same
 * sum in Celsius is (limit - 64) * 5 / 9, so these limits are exact conversions, not new values.
 */
const chartLimitC = (sourceLimit: number) => ((sourceLimit - 64) * 5) / 9;

/**
 * Bands keyed by their upper limit in °C (inclusive). Decimals fall into the band whose upper
 * limit they do not exceed. Above the last band: no target pace.
 */
export const HEAT_BANDS = [
  { upTo: chartLimitC(100), low: 0, high: 0 },
  { upTo: chartLimitC(110), low: 0, high: 0.5 },
  { upTo: chartLimitC(120), low: 0.5, high: 1 },
  { upTo: chartLimitC(130), low: 1, high: 2 },
  { upTo: chartLimitC(140), low: 2, high: 3 },
  { upTo: chartLimitC(150), low: 3, high: 4.5 },
  { upTo: chartLimitC(160), low: 4.5, high: 6 },
  { upTo: chartLimitC(170), low: 6, high: 8 },
  { upTo: chartLimitC(180), low: 8, high: 10 },
] as const;

export type Slowdown =
  { ok: true; lowPct: number; highPct: number } | { ok: false; reason: 'tooHot' };

export type SessionType = 'continuous' | 'repetitions';

/** Slowdown percentage range for a heat sum; repetitions use half the percentage. */
export function slowdown(sumC: number, session: SessionType): Slowdown {
  const band = HEAT_BANDS.find((b) => sumC <= b.upTo);
  if (!band) return { ok: false, reason: 'tooHot' };
  const k = session === 'repetitions' ? 0.5 : 1;
  return { ok: true, lowPct: band.low * k, highPct: band.high * k };
}

export interface AdjustedPace {
  sumC: number;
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
  const sumC = input.tempC + dp;
  const s = slowdown(sumC, input.session);
  if (!s.ok) return { sumC, dewPointC: dp, slowdown: s, pace: null, finish: null };
  const pace = {
    fast: input.paceSec * (1 + s.lowPct / 100),
    slow: input.paceSec * (1 + s.highPct / 100),
  };
  const d = input.distanceKm;
  return {
    sumC,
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
