import { describe, expect, it } from 'vitest';
import { evaluateEnergyForm, type EnergyFormInput } from '../form';

const base: EnergyFormInput = {
  mode: 'distance',
  weight: '',
  distance: '',
  duration: '',
  sex: 'male',
  age: '',
  hr: '',
};

describe('evaluateEnergyForm', () => {
  it('has no errors and no result while empty', () => {
    const r = evaluateEnergyForm(base);
    expect(Object.values(r.errors).some(Boolean)).toBe(false);
    expect(r.distanceResult).toBeNull();
    expect(r.hrResult).toBeNull();
  });

  it('distance mode: 70 kg, 5 km gives 350 kcal net', () => {
    const r = evaluateEnergyForm({ ...base, weight: '70', distance: '5' });
    expect(r.distanceResult?.net).toBeCloseTo(350);
    expect(r.hrResult).toBeNull();
  });

  it('accepts a decimal comma', () => {
    expect(
      evaluateEnergyForm({ ...base, weight: '70', distance: '5,0' }).distanceResult?.net,
    ).toBeCloseTo(350);
  });

  it('heart rate mode: Keytel man 150 bpm, 70 kg, 35 y, 60 min', () => {
    const r = evaluateEnergyForm({
      ...base,
      mode: 'heartRate',
      weight: '70',
      age: '35',
      hr: '150',
      duration: '1:00:00',
    });
    expect(r.hrResult?.ok).toBe(true);
    if (r.hrResult?.ok) expect(r.hrResult.kcalPerMin).toBeCloseTo(14.46, 2);
    expect(r.distanceResult).toBeNull();
    expect(r.outsideStudy).toBe(false);
  });

  it('flags typed values outside the limits', () => {
    const r = evaluateEnergyForm({
      ...base,
      mode: 'heartRate',
      weight: '5',
      hr: 'abc',
      duration: 'x',
    });
    expect(r.errors).toMatchObject({ weight: true, hr: true, duration: true, age: false });
  });

  it('ignores invalid fields of the hidden mode', () => {
    expect(evaluateEnergyForm({ ...base, age: '5', hr: 'abc' }).errors).toMatchObject({
      age: false,
      hr: false,
    });
    expect(evaluateEnergyForm({ ...base, mode: 'heartRate', distance: 'x' }).errors.distance).toBe(
      false,
    );
  });
});
