/** VO2max forms: raw text inputs to field errors and results. Pure; no UI. */

import { invalidInput, parseNumber } from '../parse';
import { VO2_LIMITS, cooperVo2, uthVo2 } from './index';

export function evaluateCooperForm(raw: string): { error: boolean; result: number | null } {
  const metres = parseNumber(raw);
  const error = invalidInput(raw, metres, VO2_LIMITS.cooperMetres);
  return { error, result: !error && metres !== null ? cooperVo2(metres) : null };
}

export type UthError = 'max' | 'rest' | 'order';

export function evaluateUthForm(input: { max: string; rest: string }): {
  errors: Record<UthError, boolean>;
  result: number | null;
} {
  const max = parseNumber(input.max);
  const rest = parseNumber(input.rest);
  const maxErr = invalidInput(input.max, max, VO2_LIMITS.hrMax);
  const restErr = invalidInput(input.rest, rest, VO2_LIMITS.hrRest);
  const order = !maxErr && !restErr && max !== null && rest !== null && rest >= max;
  const result =
    max !== null && rest !== null && !maxErr && !restErr && !order ? uthVo2(max, rest) : null;
  return { errors: { max: maxErr, rest: restErr, order }, result };
}
