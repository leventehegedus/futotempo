import { describe, expect, it } from 'vitest';
import { assessResult } from '../assess';
import {
  formatDuration,
  formatKm,
  formatScore,
  hmsToSeconds,
  parseClock,
  parseDuration,
  parseKm,
} from '../format';

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [59.4, '0:59'],
    [59.5, '1:00'],
    [119.5, '2:00'],
    [3599.5, '1:00:00'],
    [3661, '1:01:01'],
    [12600, '3:30:00'],
  ])('%s s -> %s', (s, out) => expect(formatDuration(s)).toBe(out));
});

describe('formatScore', () => {
  it('rounds to one decimal with a comma', () => {
    expect(formatScore(49.84)).toBe('49,8');
    expect(formatScore(49.85001)).toBe('49,9');
  });
});

describe('parseDuration', () => {
  it.each([
    ['20:00', 1200],
    ['1:45:00', 6300],
    [' 3:30:00 ', 12600],
    ['5:7', 307],
    ['90', 90],
  ])('%s -> %s', (t, s) => expect(parseDuration(t)).toBe(s));

  it.each(['', 'abc', '1:60', '1:00:60', '1::00', '1:2:3:4', '-5:00', '5.5'])('rejects %j', (t) =>
    expect(parseDuration(t)).toBeNull(),
  );
});

describe('hmsToSeconds', () => {
  it('combines fields', () => expect(hmsToSeconds(1, 2, 3)).toBe(3723));
  it('rejects out-of-range fields', () => {
    expect(hmsToSeconds(0, 60, 0)).toBeNull();
    expect(hmsToSeconds(0, 0, 60)).toBeNull();
    expect(hmsToSeconds(-1, 0, 0)).toBeNull();
    expect(hmsToSeconds(0, 1.5, 0)).toBeNull();
  });
});

describe('parseKm', () => {
  it.each([
    ['10', 10],
    ['21,0975', 21.0975],
    ['21.0975', 21.0975],
  ])('%s -> %s', (t, km) => expect(parseKm(t)).toBe(km));
  it.each(['', '0', 'abc', '1,2,3', '-5'])('rejects %j', (t) => expect(parseKm(t)).toBeNull());
});

describe('assessResult bounds', () => {
  it('accepts a normal result', () => expect(assessResult(5000, 1200).status).toBe('ok'));
  it('warns below 30', () => expect(assessResult(5000, 40 * 60).status).toBe('lowReliability'));
  it('refuses below 20', () => expect(assessResult(5000, 45 * 60).status).toBe('tooSlow'));
  it('rejects above 85 as a typo', () =>
    expect(assessResult(5000, 10 * 60).status).toBe('tooFast'));
  it('rejects distances outside 1.5-42.195 km', () => {
    expect(assessResult(1499, 300).status).toBe('distanceOutOfRange');
    expect(assessResult(42196, 10000).status).toBe('distanceOutOfRange');
  });
  it('rejects a zero time', () => expect(assessResult(5000, 0).status).toBe('invalidTime'));
});

describe('formatKm', () => {
  it('uses a decimal comma and trims zeros', () => {
    expect(formatKm(12.5)).toBe('12,5');
    expect(formatKm(21.0975)).toBe('21,0975');
    expect(formatKm(10)).toBe('10');
  });
});

describe('parseClock', () => {
  it.each([
    ['5:00', 300],
    ['50', 3000],
    ['1:45:00', 6300],
  ])('%s -> %s', (t, s) => expect(parseClock(t)).toBe(s));
  it.each(['', 'x', '5:60', '5.5'])('rejects %j', (t) => expect(parseClock(t)).toBeNull());
});
