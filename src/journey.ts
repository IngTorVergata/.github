// The journey of the home page: scrolling makes Vergatto hop along the road and get a part from every area of knowledge,
// until he jumps on a new "VIA" tile, is a box again and the picture is the one of the beginning: there the scroll goes back to the top, and the road never ends. GSAP ties the story to the scroll, anime.js draws the
// landmarks and gives the cat its tics, Motion moves what the reader touches. Under "reduce motion" there is one still
// picture, with the cat complete.
import { animate as tween, createDrawable, splitText, stagger } from 'animejs';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate as spring } from 'motion';
import { iso } from '../vendor/anatomy/iso-kit.ts';
import { still } from './common.ts';
import { AREAS } from '../data/areas.ts';
import { catSvg, HOLE, LAP, LAST, P, ROUTE, STOPS, TILE_TOP, worldSvg, type Pose } from './world.ts';

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const journey = $('.journey'), stage = $('.stage');
const svg = $<SVGSVGElement>('.world'), camera = $<SVGGElement>('[data-camera]');
const bubble = $('.bubble'), poke = $<HTMLButtonElement>('.poke');
const captions = [...document.querySelectorAll<HTMLElement>('[data-caption]')];

$('[data-back]').innerHTML = worldSvg();
const cat = $<SVGGElement>('[data-cat]'), lap = $<SVGGElement>('[data-lap]');

/* ---------- State: the scroll owns the story, the tics own the rest ---------- */
const story = { walk: 0 };
const tics = { eyes: 1, jump: 0, drop: 0, wag: 0 };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Where the cat is after `walk` hops: over the missing tile it takes two at once, higher. */
function place(walk: number) {
  let from = Math.min(LAST, Math.floor(walk)), to = from + 1, t = walk - from, height = from === LAST ? 40 : 15;
  if (from === HOLE - 1 || from === HOLE) {
    t = (walk - (HOLE - 1)) / 2;
    [from, to, height] = [HOLE - 1, HOLE + 1, 52];
  }
  const [ax, ay] = ROUTE[from], [bx, by] = ROUTE[to] ?? LAP;
  // The feet stay on the tile for a moment before and after every hop.
  const air = clamp((t - 0.15) / 0.7);
  return { x: mix(ax, bx, air), y: mix(ay, by, air), z: height * 4 * air * (1 - air), look: by < ay ? 1 : 0.6 };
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
  const again = clamp((story.walk - LAST - 0.2) / 0.5); // the last hop: every part goes back into the box
  const pose: Pose = {
    // A part grows while the cat stands on the tile of its area, a little too much and then right.
    parts: STOPS.map((tile) => still ? 1 : pop(clamp((story.walk - tile + 0.15) / 0.3)) * (1 - again)),
    z: flying,
    eyes: tics.eyes,
    look: at.look,
    wag: tics.wag,
  };
  cat.innerHTML = catSvg(pose);
  const [lx, ly] = iso([at.x, at.y, 0], P);
  cat.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)})`);

  lap.style.opacity = String(1 - clamp(story.walk - LAST)); // the old road leaves room for the headline

  // The camera: beside the headline at first, then centred, and beside it again at the end.
  const wide = size.w > 960;
  const centred = clamp(story.walk / 2) * (1 - clamp(story.walk - LAST));
  const s = wide ? clamp(size.w / 1500) * 0.35 + 0.8 : 0.72;
  const cx = size.w * (wide ? mix(0.74, 0.5, centred) : 0.5);
  const cy = size.h * (wide ? mix(0.6, 0.55, centred) : mix(0.86, 0.5, centred));
  const tx = cx - lx * s, ty = cy - ly * s;
  poke.style.translate = `${cx}px ${cy - (TILE_TOP + flying + 20) * 2.2 * s}px`;
  bubble.style.translate = `${cx}px ${cy - (TILE_TOP + flying + 58) * 2.2 * s}px`;

  camera.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`);
}
let dirty = true;
const redraw = () => (dirty = true);

/* ---------- The landmarks draw themselves when the cat gets near, and the caption changes ---------- */
let stop = -2, greeted = false;
const names = captions.map((c) => splitText($('.caption-why', c), { words: true }).words);
function arrive(walk: number) {
  let now = -1;
  STOPS.forEach((tile, n) => walk >= tile - 0.75 && captions[n] && (now = n));
  if (walk > LAST + 0.1) now = -1;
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
  const lines = !still && (story.walk < STOPS[1] || story.walk > LAST + 0.5) ? BOX : CAT;
  say(lines[said++ % lines.length]);
  if (still) return;
  tween(tics, { jump: [{ to: 34, duration: 210, ease: 'outQuad' }, { to: 0, duration: 420, ease: 'outBounce' }], onUpdate: redraw });
});

/* ---------- Start ---------- */
measure();
if (still) {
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
  // From the top: the last hop ends on the first picture.
  trip
    .to('.hero-text', { autoAlpha: 0, y: -40, duration: 2.5 }, 0.3)
    .to(story, { walk: LAST + 1, duration: 7 }, t + 2)
    .to('.hero-text', { autoAlpha: 1, y: 0, duration: 2.5 }, t + 7)
    .to({}, { duration: 1 }, t + 9.5);

  /** A new lap: the scroll goes to the top without a visible step, and the landmarks are ready to be drawn again. */
  const restart = () => {
    const trigger = trip.scrollTrigger!;
    scrollTo({ top: 0, behavior: 'instant' });
    trigger.update();
    trigger.getTween()?.progress(1); // or the smoothing of the scroll would play the whole journey backwards
    trip.progress(0);
    drawn.clear();
    drawn.add('0');
    gsap.set('[data-landmark]:not([data-landmark="0"])', { opacity: 0 });
  };

  gsap.ticker.add(() => {
    if (trip.progress() > 0.999) restart();
    if (!dirty) return;
    dirty = false;
    draw();
    arrive(story.walk);
    sketch(story.walk);
  });
  // Entrance: the words rise, the box falls from the sky onto the first tile.
  tics.drop = scrollY < 50 ? 420 : 0;
  gsap.fromTo('[data-reveal]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' });
  if (tics.drop) tween(tics, { drop: 0, duration: 1100, delay: 250, ease: 'outBounce', onUpdate: redraw });
  // It blinks, and the coffee steams.
  tween(tics, { eyes: [{ to: 0, duration: 70 }, { to: 1, duration: 110 }], loop: true, loopDelay: 2600, delay: 1800, ease: 'linear', onUpdate: redraw });
  tween(tics, { wag: [-1, 1], duration: 1300, loop: true, alternate: true, ease: 'inOutSine', onUpdate: () => story.walk > STOPS[4] - 1 && redraw() });
  tween('.steam', { opacity: [{ to: 0.9 }, { to: 0 }], translateY: [6, -14], duration: 2200, delay: stagger(500), loop: true, ease: 'inOutSine' });
}

/* ---------- The film: loaded only for who wants to see it ---------- */
$('[data-film]').addEventListener('click', async () => (await import('./film.ts')).open());
