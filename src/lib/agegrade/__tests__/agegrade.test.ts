import { describe, expect, it } from 'vitest';
import { AGE_GRADE_DATA, AGE_GRADE_KM } from '../data';
import { AGE_GRADE_TABLE_KM, ageGrade, sameScoreTimes } from '..';

describe('age standards data', () => {
  it('has 96 ages (5 to 100) at each of the table distances, for both sexes', () => {
    for (const sex of ['male', 'female'] as const) {
      const d = AGE_GRADE_DATA[sex];
      expect(d.open).toHaveLength(AGE_GRADE_KM.length);
      expect(d.age).toHaveLength(96);
      for (const row of d.age) expect(row).toHaveLength(AGE_GRADE_KM.length);
    }
  });

  // Values read from the published workbooks (2025 Files, AgeStdSec / OC sec).
  it('holds the published open standards: male 10 km 1584 s, female marathon 7796 s', () => {
    expect(AGE_GRADE_DATA.male.open[AGE_GRADE_KM.indexOf(10)]).toBe(1584);
    expect(AGE_GRADE_DATA.female.open[AGE_GRADE_KM.indexOf(42.195)]).toBe(7796);
  });

  // The open class is the plateau of the best years (about 22 to 29): standard ~ open standard.
  it('age 25 is within 0.5 % of the open standard at every distance, for both sexes', () => {
    for (const sex of ['male', 'female'] as const) {
      const d = AGE_GRADE_DATA[sex];
      d.age[25 - 5]!.forEach((std, i) =>
        expect(Math.abs(std / d.open[i]! - 1)).toBeLessThan(0.005),
      );
    }
  });

  it('standards get slower away from the prime years', () => {
    const row = (age: number) => AGE_GRADE_DATA.male.age[age - 5]![AGE_GRADE_KM.indexOf(10)]!;
    expect(row(40)).toBe(1644); // published male 40, 10 km
    expect(row(60)).toBeGreaterThan(row(40));
    expect(row(80)).toBeGreaterThan(row(60));
    expect(row(10)).toBeGreaterThan(row(20));
  });
});

describe('ageGrade', () => {
  it('a time equal to the age standard scores 100 %, and the factor is open / standard', () => {
    const g = ageGrade('male', 40, 10, 1644);
    expect(g.percent).toBeCloseTo(100, 9);
    expect(g.ageStandardSec).toBeCloseTo(1644, 9);
    expect(g.openStandardSec).toBeCloseTo(1584, 9);
    expect(g.factor).toBeCloseTo(1584 / 1644, 12);
    // At 100 % the equivalent time is the open standard.
    expect(g.equivalentSec).toBeCloseTo(1584, 9);
  });

  it('score = standard / time, equivalent time = time x factor', () => {
    const g = ageGrade('male', 40, 10, 2700);
    expect(g.percent).toBeCloseTo((1644 / 2700) * 100, 9);
    expect(g.equivalentSec).toBeCloseTo(2700 * (1584 / 1644), 9);
    expect(g.openStandardSec / g.equivalentSec).toBeCloseTo(g.percent / 100, 12);
  });

  it('in the open class the factor is about 1, so the time itself is graded', () => {
    const g = ageGrade('female', 25, 21.0975, 6000);
    expect(g.factor).toBeCloseTo(1, 2);
    expect(g.equivalentSec).toBeCloseTo(6000, -2);
    expect(g.percent).toBeCloseTo((3772 / 6000) * 100, 0);
  });

  it('is better for the same time at an older age, and for women at the same age', () => {
    expect(ageGrade('male', 60, 10, 3000).percent).toBeGreaterThan(
      ageGrade('male', 40, 10, 3000).percent,
    );
    expect(ageGrade('female', 40, 10, 3000).percent).toBeGreaterThan(
      ageGrade('male', 40, 10, 3000).percent,
    );
  });

  it('between table distances, interpolates between its neighbours', () => {
    // 6.2 km lies between the 6 km and 6.437376 km table distances.
    const a = ageGrade('male', 45, 6, 1800);
    const b = ageGrade('male', 45, 6.437376, 1800);
    const g = ageGrade('male', 45, 6.2, 1800);
    expect(g.factor).toBeGreaterThan(Math.min(a.factor, b.factor) - 1e-12);
    expect(g.factor).toBeLessThan(Math.max(a.factor, b.factor) + 1e-12);
    expect(g.openStandardSec).toBeGreaterThan(930);
    expect(g.openStandardSec).toBeLessThan(1000);
    // Reproduces the published standards at both ends.
    expect(a.openStandardSec).toBeCloseTo(930, 9);
    expect(b.openStandardSec).toBeCloseTo(1000, 6);
  });

  it('interpolates the factor linearly in the log distance (the authors rule)', () => {
    // 7.25 km between the 6.437376 km and 8 km table distances.
    const lo = ageGrade('female', 50, 6.437376, 1);
    const hi = ageGrade('female', 50, 8, 1);
    const u = (Math.log(7.25) - Math.log(6.437376)) / (Math.log(8) - Math.log(6.437376));
    expect(ageGrade('female', 50, 7.25, 1).factor).toBeCloseTo(
      lo.factor * (1 - u) + hi.factor * u,
      12,
    );
  });

  it('covers the ends: 5 km and the marathon score 100 % at the published standard', () => {
    const km = AGE_GRADE_KM;
    const m = AGE_GRADE_DATA.male.age[40 - 5]!;
    expect(ageGrade('male', 40, 5, m[0]!).percent).toBeCloseTo(100, 9);
    expect(ageGrade('male', 40, 42.195, m[km.length - 1]!).percent).toBeCloseTo(100, 9);
    const f = AGE_GRADE_DATA.female.age[100 - 5]!;
    expect(ageGrade('female', 100, 42.195, f[km.length - 1]!).percent).toBeCloseTo(100, 9);
  });

  it('grades 42.2 km as the marathon', () => {
    expect(ageGrade('male', 40, 42.2, 12000).percent).toBeCloseTo(
      ageGrade('male', 40, 42.195, 12000).percent,
      9,
    );
  });
});

describe('sameScoreTimes', () => {
  it('at 100 % the times are the age standards, and each time grades back to the same score', () => {
    const rows = sameScoreTimes('male', 40, 100, AGE_GRADE_TABLE_KM);
    expect(rows.find((r) => r.km === 10)?.timeSec).toBeCloseTo(1644, 9);
    for (const percent of [55.5, 100, 120]) {
      for (const r of sameScoreTimes('female', 62, percent, AGE_GRADE_TABLE_KM)) {
        expect(ageGrade('female', 62, r.km, r.timeSec).percent).toBeCloseTo(percent, 9);
        expect(r.paceSec).toBeCloseTo(r.timeSec / r.km, 9);
      }
    }
  });

  it('a lower score takes longer, and longer distances take longer', () => {
    const slow = sameScoreTimes('male', 50, 60, [10]);
    const fast = sameScoreTimes('male', 50, 80, [10]);
    expect(slow[0]!.timeSec).toBeGreaterThan(fast[0]!.timeSec);
    const rows = sameScoreTimes('male', 50, 70, AGE_GRADE_TABLE_KM);
    rows.slice(1).forEach((r, i) => expect(r.timeSec).toBeGreaterThan(rows[i]!.timeSec));
  });

  it('lists 5, 10, 15, 20, half marathon, 25, 30 km and the marathon', () => {
    expect([...AGE_GRADE_TABLE_KM]).toEqual([5, 10, 15, 20, 21.0975, 25, 30, 42.195]);
  });
});
