// The city of the film (src/film.ts), drawn once with the anatomy kit. What is lit, moving or broken is decided by the
// areas listed in the attributes of the film and by src/style.css; here everything has just its place.
import * as k from '../vendor/anatomy/iso-kit.ts';
import type { Flat, Plan, Plane, Point3 } from '../vendor/anatomy/iso-kit.ts';
import { antenna, box, catSvg, line, P, quad, S, TILE_TOP } from './world.ts';

export const GROUND = 6;
export const PAD: Plane = [112, 88];
export const SPACE = 470; // height the rocket reaches, where the satellite is
const MAST: Plane = [112, -92];
const MAST_TIP: Point3 = [...MAST, GROUND + 139];

const at = ([x, y, z]: Point3) => k.iso([x, y, z], P);
/** Moves a drawing made around the origin to its place. */
export const placed = ([x, y]: Plane, z = GROUND) => {
  const [ox, oy] = k.iso([0, 0, 0], P), [px, py] = k.iso([x, y, z], P);
  return `translate(${(px - ox).toFixed(1)} ${(py - oy).toFixed(1)})`;
};
/** The same city at every visit. */
const chance = (n: number) => ((n * 7919 + 104729) % 1000) / 1000;

function building(w: number, d: number, h: number, seed: number) {
  const plan: Plan = { x: -w / 2, y: -d / 2, w, d, r: 1.5 };
  const out = [box(plan, 0, h, { tone: 'hi' })];
  let n = seed * 100;
  const windows = (across: number, corner: (u: number, z: number) => Point3) => {
    const columns = Math.floor((across - 6) / 8), step = (across - 6) / columns;
    for (let z = 8; z < h - 9; z += 12) {
      for (let c = 0; c < columns; c++) {
        const u = -across / 2 + 3 + c * step + 1.4, size = step - 2.8;
        const lit = chance(++n) > 0.28;
        out.push(`<path class="window${lit ? ' lit' : ''}" style="--d:${(chance(n * 3) * 1.6).toFixed(2)}s" d="${quad([corner(u, z), corner(u + size, z), corner(u + size, z + 6.5), corner(u, z + 6.5)])}"/>`);
      }
    }
  };
  windows(w, (u, z) => [u, d / 2, z]);
  windows(d, (u, z) => [w / 2, -u, z]);
  return out.join('');
}

function turbine() {
  const [hx, hy] = at([0, 0, 118]);
  const blade = '<path class="blade" d="M-2.500 0C-6 -16 -3 -50 0 -62C2 -50 4 -16 2.500 0z"/>'.replaceAll('2.500', '2.5');
  return S(k.cylinder(0, 0, 8, 0, 3, P, 28), { tone: 'mid' }) + S(k.cylinder(0, 0, 2.4, 3, 114, P, 20), { tone: 'hi' }) + `<g transform="translate(${hx} ${hy})"><g class="blades">${[0, 120, 240].map((a) => `<g transform="rotate(${a})">${blade}</g>`).join('')}</g><circle class="hub" r="5"/></g>`;
}

function dataCentre() {
  const out = [box({ x: -30, y: -27, w: 60, d: 54, r: 2 }, 0, 4)];
  for (const [n, y] of [-16, 6].entries()) {
    out.push(box({ x: -26, y: y - 8, w: 52, d: 16, r: 1 }, 4, 40, { tone: 'hi' }));
    for (let c = 0; c < 4; c++) for (let r = 0; r < 5; r++) out.push(`<path class="led" style="--d:${(chance(n * 40 + c * 7 + r * 13) * 2).toFixed(2)}s" d="${quad([[-23 + c * 12.4, y + 8, 8 + r * 7], [-14 + c * 12.4, y + 8, 8 + r * 7], [-14 + c * 12.4, y + 8, 11 + r * 7], [-23 + c * 12.4, y + 8, 11 + r * 7]])}"/>`);
  }
  return out.join('');
}

