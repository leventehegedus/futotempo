/** Geometry for the predictions line chart: pace over distance, in percent of the plot. */

export interface ChartPoint {
  metres: number;
  seconds: number;
  /** Seconds per km, unrounded. */
  pace: number;
  flagged?: boolean;
}

/** The longest distance sits this far in from the right edge, in percent. */
const X_INSET = 4;
/** Distance labels every this many metres. */
const X_TICK_METRES = 5000;
/** A round label closer than this to the longest distance is dropped so the two don't touch. */
const X_TICK_CLEARANCE_METRES = 3000;
/** Pace tick steps (seconds per km); the first that gives at most five ticks is used. */
const PACE_STEPS = [5, 10, 15, 20, 30, 60, 120, 300];

/**
 * Distance runs left to right on a linear scale from 0 km; pace runs top to bottom with the
 * fastest at the top. `yPct` is measured from the top.
 */
export function predictionChart<S extends { points: readonly ChartPoint[] }>(
  series: readonly S[],
  /** A race to mark on the x axis: the one the estimates start from. */
  mark?: { metres: number; seconds: number },
) {
  const all = series.flatMap((s) => s.points);
  const metres = all.map((p) => p.metres);
  const paces = all.map((p) => p.pace);
  const maxMetres = Math.max(...metres);
  const xPct = (m: number) => (m / maxMetres) * (100 - X_INSET);
  const xTicks: { km: number; pct: number }[] = [];
  for (let m = 0; m < maxMetres - X_TICK_CLEARANCE_METRES; m += X_TICK_METRES) {
    xTicks.push({ km: m / 1000, pct: xPct(m) });
  }
  xTicks.push({ km: maxMetres / 1000, pct: xPct(maxMetres) });

  const minPace = Math.min(...paces);
  const maxPace = Math.max(...paces);
  const pad = maxPace > minPace ? (maxPace - minPace) * 0.08 : 10;
  const top = minPace - pad;
  const bottom = maxPace + pad;
  const yPct = (pace: number) => ((pace - top) / (bottom - top)) * 100;

  const step = PACE_STEPS.find((s) => (bottom - top) / s <= 5) ?? 600;
  const yTicks: { pace: number; pct: number }[] = [];
  for (let p = Math.ceil(top / step) * step; p <= bottom; p += step) {
    yTicks.push({ pace: p, pct: yPct(p) });
  }

  // One column per distance, reaching halfway to its neighbours: the hover and tap target.
  const distances = [...new Set(metres)].sort((a, b) => a - b);
  const columns = distances.map((m, i) => {
    const prev = distances[i - 1];
    const next = distances[i + 1];
    const fromPct = prev === undefined ? 0 : (xPct(prev) + xPct(m)) / 2;
    const toPct = next === undefined ? 100 : (xPct(m) + xPct(next)) / 2;
    return { metres: m, km: m / 1000, pct: xPct(m), fromPct, toPct, widthPct: toPct - fromPct };
  });

  return {
    series: series.map((s) => ({
      ...s,
      plotted: s.points.map((p) => ({ ...p, xPct: xPct(p.metres), yPct: yPct(p.pace) })),
    })),
    columns,
    xTicks,
    yTicks,
    mark: mark
      ? { ...mark, pace: (mark.seconds * 1000) / mark.metres, pct: xPct(mark.metres) }
      : null,
  };
}
