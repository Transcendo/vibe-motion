/**
 * The pad and the switch, in millimetres. A vertex is xyz, a unit normal, and how far it travels
 * with the top of the spring.
 */
const { sin, cos, hypot, PI, max, min } = Math;
const tau = PI * 2;

export const PITCH = [28, 18.6];
export const SCREEN = [21.6, 12.15];
export const TOP = 13.44;
export const BORE = 3;
export const FLOOR = -7.2;

function mesh() {
  const v = [];
  const idx = [];
  const put = (x, y, z, nx, ny, nz, w = 0) => {
    const f = 1 / (hypot(nx, ny, nz) || 1);
    v.push(x, y, z, nx * f, ny * f, nz * f, w);
  };
  const strip = (start, n) => {
    for (let i = 0; i < n; i++) {
      const a = start + i;
      const b = start + ((i + 1) % n);
      idx.push(a, a + n, b, b, a + n, b + n);
    }
  };

  /**
   * Sweep a section around a rounded rectangle. A row is height, half width, half depth, corner
   * radius. `closed` joins the last row to the first, which makes a ring.
   */
  function shell(rows, { x = 0, z = 0, closed = false, steps = 8 } = {}) {
    const n = 4 * (steps + 1);
    const start = v.length / 7;
    const unit = (a, b) => [a / hypot(a, b), b / hypot(a, b)];
    rows.forEach((row, j) => {
      const prev = rows[(j + rows.length - 1) % rows.length];
      const next = rows[(j + 1) % rows.length];
      for (let q = 0; q < 4; q++)
        for (let i = 0; i <= steps; i++) {
          const a = ((q + i / steps) * tau) / 4;
          const [nx, nz] = [cos(a), sin(a)];
          const point = ([h, w, d, r]) => [(q === 1 || q === 2 ? r - w : w - r) + r * nx, h, (q < 2 ? d - r : r - d) + r * nz];
          const [px, y, pz] = point(row);
          const dr = ([u, , t]) => (u - px) * nx + (t - pz) * nz;
          const [r0, h0] = j === 0 && !closed ? [0, -1] : unit(y - prev[0], dr(point(prev)));
          const [r1, h1] = j === rows.length - 1 && !closed ? [0, 1] : unit(next[0] - y, -dr(point(next)));
          put(x + px, y, z + pz, (r0 + r1) * nx, h0 + h1, (r0 + r1) * nz);
        }
      if (j) strip(start + (j - 1) * n, n);
    });
    const end = v.length / 7 - n;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      if (closed) idx.push(end + i, start + i, end + k, end + k, start + i, start + k);
      else if (i > 0 && i < n - 1) idx.push(start, start + i, start + k, end, end + k, end + i);
    }
  }

  /** Rows for a rounded edge, so it catches the light: from (h0, inset r) round to (h1). */
  const round = (h, w, d, r, b, up) =>
    [0, 0.25, 0.5, 0.75, 1].map((k) => {
      const a = ((up ? k : 1 - k) * PI) / 2;
      return [up ? h - b + b * sin(a) : h + b - b * sin(a), w - b + b * cos(a), d - b + b * cos(a), max(0.02, r - b + b * cos(a))];
    });

  function block(x, y, z, w, h, d, r = 0.13, b = 0.07) {
    const [hw, hd] = [w / 2, d / 2];
    r = min(r, hw * 0.98, hd * 0.98);
    b = min(b, r * 0.85, h * 0.45);
    shell([...round(y - h / 2, hw, hd, r, b, false), ...round(y + h / 2, hw, hd, r, b, true)], { x, z, steps: 5 });
  }

  function tube(x, bottom, z, r, h, bore = 0, steps = 14) {
    const rim = min(0.09, r * 0.18, h * 0.3);
    const row = (y, q) => [bottom + y, q, q, q * 0.999];
    const rows = [row(0, r - rim), row(rim * 0.3, r - rim * 0.3), row(rim, r), row(h - rim, r), row(h - rim * 0.3, r - rim * 0.3), row(h, r - rim)];
    if (bore) rows.push(row(h, bore + rim), row(h - rim * 0.3, bore + rim * 0.3), row(h - rim, bore), row(rim, bore), row(0, bore + rim));
    shell(rows, { x, z, closed: !!bore, steps });
  }

  /** A round wire, wound up. The pitch flattens at both ends, where the spring sits. */
  function wind(turns, wire = 0.17) {
    const segments = 84 * turns;
    const sides = 18;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const a = tau * turns * u;
      const t = u - 0.107 * sin(tau * u);
      for (let j = 0; j < sides; j++) {
        const q = (tau * j) / sides;
        const r = 2.73 + wire * cos(q);
        put(r * cos(a), 0.95 + 2.11 * u + 1.59 * t + wire * sin(q), r * sin(a), cos(a) * cos(q), sin(q), sin(a) * cos(q), t);
      }
      if (i) strip((i - 1) * sides, sides);
    }
    idx.reverse();
    for (const end of [0, 1]) {
      const first = v.length / 7;
      for (let i = 0; i < sides; i++) {
        const k = 7 * (end * segments * sides + i);
        put(v[k], v[k + 1], v[k + 2], 0, 0, end ? 1 : -1, end);
      }
      for (let i = 1; i < sides - 1; i++) idx.push(first, ...(end ? [first + i, first + i + 1] : [first + i + 1, first + i]));
    }
  }

  /** A flat rounded rectangle, face up. */
  function sheet(w, d, r, y, steps = 12) {
    const start = v.length / 7;
    put(0, y, 0, 0, 1, 0);
    const n = 4 * (steps + 1);
    for (let q = 0; q < 4; q++)
      for (let i = 0; i <= steps; i++) {
        const a = ((q + i / steps) * tau) / 4;
        put((q === 1 || q === 2 ? r - w : w - r) + r * cos(a), y, (q < 2 ? d - r : r - d) + r * sin(a), 0, 1, 0);
      }
    for (let i = 0; i < n; i++) idx.push(start, start + 1 + ((i + 1) % n), start + 1 + i);
  }
  function cube() {
    for (const axis of [0, 1, 2])
      for (const side of [-1, 1]) {
        const first = v.length / 7;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const p = [0, 0, 0];
          const n = [0, 0, 0];
          p[axis] = side / 2;
          n[axis] = side;
          p[(axis + 1) % 3] = a / 2;
          p[(axis + 2) % 3] = b / 2;
          put(...p, ...n);
        }
        idx.push(first, first + 1, first + 2, first, first + 2, first + 3);
      }
  }

  /** Two vertices a row. The last number of a vertex is how far along the strip it is. */
  function paper(rows) {
    for (let i = 0; i <= rows; i++) {
      put(-0.5, 0, 0, 0, 0, 1, i / rows);
      put(0.5, 0, 0, 0, 0, 1, i / rows);
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    }
  }
  return { v, idx, shell, round, block, tube, wind, sheet, cube, paper };
}

