// One-off: prints the review table for the formula checkpoint. Run: pnpm vitest run scripts/checkpoint.test.ts --dir .
import { it } from 'vitest';
import {
  formatDuration as f,
  parseDuration,
  score,
  computeZones,
  predictRaces,
} from '../src/lib/pace';
import { REFERENCE_CASES } from '../src/lib/pace/__tests__/fixtures/reference';

const extra = [
  ['5 km 45:00 (refused <20?)', 5000, '45:00'],
  ['5 km 35:00', 5000, '35:00'],
  ['10 km 1:10:00', 10000, '1:10:00'],
  ['Marathon 5:30:00', 42195, '5:30:00'],
  ['Marathon 6:00:00', 42195, '6:00:00'],
  ['1500 m 4:00', 1500, '4:00'],
  ['10 km 30:00', 10000, '30:00'],
  ['Marathon 2:10:00', 42195, '2:10:00'],
  ['5 km 13:00', 5000, '13:00'],
] as const;

it('table', () => {
  const rows = [...REFERENCE_CASES.map((c) => [c.label, c.metres, c.time] as const), ...extra];
  const out: string[] = [];
  out.push(
    '| Input | Score | Easy | Marathon | Threshold | Interval | Repetition | M | HM | 10k | 5k | 1500 |',
  );
  out.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
  let maxDev = 0;
  for (const [label, d, t] of rows) {
    const s = score(d, parseDuration(t)! / 60);
    const [e, m, th, i, r] = computeZones(s);
    const p = Object.fromEntries(predictRaces(s).map((x) => [x.id, x.seconds]));
    out.push(
      `| ${label} | ${s.toFixed(1)} | ${f(e!.paceFast)}–${f(e!.paceSlow)} | ${f(m!.paceFast)} | ${f(th!.paceFast)} | ${f(i!.paceFast)} | ${f(r!.paceFast)} | ${f(p.marathon!)} | ${f(p.half!)} | ${f(p['10k']!)} | ${f(p['5k']!)} | ${f(p['1500']!)} |`,
    );
  }
  for (const c of REFERENCE_CASES) {
    const s = score(c.metres, parseDuration(c.time)! / 60);
    const z = computeZones(s);
    const got = [
      z[0]!.paceFast,
      z[0]!.paceSlow,
      ...z.slice(1).map((x) => x.paceFast),
      ...predictRaces(s).map((x) => x.seconds),
    ];
    const ex = [
      ...c.easy,
      c.marathon,
      c.threshold,
      c.interval,
      c.repetition,
      c.predictions['1500'],
      c.predictions['3k'],
      c.predictions['5k'],
      c.predictions['10k'],
      c.predictions['15k'],
      c.predictions.half,
      c.predictions.marathon,
    ].map((x) => parseDuration(x)!);
    got.forEach((g, k) => (maxDev = Math.max(maxDev, Math.abs(Math.round(g) - ex[k]!))));
  }
  out.push(`\nmax |rounded - fixture| = ${maxDev} s`);
  console.log(out.join('\n'));
});
