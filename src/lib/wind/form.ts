/** Wind form: raw text inputs to field errors and the wind effect. Pure; no UI. */

import { inRange, invalidInput, parseNumber } from '../parse';
import { parseClock } from '../pace';
import {
  headwindComponent,
  windEffect,
  WIND_LIMITS,
  type WindDirection,
  type WindEffect,
} from './index';

export interface WindFormInput {
  pace: string;
  wind: string;
  direction: WindDirection;
}

export interface WindFormResult {
  errors: Record<'pace' | 'wind', boolean>;
  result: WindEffect | null;
}

export function evaluateWindForm(v: WindFormInput): WindFormResult {
  const pace = parseClock(v.pace);
  const wind = parseNumber(v.wind);

  const errors = {
    pace: v.pace.trim() !== '' && !(pace !== null && inRange(pace, WIND_LIMITS.paceSec)),
    wind: invalidInput(v.wind, wind, WIND_LIMITS.windKmh),
  };
  const valid = !errors.pace && !errors.wind && pace !== null && wind !== null;

  return {
    errors,
    result: valid ? windEffect(pace, headwindComponent(wind, v.direction)) : null,
  };
}
