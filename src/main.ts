// Motion with a purpose, one library per job, all of it off under "reduce motion":
// GSAP plays the one entrance on load, anime.js slides the drawers of the catalogue (it tweens the drawer's depth and
// the anatomy kit redraws the drawer), Motion reveals the course cards and answers a press on the buttons.
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/newsreader';
import { animate as tween } from 'animejs';
import { gsap } from 'gsap';
import { animate, inView, press } from 'motion';
import { drawerSvg, OUT_MAX, OUT_PEEK, OUT_REST, projection } from './cabinet.ts';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = projection();
const readout = document.querySelector<HTMLElement>('[data-readout]');

/* ---------- The catalogue: one drawer per course; those with notes stand open, the others are still empty ---------- */
interface Drawer {
  g: SVGGElement;
  i: number;
  notes: boolean;
  rest: number; // depth when nobody points at its course
  depth: { out: number }; // tweened by anime.js
  run: { pause(): unknown } | null;
}
const drawers = new Map<string, Drawer>();
for (const g of document.querySelectorAll<SVGGElement>('[data-drawer][data-course]')) {
  const notes = g.hasAttribute('data-notes');
  drawers.set(g.dataset.course!, { g, i: Number(g.dataset.drawer), notes, rest: notes ? OUT_REST : 0, depth: { out: notes ? OUT_REST : 0 }, run: null });
}
function pull(code: string, to: number, duration = 650) {
  const d = drawers.get(code);
  if (!d) return;
  const draw = () => (d.g.innerHTML = drawerSvg(d.i, d.depth.out, code, P, d.notes));
  d.run?.pause();
  if (still) {
    d.depth.out = to;
    return draw();
  }
  d.run = tween(d.depth, { out: to, duration, ease: 'outExpo', onUpdate: draw });
}
// Pointing at a course pulls its drawer out: all the way to its cards, or far enough to show it is still empty.
for (const card of document.querySelectorAll<HTMLElement>('[data-course][data-readout]')) {
  const code = card.dataset.course!;
  const d = drawers.get(code);
  if (!d) continue;
  const open = () => {
    pull(code, d.notes ? OUT_MAX : OUT_PEEK);
    if (readout) readout.textContent = card.dataset.readout ?? '';
  };
  const rest = () => pull(code, d.rest);
  card.addEventListener('pointerenter', open);
  card.addEventListener('pointerleave', rest);
  card.addEventListener('focusin', open);
  card.addEventListener('focusout', (e) => !card.contains(e.relatedTarget as Node | null) && rest());
}

if (!still) {
  /* ---------- Entrance: header, words and plate rise in turn, then the course drawers open ---------- */
  for (const [code, d] of drawers) {
    d.depth.out = 0;
    d.g.innerHTML = drawerSvg(d.i, 0, code, P, d.notes);
  }
  gsap
    .timeline({ defaults: { duration: 0.6, ease: 'power3.out' } })
    .fromTo('[data-reveal]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.06, clearProps: 'transform' })
    .call(() => drawers.forEach((d, code) => d.notes && pull(code, OUT_REST, 900)), undefined, '-=0.25');

  /* ---------- Course cards fade and rise once as they come into view; buttons give under a press ---------- */
  const seen = new WeakSet();
  for (const card of document.querySelectorAll<HTMLElement>('.course, .planned-list')) card.style.opacity = '0';
  inView(
    '.course, .planned-list',
    (card) => {
      if (seen.has(card)) return;
      seen.add(card);
      animate(card, { opacity: [0, 1], y: [8, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    },
    { amount: 0.25 },
  );
  press('.btn', (button) => {
    animate(button, { scale: 0.97 }, { duration: 0.12 });
    return () => animate(button, { scale: 1 }, { duration: 0.18 });
  });
}
