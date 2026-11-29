import { hu, zoneCopy } from '@/content/hu';
import { formatPace, type Zone } from '@/lib/pace';

const FIELDS = ['purpose', 'feel', 'commonMistake', 'exampleWorkout'] as const;

export function ZoneCard({ zone, index }: { zone: Zone; index: number }) {
  const copy = zoneCopy[zone.id];
  const range = zone.paceFast !== zone.paceSlow;
  return (
    <article
      className="flex flex-col gap-5 rounded-[var(--radius-block)] bg-card p-6 md:p-7"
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

      {zone.splits.length > 0 && (
        <dl aria-label={hu.results.splits} className="border-t border-border">
          {zone.splits.map((s) => (
            <div
              key={s.metres}
              className="flex justify-between border-b border-border py-2 text-sm"
            >
              <dt className="text-muted">{s.metres} m</dt>
              <dd className="font-mono tabular-nums">{formatPace(s.seconds)}</dd>
            </div>
          ))}
        </dl>
      )}

      <dl className="flex flex-col gap-4">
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
