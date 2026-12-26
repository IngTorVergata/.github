// The journey of the home page: scrolling makes Vergatto hop along the road and get a part from every area of knowledge,
// until he sits down and his face becomes the page with the courses. GSAP ties the story to the scroll, anime.js draws the
// landmarks and gives the cat its tics, Motion moves what the reader touches. Under "reduce motion" there is one still
// picture, with the cat complete.
import { animate as tween, createDrawable, splitText, stagger } from 'animejs';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate as spring } from 'motion';
import { iso } from '../vendor/anatomy/iso-kit.ts';
import { still } from './common.ts';
import { AREAS } from '../data/areas.ts';
import { catSvg, glass, HOLE, LAST, P, ROUTE, STOPS, TILE_TOP, worldSvg, type Pose } from './world.ts';

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const journey = $('.journey'), stage = $('.stage'), desk = $('.desk'), screen = $('.screen');
const svg = $<SVGSVGElement>('.world'), camera = $<SVGGElement>('[data-camera]');
const bubble = $('.bubble'), poke = $<HTMLButtonElement>('.poke');
const captions = [...document.querySelectorAll<HTMLElement>('[data-caption]')];

$('[data-back]').innerHTML = worldSvg();
const cat = $<SVGGElement>('[data-cat]');

/* ---------- State: the scroll owns the story, the tics own the rest ---------- */
const story = { walk: 0, sit: 0, zoom: 0, screen: 0 };
const tics = { eyes: 1, jump: 0, drop: 0, wag: 0 };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Where the cat is after `walk` hops: over the missing tile it takes two at once, higher. */
function place(walk: number) {
  let from = Math.min(LAST, Math.floor(walk)), to = Math.min(LAST, from + 1), t = walk - from, height = 15;
  if (from === HOLE - 1 || from === HOLE) {
    t = (walk - (HOLE - 1)) / 2;
    [from, to, height] = [HOLE - 1, HOLE + 1, 52];
  }
  const [ax, ay] = ROUTE[from], [bx, by] = ROUTE[to];
  // The feet stay on the tile for a moment before and after every hop.
  const air = clamp((t - 0.15) / 0.7);
  return { x: mix(ax, bx, air), y: mix(ay, by, air), z: height * 4 * air * (1 - air), look: by < ay ? 1 : bx > ax ? 0.6 : 0, from, to, air };
}

let size = { w: 0, h: 0 };
function measure() {
  size = { w: stage.clientWidth, h: stage.clientHeight };
  svg.setAttribute('viewBox', `0 0 ${size.w} ${size.h}`);
}

const pop = gsap.parseEase('back.out(2.2)');

