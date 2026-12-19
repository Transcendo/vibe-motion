import { mulberry32, lerp, clamp } from '../../../runtime/easing.js';
import {
  TAU,
  sin,
  cos,
  abs,
  exp,
  pow,
  sqrt,
  ramp,
  canvas,
  rgba,
  mix,
  dot,
  stops,
  curve,
  path,
  noise,
  fbm
} from './brush.js';
import { SKELETON as S } from './skeleton.js';

const w = 1920,
  h = 1080,
  r = mulberry32(S.seed);
const bank = Array.from({ length: 1800 }, () => [r(), r(), r(), r(), r()]);
const grain = canvas(),
  day = canvas(1440, 810),
  night = canvas(1440, 810),
  solar = canvas(1100, 1100);
const storm = canvas(720, 405);
const nightMask = storm.createImageData(720, 405),
  waterMap = new Float32Array(720 * 405);
const brush = canvas(2160, 2160);
function texture() {
  const paper = grain.createImageData(w, h);
  for (let i = 0; i < paper.data.length; i += 4) {
    const v = r() + r() + r() - 1.5;
    paper.data[i] = paper.data[i + 1] = paper.data[i + 2] = v > 0 ? 255 : 8;
    paper.data[i + 3] = Math.round(abs(v) * 25);
  }
  grain.putImageData(paper, 0, 0);
  for (let i = 0; i < 16500; i++) {
    const a = r() * Math.PI,
      l = r() ** 3 * 16,
      x = r() * w,
      y = r() * h;
    path(
      grain,
      [
        [x, y],
        [x + l * cos(a), y + l * sin(a)]
      ],
      null,
      0.38 + 0.72 * r(),
      r() < 0.5 ? '#46281218' : '#fffadf37'
    );
  }
  // Wash clouds and paper blooms. Ink breaks into separate, darker edges when it dries.
  const W = 1440,
    H = 810,
    D = day.createImageData(W, H),
    N = night.createImageData(W, H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = (i / W) * 2 - 1,
        y = (j / H) * 2 - 1,
        k = 4 * (i + j * W);
      const n = fbm(x * 3 + 14, y * 2.4 + 34);
      const a =
        fbm(10 * x, 9 * y) + 0.64 * fbm(38 * x, 28 * y) + 0.3 * noise(i * 0.18, j * 0.2) + 0.19 * (r() - 0.5);
      const edge = 0.6 * abs(x + 0.74 * y) + 0.17 * (x * x + y * y) + 0.19 * n + 0.065 * a;
      const d = clamp(
        0.44 * ramp(edge, 0.49, 1.12) + 0.33 * ramp(edge, 0.88, 1.28) + 0.16 * ramp(edge, 1.12, 1.27) + 0.06 * n
      );
      const s = 4.8 * a + 2.85 * n - 20 * exp(-((edge - 1.082) ** 2) * 1050);
      D.data[k] = 247 - 242 * d + s;
      D.data[k + 1] = 240 - 201 * d + s;
      D.data[k + 2] = 220 - 174 * d + s;
      D.data[k + 3] = 255;
      const gl = clamp(0.84 - 0.37 * x * x - 0.38 * y * y + 0.135 * n + 0.053 * a);
      N.data[k] = 3 + 13 * gl + 1.9 * a;
      N.data[k + 1] = 12 + 46 * gl + 2.7 * a;
      N.data[k + 2] = 23 + 48 * gl + 3.2 * a;
      N.data[k + 3] = 255;
      if (!(j % 2 || i % 2)) {
        const f = (i >> 1) + (j >> 1) * 720;
        waterMap[f] = 1.02 - 0.68 * sqrt(x * x + 0.62 * y * y) + 0.126 * n + 0.047 * a + 0.043 * sin(8 * x + 4 * y);
        nightMask.data[4 * f] = N.data[k];
        nightMask.data[4 * f + 1] = N.data[k + 1];
        nightMask.data[4 * f + 2] = N.data[k + 2];
      }
    }
  day.putImageData(D, 0, 0);
  night.putImageData(N, 0, 0);
  const sun = stops(solar.createLinearGradient(0, 30, 100, 1080), [
    [0, '#a72018'],
    [0.33, S.sun],
    [0.71, '#fc5320'],
    [1, '#ffab3d']
  ]);
  dot(solar, 550, 550, 536, sun);
  solar.globalCompositeOperation = 'source-atop';
  for (let j = 0; j < 5700; j++) {
    const u = r(),
      x = r() * 1100,
      y = u * 1100;
    const len = 2 + 105 * r() ** 6;
    dot(solar, x, y, len, 0.08 + r() * 0.7 > u ? '#820c0b13' : '#ffef9339', 0.4 + r() ** 3 * 1.5);
  }
  for (let i = 0; i < 11000; i++) {
    const a = r() * TAU,
      d = 536 * r() ** 0.36;
    dot(solar, 550 + d * cos(a), 550 + d * sin(a), 0.12 + r() ** 3 * 1.35, '#ffd68359');
  }
  solar.globalCompositeOperation = 'source-over';
}
function enso() {
  // Two dry-brush arcs. Individual bristle tracks recede into unpainted paper.
  const b = brush;
  b.translate(1080, 1080);
  for (let k = 0; k < 2; k++) {
    const theta = k * Math.PI - 0.42;
    const rr = (u, v) =>
      655 +
      v * (251 + 61 * cos(7 * u)) * (1 - u) ** 0.81 +
      63 * sin(4.28 * u + 1.2 * k) +
      30 * noise(u * 4, k) +
      18 * sin(9 * u);
    for (let j = 0; j < 830; j++) {
      const v = r() + r() - 1,
        start = 0.008 + r() ** 3 * 0.078 + v * v * 0.068,
        end = 0.22 + 0.78 * r() ** 0.5;
      const fuzz = 3 + 10 * r(),
        tint = r();
      const coord = (u) => {
        const a = theta + u * 3.65,
          rad = rr(u, v) + fuzz * noise(18 * u, v * 5) + 8 * sin(5 * a + v * 4);
        return [rad * cos(a), rad * sin(a)];
      };
      const ink = tint < 0.021 ? '#bb8a44a3' : tint < 0.079 ? '#fdf4c614' : tint < 0.42 ? '#0d485225' : '#071a252f';
      path(
        b,
        curve(95, (p) => coord(lerp(start, end, p))),
        null,
        0.59 + 6.3 * r() ** 3,
        ink
      );
      const a = theta + 3.65 * (start - 0.09 * r()),
        d = rr(start, v) + 50 * (r() - 0.5);
      dot(b, d * cos(a), d * sin(a), 0.31 + 11 * r() ** 5, ink);
    }
    for (let i = 0; i < 1540; i++) {
      const v = (r() + r() - 1) * 1.34,
        u = r() ** 2,
        a = theta + u * 3.2 - 0.18;
      const d = rr(u, v) + 86 * (r() - 0.5);
      const x = d * cos(a),
        y = d * sin(a);
      dot(b, x, y, 0.34 + 7 * r() ** 7, i % 6 ? '#12252bb0' : '#efbc68ac');
    }
  }
}
texture();
enso();
export function rice(c, amount = 1) {
  c.save();
  c.globalAlpha = amount;
  c.drawImage(grain.canvas, 0, 0);
  c.restore();
}
export function sun(c, x, y, R, glow = 0) {
  if (R < 0.3) return;
  if (glow > 0) {
    const aura = stops(c.createRadialGradient(x, y, R * 0.8, x, y, R * 1.91), [
      [0, rgba('244,110,36', glow * 0.47)],
      [0.36, rgba('203,75,35', glow * 0.15)],
      [1, '#c0451000']
    ]);
    dot(c, x, y, R * 1.91, aura);
  }
  const a = (R * 550) / 536;
  c.drawImage(solar.canvas, x - a, y - a, a * 2, a * 2);
}
export function bed(c, q) {
  const { t, night: n, cx, cy, z, orbit } = q;
  const e = 1 + 0.21 * (1 - orbit);
  if (n < 1) c.drawImage(day.canvas, -(e - 1) * 1110, -(e - 1) * 400, 1920 * e, 1080 * e);
  if (n > 0 && n < 1) {
    for (let i = 0; i < waterMap.length; i++)
      nightMask.data[4 * i + 3] = 255 * ramp(n * 1.86 - 0.43 - waterMap[i], -0.08, 0.069);
    storm.putImageData(nightMask, 0, 0);
    c.drawImage(storm.canvas, 0, 0, w, h);
  }
  if (n === 1) c.drawImage(night.canvas, 0, 0, w, h);
  const alpha = (0.08 + 0.9 * ramp(t, 2, 5.8)) * (1 - 0.78 * n);
  if (alpha > 0.01 && z < 2.48) {
    c.save();
    c.translate(cx, cy);
    c.rotate(-2.2 + 0.34 * t);
    c.scale(z * 0.806, z * 0.806);
    c.globalAlpha = alpha * ramp(2.49 - z, 0, 0.61);
    c.drawImage(brush.canvas, -1080, -1080);
    c.restore();
  }
}
export function currents(c, q) {
  const { t, night: n, cx, cy, z, R, a, orbit } = q;
  c.save();
  c.translate(cx, cy);
  for (let j = 0; j < 112; j++) {
    const [u, v, w, b, d] = bank[j];
    const base = (j % 2 ? 1.62 : 1.31) * R + (u - 0.38) * 455 * z;
    const head = 2.35 * w + Math.PI * (j % 2) + t * 0.24 + 0.23 * sin(t * 0.31 + v);
    const span = 0.32 + v * 2.25;
    const ink = j % 8 === 0 ? '255,255,239' : j % 4 === 0 ? '226,161,78' : mix([37, 83, 89], [224, 191, 121], n);
    c.lineWidth = (j % 7 === 0 ? 2.05 : 0.69) * (0.6 + v);
    c.strokeStyle = rgba(ink, (0.052 + 0.36 * b * b) * (1 - 0.12 * orbit));
    c.beginPath();
    for (let i = 0; i < 68; i++) {
      const f = i / 67,
        phi = head + span * f;
      const r =
        base +
        z *
          (23 * sin(phi * 4 - 1.8 * t) +
            45 * sin(3 * phi - t * 0.61 + 1.44 * u) +
            31 * cos(phi * 6 + 0.49 * t + u * 3)) +
        55 * (f - 0.5);
      c.lineTo(r * cos(phi), r * sin(phi));
    }
    c.stroke();
  }
  // Inner orbit: the two wakes follow changing paths and break at the tips.
  for (const s of [0, Math.PI])
    for (let j = 0; j < 37; j++) {
      const [u, v, w, b, d] = bank[252 + j];
      const phi = a + s - Math.PI * 0.5;
      const inner = j % 2 ? 1 : -1;
      const O = inner * (58 + 117 * u * u),
        span = 0.2 + 3 * b * b;
      const start = 0.18 - d * 2.18;
      const fade = 0.06 + 0.57 * w ** 3;
      const ink = j % 4 === 0 ? '255,251,225' : j % 3 === 0 ? '217,159,65' : mix([22, 72, 76], [178, 209, 207], n);
      path(
        c,
        curve(65, (f) => {
          const x = start - span * f,
            l = phi + x;
          const r = R + z * (O + 20 * sin(l * 4 + 0.45 * t + u) + 9 * sin(l * 8 - t * 0.37) + f * 23 * inner);
          return [r * cos(l), r * sin(l)];
        }),
        null,
        (0.4 + 1.55 * b) * Math.min(1.3, z),
        rgba(ink, fade)
      );
    }
  c.restore();
}
function ripple(c, x, y, age, amplitude = 1, squash = 1) {
  if (age < 0 || age > 3.4) return;
  c.save();
  c.translate(x, y);
  c.scale(1, squash);
  for (let i = 0; i < 11; i++) {
    const t = age - 0.07 * i;
    if (t < 0) continue;
    const R = (1 - exp(-0.7 * t)) * 451 * amplitude;
    const a = (1 - ramp(age, 1.1, 3.4)) * (1 - i / 12) ** 0.7;
    for (let k = 0; k < 4; k++) {
      const theta = k * 1.53 + t * 0.18 + i * 0.022;
      const wave = curve(40, (p) => {
        const b = theta + p * (1.34 + 0.21 * sin(i * 2));
        const r = R + sin(b * 5 - i * 0.43 + t) * 1.8 + sin(b * 9 + t) * 0.67;
        return [r * cos(b), r * sin(b)];
      });
      path(
        c,
        wave,
        null,
        (i % 4 === 0 ? 4.1 : 1.52) * amplitude,
        rgba(k % 2 ? '234,174,88' : '19,68,76', a * 0.49)
      );
      path(
        c,
        wave.map(([x, y]) => [x * 0.992, y * 0.992 - 1]),
        null,
        (i % 3 === 0 ? 2.8 : 0.95) * amplitude,
        rgba('255,255,239', a * 0.94)
      );
    }
  }
  c.restore();
}
// A school of small articulated silhouettes. Every swimmer has a fixed position
// along one of four streams and an independent tail phase.
export function shoal(c, q) {
  const { t, cx, cy, R, z, night: n } = q;
  if (t < 4.18 || z > 3.2) return;
  const arrive = ramp(t, 4.18, 8.72);
  c.save();
  c.translate(cx, cy);
  for (let i = 0; i < Math.min(bank.length, S.shoal); i++) {
    const [u, v, w, b, d] = bank[i];
    const arm = i % 4,
      phi = t * (0.34 + 0.089 * v) + (arm * TAU) / 4 + u * 1.86 + 0.25 * sin(t * 0.7 + arm) - 0.22;
    const delay = ramp(t, 4.18 + u * 1.35, 8.46 + 0.78 * u);
    const a = phi - 0.67 * delay;
    const r =
      z *
      ((arm % 2 ? 475 : 535) +
        464 * u +
        (v + w - 1) * (0.26 + u) * 254 +
        852 * (1 - delay) +
        79 * sin(u * 3 + 2 * phi - t * 0.41));
    const x = r * cos(a),
      y = r * sin(a);
    if (x + cx < -80 || y + cy < -80 || x + cx > 2000 || y + cy > 1160) continue;
    const length = (14 + b * b * 43) * z;
    const heading = a + Math.PI / 2 - 0.24 + 0.24 * sin(u * 41 + t * 1.3) + 0.38 * (v - 0.5);
    c.save();
    c.translate(x, y);
    c.rotate(heading);
    c.scale(length, length);
    c.fillStyle = rgba(
      mix(
        i % 14 === 0 ? [190, 44, 18] : [11, 31, 42],
        i % 8 === 0 ? [255, 253, 207] : i % 9 === 0 ? [255, 108, 52] : [252, 199, 111],
        n
      ),
      (0.46 + 0.53 * w) * arrive
    );
    const f = 0.096 * sin(t * 7.7 + u * 17 + v * 7);
    c.beginPath();
    c.moveTo(0.43, 0);
    c.bezierCurveTo(0.39, -0.147, 0.13, -0.152, -0.24, -0.016 + f * 0.42);
    c.lineTo(-0.48, f - 0.082);
    c.lineTo(-0.413, f);
    c.lineTo(-0.47, f + 0.107);
    c.lineTo(-0.24, f * 0.42 + 0.015);
    c.quadraticCurveTo(-0.048, 0.058, 0.006, 0.09);
    c.lineTo(-0.04, 0.145);
    c.lineTo(0.18, 0.113);
    c.quadraticCurveTo(0.42, 0.095, 0.43, 0);
    c.fill();
    c.restore();
  }
  c.restore();
}
function maple(c, x, y, size, angle, red) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const lg = stops(c.createLinearGradient(0, -1, 0, 0.46), [
    [0, red ? '#af2815' : '#c8731d'],
    [0.6, red ? '#e84715' : '#f3a72c'],
    [1, '#ffc967']
  ]);
  const P = [];
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.698,
      l = 1 - 0.051 * j * j,
      q = (r, v) => [sin(a) * r * l + cos(a) * v, -cos(a) * r * l + sin(a) * v];
    P.push(
      q(0.16, -0.041),
      q(0.51, -0.12),
      q(0.48, -0.083),
      q(0.7, -0.103),
      q(0.66, -0.07),
      q(1, 0),
      q(0.63, 0.092),
      q(0.66, 0.056),
      q(0.47, 0.125),
      q(0.48, 0.1),
      q(0.22, 0.064)
    );
  }
  path(c, P, lg, 0.012, '#ac491c');
  for (let j = -3; j <= 3; j++)
    path(
      c,
      [
        [0, 0],
        [0.8 * sin(j * 0.698) * (1 - 0.051 * j * j), -0.8 * cos(j * 0.698) * (1 - 0.051 * j * j)]
      ],
      null,
      0.011,
      '#ffdb90'
    );
  path(
    c,
    [
      [0, -0.15],
      [0, 0.29],
      [-0.105, 0.67]
    ],
    null,
    0.03,
    '#ae4c13'
  );
  c.restore();
}
export function surface(c, q) {
  const { t, cx, cy, z, R, night: n, orbit, a, dive } = q;
  // Floating gold leaf, tiny suspended bubbles and the first drop of water.
  c.save();
  c.globalAlpha = 1 - ramp(dive, 0.31, 0.92);
  for (let i = 0; i < 1110; i++) {
    const [u, v, w, b, d] = bank[608 + i],
      phi = 0.074 * t + u * TAU,
      dist = (0.41 + v) * 935;
    const x = 960 + dist * cos(phi) + 18 * sin(b * 27 + t),
      y = 540 + dist * 0.687 * sin(phi) + 24 * cos(w * 5 - t * 0.76);
    const gl = 0.17 + 0.8 * pow(0.5 + 0.5 * sin(t * (1.8 + w) + 11 * d), 3);
    const color = i % 4 === 0 ? '255,254,221' : mix([186, 124, 40], [255, 199, 89], n);
    const size = (0.66 + 4.57 * b ** 6) * (0.95 + 0.32 * z);
    if (i % 23 === 0 && n < 1) {
      c.strokeStyle = rgba('255,255,241', gl * (1 - n));
      c.lineWidth = 1.9;
      c.beginPath();
      c.arc(x, y, size * 3, 0, TAU);
      c.stroke();
      dot(c, x - size * 1.5, y - size * 1.6, size * 0.75, c.strokeStyle);
    } else if (i % 6 === 0) {
      const ang = phi + t * 0.39;
      path(
        c,
        [
          [x + size * cos(ang), y + size * sin(ang)],
          [x - size * 1.54, y + 0.44 * size],
          [x - 0.25 * size, y - 1.1 * size],
          [x + size, y - 0.47 * size]
        ],
        rgba(color, gl)
      );
    } else dot(c, x, y, size * 0.62, rgba(color, gl));
  }
  if (t < 8.6) {
    c.globalAlpha = 1 - ramp(t, 5.8, 7.94);
    for (const [j, [x, y, s, d]] of [
      [269, 247, 62, 1],
      [425, 142, 26, 3],
      [1439, 825, 46, 2],
      [1669, 757, 94, 5],
      [562, 834, 27, 2],
      [1348, 143, 18, 2],
      [154, 631, 24, 6]
    ].entries()) {
      const al = 0.24 * t + 0.23 * orbit + (j % 2) * 0.17 * sin(t);
      const u = x - 960,
        v = y - 540;
      maple(
        c,
        960 + (u * cos(al) - v * sin(al)) * (0.57 + 0.172 * z) + 16 * t,
        540 + (v * cos(al) + u * sin(al)) * (0.57 + 0.172 * z),
        s * z * 0.366,
        d + 0.28 * t + 0.27 * sin(t + d),
        j % 3 !== 1
      );
    }
    ripple(c, 1520 - 37 * t, 196 + t * 13, t - 0.08, 1.06, 0.86);
    ripple(c, 413 + t * 11, 728 - t * 28, t - 2.75, 0.76, 0.92);
    ripple(c, 963, 540, t - 5.8, 0.96);
  }
  c.restore();
}
