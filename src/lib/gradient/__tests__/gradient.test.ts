import { describe, expect, it } from 'vitest';
import { gradientEffect, runningCost } from '..';

describe('runningCost', () => {
  it('is 3.6 J/kg/m on the level (the polynomial intercept)', () => {
    expect(runningCost(0)).toBe(3.6);
  });

  // Group means reported in the paper's abstract; the fit follows them within a few percent.
  it('follows the costs the paper reports at extreme slopes', () => {
    expect(Math.abs(runningCost(0.45) - 18.93)).toBeLessThan(0.6);
    expect(Math.abs(runningCost(-0.2) - 1.73)).toBeLessThan(0.15);
    expect(Math.abs(runningCost(-0.45) - 3.92)).toBeLessThan(0.15);
  });

  it('is cheapest on a moderate downhill and rises again below it', () => {
    expect(runningCost(-0.2)).toBeLessThan(runningCost(-0.1));
    expect(runningCost(-0.1)).toBeLessThan(runningCost(0));
    expect(runningCost(-0.45)).toBeGreaterThan(runningCost(-0.2));
  });

  it('stays positive over the measured range', () => {
    for (let i = -0.45; i <= 0.45; i += 0.01) expect(runningCost(i)).toBeGreaterThan(0);
  });
});

describe('gradientEffect', () => {
  it('changes nothing on the level', () => {
    expect(gradientEffect(300, 0)).toEqual({ equivalentPaceSec: 300, extraCostFraction: 0 });
  });

  it('5:00/km uphill at 5 % equals about 3:50/km on the level, 30 % more effort', () => {
    const r = gradientEffect(300, 5);
    expect(r.equivalentPaceSec).toBeCloseTo(230.23, 1);
    expect(r.extraCostFraction).toBeCloseTo(0.303, 3);
  });

  it('a moderate downhill is easier: the level equivalent is slower', () => {
    const r = gradientEffect(300, -5);
    expect(r.equivalentPaceSec).toBeGreaterThan(300);
    expect(r.extraCostFraction).toBeLessThan(0);
  });

  it('equivalent pace times (1 + extra) is the given pace', () => {
    for (const pct of [-30, -10, 3, 12, 40]) {
      const r = gradientEffect(345, pct);
      expect(r.equivalentPaceSec * (1 + r.extraCostFraction)).toBeCloseTo(345, 9);
    }
  });
});
