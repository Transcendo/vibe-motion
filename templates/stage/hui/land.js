// Mountains in successive washes. The skyline, rock strata and scattered pines share
// a height field. The lake reflects the actual landscape a scan line at a time.
import { mulberry32, lerp, seg, clamp } from '../../../runtime/easing.js';
import {
  sin,
  cos,
  abs,
  exp,
  pow,
  ramp,
  canvas,
  rgba,
  dot,
  stops,
  curve,
  path,
  fbm,
  noise,
  quadratic
} from './brush.js';
import { SKELETON as S } from './skeleton.js';
import { sun, rice } from './pond.js';
const river = canvas(),
  shore = 687,
  sx = 1240,
  sy = 426;

const shadows = [
  [125, 127, 114],
  [81, 102, 103],
  [43, 74, 83],
  [14, 42, 52]
];
const heights = [
  [
    [-15, 318, 229],
    [255, 134, 115],
    [541, 79, 178],
    [804, 198, 135],
    [952, 163, 103],
    [1283, 63, 91],
    [1510, 188, 161],
    [1784, 397, 201],
    [2057, 313, 200]
  ],
  [
    [-30, 357, 260],
    [232, 152, 194],
    [600, 75, 180],
    [890, 121, 105],
    [1024, 74, 100],
    [1386, 92, 77],
    [1637, 266, 147],
    [1834, 335, 145],
    [2090, 220, 154]
  ],
  [
    [-40, 280, 217],
    [267, 116, 119],
    [521, 44, 111],
    [731, 70, 80],
    [1572, 106, 163],
    [1746, 272, 117],
    [1910, 417, 136],
    [2104, 368, 127]
  ],
  [
    [-61, 185, 207],
    [271, 36, 106],
    [1849, 246, 132],
    [2000, 351, 153]
  ]
];
const g = (u, c, l) => exp(-(((u - c) / l) ** 2));
function pine(c, x, y, h, r, ink, depth = 0, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const reach = h * (0.11 + r() * 0.21) * (r() > 0.5 ? 1 : -1),
    a = reach * 0.4;
  path(
    c,
    [
      [0, 1],
      [a - h * 0.022, -h * 0.54],
      [reach, -h],
      [a + h * 0.038, -h * 0.56],
      [h * 0.05, 1]
    ],
    ink
  );
  for (let j = 0; j < 9; j++) {
    const side = j % 2 ? 1 : -1,
      u = 0.32 + j * 0.078,
      L = h * (0.31 - 0.22 * u) * (0.58 + r() * 0.61);
    const x1 = reach * u,
      y1 = -h * u,
      x2 = x1 + L * side,
      y2 = y1 - h * (0.02 + r() * 0.15);
    quadratic(c, [x1, y1], [x1 + 0.7 * (x2 - x1), y1], [x2, y2], h * 0.021, ink);
    for (let k = 0; k < 8; k++)
      dot(
        c,
        x2 + (r() - 0.5) * L * 1.52,
        y2 - r() * h * 0.059,
        L * (0.16 + 0.36 * r()),
        ink,
        0.015 * h + r() * 0.043 * h,
        0.25 * (r() - 0.5)
      );
    if (depth && j % 3 === 1) pine(c, x2, y2, h * (0.16 + r() * 0.12), r, ink, 0, 0.06 * side);
  }
  c.restore();
}
function ridge(k) {
  const W = 2200,
    H = shore + 10,
    b = canvas(W, H),
    im = b.createImageData(W, H),
    r = mulberry32(228 + k);
  const edge = new Float32Array(W),
    col = shadows[k];
  for (let i = 0; i < W; i++) {
    const x = i - 140;
    let peak = 0;
    for (const [at, h, l] of heights[k]) peak += g(x, at, l) * h;
    const grain = fbm(x * 0.0094, k * 4.55) + 0.37 * fbm(x * 0.033, 13 + k) + 0.11 * noise(x * 0.29, k);
    const top = shore - peak * (1 + 0.223 * grain) - (k < 2 ? 29 : 6) - Math.min(16, peak * 0.17) * grain;
    edge[i] = top;
    for (let y = Math.max(0, top | 0); y < H; y++) {
      const h = (y - top) / (shore - top);
      const u = x + y * 0.157 + 16 * noise(x * 0.012, y * 0.016) + 31 * noise(x * 0.004, y * 0.008);
      const rocky =
        fbm(u * 0.053, y * 0.006 + k) + 0.32 * fbm(u * 0.24, y * 0.03) + 0.18 * noise(x * 0.72, y * 0.06);
      const haze = 3.5 * noise(x * 0.017, y * 0.019) + 2.6 * noise(x * 0.012, y * 0.13);
      const l = (k < 3 ? 0.12 : 0.038) * ramp(h, 0.1, 0.76) + 0.035 * grain + 0.096 * rocky + 0.04 * (r() - 0.5);
      const light = clamp(l + 0.18 * exp(-((y - top) / 32)) * (rocky > 0.03 ? 1 : 0));
      const mist = clamp((y + haze * 2.6 - top) / (shore + 5 - top));
      const a = (0.48 + 0.161 * k) * (1 - (k === 3 ? 0.04 : 0.9) * ramp(mist, k === 2 ? 0.23 : 0, 1));
      const p = (y * W + i) * 4;
      im.data[p] = col[0] + (232 - col[0]) * light + haze;
      im.data[p + 1] = col[1] + (217 - col[1]) * light + haze;
      im.data[p + 2] = col[2] + (188 - col[2]) * light + haze;
      im.data[p + 3] = peak < 21 && k >= 2 ? 0 : 255 * a * ramp(peak, k > 1 ? 20 : 0, k > 1 ? 44 : 10);
    }
  }
  b.putImageData(im, 0, 0);
  for (let i = 0; i < 7200; i++) {
    const x = Math.floor(r() * W),
      h = shore - edge[x];
    if (h < 64) continue;
    const v = r() ** 2 * 0.45,
      y = edge[x] + h * v;
    const d = 0.34 + 2.2 * r() ** 4;
    dot(b, x, y, d, rgba(col.join(','), 0.04 + 0.4 * r()), d * 1.49);
    if (k >= 2 && r() > 0.84) dot(b, x, y - 1, d * 0.58, '#d69f5359');
  }
  if (k > 0)
    for (let j = 0; j < 480; j++) {
      const x = Math.floor(r() * W),
        y = edge[x];
      if (y > 624 || noise(x * 0.016, 7 * k) < -0.07) continue;
      const size = (k === 3 ? 50 : k === 2 ? 22 : 12) * (0.16 + 0.91 * r() ** 2);
      pine(b, x, y + size * 0.14, size, r, rgba(col.join(','), 0.45 + 0.145 * k), 0, 0.3 * (r() - 0.5));
    }
  return b.canvas;
}
const hills = heights.map((_, k) => ridge(k));
const sky = canvas(),
  rocks = canvas();
