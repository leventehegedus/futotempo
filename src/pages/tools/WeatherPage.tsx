import { useId, useState } from 'react';
import { Field } from '@/components/tools/Field';
import { photos } from '@/assets/photos';
import { StatTile, ToolPage } from '@/components/tools/ToolPage';
import { Segmented } from '@/components/ui/segmented';
import { weatherCopy as t } from '@/content/tools';
import { formatDuration, formatPace, parseClock, parseKm } from '@/lib/pace';
import { parseNumber } from '@/lib/parse';
import { WEATHER_LIMITS, adjustPace, cToF, weatherWarnings, type SessionType } from '@/lib/weather';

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

const inRange = (v: number | null, r: { min: number; max: number }) =>
  v !== null && v >= r.min && v <= r.max;
const pct = (v: number) => v.toString().replace('.', ',');
const one = (v: number) => v.toFixed(1).replace('.', ',');

export default function WeatherPage() {
  const id = useId();
  const [v, setV] = useState(EMPTY);
  const set = (patch: Partial<typeof EMPTY>) => setV((s) => ({ ...s, ...patch }));

  const temp = parseNumber(v.temp);
  const rh = parseNumber(v.rh);
  const pace = parseClock(v.pace);
  const distance = v.distance === '' ? null : parseKm(v.distance);
  const wind = v.wind === '' ? null : parseNumber(v.wind);
  const eaqi = v.eaqi === '' ? null : Number(v.eaqi);

  const err = {
    temp: v.temp !== '' && !inRange(temp, WEATHER_LIMITS.tempC),
    rh: v.rh !== '' && !inRange(rh, WEATHER_LIMITS.rh),
    pace: v.pace !== '' && !(pace !== null && pace > 0),
    distance: v.distance !== '' && distance === null,
    wind: v.wind !== '' && !inRange(wind, WEATHER_LIMITS.windKmh),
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
  const warnings =
    temp !== null && !err.temp && !err.wind
      ? weatherWarnings({ tempC: temp, windKmh: wind, fullSun: v.sun, slippery: v.slippery, eaqi })
      : [];

  const announce = r
    ? r.slowdown.ok && r.pace
      ? `${t.adjustedPace}: ${formatPace(r.pace.fast)}–${formatPace(r.pace.slow)} /km`
      : t.tooHot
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
      onClear={() => setV(EMPTY)}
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
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={v.sun}
                onChange={(e) => set({ sun: e.target.checked })}
                className="size-4 accent-ink"
              />
              {t.sun}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={v.slippery}
                onChange={(e) => set({ slippery: e.target.checked })}
                className="size-4 accent-ink"
              />
              {t.slippery}
            </label>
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
        <section aria-labelledby="w-results" className="flex flex-col gap-8">
          <h2 id="w-results" className="h2-display">
            {t.resultsHeading}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label={t.dewPoint} unit="°C">
              {one(r.dewPointC)}
            </StatTile>
            <StatTile
              label={t.sum}
              unit="°F"
              note={`${one(cToF(temp ?? 0))} + ${one(cToF(r.dewPointC))}`}
            >
              {one(r.sumF)}
            </StatTile>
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
                  {formatPace(r.pace.fast)}–{formatPace(r.pace.slow)}
                </StatTile>
                {r.finish && (
                  <StatTile label={t.finish}>
                    {formatDuration(r.finish.fast)}–{formatDuration(r.finish.slow)}
                  </StatTile>
                )}
              </>
            ) : (
              <p
                role="status"
                className="rounded-[var(--radius-block)] bg-ink p-6 font-medium text-paper sm:col-span-2"
              >
                {t.tooHot}
              </p>
            )}
          </div>
          <div className="flex max-w-2xl flex-col gap-3 text-[15px] leading-relaxed">
            {r.slowdown.ok && r.slowdown.highPct === 0 && <p>{t.noSlowdown}</p>}
            <p>{t.rangeNote}</p>
            <p className="text-sm text-muted">{t.credit}</p>
          </div>
        </section>
      )}
      {warnings.length > 0 && (
        <section aria-labelledby="w-warn" className="flex flex-col gap-6">
          <h2 id="w-warn" className="h2-display">
            {t.warningsHeading}
          </h2>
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
        </section>
      )}
    </ToolPage>
  );
}
