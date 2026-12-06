/** Gradient form: raw text inputs to field errors and the gradient effect. Pure; no UI. */

import { inRange, invalidInput, parseNumber } from '../parse';
import { parseClock } from '../pace';
import {
  GRADIENT_LIMITS,
  elevationToGradientPct,
  gradientEffect,
  type GradientEffect,
} from './index';

export type GradientMode = 'elevation' | 'slope';

export interface GradientFormInput {
  pace: string;
  /** Which of the two slope inputs is used; the other one is hidden and ignored. */
  mode: GradientMode;
  /** Metres of elevation per horizontal km; negative downhill. */
  elevation: string;
  /** Percent; negative downhill. */
  gradient: string;
}

export interface GradientFormResult {
  errors: Record<'pace' | 'gradient', boolean>;
  result: GradientEffect | null;
}

export function evaluateGradientForm(v: GradientFormInput): GradientFormResult {
  const pace = parseClock(v.pace);
  const byElevation = v.mode === 'elevation';
  const slope = parseNumber(byElevation ? v.elevation : v.gradient);

  const errors = {
    pace: v.pace.trim() !== '' && !(pace !== null && inRange(pace, GRADIENT_LIMITS.paceSec)),
    // "gradient" is the active slope field, whichever mode it is.
    gradient: invalidInput(
      byElevation ? v.elevation : v.gradient,
      slope,
      byElevation ? GRADIENT_LIMITS.elevationMPerKm : GRADIENT_LIMITS.gradientPct,
    ),
  };
  if (errors.pace || errors.gradient || pace === null || slope === null) {
    return { errors, result: null };
  }
  return {
    errors,
    result: gradientEffect(pace, byElevation ? elevationToGradientPct(slope) : slope),
  };
}
