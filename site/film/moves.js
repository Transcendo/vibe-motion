/** Where the camera and every part are at t. Pure functions, no state. */
import { SKELETON as S } from './skeleton.js';
import { PITCH, SCREEN, TOP, BORE, FLOOR } from './parts.js';

const { sin, cos, tan, PI, exp, min, max, log, abs, floor } = Math;
const rad = PI / 180;
const T = S.duration;
const B = S.beat;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * x * (10 + x * (-15 + 6 * x));
const out = (x, n = 4) => 1 - (1 - clamp(x)) ** n;

/** A smooth curve through [time, value] pairs. It rests at both ends and never overshoots a key. */
function track(keys) {
  const n = keys.length;
  const slope = keys.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const [[a, x], [b, y], [c, z]] = [keys[i - 1], keys[i], keys[i + 1]];
    const [d0, d1] = [(y - x) / (b - a), (z - y) / (c - b)];
    if (d0 * d1 <= 0) return 0;
    const [h0, h1] = [b - a, c - b];
    return (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
  });
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const [a, x] = keys[i];
    const [b, y] = keys[i + 1];
    const h = b - a;
    const u = (t - a) / h;
    const [u2, u3] = [u * u, u * u * u];
    return (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * slope[i] + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * slope[i + 1];
  };
}

/* ------------------------------------------------------------------ camera */

const CROP = 0.94; // the part of a film that fills the frame when the camera rests on it
const ANGLE = 26;
const REST = (CROP * SCREEN[1]) / 2 / tan((ANGLE / 2) * rad);
export const place = (i) => [((i % 3) - 1) * PITCH[0], (floor(i / 3) - 1) * PITCH[1]];

/**
 * A shot is a list of poses: the beat, then what changes. Whatever a pose leaves out stays as it was.
 * x, y, z is the point we look at and d the distance to it. tilt 90 looks straight down.
 */
function shot(poses) {
  const names = ['x', 'y', 'z', 'd', 'tilt', 'turn', 'roll', 'angle', 'lens', 'focus', 'lamp', 'reach', 'studio'];
  const list = Object.fromEntries(names.map((n) => [n, []]));
  let last = { x: 0, y: TOP, z: 0, d: REST, tilt: 90, turn: 0, roll: 0, angle: ANGLE, lens: 0, focus: 1, lamp: 139, reach: 78, studio: 1 };
  for (const [beat, change] of poses) {
    last = { ...last, ...change };
    for (const n of names) list[n].push([beat * B, n === 'd' ? log(last[n]) : last[n]]);
  }
  const tracks = Object.fromEntries(names.map((n) => [n, track(list[n])]));
  return (t) => Object.fromEntries(names.map((n) => [n, n === 'd' ? exp(tracks[n](t)) : tracks[n](t)]));
}
/** Square on to key i, so that its film fills the frame, just inside its round corners. Leans in a little. */
const watch = (i, from, to) => {
  const [x, z] = place(i);
  const pose = { x, z, y: TOP, tilt: 90, turn: 0, roll: 0, angle: ANGLE, lens: 0.1, reach: 56 };
  return [[from, { ...pose, d: REST * 1.032 }], [to, { ...pose, d: REST * 1.012 }]];
};
const [L, R, N, F] = [-PITCH[0], PITCH[0], -PITCH[1], PITCH[1]]; // left, right, far row, front row

