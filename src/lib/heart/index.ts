/**
 * Heart rate zones (section 3B.1). Pure functions; bpm values unrounded unless noted.
 * HRmax estimate: Tanaka, Monahan, Seals 2001, https://pubmed.ncbi.nlm.nih.gov/11153730/
 */

export type HrMethod = 'percentMax' | 'karvonen';

/** Zone bounds as fractions of HRmax (or of heart rate reserve for Karvonen). */
export const HR_ZONES = [
  [0.5, 0.6],
  [0.6, 0.7],
  [0.7, 0.8],
  [0.8, 0.9],
  [0.9, 1.0],
] as const;

/** App limits for plausible inputs (ours). */
export const HR_LIMITS = {
  age: { min: 18, max: 100 },
  rest: { min: 30, max: 110 },
  max: { min: 100, max: 230 },
} as const;

/** Tanaka: 208 - 0.7 * age. An estimate with large individual variation. */
export function tanakaHrMax(age: number): number {
  return 208 - 0.7 * age;
}

export interface HrZone {
  index: number;
  /** Zone bounds in % (of HRmax or of reserve). */
  lowPct: number;
  highPct: number;
  /** Zone bounds in bpm, rounded. */
  low: number;
  high: number;
}

/** Five zones, rounded to whole bpm. */
export function hrZones(method: HrMethod, hrMax: number, hrRest: number): HrZone[] {
  const at = (p: number) =>
    Math.round(method === 'percentMax' ? p * hrMax : hrRest + p * (hrMax - hrRest));
  return HR_ZONES.map(([lo, hi], i) => ({
    index: i + 1,
    lowPct: Math.round(lo * 100),
    highPct: Math.round(hi * 100),
    low: at(lo),
    high: at(hi),
  }));
}

export type HrInputError = 'age' | 'rest' | 'max' | 'restNotBelowMax';

/** Validate inputs; returns the effective HRmax (measured if given, else Tanaka) or errors. */
export function resolveHrMax(input: {
  age: number | null;
  rest: number | null;
  measuredMax: number | null;
  method: HrMethod;
}): { ok: true; hrMax: number; estimated: boolean } | { ok: false; errors: HrInputError[] } {
  const errors: HrInputError[] = [];
  const inRange = (v: number | null, r: { min: number; max: number }) =>
    v !== null && Number.isFinite(v) && v >= r.min && v <= r.max;

  if (input.measuredMax === null && !inRange(input.age, HR_LIMITS.age)) errors.push('age');
  if (input.measuredMax !== null && input.age !== null && !inRange(input.age, HR_LIMITS.age))
    errors.push('age');
  if (input.measuredMax !== null && !inRange(input.measuredMax, HR_LIMITS.max)) errors.push('max');
  const needsRest = input.method === 'karvonen';
  if ((needsRest || input.rest !== null) && !inRange(input.rest, HR_LIMITS.rest))
    errors.push('rest');
  if (errors.length) return { ok: false, errors };

  const hrMax = input.measuredMax ?? tanakaHrMax(input.age as number);
  if (input.rest !== null && input.rest >= hrMax) return { ok: false, errors: ['restNotBelowMax'] };
  return { ok: true, hrMax, estimated: input.measuredMax === null };
}
