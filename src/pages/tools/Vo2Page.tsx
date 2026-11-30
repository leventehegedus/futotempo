import { useState, type ReactNode } from 'react';
import { RaceForm } from '@/components/calculator/RaceForm';
import { EMPTY_FORM, type Race } from '@/components/calculator/schema';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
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
  // Remount the race form on "Törlés" so its own fields clear too.
  const [raceKey, setRaceKey] = useState(0);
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
      title={t.title}
      titleLine1={t.titleLine1}
      titleLine2={t.titleLine2}
      lead={t.lead}
      help={t.help}
      sources={t.sources}
      onClear={() => {
        setV(EMPTY);
        setRace(null);
        setRaceKey((k) => k + 1);
      }}
      form={<p className="text-[15px] leading-relaxed">{t.separate}</p>}
    >
      <div className="grid gap-3 lg:grid-cols-3">
        <MethodCard
          index="01"
          heading={t.cooper.heading}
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
          index="02"
          heading={t.uth.heading}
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
          index="03"
          heading={t.race.heading}
          intro={t.race.intro}
          limits={[t.race.limits]}
          result={raceScore ?? null}
          resultLabel={t.race.label}
          formatResult={formatScore}
        >
          <RaceForm
            key={raceKey}
            initial={EMPTY_FORM}
            onResult={setRace}
            onClear={() => setRace(null)}
          />
        </MethodCard>
      </div>
    </ToolPage>
  );
}

function MethodCard(p: {
  index: string;
  heading: string;
  intro: string;
  limits: string[];
  result: number | null;
  resultLabel?: string;
  formatResult?: (v: number) => string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={p.heading}
      className="flex flex-col gap-5 rounded-[var(--radius-block)] bg-card p-6 md:p-7"
    >
      <header className="flex flex-col gap-2">
        <span className="font-mono text-sm text-muted">{p.index}</span>
        <h2 className="text-3xl">{p.heading}</h2>
        <p className="text-[15px] leading-relaxed">{p.intro}</p>
      </header>
      {p.children}
      <div
        aria-live="polite"
        className="flex min-h-24 flex-col justify-end gap-1 border-t border-ink/30 pt-4"
      >
        {p.result !== null && (
          <>
            {p.resultLabel && <span className="text-sm font-medium">{p.resultLabel}</span>}
            <span className="font-serif text-6xl leading-none tracking-[-0.02em] tabular-nums">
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
