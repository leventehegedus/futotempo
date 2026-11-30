import { zoneCopy } from '@/content/hu';
import { ZONE_IDS } from '@/lib/pace';

const WORDS = ZONE_IDS.map((id) => zoneCopy[id].name);

/** Decorative orange band with the five zone names scrolling; hidden from assistive tech. */
export function Marquee() {
  // Two identical halves: the animation moves by exactly one half, so the loop is seamless.
  const half = (
    <span className="flex shrink-0 items-center gap-8 pr-8">
      {WORDS.map((w) => (
        <span key={w} className="flex items-center gap-8">
          {w}
          <span>·</span>
        </span>
      ))}
    </span>
  );
  return (
    <div aria-hidden="true" className="overflow-hidden bg-orange py-4 text-ink select-none">
      <div className="flex w-max animate-[marquee_28s_linear_infinite] font-display text-xl font-bold tracking-[-0.06em] uppercase md:text-2xl">
        {half}
        {half}
        {half}
        {half}
      </div>
    </div>
  );
}
