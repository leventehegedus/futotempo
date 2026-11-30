import * as z from 'zod/mini';
import { DISTANCE_LIMITS, RIEGEL, assessResult, type Solve } from '@/lib/pace';

/**
 * Shareable state. Only inputs and settings, never computed values or personal data.
 * Zones tool: ?d=5000&t=1200[&n=1.06]   (metres, seconds)
 * Pace tool:  ?tool=tempo&calc=time&km=21.0975&p=300[&t=...]&split=5&partial=1[&n=1.06]
 */

export type SplitKm = 1 | 2 | 5;

export interface ZonesUrlState {
  tool: 'zones';
  race: { metres: number; seconds: number } | null;
  n: number;
}

export interface PaceUrlState {
  tool: 'pace';
  solve: Solve;
  given: { distanceKm?: number; timeSec?: number; paceSec?: number };
  splitKm: SplitKm;
  showPartial: boolean;
  n: number;
}

export type UrlState = ZonesUrlState | PaceUrlState;

const num = (...checks: Parameters<ReturnType<typeof z.coerce.number>['check']>) =>
  z.coerce.number().check(z.refine(Number.isFinite), ...checks);
const positive = num(z.positive());
const nSchema = z.optional(num(z.minimum(RIEGEL.min), z.maximum(RIEGEL.max)));

const zonesSchema = z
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

const paceSchema = z.object({
  tool: z.literal('tempo'),
  calc: z.optional(z.enum(['time', 'pace', 'distance'])),
  km: z.optional(positive),
  t: z.optional(positive),
  p: z.optional(positive),
  split: z.optional(z.enum(['1', '2', '5'])),
  partial: z.optional(z.enum(['0', '1'])),
  n: nSchema,
});

/** Parsed state, `null` when the URL carries none, or 'invalid' for a broken link. */
export function parseUrlState(search: string): UrlState | null | 'invalid' {
  const params = Object.fromEntries(new URLSearchParams(search));
  if (Object.keys(params).length === 0) return null;

  if (params.tool === 'tempo') {
    const r = paceSchema.safeParse(params);
    if (!r.success) return 'invalid';
    const { km, t, p, split, partial, n } = r.data;
    const calc = r.data.calc ?? 'time';
    const given = {
      ...(km !== undefined && calc !== 'distance' ? { distanceKm: km } : {}),
      ...(t !== undefined && calc !== 'time' ? { timeSec: t } : {}),
      ...(p !== undefined && calc !== 'pace' ? { paceSec: p } : {}),
    };
    return {
      tool: 'pace',
      solve: calc,
      given,
      splitKm: Number(split ?? 1) as SplitKm,
      showPartial: partial !== '0',
      n: n ?? RIEGEL.default,
    };
  }

  const r = zonesSchema.safeParse(params);
  if (!r.success) return 'invalid';
  return {
    tool: 'zones',
    race: { metres: r.data.d, seconds: r.data.t },
    n: r.data.n ?? RIEGEL.default,
  };
}

/** Query string for a state (without "?"), omitting defaults. */
export function toSearch(state: UrlState): string {
  const q = new URLSearchParams();
  if (state.tool === 'zones') {
    if (!state.race) return '';
    q.set('d', String(state.race.metres));
    q.set('t', String(Math.round(state.race.seconds)));
  } else {
    const { given } = state;
    q.set('tool', 'tempo');
    q.set('calc', state.solve);
    if (given.distanceKm !== undefined) q.set('km', String(given.distanceKm));
    if (given.timeSec !== undefined) q.set('t', String(given.timeSec));
    if (given.paceSec !== undefined) q.set('p', String(given.paceSec));
    if (state.splitKm !== 1) q.set('split', String(state.splitKm));
    if (!state.showPartial) q.set('partial', '0');
  }
  if (state.n !== RIEGEL.default) q.set('n', state.n.toFixed(2));
  return q.toString();
}
