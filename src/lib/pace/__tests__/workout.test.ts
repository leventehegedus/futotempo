import { describe, expect, it } from 'vitest';
import { repeat, workoutChart, workoutSegments, type Zone } from '..';

const zones: Zone[] = [
  { id: 'easy', paceFast: 330, paceSlow: 370, splits: [] },
  { id: 'interval', paceFast: 240, paceSlow: 250, splits: [] },
];

describe('workoutSegments', () => {
  it('puts rests only between repeats', () => {
    const work = { zone: 'interval' as const, metres: 800 };
    const rest = { zone: 'easy' as const, metres: 400 };
    expect(repeat(3, work, rest)).toEqual([work, rest, work, rest, work]);
  });

  it('lays steps end to end by distance, with the time range the pace range gives', () => {
    const s = workoutSegments(
      [
        { zone: 'easy', metres: 2000 },
        { zone: 'interval', metres: 800 },
        { zone: 'easy', metres: 400 },
      ],
      zones,
    );
    expect(s.map((x) => [x.zone, x.startMetres, x.endMetres])).toEqual([
      ['easy', 0, 2000],
      ['interval', 2000, 2800],
      ['easy', 2800, 3200],
    ]);
    expect(s[0]).toMatchObject({ secondsFast: 660, secondsSlow: 740 });
    expect(s[1]).toMatchObject({
      paceFast: 240,
      paceSlow: 250,
      secondsFast: 192,
      secondsSlow: 200,
    });
  });

  it('skips steps whose zone is unknown', () => {
    expect(workoutSegments([{ zone: 'threshold', metres: 1000 }], zones)).toEqual([]);
  });
});

describe('workoutChart', () => {
  const chart = workoutChart(
    workoutSegments(
      [
        { zone: 'easy', metres: 2000 },
        { zone: 'interval', metres: 1000 },
        { zone: 'easy', metres: 2000 },
      ],
      zones,
    ),
  );

  it('spans the whole distance axis and ends with the total', () => {
    expect(chart.totalMetres).toBe(5000);
    expect(chart.bars.map((b) => [b.leftPct, b.widthPct])).toEqual([
      [0, 40],
      [40, 20],
      [60, 40],
    ]);
    expect(chart.xTicks.at(-1)).toEqual({ metres: 5000, pct: 100 });
    expect(chart.xTicks.map((t) => t.metres)).toEqual([0, 1000, 2000, 3000, 4000, 5000]);
  });

  it('keeps ticks on whole kilometres and drops one that would crowd the total', () => {
    const long = workoutChart(workoutSegments([{ zone: 'easy', metres: 8600 }], zones));
    expect(long.xTicks.map((t) => t.metres)).toEqual([0, 2000, 4000, 6000, 8600]);
    const round = workoutChart(workoutSegments([{ zone: 'easy', metres: 8000 }], zones));
    expect(round.xTicks.map((t) => t.metres)).toEqual([
      0, 1000, 2000, 3000, 4000, 5000, 6000, 8000,
    ]);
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
