import { mulberry32 } from '../../../runtime/easing.js';

/**
 * A diffusion model with nothing learned and nothing faked.
 *
 * The data is the set of coloured squares of a picture; a sample is one square's position, and its
 * colour is the condition. For that data the perfect denoiser has a closed form: the posterior mean
 *
 *     D(x, s) = sum_i x_i N(x; x_i, s^2) / sum_i N(x; x_i, s^2)
 *
 * which is one Gaussian blur of the picture divided by another. A trained network approximates this
 * function; here it is computed. Sampling is plain DDIM along the probability-flow ODE.
 *
 * Positions are kept variance-preserving (as they are drawn): y = a (x0 + s e), a = 1/sqrt(1 + s^2/S^2).
 */
export function diffuse({ labels, cols, rows, classes, steps, seed, spread = 62 }) {
  const home = [];
  for (let k = 0; k < classes; k++) for (let i = 0; i < labels.length; i++) if (labels[i] === k) home.push(i);
  const n = home.length;
  const cls = Uint8Array.from(home, (i) => labels[i]);
  const mx = cols / 2;
  const my = rows / 2;

  // Noise levels, evenly spaced in log s: from almost pure noise to about half a square.
  const hi = spread * 8;
  const lo = 0.5;
  const sigmas = Array.from({ length: steps + 1 }, (_, k) => hi * Math.pow(lo / hi, k / steps));
  const shrink = (s) => 1 / Math.sqrt(1 + (s * s) / (spread * spread));

  // One Gaussian draw per square.
  const rand = mulberry32(seed);
  const noise = new Float32Array(2 * n);
  for (let i = 0; i < 2 * n; i += 2) {
    const r = Math.sqrt(-2 * Math.log(1 - rand()));
    const a = 2 * Math.PI * rand();
    noise[i] = r * Math.cos(a);
    noise[i + 1] = r * Math.sin(a);
  }
  const start = new Float32Array(2 * n);
  home.forEach((c, i) => {
    start[2 * i] = (c % cols) + 0.5 - mx;
    start[2 * i + 1] = Math.floor(c / cols) + 0.5 - my;
  });

  // Walk back. x is the variance-exploding position; path keeps what is drawn at every step.
  const x = Float32Array.from(start, (v, i) => v + hi * noise[i]);
  const path = [scaled(x, shrink(hi))];
  for (let k = 0; k < steps; k++) {
    const s = sigmas[k];
    const keep = sigmas[k + 1] / s;
    for (let c = 0; c < classes; c++) {
      const D = denoiser(c, s);
      for (let i = 0; i < n; i++) {
        if (cls[i] !== c) continue;
        D(x[2 * i], x[2 * i + 1]);
        x[2 * i] = out[0] + keep * (x[2 * i] - out[0]);
        x[2 * i + 1] = out[1] + keep * (x[2 * i + 1] - out[1]);
      }
    }
    path.push(scaled(x, shrink(sigmas[k + 1])));
  }

  // The last half square: drop each sample into the nearest free square of its colour.
  const end = settle(x);
  let moved = 0;
  for (let i = 0; i < n; i++) if (end[2 * i] !== start[2 * i] || end[2 * i + 1] !== start[2 * i + 1]) moved++;

  return { n, cls, start, noise, path, end, sigmas, shrink, spread, moved };

  function scaled(v, a) {
    const w = new Float32Array(v.length);
    for (let i = 0; i < v.length; i++) w[i] = v[i] * a;
    return w;
  }

  /** D(., s) for one colour: three blurred grids, coarse where the noise is coarse. */
  function denoiser(c, s) {
    const h = Math.max(1, s / 2);
    // Spreading a point over four nodes and reading between four nodes blur a little already.
    const own = Math.sqrt(Math.max(0.02, (s * s) / (h * h) - 1 / 3));
    const reach = Math.ceil(4.5 * own);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    let sx = 0, sy = 0, count = 0;
    for (let i = 0; i < n; i++) {
      if (cls[i] !== c) continue;
      const u = start[2 * i], v = start[2 * i + 1];
      x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
      sx += u; sy += v; count++;
    }
    const ox = x0 / h - reach - 1;
    const oy = y0 / h - reach - 1;
    const gw = Math.ceil((x1 - x0) / h) + 2 * reach + 4;
    const gh = Math.ceil((y1 - y0) / h) + 2 * reach + 4;
    const p = new Float64Array(gw * gh), px = new Float64Array(gw * gh), py = new Float64Array(gw * gh);
    for (let i = 0; i < n; i++) {
      if (cls[i] !== c) continue;
      const u = start[2 * i], v = start[2 * i + 1];
      const gx = u / h - ox, gy = v / h - oy;
      const ix = Math.floor(gx), iy = Math.floor(gy);
      const fx = gx - ix, fy = gy - iy;
      for (const [q, w] of [[iy * gw + ix, (1 - fx) * (1 - fy)], [iy * gw + ix + 1, fx * (1 - fy)], [(iy + 1) * gw + ix, (1 - fx) * fy], [(iy + 1) * gw + ix + 1, fx * fy]]) {
        p[q] += w; px[q] += w * u; py[q] += w * v;
      }
    }
    const kernel = Float64Array.from({ length: reach + 1 }, (_, j) => Math.exp(-0.5 * Math.pow(j / own, 2)));
    for (const g of [p, px, py]) blur(g, gw, gh, kernel);
    return (u, v) => {
      const gx = Math.min(gw - 1.001, Math.max(0, u / h - ox)), gy = Math.min(gh - 1.001, Math.max(0, v / h - oy));
      const ix = Math.floor(gx), iy = Math.floor(gy);
      const fx = gx - ix, fy = gy - iy;
      const q = iy * gw + ix;
      const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), d = (1 - fx) * fy, e = fx * fy;
      const w = a * p[q] + b * p[q + 1] + d * p[q + gw] + e * p[q + gw + 1];
      if (w > 1e-12) {
        out[0] = (a * px[q] + b * px[q + 1] + d * px[q + gw] + e * px[q + gw + 1]) / w;
        out[1] = (a * py[q] + b * py[q + 1] + d * py[q + gw] + e * py[q + gw + 1]) / w;
      } else {
        out[0] = sx / count;
        out[1] = sy / count;
      }
    };
  }

  function blur(g, gw, gh, kernel) {
    const r = kernel.length - 1;
    const row = new Float64Array(Math.max(gw, gh));
    const pass = (count, len, at, stride) => {
      for (let j = 0; j < count; j++) {
        const base = j * at;
        row.fill(0);
        for (let i = 0; i < len; i++) {
          const v = g[base + i * stride];
          if (v === 0) continue;
          const a = Math.max(0, i - r), b = Math.min(len - 1, i + r);
          for (let k = a; k <= b; k++) row[k] += v * kernel[k < i ? i - k : k - i];
        }
        for (let i = 0; i < len; i++) g[base + i * stride] = row[i];
      }
    };
    pass(gh, gw, gw, 1);
    pass(gw, gh, 1, gw);
  }

  /** One square each: everyone looks one ring further out until all have found a free one. */
  function settle(v) {
    const free = Int16Array.from(labels, (l) => l);
    const end = new Float32Array(2 * n);
    let left = Array.from({ length: n }, (_, i) => i);
    for (let r = 0; left.length; r++) {
      left = left.filter((i) => {
        const cx = Math.floor(v[2 * i] + mx), cy = Math.floor(v[2 * i + 1] + my);
        let best = -1, near = Infinity;
        const look = (x, y) => {
          if (x < 0 || y < 0 || x >= cols || y >= rows || free[y * cols + x] !== cls[i]) return;
          const d = Math.hypot(x + 0.5 - mx - v[2 * i], y + 0.5 - my - v[2 * i + 1]);
          if (d < near) { near = d; best = y * cols + x; }
        };
        for (let q = -r; q <= r; q++) {
          look(cx + q, cy - r);
          if (r) look(cx + q, cy + r);
          if (q > -r && q < r) { look(cx - r, cy + q); look(cx + r, cy + q); }
        }
        if (best < 0) return true;
        free[best] = -1;
        end[2 * i] = (best % cols) + 0.5 - mx;
        end[2 * i + 1] = Math.floor(best / cols) + 0.5 - my;
        return false;
      });
    }
    return end;
  }
}

const out = [0, 0];
