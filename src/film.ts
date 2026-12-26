// The film «Una città, cinque saperi»: a drawing becomes a city, every area of knowledge switches on a piece of it, and at
// the end the reader can take one away and see what stops. The clock is a GSAP timeline, so the bar can go back and forth;
// the picture depends only on the time and on the switches. anime.js draws the plan, Motion moves words and switches.
import { animate as tween, createDrawable, stagger } from 'animejs';
import { gsap } from 'gsap';
import { animate as spring } from 'motion';
import { AREAS, type Area } from '../data/areas.ts';
import { along, citySvg, depth, LOST, middle, placed, SPACE, WAY } from './city.ts';
import { still } from './common.ts';

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = film) => root.querySelector<T>(s)!;
const film = document.querySelector<HTMLDialogElement>('.film')!;
const svg = $<SVGSVGElement>('.city');
const caption = $('.film-caption'), end = $('.film-end'), ask = $('.film-ask');
const play = $<HTMLButtonElement>('[data-play]'), bar = $<HTMLInputElement>('.film-bar input');
const switches = [...film.querySelectorAll<HTMLButtonElement>('.switches button')];

svg.innerHTML = citySvg();
const city = $<SVGGElement>('[data-city]'), stars = $<SVGGElement>('[data-stars]');
const rocket = $<SVGGElement>('[data-rocket]'), van = $<SVGGElement>('[data-van]');
const things = $<SVGGElement>('[data-things]');
const standing = [...things.querySelectorAll<SVGGElement>(':scope > [data-depth]')];

/* ---------- The story: when each area comes in, and what is said ---------- */
const AT: Record<Area, number> = { basi: 5, elettrica: 11, calcolo: 17, reti: 23, decisioni: 30 };
const LAUNCH = 37.5, TOP = 42, LANDED = 47, END = 50;
const LINES: [number, string][] = [
  [0, 'Una città, quando ancora è solo un disegno.'],
  ...AREAS.map((a): [number, string] => [AT[a.id], a.film]),
  [LAUNCH - 1.5, 'E poi c’è chi parte.'],
  [TOP - 0.3, 'I gatti cadono in piedi. I razzi no: si misura l’errore e lo si corregge, fino a terra.'],
];

const cam = { x: 0, y: 0, z: 40, zoom: 0.9 };
const show = { van: 0, height: 0 };
const story = gsap
  .timeline({ paused: true, defaults: { ease: 'power2.inOut' }, onUpdate: render, onComplete: finish })
  .to(cam, { zoom: 1, duration: 5 }, 0)
  .to(cam, { x: -100, y: -50, z: 40, zoom: 1.7, duration: 2.5 }, AT.elettrica - 0.5)
  .to(cam, { x: 0, y: 0, z: 40, zoom: 1.1, duration: 2.5 }, AT.elettrica + 3)
  .to(cam, { x: 34, y: 0, z: 25, zoom: 2.2, duration: 2.5 }, AT.calcolo - 0.5)
  .to(cam, { x: 40, y: -40, z: 130, zoom: 1.1, duration: 2.5 }, AT.reti - 0.5)
  .to(cam, { x: 0, y: 0, z: 330, zoom: 0.9, duration: 2.5 }, AT.reti + 2.5)
  .to(cam, { x: 0, y: 0, z: 20, zoom: 1.35, duration: 2 }, AT.decisioni - 1)
  .to(show, { van: 1, duration: 5.2, ease: 'power1.inOut' }, AT.decisioni + 0.5)
  .to(cam, { x: 104, y: 84, z: 50, zoom: 1.9, duration: 1.8 }, LAUNCH - 2)
  .to(show, { height: 1, duration: TOP - LAUNCH, ease: 'power2.in' }, LAUNCH)
  .to(cam, { z: SPACE * 0.9, zoom: 1.2, duration: TOP - LAUNCH, ease: 'power2.in' }, LAUNCH)
  .to(show, { height: 0, duration: LANDED - TOP, ease: 'power2.out' }, TOP)
  .to(cam, { z: 60, zoom: 1.7, duration: LANDED - TOP, ease: 'power2.out' }, TOP)
  .to(cam, { x: 0, y: 0, z: 30, zoom: 0.9, duration: 2.5 }, LANDED + 0.3)
  .to({}, { duration: 0.1 }, END - 0.1);

/* ---------- The picture ---------- */
const NEEDS: Record<Area, Area[]> = { basi: [], elettrica: [], calcolo: ['elettrica'], reti: ['elettrica', 'calcolo'], decisioni: ['elettrica', 'calcolo'] };
const cut = new Set<Area>();
let free = false; // the film is over: the switches rule
let vanTime = 0;

const works = (a: Area) => (free ? !cut.has(a) && NEEDS[a].every((n) => !cut.has(n)) : story.time() >= AT[a]);

