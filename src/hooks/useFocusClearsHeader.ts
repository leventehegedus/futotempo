import { useEffect } from 'react';

/**
 * Keep keyboard focus clear of the sticky header (WCAG 2.2 SC 2.4.11, Focus Not Obscured).
 *
 * `scroll-padding-top` (src/styles/index.css) only covers explicit `scrollIntoView()` calls
 * and large jumps. When Tab moves focus to an element close to the top of the viewport (e.g.
 * right as it scrolls past), the browser's own "bring the focused element into view" step can
 * still leave it rendered behind the header, unmoved even with a much larger
 * `scroll-margin-top` on the element — verified by testing Tab order through the calculator.
 * That native step also animates (it respects `scroll-behavior: smooth` on `html`), so a single
 * correction made the instant focus fires can be partly undone a moment later as the native
 * scroll keeps settling toward its own, header-unaware target. Re-checking on `scrollend`
 * (fired once all scrolling, native or scripted, has settled) catches that case too; where
 * `scrollend` is unsupported, the immediate correction alone still covers most of it.
 */
export function useFocusClearsHeader() {
  useEffect(() => {
    let focused: HTMLElement | null = null;

    function correct() {
      if (!focused || !document.contains(focused)) return;
      const header = document.querySelector('header');
      if (!header) return;
      const headerBottom = header.getBoundingClientRect().bottom;
      const rect = focused.getBoundingClientRect();
      const delta = rect.top - headerBottom - 8;
      if (rect.top < headerBottom && rect.bottom > 0 && Math.abs(delta) > 1) {
        window.scrollBy({ top: delta, behavior: 'instant' });
      }
    }

    function onFocusIn(e: FocusEvent) {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      const header = document.querySelector('header');
      // The header's own controls (including the skip link, which places itself above the
      // header on focus) position themselves correctly already.
      focused = header?.contains(el) ? null : el;
      correct();
    }

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('scrollend', correct);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('scrollend', correct);
    };
  }, []);
}
