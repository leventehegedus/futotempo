import { describe, expect, it } from 'vitest';
import { parseUrlState, toSearch, type UrlState } from './url';

describe('url state', () => {
  it('opens an old race link as distance and time, calculating the pace', () => {
    expect(parseUrlState('?d=5000&t=1200')).toEqual({
      solve: 'pace',
      given: { distanceKm: 5, timeSec: 1200 },
      splitKm: 1,
      showPartial: true,
      n: 1.06,
    });
  });

  it('returns null without parameters', () => expect(parseUrlState('')).toBeNull());

  it.each([
    '?d=5000',
    '?d=abc&t=1200',
    '?d=100&t=10',
    '?d=5000&t=600', // implausibly fast
    '?d=5000&t=1200&n=2',
    '?calc=speed',
    '?calc=time&km=-1',
    '?calc=time&split=3',
    '?tool=other',
  ])('marks %s invalid', (q) => expect(parseUrlState(q)).toBe('invalid'));

  it('round-trips', () => {
    const states: UrlState[] = [
      {
        solve: 'pace',
        given: { distanceKm: 21.0975, timeSec: 6300 },
        splitKm: 1,
        showPartial: true,
        n: 1.08,
      },
      {
        solve: 'time',
        given: { distanceKm: 21.0975, paceSec: 300 },
        splitKm: 5,
        showPartial: false,
        n: 1.06,
      },
      { solve: 'distance', given: { timeSec: 3000 }, splitKm: 1, showPartial: true, n: 1.12 },
    ];
    for (const s of states) expect(parseUrlState(`?${toSearch(s)}`)).toEqual(s);
  });

  it('still opens old pace-tool links, ?tool=tempo alone included', () => {
    expect(parseUrlState('?tool=tempo')).toEqual({
      solve: 'pace',
      given: {},
      splitKm: 1,
      showPartial: true,
      n: 1.06,
    });
    expect(parseUrlState('?tool=tempo&calc=time&km=10&p=300')).toMatchObject({
      solve: 'time',
      given: { distanceKm: 10, paceSec: 300 },
    });
  });

  it('drops a value given for the calculated field', () => {
    const s = parseUrlState('?calc=time&km=10&t=999&p=300');
    expect(s).toMatchObject({ given: { distanceKm: 10, paceSec: 300 } });
    expect(s).not.toHaveProperty('given.timeSec');
  });

  it('stores only inputs and settings, nothing when empty', () => {
    const base = { splitKm: 1, showPartial: true, n: 1.06 } as const;
    expect(toSearch({ ...base, solve: 'pace', given: { distanceKm: 10, timeSec: 3000 } })).toBe(
      'calc=pace&km=10&t=3000',
    );
    expect(toSearch({ ...base, solve: 'pace', given: {} })).toBe('');
  });
});
