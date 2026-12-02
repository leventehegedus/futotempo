import { describe, expect, it } from 'vitest';
import { directionCategory, headwindComponent, windAtHeight, windEffect } from '..';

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

describe('headwindComponent', () => {
  it('pure headwind (0°) is the full speed', () =>
    expect(headwindComponent(20, 0)).toBeCloseTo(20));
  it('pure tailwind (180°) is the negative full speed', () =>
    expect(headwindComponent(20, 180)).toBeCloseTo(-20));
  it('crosswind (90°) has no along-track component', () =>
    expect(headwindComponent(20, 90)).toBeCloseTo(0));
});

describe('windAtHeight', () => {
  it('no correction (alpha 0) leaves the speed unchanged', () =>
    expect(windAtHeight(20, 0)).toBeCloseTo(20));
  it('a positive alpha reduces speed from 10 m down to 1.5 m', () =>
    expect(windAtHeight(20, 0.3)).toBeLessThan(20));
});

describe('windEffect', () => {
  it('no wind returns the same pace', () => {
    const r = windEffect(300, 0);
    expect(r.equivalentPaceSec).toBeCloseTo(300, 3);
    expect(r.extraCostFraction).toBeCloseTo(0, 6);
  });

  it('a headwind makes the equivalent calm pace faster (smaller)', () => {
    const r = windEffect(300, 15);
    expect(r.equivalentPaceSec).toBeLessThan(300);
    expect(r.extraCostFraction).toBeGreaterThan(0);
  });

  it('a tailwind makes the equivalent calm pace slower (larger)', () => {
    const r = windEffect(300, -15);
    expect(r.equivalentPaceSec).toBeGreaterThan(300);
    expect(r.extraCostFraction).toBeLessThan(0);
  });

  it('a tailwind stronger than the running speed is clamped, not reversed', () => {
    const r = windEffect(300, -40); // speed here is 12 km/h, tailwind 40 km/h
    const clamped = windEffect(300, -12); // exactly cancels relative wind
    expect(r.equivalentPaceSec).toBeCloseTo(clamped.equivalentPaceSec, 6);
  });
});
