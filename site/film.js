/**
 * The film behind the vibe-motion home page.
 *
 * 14,400 cubes: one 160 x 90 frame, taken apart. There is no simulation and no
 * stored state. Every cube's place, turn and colour is computed from t in the
 * vertex shader, so frame(t) is the same picture however you arrived at t.
 *
 * Plain WebGL2, no dependencies.
 */

export const COLS = 160;
export const ROWS = 90;
export const N = COLS * ROWS;
export const FPS = 60;

/** Seconds. The hero loops over [0, LOOP); scrolling drives [LOOP, DUR]. */
export const LOOP = 18;
export const DUR = 74;

export const C = {
  cobalt: '#1C35F2',
  butter: '#FFC91F',
  tomato: '#FF4D2B',
  pink: '#FFB1DA',
  green: '#00A572',
  forest: '#00694A',
  ink: '#131217',
  white: '#FFFFFF',
  smoke: '#E9E7EE',
  slate: '#34323D'
};

/* ------------------------------------------------------------------ maths */

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}

const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function lookAt(eye, at, up = [0, 1, 0]) {
  const z = norm([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]);
  const x = norm(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}

function perspective(fov, aspect, n, f, ox, oy) {
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, -ox, -oy, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
}

function ortho(r, n, f) {
  return new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
}

/* ------------------------------------------------- the picture in the film */

/** A bar that turns and a ball that bounces. x in [-1.78, 1.78], y in [-1, 1], phase in [0, 1]. */
export function picture(x, y, phase) {
  const by = -0.66 + 1.22 * Math.abs(Math.sin(phase * Math.PI * 3));
  if (Math.hypot(x + 0.98, y - by) < 0.27) return 1;
  const a = phase * Math.PI * 2 + 0.5;
  const dx = x - 0.58;
  const u = dx * Math.cos(a) + y * Math.sin(a);
  const v = -dx * Math.sin(a) + y * Math.cos(a);
  if (Math.abs(u) < 0.84 && Math.abs(v) < 0.105) return 2;
  return 0;
}

/* 5 x 7 capitals, one 30-bit row per entry, for the two headlines that collide. */
const GLYPH = {
  L: '10000 10000 10000 10000 10000 10000 11111',
  A: '01110 10001 10001 11111 10001 10001 10001',
  U: '10001 10001 10001 10001 10001 10001 01110',
  N: '10001 11001 11101 10111 10011 10001 10001',
  C: '01111 10000 10000 10000 10000 10000 01111',
  H: '10001 10001 10001 11111 10001 10001 10001',
  F: '11111 10000 10000 11110 10000 10000 10000',
  R: '11110 10001 10001 11110 10100 10010 10001',
  I: '11111 00100 00100 00100 00100 00100 11111',
  D: '11110 10001 10001 10001 10001 10001 11110',
  Y: '10001 10001 01010 00100 00100 00100 00100'
};
const wordBits = (w) =>
  Array.from({ length: 7 }, (_, r) =>
    [...w].reduce((acc, ch) => acc * 32 + parseInt(GLYPH[ch].split(' ')[r], 2), 0)
  );
const BITS_A = wordBits('LAUNCH');
const BITS_B = wordBits('FRIDAY');

const lit = (bits, px, py) => {
  const cx = Math.floor((px - 10) / 4);
  const cy = Math.floor(py / 4);
  if (cx < 0 || cy < 0 || cy > 6 || cx > 35 || cx % 6 === 5) return false;
  const i = Math.floor(cx / 6) * 5 + (cx % 6);
  return ((bits[6 - cy] >> (29 - i)) & 1) === 1;
};

/** Where the second headline sits, in rows, at film time t. */
const LINE_A = 49;
const lineB = (local) => lerp(33, 11, io(seg(local, 3.4, 5.2)));

/** How many cubes both headlines want at once. Same test as the shader. */
export function overlapAt(t) {
  const b = Math.round(lineB(t - CUES.lint));
  let n = 0;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (lit(BITS_A, x, y - LINE_A) && lit(BITS_B, x, y - b)) n++;
  return n;
}

/* ------------------------------------------------------------- formations */

const rnd = mulberry32(20261216);
const K = { cloud: 0, word: 1, land: 2, planet: 3, solid: 4, wall: 5, lint: 6, sheet: 7, reel: 8, play: 9 };
const LAYERS = 10;

/** Cubes are {x,y,z,c,s,u,v,w,yaw}; sorted by x so a change sweeps left to right. */
function fill(list, sort = true) {
  if (sort) list.sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z);
  while (list.length < N) {
    const r = list[Math.floor(rnd() * list.length)];
    list.push({ ...r, s: 0 });
  }
  return list.slice(0, N);
}

function polyline(list, pts) {
  for (let i = 1; i < pts.length; i++) list.push([pts[i - 1], pts[i]]);
}
const arc = (cx, cy, rx, ry, a0, a1, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });

