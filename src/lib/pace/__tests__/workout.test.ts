import { describe, expect, it } from 'vitest';
import { repeat, workoutChart, workoutTimeline, type Zone } from '..';

const zones: Zone[] = [
  { id: 'easy', paceFast: 330, paceSlow: 370, splits: [] },
  { id: 'interval', paceFast: 240, paceSlow: 250, splits: [] },
];

describe('workoutTimeline', () => {
  it('puts rests only between repeats', () => {
    const work = { zone: 'interval' as const, metres: 800 };
    const rest = { zone: 'easy' as const, minutes: 2 };
    expect(repeat(3, work, rest)).toEqual([work, rest, work, rest, work]);
  });

  it('lays steps end to end; distance steps use the middle of the pace range', () => {
    const s = workoutTimeline(
      [
        { zone: 'easy', minutes: 10 },
        { zone: 'interval', metres: 800 },
        { zone: 'easy', minutes: 2 },
      ],
      zones,
    );
    expect(s.map((x) => [x.zone, x.startSec, x.endSec])).toEqual([
      ['easy', 0, 600],
      ['interval', 600, 600 + 0.8 * 245],
      ['easy', 796, 916],
    ]);
    expect(s[1]).toMatchObject({ paceFast: 240, paceSlow: 250, kmMin: 0.8, kmMax: 0.8 });
    // A timed step covers a distance range: 600 s at 370–330 s/km.
    expect(s[0]?.kmMin).toBeCloseTo(600 / 370);
    expect(s[0]?.kmMax).toBeCloseTo(600 / 330);
  });

  it('skips steps whose zone is unknown', () => {
    expect(workoutTimeline([{ zone: 'threshold', minutes: 8 }], zones)).toEqual([]);
  });
});

describe('workoutChart', () => {
  const chart = workoutChart(
    workoutTimeline(
      [
        { zone: 'easy', minutes: 10 },
        { zone: 'interval', minutes: 5 },
        { zone: 'easy', minutes: 10 },
      ],
      zones,
    ),
  );

  it('spans the whole time axis and ends with the total', () => {
    expect(chart.totalSec).toBe(1500);
    expect(chart.bars.map((b) => [b.leftPct, b.widthPct])).toEqual([
      [0, 40],
      [40, 20],
      [60, 40],
    ]);
    expect(chart.xTicks.at(-1)).toEqual({ sec: 1500, pct: 100 });
    expect(chart.xTicks.map((t) => t.sec)).toEqual([0, 300, 600, 900, 1200, 1500]);
  });

  it('makes faster taller: the fastest pace reaches the top, all bars above the base', () => {
    const work = chart.bars[1]!;
    const easy = chart.bars[0]!;
    expect(work.fastPct).toBeCloseTo(100);
    expect(easy.slowPct).toBeGreaterThan(0);
    expect(easy.fastPct).toBeGreaterThan(easy.slowPct);
    expect(work.slowPct).toBeGreaterThan(easy.fastPct);
  });
});
