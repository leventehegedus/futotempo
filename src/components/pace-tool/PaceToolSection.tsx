import type { ComponentProps, ReactNode } from 'react';
import type { PaceResult } from '@/lib/pace';
import { PaceToolEmpty, PaceToolHelp, PaceToolResults } from './PaceToolResults';

type Props = Omit<ComponentProps<typeof PaceToolResults>, 'result'> & {
  result: PaceResult | null;
  /** Shown after the pace, splits and finish times: zones, predictions, sharing. */
  children?: ReactNode;
};

/** Everything below the calculator form; loaded lazily. */
export default function PaceToolSection({ result, children, ...rest }: Props) {
  return (
    <>
      {result ? (
        <>
          <PaceToolResults result={result} {...rest} />
          {children}
        </>
      ) : (
        <PaceToolEmpty />
      )}
      <PaceToolHelp />
    </>
  );
}
