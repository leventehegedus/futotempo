/**
 * Our zone definitions. The Daniels & Gilbert equations are published; the choice of
 * these points is ours (single values inside commonly published intensity ranges).
 * See docs/METHOD.md and docs/DECISIONS.md before changing anything here.
 */
export const ZONE_CONFIG = {
  /** Easy range as fractions of the score: fast end, slow end. */
  easy: { fastFraction: 0.7, slowFraction: 0.62 },
  /** Marathon: predicted marathon race pace. */
  marathon: { raceDistance: 42195 },
  /** Threshold range as fractions of the score: fast end, slow end. */
  threshold: { fastFraction: 0.88, slowFraction: 0.83 },
  /** Interval range as fractions of the score: fast end, slow end. */
  interval: { fastFraction: 1.0, slowFraction: 0.95 },
  /** Repetition: predicted 1500 m race pace. */
  repetition: { raceDistance: 1500 },
} as const;

/** App limits for the score (ours, not from the source). */
export const SCORE_LIMITS = {
  /** Below this: do not calculate. */
  min: 20,
  /** Below this: calculate but warn that it is less reliable. */
  reliable: 30,
  /** Above this: reject as a likely typo. */
  max: 85,
} as const;

/** Allowed race distance input in metres. */
export const DISTANCE_LIMITS = { min: 1500, max: 42195 } as const;

/** Race distance presets for the calculator input, in metres. */
export const RACE_PRESETS = [
  { id: '1500', metres: 1500 },
  { id: 'mile', metres: 1609.344 },
  { id: '3k', metres: 3000 },
  { id: '3200', metres: 3200 },
  { id: '5k', metres: 5000 },
  { id: '10k', metres: 10000 },
  { id: '15k', metres: 15000 },
  { id: 'half', metres: 21097.5 },
  { id: 'marathon', metres: 42195 },
] as const;

/** Distances shown in the race predictions table, in metres. */
export const PREDICTION_DISTANCES = [
  { id: '1500', metres: 1500 },
  { id: '3k', metres: 3000 },
  { id: '5k', metres: 5000 },
  { id: '10k', metres: 10000 },
  { id: '15k', metres: 15000 },
  { id: 'half', metres: 21097.5 },
  { id: 'marathon', metres: 42195 },
] as const;

/** Distances in the predictions chart: the table's, plus every 5 km from 20 to 40 km. */
export const PREDICTION_CHART_DISTANCES = [
  ...PREDICTION_DISTANCES,
  ...[20, 25, 30, 35, 40].map((km) => ({ id: `${km}k`, metres: km * 1000 })),
].sort((a, b) => a.metres - b.metres);

/** Example distances shown per zone, in metres, three per zone, shortest first. */
export const ZONE_SPLITS = {
  easy: [5000, 10000, 15000],
  marathon: [10000, 21097.5, 42195],
  threshold: [400, 1000, 2000],
  interval: [400, 800, 1000],
  repetition: [200, 300, 400],
} as const;
