/** Parse a user-typed number: decimal comma or point, optional minus sign. Null when invalid or empty. */
export function parseNumber(input: string): number | null {
  const text = input.trim().replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  return Number(text);
}
