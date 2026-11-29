import { describe, expect, it } from 'vitest';
import { parseDuration } from '../format';
import { score } from '../formulas';
import { computeZones, predictRaces, type ZoneId } from '../zones';
import { REFERENCE_CASES } from './fixtures/reference';

function sec(text: string): number {
  const v = parseDuration(text);
  if (v === null) throw new Error(`bad fixture time ${text}`);
  return v;
}

function within1s(actual: number, expected: string) {
  expect(Math.abs(actual - sec(expected))).toBeLessThanOrEqual(1);
}

describe.each(REFERENCE_CASES)('reference: $label', (c) => {
  const s = score(c.metres, sec(c.time) / 60);
  const zones = Object.fromEntries(computeZones(s).map((z) => [z.id, z])) as Record<
    ZoneId,
    ReturnType<typeof computeZones>[number]
  >;

  it('score matches at 1 decimal', () => {
    expect(s.toFixed(1)).toBe(c.score);
  });

  it('zone paces within 1 s', () => {
    within1s(zones.easy.paceFast, c.easy[0]);
    within1s(zones.easy.paceSlow, c.easy[1]);
    within1s(zones.marathon.paceFast, c.marathon);
    within1s(zones.threshold.paceFast, c.threshold);
    within1s(zones.interval.paceFast, c.interval);
    within1s(zones.repetition.paceFast, c.repetition);
  });

  it('race predictions within 1 s', () => {
    for (const p of predictRaces(s)) {
      within1s(p.seconds, c.predictions[p.id as keyof typeof c.predictions]);
    }
  });
});
