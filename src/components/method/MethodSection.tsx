import { SourceList } from '@/components/layout/SourceList';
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
          <p className="max-w-md text-[15px] leading-relaxed">{hu.method.intro}</p>
        </div>
        <div className="flex flex-col gap-8 lg:col-span-8">
          <ol className="border-t border-ink/40">
            {hu.method.items.map((item, i) => (
              <li
                key={item.title}
                className="grid gap-2 border-b border-border py-6 sm:grid-cols-[4rem_1fr]"
              >
                <span className="font-sans text-sm text-muted">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-2xl md:text-3xl">{item.title}</h3>
                  <p className="max-w-2xl text-[15px] leading-relaxed">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <SourceList
            heading={hu.method.sourcesLabel}
            headingClassName="font-sans text-sm font-medium tracking-normal"
            sources={hu.method.sources}
          />
        </div>
      </div>
    </section>
  );
}
