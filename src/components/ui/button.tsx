import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

// shadcn/ui Button, restyled: square, mono uppercase; primary is an orange block with an arrow cell.
const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none font-mono text-xs tracking-[0.02em] whitespace-nowrap uppercase transition-[color,background-color,transform] duration-150 outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-4',
  {
    variants: {
      variant: {
        default: 'btn-arrow bg-orange text-ink hover:bg-ink hover:text-paper',
        secondary: 'bg-stone text-ink hover:bg-ink hover:text-paper',
        outline: 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper',
        ghost: 'text-ink hover:bg-card',
        link: 'text-ink underline underline-offset-4 hover:no-underline',
      },
      size: {
        default: 'h-12 px-6',
        sm: 'h-10 px-4',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- shadcn pattern: variants shared with links
export { Button, buttonVariants };
