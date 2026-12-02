/** Wind form: raw text inputs to field errors and the wind effect. Pure; no UI. */

import { inRange, invalidInput, parseNumber } from '../parse';
import { parseClock } from '../pace';
import {
  headwindComponent,
  windAtHeight,
  windEffect,
  TERRAIN_ALPHA,
  WIND_LIMITS,
  type Terrain,
  type WindEffect,
} from './index';

export interface WindFormInput {
  pace: string;
  wind: string;
  /** Degrees between the wind and the runner's direction, 0 = headwind, 180 = tailwind. */
  angleDeg: number;
  terrain: Terrain;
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
  if (!valid || pace === null || wind === null) return { errors, result: null };

  const runnerWind = windAtHeight(wind, TERRAIN_ALPHA[v.terrain]);
  return { errors, result: windEffect(pace, headwindComponent(runnerWind, v.angleDeg)) };
}
