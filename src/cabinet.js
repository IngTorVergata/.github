// The hero figure: a library card catalogue drawn with the anatomy kit (vendor/anatomy). One drawer per course, in
// reading order; a course with notes has its label filled in and its drawer pulled out on its index cards. The build
// draws it once (vite.config.js) and the page redraws only the drawer that moves (src/main.js).
import * as k from '../vendor/anatomy/iso-kit.mjs';

export const WIDTH = 560;
export const HEIGHT = 460;
const COLS = 3;
const ROWS = 4;
const FRONT_W = 40; // a drawer front, in world units (about 1 mm of a real catalogue)
const FRONT_H = 22;
const GAP = 4;
const BODY = { x: -68, y: -35, w: COLS * FRONT_W + (COLS + 1) * GAP, d: 70, r: 1.5 };
const Z0 = 16; // top of the plinth
const TOP = Z0 + ROWS * FRONT_H + (ROWS + 1) * GAP;
const FACE = BODY.y + BODY.d; // the front plane, where the drawers sit
const PLINTH = { x: BODY.x - 4, y: BODY.y - 4, w: BODY.w + 8, d: BODY.d + 8, r: 2.5 };
export const OUT_MAX = 46; // how far a drawer comes out
export const OUT_REST = 18; // how far a course's drawer stands open when nobody points at it
export const DRAWERS = COLS * ROWS;

export const projection = () =>
  k.fitProjection(
    [...k.boxCorners(PLINTH, 0, TOP + 7), [BODY.x, FACE + OUT_MAX + 3, Z0], [BODY.x + BODY.w, FACE + OUT_MAX + 3, TOP]],
    WIDTH,
    HEIGHT,
    { pad: 28, azimuth: 52 },
  );

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, P, style) => k.dotsSvg(points.map((p) => k.iso(p, P)), style);
/** A rectangle on the front plane (y = const), as a path. */
const onFront = (x0, x1, z0, z1, y, P) => k.pathOf([k.iso([x0, y, z0], P), k.iso([x1, y, z0], P), k.iso([x1, y, z1], P), k.iso([x0, y, z1], P)], true);

/** Bottom-left corner of drawer `i` on the front plane (row 0 is the top row). */
const slot = (i) => {
  const col = i % COLS, row = Math.floor(i / COLS);
  return [BODY.x + GAP + col * (FRONT_W + GAP), Z0 + GAP + (ROWS - 1 - row) * (FRONT_H + GAP)];
};

function base(P) {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLINTH, 0, 6, P)}"/>`];
  const feet = k.corners(PLINTH, 9).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 5, 0, 1.4, P, 28), { tone: 'lo' }));
    out.push(S(k.cylinder(x, y, 3.8, 1.4, 4.6, P, 28), { tone: 'mid' }));
  }
  out.push(S(k.slabOf(PLINTH, 6, Z0 - 6, P, 6, 1.2), { tone: 'mid' }));
  out.push(L(k.sideSeam(k.insetPlan(PLINTH, 0), 9.5, P), { tone: 'faint' }));
  // The maker's plate on the plinth, the drawing's one engraved label.
  const plate = { x: -15, y: PLINTH.y + PLINTH.d, w: 30, d: 0.6, r: 0.3 };
  out.push(S(k.slabOf(plate, 7.6, 6.8, P, 2), { tone: 'mid', crease: 'none' }));
  out.push(k.faceTextSvg(k.sideMatrix([0, plate.y + plate.d], 12.2, P, 'left'), 'IngTorVergata', { size: 2.7, tone: 'lo', anchor: 'middle' }));
  out.push(D([[plate.x + 1.6, plate.y + plate.d, 11], [plate.x + plate.w - 1.6, plate.y + plate.d, 11]], P, { size: 0.4 }));
  return out.join('');
}

