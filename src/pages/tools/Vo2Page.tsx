import { useState, type ReactNode } from 'react';
import { RaceForm } from '@/components/calculator/RaceForm';
import { EMPTY_FORM, type Race } from '@/components/calculator/schema';
import { Field } from '@/components/tools/Field';
import { photos } from '@/assets/photos';
import { ToolPage } from '@/components/tools/ToolPage';
import { Button } from '@/components/ui/button';
import { hu } from '@/content/hu';
import { common, vo2Copy as t } from '@/content/tools';
import { assessResult, formatScore } from '@/lib/pace';
import { parseNumber } from '@/lib/parse';
import { VO2_LIMITS, cooperVo2, uthVo2 } from '@/lib/vo2max';

const EMPTY = { cooper: '', max: '', rest: '' };
const inRange = (v: number | null, r: { min: number; max: number }) =>
  v !== null && v >= r.min && v <= r.max;
const fmt = (v: number) => v.toFixed(1).replace('.', ',');

export default function Vo2Page() {
  const [v, setV] = useState(EMPTY);
  const [race, setRace] = useState<Race | null>(null);
  const set = (patch: Partial<typeof EMPTY>) => setV((s) => ({ ...s, ...patch }));

  const metres = parseNumber(v.cooper);
  const cooperErr = v.cooper !== '' && !inRange(metres, VO2_LIMITS.cooperMetres);
  const cooper = v.cooper !== '' && !cooperErr && metres !== null ? cooperVo2(metres) : null;

  const max = parseNumber(v.max);
  const rest = parseNumber(v.rest);
  const maxErr = v.max !== '' && !inRange(max, VO2_LIMITS.hrMax);
  const restErr = v.rest !== '' && !inRange(rest, VO2_LIMITS.hrRest);
  const orderErr = !maxErr && !restErr && max !== null && rest !== null && rest >= max;
  const uth =
    max !== null && rest !== null && !maxErr && !restErr && !orderErr ? uthVo2(max, rest) : null;

  const raceScore = race ? assessResult(race.metres, race.seconds).score : undefined;

  return (
    <ToolPage
      photo={photos.pair}
      title={t.title}
      titleLine1={t.titleLine1}
      titleLine2={t.titleLine2}
      lead={t.lead}
      help={t.help}
      sources={t.sources}
    >
      <div className="grid gap-8 lg:grid-flow-col lg:grid-cols-3 lg:grid-rows-[auto_1fr_auto_auto]">
        <MethodCard
          heading={t.cooper.heading}
          onClear={() => set({ cooper: '' })}
          intro={t.cooper.intro}
          limits={[t.cooper.limits]}
          result={cooper}
        >
          <Field
            label={t.cooper.metres}
            inputMode="numeric"
            value={v.cooper}
            onChange={(x) => set({ cooper: x })}
            error={cooperErr ? t.cooper.error : null}
          />
        </MethodCard>

        <MethodCard
          heading={t.uth.heading}
          onClear={() => set({ max: '', rest: '' })}
          intro={t.uth.intro}
          limits={[t.uth.limits, t.uth.safety]}
          result={uth}
        >
          <Field
            label={t.uth.max}
            inputMode="numeric"
            value={v.max}
            onChange={(x) => set({ max: x })}
            error={maxErr ? t.uth.errors.max : null}
          />
          <Field
            label={t.uth.rest}
            inputMode="numeric"
            value={v.rest}
            onChange={(x) => set({ rest: x })}
            error={restErr ? t.uth.errors.rest : orderErr ? t.uth.errors.order : null}
          />
        </MethodCard>

        <MethodCard
          heading={t.race.heading}
          intro={t.race.intro}
          limits={[t.race.limits, hu.form.advice]}
          result={raceScore ?? null}
          resultLabel={t.race.label}
          formatResult={formatScore}
        >
          <RaceForm
            advice={false}
            initial={EMPTY_FORM}
            onResult={setRace}
            onClear={() => setRace(null)}
          />
        </MethodCard>
      </div>
    </ToolPage>
  );
}

/**
 * One method. Rows (header, inputs, result, limits) share the parent grid on wide screens,
 * so the three cards line up. With onClear the card has its own "Számold ki" form;
 * without it the children bring their own (the race form).
 */
function MethodCard(p: {
  heading: string;
  intro: string;
  limits: string[];
  result: number | null;
  resultLabel?: string;
  formatResult?: (v: number) => string;
  onClear?: () => void;
  children: ReactNode;
}) {
  const [shown, setShown] = useState(!p.onClear);
  return (
    <section
      aria-label={p.heading}
      className="plus-corners reveal flex min-w-0 flex-col gap-5 rounded-[var(--radius-block)] bg-card p-6 md:p-7 lg:row-span-4 lg:grid lg:grid-rows-subgrid"
    >
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl hyphens-auto">{p.heading}</h2>
        <p className="text-[15px] leading-relaxed">{p.intro}</p>
      </header>
      {p.onClear ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setShown(true);
          }}
          className="flex h-full flex-col gap-5"
        >
          {p.children}
          <div className="mt-auto flex flex-wrap items-center gap-3">
            <Button type="submit" className="grow sm:grow-0">
              {hu.form.submit}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setShown(false);
                p.onClear?.();
              }}
            >
              {common.clear}
            </Button>
          </div>
        </form>
      ) : (
        <div className="h-full">{p.children}</div>
      )}
      <div
        aria-live="polite"
        className="flex min-h-24 flex-col justify-end gap-1 border-t border-ink/30 pt-4"
      >
        {shown && p.result !== null && (
          <>
            {p.resultLabel && <span className="label-mono">{p.resultLabel}</span>}
            <span className="font-display text-6xl leading-none tracking-[-0.02em] tabular-nums">
              {(p.formatResult ?? fmt)(p.result)}
              <span className="ml-1.5 font-sans text-sm tracking-normal text-muted">{t.unit}</span>
            </span>
          </>
        )}
      </div>
      <div className="flex flex-col gap-2 text-sm leading-relaxed">
        {p.limits.map((l) => (
          <p key={l}>{l}</p>
        ))}
        <p className="text-muted">{common.noMedical}</p>
      </div>
    </section>
  );
}
