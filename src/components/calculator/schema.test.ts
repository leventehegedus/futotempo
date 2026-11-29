import { describe, expect, it } from 'vitest';
import { EMPTY_FORM, parseRaceForm, raceToForm } from './schema';

const form = (o: Partial<typeof EMPTY_FORM>) => ({ ...EMPTY_FORM, ...o });

describe('parseRaceForm', () => {
  it('parses a preset and time', () => {
    expect(parseRaceForm(form({ minutes: '20', seconds: '00' }))).toEqual({
      ok: true,
      race: { metres: 5000, seconds: 1200 },
    });
  });

  it('parses a custom distance with decimal comma', () => {
    const r = parseRaceForm(form({ presetId: 'custom', customKm: '12,5', hours: '1' }));
    expect(r).toEqual({ ok: true, race: { metres: 12500, seconds: 3600 } });
  });

  it('reports distance and time errors together', () => {
    const r = parseRaceForm(form({ presetId: 'custom', customKm: '1,2', minutes: '61' }));
    expect(r).toEqual({ ok: false, errors: ['distanceOutOfRange', 'invalidTime'] });
  });

  it('rejects an empty time and garbage distance', () => {
    expect(parseRaceForm(form({ presetId: 'custom', customKm: 'x' }))).toEqual({
      ok: false,
      errors: ['customDistance', 'invalidTime'],
    });
  });

  it('applies the score limits', () => {
    expect(parseRaceForm(form({ minutes: '45' }))).toEqual({ ok: false, errors: ['tooSlow'] });
    expect(parseRaceForm(form({ minutes: '10' }))).toEqual({ ok: false, errors: ['tooFast'] });
  });
});

describe('raceToForm', () => {
  it('round-trips presets and custom distances', () => {
    for (const race of [
      { metres: 5000, seconds: 1200 },
      { metres: 21097.5, seconds: 6300 },
      { metres: 12500, seconds: 3725 },
    ]) {
      expect(parseRaceForm(raceToForm(race))).toEqual({ ok: true, race });
    }
  });
});
