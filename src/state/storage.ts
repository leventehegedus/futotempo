import type { UrlState } from './url';
import { parseUrlState, toSearch } from './url';

/** Remembered inputs per tool. Stored in the same validated form as the URL; never leaves the device. */
const KEY = { zones: 'tempozona:zones', pace: 'tempozona:pace' } as const;

export function loadStored(tool: UrlState['tool']): UrlState | null {
  try {
    const raw = localStorage.getItem(KEY[tool]);
    if (raw === null) return null;
    const parsed = parseUrlState(raw);
    return parsed !== 'invalid' && parsed?.tool === tool ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStored(state: UrlState): void {
  try {
    const search = toSearch(state);
    if (search) localStorage.setItem(KEY[state.tool], search);
    else localStorage.removeItem(KEY[state.tool]);
  } catch {
    // Storage unavailable (private mode, quota): remembering is optional.
  }
}

export function clearStored(tool: UrlState['tool']): void {
  try {
    localStorage.removeItem(KEY[tool]);
  } catch {
    // ignore
  }
}
