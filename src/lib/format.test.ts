import { describe, expect, it } from 'vitest';
import { formatDecimal, formatInteger, formatNumber, formatRange } from './format';

describe('formatDecimal', () => {
  it.each([
    [12.345, 1, '12,3'],
    [12, 2, '12,00'],
    [1.065, 2, '1,06'],
  ])('%s with %s decimals -> %s', (v, d, out) => expect(formatDecimal(v, d)).toBe(out));
});

describe('formatNumber', () => {
  it.each([
    [12.5, '12,5'],
    [21.0975, '21,0975'],
    [42.195, '42,195'],
    [3, '3'],
    [0.25, '0,25'],
  ])('%s -> %s', (v, out) => expect(formatNumber(v)).toBe(out));
});

describe('formatInteger', () => {
  it('rounds', () => expect(formatInteger(867.79)).toBe('868'));
  it('groups five or more digits', () =>
    expect(formatInteger(12345.6).replace(/\s/g, ' ')).toBe('12 346'));
});

describe('formatRange', () => {
  const f = (v: number) => v.toFixed(0);
  it('joins different ends', () => expect(formatRange(1, 2, f)).toBe('1–2'));
  it('collapses equal display values', () => expect(formatRange(1.2, 1.4, f)).toBe('1'));
});
