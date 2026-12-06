import { describe, expect, it } from 'vitest';
import { evaluateGradientForm } from '../form';

const base = { mode: 'slope' as const, elevation: '', gradient: '' };

describe('evaluateGradientForm', () => {
  it('is quiet while empty', () => {
    const r = evaluateGradientForm({ ...base, pace: '' });
    expect(r.errors).toEqual({ pace: false, gradient: false });
    expect(r.result).toBeNull();
  });

  it('waits for both inputs', () => {
    expect(evaluateGradientForm({ ...base, pace: '5:00' }).result).toBeNull();
    expect(evaluateGradientForm({ ...base, pace: '', gradient: '5' }).result).toBeNull();
  });

  it('computes for valid input, with a decimal comma and a typographic minus', () => {
    expect(evaluateGradientForm({ ...base, pace: '5:00', gradient: '5,5' }).result).not.toBeNull();
    const down = evaluateGradientForm({ ...base, pace: '5:00', gradient: '−4' });
    expect(down.errors.gradient).toBe(false);
    expect(down.result?.equivalentPaceSec).toBeGreaterThan(300);
  });

  it('flags a pace or gradient outside the limits and computes nothing', () => {
    const r = evaluateGradientForm({ ...base, pace: '1:00', gradient: '46' });
    expect(r.errors).toEqual({ pace: true, gradient: true });
    expect(r.result).toBeNull();
    expect(evaluateGradientForm({ ...base, pace: '5:00', gradient: '-45' }).errors.gradient).toBe(
      false,
    );
    expect(evaluateGradientForm({ ...base, pace: '5:00', gradient: 'abc' }).errors.gradient).toBe(
      true,
    );
  });

  it('elevation mode: 50 m per km is a 5 % slope', () => {
    const byElevation = evaluateGradientForm({
      ...base,
      mode: 'elevation',
      pace: '5:00',
      elevation: '50',
    });
    const bySlope = evaluateGradientForm({ ...base, pace: '5:00', gradient: '5' });
    expect(byElevation.result).toEqual(bySlope.result);
    // Both units are reported, whichever one was typed.
    expect(byElevation.result).toMatchObject({ gradientPct: 5, elevationMPerKm: 50 });
    expect(bySlope.result).toMatchObject({ gradientPct: 5, elevationMPerKm: 50 });
    expect(
      evaluateGradientForm({ ...base, mode: 'elevation', pace: '5:00', elevation: '-450' }).errors
        .gradient,
    ).toBe(false);
    expect(
      evaluateGradientForm({ ...base, mode: 'elevation', pace: '5:00', elevation: '451' }).errors
        .gradient,
    ).toBe(true);
  });

  it('ignores the hidden mode field', () => {
    const r = evaluateGradientForm({
      ...base,
      mode: 'elevation',
      pace: '5:00',
      elevation: '50',
      gradient: 'abc',
    });
    expect(r.errors.gradient).toBe(false);
    expect(r.result).not.toBeNull();
  });
});
