import { describe, expect, it } from 'vitest';
import { evaluateCooperForm, evaluateUthForm } from '../form';

describe('evaluateCooperForm', () => {
  it('is quiet while empty', () =>
    expect(evaluateCooperForm('')).toEqual({ error: false, result: null }));
  it('2800 m gives 51.3', () => expect(evaluateCooperForm('2800').result).toBeCloseTo(51.3, 1));
  it('flags text', () => expect(evaluateCooperForm('sok')).toEqual({ error: true, result: null }));
});

describe('evaluateUthForm', () => {
  it('HRmax 185, resting 55 gives 51.5', () =>
    expect(evaluateUthForm({ max: '185', rest: '55' }).result).toBeCloseTo(51.5, 1));
  it('needs resting below maximum', () => {
    const r = evaluateUthForm({ max: '100', rest: '100' });
    expect(r.errors).toEqual({ max: false, rest: false, order: true });
    expect(r.result).toBeNull();
  });
  it('waits for both values', () => {
    const r = evaluateUthForm({ max: '185', rest: '' });
    expect(r.errors).toEqual({ max: false, rest: false, order: false });
    expect(r.result).toBeNull();
  });
});
