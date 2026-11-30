import { cn } from '@/lib/utils';

/** Decorative photo that opens from a clip mask and slowly zooms out while scrolled past. */
export function Photo({ src, className }: { src: string; className?: string }) {
  return (
    <div className={cn('photo-reveal overflow-hidden bg-ink', className)}>
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/** Full-bleed photo behind a dark hero band, darkened for legible white text. */
export function HeroPhoto({ src }: { src: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      <img
        src={src}
        alt=""
        fetchPriority="high"
        decoding="async"
        className="hero-photo h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/10" />
    </div>
  );
}
