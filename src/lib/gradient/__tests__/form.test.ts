import { describe, expect, it } from 'vitest';
import { evaluateGradientForm } from '../form';

describe('evaluateGradientForm', () => {
  it('is quiet while empty', () => {
    const r = evaluateGradientForm({ pace: '', gradient: '' });
    expect(r.errors).toEqual({ pace: false, gradient: false });
    expect(r.result).toBeNull();
  });

  it('waits for both inputs', () => {
    expect(evaluateGradientForm({ pace: '5:00', gradient: '' }).result).toBeNull();
    expect(evaluateGradientForm({ pace: '', gradient: '5' }).result).toBeNull();
  });

  it('computes for valid input, with a decimal comma and a typographic minus', () => {
    expect(evaluateGradientForm({ pace: '5:00', gradient: '5,5' }).result).not.toBeNull();
    const down = evaluateGradientForm({ pace: '5:00', gradient: '−4' });
    expect(down.errors.gradient).toBe(false);
    expect(down.result?.equivalentPaceSec).toBeGreaterThan(300);
  });

  it('flags a pace or gradient outside the limits and computes nothing', () => {
    const r = evaluateGradientForm({ pace: '1:00', gradient: '46' });
    expect(r.errors).toEqual({ pace: true, gradient: true });
    expect(r.result).toBeNull();
    expect(evaluateGradientForm({ pace: '5:00', gradient: '-45' }).errors.gradient).toBe(false);
    expect(evaluateGradientForm({ pace: '5:00', gradient: 'abc' }).errors.gradient).toBe(true);
  });
});
