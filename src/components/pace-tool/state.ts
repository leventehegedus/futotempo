import {
  formatDuration,
  formatKm,
  parseClock,
  parseKm,
  solvePace,
  type PaceResult,
  type Solve,
} from '@/lib/pace';

export type Field = Solve;
export const FIELDS: readonly Field[] = ['pace', 'time', 'distance'];
/** Order of the "Mit számoljunk?" choices. */
export const SOLVE_ORDER: readonly Field[] = ['time', 'pace', 'distance'];

/**
 * Fields in display order: the two given ones, then the calculated one. Distance leads when
 * it is given; when distance is calculated, time leads.
 */
const FIELD_ORDER: Record<Field, Field[]> = {
  pace: ['distance', 'time', 'pace'],
  time: ['distance', 'pace', 'time'],
  distance: ['time', 'pace', 'distance'],
};
export function fieldOrder(solve: Field): Field[] {
  return FIELD_ORDER[solve];
}

export interface PaceToolState {
  solve: Field;
  values: Record<Field, string>;
  /** Most recently edited first. */
  order: Field[];
}

export const INITIAL_PACE_TOOL: PaceToolState = {
  solve: 'pace',
  values: { distance: '', time: '', pace: '' },
  order: ['distance', 'time', 'pace'],
};

/** The user typed into a given field. The calculated field is read-only and never edited. */
export function editField(state: PaceToolState, field: Field, text: string): PaceToolState {
  if (field === state.solve) return state;
  const order = [field, ...state.order.filter((f) => f !== field)];
  return { ...state, values: { ...state.values, [field]: text }, order };
}

/** Choose the calculated field explicitly. */
export function setSolve(state: PaceToolState, solve: Field): PaceToolState {
  return { ...state, solve, order: [...state.order.filter((f) => f !== solve), solve] };
}

const parsers: Record<Field, (t: string) => number | null> = {
  distance: parseKm,
  time: parseClock,
  pace: parseClock,
};

/** Fields whose non-empty text does not parse (the calculated field is never checked). */
export function invalidFields(state: PaceToolState): Field[] {
  return FIELDS.filter(
    (f) =>
      f !== state.solve && state.values[f].trim() !== '' && parsers[f](state.values[f]) === null,
  );
}

export function computePaceTool(state: PaceToolState): PaceResult | null {
  const v = (f: Field) => (f === state.solve ? null : parsers[f](state.values[f]));
  return solvePace(state.solve, {
    distanceKm: v('distance'),
    timeSec: v('time'),
    paceSec: v('pace'),
  });
}

/** Display text for the calculated field. */
export function formatCalculated(field: Field, r: PaceResult): string {
  if (field === 'distance') return r.distanceKm.toFixed(2).replace('.', ',');
  return formatDuration(field === 'time' ? r.timeSec : r.paceSec);
}

/** Restore the tool from a validated URL/storage state. */
export function paceStateFromGiven(
  solve: Field,
  given: { distanceKm?: number; timeSec?: number; paceSec?: number },
): PaceToolState {
  const values = {
    distance: given.distanceKm !== undefined ? formatKm(given.distanceKm) : '',
    time: given.timeSec !== undefined ? formatDuration(given.timeSec) : '',
    pace: given.paceSec !== undefined ? formatDuration(given.paceSec) : '',
  };
  return { solve, values, order: [...FIELDS.filter((f) => f !== solve), solve] };
}

/** The parsed given values (never the calculated one), for sharing and remembering. */
export function givenFromPaceState(state: PaceToolState) {
  const v = (f: Field) => (f === state.solve ? null : parsers[f](state.values[f]));
  const d = v('distance');
  const t = v('time');
  const p = v('pace');
  return {
    ...(d !== null ? { distanceKm: d } : {}),
    ...(t !== null ? { timeSec: t } : {}),
    ...(p !== null ? { paceSec: p } : {}),
  };
}
