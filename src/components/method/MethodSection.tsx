import { hu } from '@/content/hu';

/** "Hogyan számolunk?": numbered thin-line rows. */
export function MethodSection() {
  return (
    <section
      id="modszer"
      aria-labelledby="method-heading"
      className="container-page scroll-mt-4 py-16 md:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          <h2 id="method-heading" className="h2-display">
            {hu.method.heading}
          </h2>
          <p className="text-[15px] leading-relaxed">{hu.method.intro}</p>
        </div>
        <div className="flex flex-col gap-8 lg:col-span-8">
          <ol className="border-t border-ink/40">
            {hu.method.items.map((item, i) => (
              <li
                key={item.title}
                className="grid gap-2 border-b border-border py-6 sm:grid-cols-[4rem_1fr]"
              >
                <span className="font-mono text-sm text-muted">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-2xl md:text-3xl">{item.title}</h3>
                  <p className="max-w-2xl text-[15px] leading-relaxed">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 text-sm">
            <h3 className="font-sans text-sm font-medium tracking-normal">
              {hu.method.sourcesLabel}
            </h3>
            <ul className="flex flex-col gap-1.5">
              {hu.method.sources.map((s) => (
                <li key={s.label}>
                  {s.href ? (
                    <a
                      href={s.href}
                      className="underline underline-offset-4 hover:no-underline"
                      rel="noopener noreferrer"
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
      </div>
    </section>
  );
}
