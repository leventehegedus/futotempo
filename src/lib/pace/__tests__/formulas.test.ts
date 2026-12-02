import { describe, expect, it } from 'vitest';
import { isScored } from '../assess';
import { PREDICTION_DISTANCES, SCORE_LIMITS } from '../config';
import { oxygenCost, predictTime, score, velocityAt } from '../formulas';
import { riegel } from '../riegel';
import { computeZones, predictRaces, scoreZones } from '../zones';

const scores: number[] = [];
for (let i = SCORE_LIMITS.min * 10; i <= SCORE_LIMITS.max * 10; i++) scores.push(i / 10);

describe('formulas', () => {
  it('velocityAt inverts oxygenCost', () => {
    for (const vo2 of [10, 30, 50, 85]) {
      expect(oxygenCost(velocityAt(vo2))).toBeCloseTo(vo2, 9);
    }
  });

  it('round trip: score(d, predictTime(S, d)) = S for every prediction distance', () => {
    for (const s of scores) {
      for (const { metres } of PREDICTION_DISTANCES) {
        expect(score(metres, predictTime(s, metres))).toBeCloseTo(s, 6);
      }
    }
  });
});

describe('zones', () => {
  it('get steadily faster from easy to repetition (range midpoints), for every score 20.0-85.0', () => {
    for (const s of scores) {
      const mids = scoreZones(s).map((z) => (z.paceFast + z.paceSlow) / 2);
      for (let i = 1; i < mids.length; i++) expect(mids[i]!).toBeLessThan(mids[i - 1]!);
    }
  });

  it('a higher score never gives a slower pace or prediction', () => {
    for (let i = 1; i < scores.length; i++) {
      const prev = scoreZones(scores[i - 1]!);
      const next = scoreZones(scores[i]!);
      next.forEach((z, j) => {
        expect(z.paceFast).toBeLessThan(prev[j]!.paceFast);
        expect(z.paceSlow).toBeLessThan(prev[j]!.paceSlow);
      });
      const pp = predictRaces(scores[i - 1]!);
      predictRaces(scores[i]!).forEach((p, j) => expect(p.seconds).toBeLessThan(pp[j]!.seconds));
    }
  });

  it('every zone has three example distances; easy gives a time range', () => {
    const zones = scoreZones(49.8);
    zones.forEach((z) => expect(z.splits).toHaveLength(3));
    const easy = zones[0]!.splits[0]!;
    expect(easy.seconds).toBeCloseTo((zones[0]!.paceFast * easy.metres) / 1000, 12);
    expect(easy.secondsSlow).toBeCloseTo((zones[0]!.paceSlow * easy.metres) / 1000, 12);
  });

  it('marathon and repetition span the score-based and the Riegel race pace', () => {
    const race = { metres: 5000, seconds: 1200 };
    const s = 49.8;
    const zones = computeZones(s, race, 1.06);
    const base = scoreZones(s);
    for (const [i, d] of [
      [1, 42195],
      [4, 1500],
    ] as const) {
      const r = (riegel(5000, 1200, d, 1.06) * 1000) / d;
      const lo = Math.min(base[i]!.paceFast, r);
      const hi = Math.max(base[i]!.paceFast, r);
      // Narrower than 5 s/km (true here for marathon, not for repetition): widened
      // symmetrically, so the midpoint stays the same and the width becomes exactly 5.
      if (hi - lo < 5) {
        const mid = (lo + hi) / 2;
        expect(zones[i]!.paceFast).toBeCloseTo(mid - 2.5, 9);
        expect(zones[i]!.paceSlow).toBeCloseTo(mid + 2.5, 9);
      } else {
        expect(zones[i]!.paceFast).toBe(lo);
        expect(zones[i]!.paceSlow).toBe(hi);
      }
    }
    [0, 2, 3].forEach((i) => expect(zones[i]).toEqual(base[i]));
  });

  it('splits derive from the unrounded pace', () => {
    const interval = scoreZones(49.8)[3]!;
    const k = interval.splits.find((x) => x.metres === 1000)!;
    expect(k.seconds).toBe(interval.paceFast);
    expect(interval.splits.find((x) => x.metres === 400)!.seconds).toBeCloseTo(
      interval.paceFast * 0.4,
      12,
    );
  });
});

describe('isScored', () => {
  it('accepts ok and low reliability only', () => {
    expect(isScored({ status: 'ok', score: 50 })).toBe(true);
    expect(isScored({ status: 'lowReliability', score: 25 })).toBe(true);
    expect(isScored({ status: 'tooFast', score: 90 })).toBe(false);
    expect(isScored(null)).toBe(false);
  });
});
