import type { Zone, ZoneId } from './zones';

/** One step of an example workout: run in a zone for a time or a distance. */
export type WorkoutStep = { zone: ZoneId } & ({ minutes: number } | { metres: number });

export interface WorkoutSegment {
  zone: ZoneId;
  startSec: number;
  endSec: number;
  /** Pace range of the step's zone, seconds per km, unrounded. */
  paceFast: number;
  paceSlow: number;
  /** Distance covered, km: exact for a distance step, else the range the pace range gives. */
  kmMin: number;
  kmMax: number;
}

/** `n` work steps with a rest step between them (none after the last). */
export function repeat(n: number, work: WorkoutStep, rest: WorkoutStep): WorkoutStep[] {
  return Array.from({ length: n }, (_, i) => (i < n - 1 ? [work, rest] : [work])).flat();
}

/**
 * Lay the steps out on a time line. A distance step lasts as long as it takes at the middle
 * of its zone's pace range. Steps whose zone is missing from `zones` are skipped.
 */
export function workoutTimeline(steps: readonly WorkoutStep[], zones: readonly Zone[]) {
  const segments: WorkoutSegment[] = [];
  let t = 0;
  for (const step of steps) {
    const z = zones.find((x) => x.id === step.zone);
    if (!z) continue;
    const seconds =
      'minutes' in step
        ? step.minutes * 60
        : (step.metres / 1000) * ((z.paceFast + z.paceSlow) / 2);
    segments.push({
      zone: z.id,
      startSec: t,
      endSec: t + seconds,
      paceFast: z.paceFast,
      paceSlow: z.paceSlow,
      kmMin: 'metres' in step ? step.metres / 1000 : seconds / z.paceSlow,
      kmMax: 'metres' in step ? step.metres / 1000 : seconds / z.paceFast,
    });
    t += seconds;
  }
  return segments;
}

/** Tick step for the time axis: about four to eight ticks across the workout. */
const TICK_STEPS_SEC = [120, 300, 600, 900, 1200];

/**
 * Chart geometry in percent. Height is speed (1 / pace), so faster is taller; the baseline sits
 * a little below the slowest pace so every bar stays visible. Pure layout, no rounding of paces.
 */
export function workoutChart(segments: readonly WorkoutSegment[]) {
  const totalSec = segments.at(-1)?.endSec ?? 0;
  const slowest = Math.max(...segments.map((s) => s.paceSlow));
  const fastest = Math.min(...segments.map((s) => s.paceFast));
  const low = (1 / slowest) * 0.85;
  const high = 1 / fastest;
  const height = (pace: number) => ((1 / pace - low) / (high - low)) * 100;
  const xPct = (sec: number) => (totalSec > 0 ? (sec / totalSec) * 100 : 0);

  const step = TICK_STEPS_SEC.find((s) => totalSec / s <= 8) ?? 1800;
  const xTicks: { sec: number; pct: number }[] = [];
  // Skip a tick that would crowd the end label.
  for (let sec = 0; sec < totalSec - step * 0.4; sec += step) xTicks.push({ sec, pct: xPct(sec) });
  xTicks.push({ sec: totalSec, pct: 100 });

  const yTicks = [...new Set(segments.map((s) => s.paceFast))].map((pace) => ({
    pace,
    pct: height(pace),
  }));

  return {
    totalSec,
    xTicks,
    yTicks,
    bars: segments.map((s) => ({
      ...s,
      durationSec: s.endSec - s.startSec,
      leftPct: xPct(s.startSec),
      widthPct: xPct(s.endSec - s.startSec),
      slowPct: height(s.paceSlow),
      fastPct: height(s.paceFast),
    })),
  };
}
