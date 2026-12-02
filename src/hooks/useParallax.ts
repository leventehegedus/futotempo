import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Ref for an element that should drift vertically at a fraction of scroll speed
 * while its parent section passes through the viewport (classic parallax).
 * Travel is centered on 0 (-yPercent/2 to +yPercent/2) so a matching scale-up
 * class (half that margin on each side) keeps the element covering its box.
 * No-ops under prefers-reduced-motion.
 */
export function useParallax<T extends HTMLElement>(yPercent = 15) {
  const ref = useRef<T>(null);
  const half = yPercent / 2;

  useGSAP(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      ref.current,
      { yPercent: -half },
      {
        yPercent: half,
        ease: 'none',
        scrollTrigger: {
          trigger: ref.current.parentElement ?? ref.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  }, { scope: ref });

  return ref;
}
