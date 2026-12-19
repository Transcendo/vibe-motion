import { SKELETON as S } from './skeleton.js';
// A swimming centreline integrated at a constant arc-length spacing.
// Bones rotate instead of stretching. Fins have their own waves and rays.
import { mulberry32, clamp, lerp } from '../../../runtime/easing.js';
import {
  TAU,
  sin,
  cos,
  abs,
  sqrt,
  pow,
  exp,
  ramp,
  curve,
  path,
  dot,
  rgba,
  stops,
  noise,
  fbm,
  cubic,
  quadratic
} from './brush.js';

function anatomy(bend, phase) {
  const N = 200,
    n = 2 * N + 1,
    x = new Float64Array(n),
    y = new Float64Array(n);
  const C = new Float64Array(n),
    D = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const u = i / N;
    const k = 0.025 + 0.075 * u + (0.3 * u * u) / (1 + 0.38 * u * u);
    const a =
      -bend * (u - 0.21 * (1 - exp(-u * 5))) + k * sin(phase - u * 5.26) + 0.09 * u * sin(phase * 0.56 - u * 3);
    C[i] = cos(a);
    D[i] = sin(a);
    if (i) {
      x[i] = x[i - 1] + ((C[i - 1] + C[i]) * 0.5) / N;
      y[i] = y[i - 1] + ((D[i - 1] + D[i]) * 0.5) / N;
    }
  }
  function p(u, v = 0) {
    if (u < 0) return [u, v];
    const k = u * N,
      i = Math.min(n - 2, k | 0),
      r = k - i;
    return [
      lerp(x[i], x[i + 1], r) - v * lerp(D[i], D[i + 1], r),
      lerp(y[i], y[i + 1], r) + v * lerp(C[i], C[i + 1], r)
    ];
  }
  return p;
}
// Snout, cheeks, shoulder, trunk and the narrow caudal peduncle.
function w(u) {
  return (
    (0.086 + 0.036 * sin(3.97 * u + 0.065) - 0.037 * ramp(u, 0.41, 0.94)) *
      sqrt(Math.max(0, 1 - Math.pow(1 - clamp(u / 0.139), 2.8))) +
    0.015 * ramp(u, 0.94, 1)
  );
}
export function carp(c, t, x, y, bearing, length, bend, dark, night, opacity = 1) {
  const phase =
    t * 3.93 +
    0.46 * sin(t * 1.4) +
    (dark ? 2.78 : 0) +
    1.25 * ramp(t, 6.28, S.beats.night) +
    3.6 * ramp(t, 11.6, S.beats.land);
  const p = anatomy(bend, phase),
    rnd = mulberry32(dark ? 81972 : 7828);
  const gold = '255,211,119',
    cream = '255,245,209';
  const rim = dark ? '13,31,39' : '136,21,6';
  const color = dark ? S.ink : S.vermilion;
  c.save();
  c.translate(x, y);
  c.rotate(bearing + Math.PI);
  c.scale(length, length);
  c.globalAlpha = opacity;
  c.lineCap = c.lineJoin = 'round';
  const shell = curve(144, (u) => p(u, w(u))).concat(
    curve(22, (r) => p(1 - 0.036 * sin(r * Math.PI), w(1) * (1 - 2 * r))),
    curve(144, (r) => p(1 - r, -w(1 - r)))
  );
  function fin(mode, side) {
    // The caudal lobes share a root and stream independently from the pectoral pair.
    const tail = mode === 0,
      small = mode === 2;
    const base = tail ? 0.946 : small ? 0.565 : 0.219;
    const breath = sin(phase * 0.78 + base * 2.8 + side * 0.28);
    function f(u, r) {
      if (tail) {
        const reach = 0.29 + 0.365 * pow(r, 0.83) - 0.18 * pow(r, 9) + 0.031 * sin(r * 9 + phase - 0.8);
        const flow = sin(phase - 6.5 - 2.87 * u + side * r * 1.9);
        const a = base + u * reach;
        const v =
          (r - 0.14) * (0.041 + u * 0.146) + 0.019 * sin(Math.PI * u) * r + 0.025 * u * u * (r + 0.3) * side * flow;
        return p(a, side * v + 0.024 * u * sin(u * 4 - phase));
      }
      const l = small ? 0.55 : 1,
        A = base + 0.06 * (1 - r);
      const d = u * (0.17 + 0.213 * sin(r * 2.19) - 0.092 * r * r + 0.028 * sin(phase + 2 * r)) * l;
      const v =
        w(A) * 0.69 + l * u * (0.021 + 0.175 * r + 0.028 * breath) + 0.015 * sin(u * 3.9 + r + phase) * u * l;
      // Rays at the outer edge are straighter and anchored at the gill cover.
      return p(A + d, side * v);
    }
    const line = (r, n = 24) => curve(n, (u) => f(u, r));
    const points = line(0).concat(
      curve(43, (r) => f(1 - 0.012 * (1 + sin(57 * r)), r)),
      line(1).reverse()
    );
    const basePt = f(0, 0.5),
      tip = f(1, 0.66);
    const tone = dark ? '19,47,56' : '213,42,12',
      mid = dark ? '53,84,92' : '251,88,37';
    const finInk = stops(c.createLinearGradient(...basePt, ...tip), [
      [0, rgba(tone, 0.98)],
      [0.3, rgba(tone, 0.89)],
      [0.68, rgba(mid, 0.67)],
      [0.93, rgba(dark ? '181,190,167' : '255,167,100', 0.45)],
      [1, rgba(cream, 0.32)]
    ]);
    path(c, points, finInk, 0.00145, rgba(rim, 0.4));
    const n = tail ? 43 : small ? 14 : 28;
    for (let i = 0; i < n; i++) {
      const r = (i + 0.4 * rnd()) / n,
        off = 0.1 * rnd(),
        end = 1 - rnd() ** 6 * 0.16;
      const ink = i % 6 === 0 ? rgba(gold, 0.73) : i % 3 === 0 ? rgba(cream, 0.54) : rgba(rim, 0.22 + rnd() * 0.25);
      path(
        c,
        curve(14, (u) => f(off + (end - off) * u, r)),
        null,
        i % 5 === 0 ? 0.00194 : 0.00098,
        ink
      );
      if (i % 4 === 0)
        path(
          c,
          curve(11, (u) => f(0.38 + u * 0.62, r + 0.019 * u)),
          null,
          0.00095,
          rgba(cream, 0.72)
        );
    }
    path(c, line(1), null, 0.004, rgba(tone, 0.83));
    path(c, line(0.989), null, 0.0016, rgba(gold, 0.96));
    for (let i = 0; i < 7; i++) {
      const r = 0.8 + 0.2 * rnd();
      const q = f(0.97, r),
        b = f(1, r);
      const d = 0.3 + rnd() * 2.6;
      quadratic(c, q, b, [b[0] + (b[0] - q[0]) * d, b[1] + (b[1] - q[1]) * d], 0.00093, rgba(cream, 0.8));
    }
    return points;
  }
  // A suspended soft shadow a few centimetres below the surface.
  c.save();
  c.translate(-0.012 * cos(bearing) - 0.034 * sin(bearing), 0.012 * sin(bearing) - 0.034 * cos(bearing));
  c.globalAlpha *= 1 - night * 0.87;
  for (let j = 0; j < 18; j++) {
    const v = 0.008 + j * 0.006;
    const side = (u, s) =>
      p(
        u * 1.34,
        s * (u * 1.34 <= 1 ? w(u * 1.34) : 0.029) * (1 - ramp(u, 0.7, 1)) + s * v * Math.sqrt(sin(u * Math.PI))
      );
    path(c, curve(74, (u) => side(u, 1)).concat(curve(74, (u) => side(1 - u, -1))), 'rgba(11,40,46,.008)');
  }
  c.restore();
  for (const side of [-1, 1]) {
    fin(0, side);
    fin(2, side);
    fin(1, side);
  }
  // Base pigment clipped to the body. Decorate in local, articulated coordinates.
  c.save();
  path(c, shell, color[1], 0.0022, rgba(rim, 0.83));
  c.clip();
  for (let i = 0; i < 50; i++) {
    const a = i / 50,
      b = (i + 1.4) / 50;
    const g = stops(c.createLinearGradient(...p(a, -w(a)), ...p(a, w(a))), [
      [0, color[0]],
      [0.22, color[1]],
      [0.44, color[2]],
      [0.72, color[3]],
      [1, color[4]]
    ]);
    path(c, [p(a, -0.18), p(b, -0.18), p(b, 0.18), p(a, 0.18)], g);
  }
  // Torn-edge islands of unpainted silk with fine broken flecks of colour at the edges.
  const patches = dark
    ? [
        [0.23, 0.089, 0.156, 0.112],
        [0.43, -0.105, 0.083, 0.061],
        [0.66, -0.039, 0.078, 0.105],
        [0.894, 0.044, 0.102, 0.057]
      ]
    : [
        [0.119, -0.098, 0.132, 0.064],
        [0.3, 0.088, 0.161, 0.113],
        [0.53, -0.098, 0.153, 0.112],
        [0.736, 0.072, 0.109, 0.096],
        [0.82, -0.054, 0.039, 0.057],
        [0.99, 0.01, 0.069, 0.046]
      ];
  for (const [u, v, rx, ry] of patches) {
    const seed = rnd() * 44;
    const pigment = dark ? '#e2d1ac' : '#fff3d5';
    const edge = (a, sc = 1) => {
      const rad =
        sc * (1 + 0.18 * fbm(2 * cos(a) + seed, 2 * sin(a) + seed) + 0.045 * noise(13 * cos(a), 13 * sin(a)));
      return p(u + rx * cos(a) * rad, v + ry * sin(a) * rad);
    };
    path(
      c,
      curve(95, (z) => edge(TAU * z, 1.08)),
      dark ? '#695f4b' : '#ffb956'
    );
    path(
      c,
      curve(95, (z) => edge(TAU * z)),
      pigment
    );
    for (let i = 0; i < 55; i++)
      dot(
        c,
        ...edge(rnd() * TAU, 0.79 + rnd() * 0.46),
        rnd() ** 3 * 0.008 + 0.00055,
        rnd() < 0.42 ? rgba(gold, 0.8) : pigment
      );
  }
  // Localised wash gives the sides depth even across colour breaks.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      const f = 0.49 + j * 0.038;
      path(
        c,
        curve(65, (u) => p(u, w(u) * side * f)).concat(curve(65, (u) => p(1 - u, side * 0.181))),
        rgba(side > 0 ? '34,13,16' : '68,41,21', (0.008 + 0.004 * j) * (side < 0 ? 0.46 : 1))
      );
    }
    path(
      c,
      curve(90, (u) => p(u, side * w(u) * 0.964)),
      null,
      0.0021,
      rgba(gold, 0.68)
    );
  }
  // Staggered semicircular scales. Highlights travel over them as the back turns.
  for (let j = -6; j <= 6; j++) {
    const lat = sin(j * 0.222);
    for (let i = 0; i < 26; i++) {
      const u = 0.239 + (i + (j % 2 === 0 ? 0.5 : 0)) * 0.0292 + 0.014 * (1 - lat * lat);
      const v = lat * w(u);
      const a = p(u, v - 0.134 * w(u) * (1 - 0.45 * abs(lat)));
      const b = p(u + 0.034 * (1 - 0.42 * u), v);
      const d = p(u, v + 0.134 * w(u) * (1 - 0.45 * abs(lat)));
      const flash = pow(0.5 + 0.5 * cos(17 * u - 3 * lat - 2.7 * t + dark), 7);
      quadratic(c, a, b, d, 0.00285, rgba(rim, 0.11 + rnd() * 0.18));
      quadratic(c, a, p(u + 0.029 * (1 - 0.45 * u), v), d, 0.0014, rgba(cream, 0.13 + 0.27 * rnd() + flash * 0.31));
      if (rnd() < 0.18 + flash * 0.3) {
        const q = p(u + 0.008, v);
        dot(c, ...q, 0.0018 + rnd() * 0.004, rgba(gold, 0.34 + 0.58 * flash), 0.0026);
      }
    }
  }
  for (let i = 0; i < 410; i++) {
    const u = rnd(),
      v = (2 * rnd() - 1) * w(u);
    dot(c, ...p(u, v), 0.00065 + 0.0025 * rnd() ** 3, rgba(i % 3 ? cream : rim, rnd() * 0.53));
  }
  // The thin ruffled dorsal fin.
  const ridge = (u, h) =>
    p(
      0.304 + u * 0.487,
      0.004 * sin(10 * u + phase) + h * (0.008 + 0.026 * sin(Math.PI * u)) * (0.72 + 0.28 * sin(16 * u + phase))
    );
  path(
    c,
    curve(50, (u) => ridge(u, -0.25)).concat(curve(50, (u) => ridge(1 - u, 1))),
    rgba(rim, 0.6),
    0.0014,
    rgba(cream, 0.74)
  );
  for (let k = 0; k < 26; k++) path(c, [ridge(k / 26, 0), ridge((k + 1) / 26, 1)], null, 0.0013, rgba(gold, 0.8));
  // Gills, nostrils and snout
  for (const s of [-1, 1]) {
    cubic(
      c,
      p(0.108, s * 0.039),
      p(0.192, s * 0.046),
      p(0.256, s * 0.079),
      p(0.188, s * 0.122),
      0.0041,
      rgba(rim, 0.67)
    );
    cubic(
      c,
      p(0.109, s * 0.036),
      p(0.19, s * 0.041),
      p(0.265, s * 0.073),
      p(0.191, s * 0.122),
      0.0028,
      rgba(cream, 0.73)
    );
    quadratic(c, p(0.067, s * 0.067), p(0.14, s * 0.051), p(0.17, s * 0.086), 0.002, rgba(rim, 0.51));
    dot(c, ...p(0.047, s * 0.037), 0.006, rgba(rim, 0.74), 0.003, -s * 0.65);
    dot(c, ...p(0.044, s * 0.037), 0.002, rgba(gold, 0.9));
  }
  quadratic(c, p(0.024, -0.061), p(-0.014, 0), p(0.024, 0.061), 0.0041, rgba(rim, 0.85));
  quadratic(c, p(0.028, -0.061), p(-0.011, 0), p(0.028, 0.061), 0.0022, rgba(cream, 0.75));
  c.restore();
  for (const s of [-1, 1]) {
    const eye = p(0.103, s * 0.092);
    dot(c, ...eye, 0.023, rgba(rim, 0.9), 0.015);
    dot(c, ...eye, 0.017, '#ffc464', 0.012);
    dot(c, ...eye, 0.0134, '#101b23', 0.0108);
    dot(c, eye[0] - 0.004, eye[1] - 0.004, 0.0037, '#fffcde');
    const wave = sin(phase + 0.5 * s) * 0.013;
    for (const j of [0, 1]) {
      const barb = [
        p(0.021 + j * 0.007, s * 0.052),
        p(0.003, s * (0.104 + j * 0.015)),
        p(0.044, s * (0.106 + j * 0.02) + wave),
        p(0.074 + j * 0.058, s * (0.147 + j * 0.023) - wave)
      ];
      cubic(c, ...barb, j ? 0.0016 : 0.0027, rgba(rim, 0.86));
      cubic(c, ...barb, j ? 0.0008 : 0.0012, rgba(gold, 0.98));
    }
    path(
      c,
      curve(50, (u) => p(u, s * w(u))),
      null,
      0.0014,
      rgba(gold, 0.42 + 0.48 * night)
    );
  }
  c.restore();
}
