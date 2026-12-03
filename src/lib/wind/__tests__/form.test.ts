import { describe, expect, it } from 'vitest';
import { evaluateWindForm } from '../form';

const base = { angleDeg: 0, terrain: 'rural' as const, weight: '70' };

describe('evaluateWindForm', () => {
  it('is quiet while empty', () => {
    const r = evaluateWindForm({ pace: '', wind: '', ...base });
    expect(r.errors).toEqual({ pace: false, wind: false, weight: false });
    expect(r.result).toBeNull();
  });

  it('computes an effect for valid input', () => {
    const r = evaluateWindForm({ pace: '5:00', wind: '20', ...base });
    expect(r.result).not.toBeNull();
    expect(r.result?.equivalentPaceSec).toBeLessThan(300);
  });

  it('defaults the weight when left blank', () => {
    const r = evaluateWindForm({
      pace: '5:00',
      wind: '20',
      angleDeg: 0,
      terrain: 'rural',
      weight: '',
    });
    expect(r.errors.weight).toBe(false);
    expect(r.result).not.toBeNull();
  });

  it('flags an out-of-range pace', () => {
    const r = evaluateWindForm({ pace: '0:30', wind: '10', ...base });
    expect(r.errors.pace).toBe(true);
    expect(r.result).toBeNull();
  });

  it('flags an out-of-range wind speed', () => {
    const r = evaluateWindForm({ pace: '5:00', wind: '200', ...base });
    expect(r.errors.wind).toBe(true);
    expect(r.result).toBeNull();
  });

  it('flags an out-of-range weight', () => {
    const r = evaluateWindForm({
      pace: '5:00',
      wind: '20',
      angleDeg: 0,
      terrain: 'rural',
      weight: '5',
    });
    expect(r.errors.weight).toBe(true);
    expect(r.result).toBeNull();
  });

  it('a rougher terrain reduces the headwind effect', () => {
    const open = evaluateWindForm({
      pace: '5:00',
      wind: '20',
      angleDeg: 0,
      terrain: 'rural',
      weight: '70',
    });
    const urban = evaluateWindForm({
      pace: '5:00',
      wind: '20',
      angleDeg: 0,
      terrain: 'city',
      weight: '70',
    });
    expect(urban.result!.equivalentPaceSec).toBeGreaterThan(open.result!.equivalentPaceSec);
  });
});