function wordCubes() {
  const strokes = [];
  let x = 0;
  const T = 2.75;
  const put = (w, fn) => {
    fn(x);
    x += w + 6.2;
  };
  const e = (o) => {
    polyline(strokes, [[o + 2.9, 14], [o + 21, 14]]);
    polyline(strokes, arc(o + 12, 14, 9.2, 11, 0, 308));
  };
  put(21, (o) => {
    polyline(strokes, arc(o + 10.5, 19.6, 7.4, 5.4, 28, 270));
    polyline(strokes, arc(o + 10.5, 8.6, 7.9, 5.6, 90, -152));
  });
  put(24, e);
  put(24, e);
  put(19, (o) => {
    polyline(strokes, [[o + 3, 3], [o + 3, 39]]);
    polyline(strokes, [[o + 4, 11.5], [o + 16.4, 24.4]]);
    polyline(strokes, [[o + 8.6, 15.6], [o + 17.4, 3]]);
  });
  put(12.5, (o) => polyline(strokes, arc(o + 19.5, 21, 13.6, 24, 134, 226)));
  put(16, (o) => {
    polyline(strokes, [[o + 6.4, 34], [o + 6.4, 9]]);
    polyline(strokes, arc(o + 12, 9, 5.6, 6, 180, 282));
    polyline(strokes, [[o + 0.8, 24.8], [o + 14.6, 24.8]]);
  });
  put(10.5, (o) => polyline(strokes, arc(o - 6, 21, 13.6, 24, 46, -46)));
  const width = x - 6.2;

  const face = [];
  for (let py = 0; py < 48; py++)
    for (let px = -3; px < width + 3; px++) {
      let d = 9;
      for (const [a, b] of strokes) {
        const vx = b[0] - a[0];
        const vy = b[1] - a[1];
        const h = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy));
        d = Math.min(d, Math.hypot(px - a[0] - vx * h, py - a[1] - vy * h));
      }
      if (d < T) face.push([px - width / 2, py]);
    }
  const depth = Math.floor((N - 260) / face.length);
  const out = [];
  for (const [px, py] of face)
    for (let z = 0; z < depth; z++)
      out.push({ x: px, y: py + 0.5, z: z - depth / 2 + 0.5, c: z === depth - 1 ? 0 : z >= depth - 4 ? 1 : 2, s: 1 });
  // What is left over lies around the word.
  while (out.length < N) {
    const a = rnd() * Math.PI * 2;
    const r = 30 + 120 * Math.sqrt(rnd());
    const z = Math.sin(a) * r * 0.62;
    if (Math.abs(z) < 12 || z > 24) continue;
    out.push({ x: Math.cos(a) * r * 1.1, y: 0.5, z, c: 3 + Math.floor(rnd() * 3), s: 0.99 });
  }
  return fill(out);
}

function landCubes() {
  const out = [];
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) out.push({ x: (i - 79.5) * 1.15, y: 0.5, z: (j - 44.5) * 1.15, c: 0, s: 1 });
  return fill(out);
}

function planetCubes() {
  const out = [];
  const R = 27;
  const tilt = 0.42;
  for (let x = -R - 1; x <= R + 1; x++)
    for (let y = -R - 1; y <= R + 1; y++)
      for (let z = -R - 1; z <= R + 1; z++) {
        const d = Math.hypot(x, y, z);
        if (d > R || d < R - 1.32) continue;
        const band = Math.sin(y * 0.36 + 1.4 * Math.sin(x * 0.09 + z * 0.07) + 0.8 * Math.sin(z * 0.16));
        out.push({ x, y: y + 47, z, c: band > 0.55 ? 0 : band > -0.2 ? 1 : 2, s: 1 });
      }
  const ring = [];
  for (let x = -60; x <= 60; x++)
    for (let z = -60; z <= 60; z++) {
      const d = Math.hypot(x, z);
      if ((d > 36 && d < 43.5) || (d > 46 && d < 52.5)) ring.push({ x, z, d });
    }
  const room = N - out.length;
  const keep = room / ring.length;
  for (const p of ring) {
    if (keep < 1 && rnd() > keep) continue;
    out.push({ x: p.x * Math.cos(tilt), y: 47 + p.x * Math.sin(tilt), z: p.z, c: p.d > 45 ? 4 : 3, s: 0.99 });
  }
  return fill(out);
}

/** Every frame of the picture, stacked along x. Time is a direction you can walk in. */
function solidCubes() {
  const W = 64;
  const H = 36;
  const cells = [];
  let layers = 0;
  const border = [];
  for (let b = 0; b < 2; b++) {
    for (let i = -b - 1; i < W + b + 1; i++) for (const j of [-1 - b, H + b]) border.push([i, j]);
    for (let j = -b; j < H + b; j++) for (const i of [-1 - b, W + b]) border.push([i, j]);
  }
  const perFrame = (ph) => {
    const a = [];
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const c = picture(((i + 0.5) / W - 0.5) * 3.5556, ((j + 0.5) / H - 0.5) * 2, ph);
        if (c) a.push([i, j, c]);
      }
    return a;
  };
  layers = Math.floor((N - border.length) / 158);
  for (let k = 0; k < layers; k++) {
    const ph = k / (layers - 1);
    for (const [i, j, c] of perFrame(ph)) cells.push({ x: (ph - 0.5) * 132, y: j + 6.5, z: W / 2 - i, c, s: 1, u: ph, v: 0 });
  }
  const out = cells.slice(0, N - border.length);
  for (const [i, j] of border) out.push({ x: -66, y: j + 6.5, z: W / 2 - i, c: 3, s: 1, u: 0, v: 1 });
  return fill(out);
}

