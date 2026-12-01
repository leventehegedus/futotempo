/** Two-line hero headline; each line slides up out of its own mask (see .hero-line). */
export function HeroTitle({ line1, line2 }: { line1: string; line2: string }) {
  return (
    <h1 className="h1-display text-paper">
      <span className="hero-line block overflow-hidden pt-[0.14em]">
        <span>{line1}</span>
      </span>
      <span className="hero-line block overflow-hidden pt-[0.14em]">
        <em className="text-orange">{line2}</em>
      </span>
    </h1>
  );
}
