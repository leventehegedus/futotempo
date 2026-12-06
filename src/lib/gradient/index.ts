/**
 * Gradient-adjusted pace (docs/METHOD.md, section 13).
 *
 * Energy cost of running a metre as a function of the gradient: the fifth-order polynomial
 * fitted by Minetti, Moia, Roi, Susta and Ferretti, J Appl Physiol 93(3), 2002,
 * https://doi.org/10.1152/japplphysiol.01177.2001 (R² = 0.999, measured on a treadmill between
 * -0.45 and +0.45). In that study the cost per metre depended on the gradient only, not on the
 * running speed, so the flat-equivalent pace is a ratio of two polynomial values.
 */

/** Cr(i), J·kg⁻¹·m⁻¹, for a gradient `i` as a fraction (rise over run, 0.10 = 10 %). */
export function runningCost(i: number): number {
  return ((((155.4 * i - 30.4) * i - 43.3) * i + 46.3) * i + 19.5) * i + 3.6;
}

/** App input limits (ours); the gradient range is the one the polynomial was measured on. */
export const GRADIENT_LIMITS = {
  paceSec: { min: 120, max: 900 },
  gradientPct: { min: -45, max: 45 },
  /** The same range as metres of elevation per horizontal km. */
  elevationMPerKm: { min: -450, max: 450 },
} as const;

/** The reverse: a gradient in percent as metres of elevation per horizontal km (6 % is 60 m). */
export function gradientPctToElevation(pct: number): number {
  return pct * 10;
}

/** Metres of elevation per horizontal km as a gradient in percent (60 m per km is 6 %). */
export function elevationToGradientPct(metresPerKm: number): number {
  return metresPerKm / 10;
}

export interface GradientEffect {
  /** Pace on level ground that costs the same energy per time as the given pace on the slope. */
  equivalentPaceSec: number;
  /** Extra energy per time at the same pace on the slope; negative when it is cheaper. */
  extraCostFraction: number;
}

/**
 * The pace is per horizontal km, as a watch reports it; the polynomial is per metre along the
 * slope, so the distance is scaled by √(1 + i²). Energy per time is then
 * `Cr(i) · √(1 + i²) · v` against `Cr(0) · v` on the level.
 */
export function gradientEffect(paceSec: number, gradientPct: number): GradientEffect {
  const i = gradientPct / 100;
  const ratio = (runningCost(i) * Math.sqrt(1 + i * i)) / runningCost(0);
  return { equivalentPaceSec: paceSec / ratio, extraCostFraction: ratio - 1 };
}
