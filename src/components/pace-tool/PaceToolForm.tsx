import { useId } from 'react';
import { FormActions } from '@/components/ui/form-actions';
import { Input } from '@/components/ui/input';
import { hu } from '@/content/hu';
import { FINISH_DISTANCES, formatKm, type PaceResult } from '@/lib/pace';
import { cn } from '@/lib/utils';
import {
  SOLVE_ORDER,
  editField,
  fieldOrder,
  formatCalculated,
  invalidFields,
  setSolve,
  type PaceToolState,
} from './state';

interface Props {
  state: PaceToolState;
  result: PaceResult | null;
  onChange: (s: PaceToolState) => void;
  onClear: () => void;
  /** "Számold ki": the result is already live, this only brings it into view. */
  onSubmit: () => void;
}

const LONGEST_ERROR = Object.values(hu.paceTool.errors).reduce((a, b) =>
  b.length > a.length ? b : a,
);

export function PaceToolForm({ state, result, onChange, onClear, onSubmit }: Props) {
  const id = useId();
  const invalid = invalidFields(state);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      noValidate
      className="flex flex-col gap-5"
      aria-label={hu.tools.paceTool}
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="label-mono mb-2">{hu.paceTool.solveLabel}</legend>
        <div className="grid grid-cols-3 gap-1 rounded-none border border-input p-1">
          {SOLVE_ORDER.map((f) => (
            <label
              key={f}
              className={cn(
                'cursor-pointer rounded-none py-2 text-center text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                state.solve === f ? 'bg-ink text-white' : 'hover:bg-paper',
              )}
            >
              <input
                type="radio"
                name={`${id}-solve`}
                value={f}
                checked={state.solve === f}
                onChange={() => onChange(setSolve(state, f))}
                className="sr-only"
              />
              {hu.paceTool.solve[f]}
            </label>
          ))}
        </div>
      </fieldset>

      {fieldOrder(state.solve).map((f) => {
        const calculated = state.solve === f;
        const bad = invalid.includes(f);
        const value = calculated ? (result ? formatCalculated(f, result) : '') : state.values[f];
        return (
          <div key={f} className="flex flex-col gap-2">
            <label htmlFor={`${id}-${f}`} className="label-mono flex items-center gap-2">
              {hu.paceTool.fields[f]}
              {calculated && (
                <span className="rounded-none bg-ink px-2.5 py-0.5 text-xs text-white">
                  {hu.paceTool.calculated}
                </span>
              )}
            </label>
            <Input
              id={`${id}-${f}`}
              // time and pace need ':', which numeric keypads lack
              inputMode={f === 'distance' ? 'decimal' : 'text'}
              autoComplete="off"
              placeholder={calculated ? '' : hu.paceTool.placeholders[f]}
              value={value}
              readOnly={calculated}
              onChange={(e) => onChange(editField(state, f, e.target.value))}
              aria-invalid={bad ? true : undefined}
              aria-describedby={bad ? `${id}-${f}-err` : calculated ? `${id}-calc-hint` : undefined}
              className={cn(
                'font-sans tabular-nums',
                calculated && 'cursor-default border-dashed border-ink/50 bg-card',
              )}
            />
            {/* One slot as tall as the longest error, shared by the error and the "calculated" hint,
                so neither an error nor a solve-mode switch resizes the card (and the hero photo). */}
            <div className="grid *:[grid-area:1/1]">
              <p aria-hidden="true" className="invisible text-sm font-medium">
                {LONGEST_ERROR}
              </p>
              {calculated && (
                <p id={`${id}-calc-hint`} className="text-xs text-muted">
                  {hu.paceTool.calculatedHint}
                </p>
              )}
              {bad && (
                <p id={`${id}-${f}-err`} role="alert" className="text-sm font-medium text-alert">
                  {hu.paceTool.errors[f]}
                </p>
              )}
            </div>
            {f === 'distance' && (
              // Hidden, not removed, when calculated: keeps the card (and hero photo) from resizing.
              <div
                role="group"
                aria-label={hu.paceTool.presets}
                className={cn('flex flex-wrap gap-1.5', calculated && 'invisible')}
              >
                {FINISH_DISTANCES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onChange(editField(state, 'distance', formatKm(d.km)))}
                    className="cursor-pointer rounded-none border border-input px-3 py-1.5 text-xs font-medium hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {hu.distances[d.id]}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <FormActions
        onClear={onClear}
        clearLabel={hu.paceTool.clear}
        submitDisabled={invalid.length > 0}
      />
    </form>
  );
}
