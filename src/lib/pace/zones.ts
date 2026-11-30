import { PREDICTION_DISTANCES, ZONE_CONFIG, ZONE_SPLITS } from './config';
import { predictTime, velocityAt } from './formulas';
import { RIEGEL, riegel } from './riegel';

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

function zone(id: ZoneId, a: number, b: number, lengths: readonly number[]): Zone {
  const paceFast = Math.min(a, b);
  const paceSlow = Math.max(a, b);
  return { id, paceFast, paceSlow, splits: splits(paceFast, paceSlow, lengths) };
}

function fractionPace(fraction: number, s: number): number {
  return paceFromVelocity(velocityAt(fraction * s));
}

/**
 * The five zones from the score model alone. Easy, threshold and interval are ranges;
 * marathon and repetition are the single score-based race paces.
 */
export function scoreZones(s: number): Zone[] {
  const c = ZONE_CONFIG;
  return [
    zone(
      'easy',
      fractionPace(c.easy.fastFraction, s),
      fractionPace(c.easy.slowFraction, s),
      ZONE_SPLITS.easy,
    ),
    zone(
      'marathon',
      racePace(s, c.marathon.raceDistance),
      racePace(s, c.marathon.raceDistance),
      ZONE_SPLITS.marathon,
    ),
    zone(
      'threshold',
      fractionPace(c.threshold.fastFraction, s),
      fractionPace(c.threshold.slowFraction, s),
      ZONE_SPLITS.threshold,
    ),
    zone(
      'interval',
      fractionPace(c.interval.fastFraction, s),
      fractionPace(c.interval.slowFraction, s),
      ZONE_SPLITS.interval,
    ),
    zone(
      'repetition',
      racePace(s, c.repetition.raceDistance),
      racePace(s, c.repetition.raceDistance),
      ZONE_SPLITS.repetition,
    ),
  ];
}

/**
 * All five zones shown to the user. Marathon and repetition span the score-based and the
 * Riegel race pace for the same distance; the two estimates are shown as ends, never averaged.
 */
export function computeZones(
  s: number,
  race: { metres: number; seconds: number },
  n: number = RIEGEL.default,
): Zone[] {
  const riegelPace = (d: number) => (riegel(race.metres, race.seconds, d, n) * 1000) / d;
  return scoreZones(s).map((z) =>
    z.id === 'marathon' || z.id === 'repetition'
      ? zone(z.id, z.paceFast, riegelPace(ZONE_CONFIG[z.id].raceDistance), ZONE_SPLITS[z.id])
      : z,
  );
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