function body(P) {
  const out = [S(k.slabOf(BODY, Z0, TOP - Z0, P, 4, 0.6), { tone: 'mid' })];
  // Side panel: a raised frame around a recessed field, with its screws.
  const side = BODY.x + BODY.w;
  const field = (inset) => k.pathOf([[BODY.y + inset, Z0 + inset], [FACE - inset, Z0 + inset], [FACE - inset, TOP - inset], [BODY.y + inset, TOP - inset]].map(([y, z]) => k.iso([side, y, z], P)), true);
  out.push(L(field(7), { tone: 'lo' }), L(field(9), { tone: 'faint' }));
  out.push(D([[side, BODY.y + 4, Z0 + 4], [side, FACE - 4, Z0 + 4], [side, BODY.y + 4, TOP - 4], [side, FACE - 4, TOP - 4]], P, { size: 0.45 }));
  // Openings: a shadow line round every drawer.
  for (let i = 0; i < DRAWERS; i++) {
    const [x, z] = slot(i);
    out.push(L(onFront(x - 0.8, x + FRONT_W + 0.8, z - 0.8, z + FRONT_H + 0.8, FACE, P), { tone: 'lo' }));
  }
  // Cornice with a groove and its corner screws.
  const cornice = { ...PLINTH, x: PLINTH.x + 1, y: PLINTH.y + 1, w: PLINTH.w - 2, d: PLINTH.d - 2 };
  out.push(S(k.slabOf(cornice, TOP, 6, P, 6, 1), { tone: 'mid' }));
  out.push(L(k.planOutline(k.insetPlan(cornice, 5), TOP + 6, P), { tone: 'faint' }));
  const screws = k.corners(cornice, 2.6);
  out.push(D(screws.map(([x, y]) => [x, y, TOP + 6]), P, { size: 0.45, tone: 'lo' }));
  return out.join('') + desk(P, TOP + 6);
}