function wallCubes() {
  const out = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++)
      out.push({ x: i - 79.5, y: j + 8.5, z: 0, c: 0, s: 1, u: ((i + 0.5) / COLS - 0.5) * 3.5556, v: ((j + 0.5) / ROWS - 0.5) * 2, w: 0 });
  return fill(out);
}

export const SHEET_PHASES = [0.04, 0.2, 0.37, 0.53, 0.71, 0.9];

function sheetCubes() {
  const out = [];
  for (let p = 0; p < 6; p++) {
    const ox = ((p % 3) - 1) * 72;
    const oy = p < 3 ? 54 : 6;
    for (let j = 0; j < 36; j++)
      for (let i = 0; i < 64; i++)
        out.push({ x: ox + i - 31.5, y: oy + j + 6.5, z: 0, c: 0, s: 1, u: ((i + 0.5) / 64 - 0.5) * 3.5556, v: ((j + 0.5) / 36 - 0.5) * 2, w: SHEET_PHASES[p], yaw: 0, k: p });
    // The strip under each still marks where it sits in the film.
    for (let i = 0; i < 64; i++) out.push({ x: ox + i - 31.5, y: oy + 3.5, z: 0, c: i / 63 <= SHEET_PHASES[p] ? 3 : 4, s: 0.99, u: 9, v: 9, w: 0, k: p });
  }
  return fill(out);
}

const REEL = { panels: 24, w: 30, h: 17, turns: 2.4, r: 52, rise: 25 };

function reelCubes() {
  const out = [];
  const { panels, w, h, turns, r, rise } = REEL;
  const step = (turns * Math.PI * 2) / panels;
  const perCube = step / (w + 2.2);
  for (let p = 0; p < panels; p++)
    for (let i = -1; i < w + 1; i++) {
      const a = (p - panels / 2) * step + (i + 0.5) * perCube;
      const y0 = 10 + ((a / (Math.PI * 2)) + turns / 2) * rise;
      const base = { x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: a, s: 1 };
      if (i >= 0 && i < w)
        for (let j = 0; j < h; j++)
          out.push({ ...base, y: y0 + j, c: 0, u: ((i + 0.5) / w - 0.5) * 3.5556, v: ((j + 0.5) / h - 0.5) * 2, w: p / panels });
      for (const j of [-1, h]) out.push({ ...base, y: y0 + j, c: 3, u: 9, v: 9, w: 0 });
      if (((i + 40) | 0) % 3 === 0) for (const j of [-2, h + 1]) out.push({ ...base, y: y0 + j, c: 3, u: 9, v: 9, w: 0 });
    }
  // Keep strip order, so the wall unrolls into the reel.
  return fill(out, false);
}

function playCubes() {
  const face = [];
  const R = 29;
  const round = 5;
  const dirs = [0, 120, 240].map((d) => [Math.cos((d + 180) * (Math.PI / 180)), Math.sin((d + 180) * (Math.PI / 180))]);
  for (let y = -R * 1.2; y <= R * 1.2; y++)
    for (let x = -R; x <= R * 1.2; x++) {
      const inr = R / 2 - round;
      const q = dirs.map(([a, b]) => x * a + y * b - inr);
      const m = Math.max(...q);
      const second = q.filter((v) => v > 0);
      let d = m;
      if (second.length > 1) {
        const verts = [0, 120, 240].map((g) => [2 * inr * Math.cos((g * Math.PI) / 180), 2 * inr * Math.sin((g * Math.PI) / 180)]);
        d = Math.min(...verts.map(([vx, vy]) => Math.hypot(x - vx, y - vy)));
      }
      if (d < round) face.push([x, y]);
    }
  const depth = Math.floor(N / face.length);
  const out = [];
  for (const [x, y] of face) for (let z = 0; z < depth; z++) out.push({ x: x - 4, y: y + 46, z: z - depth / 2, c: z === depth - 1 ? 0 : 1 + (Math.floor((depth - 2 - z) / 3) % 3), s: 1 });
  return fill(out);
}

function cloudCubes() {
  const out = [];
  for (let i = 0; i < N; i++) out.push({ x: (i / N - 0.5) * 190 + (rnd() - 0.5) * 60, y: 96 + rnd() * 190, z: (rnd() - 0.5) * 90, c: Math.floor(rnd() * 6), s: 1 });
  return out;
}

function buildLayers() {
  const makers = [cloudCubes, wordCubes, landCubes, planetCubes, solidCubes, wallCubes, wallCubes, sheetCubes, reelCubes, playCubes];
  const pos = new Float32Array(N * 4 * LAYERS);
  const aux = new Float32Array(N * 4 * LAYERS);
  makers.forEach((make, l) => {
    make().forEach((q, i) => {
      const o = (l * N + i) * 4;
      pos[o] = q.x;
      pos[o + 1] = q.y;
      pos[o + 2] = q.z;
      pos[o + 3] = (q.c || 0) + (q.s === 0 ? 0 : q.s === 1 ? 0.9 : 0.8);
      aux[o] = q.u || 0;
      aux[o + 1] = q.v || 0;
      aux[o + 2] = (q.w || 0) + (q.k ? q.k * 2 : 0);
      aux[o + 3] = q.yaw || 0;
    });
  });
  return { pos, aux };
}

