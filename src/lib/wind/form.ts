/** Wind form: raw text inputs to field errors and the wind effect. Pure; no UI. */

import { inRange, invalidInput, parseNumber } from '../parse';
import { parseClock } from '../pace';
import { DEFAULT_WEIGHT_KG, windEffect, WIND_LIMITS, type Terrain, type WindEffect } from './index';

export interface WindFormInput {
  pace: string;
  /** Optional; defaults to DEFAULT_WEIGHT_KG when left blank. */
  weight: string;
  wind: string;
  /** Degrees between the wind and the runner's direction, 0 = headwind, 180 = tailwind. */
  angleDeg: number;
  terrain: Terrain;
}

export interface WindFormResult {
  errors: Record<'pace' | 'wind' | 'weight', boolean>;
  result: WindEffect | null;
}

export function evaluateWindForm(v: WindFormInput): WindFormResult {
  const pace = parseClock(v.pace);
  const wind = parseNumber(v.wind);
  const weight = v.weight.trim() === '' ? DEFAULT_WEIGHT_KG : parseNumber(v.weight);

  const errors = {
    pace: v.pace.trim() !== '' && !(pace !== null && inRange(pace, WIND_LIMITS.paceSec)),
    wind: invalidInput(v.wind, wind, WIND_LIMITS.windKmh),
    weight: invalidInput(v.weight, weight, WIND_LIMITS.weightKg),
  };
  const valid =
    !errors.pace &&
    !errors.wind &&
    !errors.weight &&
    pace !== null &&
    wind !== null &&
    weight !== null;
  if (!valid || pace === null || wind === null || weight === null) return { errors, result: null };

  return { errors, result: windEffect(pace, weight, wind, v.angleDeg, v.terrain) };
}
