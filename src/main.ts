// The home page: GSAP plays the one entrance on load, anime.js slides the drawers of the catalogue (it tweens the drawer's
// depth and the anatomy kit redraws the drawer). All of it is off under "reduce motion".
import { animate as tween } from 'animejs';
import { gsap } from 'gsap';
import { drawerSvg, OUT_MAX, OUT_PEEK, OUT_REST, projection } from './cabinet.ts';
import { still } from './common.ts';

const P = projection();
const name = document.querySelector<HTMLElement>('[data-readout="name"]')!;
const status = document.querySelector<HTMLElement>('[data-readout="status"]')!;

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
// Pointing at a drawer pulls it out: all the way to its cards, or far enough to show it is still empty.
for (const link of document.querySelectorAll<SVGAElement>('[data-open]')) {
  const code = link.dataset.open!;
  const d = drawers.get(code)!;
  link.addEventListener('pointerenter', () => {
    pull(code, d.notes ? OUT_MAX : OUT_PEEK);
    name.textContent = link.dataset.name!;
    status.textContent = link.dataset.status!;
  });
  link.addEventListener('pointerleave', () => pull(code, d.rest));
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
}
