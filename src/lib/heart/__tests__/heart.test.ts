import { describe, expect, it } from 'vitest';
import { hrZones, resolveHrMax, tanakaHrMax } from '..';

// Section 3B.5 test values.
describe('heart rate zones', () => {
  it('age 35, no measured max: HRmax 183.5 (display 184)', () => {
    expect(tanakaHrMax(35)).toBeCloseTo(183.5, 10);
    expect(Math.round(tanakaHrMax(35))).toBe(184);
  });

  it('same, % of max, zone 2: 110-128 bpm', () => {
    expect(hrZones('percentMax', tanakaHrMax(35), 55)[1]).toEqual({
      index: 2,
      lowPct: 60,
      highPct: 70,
      low: 110,
      high: 128,
    });
  });

  it('same, resting 55, Karvonen, zone 2: 132-145 bpm', () => {
    expect(hrZones('karvonen', tanakaHrMax(35), 55)[1]).toMatchObject({
      index: 2,
      low: 132,
      high: 145,
    });
  });

  it('computes from the unrounded HRmax', () => {
    // 0.7 * 183.5 = 128.45 -> 128; rounding HRmax first (184) would give 128.8 -> 129.
    expect(hrZones('percentMax', 183.5, 55)[1]!.high).toBe(128);
  });

  it('zone 5 tops out at HRmax', () => {
    expect(hrZones('karvonen', 190, 50)[4]!.high).toBe(190);
  });
});

describe('resolveHrMax', () => {
  it('uses the measured maximum when given', () => {
    expect(resolveHrMax({ age: null, rest: 55, measuredMax: 192, method: 'karvonen' })).toEqual({
      ok: true,
      hrMax: 192,
      estimated: false,
    });
  });
  it('estimates from age otherwise', () => {
    expect(resolveHrMax({ age: 35, rest: null, measuredMax: null, method: 'percentMax' })).toEqual({
      ok: true,
      hrMax: 183.5,
      estimated: true,
    });
  });
  it('requires adults and plausible values', () => {
    expect(resolveHrMax({ age: 16, rest: null, measuredMax: null, method: 'percentMax' })).toEqual({
      ok: false,
      errors: ['age'],
    });
    expect(resolveHrMax({ age: 35, rest: null, measuredMax: null, method: 'karvonen' })).toEqual({
      ok: false,
      errors: ['rest'],
    });
  });
  it('ignores inputs the calculation does not use', () => {
    // Percent of max never uses the resting rate.
    expect(resolveHrMax({ age: 35, rest: 500, measuredMax: null, method: 'percentMax' })).toEqual({
      ok: true,
      hrMax: 183.5,
      estimated: true,
    });
    // A measured maximum makes the age unused.
    expect(resolveHrMax({ age: 5, rest: null, measuredMax: 190, method: 'percentMax' })).toEqual({
      ok: true,
      hrMax: 190,
      estimated: false,
    });
  });
  it('requires resting below maximum', () => {
    expect(resolveHrMax({ age: null, rest: 105, measuredMax: 104, method: 'karvonen' })).toEqual({
      ok: false,
      errors: ['restNotBelowMax'],
    });
  });
});
