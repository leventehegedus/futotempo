/**
 * Wind effect on running pace (docs/METHOD.md, section 12).
 *
 * Pugh, L. G. C. E., "The influence of wind resistance in running and walking and the
 * mechanical efficiency of work against horizontal or vertical forces", J Physiol 213, 1971,
 * https://pubmed.ncbi.nlm.nih.gov/5574828/ — oxygen cost of overcoming air resistance rises
 * with the square of the relative (runner + wind) air speed. Combined with the runner's own
 * speed (the body still has to move forward against that force), the air-resistance term
 * scales with relative-speed-squared times running speed, which is exactly Pugh's own still-air
 * finding (air resistance's cost rises with the cube of running speed) when wind is zero.
 *
 * `CALM_AIR_SHARE`: how much of the total running cost, in calm air, is spent on air
 * resistance at a typical road/track pace — from the same author's companion study,
 * Pugh, L. G. C. E., "Oxygen intake in track and treadmill running with observations on the
 * effect of air resistance", J Appl Physiol 29, 1970, https://pubmed.ncbi.nlm.nih.gov/5532903/.
 * Used here as one constant share at every pace, a simplification; see docs/METHOD.md.
 *
 * Reuses the Daniels & Gilbert oxygen-cost model already in `../pace` for the baseline cost and
 * for converting the wind-adjusted cost back into an equivalent calm-air pace.
 */

import { oxygenCost, velocityAt } from '../pace/formulas';

export const CALM_AIR_SHARE = 0.08;

/**
 * Headwind component along the runner's direction, km/h (negative = net tailwind helps).
 * `angleDeg`: angle between the wind and the runner's own direction, 0° = straight at the
 * runner (headwind), 180° = straight behind (tailwind), 90°/270° = pure crosswind.
 */
export function headwindComponent(windKmh: number, angleDeg: number): number {
  return windKmh * Math.cos((angleDeg * Math.PI) / 180);
}

export type DirectionCategory = 'head' | 'headQuarter' | 'cross' | 'tailQuarter' | 'tail';

/** Nearest 45°-wide label for the angle (display only; the actual effect is computed continuously). */
export function directionCategory(angleDeg: number): DirectionCategory {
  const norm = ((angleDeg % 360) + 360) % 360;
  const fromHead = Math.min(norm, 360 - norm);
  if (fromHead <= 22.5) return 'head';
  if (fromHead <= 67.5) return 'headQuarter';
  if (fromHead <= 112.5) return 'cross';
  if (fromHead <= 157.5) return 'tailQuarter';
  return 'tail';
}

/**
 * Wind profile power law: wind speed measured at a weather station's standard 10 m mast is
 * stronger than what a runner, near ground level, actually feels. `v2 = v1 · (h2/h1)^alpha`;
 * see docs/METHOD.md for the terrain exponents and their source.
 */
export function windAtHeight(windKmh: number, alpha: number, fromM = 10, toM = 1.5): number {
  return windKmh * (toM / fromM) ** alpha;
}

export const TERRAIN_ALPHA = {
  open: 0.14,
  rural: 0.16,
  suburban: 0.28,
  urban: 0.4,
} as const;

export type Terrain = keyof typeof TERRAIN_ALPHA;

export interface WindEffect {
  headwindKmh: number;
  /** Extra oxygen cost from the wind, as a fraction of the calm-air cost (can be negative for net tailwind). */
  extraCostFraction: number;
  /** Equivalent effort pace in calm air, s/km. Faster (smaller) than the input for a headwind. */
  equivalentPaceSec: number;
}

/**
 * `paceSec`: actual pace run in the wind, s/km. `headwindKmh`: headwind component (negative = tailwind).
 * A tailwind stronger than the running speed is modelled as zero added or removed cost (see docs),
 * not as extra assistance.
 */
export function windEffect(paceSec: number, headwindKmh: number): WindEffect {
  const speedKmh = 3600 / paceSec;
  const relativeKmh = Math.max(0, speedKmh + headwindKmh);
  const ratio = (relativeKmh / speedKmh) ** 2;
  const extraCostFraction = CALM_AIR_SHARE * (ratio - 1);

  const speedMMin = (speedKmh * 1000) / 60;
  const totalVo2 = oxygenCost(speedMMin) * (1 + extraCostFraction);
  const equivalentSpeedMMin = velocityAt(totalVo2);
  const equivalentPaceSec = 60000 / equivalentSpeedMMin;

  return { headwindKmh, extraCostFraction, equivalentPaceSec };
}

/** App input limits (ours). */
export const WIND_LIMITS = {
  paceSec: { min: 120, max: 900 },
  windKmh: { min: 0, max: 150 },
} as const;
