import { describe, expect, it } from 'vitest';
import { evaluateWeatherForm, type WeatherFormInput } from '../form';

const base: WeatherFormInput = {
  temp: '',
  rh: '',
  pace: '',
  distance: '',
  session: 'continuous',
  wind: '',
  sun: false,
  slippery: false,
  eaqi: '',
};

describe('evaluateWeatherForm', () => {
  it('is quiet while empty', () => {
    const r = evaluateWeatherForm(base);
    expect(Object.values(r.errors).some(Boolean)).toBe(false);
    expect(r.adjusted).toBeNull();
    expect(r.warnings).toEqual([]);
  });

  it('25 °C, 60 % and 5:00/km gives a 2–3 % slowdown', () => {
    const r = evaluateWeatherForm({ ...base, temp: '25', rh: '60', pace: '5:00' });
    expect(r.adjusted?.slowdown).toMatchObject({ ok: true, lowPct: 2, highPct: 3 });
    expect(r.adjusted?.finish).toBeNull();
  });

  it('adds finish times when a distance is given', () => {
    const r = evaluateWeatherForm({ ...base, temp: '25', rh: '60', pace: '5:00', distance: '10' });
    expect(r.adjusted?.finish?.fast).toBeCloseTo(3060);
  });

  it('gives warnings without a temperature', () => {
    expect(evaluateWeatherForm({ ...base, wind: '30', sun: true }).warnings).toEqual([
      'wind',
      'sun',
    ]);
  });

  it('flags invalid inputs and computes nothing', () => {
    const r = evaluateWeatherForm({ ...base, temp: '25', rh: '60', pace: '0:00', distance: 'x' });
    expect(r.errors).toMatchObject({ pace: true, distance: true, temp: false });
    expect(r.adjusted).toBeNull();
  });
});
