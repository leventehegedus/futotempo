import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const tones = {
  stone: 'bg-stone font-medium',
  dark: 'bg-ink font-medium text-paper',
  outline: 'border border-ink/30 text-[15px] leading-relaxed',
  dashed: 'border border-dashed border-ink/30 text-[15px]',
} as const;

interface Props {
  tone?: keyof typeof tones;
  /** Announce changes politely (warnings that appear after input). */
  status?: boolean;
  className?: string;
  children: ReactNode;
}

/** Rounded message block for warnings and notes. */
export function Notice({ tone = 'stone', status, className, children }: Props) {
  return (
    <p
      role={status ? 'status' : undefined}
      className={cn('rounded-[var(--radius-block)] p-5', tones[tone], className)}
    >
      {children}
    </p>
  );
}
