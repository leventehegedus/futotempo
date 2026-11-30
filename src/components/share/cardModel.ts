import { SITE_NAME, hu, zoneCopy } from '@/content/hu';
import { computeZones, formatDuration, formatPace, formatScore, predictRaces } from '@/lib/pace';
import { raceLabel } from '@/components/results/labels';

export interface CardModel {
  siteName: string;
  title: string;
  basedOn: string;
  estimate: string;
  scoreLabel: string;
  score: string;
  zones: { index: string; name: string; pace: string }[];
  predictionsLabel: string;
  predictions: { label: string; time: string }[];
  disclaimer: string;
  site: string;
}

const CARD_PREDICTIONS = ['5k', '10k', 'half', 'marathon'];

/** Everything the card shows, as display strings. */
export function cardModel(
  race: { metres: number; seconds: number },
  score: number,
  n: number,
  disclaimer: string,
  site: string,
): CardModel {
  return {
    siteName: SITE_NAME,
    title: hu.card.title,
    basedOn: hu.card.basedOn(`${raceLabel(race.metres)} · ${formatDuration(race.seconds)}`),
    estimate: hu.card.estimate,
    scoreLabel: hu.results.scoreLabel,
    score: formatScore(score),
    zones: computeZones(score, race, n).map((z, i) => ({
      index: String(i + 1).padStart(2, '0'),
      name: zoneCopy[z.id].name,
      pace:
        z.paceFast === z.paceSlow
          ? formatPace(z.paceFast)
          : `${formatPace(z.paceFast)}–${formatPace(z.paceSlow)}`,
    })),
    predictionsLabel: hu.card.predictions,
    predictions: predictRaces(score)
      .filter((p) => CARD_PREDICTIONS.includes(p.id))
      .map((p) => ({ label: hu.distances[p.id] ?? p.id, time: formatDuration(p.seconds) })),
    disclaimer,
    site,
  };
}
