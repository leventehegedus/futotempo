/** Weather form: raw text inputs to field errors, adjusted pace and warnings. Pure; no UI. */

import { parseClock, parseKm } from '../pace';
import { invalidInput, parseNumber } from '../parse';
import {
  WEATHER_LIMITS,
  adjustPace,
  weatherWarnings,
  type AdjustedPace,
  type SessionType,
  type WeatherWarning,
} from './index';

export interface WeatherFormInput {
  temp: string;
  rh: string;
  pace: string;
  distance: string;
  session: SessionType;
  wind: string;
  sun: boolean;
  slippery: boolean;
  /** Selected air quality level ("" when not given). */
  eaqi: string;
}

export interface WeatherFormResult {
  errors: Record<'temp' | 'rh' | 'pace' | 'distance' | 'wind', boolean>;
  adjusted: AdjustedPace | null;
  warnings: WeatherWarning[];
}

export function evaluateWeatherForm(v: WeatherFormInput): WeatherFormResult {
  const temp = parseNumber(v.temp);
  const rh = parseNumber(v.rh);
  const pace = parseClock(v.pace);
  const distance = v.distance.trim() === '' ? null : parseKm(v.distance);
  const wind = v.wind.trim() === '' ? null : parseNumber(v.wind);
  const eaqi = v.eaqi === '' ? null : Number(v.eaqi);

  const errors = {
    temp: invalidInput(v.temp, temp, WEATHER_LIMITS.tempC),
    rh: invalidInput(v.rh, rh, WEATHER_LIMITS.rh),
    pace: v.pace.trim() !== '' && !(pace !== null && pace > 0),
    distance: v.distance.trim() !== '' && distance === null,
    wind: invalidInput(v.wind, wind, WEATHER_LIMITS.windKmh),
  };
  const valid = !Object.values(errors).some(Boolean);
  const adjusted =
    valid && temp !== null && rh !== null && pace !== null && pace > 0
      ? adjustPace({
          tempC: temp,
          rhPercent: rh,
          paceSec: pace,
          distanceKm: distance,
          session: v.session,
        })
      : null;
  // Warnings need no temperature: wind, sun, surface or air quality alone are enough.
  const warnings =
    !errors.temp && !errors.wind
      ? weatherWarnings({ tempC: temp, windKmh: wind, fullSun: v.sun, slippery: v.slippery, eaqi })
      : [];

  return { errors, adjusted, warnings };
}
