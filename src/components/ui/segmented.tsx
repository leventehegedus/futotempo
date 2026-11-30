import { useId } from 'react';
import { cn } from '@/lib/utils';

interface Props<T extends string | number> {
  legend: string;
  /** Hide the legend visually (still read by screen readers). */
  hideLegend?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}

/** Pill-shaped radio group (native radios, so arrow keys work). */
export function Segmented<T extends string | number>({
  legend,
  hideLegend,
  options,
  value,
  onChange,
  className,
}: Props<T>) {
  const name = useId();
  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      <legend className={cn('mb-2 text-sm font-medium', hideLegend && 'sr-only')}>{legend}</legend>
      <div
        className="grid gap-1 rounded-full border border-input p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'cursor-pointer rounded-full px-3 py-2 text-center text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
              value === o.value ? 'bg-ink text-white' : 'hover:bg-paper',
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
