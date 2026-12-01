import { photos } from '@/assets/photos';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { Notice } from '@/components/ui/notice';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { energyCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import {
  ENERGY_LIMITS,
  distanceEnergy,
  heartRateEnergy,
  outsideKeytelStudy,
  type Sex,
} from '@/lib/energy';
import { formatDecimal, formatInteger as kcal } from '@/lib/format';
import { parseDuration } from '@/lib/pace';
import { inRange, invalidInput, parseNumber } from '@/lib/parse';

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

export default function EnergyPage() {
  const [v, set, reset] = useFormState(EMPTY);

  const weight = parseNumber(v.weight);
  const distance = parseNumber(v.distance);
  const age = parseNumber(v.age);
  const hr = parseNumber(v.hr);
  const durationSec = v.duration === '' ? null : parseDuration(v.duration);
  const minutes = durationSec === null ? null : durationSec / 60;

  const err = {
    weight: invalidInput(v.weight, weight, ENERGY_LIMITS.kg),
    distance: invalidInput(v.distance, distance, ENERGY_LIMITS.km),
    duration: invalidInput(v.duration, minutes, ENERGY_LIMITS.minutes),
    age: invalidInput(v.age, age, ENERGY_LIMITS.age),
    hr: invalidInput(v.hr, hr, ENERGY_LIMITS.hr),
  };
  const hours = inRange(minutes, ENERGY_LIMITS.minutes) ? minutes / 60 : null;

  const distanceResult =
    v.mode === 'distance' &&
    inRange(weight, ENERGY_LIMITS.kg) &&
    inRange(distance, ENERGY_LIMITS.km)
      ? distanceEnergy(weight, distance, hours)
      : null;
  const hrResult =
    v.mode === 'heartRate' &&
    inRange(weight, ENERGY_LIMITS.kg) &&
    inRange(age, ENERGY_LIMITS.age) &&
    inRange(hr, ENERGY_LIMITS.hr) &&
    inRange(minutes, ENERGY_LIMITS.minutes)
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
      onClear={reset}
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
        <Section heading={t.resultsHeading}>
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
                <Notice tone="dashed" className="p-6">
                  {t.grossNeedsDuration}
                </Notice>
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
                  {formatDecimal(hrResult.kcalPerMin, 2)}
                </StatTile>
              </div>
            ) : (
              <Notice status className="p-6">
                {t.outOfRange}
              </Notice>
            ))}
          {flagged && hrResult?.ok && <Notice status>{t.outsideStudy}</Notice>}
          <p className="max-w-2xl text-[15px] leading-relaxed">{t.caveat}</p>
        </Section>
      )}
    </ToolPage>
  );
}
