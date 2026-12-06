/** Gradient form: raw text inputs to field errors and the gradient effect. Pure; no UI. */

import { inRange, invalidInput, parseNumber } from '../parse';
import { parseClock } from '../pace';
import { GRADIENT_LIMITS, gradientEffect, type GradientEffect } from './index';

export interface GradientFormInput {
  pace: string;
  /** Percent; negative downhill. */
  gradient: string;
}

export interface GradientFormResult {
  errors: Record<'pace' | 'gradient', boolean>;
  result: GradientEffect | null;
}

export function evaluateGradientForm(v: GradientFormInput): GradientFormResult {
  const pace = parseClock(v.pace);
  const gradient = parseNumber(v.gradient);

  const errors = {
    pace: v.pace.trim() !== '' && !(pace !== null && inRange(pace, GRADIENT_LIMITS.paceSec)),
    gradient: invalidInput(v.gradient, gradient, GRADIENT_LIMITS.gradientPct),
  };
  if (errors.pace || errors.gradient || pace === null || gradient === null) {
    return { errors, result: null };
  }
  return { errors, result: gradientEffect(pace, gradient) };
}
