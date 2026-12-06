import { describe, expect, it } from 'vitest';
import { evaluateAgeGradeForm } from '../form';

const base = { sex: 'male' as const, age: '', distance: '', time: '' };

describe('evaluateAgeGradeForm', () => {
  it('is quiet while empty and waits for every input', () => {
    const r = evaluateAgeGradeForm(base);
    expect(r.errors).toEqual({ age: false, distance: false, time: false });
    expect(r.result).toBeNull();
    expect(evaluateAgeGradeForm({ ...base, age: '40', distance: '10' }).result).toBeNull();
  });

  it('grades a valid result, with a decimal comma and a plain number of minutes', () => {
    const r = evaluateAgeGradeForm({ sex: 'male', age: '40', distance: '10', time: '27:24' });
    expect(r.result?.percent).toBeCloseTo(100, 6); // 27:24 = 1644 s, the published standard
    const half = evaluateAgeGradeForm({
      sex: 'female',
      age: '50',
      distance: '21,0975',
      time: '1:50:00',
    });
    expect(half.result).not.toBeNull();
    const plain = evaluateAgeGradeForm({ sex: 'male', age: '40', distance: '10', time: '45' });
    expect(plain.result?.percent).toBeCloseTo((1644 / 2700) * 100, 9);
  });

  it('accepts only whole ages 5 to 100', () => {
    const e = (age: string) =>
      evaluateAgeGradeForm({ ...base, age, distance: '10', time: '50:00' }).errors.age;
    expect(e('5')).toBe(false);
    expect(e('100')).toBe(false);
    expect(e('4')).toBe(true);
    expect(e('101')).toBe(true);
    expect(e('40,5')).toBe(true);
    expect(e('abc')).toBe(true);
  });

  it('accepts only 5 km to the marathon, and a plausible average pace', () => {
    const e = (distance: string, time: string) =>
      evaluateAgeGradeForm({ ...base, age: '40', distance, time }).errors;
    expect(e('4.9', '25:00').distance).toBe(true);
    expect(e('42.2', '3:00:00').distance).toBe(false);
    expect(e('43', '3:00:00').distance).toBe(true);
    // 25 seconds for 10 km, and 5 hours for 5 km: not races.
    expect(e('10', '0:25').time).toBe(true);
    expect(e('5', '5:00:00').time).toBe(true);
    expect(e('10', '50:00').time).toBe(false);
    const short = evaluateAgeGradeForm({ ...base, age: '40', distance: '4', time: '20:00' });
    expect(short.result).toBeNull();
  });
});