/* ---------------------------------------------------------------- the cut */

/**
 * One entry per formation: backdrop, six cube colours, camera.
 * Camera: w/h are the world extents to fit, at is the look-at point, az/el in degrees,
 * turn is degrees per second.
 */
const LOOKS = {
  cloud: { bg: C.cobalt, pal: [C.white, C.butter, C.tomato, C.pink, C.butter, C.white], w: 172, h: 66, at: [0, 19, 0], az: -30, el: 17, turn: 1.6, r: 120 },
  word: { bg: C.cobalt, pal: [C.white, C.tomato, C.butter, C.pink, C.butter, C.white], w: 172, h: 66, at: [0, 19, 0], az: -30, el: 17, turn: 3.4, r: 120 },
  land: { bg: C.forest, pal: [C.cobalt, C.green, C.butter, C.pink, C.white, C.tomato], w: 196, h: 84, at: [0, 6, 0], az: 28, el: 27, turn: -4, r: 125 },
  planet: { bg: C.ink, pal: [C.butter, C.tomato, C.pink, C.white, C.cobalt, C.white], w: 104, h: 74, at: [0, 45, 0], az: -16, el: 13, turn: 4, r: 80 },
  solid: { bg: C.butter, pal: [C.white, C.tomato, C.cobalt, C.ink, C.ink, C.ink], w: 142, h: 78, at: [0, 24, 0], az: -46, el: 22, turn: 4.4, r: 100 },
  wall: { bg: C.green, pal: [C.white, C.tomato, C.cobalt, C.ink, C.ink, C.ink], w: 160, h: 104, at: [0, 51, 0], az: -26, el: 9, turn: 3.2, r: 112 },
  lint: { bg: C.pink, pal: [C.white, C.ink, C.cobalt, C.tomato, C.ink, C.ink], w: 158, h: 104, at: [0, 50, 4], az: -38, el: 15, turn: 5.4, r: 112 },
  sheet: { bg: C.tomato, pal: [C.white, C.tomato, C.cobalt, C.ink, C.pink, C.ink], w: 214, h: 108, at: [0, 48, 0], az: 24, el: 9, turn: -5, r: 130 },
  reel: { bg: C.ink, pal: [C.white, C.tomato, C.cobalt, C.butter, C.ink, C.ink], w: 118, h: 100, at: [0, 48, 0], az: 0, el: 15, turn: 0, r: 88 },
  play: { bg: C.cobalt, pal: [C.white, C.tomato, C.butter, C.pink, C.ink, C.ink], w: 84, h: 78, at: [2, 46, 0], az: -48, el: 16, turn: 5, r: 80 },
};
for (const l of Object.values(LOOKS)) {
  l.rgb = hex(l.bg);
  l.flat = new Float32Array(l.pal.flatMap(hex));
}

/** start, seconds to arrive, scatter, lift */
const LOOP_CUTS = [
  { f: 'word', at: 0, move: 2.5, amp: 26, arc: 20 },
  { f: 'land', at: 6.6, move: 2.3, amp: 44, arc: 46 },
  { f: 'planet', at: 12, move: 2.5, amp: 50, arc: 30 }
];
export const CUES = { solid: 18, wall: 30, lint: 38, sheet: 46, reel: 53, gallery: 63, play: 69 };
const CUTS = [
  { f: 'solid', at: CUES.solid, move: 2.8, amp: 46, arc: 34 },
  { f: 'wall', at: CUES.wall, move: 2.2, amp: 34, arc: 8 },
  { f: 'lint', at: CUES.lint, move: 1.2, amp: 0, arc: 0 },
  { f: 'sheet', at: CUES.sheet, move: 2, amp: 22, arc: 0 },
  { f: 'reel', at: CUES.reel, move: 2.6, amp: 40, arc: 0 },
  { f: 'play', at: CUES.play, move: 2.4, amp: 60, arc: 20 }
];

/** 0..1 position of the cut through the solid. */
export const sliceAt = (t) => io(seg(t, CUES.solid + 2.6, CUES.wall - 0.6)) * 0.4 + seg(t, CUES.solid + 2.6, CUES.wall - 0.6) * 0.6;
/** Phase of the picture shown on the wall. */
export const wallPhase = (t) => Math.max(0, t - CUES.wall) * 0.125;

function cutAt(cuts, t) {
  let i = 0;
  while (i + 1 < cuts.length && cuts[i + 1].at <= t) i++;
  return i;
}

/* ---------------------------------------------------------------- shaders */

const VERT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
uniform sampler2DArray uPosT, uAuxT;
uniform ivec3 uKind;
uniform vec3 uLocal;
uniform vec2 uMix;
uniform vec4 uMove;
uniform mat4 uCam, uPass;
uniform vec3 uPal[18];
uniform vec4 uPtr, uTap;
uniform float uSlice, uAspect;
uniform int uBitsA[7], uBitsB[7];
uniform float uLineB;
out vec3 vCol; out vec3 vNor; out vec3 vPos;

