import { describe, expect, it } from 'vitest';
import {
  INITIAL_PACE_TOOL,
  computePaceTool,
  editField,
  formatCalculated,
  givenFromPaceState,
  invalidFields,
  paceStateFromGiven,
  setSolve,
} from './state';

describe('pace tool state', () => {
  it('solves pace from distance and time by default', () => {
    let s = editField(INITIAL_PACE_TOOL, 'distance', '10');
    s = editField(s, 'time', '50:00');
    expect(s.solve).toBe('pace');
    expect(formatCalculated('pace', computePaceTool(s)!)).toBe('5:00');
  });

  it('typing into the calculated field switches to the least recently edited other field', () => {
    let s = editField(INITIAL_PACE_TOOL, 'distance', '10');
    s = editField(s, 'time', '45:00');
    s = editField(s, 'pace', '5:00');
    expect(s.solve).toBe('distance');
    expect(s.values.pace).toBe('5:00');
    expect(formatCalculated('distance', computePaceTool(s)!)).toBe('9,00');
    s = editField(s, 'distance', '12');
    expect(s.solve).toBe('time');
    expect(formatCalculated('time', computePaceTool(s)!)).toBe('1:00:00');
  });

  it('setSolve picks the calculated field explicitly', () => {
    let s = setSolve(INITIAL_PACE_TOOL, 'distance');
    s = editField(s, 'time', '50');
    s = editField(s, 'pace', '5:00');
    expect(formatCalculated('distance', computePaceTool(s)!)).toBe('10,00');
  });

  it('reports unparsable given fields only', () => {
    let s = editField(INITIAL_PACE_TOOL, 'distance', 'abc');
    s = editField(s, 'pace', '5:75');
    expect(invalidFields(s)).toEqual(['pace', 'distance']);
    expect(computePaceTool(s)).toBeNull();
  });
});

describe('pace tool sharing', () => {
  it('round-trips given values', () => {
    const s = paceStateFromGiven('time', { distanceKm: 21.0975, paceSec: 300 });
    expect(s.values).toEqual({ distance: '21,0975', time: '', pace: '5:00' });
    expect(givenFromPaceState(s)).toEqual({ distanceKm: 21.0975, paceSec: 300 });
    expect(formatCalculated('time', computePaceTool(s)!)).toBe('1:45:29');
  });
});
