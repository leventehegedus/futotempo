import { DISTANCE_LIMITS, SCORE_LIMITS } from './config';
import { score } from './formulas';

export type Assessment =
  | { status: 'ok' | 'lowReliability'; score: number }
  | { status: 'distanceOutOfRange' | 'invalidTime' | 'tooSlow' | 'tooFast'; score?: number };

/** Check a race result (metres, seconds) against the app limits and compute the score. */
export function assessResult(metres: number, seconds: number): Assessment {
  if (!(metres >= DISTANCE_LIMITS.min && metres <= DISTANCE_LIMITS.max)) {
    return { status: 'distanceOutOfRange' };
  }
  if (!(Number.isFinite(seconds) && seconds > 0)) return { status: 'invalidTime' };
  const s = score(metres, seconds / 60);
  if (!Number.isFinite(s) || s < SCORE_LIMITS.min) return { status: 'tooSlow', score: s };
  if (s > SCORE_LIMITS.max) return { status: 'tooFast', score: s };
  return { status: s < SCORE_LIMITS.reliable ? 'lowReliability' : 'ok', score: s };
}

/** Narrow to an assessment that produced a usable score (ok or low reliability). */
export function isScored(
  a: Assessment | null | undefined,
): a is { status: 'ok' | 'lowReliability'; score: number } {
  return a?.status === 'ok' || a?.status === 'lowReliability';
}
