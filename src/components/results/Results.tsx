import { forwardRef } from 'react';
import { DISCLAIMER, hu } from '@/content/hu';
import { averagePace, computeZones, formatDuration, formatPace, formatScore } from '@/lib/pace';
import type { Race } from '@/components/calculator/schema';
import { raceLabel } from './labels';
import { Predictions } from './Predictions';
import { ShareBar } from '@/components/share/ShareBar';
import { cardModel } from '@/components/share/cardModel';
import { ZoneCard } from './ZoneCard';

interface Props {
  race: Race;
  score: number;
  lowReliability: boolean;
  n: number;
  onNChange: (n: number) => void;
}

/** Score, stat tiles, all five zone cards and predictions for one race result. */
export const Results = forwardRef<HTMLHeadingElement, Props>(function Results(
  { race, score, lowReliability, n, onNChange },
  headingRef,
) {
  const zones = computeZones(score, race, n);

  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <section aria-labelledby="results-heading" id="eredmeny" className="flex flex-col gap-8">
        <h2 id="results-heading" ref={headingRef} tabIndex={-1} className="h2-display outline-none">
          {hu.results.heading}
        </h2>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="flex flex-col gap-3 rounded-[var(--radius-block)] bg-ink p-6 text-paper md:row-span-2 md:p-8">
            <span className="text-sm font-medium">{hu.results.scoreLabel}</span>
            <span className="font-serif text-7xl leading-none tracking-[-0.02em] md:text-8xl">
              {formatScore(score)}
            </span>
            <p className="mt-auto text-sm leading-relaxed text-stone">{hu.results.scoreNote}</p>
          </div>
          <Tile label={hu.results.yourRace}>
            {raceLabel(race.metres)} · {formatDuration(race.seconds)}
          </Tile>
          <Tile label={hu.results.racePace}>
            {formatPace(averagePace(race.metres, race.seconds))}
            <span className="ml-1 font-sans text-base text-muted">{hu.results.perKm}</span>
          </Tile>
          <p className="rounded-[var(--radius-block)] border border-ink/30 p-5 text-[15px] leading-relaxed md:col-span-2">
            <strong>{DISCLAIMER}</strong> {hu.results.effortNote}
          </p>
        </div>

        {lowReliability && (
          <p role="status" className="rounded-[var(--radius-block)] bg-stone p-5 font-medium">
            {hu.warnings.lowReliability}
          </p>
        )}
      </section>

      <section aria-labelledby="zones-heading" className="flex flex-col gap-8">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="zones-heading" className="h2-display">
            {hu.results.zonesHeading}
          </h2>
          <p className="text-[15px] leading-relaxed">{hu.results.zonesIntro}</p>
        </div>
        <div className="flex flex-col gap-3">
          {zones.map((z, i) => (
            <ZoneCard key={z.id} zone={z} index={i} />
          ))}
        </div>
      </section>

      <Predictions metres={race.metres} seconds={race.seconds} n={n} onNChange={onNChange} />

      <ShareBar
        makeCard={async () => {
          const { renderCard } = await import('@/components/share/renderCard');
          const blob = await renderCard(
            cardModel(race, score, n, DISCLAIMER, window.location.host),
          );
          return { blob, filename: 'tempozona-edzestempok.png' };
        }}
      />
    </div>
  );
});

function Tile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-[var(--radius-block)] bg-card p-6">
      <span className="text-sm font-medium">{label}</span>
      <span className="font-serif text-4xl leading-tight tracking-[-0.02em] tabular-nums">
        {children}
      </span>
    </div>
  );
}
