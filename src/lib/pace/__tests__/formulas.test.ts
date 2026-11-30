import { describe, expect, it } from 'vitest';
import { PREDICTION_DISTANCES, SCORE_LIMITS } from '../config';
import { oxygenCost, predictTime, score, velocityAt } from '../formulas';
import { computeZones, predictRaces } from '../zones';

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
  it('get steadily faster from easy to repetition, for every score 20.0-85.0', () => {
    for (const s of scores) {
      const [easy, marathon, threshold, interval, repetition] = computeZones(s);
      const order = [
        easy!.paceSlow,
        easy!.paceFast,
        marathon!.paceFast,
        threshold!.paceFast,
        interval!.paceFast,
        repetition!.paceFast,
      ];
      for (let i = 1; i < order.length; i++) expect(order[i]!).toBeLessThan(order[i - 1]!);
    }
  });

  it('a higher score never gives a slower pace or prediction', () => {
    for (let i = 1; i < scores.length; i++) {
      const prev = computeZones(scores[i - 1]!);
      const next = computeZones(scores[i]!);
      next.forEach((z, j) => {
        expect(z.paceFast).toBeLessThan(prev[j]!.paceFast);
        expect(z.paceSlow).toBeLessThan(prev[j]!.paceSlow);
      });
      const pp = predictRaces(scores[i - 1]!);
      predictRaces(scores[i]!).forEach((p, j) => expect(p.seconds).toBeLessThan(pp[j]!.seconds));
    }
  });

  it('every zone has three example distances; easy gives a time range', () => {
    const zones = computeZones(49.8);
    zones.forEach((z) => expect(z.splits).toHaveLength(3));
    const easy = zones[0]!.splits[0]!;
    expect(easy.seconds).toBeCloseTo((zones[0]!.paceFast * easy.metres) / 1000, 12);
    expect(easy.secondsSlow).toBeCloseTo((zones[0]!.paceSlow * easy.metres) / 1000, 12);
  });

  it('splits derive from the unrounded pace', () => {
    const interval = computeZones(49.8)[3]!;
    const k = interval.splits.find((x) => x.metres === 1000)!;
    expect(k.seconds).toBe(interval.paceFast);
    expect(interval.splits.find((x) => x.metres === 400)!.seconds).toBeCloseTo(
      interval.paceFast * 0.4,
      12,
    );
  });
});
