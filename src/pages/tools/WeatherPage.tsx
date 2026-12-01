import { useId } from 'react';
import { photos } from '@/assets/photos';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { CheckboxField } from '@/components/ui/checkbox-field';
import { Notice } from '@/components/ui/notice';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { weatherCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { formatNumber as pct, formatRange as range } from '@/lib/format';
import { formatDuration, formatPace, parseClock, parseKm } from '@/lib/pace';
import { invalidInput, parseNumber } from '@/lib/parse';
import { WEATHER_LIMITS, adjustPace, weatherWarnings, type SessionType } from '@/lib/weather';

const EMPTY = {
  temp: '',
  rh: '',
  pace: '',
  distance: '',
  session: 'continuous' as SessionType,
  wind: '',
  sun: false,
  slippery: false,
  eaqi: '',
};

export default function WeatherPage() {
  const id = useId();
  const [v, set, reset] = useFormState(EMPTY);

  const temp = parseNumber(v.temp);
  const rh = parseNumber(v.rh);
  const pace = parseClock(v.pace);
  const distance = v.distance === '' ? null : parseKm(v.distance);
  const wind = v.wind === '' ? null : parseNumber(v.wind);
  const eaqi = v.eaqi === '' ? null : Number(v.eaqi);

  const err = {
    temp: invalidInput(v.temp, temp, WEATHER_LIMITS.tempC),
    rh: invalidInput(v.rh, rh, WEATHER_LIMITS.rh),
    pace: v.pace !== '' && !(pace !== null && pace > 0),
    distance: v.distance !== '' && distance === null,
    wind: invalidInput(v.wind, wind, WEATHER_LIMITS.windKmh),
  };
  const ok =
    !Object.values(err).some(Boolean) && temp !== null && rh !== null && pace !== null && pace > 0;
  const r =
    ok && temp !== null && rh !== null && pace !== null
      ? adjustPace({
          tempC: temp,
          rhPercent: rh,
          paceSec: pace,
          distanceKm: distance,
          session: v.session,
        })
      : null;
  // Warnings need no temperature: wind, sun, surface or air quality alone are enough.
  const warnings =
    !err.temp && !err.wind
      ? weatherWarnings({ tempC: temp, windKmh: wind, fullSun: v.sun, slippery: v.slippery, eaqi })
      : [];

  const announce = r
    ? r.slowdown.ok && r.pace
      ? `${t.adjustedPace}: ${range(r.pace.fast, r.pace.slow, formatPace)} /km`
      : t.tooHot
    : warnings.length > 0
      ? t.warningsHeading
      : '';

  return (
    <ToolPage
      photo={photos.crowd}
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
          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t.temp}
              inputMode="decimal"
              value={v.temp}
              onChange={(x) => set({ temp: x })}
              error={err.temp ? t.errors.temp : null}
            />
            <Field
              label={t.rh}
              inputMode="decimal"
              value={v.rh}
              onChange={(x) => set({ rh: x })}
              error={err.rh ? t.errors.rh : null}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t.pace}
              inputMode="numeric"
              placeholder={t.pacePlaceholder}
              value={v.pace}
              onChange={(x) => set({ pace: x })}
              error={err.pace ? t.errors.pace : null}
              className="font-sans"
            />
            <Field
              label={t.distance}
              inputMode="decimal"
              optional
              value={v.distance}
              onChange={(x) => set({ distance: x })}
              error={err.distance ? t.errors.distance : null}
            />
          </div>
          <Segmented
            legend={t.session}
            options={[
              { value: 'continuous', label: t.sessions.continuous },
              { value: 'repetitions', label: t.sessions.repetitions },
            ]}
            value={v.session}
            onChange={(session) => set({ session })}
          />
          <fieldset className="flex flex-col gap-4 border-t border-border pt-5">
            <legend className="sr-only">{t.optionalHeading}</legend>
            <p aria-hidden="true" className="text-sm font-medium">
              {t.optionalHeading}
            </p>
            <Field
              label={t.wind}
              inputMode="decimal"
              optional
              value={v.wind}
              onChange={(x) => set({ wind: x })}
              error={err.wind ? t.errors.wind : null}
            />
            <CheckboxField label={t.sun} checked={v.sun} onChange={(sun) => set({ sun })} />
            <CheckboxField
              label={t.slippery}
              checked={v.slippery}
              onChange={(slippery) => set({ slippery })}
            />
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-eaqi`} className="label-mono">
                {t.eaqi}
              </label>
              <select
                id={`${id}-eaqi`}
                value={v.eaqi}
                onChange={(e) => set({ eaqi: e.target.value })}
                className="h-12 w-full cursor-pointer rounded-none border border-input bg-transparent px-5 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <option value="">{t.eaqiNone}</option>
                {t.eaqiLevels.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {i + 1} – {name}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>
        </div>
      }
    >
      {r && (
        <Section heading={t.resultsHeading}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {r.slowdown.ok && r.pace ? (
              <>
                <StatTile
                  label={t.slowdown}
                  unit="%"
                  note={v.session === 'repetitions' ? t.halfNote : undefined}
                >
                  {r.slowdown.highPct === 0
                    ? '0'
                    : `${pct(r.slowdown.lowPct)}–${pct(r.slowdown.highPct)}`}
                </StatTile>
                <StatTile label={t.adjustedPace} unit="/km">
                  {range(r.pace.fast, r.pace.slow, formatPace)}
                </StatTile>
                {r.finish && (
                  <StatTile label={t.finish}>
                    {range(r.finish.fast, r.finish.slow, formatDuration)}
                  </StatTile>
                )}
              </>
            ) : (
              <Notice tone="dark" status className="p-6 sm:col-span-2">
                {t.tooHot}
              </Notice>
            )}
          </div>
          <div className="flex max-w-2xl flex-col gap-3 text-[15px] leading-relaxed">
            {r.slowdown.ok && r.slowdown.highPct === 0 ? (
              <p>{t.noSlowdown}</p>
            ) : (
              <p>{t.rangeNote}</p>
            )}
            <p className="text-sm text-muted">{t.credit}</p>
          </div>
        </Section>
      )}
      {warnings.length > 0 && (
        <Section heading={t.warningsHeading} className="gap-6">
          {!r && <p className="max-w-2xl text-[15px] leading-relaxed">{t.noHeatInput}</p>}
          <ul className="border-t border-ink/40">
            {warnings.map((w) => (
              <li
                key={w}
                className="max-w-3xl border-b border-border py-4 text-[15px] leading-relaxed"
              >
                {t.warnings[w]}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </ToolPage>
  );
}
