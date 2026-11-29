import { hu } from '@/content/hu';
import { formatDuration, formatPace } from '@/lib/pace';

export interface PredictionMethod {
  id: string;
  label: string;
  /** One value per row, unrounded; null when the method gives no value for that row. */
  values: ({ seconds: number; pace: number } | null)[];
}

interface Props {
  rows: { id: string }[];
  /** One column per method. Methods are never averaged or merged. */
  methods: PredictionMethod[];
  note: string;
}

/** Thin-line table of predicted race times, shared by both tools. */
export function Predictions({ rows, methods, note }: Props) {
  return (
    <section
      aria-labelledby="predictions-heading"
      id="varhato-idok"
      className="flex flex-col gap-6"
    >
      <h2 id="predictions-heading" className="h2-display">
        {hu.predictions.heading}
      </h2>
      <p className="max-w-2xl text-[15px] leading-relaxed">{note}</p>
      <div className="max-w-3xl overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-ink/40 text-sm">
              <th scope="col" className="py-3 pr-4 font-medium">
                {hu.predictions.distance}
              </th>
              {methods.map((m) => (
                <th key={m.id} scope="col" className="py-3 pr-4 text-right font-medium">
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className="border-b border-border">
                <th scope="row" className="py-4 pr-4 font-light">
                  {hu.distances[r.id]}
                </th>
                {methods.map((m) => {
                  const v = m.values[i];
                  return (
                    <td key={m.id} className="py-4 pr-4 text-right">
                      {v == null ? (
                        '–'
                      ) : (
                        <>
                          <span className="block font-serif text-2xl tabular-nums md:text-3xl">
                            {formatDuration(v.seconds)}
                          </span>
                          <span className="font-mono text-xs text-muted tabular-nums">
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
    </section>
  );
}