const take = shot([
  [0.5, { studio: 0 }],
  [2.3, { d: 54, tilt: 73, turn: -7, y: 11, lens: 0.4, studio: 1 }],
  [4.1, { d: 104, tilt: 45, turn: -24, roll: -5, y: 4, lens: 1 }],
  [5.9, { d: 128, tilt: 28, turn: -37, roll: -4, y: 1, angle: 27, lens: 0.75 }],
  [7.3, { d: 122, tilt: 25, turn: -41, y: 2 }],
  // the pelican rides out of its key
  [9.2, { x: L + 3, z: F - 0.5, y: 14, d: 42, tilt: 52, turn: -20, roll: -5, angle: 28, lens: 0.5, reach: 48 }],
  [11.3, { x: L + 3, z: F - 0.5, y: 14, d: 34, tilt: 42, turn: 10, roll: 4 }],
  [12.6, { x: L + 2, z: 8, y: 18, d: 42, tilt: 56, turn: 6, roll: 2 }],
  ...watch(3, 13.9, 15.5),
  [16.1, { x: L, z: N / 2, y: 12, d: 42, tilt: 58, turn: 9, roll: 7, lens: 0.5 }],
  ...watch(0, 16.9, 18.4),
  [19.15, { x: L / 2, z: N, y: 13, d: 31, tilt: 66, turn: 16, roll: -12, lens: 0.4 }],
  ...watch(1, 19.9, 21.3),
  [22.1, { x: R / 2, z: N + 2, y: 9, d: 70, tilt: 42, turn: -26, roll: 6, lens: 0.7 }],
  ...watch(2, 22.9, 24.4),
  [25.2, { x: R, z: N / 2, y: 13, d: 34, tilt: 70, turn: 0, roll: 38, lens: 0.4 }],
  ...watch(5, 26, 27.5),
  // the receipt comes out of the slot
  [28.5, { x: R, z: 11, y: 14, d: 46, tilt: 42, turn: 16, roll: 3, lens: 0.5, reach: 50 }],
  [29.6, { x: R, z: F - 2, y: 18, d: 48, tilt: 19, turn: 15, roll: 2 }],
  [32.3, { x: R, z: F - 2, y: 25, d: 54, tilt: 8, turn: -14, roll: -2 }],
  [33.2, { x: R / 2, z: F, y: 19, d: 46, tilt: 50, turn: -8, roll: -8 }],
  ...watch(7, 34, 35.4),
  // the switch: up and away, then over the top of it and in
  [36.7, { x: 0, z: 4, y: 7, d: 100, tilt: 24, turn: -30, roll: -4, angle: 27, lens: 1.1, reach: 78, lamp: 139 }],
  [37.2, { z: 0, y: 11, d: 92, tilt: 20, turn: -26 }],
  [38.43, { y: 32, d: 76, tilt: 9, turn: 2, roll: 13, angle: 30, reach: 60, lamp: 78 }],
  [39.6, { y: 29, d: 48, tilt: 13, turn: 40, roll: 16, angle: 35, lens: 0.7 }],
  [40.67, { y: 24, d: 24, tilt: 48, turn: 78, angle: 50, lens: 0.4, lamp: 64 }],
  [41.55, { y: 21.6, d: 12, tilt: 90, turn: 104, roll: 0, angle: 60, lens: 0.22, focus: 1.15, lamp: 60 }],
  [42.2, { y: 8.5, turn: 118 }],
  [42.69, { y: -2.5, turn: 131, angle: 74, lens: 0.12, focus: 1.45 }],
  [43.23, { y: -11, turn: 150, angle: 78, focus: 1.6 }],
  [43.76, { y: -16.5, turn: 163, angle: 74, lens: 0 }],
  [44.25, { y: -21, turn: 172, angle: 68 }],
  [45.3, { y: -27, turn: 180, angle: 60 }]
]);

/** From the film back out to the whole pad, flat on the blue, with the words next to it. */
const POSTER = { x: -48, z: -15.5 };
const close = shot([
  [S.seam + 0.4, { studio: 0, lamp: 222 }],
  [S.seam + 1.7, { x: -4, d: 62, tilt: 82, turn: 7, y: 11, lens: 0.3, studio: 1 }],
  [49.3, { ...POSTER, y: 0, d: 262, tilt: 87, turn: 0, lens: 0.2, reach: 90 }],
  [60.4, { d: 254 }],
  [62.3, { x: -5, z: -1, y: 11, d: 70, tilt: 84, turn: -5, lens: 0.3, reach: 78 }],
  [63.6, { x: 0, y: TOP, z: 0, d: REST, tilt: 90, turn: 0, lens: 0, studio: 0 }]
]);

export function camera(t) {
  const p = (t < S.seam * B ? take : close)(t);
  const [a, e, r] = [p.turn * rad, p.tilt * rad, p.roll * rad];
  const back = [sin(a) * cos(e), sin(e), cos(a) * cos(e)];
  const x = [cos(a), 0, -sin(a)];
  const y = [-sin(a) * sin(e), cos(e), -cos(a) * sin(e)];
  const right = x.map((v, i) => v * cos(r) + y[i] * sin(r));
  const up = y.map((v, i) => v * cos(r) - x[i] * sin(r));
  const aim = [p.x, p.y, p.z];
  return { ...p, right, up, back, eye: aim.map((v, i) => v + back[i] * p.d), focus: p.d * p.focus, angle: p.angle * rad, near: max(0.12, (p.d - 20) * 0.1) };
}

/* ------------------------------------------------------------------- films */

