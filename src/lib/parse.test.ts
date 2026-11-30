import { describe, expect, it } from 'vitest';
import { parseNumber } from './parse';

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
