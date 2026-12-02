/**
 * Two-line hero headline; each line slides up out of its own mask (see .hero-line).
 * Line 2 is a solid orange highlight, not orange text on the photo: orange on an arbitrary
 * photo pixel can fall under the 3:1 large-text contrast minimum, but ink-on-orange (used for
 * buttons) is a verified 4.9:1.
 */
export function HeroTitle({ line1, line2 }: { line1: string; line2: string }) {
  return (
    <h1 className="h1-display text-paper">
      <span className="hero-line block overflow-hidden pt-[0.14em]">
        <span>{line1}</span>
      </span>
      <span className="hero-line block overflow-hidden pt-[0.14em]">
        <em className="box-decoration-clone bg-orange px-2 text-ink">{line2}</em>
      </span>
    </h1>
  );
}