const float PI = 3.14159265;
struct Cube { vec3 p; vec3 s; float yaw; int c; };

float hash(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
float io(float x){ return x < .5 ? 4.*x*x*x : 1. - pow(-2.*x+2., 3.)/2.; }
mat3 ry(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 axis(vec3 k, float a){
  float c=cos(a), s=sin(a), o=1.-c;
  return mat3(o*k.x*k.x+c, o*k.x*k.y+s*k.z, o*k.z*k.x-s*k.y,
              o*k.x*k.y-s*k.z, o*k.y*k.y+c, o*k.y*k.z+s*k.x,
              o*k.z*k.x+s*k.y, o*k.y*k.z-s*k.x, o*k.z*k.z+c);
}

// x: colour, y: how far the shape stands out of the frame
vec2 picture(vec2 q, float ph){
  float by = -.66 + 1.22*abs(sin(ph*PI*3.));
  float ball = length(q - vec2(-.98, by)) - .27;
  float a = ph*PI*2. + .5;
  vec2 d = vec2(q.x-.58, q.y);
  vec2 r = vec2(d.x*cos(a)+d.y*sin(a), -d.x*sin(a)+d.y*cos(a));
  float bar = max(abs(r.x)-.84, abs(r.y)-.105);
  if (ball < 0.) return vec2(1., sqrt(clamp(-ball/.27, 0., 1.)));
  if (bar < 0.) return vec2(2., .62);
  return vec2(0.);
}
bool lit(int bits[7], vec2 px){
  int cx = int(floor((px.x-10.)/4.)), cy = int(floor(px.y/4.));
  if (cx<0 || cy<0 || cy>6 || cx>35 || cx%6==5) return false;
  int i = (cx/6)*5 + cx%6;
  return ((bits[6-cy] >> (29-i)) & 1) == 1;
}
float grow(float p){ return smoothstep(.5, 1., p); }
float bump(float x){ return exp(-x*x); }

// Grow a pixel out of its frame, root still in place.
void rise(inout Cube q, float h){ q.s.z += h; q.p.z += h*.5; }

Cube cube(int slot, int id){
  int k = uKind[slot]; float t = uLocal[slot];
  ivec3 at = ivec3(id % ${COLS}, id / ${COLS}, k);
  vec4 a = texelFetch(uPosT, at, 0);
  vec4 x = texelFetch(uAuxT, at, 0);
  Cube q; q.p = a.xyz; q.c = int(floor(a.w)); q.yaw = x.w;
  float s = fract(a.w); q.s = vec3(s < .1 ? 0. : 1.);
  bool loose = s > .1 && s < .85;

  if (k == ${K.word}) {
    if (!loose) {
      float f = q.p.x - (mod(t - 1.9, 4.6) * 78. - 120.);
      q.p.y += 8. * bump(f/9.);
      q.p.z += 5. * bump((f+14.)/10.);
    } else q.s *= .9 + .5*hash(float(id));
  } else if (k == ${K.land}) {
    vec2 g = q.p.xz*1.5;
    float h = 9. + 6.5*sin(g.x*.045 + t*1.1) + 5.*sin(g.y*.07 - t*.9 + g.x*.02)
            + 3.4*sin((g.x+g.y)*.085 + t*1.6);
    float d = length(g - vec2(-18., 8.));
    h += 9.*sin(d*.15 - t*2.6)*exp(-d*.02);
    h = max(1., floor(h));
    q.s = vec3(1.15, h, 1.15); q.p.y = h*.5;
    q.c = h < 4. ? 0 : h < 9. ? 1 : h < 14. ? 2 : h < 19. ? 3 : 4;
  } else if (k == ${K.planet}) {
    float w = loose ? t*.42 : t*.3;
    vec3 r = q.p - vec3(0.,47.,0.);
    if (!loose) { q.p = ry(w)*r + vec3(0.,47.,0.); q.yaw = w; }
    q.p.y += 1.6*sin(t*1.1);
  } else if (k == ${K.solid}) {
    if (x.y > .5) { q.p.x = (uSlice-.5)*132.; q.c = 3; }
    else {
      float d = uSlice - x.x;
      float seen = smoothstep(-.012, .004, d);
      q.s = vec3(mix(.3, .96, seen));
      float edge = exp(-d*d*9000.);
      q.s.x = mix(q.s.x, 1.9, edge);
    }
  } else if (k == ${K.wall}) {
    vec2 f = picture(x.xy, t*.125);
    q.c = int(f.x); rise(q, f.y*8.*smoothstep(0., 2.4, t));
  } else if (k == ${K.lint}) {
    vec2 px = vec2((x.x/3.5556+.5)*160., (x.y*.5+.5)*90.);
    bool A = lit(uBitsA, px - vec2(0., ${LINE_A}.)), B = lit(uBitsB, px - vec2(0., uLineB));
    float up = smoothstep(.5, 1.4, t);
    if (A && B) { q.c = 3; rise(q, up*(20. + 5.*sin(px.x*.4 + t*5.))); }
    else if (A) { q.c = 1; rise(q, up*5.); }
    else if (B) { q.c = 2; rise(q, up*5.); }
  
  } else if (k == ${K.sheet}) {
    float p = floor(x.z*.5), ph = x.z - p*2.;
    if (x.x < 8.) { vec2 f = picture(x.xy, ph); q.c = int(f.x); rise(q, f.y*5.); }
    float hop = bump((t - 2.7 - p*.42)*3.2);
    q.p.z += 13.*hop;
  } else if (k == ${K.reel}) {
    vec2 f = x.x < 8. ? picture(x.xy, x.z) : vec2(float(q.c), .25);
    q.c = int(f.x);
    float w = -t*.34;
    vec3 n = vec3(sin(x.w), 0., cos(x.w));
    q.p = ry(w)*(q.p + n*f.y*1.5); q.s.z += f.y*3.; q.yaw = x.w + w;
    q.p.y += 2.*sin(t*.8);
  }
  return q;
}

void main(){
  int id = gl_InstanceID;
  float fid = float(id), r0 = hash(fid), r1 = hash(fid+.37), r2 = hash(fid+.71);
  float lane = fid/float(${N})*.62 + r0*.38;
  vec3 ax = normalize(vec3(r0-.5, r1-.5, r2-.5) + 1e-3);

  Cube q = cube(0, id);
  vec3 col = uPal[q.c];
  mat3 spin = mat3(1.);
  if (uMix.x > 0.) {
    float p = io(clamp(uMix.x*1.75 - lane*.75, 0., 1.));
    Cube b = cube(1, id);
    float air = sin(PI*p);
    vec3 off = (vec3(r0,r1,r2)-.5)*vec3(1.,.8,1.)*uMove.x*air + vec3(0., uMove.y*air, 0.);
    if (p > .5) col = uPal[6+b.c];
    q.p = mix(q.p, b.p, p) + off; q.s = mix(q.s, b.s, grow(p)); q.yaw = mix(q.yaw, b.yaw, p);
    if (uMove.x > 0.) spin = axis(ax, p*PI*2.);
  }
  if (uMix.y > 0.) {
    float p = io(clamp(uMix.y*1.75 - lane*.75, 0., 1.));
    Cube b = cube(2, id);
    float air = sin(PI*p);
    vec3 off = (vec3(r0,r1,r2)-.5)*vec3(1.,.8,1.)*uMove.z*air + vec3(0., uMove.w*air, 0.);
    if (p > .5) col = uPal[12+b.c];
    q.p = mix(q.p, b.p, p) + off; q.s = mix(q.s, b.s, grow(p)); q.yaw = mix(q.yaw, b.yaw, p);
    if (uMove.z > 0.) spin = axis(ax, p*PI*2.)*spin;
  }

  // Hands: the pointer parts the cubes, a tap sends a ring through them.
  vec4 c = uCam*vec4(q.p, 1.);
  vec2 scr = c.xy/c.w*vec2(uAspect, 1.);
  if (uPtr.z > 0.) {
    vec2 d = scr - uPtr.xy*vec2(uAspect, 1.);
    float f = uPtr.z*smoothstep(.3, 0., length(d));
    q.p += vec3((r0-.5)*26., 8.+r1*20., (r2-.5)*26.)*f;
    spin = axis(ax, f*2.6)*spin;
  }
  if (uTap.w > 0.) {
    float d = length(scr - uTap.xy*vec2(uAspect, 1.));
    float f = uTap.w*bump((d - uTap.z*2.4)/.13);
    q.p.y += f*15.; spin = axis(ax, f*1.6)*spin;
  }

  q.p.y = max(q.p.y, q.s.y*.5);
  mat3 R = ry(q.yaw)*spin;
  vec3 w = q.p + R*(aPos*q.s);
  vCol = col; vNor = R*aNor; vPos = w;
  gl_Position = uPass*vec4(w, 1.);
}`;

const FLOOR_VERT = `#version 300 es
precision highp float;
uniform mat4 uPass; uniform float uSky;
out vec3 vPos;
void main(){
  vec2 q = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2))*2.-1.;
  vPos = vec3(0., -1., 0.);
  if (uSky > .5) { gl_Position = vec4(q, .99999, 1.); return; }
  vec2 g = vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4 ? 1. : -1., gl_VertexID==2||gl_VertexID==4||gl_VertexID==5 ? 1. : -1.);
  vPos = vec3(g.x*900., 0., g.y*900.);
  gl_Position = uPass*vec4(vPos, 1.);
}`;

const SHADE = `
uniform sampler2DShadow uShadow; uniform mat4 uLight; uniform vec3 uSun;
float sun(vec3 p, vec3 n){
  vec4 l = uLight*vec4(p + n*.35, 1.);
  vec3 q = l.xyz*.5 + .5;
  if (q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.) return 1.;
  float o = 1./float(textureSize(uShadow, 0).x), z = q.z - .0009;
  return .25*(texture(uShadow, vec3(q.xy+vec2(-o,-o)*.5, z)) + texture(uShadow, vec3(q.xy+vec2(o,-o)*.5, z))
            + texture(uShadow, vec3(q.xy+vec2(-o,o)*.5, z)) + texture(uShadow, vec3(q.xy+vec2(o,o)*.5, z)));
}`;

const FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vCol; in vec3 vNor; in vec3 vPos; out vec4 o;
${SHADE}
void main(){
  vec3 n = normalize(vNor);
  float d = dot(n, uSun);
  float s = d > 0. ? sun(vPos, n) : 0.;
  float k = s*smoothstep(0., .62, d);
  vec3 shade = vCol*vec3(.60, .57, .72)*(.93 + .13*n.y + .07*n.x);
  o = vec4(mix(shade, vCol, k), 1.);
}`;