function paint() {
  const wash = stops(sky.createLinearGradient(0, 0, 0, 1080), [
    [0, '#e4d9bc'],
    [0.28, '#f7efd9'],
    [0.55, '#fff4d8'],
    [0.69, '#eedabb'],
    [1, '#537780']
  ]);
  sky.fillStyle = wash;
  sky.fillRect(0, 0, 1920, 1080);
  const r = mulberry32(74346);
  for (let i = 0; i < 800; i++) {
    const x = 1920 * r(),
      y = 660 * r(),
      d = 240 * r() ** 2;
    dot(sky, x, y, d, '#e6d2a120', 0.29 + 2.1 * r() ** 2);
  }
  // Dark promontory and pines the camera glides past in the foreground.
  for (const side of [-1, 1]) {
    rocks.save();
    if (side < 0) {
      rocks.translate(1920, 0);
      rocks.scale(-1, 1);
    }
    const start = side === 1 ? 1310 : 1640;
    const coast = (u) => 1088 - (side === 1 ? 295 : 134) * pow(u, 1.35) + 37 * fbm(4 * u, 65) + 4 * noise(200 * u);
    const land = curve(640, (u) => [lerp(start, 1920, u), coast(u)]);
    path(
      rocks,
      land.concat([
        [1920, 1090],
        [start, 1090]
      ]),
      '#0d2630'
    );
    for (let j = 0; j < 7200; j++) {
      const u = r(),
        x = lerp(start, 1920, u),
        y = coast(u) + 200 * r() ** 2;
      dot(
        rocks,
        x,
        y,
        r() ** 3 * 4 + 0.23,
        r() < 0.031 ? '#d9ab63bc' : r() < 0.4 ? '#0b18227a' : '#4262624b',
        1 + 3 * r() ** 3
      );
    }
    for (let j = 0; j < 72; j++) {
      const u = r(),
        x = lerp(start, 1920, u),
        y = coast(u);
      pine(rocks, x, y + 4, (5 + 66 * r() ** 2) * u, r, '#102832', 0, r() * 0.42 - 0.18);
    }
    if (side === 1) {
      pine(rocks, 1884, 899, 272, r, '#0b202a', 1, -0.55);
      pine(rocks, 1762, 907, 160, r, '#10232b', 1, -0.21);
    }
    rocks.restore();
  }
}
paint();

