/** Age-grading form: raw text inputs to field errors and the age grade. Pure; no UI. */

import { inRange, invalidInput, parseNumber } from '../parse';
import { parseClock, parseKm } from '../pace';
import { AGE_GRADE_LIMITS, ageGrade, type AgeGrade, type Sex } from './index';

export interface AgeGradeFormInput {
  sex: Sex;
  /** Whole years. */
  age: string;
  /** Kilometres. */
  distance: string;
  /** "h:mm:ss" or "mm:ss"; a plain number is minutes. */
  time: string;
}

export interface AgeGradeFormResult {
  errors: Record<'age' | 'distance' | 'time', boolean>;
  /** The grade plus the parsed age and distance it was computed for. */
  result: (AgeGrade & { age: number; km: number }) | null;
}

export function evaluateAgeGradeForm(v: AgeGradeFormInput): AgeGradeFormResult {
  const age = parseNumber(v.age);
  const km = parseKm(v.distance);
  const time = parseClock(v.time);

  const wholeAge = age !== null && Number.isInteger(age) ? age : null;
  const distanceOk = inRange(km, AGE_GRADE_LIMITS.distanceKm);
  // The time is only checkable against the distance: a plausible average pace.
  const timeOk =
    time !== null && time > 0 && (!distanceOk || inRange(time / km, AGE_GRADE_LIMITS.paceSec));

  const errors = {
    age: v.age.trim() !== '' && !(wholeAge !== null && inRange(wholeAge, AGE_GRADE_LIMITS.age)),
    distance: invalidInput(v.distance, km, AGE_GRADE_LIMITS.distanceKm),
    time: v.time.trim() !== '' && !timeOk,
  };
  if (
    errors.age ||
    errors.distance ||
    errors.time ||
    wholeAge === null ||
    km === null ||
    time === null
  ) {
    return { errors, result: null };
  }
  return { errors, result: { ...ageGrade(v.sex, wholeAge, km, time), age: wholeAge, km } };
}
