import { describe, expect, it } from 'vitest';
import { cooperVo2, uthVo2 } from '..';
import { score } from '../../pace';

describe('vo2max', () => {
  it('Cooper, 2800 m: 51.3', () => expect(cooperVo2(2800).toFixed(1)).toBe('51.3'));
  it('HRmax 185, resting 55: 51.5', () => expect(uthVo2(185, 55).toFixed(1)).toBe('51.5'));
  it('race-based value reuses the score', () => expect(score(5000, 20).toFixed(1)).toBe('49.8'));
});
