import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { photos } from '@/assets/photos';
import { Photo } from '@/components/layout/Photo';
import { NumberedList } from '@/components/layout/NumberedList';
import { Section } from '@/components/layout/Section';
import { CheckboxField } from '@/components/ui/checkbox-field';
import { Segmented } from '@/components/ui/segmented';
import { StatTile } from '@/components/ui/stat-tile';
import { hu } from '@/content/hu';
import { formatDecimal } from '@/lib/format';
import {
  finishTimes,
  formatDuration,
  formatKm,
  formatPace,
  PACE_TABLE_DISTANCES,
  paceTableWithOwn,
  splitTable,
  type PaceResult,
} from '@/lib/pace';
import type { SplitKm } from '@/state/url';

const SPLIT_OPTIONS = ([1, 2, 5] as const satisfies readonly SplitKm[]).map((k) => ({
  value: k,
  label: `${k} km`,
}));

interface Props {
  result: PaceResult;
  splitKm: SplitKm;
  showPartial: boolean;
  onSplitKm: (k: SplitKm) => void;
  onShowPartial: (v: boolean) => void;
}

const km = (v: number) => `${formatKm(v, 4)} km`;

export function PaceToolResults(p: Props) {
  const id = useId();
  const { result: r } = p;
  const { rows, totalSec } = splitTable(r.distanceKm, r.paceSec, p.splitKm, p.showPartial);
  const [selectedPaceSec, setSelectedPaceSec] = useState<number | null>(null);
  const tableBoxRef = useRef<HTMLDivElement>(null);
  const ownRowRef = useRef<HTMLTableRowElement>(null);
  // Bring the own pace row into the middle of the scrolling table box (not the page). Waits
  // until the box has a size: a Suspense reveal can mount it hidden, where scrolling is ignored.
  useEffect(() => {
    const box = tableBoxRef.current;
    const row = ownRowRef.current;
    if (!box || !row) return;
    const observer = new ResizeObserver(() => {
      if (box.clientHeight === 0) return;
      box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
      observer.disconnect();
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [r.paceSec]);

  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <Section heading={hu.paceTool.resultsHeading}>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatTile definition label={hu.paceTool.stats.distance}>
            {km(r.distanceKm)}
          </StatTile>
          <StatTile definition label={hu.paceTool.stats.time}>
            {formatDuration(r.timeSec)}
          </StatTile>
          <StatTile definition label={hu.paceTool.stats.pace} unit={hu.results.perKm}>
            {formatPace(r.paceSec)}
          </StatTile>
          <StatTile definition label={hu.paceTool.stats.speed} unit={hu.paceTool.kmh}>
            {formatDecimal(r.speedKmh, 1)}
          </StatTile>
          <StatTile definition label={hu.paceTool.stats.perMile} unit={hu.paceTool.perMile}>
            {formatPace(r.pacePerMileSec)}
          </StatTile>
          <StatTile definition label={hu.paceTool.stats.halfway}>
            {formatDuration(r.halfwaySec)}
          </StatTile>
        </dl>
      </Section>

      <div className="grid gap-16 lg:grid-cols-2 lg:gap-12">
        <section aria-labelledby={`${id}-splits`} className="flex flex-col gap-6">
          <h2 id={`${id}-splits`} className="h2-display">
            {hu.paceTool.splitsHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Segmented
              variant="inline"
              legend={hu.paceTool.splitLength}
              options={SPLIT_OPTIONS}
              value={p.splitKm}
              onChange={p.onSplitKm}
            />
            <CheckboxField
              label={hu.paceTool.showPartial}
              checked={p.showPartial}
              onChange={p.onShowPartial}
            />
          </div>
          <table aria-labelledby={`${id}-splits`} className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-ink/40 text-sm">
                <th scope="col" className="py-3 pr-2 font-medium">
                  {hu.paceTool.columns.segment}
                </th>
                <th scope="col" className="py-3 px-2 text-right font-medium">
                  {hu.paceTool.columns.split}
                </th>
                <th scope="col" className="py-3 pl-2 text-right font-medium">
                  {hu.paceTool.columns.total}
                </th>
              </tr>
            </thead>
            <tbody className="font-sans text-sm tabular-nums">
              {rows.map((row) => (
                <tr key={row.toKm} className="border-b border-border">
                  <th scope="row" className="py-2.5 pr-2 font-sans font-normal">
                    {km(row.toKm)}
                    {row.partial && <span className="text-muted"> (+{km(row.lengthKm)})</span>}
                  </th>
                  <td className="py-2.5 px-2 text-right">{formatDuration(row.splitSec)}</td>
                  <td className="py-2.5 pl-2 text-right">{formatDuration(row.cumulativeSec)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-b border-ink/40">
                <th scope="row" className="py-3 pr-2 font-medium">
                  {hu.paceTool.finish} ({km(r.distanceKm)})
                </th>
                <td />
                <td className="py-3 pl-2 text-right font-display text-2xl tabular-nums">
                  {formatDuration(totalSec)}
                </td>
              </tr>
            </tfoot>
          </table>
          <p className="text-sm leading-relaxed">{hu.paceTool.splitsNote}</p>
        </section>

        <Section heading={hu.paceTool.finishHeading} className="gap-6">
          <p className="text-[15px] leading-relaxed">{hu.paceTool.finishNote}</p>
          <dl className="border-t border-ink/40">
            {finishTimes(r.paceSec).map((f) => (
              <div
                key={f.id}
                className="flex items-baseline justify-between border-b border-border py-3"
              >
                <dt>{hu.distances[f.id]}</dt>
                <dd className="font-display text-2xl tabular-nums">{formatDuration(f.seconds)}</dd>
              </div>
            ))}
          </dl>
          <Photo src={photos.pair} className="mt-4 aspect-[4/3]" />
        </Section>
      </div>

      <Section heading={hu.paceTool.paceTableHeading} className="gap-6">
        <p className="max-w-2xl text-[15px] leading-relaxed">{hu.paceTool.paceTableNote}</p>
        <div ref={tableBoxRef} className="max-h-[28rem] overflow-auto pr-4 pb-4">
          <table className="w-full table-fixed border-collapse text-left font-sans text-sm tabular-nums">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky top-0 left-0 z-20 w-24 border-b border-ink/40 sticky-highlight py-3 pr-4 pl-2 text-center font-semibold whitespace-nowrap"
                >
                  {hu.paceTool.paceTableRow}
                </th>
                {PACE_TABLE_DISTANCES.map((d) => (
                  <th
                    key={d.km}
                    scope="col"
                    className={cn(
                      'sticky top-0 z-10 w-24 border-b border-ink/40 py-3 px-3 text-right font-medium whitespace-nowrap',
                      d.highlight ? 'sticky-highlight font-semibold' : 'bg-paper',
                    )}
                  >
                    {d.label ? hu.distances[d.label] : km(d.km)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paceTableWithOwn(r.paceSec).map((row) => {
                const selected = selectedPaceSec === row.paceSec;
                return (
                  <tr
                    key={row.own ? 'own' : row.paceSec}
                    ref={row.own ? ownRowRef : undefined}
                    tabIndex={0}
                    aria-selected={selected}
                    onClick={() => setSelectedPaceSec(selected ? null : row.paceSec)}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter' && e.key !== ' ') return;
                      e.preventDefault();
                      setSelectedPaceSec(selected ? null : row.paceSec);
                    }}
                    className={cn(
                      'cursor-pointer border-b border-border outline-none',
                      row.own ? 'bg-orange font-semibold text-ink' : selected && 'bg-orange/10',
                    )}
                  >
                    <th
                      scope="row"
                      className={cn(
                        'sticky left-0 z-10 w-24 py-2.5 pr-4 pl-2 text-center font-semibold whitespace-nowrap',
                        row.own ? 'bg-orange' : 'sticky-highlight',
                        selected && 'underline',
                      )}
                    >
                      {formatPace(row.paceSec)}
                      {row.own && <span className="sr-only"> ({hu.paceTool.paceTableOwn})</span>}
                    </th>
                    {row.times.map((t) => (
                      <td
                        key={t.km}
                        className={cn(
                          'w-24 py-2.5 px-3 text-right',
                          t.highlight && !row.own && 'bg-orange/10 font-semibold',
                        )}
                      >
                        {formatDuration(t.seconds)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

export function PaceToolEmpty() {
  return (
    <section className="flex flex-col gap-3 rounded-[var(--radius-block)] border border-dashed border-ink/30 p-8">
      <h2 className="text-3xl">{hu.paceTool.emptyHeading}</h2>
      <p className="max-w-xl text-[15px] leading-relaxed">{hu.paceTool.empty}</p>
    </section>
  );
}

export function PaceToolHelp() {
  return (
    <Section heading={hu.paceTool.help.heading} className="gap-6">
      <NumberedList items={hu.paceTool.help.items} />
    </Section>
  );
}
