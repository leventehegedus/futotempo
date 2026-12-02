/**
 * Wind effect on running pace (docs/METHOD.md, section 12).
 *
 * Pugh, L. G. C. E., "The influence of wind resistance in running and walking and the
 * mechanical efficiency of work against horizontal or vertical forces", J Physiol 213, 1971,
 * https://pubmed.ncbi.nlm.nih.gov/5574828/ — oxygen cost of overcoming air resistance rises
 * with the square of the relative (runner + wind) air speed, and (the same abstract) the
 * calm-air case rises with the cube of running speed. Both are reproduced by the standard
 * vector quadratic-drag law used below: drag force `F = -k·|v_rel|·v_rel` (a vector), and the
 * runner's muscles only do work against its component along the direction of travel, so
 * `extraPower(v, headwindKmh, crosswindKmh) = k·|v_rel|·v_rel_y·v`, where `v_rel_y = v + headwindKmh`
 * and `v_rel = (crosswindKmh, v_rel_y)`. At zero wind `|v_rel| = v_rel_y = v`, giving `k·v³`,
 * Pugh's own still-air cubic law — this is not a second, separate model. A pure crosswind
 * (`headwindKmh = 0`, `crosswindKmh ≠ 0`) still raises `|v_rel|` above `v`, so it has a small
 * but non-zero cost here (not "free"), which is the physically correct reading of the same
 * vector law, even though a run on a calculator whose own equations are not published (see
 * docs/METHOD.md) cannot be checked against this one figure for figure.
 *
 * `CALM_AIR_SHARE`: how much of the total running cost, in calm air, is spent on air
 * resistance at a typical road/track pace — from the same author's companion study,
 * Pugh, L. G. C. E., "Oxygen intake in track and treadmill running with observations on the
 * effect of air resistance", J Appl Physiol 29, 1970, https://pubmed.ncbi.nlm.nih.gov/5532903/.
 * Used here as one constant share at every pace, a simplification; see docs/METHOD.md. This is
 * the only place an empirical constant enters; nothing here is tuned to match any other
 * calculator's output.
 *
 * Reuses the Daniels & Gilbert oxygen-cost model already in `../pace` for the baseline cost and
 * for converting the wind-adjusted cost back into an equivalent calm-air pace.
 */

import { oxygenCost, velocityAt } from '../pace/formulas';

export const CALM_AIR_SHARE = 0.08;

/**
 * Headwind component along the runner's own direction, km/h (negative = net tailwind).
 * `angleDeg`: angle between the wind and the runner's direction, 0° = straight at the runner
 * (headwind), 180° = straight behind (tailwind), 90°/270° = pure crosswind.
 */
export function headwindComponent(windKmh: number, angleDeg: number): number {
  return windKmh * Math.cos((angleDeg * Math.PI) / 180);
}

/** Crosswind (lateral) component, km/h. Always non-negative; only its magnitude matters for drag. */
export function crosswindComponent(windKmh: number, angleDeg: number): number {
  return windKmh * Math.sin((angleDeg * Math.PI) / 180);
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
  suburban: 0.3,
  urban: 0.4,
} as const;

export type Terrain = keyof typeof TERRAIN_ALPHA;

export interface WindEffect {
  headwindKmh: number;
  crosswindKmh: number;
  /** Extra oxygen cost from the wind, as a fraction of the calm-air cost (can be negative for net tailwind). */
  extraCostFraction: number;
  /** Equivalent effort pace in calm air, s/km. Faster (smaller) than the input for a headwind. */
  equivalentPaceSec: number;
}

/**
 * `paceSec`: actual pace run in the wind, s/km. `windKmh`/`angleDeg`: the wind, already adjusted
 * to running height (see `windAtHeight`), and its angle to the runner's direction.
 *
 * The relative air velocity is a vector: its along-track component is `speedKmh + headwindKmh`
 * (can go negative, meaning the air now moves forward faster than the runner — a strong
 * tailwind acting as thrust, not clamped away) and its across-track component is the crosswind.
 * `ratio` is the squared relative speed, signed by the along-track component, divided by the
 * squared running speed; it reduces to the original headwind-only formula whenever the
 * crosswind is zero, and is what Pugh's cubic law generalises to in any other direction.
 */
export function windEffect(paceSec: number, windKmh: number, angleDeg: number): WindEffect {
  const speedKmh = 3600 / paceSec;
  const headwindKmh = headwindComponent(windKmh, angleDeg);
  const crosswindKmh = crosswindComponent(windKmh, angleDeg);

  const alongTrack = speedKmh + headwindKmh;
  const relativeMag = Math.hypot(alongTrack, crosswindKmh);
  const ratio = (relativeMag * alongTrack) / speedKmh ** 2;
  const extraCostFraction = CALM_AIR_SHARE * (ratio - 1);

  const speedMMin = (speedKmh * 1000) / 60;
  // Floor at oxygenCost(0): below it the quadratic has no real positive root (see docs/METHOD.md).
  const totalVo2 = Math.max(oxygenCost(speedMMin) * (1 + extraCostFraction), oxygenCost(0));
  // Floor above 0 so an extreme tailwind (near-zero relative air speed) gives a very slow,
  // finite equivalent pace instead of dividing by zero.
  const equivalentSpeedMMin = Math.max(velocityAt(totalVo2), 1);
  const equivalentPaceSec = 60000 / equivalentSpeedMMin;

  return { headwindKmh, crosswindKmh, extraCostFraction, equivalentPaceSec };
}

/** App input limits (ours). */
export const WIND_LIMITS = {
  paceSec: { min: 120, max: 900 },
  windKmh: { min: 0, max: 150 },
} as const;
