import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CoachBlock } from '@/components/coach/CoachBlock';
import { Button } from '@/components/ui/button';
import { HeroPhoto } from '@/components/layout/Photo';
import { DISCLAIMER, hu } from '@/content/hu';
import { common } from '@/content/tools';

interface Props {
  title: string;
  titleLine1: string;
  titleLine2: string;
  lead: string;
  /** Hero form. Without it the page has no hero card and no "Számold ki" step. */
  form?: ReactNode;
  onClear?: () => void;
  children?: ReactNode;
  help: readonly string[];
  /** Short summary announced to screen readers when it changes. */
  announce?: string;
  sources: readonly { label: string; href: string | null }[];
  /** Decorative hero background photo. */
  photo?: string;
}

/** Shared layout for the release 2 tool pages: hero with form, results, help, sources, coach. */
export function ToolPage(p: Props) {
  // Results stay hidden until the first "Számold ki"; after that they follow the inputs.
  const [shown, setShown] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.title;
    document.title = p.title;
    return () => {
      document.title = previous;
    };
  }, [p.title]);

  return (
    <>
      <section className="surface-dark relative isolate bg-ink text-paper">
        {p.photo && <HeroPhoto src={p.photo} />}
        <div className="container-page grid items-start gap-8 py-10 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-5 lg:col-span-7 lg:pt-6">
            <h1 className="h1-display text-paper">
              <span className="hero-line block overflow-hidden pt-[0.14em]">
                <span>{p.titleLine1}</span>
              </span>
              <span className="hero-line block overflow-hidden pt-[0.14em]">
                <em className="text-orange">{p.titleLine2}</em>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed md:text-lg">{p.lead}</p>
            <p className="max-w-xl text-sm text-paper/75">{common.notStored}</p>
          </div>
          {p.form && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                setShown(true);
                requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }));
              }}
              className="surface-light plus-corners flex flex-col gap-5 rounded-[var(--radius-block)] bg-paper p-5 text-ink sm:p-7 lg:col-span-5"
            >
              {p.form}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" className="grow sm:grow-0">
                  {hu.form.submit}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShown(false);
                    p.onClear?.();
                  }}
                >
                  {common.clear}
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>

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
            <ol className="border-t border-ink/40">
              {p.help.map((item, i) => (
                <li key={i} className="flex gap-6 border-b border-border py-4">
                  <span className="font-sans text-sm text-muted">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="max-w-2xl text-[15px] leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-2 text-sm">
              <h3 className="label-mono text-muted">{common.sourcesLabel}</h3>
              <ul className="flex flex-col gap-1.5">
                {p.sources.map((s) => (
                  <li key={s.label}>
                    {s.href ? (
                      <a
                        href={s.href}
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:no-underline"
                      >
                        {s.label}
                      </a>
                    ) : (
                      s.label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
      <CoachBlock />
    </>
  );
}

/** Rounded stat tile used in tool results. */
export function StatTile({
  label,
  unit,
  children,
  note,
}: {
  label: string;
  unit?: string;
  children: ReactNode;
  note?: string;
}) {
  return (
    <div className="reveal flex flex-col gap-2 rounded-[var(--radius-block)] bg-card p-5 md:p-6">
      <span className="label-mono">{label}</span>
      <span className="font-display text-3xl leading-tight tracking-[-0.04em] tabular-nums lg:text-4xl">
        {children}
        {unit && (
          <span className="ml-1.5 font-sans text-sm tracking-normal text-muted">{unit}</span>
        )}
      </span>
      {note && <p className="text-sm leading-relaxed">{note}</p>}
    </div>
  );
}
