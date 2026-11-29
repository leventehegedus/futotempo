import * as React from 'react';
import { cn } from '@/lib/utils';

// shadcn/ui Input, restyled: pill shape, thin translucent ink border.
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-12 w-full min-w-0 rounded-full border border-input bg-transparent px-5 text-base text-ink transition-colors outline-none placeholder:text-muted focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-alert disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
