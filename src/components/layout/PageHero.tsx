import type { ReactNode } from 'react';
import type { PhotoSource } from '@/assets/photos';
import { cn } from '@/lib/utils';
import { HeroTitle } from './HeroTitle';
import { HeroPhoto } from './Photo';

interface Props {
  titleLine1: string;
  titleLine2: string;
  /** Decorative background photo. */
  photo?: PhotoSource;
  /** Text under the headline (lead, notes). */
  children?: ReactNode;
  /** Content of the light card on the right, usually the form. */
  card?: ReactNode;
  id?: string;
  className?: string;
}

/** Dark hero band with headline on the left and a light card on the right. */
export function PageHero({ titleLine1, titleLine2, photo, children, card, id, className }: Props) {
  return (
    <section id={id} className={cn('surface-dark relative isolate bg-ink text-paper', className)}>
      {photo && <HeroPhoto src={photo} />}
      <div className="container-page grid items-start gap-8 py-10 md:py-20 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-5 lg:col-span-7 lg:pt-6">
          <HeroTitle line1={titleLine1} line2={titleLine2} />
          {children}
        </div>
        {card && (
          <div className="surface-light plus-corners rounded-[var(--radius-block)] bg-paper p-5 text-ink sm:p-7 lg:col-span-5">
            {card}
          </div>
        )}
      </div>
    </section>
  );
}
