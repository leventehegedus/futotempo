import type { UrlState } from './url';
import { parseUrlState, toSearch } from './url';

/** Remembered calculator inputs, in the same validated form as the URL; never leaves the device. */
const KEY = 'tempozona:calc';
/** Keys of the two former tools, read once as a fallback so nothing remembered is lost. */
const LEGACY_KEYS = ['tempozona:pace', 'tempozona:zones'];

export function loadStored(): UrlState | null {
  try {
    for (const key of [KEY, ...LEGACY_KEYS]) {
      const raw = localStorage.getItem(key);
      if (raw === null) continue;
      const parsed = parseUrlState(raw);
      if (parsed !== 'invalid' && parsed !== null) return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStored(state: UrlState): void {
  try {
    const search = toSearch(state);
    if (search) localStorage.setItem(KEY, search);
    else localStorage.removeItem(KEY);
    for (const key of LEGACY_KEYS) localStorage.removeItem(key);
  } catch {
    // Storage unavailable (private mode, quota): remembering is optional.
  }
}
