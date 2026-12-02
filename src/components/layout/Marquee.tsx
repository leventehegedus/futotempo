import { hu } from '@/content/hu';

const WORDS = hu.marquee;

/** Huge looping band of race distances; decorative, hidden from assistive tech. */
export function Marquee() {
  // Two identical halves: the animation moves by exactly one half, so the loop is seamless.
  const half = (
    <span className="flex shrink-0 items-center gap-[0.4em] pr-[0.4em]">
      {WORDS.map((w) => (
        <span key={w} className="flex items-center gap-[0.4em]">
          {w}
          <span className="text-orange">+</span>
        </span>
      ))}
    </span>
  );
  return (
    <div aria-hidden="true" className="overflow-hidden py-6 select-none md:py-10">
      <div className="flex w-max animate-[marquee_40s_linear_infinite] font-display text-[clamp(3.5rem,10vw,9rem)] leading-none font-medium tracking-[-0.05em] text-ink/10 uppercase motion-reduce:animate-none">
        {half}
        {half}
      </div>
    </div>
  );
}
