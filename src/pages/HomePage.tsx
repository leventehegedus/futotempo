import { useRef, useState } from 'react';
import { RaceForm } from '@/components/calculator/RaceForm';
import { EMPTY_FORM, type Race } from '@/components/calculator/schema';
import { Results } from '@/components/results/Results';
import { hu } from '@/content/hu';
import { assessResult, formatScore } from '@/lib/pace';

export function HomePage() {
  const [race, setRace] = useState<Race | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  const assessment = race ? assessResult(race.metres, race.seconds) : null;
  const valid =
    assessment && (assessment.status === 'ok' || assessment.status === 'lowReliability')
      ? assessment
      : null;

  function handleResult(r: Race) {
    setRace(r);
    const a = assessResult(r.metres, r.seconds);
    if (a.score !== undefined) setAnnouncement(hu.results.announce(formatScore(a.score)));
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  return (
    <>
      <section id="kalkulator" className="container-page scroll-mt-4 py-10 md:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-5 lg:col-span-7 lg:pt-6">
            <h1 className="h1-display">
              {hu.hero.titleLine1}
              <br />
              <em>{hu.hero.titleLine2}</em>
            </h1>
            <p className="max-w-xl text-base leading-relaxed md:text-lg">{hu.hero.lead}</p>
          </div>
          <div className="rounded-[var(--radius-block)] bg-card p-5 sm:p-7 lg:col-span-5">
            <RaceForm
              initial={EMPTY_FORM}
              onResult={handleResult}
              onClear={() => {
                setRace(null);
                setAnnouncement('');
              }}
            />
          </div>
        </div>
      </section>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {valid && race && (
        <div className="container-page pb-20 md:pb-32">
          <Results
            ref={headingRef}
            race={race}
            score={valid.score}
            lowReliability={valid.status === 'lowReliability'}
          />
        </div>
      )}
    </>
  );
}
