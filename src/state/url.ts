import * as z from 'zod/mini';
import { DISTANCE_LIMITS, RIEGEL, assessResult, type Solve } from '@/lib/pace';

/**
 * Shareable state of the calculator. Only inputs and settings, never computed values or
 * personal data.
 *   ?calc=pace&km=5&t=1200[&p=...][&split=5][&partial=0][&n=1.08]   (km, seconds, s/km)
 * Older links still open: ?d=5000&t=1200 (race in metres and seconds) and ?tool=tempo&...
 */

export type SplitKm = 1 | 2 | 5;

export interface UrlState {
  solve: Solve;
  given: { distanceKm?: number; timeSec?: number; paceSec?: number };
  splitKm: SplitKm;
  showPartial: boolean;
  n: number;
}

const num = (...checks: Parameters<ReturnType<typeof z.coerce.number>['check']>) =>
  z.coerce.number().check(z.refine(Number.isFinite), ...checks);
const positive = num(z.positive());
const nSchema = z.optional(num(z.minimum(RIEGEL.min), z.maximum(RIEGEL.max)));

/** Old "edzéstempók" links: a race in metres and whole seconds. */
const legacyRaceSchema = z
  .object({
    d: num(z.minimum(DISTANCE_LIMITS.min), z.maximum(DISTANCE_LIMITS.max)),
    t: num(z.int(), z.positive()),
    n: nSchema,
  })
  .check(
    z.refine(({ d, t }) => {
      const s = assessResult(d, t).status;
      return s === 'ok' || s === 'lowReliability';
    }),
  );

const schema = z.object({
  tool: z.optional(z.literal('tempo')),
  calc: z.optional(z.enum(['time', 'pace', 'distance'])),
  km: z.optional(positive),
  t: z.optional(positive),
  p: z.optional(positive),
  split: z.optional(z.enum(['1', '2', '5'])),
  partial: z.optional(z.enum(['0', '1'])),
  n: nSchema,
});

export const DEFAULT_SOLVE: Solve = 'pace';

/** Parsed state, `null` when the URL carries none, or 'invalid' for a broken link. */
export function parseUrlState(search: string): UrlState | null | 'invalid' {
  const params = Object.fromEntries(new URLSearchParams(search));
  if (Object.keys(params).length === 0) return null;

  if ('d' in params) {
    const r = legacyRaceSchema.safeParse(params);
    if (!r.success) return 'invalid';
    return {
      solve: 'pace',
      given: { distanceKm: r.data.d / 1000, timeSec: r.data.t },
      splitKm: 1,
      showPartial: true,
      n: r.data.n ?? RIEGEL.default,
    };
  }

  const r = schema.safeParse(params);
  if (!r.success) return 'invalid';
  const { km, t, p, split, partial, n } = r.data;
  const calc = r.data.calc ?? DEFAULT_SOLVE;
  const given = {
    ...(km !== undefined && calc !== 'distance' ? { distanceKm: km } : {}),
    ...(t !== undefined && calc !== 'time' ? { timeSec: t } : {}),
    ...(p !== undefined && calc !== 'pace' ? { paceSec: p } : {}),
  };
  return {
    solve: calc,
    given,
    splitKm: Number(split ?? 1) as SplitKm,
    showPartial: partial !== '0',
    n: n ?? RIEGEL.default,
  };
}

/** Query string for a state (without "?"), omitting defaults; empty when nothing was entered. */
export function toSearch(state: UrlState): string {
  const { given } = state;
  if (Object.keys(given).length === 0) return '';
  const q = new URLSearchParams();
  q.set('calc', state.solve);
  if (given.distanceKm !== undefined) q.set('km', String(given.distanceKm));
  if (given.timeSec !== undefined) q.set('t', String(given.timeSec));
  if (given.paceSec !== undefined) q.set('p', String(given.paceSec));
  if (state.splitKm !== 1) q.set('split', String(state.splitKm));
  if (!state.showPartial) q.set('partial', '0');
  if (state.n !== RIEGEL.default) q.set('n', state.n.toFixed(2));
  return q.toString();
}
