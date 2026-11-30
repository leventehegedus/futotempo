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
      className="grid gap-6 rounded-[var(--radius-block)] bg-card p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] md:gap-8 md:p-7 xl:grid-cols-[minmax(0,20rem)_minmax(0,16rem)_minmax(0,1fr)]"
      aria-labelledby={`zone-${zone.id}`}
    >
      <header className="flex flex-col gap-3">
        <span className="font-mono text-sm text-muted">{String(index + 1).padStart(2, '0')}</span>
        <h3 id={`zone-${zone.id}`} className="text-3xl">
          {copy.name}
        </h3>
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

      <dl aria-label={hu.results.splits} className="self-start border-t border-border">
        {zone.splits.map((s) => (
          <div key={s.metres} className="flex justify-between border-b border-border py-2 text-sm">
            <dt className="text-muted">{distance(s.metres)}</dt>
            <dd className="font-mono tabular-nums">{time(s)}</dd>
          </div>
        ))}
      </dl>

      <dl className="grid gap-4 sm:grid-cols-2 md:col-span-2 xl:col-span-1">
        {FIELDS.map((f) => (
          <div key={f} className="flex flex-col gap-1">
            <dt className="text-sm font-medium">{hu.results.fields[f]}</dt>
            <dd className="text-[15px] leading-relaxed">{copy[f]}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
