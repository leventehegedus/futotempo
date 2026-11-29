/**
 * References from the build prompt (section 3A), computed from the definitions there.
 * Do NOT edit these to make a test pass.
 */
export const PACE_TOOL_CASES = [
  {
    label: '10 km in 50:00',
    solve: 'pace',
    distanceKm: 10,
    time: '50:00',
    expect: { pace: '5:00', speedKmh: '12.0', perMile: '8:03', halfway: '25:00' },
  },
  {
    label: '5 km at 5:00/km',
    solve: 'time',
    distanceKm: 5,
    pace: '5:00',
    expect: { time: '25:00' },
  },
  {
    label: '21.0975 km at 5:30/km',
    solve: 'time',
    distanceKm: 21.0975,
    pace: '5:30',
    expect: { time: '1:56:02' },
  },
  {
    label: '42.195 km in 3:30:00',
    solve: 'pace',
    distanceKm: 42.195,
    time: '3:30:00',
    expect: { pace: '4:59', speedKmh: '12.1' },
  },
  {
    label: '50:00 at 5:00/km',
    solve: 'distance',
    time: '50:00',
    pace: '5:00',
    expect: { distanceKm: '10.00' },
  },
] as const;

/** 21.0975 km at 5:00/km, 5 km splits. */
export const SPLIT_CASE = {
  distanceKm: 21.0975,
  pace: '5:00',
  splitKm: 5,
  splits: ['25:00', '25:00', '25:00', '25:00', '5:29'],
  total: '1:45:29',
} as const;

/** Riegel, 5 km in 20:00, n = 1.06. */
export const RIEGEL_CASE = {
  metres: 5000,
  time: '20:00',
  n: 1.06,
  expect: {
    marathon: '3:11:49',
    half: '1:32:00',
    '15k': '1:04:05',
    '10k': '41:42',
    '3k': '11:38',
    '1500': '5:35',
  },
} as const;
