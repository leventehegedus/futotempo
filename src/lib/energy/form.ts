/** Calorie form: raw text inputs to field errors and a result. Pure; no UI. */

import { parseDuration } from '../pace';
import { inRange, invalidInput, parseNumber } from '../parse';
import {
  ENERGY_LIMITS,
  distanceEnergy,
  heartRateEnergy,
  outsideKeytelStudy,
  type HrEnergy,
  type Sex,
} from './index';

export type EnergyMode = 'distance' | 'heartRate';

export interface EnergyFormInput {
  mode: EnergyMode;
  weight: string;
  distance: string;
  duration: string;
  sex: Sex;
  age: string;
  hr: string;
}

export interface EnergyFormResult {
  errors: Record<'weight' | 'distance' | 'duration' | 'age' | 'hr', boolean>;
  distanceResult: ReturnType<typeof distanceEnergy> | null;
  hrResult: HrEnergy | null;
  /** Heart rate result for a person outside the Keytel study group. */
  outsideStudy: boolean;
}

export function evaluateEnergyForm(v: EnergyFormInput): EnergyFormResult {
  const weight = parseNumber(v.weight);
  const distance = parseNumber(v.distance);
  const age = parseNumber(v.age);
  const hr = parseNumber(v.hr);
  const durationSec = v.duration.trim() === '' ? null : parseDuration(v.duration);
  const minutes = durationSec === null ? null : durationSec / 60;
  const L = ENERGY_LIMITS;

  const errors = {
    weight: invalidInput(v.weight, weight, L.kg),
    // Fields of the other mode are hidden, so they never count as errors.
    distance: v.mode === 'distance' && invalidInput(v.distance, distance, L.km),
    duration: invalidInput(v.duration, minutes, L.minutes),
    age: v.mode === 'heartRate' && invalidInput(v.age, age, L.age),
    hr: v.mode === 'heartRate' && invalidInput(v.hr, hr, L.hr),
  };
  const hours = inRange(minutes, L.minutes) ? minutes / 60 : null;

  const distanceResult =
    v.mode === 'distance' && inRange(weight, L.kg) && inRange(distance, L.km)
      ? distanceEnergy(weight, distance, hours)
      : null;
  const hrResult =
    v.mode === 'heartRate' &&
    inRange(weight, L.kg) &&
    inRange(age, L.age) &&
    inRange(hr, L.hr) &&
    inRange(minutes, L.minutes)
      ? heartRateEnergy(v.sex, hr, weight, age, minutes)
      : null;
  const outsideStudy =
    hrResult !== null && age !== null && weight !== null && outsideKeytelStudy(age, weight);

  return { errors, distanceResult, hrResult, outsideStudy };
}
