// Motion with a purpose, one library per job, all of it off under "reduce motion":
// GSAP plays the one entrance on load, anime.js slides the drawers of the catalogue (it tweens the drawer's depth and
// the anatomy kit redraws the drawer), Motion reveals the course cards and answers a press on the buttons.
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/newsreader';
import { animate as tween } from 'animejs';
import { gsap } from 'gsap';
import { animate, inView, press } from 'motion';
import { drawerSvg, OUT_MAX, OUT_REST, projection } from './cabinet.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = projection();
const readout = document.querySelector('[data-readout]');

/* ---------- The catalogue: one drawer per course with notes ---------- */
const drawers = new Map();
for (const g of document.querySelectorAll('[data-drawer][data-course]')) {
  drawers.set(g.dataset.course, { g, i: Number(g.dataset.drawer), depth: { out: OUT_REST }, run: null });
}
function pull(code, to, duration = 650) {
  const d = drawers.get(code);
  if (!d) return;
  const draw = () => (d.g.innerHTML = drawerSvg(d.i, d.depth.out, code, P));
  d.run?.pause();
  if (still) {
    d.depth.out = to;
    return draw();
  }
  d.run = tween(d.depth, { out: to, duration, ease: 'outExpo', onUpdate: draw });
}
for (const card of document.querySelectorAll('.course[data-readout]')) {
  const code = card.dataset.course;
  const open = () => {
    pull(code, OUT_MAX);
    readout.textContent = card.dataset.readout;
  };
  const rest = () => pull(code, OUT_REST);
  card.addEventListener('pointerenter', open);
  card.addEventListener('pointerleave', rest);
  card.addEventListener('focusin', open);
  card.addEventListener('focusout', (e) => !card.contains(e.relatedTarget) && rest());
}

if (!still) {
  /* ---------- Entrance: header, words and plate rise in turn, then the course drawers open ---------- */
  for (const [code, d] of drawers) {
    d.depth.out = 0;
    d.g.innerHTML = drawerSvg(d.i, 0, code, P);
  }
  gsap
    .timeline({ defaults: { duration: 0.6, ease: 'power3.out' } })
    .fromTo('[data-reveal]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.06, clearProps: 'transform' })
    .call(() => drawers.forEach((_, code) => pull(code, OUT_REST, 900)), undefined, '-=0.25');

  /* ---------- Course cards fade and rise once as they come into view; buttons give under a press ---------- */
  const seen = new WeakSet();
  for (const card of document.querySelectorAll('.course')) card.style.opacity = '0';
  inView(
    '.course',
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
