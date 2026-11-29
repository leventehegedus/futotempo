/**
 * Daniels & Gilbert regression equations (Oxygen Power, 1979), as printed in
 * Smyth et al., https://doi.org/10.1007/s11257-021-09299-3 (equations 7 and 8).
 *
 * Units: v = velocity in metres per minute, t = time in minutes, d = metres.
 */

const A = 0.000104;
const B = 0.182258;
const C = -4.6;

/** Oxygen cost (ml/kg/min) of running at velocity v. */
export function oxygenCost(v: number): number {
  return C + B * v + A * v * v;
}

/** Fraction of the maximum that can be sustained for t minutes. Above 1 for short efforts. */
export function fractionMax(t: number): number {
  return 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
}

/** Fitness score ("edzettségi pontszám") from a race: d metres in t minutes. Unrounded. */
export function score(d: number, t: number): number {
  return oxygenCost(d / t) / fractionMax(t);
}

/** Velocity (m/min) whose oxygen cost equals vo2: positive root of the quadratic. */
export function velocityAt(vo2: number): number {
  const c = C - vo2;
  return (-B + Math.sqrt(B * B - 4 * A * c)) / (2 * A);
}

/**
 * Time in minutes for which score(d, t) = s, by bisection.
 * score(d, t) decreases as t grows over the bracket used here.
 */
export function predictTime(s: number, d: number): number {
  let lo = d / 1000; // 1000 m/min: faster than any human race pace
  let hi = d / 20; // 20 m/min: slower than walking
  for (let i = 0; i < 200 && hi - lo > 1e-10; i++) {
    const mid = (lo + hi) / 2;
    if (score(d, mid) > s) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
