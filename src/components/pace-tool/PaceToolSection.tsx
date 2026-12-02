import type { ComponentProps, ReactNode } from 'react';
import type { PaceResult } from '@/lib/pace';
import { PaceToolEmpty, PaceToolHelp, PaceToolSplits, PaceToolStats } from './PaceToolResults';

type Props = Omit<ComponentProps<typeof PaceToolSplits>, 'result'> & {
  result: PaceResult | null;
  /** Shown right after the calculated value: zones, predictions, sharing. The split table and
   * finish times (up to 42 rows for a marathon) come after, not before, that main result. */
  children?: ReactNode;
};

/** Everything below the calculator form; loaded lazily. */
export default function PaceToolSection({ result, children, ...rest }: Props) {
  return (
    <>
      {result ? (
        <>
          <PaceToolStats result={result} />
          {children}
          <PaceToolSplits result={result} {...rest} />
        </>
      ) : (
        <PaceToolEmpty />
      )}
      <PaceToolHelp />
    </>
  );
}
