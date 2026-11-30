/**
 * VO2max estimates (section 3B.3). Three separate methods, never averaged.
 * The race-based value reuses the fitness score of section 3 (see ../pace).
 */

/** Cooper 12-minute test: (metres - 504.9) / 44.73 (Cooper 1968). */
export function cooperVo2(metres: number): number {
  return (metres - 504.9) / 44.73;
}

/** Heart rate ratio: 15.3 * HRmax / HRrest (Uth et al. 2004). Needs a measured HRmax. */
export function uthVo2(hrMax: number, hrRest: number): number {
  return (15.3 * hrMax) / hrRest;
}

/** App input limits (ours). */
export const VO2_LIMITS = {
  cooperMetres: { min: 1000, max: 5000 },
  hrMax: { min: 100, max: 230 },
  hrRest: { min: 30, max: 110 },
} as const;
