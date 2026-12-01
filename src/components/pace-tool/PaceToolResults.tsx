import { useId } from 'react';
import { NumberedList } from '@/components/layout/NumberedList';
import { Section } from '@/components/layout/Section';
import { CheckboxField } from '@/components/ui/checkbox-field';
import { StatTile } from '@/components/ui/stat-tile';
import { hu } from '@/content/hu';
import { formatDecimal } from '@/lib/format';
import {
  finishTimes,
  formatDuration,
  formatKm,
  formatPace,
  splitTable,
  type PaceResult,
} from '@/lib/pace';
import { cn } from '@/lib/utils';
import type { SplitKm } from '@/state/url';

const SPLIT_LENGTHS: readonly SplitKm[] = [1, 2, 5];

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
            <fieldset className="flex items-center gap-3">
              <legend className="sr-only">{hu.paceTool.splitLength}</legend>
              <span aria-hidden="true" className="text-sm font-medium">
                {hu.paceTool.splitLength}
              </span>
              <div className="flex gap-1 rounded-none border border-input p-1">
                {SPLIT_LENGTHS.map((k) => (
                  <label
                    key={k}
                    className={cn(
                      'cursor-pointer rounded-none px-4 py-1.5 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                      p.splitKm === k ? 'bg-ink text-white' : 'hover:bg-card',
                    )}
                  >
                    <input
                      type="radio"
                      name={`${id}-split`}
                      checked={p.splitKm === k}
                      onChange={() => p.onSplitKm(k)}
                      className="sr-only"
                    />
                    {k} km
                  </label>
                ))}
              </div>
            </fieldset>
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
        </Section>
      </div>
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
