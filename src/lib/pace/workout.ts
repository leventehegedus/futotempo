import type { Zone, ZoneId } from './zones';

/** One step of an example workout: a distance run in a zone. */
export interface WorkoutStep {
  zone: ZoneId;
  metres: number;
}

export interface WorkoutSegment {
  zone: ZoneId;
  startMetres: number;
  endMetres: number;
  /** Pace range of the step's zone, seconds per km, unrounded. */
  paceFast: number;
  paceSlow: number;
  /** Time the step takes at each end of the pace range, seconds, unrounded. */
  secondsFast: number;
  secondsSlow: number;
}

/** `n` work steps with a rest step between them (none after the last). */
export function repeat(n: number, work: WorkoutStep, rest: WorkoutStep): WorkoutStep[] {
  return Array.from({ length: n }, (_, i) => (i < n - 1 ? [work, rest] : [work])).flat();
}

/** Lay the steps out end to end by distance. Steps whose zone is missing from `zones` are skipped. */
export function workoutSegments(steps: readonly WorkoutStep[], zones: readonly Zone[]) {
  const segments: WorkoutSegment[] = [];
  let at = 0;
  for (const { zone, metres } of steps) {
    const z = zones.find((x) => x.id === zone);
    if (!z) continue;
    segments.push({
      zone,
      startMetres: at,
      endMetres: at + metres,
      paceFast: z.paceFast,
      paceSlow: z.paceSlow,
      secondsFast: (z.paceFast * metres) / 1000,
      secondsSlow: (z.paceSlow * metres) / 1000,
    });
    at += metres;
  }
  return segments;
}

/** Tick step for the distance axis: whole kilometres, at most about eight ticks. */
const TICK_STEPS_METRES = [1000, 2000, 5000];

/** Share of the axis kept free before its end, so no tick runs into the total's label on a phone. */
const END_LABEL_PCT = 18;

/**
 * Chart geometry in percent. Height is speed (1 / pace), so faster is taller; the baseline sits
 * a little below the slowest pace so every bar stays visible. Pure layout, no rounding of paces.
 */
export function workoutChart(segments: readonly WorkoutSegment[]) {
  const totalMetres = segments.at(-1)?.endMetres ?? 0;
  const slowest = Math.max(...segments.map((s) => s.paceSlow));
  const fastest = Math.min(...segments.map((s) => s.paceFast));
  const low = (1 / slowest) * 0.85;
  const high = 1 / fastest;
  const height = (pace: number) => ((1 / pace - low) / (high - low)) * 100;
  const xPct = (metres: number) => (totalMetres > 0 ? (metres / totalMetres) * 100 : 0);

  const step = TICK_STEPS_METRES.find((s) => totalMetres / s <= 8) ?? 10000;
  const xTicks: { metres: number; pct: number }[] = [];
  for (let metres = 0; metres <= totalMetres * (1 - END_LABEL_PCT / 100); metres += step) {
    xTicks.push({ metres, pct: xPct(metres) });
  }
  xTicks.push({ metres: totalMetres, pct: 100 });

  const yTicks = [...new Set(segments.map((s) => s.paceFast))].map((pace) => ({
    pace,
    pct: height(pace),
  }));

  return {
    totalMetres,
    xTicks,
    yTicks,
    bars: segments.map((s) => ({
      ...s,
      metres: s.endMetres - s.startMetres,
      leftPct: xPct(s.startMetres),
      widthPct: xPct(s.endMetres - s.startMetres),
      slowPct: height(s.paceSlow),
      fastPct: height(s.paceFast),
    })),
  };
}
