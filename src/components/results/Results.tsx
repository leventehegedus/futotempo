import { DISCLAIMER, hu } from '@/content/hu';
import { computeZones } from '@/lib/pace';
import { Predictions } from './Predictions';
import { ShareBar } from '@/components/share/ShareBar';
import { cardModel } from '@/components/share/cardModel';
import { ZoneCard } from './ZoneCard';

interface Props {
  race: { metres: number; seconds: number };
  /** Internal performance value from the race; drives the maths, never shown. */
  score: number;
  lowReliability: boolean;
  n: number;
  onNChange: (n: number) => void;
}

/** All five zone cards, predictions and sharing for one race result. */
export function Results({ race, score, lowReliability, n, onNChange }: Props) {
  const zones = computeZones(score, race, n);

  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <section aria-labelledby="zones-heading" id="eredmeny" className="flex flex-col gap-8">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="zones-heading" className="h2-display">
            {hu.results.zonesHeading}
          </h2>
          <p className="text-[15px] leading-relaxed">{hu.results.zonesIntro}</p>
        </div>
        <p className="rounded-[var(--radius-block)] border border-ink/30 p-5 text-[15px] leading-relaxed">
          <strong>{DISCLAIMER}</strong> {hu.results.effortNote}
        </p>
        {lowReliability && (
          <p role="status" className="rounded-[var(--radius-block)] bg-stone p-5 font-medium">
            {hu.warnings.lowReliability}
          </p>
        )}
        <div className="flex flex-col gap-8">
          {zones.map((z) => (
            <ZoneCard key={z.id} zone={z} />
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
}
