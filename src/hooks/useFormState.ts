import { useCallback, useState } from 'react';

/** Flat form state with partial updates and a reset to the initial values. */
export function useFormState<T extends object>(initial: T) {
  const [values, setValues] = useState(initial);
  const set = useCallback((patch: Partial<T>) => setValues((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setValues(initial), [initial]);
  return [values, set, reset] as const;
}
