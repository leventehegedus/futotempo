import { useId } from 'react';
import { photos } from '@/assets/photos';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { WindDial } from '@/components/tools/WindDial';
import { StatTile } from '@/components/ui/stat-tile';
import { windCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { formatDecimal } from '@/lib/format';
import { formatPace } from '@/lib/pace';
import { evaluateWindForm, type WindFormInput } from '@/lib/wind/form';
import { TERRAIN_ALPHA, type Terrain } from '@/lib/wind';

const EMPTY: WindFormInput = { pace: '', wind: '', angleDeg: 0, terrain: 'suburban' };
const TERRAINS = Object.keys(TERRAIN_ALPHA) as Terrain[];

export default function WindPage() {
  const id = useId();
  const [v, set, reset] = useFormState(EMPTY);

  const { errors: err, result: r } = evaluateWindForm(v);
  const extraPct = r ? r.extraCostFraction * 100 : 0;
  const isCross = v.angleDeg % 180 === 90;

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
          <WindDial
            label={t.direction}
            valueDeg={v.angleDeg}
            onChange={(angleDeg) => set({ angleDeg })}
            className="self-center py-2"
          />
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-terrain`} className="label-mono">
              {t.terrain}
            </label>
            <select
              id={`${id}-terrain`}
              value={v.terrain}
              onChange={(e) => set({ terrain: e.target.value as Terrain })}
              className="h-12 w-full cursor-pointer rounded-none border border-input bg-transparent px-5 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {TERRAINS.map((terrain) => (
                <option key={terrain} value={terrain}>
                  {t.terrains[terrain]}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted">{t.terrainHint}</p>
          </div>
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
          {isCross && <p className="max-w-2xl text-[15px] leading-relaxed">{t.noChange}</p>}
        </Section>
      )}
    </ToolPage>
  );
}
