import { useId } from 'react';
import { cn } from '@/lib/utils';

interface Props<T extends string | number> {
  legend: string;
  /** Hide the legend visually (still read by screen readers). */
  hideLegend?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  /**
   * `block`: legend above, options fill the width (forms).
   * `inline`: legend beside, compact options sized to their label (toolbars).
   */
  variant?: 'block' | 'inline';
  className?: string;
}

const styles = {
  block: {
    fieldset: 'flex flex-col gap-2',
    group: 'grid gap-1',
    item: 'px-3 py-2 text-center transition-colors',
    idle: 'hover:bg-paper',
  },
  inline: {
    fieldset: 'flex items-center gap-3',
    group: 'flex gap-1',
    item: 'px-4 py-1.5',
    idle: 'hover:bg-card',
  },
} as const;

/** Pill-shaped radio group (native radios, so arrow keys work). */
export function Segmented<T extends string | number>({
  legend,
  hideLegend,
  options,
  value,
  onChange,
  variant = 'block',
  className,
}: Props<T>) {
  const name = useId();
  const s = styles[variant];
  return (
    <fieldset className={cn(s.fieldset, className)}>
      {variant === 'block' ? (
        <legend className={cn('label-mono mb-2', hideLegend && 'sr-only')}>{legend}</legend>
      ) : (
        <>
          {/* A legend cannot sit inline in a flex row; show a twin span and keep the legend for AT. */}
          <legend className="sr-only">{legend}</legend>
          {!hideLegend && (
            <span aria-hidden="true" className="text-sm font-medium">
              {legend}
            </span>
          )}
        </>
      )}
      <div
        className={cn(s.group, 'rounded-none border border-input p-1')}
        style={
          variant === 'block'
            ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'cursor-pointer rounded-none text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
              s.item,
              value === o.value ? 'bg-ink text-white' : s.idle,
            )}
          >
            <input
              type="radio"
              name={name}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
