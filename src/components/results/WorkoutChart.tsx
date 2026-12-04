import { hu, zoneCopy } from '@/content/hu';
import { zoneWorkouts } from '@/content/workouts';
import {
  formatDuration,
  formatKm,
  formatPace,
  workoutChart,
  workoutTimeline,
  type Zone,
  type ZoneId,
} from '@/lib/pace';
import { cn } from '@/lib/utils';

function kmRange(min: number, max: number): string {
  const a = formatKm(min, 2);
  const b = formatKm(max, 2);
  return a === b ? `${a} km` : `${a}–${b} km`;
}

function paceRange(fast: number, slow: number): string {
  const a = formatPace(fast);
  const b = formatPace(slow);
  return a === b ? a : `${a}–${b}`;
}

/**
 * The zone's example workout as blocks over time: width is duration, height is speed.
 * The solid part reaches the slow end of the pace range, the lighter band the fast end.
 * The card's own zone is orange, easy running and jogging grey.
 */
export function WorkoutChart({ zone, zones }: { zone: ZoneId; zones: readonly Zone[] }) {
  const chart = workoutChart(workoutTimeline(zoneWorkouts[zone], zones));
  if (chart.bars.length === 0) return null;
  const twoSeries = chart.bars.some((b) => b.zone !== zone);
  const total = formatDuration(chart.totalSec);

  return (
    <figure className="flex flex-col gap-3 border-t border-border pt-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="label-mono text-muted">{hu.results.workoutChart}</span>
        {twoSeries && (
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 bg-orange" />
              {zoneCopy[zone].name}
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 bg-ink/35" />
              {zoneCopy.easy.name}
            </span>
          </span>
        )}
      </figcaption>

      <div
        role="img"
        aria-label={`${hu.results.workoutChart}, ${hu.results.workoutChartTotal.toLowerCase()} ${total}. ${zoneCopy[zone].exampleWorkout}`}
        className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2"
      >
        <div
          aria-hidden="true"
          className="relative h-32 text-right text-xs text-muted tabular-nums"
        >
          {chart.yTicks.map((t) => (
            <span
              key={t.pace}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: `${t.pct}%` }}
            >
              {formatPace(t.pace)}
            </span>
          ))}
        </div>

        <div className="relative h-32 border-b border-ink/40">
          {chart.yTicks.map((t) => (
            <span
              key={t.pace}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-ink/15"
              style={{ bottom: `${t.pct}%` }}
            />
          ))}
          {chart.bars.map((b) => {
            const own = b.zone === zone;
            return (
              <div
                key={b.startSec}
                className="group absolute bottom-0 h-full hover:z-20"
                // A 2px gap between neighbours keeps adjacent blocks apart.
                style={{
                  left: `calc(${b.leftPct}% + 1px)`,
                  width: `max(calc(${b.widthPct}% - 2px), 1px)`,
                }}
              >
                <span
                  className={cn(
                    'absolute inset-x-0 bottom-0 transition-opacity group-hover:opacity-80',
                    own ? 'bg-orange/35' : 'bg-ink/15',
                  )}
                  style={{ height: `${b.fastPct}%` }}
                />
                <span
                  className={cn(
                    'absolute inset-x-0 bottom-0 transition-opacity group-hover:opacity-80',
                    own ? 'bg-orange' : 'bg-ink/35',
                  )}
                  style={{ height: `${b.slowPct}%` }}
                />
                {/* Hover card above the block; screen readers get the workout from the aria-label. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute bottom-[calc(100%+0.5rem)] hidden w-max flex-col gap-0.5 bg-ink px-3 py-2 text-xs text-paper tabular-nums shadow-md group-hover:flex',
                    b.leftPct < 20
                      ? 'left-0'
                      : b.leftPct + b.widthPct > 80
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2',
                  )}
                >
                  <span className="font-semibold">{zoneCopy[b.zone].name}</span>
                  <span>
                    {kmRange(b.kmMin, b.kmMax)} · {formatDuration(b.durationSec)}
                  </span>
                  <span className="text-paper/70">
                    {paceRange(b.paceFast, b.paceSlow)} {hu.results.perKm}
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="relative col-start-2 h-5 text-xs text-muted tabular-nums"
        >
          {chart.xTicks.map((t, i) => {
            const last = i === chart.xTicks.length - 1;
            return (
              <span
                key={t.sec}
                className={cn(
                  'absolute top-1 whitespace-nowrap',
                  i === 0
                    ? ''
                    : last
                      ? '-translate-x-full font-semibold text-ink'
                      : '-translate-x-1/2',
                )}
                style={{ left: `${t.pct}%` }}
              >
                {formatDuration(t.sec)}
              </span>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted">{hu.results.workoutChartNote}</p>
    </figure>
  );
}
