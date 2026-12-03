import { describe, expect, it } from 'vitest';
import { directionCategory, TERRAIN_ALPHA, windEffect, type Terrain } from '..';

const WEIGHT = 70;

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

describe('windEffect', () => {
  it('no wind returns the same pace', () => {
    const r = windEffect(300, WEIGHT, 0, 0, 'rural');
    expect(r.equivalentPaceSec).toBeCloseTo(300, 1);
    expect(r.extraCostFraction).toBeCloseTo(0, 6);
  });

  it('a headwind makes the equivalent calm pace faster (smaller)', () => {
    const r = windEffect(300, WEIGHT, 15, 0, 'rural');
    expect(r.equivalentPaceSec).toBeLessThan(300);
    expect(r.extraCostFraction).toBeGreaterThan(0);
  });

  it('a tailwind makes the equivalent calm pace slower (larger)', () => {
    const r = windEffect(300, WEIGHT, 15, 180, 'rural');
    expect(r.equivalentPaceSec).toBeGreaterThan(300);
    expect(r.extraCostFraction).toBeLessThan(0);
  });

  it('a pure crosswind still costs something (not metabolically free)', () => {
    const r = windEffect(300, WEIGHT, 20, 90, 'rural');
    expect(r.extraCostFraction).toBeGreaterThan(0);
    expect(r.equivalentPaceSec).toBeLessThan(300);
  });

  it('a stronger crosswind costs more than a weaker one', () => {
    const weak = windEffect(300, WEIGHT, 10, 90, 'rural');
    const strong = windEffect(300, WEIGHT, 30, 90, 'rural');
    expect(strong.extraCostFraction).toBeGreaterThan(weak.extraCostFraction);
  });

  it('headwind symmetry: ±same angle from straight ahead gives the same effect', () => {
    const a = windEffect(300, WEIGHT, 20, 30, 'rural');
    const b = windEffect(300, WEIGHT, 20, -30, 'rural');
    expect(a.extraCostFraction).toBeCloseTo(b.extraCostFraction, 10);
  });

  it('a very strong tailwind gives a slow but finite equivalent pace, not NaN or Infinity', () => {
    const r = windEffect(900, WEIGHT, 150, 180, 'rural'); // slowest pace, strongest wind, both at their app limits
    expect(Number.isFinite(r.equivalentPaceSec)).toBe(true);
    expect(r.equivalentPaceSec).toBeGreaterThan(900);
  });

  it('all three terrain alphas feed into a finite result', () => {
    for (const terrain of Object.keys(TERRAIN_ALPHA) as Terrain[]) {
      const r = windEffect(300, WEIGHT, 20, 0, terrain);
      expect(Number.isFinite(r.equivalentPaceSec)).toBe(true);
    }
  });

  it('a rougher terrain reduces the headwind effect (weaker wind reaches the runner)', () => {
    const city = windEffect(300, WEIGHT, 20, 0, 'city');
    const rural = windEffect(300, WEIGHT, 20, 0, 'rural');
    expect(city.extraCostFraction).toBeLessThan(rural.extraCostFraction);
  });

  it('a heavier runner is less affected by the same wind', () => {
    const light = windEffect(300, 50, 20, 0, 'rural');
    const heavy = windEffect(300, 120, 20, 0, 'rural');
    expect(heavy.extraCostFraction).toBeLessThan(light.extraCostFraction);
  });

  // Regression anchors on this app's own output (with its terrain correction applied), not a
  // live comparison. The core physics (no terrain correction, 68.04 kg runner) was checked by
  // hand against apps.runningwritings.com/wind-calculator and matched to the displayed second
  // for 12 pace/direction combinations; see docs/METHOD.md section 12.
  it.each([
    [240, 70, 20, 0, 'rural', 220.95],
    [300, 70, 20, 90, 'suburbs', 297.21],
    [360, 70, 20, 180, 'city', 368.12],
  ] as const)(
    'pace %i, weight %i, wind %i @ %i° on %s -> %s s/km',
    (p, w, wind, deg, terrain, expected) => {
      expect(windEffect(p, w, wind, deg, terrain).equivalentPaceSec).toBeCloseTo(expected, 1);
    },
  );
});
