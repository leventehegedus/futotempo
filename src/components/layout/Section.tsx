import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  heading: ReactNode;
  /** Optional text right under the heading. */
  intro?: ReactNode;
  id?: string;
  className?: string;
  children?: ReactNode;
}

/** Page section with a large display heading that labels it for assistive technology. */
export function Section({ heading, intro, id, className, children }: Props) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} id={id} className={cn('flex flex-col gap-8', className)}>
      {intro ? (
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id={headingId} className="h2-display">
            {heading}
          </h2>
          {intro}
        </div>
      ) : (
        <h2 id={headingId} className="h2-display">
          {heading}
        </h2>
      )}
      {children}
    </section>
  );
}
