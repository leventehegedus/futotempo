/**
 * Wind effect on running pace (docs/METHOD.md, section 12).
 *
 * Full physical model (replaces the earlier Pugh-cost-share approximation): standard vector
 * quadratic drag (`F = ½·ρ·Cd·A·|v_rel|·v_rel`), a runner's frontal area from their weight via
 * Livingston & Lee 2001's single-variable body-surface-area formula, the drag force converted to
 * a fractional metabolic-cost increase via Da Silva et al. 2022's force-to-cost slope, and a
 * quadratic running-economy baseline. Supplied directly by the project owner; the running-economy
 * polynomial (`baselineCost`) and the constants `CD`, `AP_RATIO` and `DA_SILVA_SLOPE` are used as
 * given and have not been independently verified against their original sources by this file's
 * author — see docs/METHOD.md for what is and is not checked.
 *
 * Wind profile power law (terrain correction) as before: a 10 m station reading is scaled down to
 * running height (1.5 m) with `v2 = v1·(h2/h1)^alpha`.
 */

const RHO = 1.225; // kg/m^3, sea-level air density
const CD = 0.8; // drag coefficient
const AP_RATIO = 0.266; // frontal area as a fraction of body surface area
const GRAVITY = 9.80665;
const DA_SILVA_SLOPE = 6.13;

export const TERRAIN_ALPHA = {
  city: 0.4,
  suburbs: 0.3,
  rural: 0.16,
} as const;

export type Terrain = keyof typeof TERRAIN_ALPHA;

/** Livingston & Lee 2001: body surface area (m²) from weight alone. */
function bodySurfaceArea(weightKg: number): number {
  return 0.1173 * weightKg ** 0.6466;
}

function frontalArea(weightKg: number): number {
  return AP_RATIO * bodySurfaceArea(weightKg);
}

/** Wind speed (m/s) at running height from a 10 m station reading (km/h) and a terrain exponent. */
function windAtRunnerHeight(windKmh: number, terrain: Terrain): number {
  const windMs = windKmh / 3.6;
  return windMs * (1.5 / 10) ** TERRAIN_ALPHA[terrain];
}

/**
 * Relative air velocity as a vector: `forward` is the along-track component (runner's own speed
 * plus the headwind; negative once a tailwind exceeds the runner's speed, not clamped away),
 * `magnitude` is the full vector length including the crosswind, so a pure crosswind still raises
 * drag even though it adds nothing to `forward` directly.
 */
function relativeAirVelocity(
  runnerSpeedMs: number,
  windSpeedMs: number,
  angleDeg: number,
): { magnitude: number; forward: number } {
  const angle = (angleDeg * Math.PI) / 180;
  const windForward = windSpeedMs * Math.cos(angle);
  const windLateral = windSpeedMs * Math.sin(angle);
  const forward = runnerSpeedMs + windForward;
  return { magnitude: Math.hypot(forward, windLateral), forward };
}

/**
 * Metabolic cost of overcoming air resistance, as a fraction of the baseline running cost. Non-zero
 * even with no external wind (the runner's own forward motion already creates relative airflow);
 * `windEffect` below turns this into the externally-visible wind effect by comparing it against
 * the same quantity at zero wind.
 */
function aerodynamicCostFraction(
  runnerSpeedMs: number,
  weightKg: number,
  windSpeedMs: number,
  angleDeg: number,
): number {
  const { magnitude, forward } = relativeAirVelocity(runnerSpeedMs, windSpeedMs, angleDeg);
  if (magnitude < 1e-9) return 0;

  const dragForward = 0.5 * RHO * CD * frontalArea(weightKg) * magnitude * forward;
  return (dragForward / (weightKg * GRAVITY)) * DA_SILVA_SLOPE;
}

/** Quadratic running-economy baseline, supplied as-is (see file header). */
function baselineCost(speedMs: number, isElite = 1): number {
  return 8.09986 + 0.129 * speedMs + 0.48105 * speedMs ** 2 - 1.13918 * isElite;
}

function totalCost(
  speedMs: number,
  weightKg: number,
  windSpeedMs: number,
  angleDeg: number,
  isElite = 1,
): number {
  return (
    baselineCost(speedMs, isElite) *
    (1 + aerodynamicCostFraction(speedMs, weightKg, windSpeedMs, angleDeg))
  );
}

/** Calm-air speed (m/s) whose cost equals `targetCost`, by bisection; clamped to [0, 12] m/s. */
function solveEquivalentCalmSpeed(targetCost: number, weightKg: number, isElite = 1): number {
  let lo = 0;
  let hi = 12;
  const calm = (speedMs: number) => totalCost(speedMs, weightKg, 0, 0, isElite);
  if (targetCost <= calm(lo)) return lo;
  if (targetCost >= calm(hi)) return hi;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (calm(mid) < targetCost) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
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

export interface WindEffect {
  headwindKmh: number;
  crosswindKmh: number;
  /** Extra metabolic cost from the wind, as a fraction of the calm-air cost (negative = net assistance). */
  extraCostFraction: number;
  /** Equivalent effort pace in calm air, s/km. Faster (smaller) than the input for a headwind. */
  equivalentPaceSec: number;
}

/**
 * `paceSec`: actual pace run in the wind, s/km. `weightKg`: runner's weight. `windKmh`/`angleDeg`:
 * the wind as measured at a 10 m weather station and its angle to the runner's direction (0° =
 * headwind, 180° = tailwind); `terrain` scales it down to running height first.
 */
export function windEffect(
  paceSec: number,
  weightKg: number,
  windKmh: number,
  angleDeg: number,
  terrain: Terrain,
): WindEffect {
  const speedMs = 1000 / paceSec;
  const windSpeedMs = windAtRunnerHeight(windKmh, terrain);

  const windCost = totalCost(speedMs, weightKg, windSpeedMs, angleDeg);
  const equivalentSpeedMs = solveEquivalentCalmSpeed(windCost, weightKg);
  const equivalentPaceSec = 1000 / Math.max(equivalentSpeedMs, 1e-6);

  // True calm-air cost at the same speed (the runner's own motion still costs something through
  // still air; this is the baseline the wind's effect is measured against, not zero).
  const calmCost = totalCost(speedMs, weightKg, 0, 0);
  const angle = (angleDeg * Math.PI) / 180;
  return {
    headwindKmh: windKmh * Math.cos(angle),
    crosswindKmh: windKmh * Math.sin(angle),
    extraCostFraction: windCost / calmCost - 1,
    equivalentPaceSec,
  };
}

/** App input limits (ours). */
export const WIND_LIMITS = {
  paceSec: { min: 120, max: 900 },
  windKmh: { min: 0, max: 150 },
  weightKg: { min: 30, max: 200 },
} as const;

/** Used when the runner's weight is left blank: a round, roughly average adult value. */
export const DEFAULT_WEIGHT_KG = 70;
