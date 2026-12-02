import { hu, zoneCopy } from '@/content/hu';
import { PREDICTION_DISTANCES, formatKm, formatPace, type Split, type Zone } from '@/lib/pace';

function distance(metres: number): string {
  const id = PREDICTION_DISTANCES.find((d) => d.metres === metres)?.id;
  const named = id === undefined ? undefined : hu.distances[id];
  if (named) return named;
  return metres >= 1000 ? `${formatKm(metres / 1000)} km` : `${metres} m`;
}

function time(s: Split): string {
  return s.secondsSlow !== s.seconds
    ? `${formatPace(s.seconds)} - ${formatPace(s.secondsSlow)}`
    : formatPace(s.seconds);
}

const FIELDS = ['purpose', 'feel', 'commonMistake', 'exampleWorkout'] as const;

export function ZoneCard({ zone }: { zone: Zone }) {
  const copy = zoneCopy[zone.id];
  const range = zone.paceFast !== zone.paceSlow;
  return (
    <article
      className="plus-corners reveal flex flex-col gap-6 rounded-[var(--radius-block)] bg-card p-6 md:p-7"
      aria-labelledby={`zone-${zone.id}`}
    >
      {/* Name and pace stack on narrow screens, so a long zone name never splits them onto
          different, inconsistent rows the way flex-wrap alone would. */}
      <header className="flex flex-col items-start gap-y-1 font-display text-3xl font-medium tracking-[-0.04em] sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-6 lg:grid lg:grid-cols-4">
        <h3 id={`zone-${zone.id}`} className="text-[length:inherit]">
          {copy.name}
        </h3>
        <p className="whitespace-nowrap tabular-nums">
          {range ? (
            <>
              {formatPace(zone.paceFast)} - {formatPace(zone.paceSlow)}
            </>
          ) : (
            formatPace(zone.paceFast)
          )}
          <span className="ml-1.5 font-sans text-base font-normal tracking-normal normal-case text-muted">
            {hu.results.perKm}
          </span>
        </p>
      </header>

      <dl
        aria-label={hu.results.splits}
        className="grid gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {zone.splits.map((s) => (
          <div key={s.metres} className="flex flex-col gap-1">
            <dt className="label-mono text-muted">{distance(s.metres)}</dt>
            <dd className="font-sans text-[15px] tabular-nums">{time(s)}</dd>
          </div>
        ))}
      </dl>

      <dl className="grid gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {FIELDS.map((f) => (
          <div key={f} className="flex flex-col gap-1">
            <dt className="label-mono text-muted">{hu.results.fields[f]}</dt>
            <dd className="text-sm leading-relaxed">{copy[f]}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