/** The rocket stands on the origin; Vergatto looks out of its window. */
function rocket() {
  const R = 13;
  const [cx, base] = at([0, 0, 14]), [, shoulder] = at([0, 0, 74]), [, tip] = at([0, 0, 112]);
  const r = at([R, -R, 14])[0] / Math.SQRT2 - cx / Math.SQRT2 + 0;
  const [wx, wy] = at([R * 0.68, R * 0.74, 60]);
  const fin = (side: number) => `<path class="fin" d="M${cx + side * r * 0.85} ${base - 26}L${cx + side * (r + 17)} ${base + 12}l${-side * 5} 5L${cx + side * r * 0.7} ${base + 4}z"/>`;
  return [
    `<path class="flame" d="M${cx - r * 0.55} ${base + 5}C${cx - r * 0.8} ${base + 34} ${cx - 4} ${base + 46} ${cx} ${base + 74}C${cx + 4} ${base + 46} ${cx + r * 0.8} ${base + 34} ${cx + r * 0.55} ${base + 5}z"/>`,
    `<path class="flame inner" d="M${cx - r * 0.3} ${base + 5}C${cx - r * 0.4} ${base + 22} ${cx - 2} ${base + 28} ${cx} ${base + 44}C${cx + 2} ${base + 28} ${cx + r * 0.4} ${base + 22} ${cx + r * 0.3} ${base + 5}z"/>`,
    fin(-1), fin(1),
    S(k.cylinder(0, 0, R, 14, 60, P, 40), { tone: 'hi' }),
    `<path class="nose" d="M${cx - r} ${shoulder}C${cx - r} ${shoulder - 34} ${cx - 8} ${tip} ${cx} ${tip}S${cx + r} ${shoulder - 34} ${cx + r} ${shoulder}A${r} ${r / 2} 0 0 1 ${cx - r} ${shoulder}z"/>`,
    `<path class="fin" d="M${cx + 1} ${base - 14}l5 6v26l-8 3v-30z"/>`,
    `<circle class="porthole" cx="${wx - 7}" cy="${wy}" r="12.500"/>`.replace('12.500', '12.5'),
    `<g class="pilot"><ellipse cx="${wx - 11}" cy="${wy}" rx="2.4" ry="3.6"/><ellipse cx="${wx - 2.5}" cy="${wy}" rx="2.4" ry="3.6"/></g>`,
  ].join('');
}

function satellite() {
  const panel = (x: number) => S(k.slabOf({ x: x - 20, y: -9, w: 40, d: 18, r: 0.5 }, 0, 1.4, P, 2), { tone: 'hi', inner: [-10, 0, 10].map((o) => line([x + o, -9, 1.4], [x + o, 9, 1.4], 'mid')).join('') });
  return panel(-34) + box({ x: -10, y: -10, w: 20, d: 20, r: 1.5 }, -8, 18, { tone: 'hi' }) + panel(34) + `<circle class="beacon" cx="${at([0, 0, -12])[0]}" cy="${at([0, 0, -12])[1]}" r="4"/>`;
}

const van = `${box({ x: -9, y: -5, w: 13, d: 10, r: 0.8 }, 1.6, 9.5, { tone: 'hi' })}${box({ x: 4, y: -5, w: 5.5, d: 10, r: 0.8 }, 1.6, 6, { tone: 'hi' })}`;

/* ---------- Streets, the grid of the current and the way of the van ---------- */
const STREETS_X = [-78, -4, 72], STREETS_Y = [-46, 44];
/** The way the algorithm finds, corner by corner. */
export const WAY: Plane[] = [[-150, 44], [-4, 44], [-4, -46], [150, -46]];
/** The way of who has no algorithm: up and down, always the same block. */
export const LOST: Plane[] = [[-150, 44], [-78, 44], [-78, 110], [-78, 44], [-150, 44]];
export function along(way: Plane[], t: number) {
  const lengths = way.slice(1).map(([x, y], i) => Math.abs(x - way[i][0]) + Math.abs(y - way[i][1]));
  let left = t * lengths.reduce((a, b) => a + b, 0), i = 0;
  while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
  const [a, b] = [way[i], way[i + 1]], f = Math.min(1, left / lengths[i]);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] as Plane;
}
const flat = (points: Plane[], z = GROUND) => k.pathOf(points.map(([x, y]) => at([x, y, z])));
function streets() {
  const strip = (x: number, y: number, w: number, d: number) => `<path class="street" d="${quad([[x, y, GROUND], [x + w, y, GROUND], [x + w, y + d, GROUND], [x, y + d, GROUND]])}"/>`;
  const wires: Plane[][] = [[[-118, -60], [-118, -34], [150, -34]], [[-44, -34], [-44, 8]], [[34, -34], [34, 8]], [[112, -34], [112, 80]], [[-118, -34], [-118, 88]], [[-118, 56], [60, 56]], [[34, -34], [34, -70]], [[-44, -34], [-44, -70]], [[112, -34], [112, -80]]];
  return [
    ...STREETS_X.map((x) => strip(x - 8, -130, 16, 260)),
    ...STREETS_Y.map((y) => strip(-160, y - 8, 320, 16)),
    ...wires.map((w) => `<path class="wire" d="${flat(w)}"/><path class="current" d="${flat(w)}"/>`),
    `<path class="way" d="${flat(WAY)}"/>`,
  ].join('');
}

