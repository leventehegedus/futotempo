import { describe, expect, it } from 'vitest';
import { parseUrlState, toSearch, type UrlState } from './url';

describe('url state', () => {
  it('reads the zones example from the spec', () => {
    expect(parseUrlState('?d=5000&t=1200')).toEqual({
      tool: 'zones',
      race: { metres: 5000, seconds: 1200 },
      n: 1.06,
    });
  });

  it('returns null without parameters', () => expect(parseUrlState('')).toBeNull());

  it.each([
    '?d=5000',
    '?d=abc&t=1200',
    '?d=100&t=10',
    '?d=5000&t=600', // score above 85
    '?d=5000&t=1200&n=2',
    '?tool=tempo&calc=speed',
    '?tool=tempo&calc=time&km=-1',
    '?tool=tempo&calc=time&split=3',
  ])('marks %s invalid', (q) => expect(parseUrlState(q)).toBe('invalid'));

  it('round-trips both tools', () => {
    const states: UrlState[] = [
      { tool: 'zones', race: { metres: 21097.5, seconds: 6300 }, n: 1.08 },
      {
        tool: 'pace',
        solve: 'time',
        given: { distanceKm: 21.0975, paceSec: 300 },
        splitKm: 5,
        showPartial: false,
        n: 1.06,
      },
      {
        tool: 'pace',
        solve: 'distance',
        given: { timeSec: 3000 },
        splitKm: 1,
        showPartial: true,
        n: 1.12,
      },
    ];
    for (const s of states) expect(parseUrlState(`?${toSearch(s)}`)).toEqual(s);
  });

  it('opens the pace tool from ?tool=tempo alone', () => {
    expect(parseUrlState('?tool=tempo')).toEqual({
      tool: 'pace',
      solve: 'time',
      given: {},
      splitKm: 1,
      showPartial: true,
      n: 1.06,
    });
  });

  it('drops a value given for the calculated field', () => {
    const s = parseUrlState('?tool=tempo&calc=time&km=10&t=999&p=300');
    expect(s).toMatchObject({ given: { distanceKm: 10, paceSec: 300 } });
    expect(s).not.toHaveProperty('given.timeSec');
  });

  it('stores only inputs and settings', () => {
    expect(
      toSearch({
        tool: 'pace',
        solve: 'pace',
        given: { distanceKm: 10, timeSec: 3000 },
        splitKm: 1,
        showPartial: true,
        n: 1.06,
      }),
    ).toBe('tool=tempo&calc=pace&km=10&t=3000');
  });
});