let size = { w: 1, h: 1 };
function measure() {
  size = { w: svg.clientWidth, h: svg.clientHeight };
}
let line = '';
function say(text: string) {
  if (text === line) return;
  line = text;
  caption.textContent = text;
  if (!still) spring(caption, { opacity: [0, 1], y: [12, 0] }, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
}

function render() {
  const t = story.time();
  film.dataset.on = AREAS.filter((a) => works(a.id)).map((a) => a.id).join(' ');
  if (free) film.dataset.cut = [...cut].join(' '); // present only at the end, where a missing area breaks what stands
  else delete film.dataset.cut;
  film.classList.toggle('flying', !free && t > LAUNCH - 0.6 && t < LANDED);
  film.classList.toggle('aboard', !free && t > LAUNCH - 1.2 && t < LANDED + 0.5);

  // The whole city fits the window; on a tall phone it may stick out a little at the sides.
  const fit = Math.max(Math.min(size.w / 1120, size.h / 900), size.h / 1900) * cam.zoom;
  const [cx, cy] = middle(cam.x, cam.y, cam.z);
  const down = size.h * (free && size.w <= 960 ? 0.26 : 0.41); // on a phone the switches take the lower half
  city.setAttribute('transform', `translate(${size.w / 2} ${down}) scale(${fit.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`);
  stars.setAttribute('transform', `translate(${size.w / 2} ${size.h * 0.35 + (middle(0, 0, 0)[1] - middle(0, 0, cam.z)[1]) * 0.35})`);

  const height = show.height * SPACE * 0.92;
  rocket.setAttribute('transform', `translate(0 ${(middle(0, 0, height)[1] - middle(0, 0, 0)[1]).toFixed(1)})`);
  moveVan(free && cut.has('decisioni') ? along(LOST, vanTime) : along(WAY, free ? vanTime : show.van));
  bar.value = String(story.progress());
  if (!free) say(LINES.findLast(([from]) => t >= from)![1]);
}
/** The van goes behind some buildings and in front of others: it takes its turn by depth. */
function moveVan(place: [number, number]) {
  van.setAttribute('transform', placed(place));
  const d = depth(place);
  const next = standing.find((g) => Number(g.dataset.depth) > d) ?? null;
  if (van.nextElementSibling !== next) things.insertBefore(van, next);
}
// After the film the van keeps going round, as long as there is somebody to tell it where.
gsap.ticker.add((_, delta) => {
  if (!film.open || !free || still || !works('calcolo')) return;
  vanTime = (vanTime + delta / 9000) % 1;
  render();
});

/* ---------- The end: the switches ---------- */
function finish() {
  free = true;
  vanTime = 0;
  cut.clear();
  caption.hidden = true;
  end.hidden = false;
  play.textContent = 'Rivedi';
  settle(null);
  if (!still) spring(switches, { opacity: [0, 1], y: [16, 0] }, { type: 'spring', stiffness: 380, damping: 26, delay: (i: number) => i * 0.07 });
}
function settle(last: Area | null) {
  for (const b of switches) b.setAttribute('aria-pressed', String(!cut.has(b.dataset.area as Area)));
  ask.textContent = last && cut.has(last) ? AREAS.find((a) => a.id === last)!.without : cut.size === AREAS.length ? 'Ecco: un disegno.' : cut.size ? 'Meglio. Ma manca ancora qualcosa.' : last ? 'Tutto torna a funzionare. Servono tutti e cinque.' : 'Cinque saperi, una città. Prova a toglierne uno.';
  for (const p of film.querySelectorAll<HTMLElement>('[data-courses]')) p.hidden = !(last && cut.has(last) && p.dataset.courses === last);
  render();
}
for (const b of switches) {
  b.addEventListener('click', () => {
    const area = b.dataset.area as Area;
    if (!cut.delete(area)) cut.add(area);
    if (!still) spring(b, { scale: [0.92, 1] }, { type: 'spring', stiffness: 600, damping: 18 });
    settle(area);
  });
}

/* ---------- The controls ---------- */
function resume() {
  free = false;
  caption.hidden = false;
  end.hidden = true;
  play.textContent = 'Pausa';
  if (story.progress() === 1) story.time(0);
  story.play();
}
play.addEventListener('click', () => {
  if (free || story.paused()) return resume();
  story.pause();
  play.textContent = 'Riprendi';
});
bar.addEventListener('input', () => {
  const to = Number(bar.value);
  if (to >= 1) return void story.pause().progress(1), finish();
  if (free) resume();
  story.pause().progress(to);
  play.textContent = 'Riprendi';
  render();
});
$('[data-close]').addEventListener('click', () => film.close());
film.addEventListener('close', () => {
  story.pause();
  document.documentElement.style.overflow = '';
});
addEventListener('resize', () => film.open && (measure(), render()));

export function open() {
  film.showModal();
  document.documentElement.style.overflow = 'hidden'; // the journey behind must not scroll
  measure();
  if (still) return story.progress(1), finish();
  story.time(0);
  resume();
  render();
  // The plan: every line is drawn, before any wall is up.
  tween(createDrawable('.film .b .iso-edge, .film .b .iso-crease, .film [data-city] > .iso-solid .iso-edge, .film .hull .iso-edge'), { draw: ['0 0', '0 1'], duration: 1700, delay: stagger(14), ease: 'inOutQuad' });
}
