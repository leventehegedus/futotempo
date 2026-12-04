import { describe, expect, it } from 'vitest';
import { PREDICTION_CHART_DISTANCES, predictionChart } from '..';

const points = [
  { metres: 1500, seconds: 300, pace: 200 },
  { metres: 5000, seconds: 1100, pace: 220 },
  { metres: 42195, seconds: 11000, pace: 260.7 },
];

describe('predictionChart', () => {
  const chart = predictionChart([{ id: 'a', points }]);
  const p = chart.series[0]!.plotted;

  it('puts distance on a linear scale from 0 km, inset from the right edge', () => {
    expect(p[2]!.xPct).toBeCloseTo(96);
    expect(p[0]!.xPct).toBeCloseTo((1500 / 42195) * 96);
    expect(p[1]!.xPct).toBeCloseTo((5000 / 42195) * 96);
  });

  it('labels every 5 km and the longest distance, without crowding it', () => {
    expect(chart.xTicks.map((t) => t.km)).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 42.195]);
    expect(chart.xTicks.at(-1)!.pct).toBeCloseTo(96);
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

describe('predictionChart mark', () => {
  it('places a marked distance on the same linear scale, or none', () => {
    expect(predictionChart([{ points }], { metres: 10000, seconds: 2700 }).mark).toEqual({
      metres: 10000,
      seconds: 2700,
      pace: 270,
      pct: (10000 / 42195) * 96,
    });
    expect(predictionChart([{ points }]).mark).toBeNull();
  });
});

describe('PREDICTION_CHART_DISTANCES', () => {
  it('adds every 5 km from 20 to 40 km to the table distances, shortest first', () => {
    expect(PREDICTION_CHART_DISTANCES.map((d) => d.metres / 1000)).toEqual([
      1.5, 3, 5, 10, 15, 20, 21.0975, 25, 30, 35, 40, 42.195,
    ]);
  });
});
