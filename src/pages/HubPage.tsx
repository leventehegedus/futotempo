import { ArrowRightIcon } from 'lucide-react';
import { Link } from 'react-router';
import { PageHero } from '@/components/layout/PageHero';
import { Section } from '@/components/layout/Section';
import { hubCopy as t, toolsMenu } from '@/content/tools';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const LABELS = new Map<string, string>(toolsMenu.items.map((i) => [i.to, i.label]));

export default function HubPage() {
  useDocumentTitle(t.title);
  return (
    <>
      <PageHero titleLine1={t.titleLine1} titleLine2={t.titleLine2}>
        <p className="max-w-xl text-lg">{t.lead}</p>
      </PageHero>
      <div className="container-page py-12 md:py-20">
        <Section heading={t.heading}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.tiles.map((tile) => (
              <li key={tile.to}>
                <Link
                  to={tile.to}
                  // The home page reads its tool from the URL on load.
                  reloadDocument={tile.to === '/'}
                  className="group flex h-full flex-col justify-between gap-6 border border-ink p-6 transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span className="flex flex-col gap-2">
                    <span className="text-2xl font-medium tracking-[-0.03em]">
                      {LABELS.get(tile.to)}
                    </span>
                    <span className="text-muted group-hover:text-paper">{tile.description}</span>
                  </span>
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
