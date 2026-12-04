import { useState } from 'react';
import { hu } from '@/content/hu';
import { formatDuration, formatKm, formatPace, predictionChart, type ChartPoint } from '@/lib/pace';
import { cn } from '@/lib/utils';
import { raceLabel } from './labels';

export interface PredictionSeries {
  id: string;
  label: string;
  points: ChartPoint[];
}

/** Per series: line colour and marker shape (circle, then square). */
const STYLES = [
  { stroke: 'var(--color-ink)', fill: 'bg-ink', text: 'text-ink', shape: 'rounded-full' },
  { stroke: 'var(--color-orange)', fill: 'bg-orange', text: 'text-orange', shape: '' },
] as const;

function Marker(p: { i: number; flagged?: boolean; big?: boolean; onDark?: boolean }) {
  const s = STYLES[p.i === 0 ? 0 : 1];
  // The ink series turns paper-white on the dark label so it stays visible.
  const ink = p.onDark && p.i === 0;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block size-2.5 shrink-0 transition-transform',
        !p.onDark && 'ring-2 ring-paper',
        s.shape,
        p.flagged
          ? cn(
              'border-2 border-current',
              ink ? 'text-paper' : s.text,
              p.onDark ? 'bg-ink' : 'bg-paper',
            )
          : ink
            ? 'bg-paper'
            : s.fill,
        p.big && 'scale-150',
      )}
    />
  );
}

/**
 * Pace over distance for each prediction method. Every distance is a full-height column:
 * hover or focus shows a guide line and a label with all methods' values, a click or tap pins
 * it. Columns instead of point targets, because the methods' points often overlap. The table
 * above holds the same numbers.
 */
export function PredictionsChart({
  series,
  markMetres,
}: {
  series: PredictionSeries[];
  /** The race the estimates start from: a dashed vertical line. */
  markMetres?: number;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const chart = predictionChart(series, markMetres);
  const active = hovered ?? pinned;
  const activeColumn = active === null ? undefined : chart.columns[active];

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="label-mono text-muted">{hu.predictions.chartTitle}</span>
        {series.length > 1 && (
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {series.map((s, i) => (
              <span key={s.id} className="flex items-center gap-1.5">
                <Marker i={i} />
                {s.label}
              </span>
            ))}
          </span>
        )}
      </figcaption>

      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2">
        <div
          aria-hidden="true"
          className="relative h-64 text-right text-xs text-muted tabular-nums"
        >
          {chart.yTicks.map((t) => (
            <span
              key={t.pace}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${t.pct}%` }}
            >
              {formatPace(t.pace)}
            </span>
          ))}
        </div>

        <div
          role="group"
          aria-label={hu.predictions.chartTitle}
          className="relative h-64 border-b border-l border-ink/40"
          onMouseLeave={() => setHovered(null)}
        >
          {chart.yTicks.map((t) => (
            <span
              key={t.pace}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-ink/15"
              style={{ top: `${t.pct}%` }}
            />
          ))}

          {chart.mark && (
            <span
              className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed border-orange"
              style={{ left: `${chart.mark.pct}%` }}
            >
              <span
                className={cn(
                  'absolute top-1 bg-paper/80 px-1 text-xs whitespace-nowrap text-ink',
                  chart.mark.pct > 70 ? 'right-1' : 'left-1',
                )}
              >
                {hu.predictions.chartYourRace}: {raceLabel(chart.mark.metres)}
              </span>
            </span>
          )}

          {activeColumn && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 border-l border-ink/40"
              style={{ left: `${activeColumn.pct}%` }}
            />
          )}

          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {chart.series.map((s, i) => (
              <polyline
                key={s.id}
                points={s.plotted.map((p) => `${p.xPct},${p.yPct}`).join(' ')}
                fill="none"
                stroke={STYLES[i === 0 ? 0 : 1].stroke}
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {chart.series.map((s, i) =>
            s.plotted.map((p, j) => (
              <span
                key={`${s.id}-${p.metres}`}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
              >
                <Marker i={i} flagged={p.flagged} big={active === j} />
              </span>
            )),
          )}

          {chart.columns.map((c, j) => {
            const values = chart.series.map((s, i) => ({ s, i, p: s.plotted[j] }));
            const text = `${raceLabel(c.metres)}: ${values
              .flatMap(({ s, p }) =>
                p
                  ? [
                      `${s.label} ${formatDuration(p.seconds)}, ${formatPace(p.pace)} ${hu.results.perKm}${p.flagged ? ` (${hu.predictions.lessReliable})` : ''}`,
                    ]
                  : [],
              )
              .join('; ')}`;
            return (
              <button
                key={c.metres}
                type="button"
                aria-label={text}
                aria-pressed={pinned === j}
                onMouseEnter={() => setHovered(j)}
                onFocus={() => setHovered(j)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned(pinned === j ? null : j)}
                className="absolute inset-y-0 cursor-pointer outline-none focus-visible:bg-ink/5"
                style={{ left: `${c.fromPct}%`, width: `${c.widthPct}%` }}
              >
                {active === j && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute top-2 z-20 flex w-max flex-col gap-1 bg-ink px-3 py-2 text-left text-xs text-paper tabular-nums shadow-md',
                      c.pct < 20 ? 'left-0' : c.pct > 80 ? 'right-0' : 'left-1/2 -translate-x-1/2',
                    )}
                  >
                    <span className="font-semibold">{raceLabel(c.metres)}</span>
                    {values.map(
                      ({ s, i, p }) =>
                        p && (
                          <span key={s.id} className="flex items-center gap-2">
                            <Marker i={i} flagged={p.flagged} onDark />
                            <span>
                              {formatDuration(p.seconds)} · {formatPace(p.pace)} {hu.results.perKm}
                              {p.flagged && (
                                <span className="text-paper/70">
                                  {' '}
                                  · {hu.predictions.lessReliable}
                                </span>
                              )}
                            </span>
                          </span>
                        ),
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="relative col-start-2 h-5 text-xs text-muted tabular-nums"
        >
          {chart.xTicks.map((t) => (
            <span
              key={t.km}
              className="absolute top-1 -translate-x-1/2 whitespace-nowrap"
              style={{ left: `${t.pct}%` }}
            >
              {formatKm(t.km, 1)}
            </span>
          ))}
        </div>
        <span aria-hidden="true" className="col-start-2 text-right text-xs text-muted">
          {hu.predictions.chartX}
        </span>
      </div>

      <p className="text-xs text-muted">
        {hu.predictions.chartY}. {hu.predictions.chartHint}
      </p>
    </figure>
  );
}
