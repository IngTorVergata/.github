// The world of the home page, drawn with the anatomy kit (vendor/anatomy): a road of tiles, one landmark per area of
// knowledge (data/areas.ts), and Vergatto, the mascot, who starts as a cardboard box and gets a part from each area.
// Only drawing: src/journey.ts decides where everything is; src/city.ts reuses the helpers.
import * as k from '../vendor/anatomy/iso-kit.ts';
import type { Flat, Plan, Plane, Point3, Projection, SolidPaths, SolidStyle } from '../vendor/anatomy/iso-kit.ts';

export const P: Projection = { origin: [0, 0], scale: 2, azimuth: 52 };
const PITCH = 60; // from the centre of a tile to the next, in world units
const TILE = 52;
export const TILE_TOP = 5;

export const S = (paths: SolidPaths, style: SolidStyle) => k.solidSvg(paths, style);
export const box = (plan: Plan, z: number, h: number, style: SolidStyle = { tone: 'mid' }, bevel = 0.5) => S(k.slabOf(plan, z, h, P, 4, bevel), style);
export const line = (from: Point3, to: Point3, tone: 'mid' | 'lo' | 'faint' | 'lit' = 'lo') => k.lineSvg(k.segment(from, to, P), { tone, free: true });
export const quad = (points: Point3[]) => k.pathOf(points.map((p) => k.iso(p, P)), true);
const topText = (at: Plane, z: number, text: string, size: number, tone: 'hi' | 'mid' | 'lo' = 'mid') => k.faceTextSvg(k.topMatrix(at, z, P), text, { size, tone, anchor: 'middle' });
export const frontText = (at: Plane, z: number, text: string, size: number, tone: 'hi' | 'mid' | 'lo' = 'mid') => k.faceTextSvg(k.sideMatrix(at, z, P, 'left'), text, { size, tone, anchor: 'middle' });

/* ---------- The route: one step per tile, right or up on the plan ---------- */
export const ROUTE: Plane[] = [[0, 0]];
for (const step of 'xxxyyxxxyyxxxx') {
  const [x, y] = ROUTE.at(-1)!;
  ROUTE.push(step === 'x' ? [x + PITCH, y] : [x, y - PITCH]);
}
export const LAST = ROUTE.length - 1;
/** After the last tile the road starts again: one more step is the first tile of a new lap, moved here on the plan. */
export const LAP: Plane = [ROUTE[LAST][0] + PITCH, ROUTE[LAST][1]];
/** The tile where each area gives its part, in the order of data/areas.ts. */
export const STOPS = [1, 4, 6, 9, 11];
export const HOLE = 12; // the missing tile, right after the tail: only who can keep the balance jumps over it

function tile(i: number) {
  const [x, y] = ROUTE[i];
  const plan = { x: x - TILE / 2, y: y - TILE / 2, w: TILE, d: TILE, r: 7 };
  const mark = i === 0 ? topText([x, y + 20], TILE_TOP, 'VIA', 7) : i === LAST ? '' : topText([x + 19, y + 21], TILE_TOP, String(i).padStart(2, '0'), 4, 'lo');
  return box(plan, 0, TILE_TOP, { tone: 'mid' }, 0.8) + mark;
}

/** What is left where a tile is missing: a dashed outline and the address everybody falls into once. */
function hole() {
  const [x, y] = ROUTE[HOLE];
  return k.lineSvg(k.planOutline({ x: x - 22, y: y - 22, w: 44, d: 44, r: 6 }, 0, P), { tone: 'mid', dashed: true }) + topText([x, y + 3], 0, 'NULL', 9);
}

