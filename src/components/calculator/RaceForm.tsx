import { useId, useState, type ClipboardEvent, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { hu } from '@/content/hu';
import { RACE_PRESETS, parseDuration } from '@/lib/pace';
import {
  CUSTOM,
  EMPTY_FORM,
  parseRaceForm,
  type Race,
  type RaceFormError,
  type RaceFormValues,
} from './schema';

interface Props {
  initial: RaceFormValues;
  onResult: (race: Race) => void;
  onClear: () => void;
  /** Show the "recent all-out race" advice under the buttons (default true). */
  advice?: boolean;
}

const TIME_FIELDS = ['hours', 'minutes', 'seconds'] as const;

export function RaceForm({ initial, onResult, onClear, advice = true }: Props) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<RaceFormError[]>([]);
  const set = (patch: Partial<RaceFormValues>) => setValues((v) => ({ ...v, ...patch }));

  const distanceError = errors.find((e) => e === 'customDistance' || e === 'distanceOutOfRange');
  const timeError = errors.includes('invalidTime');
  const resultError = errors.find((e) => e === 'tooSlow' || e === 'tooFast');

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseRaceForm(values);
    if (parsed.ok) {
      setErrors([]);
      onResult(parsed.race);
    } else {
      setErrors(parsed.errors);
    }
  }

  // Accept a pasted "mm:ss" or "h:mm:ss" in any time field.
  function paste(e: ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData('text');
    if (!text.includes(':')) return;
    const total = parseDuration(text);
    if (total === null) return;
    e.preventDefault();
    set({
      hours: total >= 3600 ? String(Math.floor(total / 3600)) : '',
      minutes: String(Math.floor((total % 3600) / 60)),
      seconds: String(total % 60).padStart(2, '0'),
    });
  }

  function clear() {
    setValues(EMPTY_FORM);
    setErrors([]);
    onClear();
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex h-full flex-col gap-5"
      aria-label="Versenyeredmény"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-distance`} className="text-sm font-medium">
          {hu.form.distance}
        </label>
        <Select value={values.presetId} onValueChange={(presetId) => set({ presetId })}>
          <SelectTrigger id={`${id}-distance`} aria-invalid={distanceError ? true : undefined}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[...RACE_PRESETS.map((p) => p.id), CUSTOM].map((pid) => (
              <SelectItem key={pid} value={pid}>
                {hu.distances[pid]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {values.presetId === CUSTOM && (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-km`} className="text-sm font-medium">
              {hu.form.customDistance}
            </label>
            <Input
              id={`${id}-km`}
              inputMode="decimal"
              autoComplete="off"
              placeholder={hu.form.customPlaceholder}
              value={values.customKm}
              onChange={(e) => set({ customKm: e.target.value })}
              aria-invalid={distanceError ? true : undefined}
              aria-describedby={distanceError ? `${id}-distance-error` : undefined}
            />
          </div>
        )}
        {distanceError && (
          <p id={`${id}-distance-error`} role="alert" className="text-sm font-medium text-alert">
            {hu.errors[distanceError]}
          </p>
        )}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{hu.form.time}</legend>
        <div className="grid grid-cols-3 gap-2">
          {TIME_FIELDS.map((field) => (
            <label key={field} className="relative block">
              <span className="sr-only">{hu.form[field]}</span>
              <Input
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={2}
                autoComplete="off"
                placeholder={field === 'hours' ? '0' : '00'}
                value={values[field]}
                onChange={(e) => set({ [field]: e.target.value.replace(/\D/g, '') })}
                onPaste={paste}
                aria-invalid={timeError ? true : undefined}
                aria-describedby={`${id}-time-hint${timeError ? ` ${id}-time-error` : ''}`}
                className="pr-11 pl-4 font-mono tabular-nums"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-muted"
              >
                {hu.form[field]}
              </span>
            </label>
          ))}
        </div>
        <p id={`${id}-time-hint`} className="text-sm text-muted">
          {hu.form.pasteHint}
        </p>
        {timeError && (
          <p id={`${id}-time-error`} role="alert" className="text-sm font-medium text-alert">
            {hu.errors.invalidTime}
          </p>
        )}
      </fieldset>

      {resultError && (
        <p
          role="alert"
          className="rounded-[var(--radius-block)] bg-paper p-4 text-sm font-medium text-alert"
        >
          {hu.errors[resultError]}
        </p>
      )}

      {/* mt-auto: in a stretched card the buttons sit at the bottom, level with siblings. */}
      <div className="mt-auto flex flex-wrap items-center gap-3">
        <Button type="submit" className="grow sm:grow-0">
          {hu.form.submit}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={clear}>
          {hu.form.clear}
        </Button>
      </div>
      {advice && <p className="text-sm text-muted">{hu.form.advice}</p>}
    </form>
  );
}
