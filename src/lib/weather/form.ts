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
  sun: boolean;
  slippery: boolean;
}

export interface WeatherFormResult {
  errors: Record<'temp' | 'rh' | 'pace' | 'distance', boolean>;
  adjusted: AdjustedPace | null;
  warnings: WeatherWarning[];
}

export function evaluateWeatherForm(v: WeatherFormInput): WeatherFormResult {
  const temp = parseNumber(v.temp);
  const rh = parseNumber(v.rh);
  const pace = parseClock(v.pace);
  const distance = v.distance.trim() === '' ? null : parseKm(v.distance);

  const errors = {
    temp: invalidInput(v.temp, temp, WEATHER_LIMITS.tempC),
    rh: invalidInput(v.rh, rh, WEATHER_LIMITS.rh),
    pace: v.pace.trim() !== '' && !(pace !== null && pace > 0),
    distance: v.distance.trim() !== '' && distance === null,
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
  // Warnings need no temperature: sun or surface alone are enough.
  const warnings = !errors.temp
    ? weatherWarnings({ tempC: temp, fullSun: v.sun, slippery: v.slippery })
    : [];

  return { errors, adjusted, warnings };
}