/* ---------- One landmark per area, on the far side of the road, and the coffee before the end ---------- */
const books = (x: number, y: number) => {
  const names = ['FISICA', 'GEOMETRIA', 'ANALISI'];
  const out = names.map((name, n) => {
    const plan = { x: x - 24 + [0, 3, -2][n], y: y - 16 + [0, 1, 2][n], w: 48, d: 32, r: 1.4 };
    const z = n * 10;
    return box(plan, z, 9.4, { tone: n === 2 ? 'hi' : 'mid' }) + frontText([plan.x + plan.w / 2, plan.y + plan.d], z + 2.6, name, 5, n === 2 ? 'hi' : 'mid');
  });
  return out.join('') + topText([x - 2, y + 6], 29.4, '∫', 18, 'hi');
};
const chip = (x: number, y: number) => {
  const out = [];
  for (let n = 0; n < 6; n++) {
    out.push(box({ x: x - 26, y: y - 19 + n * 7, w: 52, d: 2.4, r: 0.3 }, 0, 3, { tone: 'lo' }, 0));
  }
  const body = { x: x - 20, y: y - 23, w: 40, d: 46, r: 2 };
  out.push(box(body, 3, 8, { tone: 'hi' }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(body, 6), 11, P), { tone: 'lo' }), topText([x, y + 3], 11, 'CPU', 9, 'hi'));
  out.push(k.lineSvg(k.ring(x - 15, y - 18, 1.6, 11, P), { tone: 'mid' }));
  return out.join('');
};
const battery = (x: number, y: number) => {
  const [bx, by] = k.iso([x, y, 26], P);
  return [
    S(k.cylinder(x, y, 19, 0, 46, P, 40, 1), { tone: 'hi' }),
    S(k.cylinder(x, y, 7, 46, 5, P, 28, 0.6), { tone: 'hi' }),
    k.lineSvg(k.sideArc(x, y, 19, 38, P), { tone: 'mid' }),
    k.lineSvg(k.sideArc(x, y, 19, 8, P), { tone: 'mid' }),
    `<path class="bolt" d="M${bx + 6} ${by - 24}l-19 27h13l-6 21l20 -28h-13z"/>`,
  ].join('');
};
/** An antenna: a lattice of four legs, and the waves that leave its tip. */
export const antenna = (x: number, y: number, height = 96) => {
  const out = [box({ x: x - 14, y: y - 14, w: 28, d: 28, r: 2 }, 0, 5)];
  const leg = (sx: number, sy: number, z: number): Point3 => [x + sx * 11 * (1 - z / (height * 1.1)), y + sy * 11 * (1 - z / (height * 1.1)), z + 5];
  const floors = Array.from({ length: 7 }, (_, n) => (height * n) / 6);
  for (const [ax, ay, bx, by] of [[-1, -1, 1, -1], [-1, -1, -1, 1], [1, -1, 1, 1], [-1, 1, 1, 1]]) {
    out.push(line(leg(bx, by, 0), leg(bx, by, height), 'mid'));
    floors.slice(1).forEach((z, n) => out.push(line(leg(ax, ay, floors[n]), leg(bx, by, z), 'lo'), line(leg(ax, ay, z), leg(bx, by, z), 'lo')));
  }
  const [tx, ty] = k.iso([x, y, height + 9], P);
  out.push(...[1, 2, 3].map((n) => `<circle class="wave" style="--n:${n}" cx="${tx}" cy="${ty}" r="${n * 13}"/>`), `<circle class="beacon" cx="${tx}" cy="${ty}" r="4"/>`);
  return out.join('');
};
/** A layered network: every node of a sheet is wired to those of the next. */
const network = (x: number, y: number) => {
  const node = (sheet: number, n: number): Point3 => [x - 14 + (n % 3) * 14, y - 9 + Math.floor(n / 3) * 18, 6 + sheet * 26];
  const out = [];
  for (let sheet = 0; sheet < 3; sheet++) {
    out.push(box({ x: x - 22, y: y - 17, w: 44, d: 34, r: 4 }, sheet * 26, 3, { tone: sheet === 2 ? 'hi' : 'mid' }));
    const dots = Array.from({ length: 6 }, (_, n) => k.iso([node(sheet, n)[0], node(sheet, n)[1], sheet * 26 + 3], P));
    out.push(k.dotsSvg(dots, { size: 3, tone: 'hi', pulse: sheet === 2 }));
    if (sheet < 2) for (let n = 0; n < 6; n++) out.push(line([node(sheet, n)[0], node(sheet, n)[1], sheet * 26 + 3], [node(sheet, (n * 2 + 1) % 6)[0], node(sheet, (n * 2 + 1) % 6)[1], sheet * 26 + 26], 'lit'));
  }
  return out.join('');
};
/** The cup that carries everyone to the end, taller than the mascot. The steam is drawn by src/journey.ts. */
const coffee = (x: number, y: number) =>
  [
    S(k.cylinder(x, y, 27, 0, 3, P, 40, 0.6), { tone: 'mid' }),
    k.lineSvg(k.sideRing([x + 19, y, 21], 9, 'y', P), { tone: 'hi' }),
    k.lineSvg(k.sideRing([x + 19, y, 21], 6, 'y', P), { tone: 'mid' }),
    S(k.cylinder(x, y, 18, 3, 34, P, 40, 0.8), { tone: 'hi' }),
    `<path class="coffee" d="${k.ring(x, y, 15.4, 37, P)}"/>`,
    ...[0, 1, 2].map((n) => `<path class="steam iso-line" data-tone="mid" d="${steam(k.iso([x - 8 + n * 8, y, 42], P))}"/>`),
  ].join('');