/** The second each film is at. They all run all the time; the receipt waits for its key. */
export function clock(key, t, duration) {
  if (key.id === 'receipt-ticker') return t > 35 * B ? 0 : clamp(t - key.visit * B, 0, 1.9);
  const s = key.from + t - key.visit * B;
  return ((s % duration) + duration) % duration;
}
/** The middle film, seen on its key and seen at the bottom of the well. */
const RESTART = 56;
export const koi = {
  onKey: (t) =>
    t >= RESTART * B ? S.koi.opens + t - T
    : t >= S.seam * B ? S.koi.opens + t - S.seam * B
    : t >= 14.6 * B ? (S.koi.hit + t - S.hit * B + 36) % 18
    : S.koi.opens + t,
  below: (t) => S.koi.opens + t - S.seam * B
};

/* ------------------------------------------------------------------- parts */

const { hit } = S;
const HIT = hit * B;
const DOWN = 41.56; // from this beat the camera looks straight down
const strokes = [...S.presses, ...S.spell.map((k, i) => [k, S.type.name.at + i * S.type.name.step]), [4, RESTART]];
const down = (t, at) => (t < at - 0.07 ? 0 : smooth(seg(t, at - 0.07, at)) - out(seg(t, at + 0.05, at + 0.34), 3));
const pressed = (key, t) => max(0, ...strokes.filter(([k]) => k === key).map(([, beat]) => down(t, beat * B)));

const spin = (x, y, z) => {
  const [a, b, c] = [x * rad, y * rad, z * rad];
  const [sa, ca, sb, cb, sc, cc] = [sin(a), cos(a), sin(b), cos(b), sin(c), cos(c)];
  // y, then x, then z; in columns.
  return [cc * cb - sc * sa * sb, sc * cb + cc * sa * sb, -ca * sb, -sc * ca, cc * ca, sa, cc * sb + sc * sa * cb, sc * sb - cc * sa * cb, ca * cb];
};

function opened(t) {
  const go = (delay, d, n = 4) => out(seg(t, HIT + 0.1 + delay, HIT + 0.1 + delay + d), n);
  const more = smooth(seg(t, HIT + 1.07, HIT + 2.17));
  const press = 2.5 * smooth(seg(t, HIT - 0.07, HIT)) * (1 - go(0, 0.12, 2));
  return {
    cap: -press + 41 * go(0, 1.5) + 80 * more,
    cover: 28.5 * go(0.05, 1.5) + 70 * more,
    slider: -press + 17.5 * go(0.1, 1.5) + 62 * more,
    coil: 9 * go(0.16, 1.5),
    stretch: -press + 8.2 * go(0.13, 1.6),
    k: go(0, 1.8, 3)
  };
}

const SLOT = 0.785; // where the paper leaves the printer, as a part of the height of its film
/** The film on a texture: where its picture starts and how much of it one unit covers. */
const onKey = (film) => {
  // An upright film shows its lower end, where the printer is.
  const tall = film.height > film.width;
  const share = tall ? (film.width * SCREEN[1]) / SCREEN[0] / film.height : 1;
  const [w, h] = [1 / SCREEN[0], share / SCREEN[1]];
  return [0.5 - w / 2, 1 - share / 2 - h / 2, w, h];
};
const printed = track([[0, 0.19], [0.5, 0.385], [1, 0.735], [1.5, 0.91], [1.9, 0.962]]);

/** The front of a keycap leans back this much; the name of its template is printed there. */
const LEAN = Math.atan2(1.625, 5.3);
const front = [1, 0, 0, 0, sin(LEAN), cos(LEAN), 0, -cos(LEAN), sin(LEAN)];
const upright = [1, 0, 0, 0, 0, 1, 0, -1, 0];

