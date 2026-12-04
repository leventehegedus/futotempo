import { useEffect, useRef } from 'react';
import type { PhotoSource } from '@/assets/photos';
import { cn } from '@/lib/utils';
import { useParallax } from '@/hooks/useParallax';

/**
 * Decorative photo with "+" marks on its top corners; it opens from a clip mask and drifts
 * (parallax) while scrolled past. The marks sit on the outer box so the clip cannot hide them.
 */
export function Photo({ src, className }: { src: PhotoSource; className?: string }) {
  const parallaxRef = useParallax<HTMLImageElement>(12);
  return (
    <div className={cn('plus-corners', className)}>
      <div className="photo-reveal photo-grain h-full w-full overflow-hidden bg-ink">
        <picture>
          <source srcSet={src.webp} type="image/webp" />
          <img
            ref={parallaxRef}
            src={src.jpg}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
    </div>
  );
}

/**
 * Full-bleed photo behind a dark hero band, darkened for legible white text, drifting on scroll.
 * The band (the parent section) and the photo keep their tallest height until the width
 * changes, so a form that shrinks (fewer fields) neither shortens the band nor recrops the photo.
 */
export function HeroPhoto({ src }: { src: PhotoSource }) {
  const parallaxRef = useParallax<HTMLImageElement>(14);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = boxRef.current;
    const band = box?.parentElement;
    if (!box || !band) return;
    let width = -1;
    let height = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const r = entry.contentRect;
      if (r.width !== width) {
        // New width: let the band find its natural height again.
        width = r.width;
        band.style.minHeight = '';
        height = band.offsetHeight;
      } else if (r.height > height) {
        height = r.height;
      } else {
        return;
      }
      band.style.minHeight = `${height}px`;
      box.style.setProperty('--hero-photo-h', `${height}px`);
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
      band.style.minHeight = '';
    };
  }, []);
  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="photo-grain absolute! inset-0 -z-10 overflow-hidden"
    >
      <picture>
        <source srcSet={src.webp} type="image/webp" />
        <img
          ref={parallaxRef}
          src={src.jpg}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="hero-photo h-[var(--hero-photo-h,100%)] w-full object-cover opacity-90"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/10" />
    </div>
  );
}
