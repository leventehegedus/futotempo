import { useId } from 'react';
import { photos } from '@/assets/photos';
import { Photo } from '@/components/layout/Photo';
import { Section } from '@/components/layout/Section';
import { buttonVariants } from '@/components/ui/button';
import { DISCLAIMER, hu } from '@/content/hu';
import { formatDecimal } from '@/lib/format';
import {
  PREDICTION_CHART_DISTANCES,
  PREDICTION_DISTANCES,
  RIEGEL,
  assessResult,
  isScored,
  formatDuration,
  formatPace,
  predictRaces,
  riegelPredictions,
  riegelReliable,
} from '@/lib/pace';
import { raceLabel } from './labels';
import { PredictionsChart } from './PredictionsChart';

interface Cell {
  metres: number;
  seconds: number;
  pace: number;
  flagged?: boolean;
}

interface Method {
  id: string;
  label: string;
  values: Cell[];
}

interface Props {
  /** Known result the estimates start from. */
  metres: number;
  seconds: number;
  /** Riegel exponent. */
  n: number;
  onNChange: (n: number) => void;
}

const MCMILLAN_URL = 'https://www.mcmillanrunning.com/';

/**
 * Race predictions shared by both tools: score-based and Riegel, side by side, never merged.
 * Open to one more column; McMillan values are added only with licensed, documented access.
 */
export function Predictions({ metres, seconds, n, onNChange }: Props) {
  const id = useId();
  const assessment = assessResult(metres, seconds);
  const hasScore = isScored(assessment);
  const riegel = riegelPredictions(metres, seconds, n);

  const methods: Method[] = [
    ...(hasScore
      ? [{ id: 'score', label: hu.predictions.scoreColumn, values: predictRaces(assessment.score) }]
      : []),
    {
      id: 'riegel',
      label: hu.riegel.column,
      values: riegel.map((r) => ({ ...r, flagged: !r.reliable })),
    },
  ];
  const riegelWarn = !riegelReliable(seconds) || riegel.some((r) => !r.reliable);

  return (
    <Section heading={hu.predictions.heading} id="varhato-idok" className="gap-6">
      <div className="flex max-w-2xl flex-col gap-3 text-[15px] leading-relaxed">
        <p>{hu.predictions.note}</p>
        <p>{hu.riegel.methodsNote}</p>
        {!hasScore && <p>{hu.riegel.scoreUnavailable}</p>}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-ink/40 text-sm">
                  <th scope="col" className="py-3 pr-4 font-medium">
                    {hu.predictions.distance}
                  </th>
                  {methods.map((m) => (
                    <th key={m.id} scope="col" className="py-3 pl-4 text-right font-medium">
                      {m.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PREDICTION_DISTANCES.map((row, i) => (
                  <tr key={row.id} className="border-b border-border">
                    <th scope="row" className="py-4 pr-4 font-normal">
                      {hu.distances[row.id]}
                    </th>
                    {methods.map((m) => {
                      const v = m.values[i];
                      return (
                        <td key={m.id} className="py-4 pl-4 text-right">
                          {v && (
                            <>
                              <span className="block font-display text-2xl tabular-nums md:text-3xl">
                                {formatDuration(v.seconds)}
                                {v.flagged && <span aria-label=" (kevésbé megbízható)">*</span>}
                              </span>
                              <span className="font-sans text-xs text-muted tabular-nums">
                                {formatPace(v.pace)} {hu.results.perKm}
                              </span>
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PredictionsChart
            mark={{ metres, seconds }}
            series={[
              ...(hasScore
                ? [
                    {
                      id: 'score',
                      label: hu.predictions.scoreColumn,
                      points: predictRaces(assessment.score, PREDICTION_CHART_DISTANCES),
                    },
                  ]
                : []),
              {
                id: 'riegel',
                label: hu.riegel.column,
                points: riegelPredictions(metres, seconds, n, PREDICTION_CHART_DISTANCES).map(
                  (r) => ({ ...r, flagged: !r.reliable }),
                ),
              },
            ]}
          />
          {riegelWarn && <p className="text-sm">{hu.riegel.unreliable}</p>}
          <p className="text-sm font-medium">{DISCLAIMER}</p>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-4">
          <div className="flex flex-col gap-3 rounded-[var(--radius-block)] bg-card p-6">
            <label htmlFor={`${id}-n`} className="label-mono">
              {hu.riegel.exponent}:{' '}
              <output htmlFor={`${id}-n`} className="font-sans">
                {formatDecimal(n, 2)}
              </output>
            </label>
            <input
              id={`${id}-n`}
              type="range"
              min={RIEGEL.min}
              max={RIEGEL.max}
              step={RIEGEL.step}
              value={n}
              onChange={(e) => onNChange(Number(e.target.value))}
              aria-describedby={`${id}-n-help`}
              className="w-full accent-ink"
            />
            <p id={`${id}-n-help`} className="text-sm leading-relaxed">
              {hu.riegel.exponentHelp}
            </p>
          </div>

          <aside
            aria-labelledby={`${id}-mcm`}
            className="flex flex-col gap-3 rounded-[var(--radius-block)] border border-ink/30 p-6"
          >
            <h3 id={`${id}-mcm`} className="text-2xl">
              {hu.mcmillan.heading}
            </h3>
            <p className="text-sm leading-relaxed">{hu.mcmillan.body}</p>
            <p className="text-sm">
              {hu.mcmillan.yourInput}{' '}
              <strong className="font-sans font-normal select-all">
                {raceLabel(metres)} · {formatDuration(seconds)}
              </strong>
            </p>
            <a
              href={MCMILLAN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className: 'self-start',
              })}
            >
              {hu.mcmillan.open}
              <span className="sr-only"> (új lapon nyílik)</span>
            </a>
            <p className="text-xs text-muted">{hu.mcmillan.notAffiliated}</p>
          </aside>
          <Photo src={photos.crowd} className="mt-4 aspect-[4/3]" />
        </div>
      </div>
    </Section>
  );
}
