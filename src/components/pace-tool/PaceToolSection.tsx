import type { ComponentProps } from 'react';
import { ShareBar } from '@/components/share/ShareBar';
import type { PaceResult } from '@/lib/pace';
import { PaceToolEmpty, PaceToolHelp, PaceToolResults } from './PaceToolResults';

type Props = Omit<ComponentProps<typeof PaceToolResults>, 'result'> & { result: PaceResult | null };

/** Everything below the form for the pace tool; loaded lazily. */
export default function PaceToolSection({ result, ...rest }: Props) {
  return (
    <>
      {result ? (
        <>
          <PaceToolResults result={result} {...rest} />
          <ShareBar />
        </>
      ) : (
        <PaceToolEmpty />
      )}
      <PaceToolHelp />
    </>
  );
}
