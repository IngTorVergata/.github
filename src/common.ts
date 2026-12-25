// Both pages: the fonts, and Motion for the course lists (revealed once as they come into view) and the buttons (they give
// under a press). Nothing moves under "reduce motion".
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/newsreader';
import { animate, inView, press } from 'motion';

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!still) {
  const REVEAL = '.sheet, .path-level, .course-list, .planned-list';
  const seen = new WeakSet();
  // Only what is still below the fold: hiding what the reader already sees would blink.
  for (const el of document.querySelectorAll<HTMLElement>(REVEAL)) {
    if (el.getBoundingClientRect().top < innerHeight) seen.add(el);
    else el.style.opacity = '0';
  }
  inView(REVEAL, (el) => {
    if (seen.has(el)) return;
    seen.add(el);
    animate(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
  });
  press('.btn', (button) => {
    animate(button, { scale: 0.97 }, { duration: 0.12 });
    return () => animate(button, { scale: 1 }, { duration: 0.18 });
  });
}
