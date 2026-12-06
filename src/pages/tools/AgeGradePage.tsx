import { photos } from '@/assets/photos';
import { Photo } from '@/components/layout/Photo';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { hu } from '@/content/hu';
import { ageGradeCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { AGE_GRADE_TABLE_KM, sameScoreTimes } from '@/lib/agegrade';
import { evaluateAgeGradeForm, type AgeGradeFormInput } from '@/lib/agegrade/form';
import { formatDecimal, formatNumber } from '@/lib/format';
import { formatDuration, formatPace } from '@/lib/pace';
import { cn } from '@/lib/utils';
import { raceLabel } from '@/components/results/labels';

const EMPTY: AgeGradeFormInput = { sex: 'male', age: '', distance: '', time: '' };

/** Quick distance choices: the standards are published for these. */
const PRESETS = [
  { km: '5', label: hu.distances['5k'] },
  { km: '10', label: hu.distances['10k'] },
  { km: '21,0975', label: hu.distances.half },
  { km: '42,195', label: hu.distances.marathon },
];

export default function AgeGradePage() {
  const [v, set, reset] = useFormState(EMPTY);

  const { errors: err, result: r } = evaluateAgeGradeForm(v);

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
      invalid={Object.values(err).some(Boolean)}
      announce={r ? `${t.percent}: ${formatDecimal(r.percent, 1)} %` : ''}
      form={
        <div className="flex flex-col gap-5">
          <Segmented
            legend={t.sex}
            options={[
              { value: 'male', label: t.sexes.male },
              { value: 'female', label: t.sexes.female },
            ]}
            value={v.sex}
            onChange={(sex) => set({ sex })}
          />
          <Field
            label={t.age}
            inputMode="numeric"
            value={v.age}
            onChange={(age) => set({ age })}
            error={err.age ? t.errors.age : null}
            reserveMessage={t.errors.age}
            hint={t.ageHint}
          />
          <div className="flex flex-col gap-2">
            <Field
              label={t.distance}
              inputMode="decimal"
              value={v.distance}
              onChange={(distance) => set({ distance })}
              error={err.distance ? t.errors.distance : null}
              reserveMessage={t.errors.distance}
              hint={t.distanceHint}
            />
            <div role="group" aria-label={t.presets} className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.km}
                  type="button"
                  onClick={() => set({ distance: p.km })}
                  className="cursor-pointer rounded-none border border-input px-3 py-1.5 text-xs font-medium hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <Field
            label={t.time}
            placeholder={t.timePlaceholder}
            value={v.time}
            onChange={(time) => set({ time })}
            error={err.time ? t.errors.time : null}
            reserveMessage={t.errors.time}
            hint={t.timeHint}
            className="font-sans"
          />
        </div>
      }
    >
      {r && (
        <>
          <Section heading={t.resultsHeading}>
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">{t.inputsHeading}</p>
              <dl className="flex flex-wrap gap-x-8 gap-y-2 border-b border-border pb-6 text-sm">
                <div className="flex flex-col gap-1">
                  <dt className="label-mono text-muted">{t.sex}</dt>
                  <dd>{t.sexes[v.sex]}</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="label-mono text-muted">{t.age}</dt>
                  <dd>{v.age}</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="label-mono text-muted">{t.distance}</dt>
                  <dd>{v.distance} km</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="label-mono text-muted">{t.time}</dt>
                  <dd>{v.time}</dd>
                </div>
              </dl>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <StatTile
                label={t.percent}
                unit="%"
                className="bg-orange/10 ring-1 ring-inset ring-orange/30"
              >
                {formatDecimal(r.percent, 1)}
              </StatTile>
              <StatTile label={t.equivalentTime}>{formatDuration(r.equivalentSec)}</StatTile>
              <StatTile label={t.ageStandard}>{formatDuration(r.ageStandardSec)}</StatTile>
              <StatTile label={t.openStandard}>{formatDuration(r.openStandardSec)}</StatTile>
            </div>
            <p className="text-sm">
              {t.factor}:{' '}
              <strong className="font-sans font-medium">{formatNumber(r.factor, 4)}</strong>
            </p>
            <p className="max-w-2xl text-[15px] leading-relaxed">{t.resultExplanation}</p>
          </Section>
          <Section heading={t.sameScoreHeading} className="gap-6">
            <p className="max-w-2xl text-[15px] leading-relaxed">
              {t.sameScoreNote(formatDecimal(r.percent, 1), String(r.age))}
            </p>
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-12">
              <table className="w-full border-collapse text-left font-sans text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-ink/40">
                    <th scope="col" className="py-3 pr-4 pl-3 font-medium">
                      {t.columns.distance}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      {t.columns.time}
                    </th>
                    <th scope="col" className="py-3 pr-3 pl-4 text-right font-medium">
                      {t.columns.pace}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sameScoreTimes(v.sex, r.age, r.percent, AGE_GRADE_TABLE_KM).map((row) => (
                    <tr
                      key={row.km}
                      className={cn(
                        'border-b border-border',
                        row.km === r.km && 'bg-orange/10 font-semibold',
                      )}
                    >
                      <th scope="row" className="py-3 pr-4 pl-3 font-normal">
                        {raceLabel(row.km * 1000)}
                      </th>
                      <td className="px-4 py-3 text-right font-display text-xl">
                        {formatDuration(row.timeSec)}
                      </td>
                      <td className="py-3 pr-3 pl-4 text-right">
                        {formatPace(row.paceSec)} {hu.results.perKm}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Photo src={photos.crowd} className="aspect-[4/5]" />
            </div>
          </Section>
        </>
      )}
    </ToolPage>
  );
}
