import {
  formatDuration,
  parseClock,
  parseKm,
  solvePace,
  type PaceResult,
  type Solve,
} from '@/lib/pace';

export type Field = Solve;
export const FIELDS: readonly Field[] = ['distance', 'time', 'pace'];

export interface PaceToolState {
  solve: Field;
  values: Record<Field, string>;
  /** Most recently edited first. */
  order: Field[];
}

export const INITIAL_PACE_TOOL: PaceToolState = {
  solve: 'time',
  values: { distance: '', time: '', pace: '' },
  order: ['distance', 'pace', 'time'],
};

/**
 * The user typed into `field`. If it was the calculated field, the least recently edited
 * of the other two becomes the calculated one. The typed text is never replaced.
 */
export function editField(state: PaceToolState, field: Field, text: string): PaceToolState {
  const order = [field, ...state.order.filter((f) => f !== field)];
  const solve =
    field === state.solve ? (order.findLast((f) => f !== field) ?? state.solve) : state.solve;
  return { solve, values: { ...state.values, [field]: text }, order };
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