/** A link through the air: a wide arc, along which the packets run. */
function link(from: Point3, to: Point3, bend: number) {
  const [ax, ay] = at(from), [bx, by] = at(to);
  const d = `M${ax.toFixed(1)} ${ay.toFixed(1)}Q${((ax + bx) / 2 + bend).toFixed(1)} ${(Math.min(ay, by) - Math.abs(bx - ax) * 0.35).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  return `<path class="link" d="${d}"/><path class="packets" d="${d}"/>`;
}

/** Everything that stands on the ground, with its place; the film keeps the van between them, by depth. */
const THINGS: { place: Plane; name: string; svg: string }[] = [
  { place: [-134, -96], name: 'b', svg: turbine() },
  { place: [-104, -72], name: 'b', svg: turbine() },
  { place: [-42, -92], name: 'b', svg: building(46, 44, 84, 1) },
  { place: [34, -92], name: 'b', svg: building(44, 44, 128, 2) },
  { place: MAST, name: 'b', svg: antenna(0, 0, 130) },
  { place: [-120, 0], name: 'b', svg: building(48, 46, 58, 3) },
  { place: [-42, 0], name: 'b', svg: building(44, 46, 70, 4) },
  { place: [34, 0], name: 'b', svg: dataCentre() },
  { place: [114, 0], name: 'b', svg: building(48, 44, 46, 5) },
  { place: [-120, 92], name: 'b', svg: building(46, 46, 34, 6) },
  { place: [-42, 92], name: 'b', svg: building(44, 46, 48, 7) },
  { place: [28, 92], name: 'b', svg: building(38, 44, 24, 8) },
  { place: PAD, name: 'pad', svg: '' },
];
export const depth = ([x, y]: Plane) => k.depthOf([x, y, 0], P);

export function citySvg() {
  const pad = S(k.cylinder(0, 0, 32, 0, 4, P, 44, 0.6), { tone: 'hi' }) + k.lineSvg(k.ring(0, 0, 25, 4, P), { tone: 'mid' });
  const things = [...THINGS].sort((a, b) => depth(a.place) - depth(b.place));
  const roof = (i: number, z: number): Point3 => [...THINGS[i].place, z + GROUND];
  const star = (n: number) => `<circle cx="${(chance(n * 5 + 1) * 2 - 1) * 1500}" cy="${-chance(n * 11 + 3) * 2600}" r="${(0.8 + chance(n * 17) * 1.6).toFixed(1)}" style="--d:${(chance(n) * 3).toFixed(1)}s"/>`;
  const cat = catSvg({ parts: [1, 1, 1, 1, 1], z: -TILE_TOP, sit: 0.6, eyes: 1, look: 0, wag: 0.5, screen: 0 });
  return [
    `<g data-stars>${Array.from({ length: 150 }, (_, n) => star(n)).join('')}</g>`,
    '<g data-city>',
    box({ x: -160, y: -130, w: 320, d: 260, r: 10 }, 0, GROUND, { tone: 'hi' }, 1),
    streets(),
    '<g data-things>',
    ...things.map(({ place, name, svg }, n) =>
      name === 'pad'
        ? `<g data-depth="${depth(place)}" transform="${placed(place)}">${pad}<g data-rocket><g class="hull">${rocket()}</g></g><g data-cat transform="translate(0 0)"><g transform="translate(-104 28) scale(.62)">${cat}</g></g></g>`
        : `<g data-depth="${depth(place)}" transform="${placed(place)}"><g class="b" style="--tilt:${(n % 2 ? 1 : -1) * (5 + ((n * 7) % 9))}deg">${svg}</g></g>`,
    ),
    `<g data-van>${van}</g>`,
    '</g>',
    link(roof(6, 70), MAST_TIP, 0), link(roof(9, 34), MAST_TIP, -30), link(MAST_TIP, [0, 0, SPACE], 60), link([0, 0, SPACE], roof(5, 58), -60),
    `<g data-satellite transform="${placed([0, 0], SPACE)}">${satellite()}</g>`,
    '</g>',
  ].join('');
}
export const middle = (x: number, y: number, z: number): Flat => at([x, y, z]);