const steam = ([x, y]: Flat) => `M${x} ${y}c-9 -12 9 -18 0 -30s9 -18 0 -30`;

const LANDMARKS = [books, battery, chip, antenna, network, coffee];
const PLACES = [...STOPS, HOLE + 1];
/** Far side of the road: up on the plan along x, left of it along y. */
function landmark(n: number) {
  const [x, y] = ROUTE[PLACES[n]];
  const alongX = ROUTE[PLACES[n] + 1][1] === y;
  return LANDMARKS[n](alongX ? x : x - 66, alongX ? y - 66 : y);
}


/** The still parts, as SVG, the farthest first: one lap of the road, then the start of the next, as far as a wide window sees. */
export function worldSvg() {
  const [x, y] = k.iso([...LAP, 0], P);
  return `<g data-lap>${road(LAST, PLACES.length)}</g><g transform="translate(${x} ${y})">${road(7, 1)}</g>`;
}
function road(last: number, landmarks: number) {
  const things: [Plane, string][] = ROUTE.slice(0, last + 1).map((at, i) => [at, i === HOLE ? hole() : tile(i)]);
  things.sort((a, b) => k.depthOf([...a[0], 0], P) - k.depthOf([...b[0], 0], P));
  return PLACES.slice(0, landmarks).map((_, n) => `<g data-landmark="${n}">${landmark(n)}</g>`).join('') + things.map(([, svg]) => svg).join('');
}

