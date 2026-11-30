import { describe, expect, it } from 'vitest';
import { distanceEnergy, heartRateEnergy, outsideKeytelStudy } from '..';

describe('energy', () => {
  it('Keytel, man, 150 bpm, 70 kg, 35 y, 60 min: 14.46 kcal/min; gross 868, net 798', () => {
    const r = heartRateEnergy('male', 150, 70, 35, 60);
    if (!r.ok) throw new Error('expected a result');
    expect(r.kcalPerMin.toFixed(2)).toBe('14.46');
    expect(Math.round(r.gross)).toBe(868);
    expect(Math.round(r.net)).toBe(798);
  });

  it('Keytel, woman, 150 bpm, 60 kg, 35 y, 60 min: 9.96 kcal/min; gross 598, net 538', () => {
    const r = heartRateEnergy('female', 150, 60, 35, 60);
    if (!r.ok) throw new Error('expected a result');
    expect(r.kcalPerMin.toFixed(2)).toBe('9.96');
    expect(Math.round(r.gross)).toBe(598);
    expect(Math.round(r.net)).toBe(538);
  });

  it('distance mode, 70 kg, 5 km: 350 kcal net', () => {
    expect(distanceEnergy(70, 5, null)).toEqual({ net: 350, gross: null });
    expect(distanceEnergy(70, 5, 0.5)).toEqual({ net: 350, gross: 385 });
  });

  it('never returns a negative value', () => {
    expect(heartRateEnergy('male', 40, 120, 18, 60)).toEqual({ ok: false, reason: 'outOfRange' });
  });

  it('flags inputs outside the studied population', () => {
    expect(outsideKeytelStudy(35, 70)).toBe(false);
    expect(outsideKeytelStudy(60, 70)).toBe(true);
    expect(outsideKeytelStudy(35, 130)).toBe(true);
  });
});
