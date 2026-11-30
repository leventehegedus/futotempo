/**
 * Running energy estimates (section 3B.4). kcal unless noted. Never returns negative values.
 * Heart rate mode: Keytel et al. 2005, https://pubmed.ncbi.nlm.nih.gov/15966347/ (model without VO2max).
 */

export const KJ_PER_KCAL = 4.184;

/** Resting energy estimate: about 1 kcal per kg per hour. */
export function restingKcal(kg: number, hours: number): number {
  return kg * hours;
}

/** Distance mode, flat ground: net kcal ~ 1.0 * kg * km; gross adds resting energy if a duration is known. */
export function distanceEnergy(kg: number, km: number, hours: number | null) {
  const net = 1.0 * kg * km;
  return { net, gross: hours === null ? null : net + restingKcal(kg, hours) };
}

export type Sex = 'male' | 'female';

/** Keytel gross energy expenditure in kJ/min. */
export function keytelKjPerMin(sex: Sex, hr: number, kg: number, age: number): number {
  return sex === 'male'
    ? -55.0969 + 0.6309 * hr + 0.1988 * kg + 0.2017 * age
    : -20.4022 + 0.4472 * hr - 0.1263 * kg + 0.074 * age;
}

/**
 * Population studied by Keytel et al. (abstract): regularly exercising adults, n = 115,
 * age 18-45 years, body mass 47-120 kg, steady exercise at 57-90 % of maximal heart rate.
 * Outside this range the estimate is flagged. The coefficients themselves come from secondary
 * sources; the abstract does not print them (see docs/DECISIONS.md).
 */
export const KEYTEL_STUDY = { age: { min: 18, max: 45 }, kg: { min: 47, max: 120 } } as const;

export function outsideKeytelStudy(age: number, kg: number): boolean {
  const { age: a, kg: k } = KEYTEL_STUDY;
  return age < a.min || age > a.max || kg < k.min || kg > k.max;
}

export type HrEnergy =
  | { ok: true; kcalPerMin: number; gross: number; net: number }
  | { ok: false; reason: 'outOfRange' };

/** Heart rate mode: gross from Keytel, net = gross - resting estimate. */
export function heartRateEnergy(
  sex: Sex,
  hr: number,
  kg: number,
  age: number,
  minutes: number,
): HrEnergy {
  const kcalPerMin = keytelKjPerMin(sex, hr, kg, age) / KJ_PER_KCAL;
  const gross = kcalPerMin * minutes;
  const net = gross - restingKcal(kg, minutes / 60);
  if (!(kcalPerMin > 0) || !(net > 0)) return { ok: false, reason: 'outOfRange' };
  return { ok: true, kcalPerMin, gross, net };
}

/** App input limits (ours): adults, plausible values. */
export const ENERGY_LIMITS = {
  age: { min: 18, max: 100 },
  kg: { min: 30, max: 250 },
  hr: { min: 60, max: 220 },
  km: { min: 0.1, max: 200 },
  minutes: { min: 1, max: 1440 },
} as const;
