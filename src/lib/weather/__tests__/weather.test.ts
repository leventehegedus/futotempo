import { describe, expect, it } from 'vitest';
import { formatPace } from '../../pace/format';
import { adjustPace, dewPointC, heatSumF, slowdown, weatherWarnings } from '..';

describe('weather', () => {
  // Section 3B.5: 25 °C, 60 % -> dew point 16.7 °C; sum 139.0 °F; slowdown 2-3 %.
  it('matches the reference', () => {
    expect(dewPointC(25, 60).toFixed(1)).toBe('16.7');
    expect(heatSumF(25, 60).toFixed(1)).toBe('139.0');
    expect(slowdown(heatSumF(25, 60), 'continuous')).toEqual({ ok: true, lowPct: 2, highPct: 3 });
  });

  it('uses band upper limits as boundaries for decimals', () => {
    expect(slowdown(100, 'continuous')).toEqual({ ok: true, lowPct: 0, highPct: 0 });
    expect(slowdown(100.4, 'continuous')).toEqual({ ok: true, lowPct: 0, highPct: 0.5 });
    expect(slowdown(110, 'continuous')).toEqual({ ok: true, lowPct: 0, highPct: 0.5 });
    expect(slowdown(110.01, 'continuous')).toEqual({ ok: true, lowPct: 0.5, highPct: 1 });
    expect(slowdown(180, 'continuous')).toEqual({ ok: true, lowPct: 8, highPct: 10 });
    expect(slowdown(180.1, 'continuous')).toEqual({ ok: false, reason: 'tooHot' });
  });

  it("reproduces the source's worked example (74 °F + 71 °F, 7:00 per mile)", () => {
    const s = slowdown(74 + 71, 'continuous');
    expect(s).toEqual({ ok: true, lowPct: 3, highPct: 4.5 });
    if (!s.ok) return;
    expect(formatPace(420 * (1 + s.lowPct / 100))).toBe('7:13');
    expect(formatPace(420 * (1 + s.highPct / 100))).toBe('7:19');
    expect(slowdown(145, 'repetitions')).toEqual({ ok: true, lowPct: 1.5, highPct: 2.25 });
  });

  it('halves the percentage for repetitions', () => {
    expect(slowdown(139, 'repetitions')).toEqual({ ok: true, lowPct: 1, highPct: 1.5 });
  });

  it('gives a pace and finish range, no single number', () => {
    const r = adjustPace({
      tempC: 25,
      rhPercent: 60,
      paceSec: 300,
      distanceKm: 10,
      session: 'continuous',
    });
    expect(r.pace).toEqual({ fast: 306, slow: 309 });
    expect(r.finish!.fast).toBeCloseTo(3060, 9);
    expect(r.finish!.slow).toBeCloseTo(3090, 9);
  });

  it('gives no target pace above 180', () => {
    const r = adjustPace({
      tempC: 40,
      rhPercent: 80,
      paceSec: 300,
      distanceKm: 10,
      session: 'continuous',
    });
    expect(r.slowdown.ok).toBe(false);
    expect(r.pace).toBeNull();
  });

  it('switches warnings on from optional inputs only', () => {
    expect(
      weatherWarnings({ tempC: 10, windKmh: null, fullSun: false, slippery: false, eaqi: null }),
    ).toEqual([]);
    expect(
      weatherWarnings({ tempC: -2, windKmh: 25, fullSun: true, slippery: true, eaqi: 4 }),
    ).toEqual(['wind', 'sun', 'slippery', 'cold', 'airQuality']);
    expect(
      weatherWarnings({ tempC: 0, windKmh: 0, fullSun: false, slippery: false, eaqi: 2 }),
    ).toEqual([]);
  });

  it('warns without a temperature, e.g. wind only', () => {
    expect(
      weatherWarnings({ tempC: null, windKmh: 30, fullSun: false, slippery: false, eaqi: null }),
    ).toEqual(['wind']);
  });
});
