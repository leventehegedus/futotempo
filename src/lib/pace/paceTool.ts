/**
 * Pace, time and distance arithmetic (section 3A). Units: km, seconds, seconds per km.
 * Pure arithmetic at even pace; no fitness model.
 */

import { DISTANCE_LIMITS } from './config';

export const KM_PER_MILE = 1.609344;

export type Solve = 'time' | 'pace' | 'distance';

export interface PaceInputs {
  distanceKm: number | null;
  timeSec: number | null;
  paceSec: number | null;
}

export interface PaceResult {
  distanceKm: number;
  metres: number;
  timeSec: number;
  paceSec: number;
  speedKmh: number;
  pacePerMileSec: number;
  halfwaySec: number;
}

/** Solve the missing value from the other two. Null when the two givens are missing or not positive. */
export function solvePace(solve: Solve, v: PaceInputs): PaceResult | null {
  const ok = (x: number | null): x is number => x !== null && Number.isFinite(x) && x > 0;
  let { distanceKm: d, timeSec: t, paceSec: p } = v;
  if (solve === 'time' && ok(d) && ok(p)) t = d * p;
  else if (solve === 'pace' && ok(d) && ok(t)) p = t / d;
  else if (solve === 'distance' && ok(t) && ok(p)) d = t / p;
  else return null;
  if (!ok(d) || !ok(t) || !ok(p)) return null;
  return {
    distanceKm: d,
    metres: d * 1000,
    timeSec: t,
    paceSec: p,
    speedKmh: 3600 / p,
    pacePerMileSec: p * KM_PER_MILE,
    halfwaySec: t / 2,
  };
}

export interface SplitRow {
  /** Segment end, km from the start. */
  toKm: number;
  lengthKm: number;
  /** Difference of rounded cumulative times, whole seconds; rows always add up. */
  splitSec: number;
  /** Cumulative time rounded to whole seconds, from the unrounded value. */
  cumulativeSec: number;
  partial: boolean;
}

/** Even-pace split table. The final partial segment is included only when asked. */
export function splitTable(
  distanceKm: number,
  paceSec: number,
  splitKm: number,
  includePartial: boolean,
): { rows: SplitRow[]; totalSec: number } {
  const rows: SplitRow[] = [];
  const eps = 1e-9;
  let prev = 0;
  const full = Math.floor(distanceKm / splitKm + eps);
  for (let i = 1; i <= full; i++) {
    const cumulativeSec = Math.round(i * splitKm * paceSec);
    rows.push({
      toKm: i * splitKm,
      lengthKm: splitKm,
      splitSec: cumulativeSec - prev,
      cumulativeSec,
      partial: false,
    });
    prev = cumulativeSec;
  }
  const totalSec = Math.round(distanceKm * paceSec);
  const rest = distanceKm - full * splitKm;
  if (includePartial && rest > eps) {
    rows.push({
      toKm: distanceKm,
      lengthKm: rest,
      splitSec: totalSec - prev,
      cumulativeSec: totalSec,
      partial: true,
    });
  }
  return { rows, totalSec };
}

/** Distances for "finish times at this pace", in km. */
export const FINISH_DISTANCES = [
  { id: '5k', km: 5 },
  { id: '10k', km: 10 },
  { id: 'half', km: 21.0975 },
  { id: 'marathon', km: 42.195 },
] as const;

/** Time at each standard distance if the pace is held. Arithmetic, not a prediction. */
export function finishTimes(paceSec: number) {
  return FINISH_DISTANCES.map(({ id, km }) => ({ id, km, seconds: km * paceSec }));
}

/** Preset paces for the pace-table reference grid, 3:00 to 7:30 /km in 10 s steps. */
export const PACE_TABLE_PACES_SEC = Array.from(
  { length: (450 - 180) / 10 + 1 },
  (_, i) => 180 + i * 10,
);

/**
 * Distances for the pace-table reference grid, km. `label` is set only where it is not just
 * "N km". `highlight`: the common race distances, picked out in the table.
 */
export const PACE_TABLE_DISTANCES = [
  { km: 1 },
  { km: 2 },
  { km: 3 },
  { km: 4 },
  { km: 5, highlight: true as const },
  { km: 6 },
  { km: 7 },
  { km: 8 },
  { km: 9 },
  { km: 10, highlight: true as const },
  { km: 15 },
  { km: 20 },
  { km: 21.0975, label: 'half' as const, highlight: true as const },
  { km: 25 },
  { km: 30 },
  { km: 35 },
  { km: 40 },
  { km: 42.195, label: 'marathon' as const, highlight: true as const },
];

/** Grid of finish times (seconds): one row per preset pace, one column per distance above. */
export function paceTable(
  paces: readonly number[] = PACE_TABLE_PACES_SEC,
  distances = PACE_TABLE_DISTANCES,
) {
  return paces.map((paceSec) => ({
    paceSec,
    times: distances.map((d) => ({ km: d.km, seconds: d.km * paceSec, highlight: d.highlight })),
  }));
}

/**
 * The pace table with the runner's own (unrounded) pace added as a marked row, in pace order.
 * A preset that would display the same second is replaced by it, so no pace shows twice.
 */
export function paceTableWithOwn(
  ownPaceSec: number,
  paces: readonly number[] = PACE_TABLE_PACES_SEC,
) {
  const merged = [...paces.filter((p) => p !== Math.round(ownPaceSec)), ownPaceSec].sort(
    (a, b) => a - b,
  );
  return paceTable(merged).map((row) => ({ ...row, own: row.paceSec === ownPaceSec }));
}

/** The result as a race (metres, seconds) when its distance is inside the race limits. */
export function raceFromPaceResult(
  r: PaceResult | null,
): { metres: number; seconds: number } | null {
  if (!r || r.metres < DISTANCE_LIMITS.min || r.metres > DISTANCE_LIMITS.max) return null;
  return { metres: r.metres, seconds: r.timeSec };
}
