import { TrendingDown, TrendingUp } from 'lucide-react';
import { photos } from '@/assets/photos';
import { Photo } from '@/components/layout/Photo';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { Notice } from '@/components/ui/notice';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { gradientCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { formatDecimal, formatNumber } from '@/lib/format';
import { evaluateGradientForm, type GradientFormInput } from '@/lib/gradient/form';
import { formatPace } from '@/lib/pace';

const EMPTY: GradientFormInput = { pace: '', mode: 'elevation', elevation: '', gradient: '' };

export default function GradientPage() {
  const [v, set, reset] = useFormState(EMPTY);

  const { errors: err, result: r } = evaluateGradientForm(v);
  const extraPct = r ? r.extraCostFraction * 100 : 0;
  const harder = extraPct >= 0;
  const byElevation = v.mode === 'elevation';

  return (
    <ToolPage
      photo={photos.street}
      title={t.title}
      titleLine1={t.titleLine1}
      titleLine2={t.titleLine2}
      lead={t.lead}
      help={t.help}
      sources={t.sources}
      onClear={reset}
      invalid={Object.values(err).some(Boolean)}
      announce={r ? `${t.equivalentPace}: ${formatPace(r.equivalentPaceSec)} /km` : ''}
      form={
        <div className="flex flex-col gap-5">
          <Field
            label={t.pace}
            inputMode="numeric"
            placeholder={t.pacePlaceholder}
            value={v.pace}
            onChange={(pace) => set({ pace })}
            error={err.pace ? t.errors.pace : null}
            reserveMessage={t.errors.pace}
            hint={t.paceHint}
            className="font-sans"
          />
          <Segmented
            legend={t.mode}
            options={[
              { value: 'elevation', label: t.modes.elevation },
              { value: 'slope', label: t.modes.slope },
            ]}
            value={v.mode}
            onChange={(mode) => set({ mode })}
          />
          {/* Both slope fields reserve the longer hint, so switching modes keeps the form height. */}
          {/* No inputMode: the phone number pads have no minus sign, which downhill needs. */}
          {byElevation ? (
            <Field
              label={t.elevation}
              value={v.elevation}
              onChange={(elevation) => set({ elevation })}
              error={err.gradient ? t.errors.elevation : null}
              hint={t.elevationHint}
              reserveMessage={t.errors.elevation}
              reserveHint={t.elevationHint}
            />
          ) : (
            <Field
              label={t.gradient}
              value={v.gradient}
              onChange={(gradient) => set({ gradient })}
              error={err.gradient ? t.errors.gradient : null}
              hint={t.gradientHint}
              reserveMessage={t.errors.gradient}
              reserveHint={t.elevationHint}
            />
          )}
        </div>
      }
    >
      {r && (
        <Section heading={t.resultsHeading}>
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">{t.inputsHeading}</p>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 border-b border-border pb-6 text-sm">
              <div className="flex flex-col gap-1">
                <dt className="label-mono text-muted">{t.pace}</dt>
                <dd>{v.pace} /km</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="label-mono text-muted">{t.elevationShort}</dt>
                <dd>{formatNumber(r.elevationMPerKm, 1)} m/km</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="label-mono text-muted">{t.gradient}</dt>
                <dd>{formatNumber(r.gradientPct, 2)} %</dd>
              </div>
            </dl>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatTile label={t.equivalentPace} unit="/km">
              {formatPace(r.equivalentPaceSec)}
            </StatTile>
            <StatTile
              label={<strong className="font-semibold">{harder ? t.harder : t.easier}</strong>}
              unit="%"
              className={harder ? 'bg-orange/10 ring-1 ring-inset ring-orange/30' : undefined}
            >
              <span className="inline-flex items-center gap-2">
                {harder ? (
                  <TrendingUp className="size-6 text-orange" aria-hidden="true" />
                ) : (
                  <TrendingDown className="size-6 text-muted" aria-hidden="true" />
                )}
                {formatDecimal(Math.abs(extraPct), 1)}
              </span>
            </StatTile>
          </div>
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:gap-12">
            <div className="flex max-w-2xl flex-col gap-6">
              <Notice tone="outline">{t.hypothetical}</Notice>
              <p className="text-[15px] leading-relaxed">{t.resultExplanation}</p>
            </div>
            <Photo src={photos.hill} className="aspect-[4/5] self-start" />
          </div>
        </Section>
      )}
    </ToolPage>
  );
}
