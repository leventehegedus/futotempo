import { z } from 'zod';
import { DISTANCE_LIMITS, RACE_PRESETS, assessResult, parseKm } from '@/lib/pace';

export const CUSTOM = 'custom';

export interface RaceFormValues {
  presetId: string;
  customKm: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export const EMPTY_FORM: RaceFormValues = {
  presetId: '5k',
  customKm: '',
  hours: '',
  minutes: '',
  seconds: '',
};

export interface Race {
  metres: number;
  seconds: number;
}

export type RaceFormError =
  'customDistance' | 'distanceOutOfRange' | 'invalidTime' | 'tooSlow' | 'tooFast';

const timeField = (max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d*$/)
    .transform((v) => (v === '' ? 0 : Number(v)))
    .pipe(z.number().int().min(0).max(max));

const timeSchema = z.object({
  hours: timeField(99),
  minutes: timeField(59),
  seconds: timeField(59),
});

/** Validate the form into a race (metres, seconds), or the first error per group. */
export function parseRaceForm(
  v: RaceFormValues,
): { ok: true; race: Race } | { ok: false; errors: RaceFormError[] } {
  const errors: RaceFormError[] = [];

  let metres: number | null = null;
  if (v.presetId === CUSTOM) {
    const km = parseKm(v.customKm);
    if (km === null) errors.push('customDistance');
    else if (km * 1000 < DISTANCE_LIMITS.min || km * 1000 > DISTANCE_LIMITS.max)
      errors.push('distanceOutOfRange');
    else metres = km * 1000;
  } else {
    metres = RACE_PRESETS.find((p) => p.id === v.presetId)?.metres ?? null;
    if (metres === null) errors.push('distanceOutOfRange');
  }

  const time = timeSchema.safeParse(v);
  const seconds = time.success
    ? time.data.hours * 3600 + time.data.minutes * 60 + time.data.seconds
    : 0;
  if (seconds <= 0) errors.push('invalidTime');

  if (errors.length > 0 || metres === null) return { ok: false, errors };

  const assessment = assessResult(metres, seconds);
  if (assessment.status === 'tooSlow' || assessment.status === 'tooFast') {
    return { ok: false, errors: [assessment.status] };
  }
  return { ok: true, race: { metres, seconds } };
}

/** Form values that show a given race. */
export function raceToForm(race: Race): RaceFormValues {
  const preset = RACE_PRESETS.find((p) => Math.abs(p.metres - race.metres) < 1e-6);
  const s = Math.round(race.seconds);
  return {
    presetId: preset?.id ?? CUSTOM,
    customKm: preset ? '' : String(race.metres / 1000).replace('.', ','),
    hours: s >= 3600 ? String(Math.floor(s / 3600)) : '',
    minutes: String(Math.floor((s % 3600) / 60)),
    seconds: String(s % 60).padStart(2, '0'),
  };
}
