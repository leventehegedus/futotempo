import { useId, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { common } from '@/content/tools';

interface Props extends Omit<ComponentProps<typeof Input>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string | null;
  optional?: boolean;
  /** Longest error text this field can show: its space is kept free so an error does not change the height. */
  reserveMessage?: string;
  /** Longest hint text this slot can hold, for a field whose hint changes: keeps the height. */
  reserveHint?: string;
}

/** Labelled pill input with optional hint and error. */
export function Field({
  label,
  value,
  onChange,
  hint,
  error,
  optional,
  reserveMessage,
  reserveHint,
  ...rest
}: Props) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : '';
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="label-mono">
        {label}
        {optional && <span className="font-normal text-muted"> ({common.optional})</span>}
      </label>
      <Input
        id={id}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...rest}
      />
      {/* The error takes the hint's place. With reserveMessage a hidden copy of the error sits in
          the same grid cell, so the slot is as tall as the error at any width and showing it
          does not resize the card (and the hero photo behind it). */}
      {(hint || error || reserveMessage || reserveHint) && (
        <div className="grid *:[grid-area:1/1]">
          {reserveMessage && (
            <p aria-hidden="true" className="invisible text-sm font-medium">
              {reserveMessage}
            </p>
          )}
          {reserveHint && (
            <p aria-hidden="true" className="invisible text-xs">
              {reserveHint}
            </p>
          )}
          {error ? (
            <p id={`${id}-err`} role="alert" className="text-sm font-medium text-alert">
              {error}
            </p>
          ) : (
            hint && (
              <p id={`${id}-hint`} className="text-xs text-muted">
                {hint}
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
}
