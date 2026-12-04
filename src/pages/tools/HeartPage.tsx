import { ChevronDownIcon } from 'lucide-react';
import { photos } from '@/assets/photos';
import { Photo } from '@/components/layout/Photo';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { Notice } from '@/components/ui/notice';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { common, heartCopy as t } from '@/content/tools';
import { hrZones, resolveHrMax, type HrMethod } from '@/lib/heart';
import { parseNumber } from '@/lib/parse';
import { useFormState } from '@/hooks/useFormState';

/** One decorative photo per zone, calm to fast. */
const ZONE_PHOTOS = [photos.dusk, photos.pair, photos.street, photos.crowd, photos.shoe];

const EMPTY = { age: '', rest: '', max: '', method: 'percentMax' as HrMethod };

export default function HeartPage() {
  const [v, set, reset] = useFormState(EMPTY);

  const age = parseNumber(v.age);
  const rest = parseNumber(v.rest);
  const max = parseNumber(v.max);
  const ready = (v.age !== '' || v.max !== '') && (v.method === 'percentMax' || v.rest !== '');
  const resolved = ready
    ? resolveHrMax({
        age: v.age === '' ? null : (age ?? Number.NaN),
        rest: v.rest === '' ? null : (rest ?? Number.NaN),
        measuredMax: v.max === '' ? null : (max ?? Number.NaN),
        method: v.method,
      })
    : null;
  const errors = resolved && !resolved.ok ? resolved.errors : [];
  const zones = resolved?.ok ? hrZones(v.method, resolved.hrMax, rest ?? 0) : null;

  return (
    <ToolPage
      photo={photos.legs}
      title={t.title}
      titleLine1={t.titleLine1}
      titleLine2={t.titleLine2}
      lead={t.lead}
      help={t.help}
      sources={t.sources}
      onClear={reset}
      invalid={errors.length > 0}
      announce={
        zones ? `${t.resultsHeading}: ${zones.map((z) => `${z.low}–${z.high}`).join(', ')}` : ''
      }
      form={
        <div className="flex flex-col gap-5">
          <Segmented
            legend={t.method}
            options={[
              { value: 'percentMax', label: t.methods.percentMax },
              { value: 'karvonen', label: t.methods.karvonen },
            ]}
            value={v.method}
            onChange={(method) => set({ method })}
          />
          <Field
            label={t.age}
            inputMode="numeric"
            reserveMessage={t.errors.age}
            value={v.age}
            onChange={(age) => set({ age })}
            optional={v.max !== ''}
            error={errors.includes('age') ? t.errors.age : null}
          />
          {/* Only Karvonen uses the resting rate. */}
          {v.method === 'karvonen' && (
            <Field
              label={t.rest}
              inputMode="numeric"
              // The longer of the two rest errors.
              reserveMessage={t.errors.restNotBelowMax}
              value={v.rest}
              onChange={(r) => set({ rest: r })}
              hint={t.restHint}
              error={
                errors.includes('rest')
                  ? t.errors.rest
                  : errors.includes('restNotBelowMax')
                    ? t.errors.restNotBelowMax
                    : null
              }
            />
          )}
          <Field
            label={t.measuredMax}
            inputMode="numeric"
            reserveMessage={t.errors.max}
            value={v.max}
            onChange={(m) => set({ max: m })}
            optional
            hint={t.measuredMaxHint}
            error={errors.includes('max') ? t.errors.max : null}
          />
        </div>
      }
    >
      {resolved?.ok && zones && (
        <Section heading={t.resultsHeading}>
          <div className="grid gap-3 md:grid-cols-3">
            <StatTile
              label={resolved.estimated ? t.hrMaxEstimated : t.hrMaxMeasured}
              unit={common.bpm}
              note={resolved.estimated ? t.hrMaxEstimateNote : undefined}
            >
              {Math.round(resolved.hrMax)}
            </StatTile>
            <Notice tone="outline" className="md:col-span-2">
              <strong>{t.notPaceZones}</strong> {t.influences} {common.noMedical}
            </Notice>
          </div>
          <ol className="flex flex-col gap-3">
            {zones.map((z) => (
              <li key={z.index} className="reveal bg-card px-5 md:px-7">
                <details className="group" open={z.index === 1}>
                  <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto_auto] items-center gap-x-4 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="flex flex-col gap-1">
                      <span className="text-sm text-muted">
                        {t.zone(z.index)} · {z.lowPct}–{z.highPct}%
                      </span>
                      <span className="font-display text-2xl font-medium tracking-[-0.04em] md:text-3xl">
                        {t.zoneInfo[z.index - 1]?.name}
                      </span>
                      <span className="text-[15px] leading-relaxed">
                        {t.zoneInfo[z.index - 1]?.goal}
                      </span>
                    </span>
                    <span className="font-display text-3xl whitespace-nowrap tabular-nums md:text-4xl">
                      {z.low}–{z.high}
                      <span className="ml-1 block text-right font-sans text-xs text-muted sm:inline sm:text-sm">
                        {common.bpm}
                      </span>
                    </span>
                    <ChevronDownIcon
                      aria-hidden
                      className="size-5 transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="grid gap-6 pt-2 pb-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-10">
                    <div className="flex max-w-prose flex-col gap-3 text-[15px] leading-relaxed">
                      {t.zoneInfo[z.index - 1]?.details.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                    <Photo
                      src={ZONE_PHOTOS[z.index - 1] ?? photos.legs}
                      className="aspect-[4/3] self-start"
                    />
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </Section>
      )}
    </ToolPage>
  );
}
