import { photos } from '@/assets/photos';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { Notice } from '@/components/ui/notice';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { energyCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { evaluateEnergyForm, type EnergyFormInput } from '@/lib/energy/form';
import { formatDecimal, formatInteger as kcal } from '@/lib/format';

const EMPTY: EnergyFormInput = {
  mode: 'distance',
  weight: '',
  distance: '',
  duration: '',
  sex: 'male',
  age: '',
  hr: '',
};

export default function EnergyPage() {
  const [v, set, reset] = useFormState(EMPTY);

  const { errors: err, distanceResult, hrResult, outsideStudy: flagged } = evaluateEnergyForm(v);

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
      invalid={Object.values(err).some(Boolean)}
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
              reserveMessage={t.errors.weight}
            />
            {v.mode === 'distance' ? (
              <Field
                label={t.distance}
                inputMode="decimal"
                value={v.distance}
                onChange={(x) => set({ distance: x })}
                error={err.distance ? t.errors.distance : null}
                reserveMessage={t.errors.distance}
              />
            ) : (
              <Field
                label={t.age}
                inputMode="numeric"
                value={v.age}
                onChange={(x) => set({ age: x })}
                error={err.age ? t.errors.age : null}
                reserveMessage={t.errors.age}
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
              reserveMessage={t.errors.hr}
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
            reserveMessage={t.errors.duration}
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