const FLOOR_FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vPos; out vec4 o;
uniform vec3 uBg[3]; uniform vec2 uWipe; uniform vec2 uSize; uniform float uSky; uniform vec2 uFrom;
${SHADE}
void main(){
  vec2 q = (gl_FragCoord.xy - uFrom*uSize)/uSize.y;
  float far = length(max(uFrom, 1.-uFrom)*vec2(uSize.x/uSize.y, 1.));
  float d = length(q)/far;
  vec3 c = uBg[0];
  if (d < uWipe.x) c = uBg[1];
  if (d < uWipe.y) c = uBg[2];
  if (uSky < .5) c *= mix(vec3(.70, .68, .82), vec3(1.), sun(vPos, vec3(0.,1.,0.)));
  o = vec4(c, 1.);
}`;

const DEPTH_FRAG = `#version 300 es
precision mediump float; in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol, 1.); }`;

/* ----------------------------------------------------------------- engine */

export function createFilm(canvas, { shadowSize = 2048 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const cache = {};
    return { p, u: (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
  };
  const cubes = program(VERT, FRAG);
  const depth = program(VERT, DEPTH_FRAG);
  const floor = program(FLOOR_VERT, FLOOR_FRAG);

  // One cube.
  const verts = [];
  const index = [];
  for (let a = 0; a < 3; a++)
    for (const d of [1, -1]) {
      const n = [0, 0, 0];
      n[a] = d;
      const u = [0, 0, 0];
      u[(a + 1) % 3] = 1;
      const v = cross(n, u);
      const b = verts.length / 6;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) verts.push(...[0, 1, 2].map((k) => (n[k] + u[k] * i + v[k] * j) / 2), ...n);
      index.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  const empty = gl.createVertexArray();

  const { pos, aux } = buildLayers();
  const layerTex = (unit, data) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA32F, COLS, ROWS, LAYERS, 0, gl.RGBA, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  };
  layerTex(0, pos);
  layerTex(1, aux);

  gl.activeTexture(gl.TEXTURE2);
  const shadowTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, shadowSize, shadowSize);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const shadowFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const SUN = norm([-0.46, 0.74, 0.62]);
  const FOV = (20 * Math.PI) / 180;

  /** Where the subject may sit: centre and size as fractions of the canvas. */
  let frame = { hero: { x: 0.5, y: 0.5, w: 1, h: 1 }, side: { x: 0.5, y: 0.5, w: 1, h: 1 } };

  function camera(name, local, box, aspect) {
    const L = LOOKS[name];
    const tan = Math.tan(FOV / 2);
    const dist = Math.max(L.h / (2 * tan * box.h), L.w / (2 * tan * aspect * box.w));
    return { at: L.at, az: L.az + L.turn * local, el: L.el, dist, ox: box.x * 2 - 1, oy: 1 - box.y * 2, r: L.r };
  }
  const mixCam = (a, b, p) => {
    const e = io(clamp(p * 1.02));
    const o = {};
    for (const k of ['az', 'el', 'dist', 'ox', 'oy', 'r']) o[k] = lerp(a[k], b[k], e);
    o.at = a.at.map((v, i) => lerp(v, b.at[i], e));
    return o;
  };

  /**
   * Draw the frame at time t. `loop` is the hero's clock: it only matters until the
   * first scrolled formation has fully arrived, and it equals t while the hero plays.
   */
  function draw({ t, loop = 0, ptr = [0, 0, 0], tap = [0, 0, 0, 0], sway = [0, 0] }, target = null) {
    const W = target ? target.w : gl.drawingBufferWidth;
    const H = target ? target.h : gl.drawingBufferHeight;
    const aspect = W / H;

    // Which formations are on screen, and how far along each change is.
    const lt = ((loop % LOOP) + LOOP) % LOOP;
    const li = cutAt(LOOP_CUTS, lt);
    const cur = LOOP_CUTS[li];
    const prev = li > 0 ? LOOP_CUTS[li - 1] : { f: loop < LOOP ? 'cloud' : 'planet', at: 12 - LOOP };
    let slots = [
      { f: prev.f, local: lt - prev.at, hero: true },
      { f: cur.f, local: lt - cur.at, hero: true },
      { f: cur.f, local: 0, hero: true }
    ];
    let mix = [seg(lt, cur.at, cur.at + cur.move), 0];
    let move = [prev.f === 'cloud' ? 4 : cur.amp, prev.f === 'cloud' ? 0 : cur.arc, 0, 0];
    if (t > LOOP) {
      const i = cutAt(CUTS, t);
      const c = CUTS[i];
      const q = seg(t, c.at, c.at + c.move);
      if (i === 0) {
        slots[2] = { f: c.f, local: t - c.at };
        mix[1] = q;
        move[2] = c.amp;
        move[3] = c.arc;
      } else {
        const b = CUTS[i - 1];
        slots = [{ f: b.f, local: t - b.at }, { f: c.f, local: t - c.at }, { f: c.f, local: 0 }];
        mix = [q, 0];
        move = [c.amp, c.arc, 0, 0];
      }
    }

    const cams = slots.map((s) => camera(s.f, s.local, s.hero ? frame.hero : frame.side, aspect));
    let cam = mixCam(cams[0], cams[1], mix[0]);
    if (mix[1] > 0) cam = mixCam(cam, cams[2], mix[1]);
    const az = ((cam.az + sway[0]) * Math.PI) / 180;
    const el = ((cam.el + sway[1]) * Math.PI) / 180;
    const eye = [cam.at[0] + Math.sin(az) * Math.cos(el) * cam.dist, cam.at[1] + Math.sin(el) * cam.dist, cam.at[2] + Math.cos(az) * Math.cos(el) * cam.dist];
    const view = mul(perspective(FOV, aspect, 20, 2600, cam.ox, cam.oy), lookAt(eye, cam.at));
    const heart = [cam.at[0], 30, cam.at[2]];
    const light = mul(ortho(cam.r, 10, 900), lookAt(heart.map((v, i) => v + SUN[i] * 420), heart));

    const pal = new Float32Array(54);
    slots.forEach((s, i) => pal.set(LOOKS[s.f].flat, i * 18));
    const kinds = slots.map((s) => K[s.f]);

    const setCubes = (pr, pass) => {
      gl.useProgram(pr.p);
      gl.uniform1i(pr.u('uPosT'), 0);
      gl.uniform1i(pr.u('uAuxT'), 1);
      gl.uniform3iv(pr.u('uKind'), kinds);
      gl.uniform3fv(pr.u('uLocal'), slots.map((s) => Math.max(0, s.local)));
      gl.uniform2fv(pr.u('uMix'), mix);
      gl.uniform4fv(pr.u('uMove'), move);
      gl.uniformMatrix4fv(pr.u('uCam'), false, view);
      gl.uniformMatrix4fv(pr.u('uPass'), false, pass);
      gl.uniform3fv(pr.u('uPal'), pal);
      gl.uniform4f(pr.u('uPtr'), ptr[0], ptr[1], ptr[2], 0);
      gl.uniform4fv(pr.u('uTap'), tap);
      gl.uniform1f(pr.u('uAspect'), aspect);
      gl.uniform1f(pr.u('uSlice'), sliceAt(t));
      gl.uniform1iv(pr.u('uBitsA'), BITS_A);
      gl.uniform1iv(pr.u('uBitsB'), BITS_B);
      gl.uniform1f(pr.u('uLineB'), Math.round(lineB(t - CUES.lint)));
    };
    const setLight = (pr) => {
      gl.uniform1i(pr.u('uShadow'), 2);
      gl.uniformMatrix4fv(pr.u('uLight'), false, light);
      gl.uniform3fv(pr.u('uSun'), SUN);
    };

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.bindVertexArray(vao);

    // The shadow map is written here and read below, never both at once.
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.viewport(0, 0, shadowSize, shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    setCubes(depth, light);
    gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0, N);
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);

    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(floor.p);
    gl.bindVertexArray(empty);
    setLight(floor);
    gl.uniform3fv(floor.u('uBg'), slots.flatMap((s) => LOOKS[s.f].rgb));
    const wipe = (p) => (p <= 0 ? -1 : p >= 1 ? 9 : io(clamp(p * 1.35)) * 1.02);
    gl.uniform2f(floor.u('uWipe'), wipe(mix[0]), wipe(mix[1]));
    gl.uniform2f(floor.u('uSize'), W, H);
    gl.uniform2f(floor.u('uFrom'), clamp(cam.ox * 0.5 + 0.5), clamp(cam.oy * 0.5 + 0.4));
    gl.uniformMatrix4fv(floor.u('uPass'), false, view);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.uniform1f(floor.u('uSky'), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.uniform1f(floor.u('uSky'), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);

    gl.bindVertexArray(vao);
    setCubes(cubes, view);
    setLight(cubes);
    gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0, N);
  }

  // A fixed-size target, so a frame can be read back and fingerprinted.
  let proof = null;
  async function fingerprint(t) {
    if (!proof) {
      const w = 960;
      const h = 540;
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      for (const [fmt, at] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
        const rb = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
        gl.renderbufferStorage(gl.RENDERBUFFER, fmt, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, rb);
      }
      proof = { fbo, w, h };
    }
    draw({ t }, proof);
    const px = new Uint8Array(proof.w * proof.h * 4);
    gl.readPixels(0, 0, proof.w, proof.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const sum = await crypto.subtle.digest('SHA-256', px);
    return Array.from(new Uint8Array(sum), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  return {
    draw,
    fingerprint,
    setFrame: (f) => (frame = f),
    resize(w, h, dpr) {
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
    }
  };
}
