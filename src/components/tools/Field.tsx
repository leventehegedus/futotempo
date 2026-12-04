import { useId, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { common } from '@/content/tools';
import { cn } from '@/lib/utils';

interface Props extends Omit<ComponentProps<typeof Input>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string | null;
  optional?: boolean;
  /** Keep room for a two-line message so showing an error does not change the height. */
  reserveMessage?: boolean;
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
      {/* The error takes the hint's place; with reserveMessage the slot keeps two lines free
          so an error does not resize the card (and the hero photo behind it). */}
      {(hint || error || reserveMessage) && (
        <div className={cn(reserveMessage && 'min-h-10')}>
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
