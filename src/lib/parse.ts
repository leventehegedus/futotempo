/** Parse a user-typed number: decimal comma or point, optional minus sign. Null when invalid or empty. */
export function parseNumber(input: string): number | null {
  const text = input.trim().replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  return Number(text);
}

export interface Range {
  min: number;
  max: number;
}

/** True when the value is a finite number inside the closed range. */
export function inRange(value: number | null, range: Range): value is number {
  return value !== null && Number.isFinite(value) && value >= range.min && value <= range.max;
}

/**
 * Error flag for an optional input: false while the field is empty, true when the typed text
 * did not parse or its value is outside the range.
 */
export function invalidInput(raw: string, value: number | null, range: Range): boolean {
  return raw.trim() !== '' && !inRange(value, range);
}
