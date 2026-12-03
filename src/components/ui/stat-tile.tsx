import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  label: ReactNode;
  unit?: string;
  note?: string;
  /** Render as a dt/dd pair, for use inside a <dl>. */
  definition?: boolean;
  className?: string;
  children: ReactNode;
}

/** Rounded tile with a small label and a large value. */
export function StatTile({ label, unit, note, definition, className, children }: Props) {
  const Label = definition ? 'dt' : 'span';
  const Value = definition ? 'dd' : 'span';
  return (
    <div
      className={cn(
        'reveal flex flex-col gap-2 rounded-[var(--radius-block)] bg-card p-5 transition-transform duration-300 ease-out hover:-translate-y-0.5 md:p-6',
        className,
      )}
    >
      <Label className="label-mono">{label}</Label>
      <Value className="font-display text-3xl leading-tight tracking-[-0.04em] tabular-nums lg:text-4xl">
        {children}
        {unit && (
          <span className="ml-1.5 font-sans text-sm tracking-normal text-muted">{unit}</span>
        )}
      </Value>
      {note && <p className="text-sm leading-relaxed">{note}</p>}
    </div>
  );
}
