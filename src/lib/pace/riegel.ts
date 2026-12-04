import { PREDICTION_DISTANCES } from './config';

/** Riegel exponent: default and allowed range (ours). */
export const RIEGEL = { default: 1.06, min: 1.01, max: 1.15, step: 0.01 } as const;

/** Reliability window for known and predicted times, in seconds (about 4 min to 4 h). */
export const RIEGEL_RELIABLE = { minSec: 4 * 60, maxSec: 4 * 3600 } as const;

/** Riegel: T2 = T1 * (D2 / D1)^n. */
export function riegel(d1: number, t1: number, d2: number, n: number = RIEGEL.default): number {
  return t1 * Math.pow(d2 / d1, n);
}

export function riegelReliable(seconds: number): boolean {
  return seconds >= RIEGEL_RELIABLE.minSec && seconds <= RIEGEL_RELIABLE.maxSec;
}

/** Riegel estimates for the standard prediction distances, from metres and seconds. */
export function riegelPredictions(
  metres: number,
  seconds: number,
  n: number,
  distances: readonly { id: string; metres: number }[] = PREDICTION_DISTANCES,
) {
  return distances.map(({ id, metres: d2 }) => {
    const s = riegel(metres, seconds, d2, n);
    return { id, metres: d2, seconds: s, pace: (s * 1000) / d2, reliable: riegelReliable(s) };
  });
}