function draw() {
  const at = place(story.walk);
  const flying = at.z + tics.jump + tics.drop;
  const pose: Pose = {
    // A part grows while the cat stands on the tile of its area, a little too much and then right.
    parts: STOPS.map((tile) => pop(clamp((story.walk - tile + 0.15) / 0.3))),
    z: flying,
    sit: story.sit,
    eyes: tics.eyes,
    look: at.look * (1 - story.sit),
    wag: tics.wag,
    screen: story.screen,
  };
  cat.innerHTML = catSvg(pose);
  const [lx, ly] = iso([at.x, at.y, 0], P);
  cat.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)})`);

  // The camera: beside the headline at first, then centred; close to the screen when it opens.
  const wide = size.w > 960;
  const centred = still ? 0 : clamp(story.walk / 2);
  const s = (wide ? clamp(size.w / 1500) * 0.35 + 0.8 : 0.72) * mix(1, 1.25, story.sit);
  const cx = size.w * (wide ? mix(0.74, 0.5, centred) : 0.5);
  const cy = size.h * (wide ? mix(0.6, 0.55, centred) : mix(0.8, 0.5, centred)) + story.sit * 50 * s;
  const tx = cx - lx * s, ty = cy - ly * s;
  let view = new DOMMatrix([s, 0, 0, s, tx, ty]);
  poke.style.translate = `${cx}px ${cy - (TILE_TOP + flying + 20) * 2.2 * s}px`;
  bubble.style.translate = `${cx}px ${cy - (TILE_TOP + flying + 58) * 2.2 * s}px`;

  // The page on the glass. At zoom 0 it is exactly the face of the cat, at zoom 1 exactly the stage; the world
  // turns with it, so that the page never leaves the face it belongs to.
  if (!still) {
    const z = story.zoom;
    screen.classList.toggle('flying', z > 0 && z < 1);
    screen.classList.toggle('off', !z);
    if (z) {
      const [tl, tr, bl] = glass(pose).map(([x, y]) => [(x + lx) * s + tx, (y + ly) * s + ty]);
      const { w, h } = size;
      const on = [(tr[0] - tl[0]) / w, (tr[1] - tl[1]) / w, (bl[0] - tl[0]) / h, (bl[1] - tl[1]) / h, tl[0], tl[1]];
      const m = [1, 0, 0, 1, 0, 0].map((v, i) => mix(on[i], v, z));
      view = new DOMMatrix(m).multiply(new DOMMatrix(on).inverse()).multiply(view);
      const above = stage.getBoundingClientRect().top - desk.getBoundingClientRect().top;
      m[5] += above;
      screen.style.transform = z === 1 && Math.abs(above) < 0.5 ? '' : `matrix(${m.map((v) => v.toFixed(5)).join()})`;
      screen.style.opacity = String(clamp(z * 12));
      screen.style.clipPath = z < 1 ? `inset(0 0 calc(100% - ${h}px) 0 round ${mix(28, 0, z)}px)` : '';
    } else screen.style.transform = screen.style.opacity = screen.style.clipPath = '';
  }
  camera.setAttribute('transform', `matrix(${[view.a, view.b, view.c, view.d, view.e, view.f].map((v) => v.toFixed(4)).join()})`);
}
let dirty = true;
const redraw = () => (dirty = true);

/* ---------- The landmarks draw themselves when the cat gets near, and the caption changes ---------- */
let stop = -2, greeted = false;
const names = captions.map((c) => splitText($('.caption-why', c), { words: true }).words);
function arrive(walk: number) {
  let now = -1;
  STOPS.forEach((tile, n) => walk >= tile - 0.75 && captions[n] && (now = n));
  if (story.sit > 0.1) now = -1;
  if (now === stop) return;
  stop = now;
  captions.forEach((c, n) => c.classList.toggle('on', n === now));
  if (now < 0) return;
  if (AREAS[now].id === 'calcolo' && !greeted) say('Miao.', 1600), (greeted = true);
  tween(names[now], { opacity: [0, 1], y: [10, 0], duration: 420, delay: stagger(28), ease: 'outExpo' });
}
const drawn = new Set<string>();
function sketch(walk: number) {
  for (const [name, tile] of [...STOPS, HOLE + 1].map((t, n): [string, number] => [String(n), t])) {
    if (drawn.has(name) || walk < tile - 2.4) continue;
    drawn.add(name);
    for (const g of document.querySelectorAll<SVGGElement>(`[data-landmark="${name}"]`)) {
      const lines = g.querySelectorAll('.iso-line:not(.steam), .iso-edge, .iso-crease');
      tween(g, { opacity: [0, 1], duration: 300, ease: 'linear' });
      if (lines.length) tween(createDrawable(lines as unknown as SVGElement[]), { draw: ['0 0', '0 1'], duration: 900, delay: stagger(6), ease: 'inOutQuad' });
    }
  }
}

/* ---------- What the cat says when it is touched ---------- */
const BOX = ['Sono una scatola.', 'Qui dentro non c’è nessun gatto.', 'Vivo o morto? Finché non apri, tutti e due.'];
const CAT = ['Miao.', 'Segmentation miao (core dumped).', 'Faccio le fusa a 50 Hz.', 'Cado sempre in piedi: ho la retroazione.', 'Ancora? Ho un esame.', 'Il caffè è più avanti.', 'Va bene, basta: scorri.'];
let said = 0, hush = 0;
function say(text: string, time = 2200) {
  bubble.textContent = text;
  bubble.hidden = false;
  if (!still) spring(bubble, { scale: [0.6, 1], opacity: [0, 1] }, { type: 'spring', stiffness: 520, damping: 22 });
  clearTimeout(hush);
  hush = window.setTimeout(() => (bubble.hidden = true), time);
}
poke.addEventListener('click', () => {
  const lines = story.walk < STOPS[1] ? BOX : CAT;
  say(lines[said++ % lines.length]);
  if (still) return;
  tween(tics, { jump: [{ to: 34, duration: 210, ease: 'outQuad' }, { to: 0, duration: 420, ease: 'outBounce' }], onUpdate: redraw });
});

/* ---------- Start ---------- */
measure();
if (still) {
  Object.assign(story, { walk: LAST, sit: 1 });
  draw();
  addEventListener('resize', () => (measure(), draw()));
} else {
  gsap.registerPlugin(ScrollTrigger);
  gsap.set('[data-landmark]', { opacity: 0 });
  const trip = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: redraw,
    scrollTrigger: { trigger: journey, start: 'top top', end: 'bottom bottom', scrub: 0.4, onRefresh: () => (measure(), redraw()), onUpdate: redraw },
  });
  // He stops at every area long enough to read what it is for.
  let from = 0, t = 0;
  for (const tile of [...STOPS, LAST]) {
    trip.to(story, { walk: tile, duration: (tile - from) * 4 }, t);
    t += (tile - from) * 4;
    if (tile === LAST) break;
    from = tile;
    trip.to(story, { walk: tile + 0.15, duration: 5 }, t); // still on the ground: the first moment of a hop
    t += 5;
  }
  trip
    .to('.hero-text', { autoAlpha: 0, y: -40, duration: 2.5 }, 0.3)
    .to(story, { sit: 1, duration: 5, ease: 'back.out(1.6)' }, t + 1)
    .to(story, { screen: 1, duration: 3 }, t + 7)
    .to(story, { zoom: 1, duration: 14, ease: 'power2.inOut' }, t + 9);

  gsap.ticker.add(() => {
    const seen = journey.getBoundingClientRect().bottom > -innerHeight;
    if (!dirty || !seen) return;
    dirty = false;
    draw();
    arrive(story.walk);
    sketch(story.walk);
    poke.disabled = story.sit > 0;
  });
  // Even when the scrub has settled, the page on the glass must follow the scroll itself.
  addEventListener('scroll', redraw, { passive: true });

  // The keyboard may reach a course while the cat is still on its way: go to the end of the journey first.
  screen.addEventListener('focusin', (e) => {
    if (desk.getBoundingClientRect().top < 1) return;
    desk.scrollIntoView({ behavior: 'instant' });
    (e.target as HTMLElement).scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });

  // Entrance: the words rise, the box falls from the sky onto the first tile.
  tics.drop = scrollY < 50 ? 420 : 0;
  gsap.fromTo('[data-reveal]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' });
  if (tics.drop) tween(tics, { drop: 0, duration: 1100, delay: 250, ease: 'outBounce', onUpdate: redraw });
  // It blinks, and the coffee steams.
  tween(tics, { eyes: [{ to: 0, duration: 70 }, { to: 1, duration: 110 }], loop: true, loopDelay: 2600, delay: 1800, ease: 'linear', onUpdate: () => story.walk < LAST && redraw() });
  tween(tics, { wag: [-1, 1], duration: 1300, loop: true, alternate: true, ease: 'inOutSine', onUpdate: () => story.walk > STOPS[4] - 1 && story.zoom < 1 && redraw() });
  tween('.steam', { opacity: [{ to: 0.9 }, { to: 0 }], translateY: [6, -14], duration: 2200, delay: stagger(500), loop: true, ease: 'inOutSine' });
}

/* ---------- The film: loaded only for who wants to see it ---------- */
$('[data-film]').addEventListener('click', async () => (await import('./film.ts')).open());