/* ---------- Vergatto: a box that becomes a cat. Every part grows with its own number, from 0 to 1 ---------- */
const W = 42, D = 34, H = 32, LEGS = 8;
export interface Pose {
  /** One per area: legs, eyes, muzzle and whiskers, ears, tail. */
  parts: number[];
  z: number; // height of the feet above the ground
  eyes: number; // 1 open, 0 shut
  look: number; // -1 left, 1 right
  wag: number; // -1 … 1
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const floorOf = (pose: Pose) => TILE_TOP + pose.z + LEGS * pose.parts[0];
/** A point of the face: across, and up from the bottom of the box. */
const onFace = (pose: Pose, x: number, up: number): Flat => k.iso([x, D / 2, floorOf(pose) + up], P);
/** The dark opening the eyes look from: the handle of the box at first, then the whole face. */
const pane = (pose: Pose) => {
  const p = pose.parts[1];
  return { half: mix(10, 16.5, p), low: mix(16, 6, p), high: mix(24, 27, p), r: mix(3.9, 4, p) };
};
const smooth = (points: Flat[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

export function catSvg(pose: Pose) {
  const [legs, sight, muzzle, ears, tail] = pose.parts;
  const foot = TILE_TOP + pose.z, floor = floorOf(pose), top = floor + H;
  const body = { x: -W / 2, y: -D / 2, w: W, d: D, r: 4 };
  const face = (x: number, up: number) => onFace(pose, x, up);
  const out = [`<path class="shadow" style="opacity:${Math.max(0.05, 0.18 - pose.z / 260)}" d="${k.ring(0, 0, 25 - Math.min(10, pose.z / 6), TILE_TOP, P)}"/>`];
  if (tail > 0.02) {
    // Behind the body: a curve up from the back, bending to the side the cat wags it.
    const points = Array.from({ length: 13 }, (_, n) => {
      const t = (n / 12) * tail;
      return k.iso([W / 2 - 8 + pose.wag * 14 * t * t, -D / 2 - 16 * Math.sin(t * 2.2), floor + 6 + 52 * t], P);
    });
    out.push(`<path class="tail-edge" d="${smooth(points)}"/><path class="tail" d="${smooth(points)}"/>`);
  }
  if (legs > 0.05) {
    for (const [x, y] of k.corners(body, 7).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P))) {
      out.push(S(k.cylinder(x, y, 4.2, foot, Math.max(0.4, floor - foot), P, 20), { tone: 'hi' }));
    }
  }
  out.push(S(k.slabOf(body, floor, H, P, 6, 0.8), { tone: 'hi' }));
  // On top: the tape of the box, then the stripes of the cat.
  if (sight < 0.5) out.push(`<path class="tape" d="${quad([[-W / 2 + 1, -3, top], [W / 2 - 1, -3, top], [W / 2 - 1, 3, top], [-W / 2 + 1, 3, top]])}"/>`);
  for (const x of [-6, 0, 6]) if (muzzle > 0.05) out.push(`<path class="stripe" d="${k.segment([x, D / 2 - 3, top], [x, D / 2 - 3 - 9 * muzzle, top], P)}"/>`);
  if (ears > 0.02) {
    for (const x of [-13, 13]) {
      const y0 = D / 2 - 12, y1 = D / 2 - 5, w = 7, tip = top + 15 * ears;
      out.push(`<path class="ear-side" d="${quad([[x + w, y1, top], [x + w, y0, top], [x, y0, tip], [x, y1, tip]])}"/>`);
      out.push(`<path class="ear" d="${quad([[x - w, y1, top], [x + w, y1, top], [x, y1, tip]])}"/>`);
      out.push(`<path class="ear-in" d="${quad([[x - w * 0.5, y1, top + 1.5], [x + w * 0.5, y1, top + 1.5], [x, y1, mix(top, tip, 0.68)]])}"/>`);
      const [cx, cy] = k.iso([x, y1 - 2, tip + 1], P);
      out.push(`<circle class="beacon" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(3 * ears).toFixed(1)}"/>`);
    }
  }
  // The face, drawn on the front of the box.
  const { half, low, high, r } = pane(pose);
  const rounded = k.pathOf(k.roundedPlan({ x: -half, y: low, w: half * 2, d: high - low, r }, 5).map(([x, up]) => face(x, up)), true);
  if (sight < 0.5) out.push(k.faceTextSvg(k.sideMatrix([0, D / 2], floor + 5, P, 'left'), 'FRAGILE', { size: 6, tone: 'hi', anchor: 'middle' }));
  out.push(`<path class="pane" d="${rounded}"/>`);
  const eye = (x: number, w: number, h: number) => k.pathOf(k.roundedPlan({ x: x - w, y: mix(20, 18.5, sight) - h, w: w * 2, d: h * 2, r: Math.min(w, h) }, 6).map(([ex, up]) => face(ex, up)), true);
  for (const side of [-1, 1]) out.push(`<path class="eye" d="${eye(side * mix(4.5, 8, sight) + pose.look * mix(1.2, 2, sight), mix(1.7, 3, sight), Math.max(0.35, mix(2.2, 4.6, sight) * pose.eyes))}"/>`);
  if (muzzle > 0.05) {
    const m = muzzle, at = pose.look * 1.4;
    const mouth: [number, number][] = [[-3.6, 11.4], [-2.6, 9.9], [-1, 9.9], [0, 11.6], [1, 9.9], [2.6, 9.9], [3.6, 11.4]];
    out.push(`<path class="mouth" d="${smooth(mouth.map(([x, up]) => face(at + x * m, up)))}"/>`);
    for (const side of [-1, 1]) for (const [n, up] of [14, 11.5, 9].entries()) out.push(`<path class="whisker" d="${smooth([face(side * 17.5, up), face(side * (17.5 + 13 * m), up + (1 - n) * 2.6)])}"/>`);
  }
  return `<g class="cat" style="--sight:${Math.round(clamp(sight) * 100)}%">${out.join('')}</g>`;
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A piece of the road for corsi/: the landmark of an area (in the order of data/areas.ts) with Vergatto, complete, in front. */
export const scene = (area: number) => {
  const tile = box({ x: -TILE / 2, y: -TILE / 2, w: TILE, d: TILE, r: 7 }, 0, TILE_TOP, { tone: 'mid' }, 0.8);
  return LANDMARKS[area](0, -66) + tile + catSvg({ parts: [1, 1, 1, 1, 1], z: 0, eyes: 1, look: 0.6, wag: 0.4 });
};
