import { describe, expect, it } from 'vitest';
import { evaluateWindForm } from '../form';

describe('evaluateWindForm', () => {
  it('is quiet while empty', () => {
    const r = evaluateWindForm({ pace: '', wind: '', direction: 'head' });
    expect(r.errors).toEqual({ pace: false, wind: false });
    expect(r.result).toBeNull();
  });

  it('computes an effect for valid input', () => {
    const r = evaluateWindForm({ pace: '5:00', wind: '20', direction: 'head' });
    expect(r.result).not.toBeNull();
    expect(r.result?.equivalentPaceSec).toBeLessThan(300);
  });

  it('flags an out-of-range pace', () => {
    const r = evaluateWindForm({ pace: '0:30', wind: '10', direction: 'head' });
    expect(r.errors.pace).toBe(true);
    expect(r.result).toBeNull();
  });

  it('flags an out-of-range wind speed', () => {
    const r = evaluateWindForm({ pace: '5:00', wind: '200', direction: 'head' });
    expect(r.errors.wind).toBe(true);
    expect(r.result).toBeNull();
  });
});
