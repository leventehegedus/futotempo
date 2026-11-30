import { hu, zoneCopy } from '@/content/hu';
import { formatKm, formatPace, type Split, type Zone } from '@/lib/pace';

function distance(metres: number): string {
  return metres >= 1000 ? `${formatKm(metres / 1000)} km` : `${metres} m`;
}

function time(s: Split): string {
  return s.secondsSlow !== s.seconds
    ? `${formatPace(s.seconds)}–${formatPace(s.secondsSlow)}`
    : formatPace(s.seconds);
}

const FIELDS = ['purpose', 'feel', 'commonMistake', 'exampleWorkout'] as const;

export function ZoneCard({ zone, index }: { zone: Zone; index: number }) {
  const copy = zoneCopy[zone.id];
  const range = zone.paceFast !== zone.paceSlow;
  return (
    <article
      className="flex flex-col gap-6 rounded-[var(--radius-block)] bg-card p-6 md:p-7"
      aria-labelledby={`zone-${zone.id}`}
    >
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-10">
        <header className="flex flex-col gap-3">
          <div className="flex items-baseline gap-3">
            <span className="text-sm font-medium text-muted">
              {hu.results.zoneLabel(index + 1)}
            </span>
            <h3 id={`zone-${zone.id}`} className="text-3xl">
              {copy.name}
            </h3>
          </div>
          <p className="font-serif text-5xl leading-none tracking-[-0.02em] tabular-nums md:text-6xl">
            {range ? (
              <>
                {formatPace(zone.paceFast)}–{formatPace(zone.paceSlow)}
              </>
            ) : (
              formatPace(zone.paceFast)
            )}
            <span className="ml-1.5 font-sans text-base font-light tracking-normal text-muted">
              {hu.results.perKm}
            </span>
          </p>
        </header>

        <dl
          aria-label={hu.results.splits}
          className="grid border-t border-border sm:grid-cols-3 sm:gap-x-8 sm:border-t-0"
        >
          {zone.splits.map((s) => (
            <div
              key={s.metres}
              className="flex justify-between border-b border-border py-2 text-sm last:border-b-0 sm:flex-col sm:gap-1 sm:border-b-0 sm:border-l sm:py-0 sm:pl-4"
            >
              <dt className="text-muted">{distance(s.metres)}</dt>
              <dd className="font-mono tabular-nums">{time(s)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <dl className="grid gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {FIELDS.map((f) => (
          <div key={f} className="flex flex-col gap-1">
            <dt className="text-sm font-medium">{hu.results.fields[f]}</dt>
            <dd className="text-sm leading-relaxed">{copy[f]}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
