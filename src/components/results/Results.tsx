import { Section } from '@/components/layout/Section';
import { Notice } from '@/components/ui/notice';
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
      <Predictions metres={race.metres} seconds={race.seconds} n={n} onNChange={onNChange} />

      <Section
        heading={hu.results.zonesHeading}
        intro={<p className="text-[15px] leading-relaxed">{hu.results.zonesIntro}</p>}
        id="eredmeny"
      >
        <Notice tone="outline">
          <strong>{DISCLAIMER}</strong> {hu.results.effortNote}
        </Notice>
        {lowReliability && <Notice status>{hu.warnings.lowReliability}</Notice>}
        <div className="flex flex-col gap-8">
          {zones.map((z) => (
            <ZoneCard key={z.id} zone={z} zones={zones} />
          ))}
        </div>
      </Section>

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
