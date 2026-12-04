import { useRef, useState, type ReactNode } from 'react';
import type { PhotoSource } from '@/assets/photos';
import { NumberedList } from '@/components/layout/NumberedList';
import { PageHero } from '@/components/layout/PageHero';
import { SourceList } from '@/components/layout/SourceList';
import { FormActions } from '@/components/ui/form-actions';
import { DISCLAIMER } from '@/content/hu';
import { common } from '@/content/tools';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

interface Props {
  title: string;
  titleLine1: string;
  titleLine2: string;
  lead: string;
  /** Hero form. Without it the page has no hero card and no "Számold ki" step. */
  form?: ReactNode;
  onClear?: () => void;
  /** True while any form input is invalid; disables "Számold ki". */
  invalid?: boolean;
  children?: ReactNode;
  help: readonly string[];
  /** Short summary announced to screen readers when it changes. */
  announce?: string;
  sources: readonly { label: string; href: string | null }[];
  /** Decorative hero background photo. */
  photo?: PhotoSource;
}

/** Shared layout for the release 2 tool pages: hero with form, results, help, sources, coach. */
export function ToolPage(p: Props) {
  // Results stay hidden until the first "Számold ki"; after that they follow the inputs.
  const [shown, setShown] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  useDocumentTitle(p.title);

  return (
    <>
      <PageHero
        photo={p.photo}
        titleLine1={p.titleLine1}
        titleLine2={p.titleLine2}
        card={
          p.form && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                setShown(true);
                requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }));
              }}
              className="flex flex-col gap-5"
            >
              {p.form}
              <FormActions
                submitDisabled={p.invalid}
                onClear={() => {
                  setShown(false);
                  p.onClear?.();
                }}
              />
            </form>
          )
        }
      >
        <p className="max-w-xl text-base leading-relaxed md:text-lg">{p.lead}</p>
        <p className="max-w-xl text-sm text-paper/75">{common.notStored}</p>
      </PageHero>

      <div className="container-page flex flex-col gap-16 pt-16 pb-20 md:gap-24 md:pt-24 md:pb-32">
        <div aria-live="polite" className="sr-only">
          {(shown || !p.form) && p.announce}
        </div>
        {(shown || !p.form) && (
          <div ref={resultsRef} className="flex scroll-mt-6 flex-col gap-16 md:gap-24">
            {p.children}
          </div>
        )}
        <p className="font-medium">{DISCLAIMER}</p>
        <section aria-labelledby="tool-help" className="grid gap-10 lg:grid-cols-12">
          <h2 id="tool-help" className="h2-display lg:col-span-4">
            {common.helpHeading}
          </h2>
          <div className="flex flex-col gap-8 lg:col-span-8">
            <NumberedList items={p.help} />
            <SourceList heading={common.sourcesLabel} sources={p.sources} />
          </div>
        </section>
      </div>
    </>
  );
}
