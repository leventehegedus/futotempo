/**
 * Age grading of road-running results (docs/METHOD.md, section 14).
 *
 * The tables are the 2025 road standards of Alan Jones and Tom Bernhard (see `data.ts`):
 * the open-class standard and the age standard in seconds, per sex, age and distance.
 * Score % = age standard / your time; age factor = open standard / age standard; the
 * age-graded time is your time x factor, the time that would score the same in the open class.
 */

import { AGE_GRADE_DATA, AGE_GRADE_KM } from './data';

export type Sex = 'male' | 'female';

/** App input limits (ours, except the age range and the distance range of the tables). */
export const AGE_GRADE_LIMITS = {
  age: { min: 5, max: 100 },
  /** From 5 km to the marathon, rounded up to 42.2 km as people type it (graded as 42.195 km). */
  distanceKm: { min: AGE_GRADE_KM[0] as number, max: 42.2 },
  /** Average pace, seconds per km; keeps typos such as 25 seconds for a 10 km race out. */
  paceSec: { min: 120, max: 900 },
} as const;

/**
 * Where a distance sits between two table distances: `i` and `i + 1`, and `u` in [0, 1] on a log
 * scale, `u = (ln d - ln d_i) / (ln d_(i+1) - ln d_i)` (the interpolation the table authors
 * describe for distances between their standards). A table distance gives `u = 0`.
 */
function locate(km: number): { i: number; u: number } {
  const last = AGE_GRADE_KM.length - 1;
  let i = 0;
  while (i < last - 1 && km >= (AGE_GRADE_KM[i + 1] as number)) i++;
  const a = AGE_GRADE_KM[i] as number;
  const b = AGE_GRADE_KM[i + 1] as number;
  return { i, u: (Math.log(km) - Math.log(a)) / (Math.log(b) - Math.log(a)) };
}

/** Distances of the "same score" table, km: the common road distances with the table standards. */
export const AGE_GRADE_TABLE_KM = [5, 10, 15, 20, 21.0975, 25, 30, 42.195] as const;

export interface AgeGrade {
  /** Age-graded score, percent. Can pass 100 for a result better than the standard. */
  percent: number;
  /** Open standard / age standard. Below 1 for most ages: the age standard is slower. */
  factor: number;
  /** The time that scores 100 % at this age, seconds. */
  ageStandardSec: number;
  /** The open-class standard at this distance, seconds. */
  openStandardSec: number;
  /** Your time x factor: the open-class time worth the same score, seconds. */
  equivalentSec: number;
}

/**
 * Age grade of a road result. At a table distance the published values are used as they are;
 * between table distances the age factor is interpolated linearly in `u` and the open standard
 * in log-seconds, so that (6 km, 5 km to 10 km) reproduces the published 6 km row.
 */
export function ageGrade(sex: Sex, age: number, km: number, timeSec: number): AgeGrade {
  const { open, age: byAge } = AGE_GRADE_DATA[sex];
  const row = byAge[age - AGE_GRADE_LIMITS.age.min] as readonly number[];
  const { i, u } = locate(Math.min(km, AGE_GRADE_KM.at(-1) as number));
  const at = (j: number) => ({ open: open[j] as number, std: row[j] as number });
  const lo = at(i);
  const hi = at(i + 1);

  const factor = (lo.open / lo.std) * (1 - u) + (hi.open / hi.std) * u;
  const openStandardSec = Math.exp(Math.log(lo.open) * (1 - u) + Math.log(hi.open) * u);
  const ageStandardSec = openStandardSec / factor;
  return {
    percent: (ageStandardSec / timeSec) * 100,
    factor,
    ageStandardSec,
    openStandardSec,
    equivalentSec: timeSec * factor,
  };
}

/**
 * The time at each distance that gives the same score at the same age and sex: the age standard
 * at that distance divided by the score. Pace in seconds per km.
 */
export function sameScoreTimes(sex: Sex, age: number, percent: number, kms: readonly number[]) {
  return kms.map((km) => {
    const timeSec = ageGrade(sex, age, km, 1).ageStandardSec / (percent / 100);
    return { km, timeSec, paceSec: timeSec / km };
  });
}