const birds = [
  [-291, 86, 26],
  [-209, 46, 38],
  [-128, 4, 48],
  [-74, 68, 24],
  [7, -11, 36],
  [115, -49, 30],
  [220, -83, 22],
  [-429, 69, 18],
  [-354, 24, 25],
  [-405, 18, 13],
  [-450, 38, 15]
];
function gull(c, x, y, s, a) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(-0.22 + 0.11 * sin(a * 0.5));
  const wing = sin(a) * 0.41;
  for (const d of [-1, 1]) {
    const points = curve(16, (q) => [d * q * 0.8, -q * 0.29 - 0.21 * sin(q * Math.PI) + wing * q]);
    path(
      c,
      points.concat(
        curve(16, (k) => {
          const q = 1 - k;
          return [d * q * 0.8, -q * 0.29 - 0.105 * sin(q * Math.PI) + wing * q + 0.067 * (1 - q)];
        })
      ),
      '#12222a'
    );
  }
  dot(c, 0.02, 0.002, 0.135, '#12222a', 0.052, -0.31);
  c.restore();
}
function skiff(c, t) {
  const x = 1010 + (t - 14) * 29,
    y = 820 + sin(t * 2.14) * 2;
  c.save();
  c.translate(x, y);
  c.rotate(0.014 * sin(t * 3.6));
  const dark = '#122932',
    black = '#0a1b25';
  for (let i = 0; i < 9; i++) {
    const yy = i * 4 + 4;
    dot(c, 57 * sin(i * 24) + 8 * sin(t * 3 + i), yy, 79 - 5 * i, rgba('12,39,54', 0.63 - 0.061 * i), 1.1);
  }
  c.beginPath();
  c.moveTo(-138, -29);
  c.quadraticCurveTo(-18, -6, 143, -34);
  c.quadraticCurveTo(124, -8, 87, -3);
  c.quadraticCurveTo(-102, 10, -138, -29);
  c.fillStyle = dark;
  c.fill();
  quadratic(c, [-118, -22], [4, -4], [133, -29], 2.2, '#c18a4a');
  // Woven bamboo cover.
  c.beginPath();
  c.moveTo(-86, -20);
  c.bezierCurveTo(-80, -70, 4, -70, 5, -18);
  c.fillStyle = '#543c2b';
  c.fill();
  for (let j = 0; j < 8; j++)
    quadratic(c, [-83 + j * 9, -22], [-73 + j * 9, -75 + j * 0.6], [-56 + j * 8, -19], 4, black);
  dot(c, -13, -30, 12, black, 17);
  // A solitary angler, straw hat and cinnabar cloak.
  path(
    c,
    [
      [38, -20],
      [49, -44],
      [55, -57],
      [66, -61],
      [77, -28],
      [87, -21]
    ],
    black
  );
  path(
    c,
    [
      [59, -57],
      [73, -46],
      [72, -34],
      [50, -22],
      [14, -26],
      [36, -37]
    ],
    '#c12e13'
  );
  path(
    c,
    [
      [39, -35],
      [53, -46],
      [66, -54]
    ],
    null,
    2,
    '#ff8948'
  );
  dot(c, 63, -64, 6, dark, 8);
  path(
    c,
    [
      [47, -66],
      [64, -78],
      [82, -64]
    ],
    dark
  );
  path(
    c,
    [
      [47, -66],
      [64, -78],
      [82, -64]
    ],
    null,
    1.7,
    '#ad7237'
  );
  quadratic(c, [65, -51], [75, -36], [90, -43], 5, dark);
  quadratic(c, [76, -35], [133, -104], [240, -69], 1.7, dark);
  quadratic(c, [240, -69], [241, -29], [254, 2], 0.82, dark);
  dot(c, 254, 3, 14, '#fff7d8', 1.1);
  c.restore();
}

