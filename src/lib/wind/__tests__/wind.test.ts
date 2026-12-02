import { describe, expect, it } from 'vitest';
import { headwindComponent, windEffect } from '..';

describe('headwindComponent', () => {
  it('pure headwind is the full speed', () =>
    expect(headwindComponent(20, 'head')).toBeCloseTo(20));
  it('pure tailwind is the negative full speed', () =>
    expect(headwindComponent(20, 'tail')).toBeCloseTo(-20));
  it('crosswind has no along-track component', () =>
    expect(headwindComponent(20, 'cross')).toBeCloseTo(0));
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
