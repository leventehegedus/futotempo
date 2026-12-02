import type { PhotoSource } from '@/assets/photos';
import { cn } from '@/lib/utils';

/** Decorative photo that opens from a clip mask and slowly zooms out while scrolled past. */
export function Photo({ src, className }: { src: PhotoSource; className?: string }) {
  return (
    <div className={cn('photo-reveal overflow-hidden bg-ink', className)}>
      <picture>
        <source srcSet={src.webp} type="image/webp" />
        <img
          src={src.jpg}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </picture>
    </div>
  );
}

/** Full-bleed photo behind a dark hero band, darkened for legible white text. */
export function HeroPhoto({ src }: { src: PhotoSource }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      <picture>
        <source srcSet={src.webp} type="image/webp" />
        <img
          src={src.jpg}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="hero-photo h-full w-full object-cover opacity-90"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/10" />
    </div>
  );
}