export function landscape(c, t, printer, type) {
  const l = t - S.beats.land,
    pan = 1 - pow(1 - seg(l, 0, 1.68), 3.35),
    settle = ramp(l, 1.55, 4.1);
  const scale = 1 + 0.087 * (1 - pan) + 0.035 * (1 - settle);
  const X = lerp(960, sx, pan),
    Y = lerp(540, sy, pan);
  const radius = lerp(1389, 213, pan);
  const air = river;
  air.drawImage(sky.canvas, 0, 0);
  sun(air, X, Y, radius, 0.19);
  for (let j = 0; j < 48; j++) {
    const y = 157 + ((j * 75.07) % 438),
      x = 1240 + sin(4.11 * j) * 386 + t * ((j % 4) - 2) * 6;
    dot(air, x, y, 12 + 135 * (0.5 + 0.5 * sin(j * 117.2)), rgba('254,237,192', 0.12 * pan), 0.37 + 1.62 * (j % 3));
  }
  const unveil = ramp(l, 0.03, 0.94);
  for (let k = 0; k < 4; k++) {
    const dx = -140 + (k + 1) * 15 * (1 - settle) * (k % 2 ? 1 : -1);
    air.drawImage(hills[k], dx, (1 - unveil) * (shore + 26), 2200, shore + 10);
  }
  if (unveil > 0) {
    air.save();
    air.globalAlpha = unveil;
    const g = stops(air.createLinearGradient(0, shore, 0, 1080), [
      [0, '#faebcc'],
      [0.38, '#deccb0'],
      [0.78, '#97a39a'],
      [1, '#597478']
    ]);
    air.fillStyle = g;
    air.fillRect(0, shore, 1920, 1080 - shore);
    for (let y = 0; y < 1080 - shore; y += 2) {
      const v = y / (1080 - shore),
        phase = y * 0.29 + sin(y * 0.23) + 2.4 * t;
      const dx = (3 + v * 31) * (sin(phase) + noise(t + y * 0.56, 62));
      air.globalAlpha = unveil * (0.46 + 0.18 * noise(3 * t, y * 0.674));
      air.drawImage(air.canvas, 0, shore - 2 - y * 0.91, 1920, 2, dx, shore + y, 1920, 2);
    }
    air.globalAlpha = unveil;
    const rnd = mulberry32(885);
    for (let j = 0; j < 2350; j++) {
      const u = rnd(),
        y = shore + 393 * u,
        x = 1920 * rnd() + cos(t * 1.51 + j * 0.71) * 14;
      const glint = rnd();
      const hot = abs(x - sx) < (32 + u * 203) * (0.18 + glint) + 35;
      const color = hot ? (glint > 0.52 ? '255,246,181' : '250,128,42') : j % 2 ? '255,248,219' : '37,76,79';
      dot(
        air,
        x,
        y,
        (1.3 + u * 48 * rnd() ** 2) * (0.82 + 0.17 * sin(t + j)),
        rgba(color, (hot ? 0.95 : 0.3) * (0.5 + 0.5 * sin(j + t * 3.1))),
        0.41 + u * rnd() * 1.62
      );
    }
    air.globalAlpha = ramp(l, 0.48, 1.17);
    skiff(air, t);
    air.drawImage(rocks.canvas, -34 * (1 - settle), 20 * (1 - settle), 1920 + 64 * (1 - settle), 1080);
    air.restore();
  }
  air.save();
  air.globalAlpha = ramp(l, 0.35, 0.94);
  for (let i = 0; i < birds.length; i++) {
    const [x, y, s] = birds[i];
    gull(air, 1080 + 83 * l + x, 413 + y - l * 34 + 18 * sin(l + i * 0.61), s, t * 5.17 + i * 2.52);
  }
  air.restore();
  const easedScale = 1 + (scale - 1) * unveil;
  c.drawImage(air.canvas, 960 * (1 - easedScale), 540 * (1 - easedScale), 1920 * easedScale, 1080 * easedScale);
  const appear = ramp(t, S.beats.title, S.beats.title + 0.7);
  const stamp = type.seal.length === 2 ? ramp(t, S.beats.title + 1.07, S.beats.title + 1.33) : 0;
  if (appear > 0) {
    printer.print(
      type.glyph,
      495,
      410 + 28 * (1 - appear),
      Math.min(337, 338 / type.glyph.width),
      rgba('9,27,33', appear),
      { align: 0.5 }
    );
    printer.print(
      type.credit,
      497,
      487,
      Math.min(25, 440 / type.credit.width),
      rgba('10,32,39', ramp(t, S.beats.title + 0.56, S.beats.title + 1.25)),
      { align: 0.5 }
    );
  }
  if (stamp > 0) {
    const x = 692,
      y = 386;
    c.save();
    c.globalAlpha = stamp;
    c.strokeStyle = '#b32311';
    c.lineWidth = 3.1;
    c.strokeRect(x - 18, y - 32, 36, 64);
    c.fillStyle = '#bd321b';
    c.fillRect(x - 15, y - 29, 30, 58);
    c.restore();
    for (let i = 0; i < 2; i++)
      printer.print(type.seal[i], x, y - 5 + i * 26, 23, rgba('255,237,195', stamp), { align: 0.5 });
  }
  rice(c);
}
