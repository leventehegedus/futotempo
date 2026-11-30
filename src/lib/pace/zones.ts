import { PREDICTION_DISTANCES, ZONE_CONFIG, ZONE_SPLITS } from './config';
import { predictTime, velocityAt } from './formulas';

export type ZoneId = 'easy' | 'marathon' | 'threshold' | 'interval' | 'repetition';

/** Order from slowest to fastest. */
export const ZONE_IDS: readonly ZoneId[] = [
  'easy',
  'marathon',
  'threshold',
  'interval',
  'repetition',
];

export interface Split {
  metres: number;
  /** Time at the fast end of the zone's pace, unrounded. */
  seconds: number;
  /** Time at the slow end. Equal to seconds for single-pace zones. */
  secondsSlow: number;
}

export interface Zone {
  id: ZoneId;
  /** Pace in seconds per km, unrounded. For easy: the fast end of the range. */
  paceFast: number;
  /** Slow end of the range. Equal to paceFast for single-pace zones. */
  paceSlow: number;
  splits: Split[];
}

/** Seconds per km from velocity in m/min. */
export function paceFromVelocity(v: number): number {
  return 60000 / v;
}

/** Seconds per km of a predicted race over d metres. */
function racePace(s: number, d: number): number {
  return (predictTime(s, d) * 60 * 1000) / d;
}

function splits(fast: number, slow: number, lengths: readonly number[]): Split[] {
  return lengths.map((metres) => ({
    metres,
    seconds: (fast * metres) / 1000,
    secondsSlow: (slow * metres) / 1000,
  }));
}

/** Single pace (s/km) for a zone that has one value. */
function singlePace(id: Exclude<ZoneId, 'easy'>, s: number): number {
  switch (id) {
    case 'marathon':
      return racePace(s, ZONE_CONFIG.marathon.raceDistance);
    case 'threshold':
      return paceFromVelocity(velocityAt(ZONE_CONFIG.threshold.fraction * s));
    case 'interval':
      return paceFromVelocity(velocityAt(ZONE_CONFIG.interval.fraction * s));
    case 'repetition':
      return racePace(s, ZONE_CONFIG.repetition.raceDistance);
  }
}

/** All five training zones for score s, from the unrounded score. */
export function computeZones(s: number): Zone[] {
  return ZONE_IDS.map((id) => {
    if (id === 'easy') {
      const paceFast = paceFromVelocity(velocityAt(ZONE_CONFIG.easy.fastFraction * s));
      const paceSlow = paceFromVelocity(velocityAt(ZONE_CONFIG.easy.slowFraction * s));
      return { id, paceFast, paceSlow, splits: splits(paceFast, paceSlow, ZONE_SPLITS.easy) };
    }
    const pace = singlePace(id, s);
    return { id, paceFast: pace, paceSlow: pace, splits: splits(pace, pace, ZONE_SPLITS[id]) };
  });
}

export interface Prediction {
  id: string;
  metres: number;
  /** Seconds, unrounded. */
  seconds: number;
  /** Seconds per km, unrounded. */
  pace: number;
}

/** Score-based race predictions for the standard distances. */
export function predictRaces(s: number): Prediction[] {
  return PREDICTION_DISTANCES.map(({ id, metres }) => {
    const seconds = predictTime(s, metres) * 60;
    return { id, metres, seconds, pace: (seconds * 1000) / metres };
  });
}

/** Average pace (s/km) of a race of `metres` run in `seconds`. */
export function averagePace(metres: number, seconds: number): number {
  return (seconds * 1000) / metres;
}
