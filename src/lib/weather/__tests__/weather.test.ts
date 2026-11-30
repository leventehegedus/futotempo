import { describe, expect, it } from 'vitest';
import { formatPace } from '../../pace/format';
import { HEAT_BANDS, adjustPace, dewPointC, heatSumC, slowdown, weatherWarnings } from '..';

describe('weather', () => {
  // Section 3B.5: 25 °C, 60 % -> dew point 16.7 °C; sum 41.7 °C; slowdown 2-3 %.
  it('matches the reference', () => {
    expect(dewPointC(25, 60).toFixed(1)).toBe('16.7');
    expect(heatSumC(25, 60).toFixed(1)).toBe('41.7');
    expect(slowdown(heatSumC(25, 60), 'continuous')).toEqual({ ok: true, lowPct: 2, highPct: 3 });
  });

  it('converts the source limits exactly to °C', () => {
    expect(HEAT_BANDS.map((b) => b.upTo.toFixed(2))).toEqual([
      '20.00',
      '25.56',
      '31.11',
      '36.67',
      '42.22',
      '47.78',
      '53.33',
      '58.89',
      '64.44',
    ]);
  });

  it('uses band upper limits as boundaries for decimals', () => {
    const [first, second, , , , , , , last] = HEAT_BANDS;
    expect(slowdown(first.upTo, 'continuous')).toEqual({ ok: true, lowPct: 0, highPct: 0 });
    expect(slowdown(first.upTo + 0.1, 'continuous')).toEqual({ ok: true, lowPct: 0, highPct: 0.5 });
    expect(slowdown(second.upTo, 'continuous')).toEqual({ ok: true, lowPct: 0, highPct: 0.5 });
    expect(slowdown(second.upTo + 0.01, 'continuous')).toEqual({
      ok: true,
      lowPct: 0.5,
      highPct: 1,
    });
    expect(slowdown(last.upTo, 'continuous')).toEqual({ ok: true, lowPct: 8, highPct: 10 });
    expect(slowdown(last.upTo + 0.1, 'continuous')).toEqual({ ok: false, reason: 'tooHot' });
  });

  it("reproduces the source's worked example (23.3 °C + 21.7 °C = 45 °C, 7:00 per mile)", () => {
    const s = slowdown(45, 'continuous');
    expect(s).toEqual({ ok: true, lowPct: 3, highPct: 4.5 });
    if (!s.ok) return;
    expect(formatPace(420 * (1 + s.lowPct / 100))).toBe('7:13');
    expect(formatPace(420 * (1 + s.highPct / 100))).toBe('7:19');
    expect(slowdown(45, 'repetitions')).toEqual({ ok: true, lowPct: 1.5, highPct: 2.25 });
  });

  it('halves the percentage for repetitions', () => {
    expect(slowdown(41.7, 'repetitions')).toEqual({ ok: true, lowPct: 1, highPct: 1.5 });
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
