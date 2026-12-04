import { describe, expect, it } from 'vitest';
import { formatDuration, parseDuration } from '../format';
import {
  finishTimes,
  paceTable,
  paceTableWithOwn,
  PACE_TABLE_PACES_SEC,
  raceFromPaceResult,
  solvePace,
  splitTable,
} from '../paceTool';
import { riegel, riegelPredictions, riegelReliable } from '../riegel';
import { PACE_TOOL_CASES, RIEGEL_CASE, SPLIT_CASE } from './fixtures/paceTool';

const sec = (t: string) => parseDuration(t)!;

describe.each(PACE_TOOL_CASES)('pace tool: $label', (c) => {
  it('matches the reference', () => {
    const r = solvePace(c.solve, {
      distanceKm: 'distanceKm' in c ? c.distanceKm : null,
      timeSec: 'time' in c ? sec(c.time) : null,
      paceSec: 'pace' in c ? sec(c.pace) : null,
    })!;
    const e = c.expect as Record<string, string>;
    if (e.time) expect(formatDuration(r.timeSec)).toBe(e.time);
    if (e.pace) expect(formatDuration(r.paceSec)).toBe(e.pace);
    if (e.speedKmh) expect(r.speedKmh.toFixed(1)).toBe(e.speedKmh);
    if (e.perMile) expect(formatDuration(r.pacePerMileSec)).toBe(e.perMile);
    if (e.halfway) expect(formatDuration(r.halfwaySec)).toBe(e.halfway);
    if (e.distanceKm) expect(r.distanceKm.toFixed(2)).toBe(e.distanceKm);
  });
});

describe('solvePace', () => {
  it('returns null without two positive givens', () => {
    expect(solvePace('time', { distanceKm: 5, timeSec: null, paceSec: null })).toBeNull();
    expect(solvePace('pace', { distanceKm: 0, timeSec: 100, paceSec: null })).toBeNull();
  });
  it('ignores the value of the field being solved', () => {
    const r = solvePace('time', { distanceKm: 5, timeSec: 1, paceSec: 300 })!;
    expect(r.timeSec).toBe(1500);
  });
});

describe('splitTable', () => {
  it('matches the reference with the partial segment', () => {
    const { rows, totalSec } = splitTable(
      SPLIT_CASE.distanceKm,
      sec(SPLIT_CASE.pace),
      SPLIT_CASE.splitKm,
      true,
    );
    expect(rows.map((r) => formatDuration(r.splitSec))).toEqual(SPLIT_CASE.splits);
    expect(formatDuration(totalSec)).toBe(SPLIT_CASE.total);
    expect(rows.at(-1)!.partial).toBe(true);
    expect(rows.at(-1)!.lengthKm).toBeCloseTo(1.0975, 9);
  });

  it('hides the partial segment but keeps the total', () => {
    const { rows, totalSec } = splitTable(21.0975, 300, 5, false);
    expect(rows).toHaveLength(4);
    expect(formatDuration(totalSec)).toBe('1:45:29');
  });

  it('rows always add up to the cumulative time', () => {
    for (const [d, p, k] of [
      [42.195, 297.3, 1],
      [10, 271.7, 2],
      [21.0975, 333.33, 5],
      [7.3, 359.9, 1],
    ] as const) {
      const { rows, totalSec } = splitTable(d, p, k, true);
      let sum = 0;
      for (const r of rows) {
        sum += r.splitSec;
        expect(sum).toBe(r.cumulativeSec);
      }
      expect(sum).toBe(totalSec);
    }
  });

  it('has no partial row when the distance is a whole number of splits', () => {
    const { rows } = splitTable(10, 300, 2, true);
    expect(rows).toHaveLength(5);
    expect(rows.every((r) => !r.partial)).toBe(true);
  });
});

describe('finishTimes', () => {
  it('is pace times distance', () => {
    const half = finishTimes(300).find((f) => f.id === 'half')!;
    expect(formatDuration(half.seconds)).toBe('1:45:29');
  });
});

describe('paceTable', () => {
  it('is pace times distance, one row per preset pace', () => {
    const rows = paceTable();
    expect(rows).toHaveLength(PACE_TABLE_PACES_SEC.length);
    const row = rows.find((r) => r.paceSec === 300)!;
    const marathon = row.times.find((t) => t.km === 42.195)!;
    expect(formatDuration(marathon.seconds)).toBe('3:30:59');
  });
  it('adds the own pace as one marked row in pace order', () => {
    const rows = paceTableWithOwn(305.5);
    expect(rows).toHaveLength(PACE_TABLE_PACES_SEC.length + 1);
    const i = rows.findIndex((r) => r.own);
    expect(rows[i]?.paceSec).toBe(305.5);
    expect(rows[i - 1]?.paceSec).toBe(300);
    expect(rows[i + 1]?.paceSec).toBe(310);
    expect(rows[i]?.times.find((t) => t.km === 10)?.seconds).toBeCloseTo(3055);
  });
  it('replaces a preset that would show the same second', () => {
    const rows = paceTableWithOwn(300.2);
    expect(rows).toHaveLength(PACE_TABLE_PACES_SEC.length);
    expect(rows.filter((r) => Math.round(r.paceSec) === 300)).toEqual([
      expect.objectContaining({ paceSec: 300.2, own: true }),
    ]);
  });
});

describe('riegel', () => {
  it('matches the reference', () => {
    const rows = riegelPredictions(RIEGEL_CASE.metres, sec(RIEGEL_CASE.time), RIEGEL_CASE.n);
    for (const [id, t] of Object.entries(RIEGEL_CASE.expect)) {
      expect(formatDuration(rows.find((r) => r.id === id)!.seconds)).toBe(t);
    }
  });
  it('returns the known time at the known distance', () => {
    expect(riegel(5000, 1200, 5000, 1.1)).toBe(1200);
  });
  it('a higher exponent is more cautious for longer distances', () => {
    expect(riegel(5000, 1200, 42195, 1.1)).toBeGreaterThan(riegel(5000, 1200, 42195, 1.06));
  });
  it('flags times under 4 min or over 4 h', () => {
    expect(riegelReliable(239)).toBe(false);
    expect(riegelReliable(240)).toBe(true);
    expect(riegelReliable(4 * 3600 + 1)).toBe(false);
  });
});

describe('raceFromPaceResult', () => {
  const at = (km: number) => solvePace('pace', { distanceKm: km, timeSec: 3000, paceSec: null });
  it('is null without a result', () => expect(raceFromPaceResult(null)).toBeNull());
  it('accepts the race limits inclusive', () => {
    expect(raceFromPaceResult(at(1.5))).toEqual({ metres: 1500, seconds: 3000 });
    expect(raceFromPaceResult(at(42.195))?.metres).toBeCloseTo(42195);
  });
  it('rejects distances outside the limits', () => {
    expect(raceFromPaceResult(at(1.4))).toBeNull();
    expect(raceFromPaceResult(at(50))).toBeNull();
  });
});
