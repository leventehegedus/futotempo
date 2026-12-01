import { useState, type ReactNode } from 'react';
import { photos } from '@/assets/photos';
import { Field } from '@/components/tools/Field';
import { ToolPage } from '@/components/tools/ToolPage';
import { FormActions } from '@/components/ui/form-actions';
import { common, vo2Copy as t } from '@/content/tools';
import { useFormState } from '@/hooks/useFormState';
import { formatDecimal } from '@/lib/format';
import { invalidInput, parseNumber } from '@/lib/parse';
import { VO2_LIMITS, cooperVo2, uthVo2 } from '@/lib/vo2max';

const EMPTY = { cooper: '', max: '', rest: '' };

export default function Vo2Page() {
  const [v, set] = useFormState(EMPTY);

  const metres = parseNumber(v.cooper);
  const cooperErr = invalidInput(v.cooper, metres, VO2_LIMITS.cooperMetres);
  const cooper = v.cooper !== '' && !cooperErr && metres !== null ? cooperVo2(metres) : null;

  const max = parseNumber(v.max);
  const rest = parseNumber(v.rest);
  const maxErr = invalidInput(v.max, max, VO2_LIMITS.hrMax);
  const restErr = invalidInput(v.rest, rest, VO2_LIMITS.hrRest);
  const orderErr = !maxErr && !restErr && max !== null && rest !== null && rest >= max;
  const uth =
    max !== null && rest !== null && !maxErr && !restErr && !orderErr ? uthVo2(max, rest) : null;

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
      <div className="grid gap-8 lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto_auto]">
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
      </div>
    </ToolPage>
  );
}

/**
 * One method with its own "Számold ki" form. Rows (header, inputs, result, limits) share the
 * parent grid on wide screens, so the cards line up.
 */
function MethodCard(p: {
  heading: string;
  intro: string;
  limits: string[];
  result: number | null;
  onClear: () => void;
  children: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  return (
    <section
      aria-label={p.heading}
      className="plus-corners reveal flex min-w-0 flex-col gap-5 rounded-[var(--radius-block)] bg-card p-6 md:p-7 lg:row-span-4 lg:grid lg:grid-rows-subgrid"
    >
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl hyphens-auto">{p.heading}</h2>
        <p className="text-[15px] leading-relaxed">{p.intro}</p>
      </header>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setShown(true);
        }}
        className="flex h-full flex-col gap-5"
      >
        {p.children}
        <FormActions
          className="mt-auto flex flex-wrap items-center gap-3"
          onClear={() => {
            setShown(false);
            p.onClear();
          }}
        />
      </form>
      <div
        aria-live="polite"
        className="flex min-h-24 flex-col justify-end gap-1 border-t border-ink/30 pt-4"
      >
        {shown && p.result !== null && (
          <span className="font-display text-6xl leading-none tracking-[-0.02em] tabular-nums">
            {formatDecimal(p.result, 1)}
            <span className="ml-1.5 font-sans text-sm tracking-normal text-muted">{t.unit}</span>
          </span>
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
