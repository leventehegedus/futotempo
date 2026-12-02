import { photos } from '@/assets/photos';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { windCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { formatDecimal } from '@/lib/format';
import { formatPace } from '@/lib/pace';
import { evaluateWindForm, type WindFormInput } from '@/lib/wind/form';

const EMPTY: WindFormInput = { pace: '', wind: '', direction: 'head' };

export default function WindPage() {
  const [v, set, reset] = useFormState(EMPTY);

  const { errors: err, result: r } = evaluateWindForm(v);
  const extraPct = r ? r.extraCostFraction * 100 : 0;

  return (
    <ToolPage
      photo={photos.dusk}
      title={t.title}
      titleLine1={t.titleLine1}
      titleLine2={t.titleLine2}
      lead={t.lead}
      help={t.help}
      sources={t.sources}
      onClear={reset}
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
            className="font-sans"
          />
          <Field
            label={t.wind}
            inputMode="decimal"
            value={v.wind}
            onChange={(wind) => set({ wind })}
            error={err.wind ? t.errors.wind : null}
          />
          <Segmented
            legend={t.direction}
            options={[
              { value: 'head', label: t.directions.head },
              { value: 'headQuarter', label: t.directions.headQuarter },
              { value: 'cross', label: t.directions.cross },
              { value: 'tailQuarter', label: t.directions.tailQuarter },
              { value: 'tail', label: t.directions.tail },
            ]}
            value={v.direction}
            onChange={(direction) => set({ direction })}
          />
        </div>
      }
    >
      {r && (
        <Section heading={t.resultsHeading}>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatTile label={t.equivalentPace} unit="/km">
              {formatPace(r.equivalentPaceSec)}
            </StatTile>
            <StatTile label={extraPct >= 0 ? t.harder : t.easier} unit="%">
              {formatDecimal(Math.abs(extraPct), 1)}
            </StatTile>
          </div>
          {v.direction === 'cross' && (
            <p className="max-w-2xl text-[15px] leading-relaxed">{t.noChange}</p>
          )}
        </Section>
      )}
    </ToolPage>
  );
}
