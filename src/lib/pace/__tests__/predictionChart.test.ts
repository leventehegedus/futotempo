import { describe, expect, it } from 'vitest';
import { predictionChart } from '..';

const points = [
  { metres: 1500, seconds: 300, pace: 200 },
  { metres: 5000, seconds: 1100, pace: 220 },
  { metres: 42195, seconds: 11000, pace: 260.7 },
];

describe('predictionChart', () => {
  const chart = predictionChart([{ id: 'a', points }]);
  const p = chart.series[0]!.plotted;

  it('puts distance on a log scale, inset from the edges', () => {
    expect(p[0]!.xPct).toBeCloseTo(4);
    expect(p[2]!.xPct).toBeCloseTo(96);
    const expected = 4 + (Math.log(5000 / 1500) / Math.log(42195 / 1500)) * 92;
    expect(p[1]!.xPct).toBeCloseTo(expected);
  });

  it('puts the fastest pace at the top and keeps every point inside', () => {
    expect(p[0]!.yPct).toBeLessThan(p[1]!.yPct);
    expect(p[1]!.yPct).toBeLessThan(p[2]!.yPct);
    for (const q of p) {
      expect(q.yPct).toBeGreaterThan(0);
      expect(q.yPct).toBeLessThan(100);
    }
  });

  it('gives a few round pace ticks inside the plot', () => {
    expect(chart.yTicks.length).toBeGreaterThan(1);
    expect(chart.yTicks.length).toBeLessThanOrEqual(6);
    const step = chart.yTicks[1]!.pace - chart.yTicks[0]!.pace;
    expect([5, 10, 15, 20, 30, 60]).toContain(step);
    for (const t of chart.yTicks) {
      expect(t.pace % step).toBe(0);
      expect(t.pct).toBeGreaterThanOrEqual(0);
      expect(t.pct).toBeLessThanOrEqual(100);
    }
  });

  it('has one column per distance that together cover the plot without gaps', () => {
    expect(chart.columns.map((c) => c.metres)).toEqual([1500, 5000, 42195]);
    expect(chart.columns[0]!.fromPct).toBe(0);
    expect(chart.columns.at(-1)!.toPct).toBe(100);
    expect(chart.columns[0]!.toPct).toBe(chart.columns[1]!.fromPct);
    for (const c of chart.columns) {
      expect(c.pct).toBeGreaterThan(c.fromPct);
      expect(c.pct).toBeLessThan(c.toPct);
    }
  });
});
