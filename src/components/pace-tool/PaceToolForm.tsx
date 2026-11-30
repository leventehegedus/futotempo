import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { hu } from '@/content/hu';
import { FINISH_DISTANCES, formatKm, type PaceResult } from '@/lib/pace';
import { cn } from '@/lib/utils';
import {
  FIELDS,
  editField,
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
        <legend className="mb-2 text-sm font-medium">{hu.paceTool.solveLabel}</legend>
        <div className="grid grid-cols-3 gap-1 rounded-full border border-input p-1">
          {FIELDS.map((f) => (
            <label
              key={f}
              className={cn(
                'cursor-pointer rounded-full py-2 text-center text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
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

      {FIELDS.map((f) => {
        const calculated = state.solve === f;
        const bad = invalid.includes(f);
        const value = calculated ? (result ? formatCalculated(f, result) : '') : state.values[f];
        return (
          <div key={f} className="flex flex-col gap-2">
            <label htmlFor={`${id}-${f}`} className="flex items-center gap-2 text-sm font-medium">
              {hu.paceTool.fields[f]}
              {calculated && (
                <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs text-white">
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
              onChange={(e) => onChange(editField(state, f, e.target.value))}
              aria-invalid={bad ? true : undefined}
              aria-describedby={bad ? `${id}-${f}-err` : calculated ? `${id}-calc-hint` : undefined}
              className={cn(
                'font-mono tabular-nums',
                calculated && 'border-dashed border-ink/50 bg-paper',
              )}
            />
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
            {f === 'distance' && (
              <div role="group" aria-label={hu.paceTool.presets} className="flex flex-wrap gap-1.5">
                {FINISH_DISTANCES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onChange(editField(state, 'distance', formatKm(d.km)))}
                    className="cursor-pointer rounded-full border border-input px-3 py-1.5 text-xs font-medium hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {hu.distances[d.id]}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" className="grow sm:grow-0">
          {hu.form.submit}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          {hu.paceTool.clear}
        </Button>
      </div>
    </form>
  );
}
