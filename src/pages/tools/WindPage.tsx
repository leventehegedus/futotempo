import { useId } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { photos } from '@/assets/photos';
import { Section } from '@/components/layout/Section';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { WindDial } from '@/components/tools/WindDial';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatTile } from '@/components/ui/stat-tile';
import { windCopy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { formatDecimal } from '@/lib/format';
import { formatPace } from '@/lib/pace';
import { evaluateWindForm, type WindFormInput } from '@/lib/wind/form';
import { DEFAULT_WEIGHT_KG, directionCategory, TERRAIN_ALPHA, type Terrain } from '@/lib/wind';

const EMPTY: WindFormInput = { pace: '', weight: '', wind: '', angleDeg: 0, terrain: 'suburbs' };
const TERRAINS = Object.keys(TERRAIN_ALPHA) as Terrain[];

export default function WindPage() {
  const id = useId();
  const [v, set, reset] = useFormState(EMPTY);

  const { errors: err, result: r } = evaluateWindForm(v);
  const extraPct = r ? r.extraCostFraction * 100 : 0;
  const harder = extraPct >= 0;
  const category = directionCategory(v.angleDeg);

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
            className="font-sans"
          />
          <Field
            label={t.weight}
            inputMode="decimal"
            optional
            placeholder={String(DEFAULT_WEIGHT_KG)}
            value={v.weight}
            onChange={(weight) => set({ weight })}
            error={err.weight ? t.errors.weight : null}
            reserveMessage={t.errors.weight}
            hint={t.weightHint}
          />
          <Field
            label={t.wind}
            inputMode="decimal"
            value={v.wind}
            onChange={(wind) => set({ wind })}
            error={err.wind ? t.errors.wind : null}
            reserveMessage={t.errors.wind}
          />
          <WindDial
            label={t.direction}
            valueDeg={v.angleDeg}
            onChange={(angleDeg) => set({ angleDeg })}
            className="self-center py-2"
          />
          <p className="-mt-3 self-center text-sm text-muted">{t.directionCategories[category]}</p>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-terrain`} className="label-mono">
              {t.terrain}
            </label>
            <Select
              value={v.terrain}
              onValueChange={(terrain) => set({ terrain: terrain as Terrain })}
            >
              <SelectTrigger id={`${id}-terrain`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TERRAINS.map((terrain) => (
                  <SelectItem key={terrain} value={terrain}>
                    {t.terrains[terrain]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted">{t.terrainHint}</p>
          </div>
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
                <dt className="label-mono text-muted">{t.weight}</dt>
                <dd>{v.weight.trim() === '' ? DEFAULT_WEIGHT_KG : v.weight} kg</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="label-mono text-muted">{t.wind}</dt>
                <dd>{v.wind} km/h</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="label-mono text-muted">{t.directionShort}</dt>
                <dd>
                  {v.angleDeg}° · {t.directionCategories[category]}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="label-mono text-muted">{t.terrain}</dt>
                <dd>{t.terrains[v.terrain]}</dd>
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
          <p className="max-w-2xl text-[15px] leading-relaxed">{t.resultExplanation}</p>
          {category === 'cross' && (
            <p className="max-w-2xl text-[15px] leading-relaxed">{t.noChange}</p>
          )}
        </Section>
      )}
    </ToolPage>
  );
}