export function sceneAt(time, films) {
  const t = ((time % T) + T) % T;
  const c = camera(t);
  const last = t >= S.seam * B;
  const o = opened(last ? 0 : t);
  const items = [
    { part: 'ground', kind: 'floor', pigment: 'ground' },
    { part: 'case', kind: 'plastic', pigment: 'case' },
    { part: 'print', kind: 'ink', pigment: 'ground', film: 'name', crop: [0, 0, 1, 1], at: [26.5, 1.5, PITCH[1] * 1.5 + 5.42], size: [64, 1, 8], turn: upright }
  ];
  if (!last) items.push(...[-1.2, -2.9, -4.6, -6.3].map((y) => ({ part: 'ring', kind: 'plastic', pigment: 'cap', at: [0, y, 0] })));
  else items.push({ part: 'print', kind: 'mark', pigment: 'chalk', film: 'type', crop: [0, 0, 1, 1], at: [-47.6, FLOOR + 0.05, -17], size: [200, 1, 104] });

  S.keys.forEach(({ id }, i) => {
    const [x, z] = place(i);
    const at = [x, 0, z];
    const up = (y) => [x, y, z];
    const push = -2.6 * pressed(i, t);
    const middle = i === 4 && !last;
    const film = i === 4 ? 'way-in' : id;
    const turn = middle ? spin(46 * o.k, 10 * o.k, -8 * o.k) : undefined;
    const cap = up(middle ? o.cap : push);
    const face = { part: 'screen', kind: 'film', film, crop: onKey(films[film]), at: cap, turn };
    items.push(
      { part: 'plate', kind: 'plastic', pigment: 'plate', at },
      { part: 'base', kind: 'plastic', pigment: 'base', at },
      { part: 'cover', kind: 'plastic', pigment: 'shell', at: up(middle ? o.cover : 0) },
      { part: 'cap', kind: 'plastic', pigment: 'cap', at: cap, turn },
      face
    );
    if (middle)
      items.push(
        { part: 'seat', kind: 'metal', pigment: 'brass', at },
        { part: 'coil', kind: 'metal', pigment: 'brass', at: up(o.coil), extension: o.stretch },
        { part: 'slider', kind: 'plastic', pigment: 'stem', at: up(o.slider) },
        { part: 'trims', kind: 'metal', pigment: 'steel', at: up(o.cover) }
      );
    if (!middle || o.k === 0) items.push({ part: 'print', kind: 'ink', pigment: 'plate', film: `label-${id}`, crop: [0, 0, 1, 1], at: [x, cap[1] + 9.45, z + 7.99], size: [20, 1, 2.5], turn: front });

    if (id === 'true-diffusion' && t > 8.6 * B && t < 14.6 * B) {
      face.blank = 1;
      const rise = out(seg(t, 8.6 * B, 10 * B), 2);
      const fly = seg(t, 11.55 * B, 14.4 * B);
      const die = 0.1244 * (1 - smooth(seg(t, 13 * B, 14.2 * B)));
      items.push({ part: 'dice', kind: 'dice', film: id, at: up(TOP + 0.01), size: [die, 1, die], cells: [114, 84, rise, fly * (1.6 - 0.6 * fly) * 1.5] });
    }
    if (id === 'receipt-ticker') {
      face.slot = SLOT;
      const s = clock(S.keys[i], t);
      const sway = t < 35 * B ? sin((t - 28.9 * B) * 7.5) * 0.012 * smooth(seg(t, 28.9 * B, 30 * B)) * (1 - seg(t, 32 * B, 34 * B)) : 0;
      items.push({ part: 'paper', kind: 'paper', film: id, slot: SLOT, at: [x, TOP + push, z - 2.08], size: [18.4, 1, 1], bend: [0.14, -0.034 + sway, 25.34, printed(s)] });
    }
  });

  // The film at the bottom of the well. It is sized on screen: it grows with the opening and stops at the frame.
  if (t > 39 * B && !last) {
    // Until the camera looks straight down it is a picture lying under the well.
    const over = max(t, DOWN * B);
    const v = over === t ? c : camera(over);
    const rim = v.eye[1] - (FLOOR - 0.6);
    const open = rim > 0.02 ? BORE / (rim * tan(v.angle / 2)) : 1e3;
    const a = 180 * rad;
    // While it still turns, it has to be larger to reach the corners.
    const askew = abs(a - v.turn * rad);
    const full = (cos(askew) + (16 / 9) * sin(askew)) / CROP;
    const half = ((1.16 * open) ** -5 + full ** -5) ** (-1 / 5);
    const deep = max(rim + 1, 40);
    const h = 2 * half * tan(v.angle / 2) * deep;
    items.push({ part: 'pond', kind: 'pond', film: 'way-out', crop: [0, 0, 1, 1], at: [0, v.eye[1] - deep, 0], size: [(h * 16) / 9, 1, h], turn: [cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a)] });
  }
  const l = c.lamp * rad;
  const lift = last ? 0 : smooth(seg(t, HIT, HIT + 0.92));
  const near = 1 - seg(c.reach, 56, 78);
  return { lamp: [0.92 * sin(l), 1, 0.92 * cos(l)], camera: c, items, region: [c.x * near, mix(mix(2, 10, near), 22, lift), c.z * near], reach: c.reach, studio: c.studio };
}