const make = (draw) => {
  const m = mesh();
  draw(m);
  return { vertices: new Float32Array(m.v), indices: new Uint32Array(m.idx) };
};
const both = [-1, 1];

export function buildParts() {
  const [sw, sd] = [SCREEN[0] / 2, SCREEN[1] / 2];
  const rim = 0.62;
  return {
    /* a keycap as wide as a film: hollow, with a soft shoulder and a thin lip round the picture */
    cap: make((m) => {
      const [tw, td] = [sw + rim, sd + rim];
      m.shell(
        [
          [11.4, 1.8, 1.8, 0.7], [11.4, tw - 1.1, td - 1.1, 0.7], [11.1, tw - 0.75, td - 0.75, 0.8], [6.9, 12.55, 8.0, 0.9],
          [6.74, 12.6, 8.05, 0.95], [6.7, 12.8, 8.25, 1.05], [6.72, 13.12, 8.52, 1.15], [6.82, 13.26, 8.66, 1.2], [7.05, 13.3, 8.7, 1.25],
          [12.35, tw + 0.38, td + 0.38, 1.35], [12.8, tw + 0.28, td + 0.28, 1.33], [13.16, tw + 0.08, td + 0.08, 1.25], [13.4, tw - 0.16, td - 0.16, 1.1],
          [13.5, tw - 0.36, td - 0.36, 0.95], [13.5, tw - 0.5, td - 0.5, 0.85], [13.47, tw - 0.58, td - 0.58, 0.8], [TOP - 0.02, sw - 0.02, sd - 0.02, 0.72]
        ],
        { steps: 10 }
      );
      m.tube(0, 7.37, 0, 2.87, 4.1, 2.45);
    }),
    screen: make((m) => m.sheet(sw, sd, 0.72, TOP)),

    /* the body it all sits in */
    case: make((m) => {
      const [w, d] = [PITCH[0] * 1.5 + 5.4, PITCH[1] * 1.5 + 5.4];
      const [iw, id] = [PITCH[0] * 1.5 + 0.5, PITCH[1] * 1.5 + 0.5];
      m.shell(
        [...m.round(-6.4, w, d, 6, 1.2, false), ...m.round(9.4, w, d, 6, 1.5, true), [9.4, iw + 0.5, id + 0.5, 2.1], [9.25, iw + 0.12, id + 0.12, 1.85], [8.9, iw, id, 1.8], [-6.4, iw, id, 1.8]],
        { closed: true, steps: 16 }
      );
    }),
    /* one tile of the plate, with a square hole for a switch */
    plate: make((m) => {
      const [w, d] = [PITCH[0] / 2 + 0.3, PITCH[1] / 2 + 0.1];
      m.shell([[1.5, w, d, 0.02], [2.55, w, d, 0.02], [2.6, w - 0.02, d - 0.02, 0.02], [2.6, 7.5, 7.5, 0.6], [2.5, 7.36, 7.36, 0.5], [1.5, 7.36, 7.36, 0.5]], { closed: true, steps: 4 });
    }),

    /* lower housing: open in the middle, all the way down through the ground */
    base: make((m) => {
      m.shell(
        [[0.1, 7.17, 7.17, 1.1], [0.5, 7.3, 7.3, 1.13], [2.52, 7.3, 7.3, 1.1], [2.62, 7.2, 7.2, 1], [2.62, 6.64, 6.64, 0.54], [2.52, 6.54, 6.54, 0.52], [0.85, 6.54, 6.54, 0.52], [0.78, 6.48, 6.48, 0.5], [0.75, 6.4, 6.4, 0.45], [0.75, 3.8, 3.8, 3.799], [0.7, 3.7, 3.7, 3.699], [0.1, 3.7, 3.7, 3.699]],
        { closed: true, steps: 14 }
      );
      m.tube(0, FLOOR - 0.6, 0, 3.72, 8.4, BORE, 22);
      for (const i of both) {
        m.block(i * 5.79, 1.66, 0, 1.5, 1.9, 4.8, 0.28);
        for (const j of both) m.block(i * 5.68, 1.59, j * 5.68, 1.7, 1.8, 1.7, 0.4);
      }
    }),
    seat: make((m) => m.tube(0, 0.72, 0, 3.62, 0.24, BORE + 0.03, 24)),
    coil: make((m) => m.wind(8)),
    slider: make((m) => {
      m.tube(0, 3.72, 0, 1.94, 1.9, 1.62);
      m.block(0, 5.07, 0, 6.81, 0.64, 6.18, 0.44, 0.15);
      m.block(0, 5.78, 0, 5.97, 1.16, 5.63, 0.45, 0.17);
      m.block(0, 7.98, 0, 4.56, 3.9, 1.45, 0.2, 0.12);
      m.block(0, 7.96, 0, 1.43, 3.91, 4.56, 0.2, 0.12);
      for (const i of both) {
        m.block(i * 3.7, 4.55, 0, 0.91, 2.14, 4.08, 0.18);
        m.block(i * 3.56, 4.6, 0, 1.34, 2.23, 1.47, 0.18);
      }
    }),
    cover: make((m) => {
      m.shell(
        [
          [2.72, 7.53, 7.53, 0.76], [2.84, 7.75, 7.75, 0.98], [3.39, 7.75, 7.75, 0.98], [3.52, 7.62, 7.62, 0.85], [3.52, 6.97, 6.97, 0.67], [3.67, 6.72, 6.72, 0.68],
          [5.76, 5.94, 5.94, 0.63], [5.92, 5.84, 5.84, 0.58], [6, 5.66, 5.66, 0.52], [6, 4.46, 4.46, 0.37], [5.82, 4.29, 4.29, 0.31], [3.09, 4.29, 4.29, 0.31], [2.72, 4.52, 4.52, 0.39]
        ],
        { closed: true }
      );
      for (const i of both) {
        for (const j of both) {
          m.block(i * 6.67, 3.99, j * 3.74, 1.1, 1.34, 1.17, 0.22);
          m.block(i * 3.11, 4.22, j * 6.34, 1.22, 1.67, 1.16, 0.23);
          m.block(i * 5.14, 5.95, j * 5.14, 0.78, 0.27, 0.78, 0.24);
          m.block(i * 2.25, 1.99, j * 7.4, 0.73, 2.19, 0.5);
        }
        for (let j = -2; j <= 2; j++) m.block(i * 5.13, 6, j * 0.99, 0.96, 0.21, 0.37, 0.14);
        m.block(0, 6, i * 5.17, 5, 0.19, 0.48, 0.18);
      }
    }),
    trims: make((m) => {
      for (const i of both) m.block(i * 7.76, 3.14, 0, 0.13, 0.33, 4.19, 0.06);
    }),

    ground: make((m) => m.sheet(900, 900, 1, FLOOR, 2)),
    /* a thread in the wall of the well */
    ring: make((m) => m.tube(0, -0.11, 0, 3.1, 0.22, 2.86, 24)),
    /* the world at the other end, and the name: one unit across, scaled where they are used */
    print: make((m) => m.sheet(0.5, 0.5, 0.0001, 0, 1)),
    pond: make((m) => m.sheet(0.5, 0.5, 0.0001, 0, 1)),
    /* one pixel of a film, and a strip of paper that the stage bends */
    dice: make((m) => m.cube()),
    paper: make((m) => m.paper(90))
  };
}
