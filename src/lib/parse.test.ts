import { describe, expect, it } from 'vitest';
import { inRange, invalidInput, parseNumber } from './parse';

describe('parseNumber', () => {
  it.each([
    ['25', 25],
    ['-3,5', -3.5],
    ['−2', -2],
    [' 60.5 ', 60.5],
  ])('%j -> %s', (t, n) => expect(parseNumber(t)).toBe(n));
  it.each(['', 'abc', '1,2,3', '--1', '5 kg'])('rejects %j', (t) =>
    expect(parseNumber(t)).toBeNull(),
  );
});

describe('inRange', () => {
  const r = { min: 1, max: 10 };
  it('accepts the closed range', () => {
    expect(inRange(1, r)).toBe(true);
    expect(inRange(10, r)).toBe(true);
  });
  it.each([null, 0, 11, Number.NaN, Infinity])('rejects %s', (v) =>
    expect(inRange(v, r)).toBe(false),
  );
});

describe('invalidInput', () => {
  const r = { min: 1, max: 10 };
  it('is never an error while empty', () => expect(invalidInput('  ', null, r)).toBe(false));
  it('flags unparsed text', () => expect(invalidInput('x', null, r)).toBe(true));
  it('flags values outside the range', () => expect(invalidInput('11', 11, r)).toBe(true));
  it('accepts valid values', () => expect(invalidInput('5', 5, r)).toBe(false));
});