/** On top: a stack of three notebooks, the notes themselves, and a pencil beside them. */
function desk(P, z) {
  const out = [];
  const books = [
    { x: 8, y: -24, w: 40, d: 30, r: 1.2 },
    { x: 10, y: -22.5, w: 38, d: 28, r: 1.2 },
    { x: 7, y: -25, w: 40, d: 30, r: 1.2 },
  ];
  out.push(`<path class="iso-halo" d="${k.haloOf(k.insetPlan(books[0], 2), z, 0.1, P)}" style="filter:blur(3px)"/>`);
  books.forEach((plan, n) => {
    const at = z + n * 3.4;
    out.push(S(k.slabOf(plan, at, 3.4, P, 3, 0.4), { tone: 'mid', inner: L(k.sideSeam(plan, at + 1.7, P), { tone: 'faint' }) }));
  });
  const cover = books[2], lid = z + 3 * 3.4;
  const label = { x: cover.x + 8, y: cover.y + 9, w: 18, d: 9, r: 0.6 };
  out.push(L(k.planOutline(label, lid, P, 2), { tone: 'lo' }));
  out.push(L(k.lineOnTop([label.x + 3, label.y + 3.4], [label.x + label.w - 3, label.y + 3.4], lid, P), { tone: 'faint', free: 'both' }));
  out.push(L(k.lineOnTop([label.x + 3, label.y + 6], [label.x + label.w - 7, label.y + 6], lid, P), { tone: 'faint', free: 'both' }));
  out.push(L(k.lineOnTop([cover.x + 4, cover.y], [cover.x + 4, cover.y + cover.d], lid, P), { tone: 'faint' }));
  // The pencil: a hexagonal body as a thin bar, a ferrule and a sharpened point.
  const y = 14;
  out.push(S(k.slabOf({ x: -6, y, w: 44, d: 2.4, r: 0.5 }, z, 2.4, P, 2), { tone: 'mid' }));
  out.push(S(k.slabOf({ x: 38, y: y + 0.1, w: 3.2, d: 2.2, r: 0.4 }, z + 0.1, 2.2, P, 2), { tone: 'lo' }));
  out.push(S(k.slabOf({ x: -11, y: y + 0.5, w: 5, d: 1.4, r: 0.6 }, z + 0.5, 1.4, P, 2), { tone: 'hi' }));
  return out.join('');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/**
 * Drawer `i`, pulled out by `out`. `code` is the course on its label (none: an empty card in the holder); a course
 * drawer carries index cards, the drawing's lit subject.
 */
export function drawerSvg(i, out, code, P) {
  const [x, z] = slot(i);
  const front = FACE + out;
  const parts = [];
  if (out > 0.5) {
    // The dark of the empty opening, then the tray: its floor, its two sides and the cards standing in it.
    parts.push(`<path class="cab-hollow" d="${onFront(x, x + FRONT_W, z, z + FRONT_H, FACE, P)}"/>`);
    const tray = { x: x + 1.6, y: FACE, w: FRONT_W - 3.2, d: out, r: 0.4 };
    const rim = z + 15;
    parts.push(S(k.slabOf(tray, z + 1.4, rim - z - 1.4, P, 2, 0.3), { tone: 'mid' }));
    parts.push(L(k.planOutline(k.insetPlan(tray, 1.1), rim, P, 2), { tone: 'lo' }));
    if (code) {
      for (let y = FACE + 2.5, n = 0; y < front - 1.5; y += 2.6, n++) {
        const card = { x: tray.x + 2.4, y, w: tray.w - 4.8, d: 0.5, r: 0 };
        parts.push(S(k.slabOf(card, rim - 0.2, 4.2, P, 1), { tone: 'hi', crease: 'lo', lit: true }));
        if (n % 3 === 1) {
          const tab = { x: card.x + 3 + ((n / 3) % 3) * 9, y, w: 7, d: 0.5, r: 0 };
          parts.push(S(k.slabOf(tab, rim + 4, 2.2, P, 1), { tone: 'hi', crease: 'lo', lit: true }));
        }
      }
    }
  }
  // The front: panel, label holder with its card, screws and the cup pull.
  const panel = { x, y: front, w: FRONT_W, d: 2.4, r: 0.8 };
  parts.push(S(k.slabOf(panel, z, FRONT_H, P, 3, 0.5), { tone: code ? 'hi' : 'mid', crease: 'lo' }));
  const cx = x + FRONT_W / 2;
  const holder = { x: cx - 9, y: front + 2.4, w: 18, d: 0.6, r: 0.3 };
  parts.push(S(k.slabOf(holder, z + 11.6, 7.4, P, 2), { tone: 'mid', crease: 'none' }));
  parts.push(D([[holder.x + 1.1, holder.y + holder.d, z + 15.3], [holder.x + holder.w - 1.1, holder.y + holder.d, z + 15.3]], P, { size: 0.4 }));
  const face = front + 3;
  if (code) parts.push(k.faceTextSvg(k.sideMatrix([cx, face], z + 13.4, P, 'left'), esc(code), { size: 4.2, tone: 'hi', anchor: 'middle' }).replace('class="iso-face-text"', 'class="iso-face-text cab-label"'));
  else parts.push(L(k.pathOf([k.iso([cx - 5, face, z + 14.6], P), k.iso([cx + 5, face, z + 14.6], P)]), { tone: 'faint', free: 'both' }));
  const pull = { x: cx - 6, y: front + 2.4, w: 12, d: 2.4, r: 1.1 };
  parts.push(S(k.slabOf(pull, z + 4.6, 2.6, P, 3, 0.4), { tone: 'mid' }));
  parts.push(D([[pull.x + 1.2, pull.y, z + 5.9], [pull.x + pull.w - 1.2, pull.y, z + 5.9]], P, { size: 0.35, tone: 'lo' }));
  return parts.join('');
}

/** The whole catalogue for these course codes (drawer `i` holds course `i`; codes of courses with notes only). */
export function cabinetSvg(codes, P = projection()) {
  const drawers = Array.from({ length: DRAWERS }, (_, i) => i);
  // Closed drawers first, open ones last, nearest last: an open tray covers what is below and beside it.
  const order = drawers.sort((a, b) => Number(Boolean(codes[a])) - Number(Boolean(codes[b])) || slot(a)[1] - slot(b)[1] || slot(a)[0] - slot(b)[0]);
  return k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label: `Uno schedario da biblioteca con ${DRAWERS} cassetti, uno per corso: ${codes.filter(Boolean).length ? `i cassetti di ${codes.filter(Boolean).join(', ')} sono aperti sulle loro schede, gli altri sono chiusi e hanno l'etichetta vuota` : 'tutti chiusi, con l’etichetta vuota'}.`,
    body: [
      base(P),
      body(P),
      ...order.map((i) => `<g data-drawer="${i}"${codes[i] ? ` data-course="${esc(codes[i])}"` : ''}>${drawerSvg(i, codes[i] ? OUT_REST : 0, codes[i], P)}</g>`),
    ],
  });
}
