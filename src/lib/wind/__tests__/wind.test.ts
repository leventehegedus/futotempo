import { describe, expect, it } from 'vitest';
import {
  crosswindComponent,
  directionCategory,
  headwindComponent,
  TERRAIN_ALPHA,
  windAtHeight,
  windEffect,
} from '..';

describe('headwindComponent', () => {
  it('pure headwind (0°) is the full speed', () =>
    expect(headwindComponent(20, 0)).toBeCloseTo(20));
  it('pure tailwind (180°) is the negative full speed', () =>
    expect(headwindComponent(20, 180)).toBeCloseTo(-20));
  it('crosswind (90°) has no along-track component', () =>
    expect(headwindComponent(20, 90)).toBeCloseTo(0));
});

describe('crosswindComponent', () => {
  it('pure headwind (0°) has no crosswind component', () =>
    expect(crosswindComponent(20, 0)).toBeCloseTo(0));
  it('crosswind (90°) is the full speed', () => expect(crosswindComponent(20, 90)).toBeCloseTo(20));
});

describe('directionCategory', () => {
  it.each([
    [0, 'head'],
    [20, 'head'],
    [45, 'headQuarter'],
    [70, 'cross'],
    [90, 'cross'],
    [135, 'tailQuarter'],
    [180, 'tail'],
    [340, 'head'],
    [315, 'headQuarter'],
    [270, 'cross'],
  ] as const)('%i° is %s', (deg, expected) => expect(directionCategory(deg)).toBe(expected));
});

describe('windAtHeight', () => {
  it('no correction (alpha 0) leaves the speed unchanged', () =>
    expect(windAtHeight(20, 0)).toBeCloseTo(20));
  it('a positive alpha reduces speed from 10 m down to 1.5 m', () =>
    expect(windAtHeight(20, 0.3)).toBeLessThan(20));
});

describe('windEffect', () => {
  it('no wind returns the same pace', () => {
    const r = windEffect(300, 0, 0);
    expect(r.equivalentPaceSec).toBeCloseTo(300, 3);
    expect(r.extraCostFraction).toBeCloseTo(0, 6);
  });

  it('a headwind makes the equivalent calm pace faster (smaller)', () => {
    const r = windEffect(300, 15, 0);
    expect(r.equivalentPaceSec).toBeLessThan(300);
    expect(r.extraCostFraction).toBeGreaterThan(0);
  });

  it('a tailwind makes the equivalent calm pace slower (larger)', () => {
    const r = windEffect(300, 15, 180);
    expect(r.equivalentPaceSec).toBeGreaterThan(300);
    expect(r.extraCostFraction).toBeLessThan(0);
  });

  it('a pure crosswind still costs something (not metabolically free)', () => {
    const r = windEffect(300, 20, 90);
    expect(r.extraCostFraction).toBeGreaterThan(0);
    expect(r.equivalentPaceSec).toBeLessThan(300);
  });

  it('a stronger crosswind costs more than a weaker one', () => {
    const weak = windEffect(300, 10, 90);
    const strong = windEffect(300, 30, 90);
    expect(strong.extraCostFraction).toBeGreaterThan(weak.extraCostFraction);
  });

  it('headwind symmetry: ±same angle from straight ahead gives the same effect', () => {
    const a = windEffect(300, 20, 30);
    const b = windEffect(300, 20, -30);
    expect(a.extraCostFraction).toBeCloseTo(b.extraCostFraction, 10);
  });

  it('a very strong tailwind gives a slow but finite equivalent pace, not NaN or Infinity', () => {
    const r = windEffect(900, 150, 180); // slowest pace, strongest wind, both at their app limits
    expect(Number.isFinite(r.equivalentPaceSec)).toBe(true);
    expect(r.equivalentPaceSec).toBeGreaterThan(900);
  });

  it('all four terrain alphas feed into a finite result', () => {
    for (const alpha of Object.values(TERRAIN_ALPHA)) {
      const r = windEffect(300, windAtHeight(20, alpha), 0);
      expect(Number.isFinite(r.equivalentPaceSec)).toBe(true);
    }
  });
});
