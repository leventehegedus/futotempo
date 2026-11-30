import { useState } from 'react';
import { Field } from '@/components/tools/Field';
import { photos } from '@/assets/photos';
import { StatTile, ToolPage } from '@/components/tools/ToolPage';
import { Segmented } from '@/components/ui/segmented';
import { energyCopy as t } from '@/content/tools';
import {
  ENERGY_LIMITS,
  distanceEnergy,
  heartRateEnergy,
  outsideKeytelStudy,
  type Sex,
} from '@/lib/energy';
import { parseDuration } from '@/lib/pace';
import { parseNumber } from '@/lib/parse';

type Mode = 'distance' | 'heartRate';
const EMPTY = {
  mode: 'distance' as Mode,
  weight: '',
  distance: '',
  duration: '',
  sex: 'male' as Sex,
  age: '',
  hr: '',
};

const inRange = (v: number | null, r: { min: number; max: number }) =>
  v !== null && v >= r.min && v <= r.max;
const kcal = (v: number) => Math.round(v).toLocaleString('hu-HU');

export default function EnergyPage() {
  const [v, setV] = useState(EMPTY);
  const set = (patch: Partial<typeof EMPTY>) => setV((s) => ({ ...s, ...patch }));

  const weight = parseNumber(v.weight);
  const distance = parseNumber(v.distance);
  const age = parseNumber(v.age);
  const hr = parseNumber(v.hr);
  const durationSec = v.duration === '' ? null : parseDuration(v.duration);
  const minutes = durationSec === null ? null : durationSec / 60;

  const err = {
    weight: v.weight !== '' && !inRange(weight, ENERGY_LIMITS.kg),
    distance: v.distance !== '' && !inRange(distance, ENERGY_LIMITS.km),
    duration: v.duration !== '' && !inRange(minutes, ENERGY_LIMITS.minutes),
    age: v.age !== '' && !inRange(age, ENERGY_LIMITS.age),
    hr: v.hr !== '' && !inRange(hr, ENERGY_LIMITS.hr),
  };
  const valid = (k: keyof typeof err, x: number | null): x is number => !err[k] && x !== null;
  const hours = valid('duration', minutes) ? minutes / 60 : null;

  const distanceResult =
    v.mode === 'distance' && valid('weight', weight) && valid('distance', distance)
      ? distanceEnergy(weight, distance, hours)
      : null;
  const hrResult =
    v.mode === 'heartRate' &&
    valid('weight', weight) &&
    valid('age', age) &&
    valid('hr', hr) &&
    valid('duration', minutes)
      ? heartRateEnergy(v.sex, hr, weight, age, minutes)
      : null;
  const flagged =
    hrResult !== null && age !== null && weight !== null && outsideKeytelStudy(age, weight);

  const announce = distanceResult
    ? `${t.net}: ${kcal(distanceResult.net)} ${t.kcal}`
    : hrResult?.ok
      ? `${t.net}: ${kcal(hrResult.net)} ${t.kcal}`
      : hrResult
        ? t.outOfRange
        : '';

  return (
    <ToolPage
      photo={photos.shoe}
      title={t.title}
      titleLine1={t.titleLine1}
      titleLine2={t.titleLine2}
      lead={t.lead}
      help={t.help}
      sources={t.sources}
      onClear={() => setV(EMPTY)}
      announce={announce}
      form={
        <div className="flex flex-col gap-5">
          <Segmented
            legend={t.mode}
            options={[
              { value: 'distance', label: t.modes.distance },
              { value: 'heartRate', label: t.modes.heartRate },
            ]}
            value={v.mode}
            onChange={(mode) => set({ mode })}
          />
          {v.mode === 'heartRate' && (
            <Segmented
              legend={t.sex}
              options={[
                { value: 'male', label: t.sexes.male },
                { value: 'female', label: t.sexes.female },
              ]}
              value={v.sex}
              onChange={(sex) => set({ sex })}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t.weight}
              inputMode="decimal"
              value={v.weight}
              onChange={(x) => set({ weight: x })}
              error={err.weight ? t.errors.weight : null}
            />
            {v.mode === 'distance' ? (
              <Field
                label={t.distance}
                inputMode="decimal"
                value={v.distance}
                onChange={(x) => set({ distance: x })}
                error={err.distance ? t.errors.distance : null}
              />
            ) : (
              <Field
                label={t.age}
                inputMode="numeric"
                value={v.age}
                onChange={(x) => set({ age: x })}
                error={err.age ? t.errors.age : null}
              />
            )}
          </div>
          {v.mode === 'heartRate' && (
            <Field
              label={t.hr}
              inputMode="numeric"
              value={v.hr}
              onChange={(x) => set({ hr: x })}
              error={err.hr ? t.errors.hr : null}
            />
          )}
          <Field
            label={t.duration}
            inputMode="text"
            placeholder={t.durationPlaceholder}
            optional={v.mode === 'distance'}
            value={v.duration}
            onChange={(x) => set({ duration: x })}
            error={err.duration ? t.errors.duration : null}
            className="font-sans"
          />
        </div>
      }
    >
      {(distanceResult || hrResult) && (
        <section aria-labelledby="e-results" className="flex flex-col gap-8">
          <h2 id="e-results" className="h2-display">
            {t.resultsHeading}
          </h2>
          {distanceResult && (
            <div className="grid gap-3 sm:grid-cols-2">
              <StatTile label={t.net} unit={t.kcal} note={t.distanceNote}>
                {kcal(distanceResult.net)}
              </StatTile>
              {distanceResult.gross !== null ? (
                <StatTile label={t.gross} unit={t.kcal}>
                  {kcal(distanceResult.gross)}
                </StatTile>
              ) : (
                <p className="rounded-[var(--radius-block)] border border-dashed border-ink/30 p-6 text-[15px]">
                  {t.grossNeedsDuration}
                </p>
              )}
            </div>
          )}
          {hrResult &&
            (hrResult.ok ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <StatTile label={t.net} unit={t.kcal}>
                  {kcal(hrResult.net)}
                </StatTile>
                <StatTile label={t.gross} unit={t.kcal}>
                  {kcal(hrResult.gross)}
                </StatTile>
                <StatTile label={t.perMin} unit={`${t.kcal}/perc`}>
                  {hrResult.kcalPerMin.toFixed(2).replace('.', ',')}
                </StatTile>
              </div>
            ) : (
              <p role="status" className="rounded-[var(--radius-block)] bg-stone p-6 font-medium">
                {t.outOfRange}
              </p>
            ))}
          {flagged && hrResult?.ok && (
            <p role="status" className="rounded-[var(--radius-block)] bg-stone p-5 font-medium">
              {t.outsideStudy}
            </p>
          )}
          <p className="max-w-2xl text-[15px] leading-relaxed">{t.caveat}</p>
        </section>
      )}
    </ToolPage>
  );
}
