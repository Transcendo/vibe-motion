// Each vertex stores xyz, a unit normal, and how far it travels with the
// top of the spring. Share these meshes between WebGL and the animated GLB writer.
const tau = Math.PI * 2;
const { sin, cos, hypot } = Math;

function mesh(group, material) {
  const vertices = [],
    indices = [];
  function vertex(x, y, z, nx, ny, nz, weight = 0) {
    const f = 1 / hypot(nx, ny, nz);
    vertices.push(x, y, z, nx * f, ny * f, nz * f, weight);
  }
  function strip(start, n) {
    for (let i = 0; i < n; i++) {
      const a = start + i,
        b = start + ((i + 1) % n);
      indices.push(a, a + n, b, b, a + n, b + n);
    }
  }

  // Sweep a section around a rounded rectangle. Each row contains height,
  // half-width, half-depth and corner radius. A return path makes an open bore.
  function shell(rows, x = 0, z = 0, closed = false, steps = 7, yaw = 0) {
    const n = 4 * (steps + 1),
      start = vertices.length / 7;
    const c = cos(yaw),
      s = sin(yaw);
    const unit = (a, b) => [a / hypot(a, b), b / hypot(a, b)];
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const prev = rows[(j + rows.length - 1) % rows.length],
        next = rows[(j + 1) % rows.length];
      for (let q = 0; q < 4; q++)
        for (let i = 0; i <= steps; i++) {
          const a = ((q + i / steps) * tau) / 4,
            nx = cos(a),
            nz = sin(a);
          const point = ([h, w, d, r]) => [
            (q === 1 || q === 2 ? r - w : w - r) + r * nx,
            h,
            (q < 2 ? d - r : r - d) + r * nz
          ];
          const [px, y, pz] = point(row);
          const dr = ([u, , v]) => (u - px) * nx + (v - pz) * nz;
          const [r0, h0] = j === 0 && !closed ? [0, -1] : unit(y - prev[0], dr(point(prev)));
          const [r1, h1] = j === rows.length - 1 && !closed ? [0, 1] : unit(next[0] - y, -dr(point(next)));
          vertex(
            x + c * px - s * pz,
            y,
            z + s * px + c * pz,
            (r0 + r1) * (c * nx - s * nz),
            h0 + h1,
            (r0 + r1) * (s * nx + c * nz)
          );
        }
      if (j) strip(start + (j - 1) * n, n);
    }
    const end = vertices.length / 7 - n;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      if (closed) indices.push(end + i, start + i, end + k, end + k, start + i, start + k);
      else if (i > 0 && i < n - 1) indices.push(start, start + i, start + k, end, end + k, end + i);
    }
  }
  function block(x, y, z, w, h, d, r = 0.13, b = 0.07, yaw = 0) {
    r = Math.min(r, w * 0.49, d * 0.49);
    b = Math.min(b, r * 0.85, h * 0.45);
    const row = (v, u) => [y + v, w / 2 - u, d / 2 - u, r - u];
    shell(
      [
        row(-h / 2, b),
        row(-h / 2 + 0.29 * b, 0.29 * b),
        row(-h / 2 + b, 0),
        row(h / 2 - b, 0),
        row(h / 2 - 0.29 * b, 0.29 * b),
        row(h / 2, b)
      ],
      x,
      z,
      false,
      4,
      yaw
    );
  }
  function tube(x, bottom, z, r, h, bore = 0) {
    const rim = Math.min(0.08, r * 0.18, h * 0.3);
    const row = (y, r) => [bottom + y, r, r, r * 0.999];
    const rows = [row(0, r - rim), row(rim, r), row(h - rim, r), row(h, r - rim)];
    if (bore) rows.push(row(h, bore + 0.04), row(h - 0.04, bore), row(0.04, bore), row(0, bore + 0.04));
    shell(rows, x, z, !!bore, 10);
  }
  // A circular wire in the radial/vertical plane. Smooth the pitch into
  // nearly flat end turns, which seat against the base and slider.
  function wind(turns) {
    const segments = 48 * turns,
      sides = 12;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments,
        a = tau * turns * u;
      const t = u - 0.107 * sin(tau * u);
      const wire = Math.min(0.146, 1.02 / turns);
      for (let j = 0; j < sides; j++) {
        const v = (tau * j) / sides,
          r = 2.73 + wire * cos(v);
        vertex(
          r * cos(a),
          0.95 + 2.11 * u + 1.59 * t + wire * sin(v),
          r * sin(a),
          cos(a) * cos(v),
          sin(v),
          sin(a) * cos(v),
          t
        );
      }
      if (i) strip((i - 1) * sides, sides);
    }
    indices.reverse();
    // Flat end faces need their own normals, perpendicular to each cut.
    for (const end of [0, 1]) {
      const first = vertices.length / 7;
      for (let i = 0; i < sides; i++) {
        const k = 7 * (end * segments * sides + i);
        vertex(vertices[k], vertices[k + 1], vertices[k + 2], 0, 0, end ? 1 : -1, end);
      }
      for (let i = 1; i < sides - 1; i++) {
        if (end) indices.push(first, first + i, first + i + 1);
        else indices.push(first, first + i + 1, first + i);
      }
    }
  }
  return { group, material, vertices, indices, block, tube, shell, wind };
}

export function buildModel({ spokes, turns }) {
  const parts = [];
  const add = (name, colour) => {
    const part = mesh(name, colour);
    parts.push(part);
    return part;
  };
  const sides = [-1, 1];

  // Lower housing, pan, locating post, side rails and alignment pins.
  const base = add('base', 'base'),
    well = add('base', 'inset'),
    pins = add('base', 'brass');
  base.block(0, 0.36, 0, 14.4, 0.84, 14.4, 1.06, 0.23);
  base.tube(0, -2.62, 0, 1.91, 2.85, 1.1);
  well.tube(0, 0.77, 0, 3.17, 0.086);
  base.tube(0, 0.79, 0, 1.57, 1.8, 0.98);
  base.shell(
    [
      [0.55, 7.17, 7.17, 1.1],
      [0.8, 7.3, 7.3, 1.13],
      [2.52, 7.3, 7.3, 1.1],
      [2.66, 7.16, 7.16, 1],
      [2.66, 6.68, 6.68, 0.54],
      [2.52, 6.54, 6.54, 0.52],
      [0.55, 6.54, 6.54, 0.52]
    ],
    0,
    0,
    true
  );
  for (const i of sides) {
    base.tube(i * 5, -2, 0, 0.83, 2.4);
    base.block(i * 5.79, 1.86, 0, 1.8, 2.15, 4.8, 0.28);
    well.block(i * 5.1, 2.94, 0, 0.4, 0.06, 3.7, 0.08);
    base.block(0, 1.43, 7.29 * i, 4.2, 0.6, 0.54, 0.16);
    for (const j of sides) {
      base.block(i * 5.68, 1.79, j * 5.68, 2.31, 2.2, 2.31, 0.4);
      well.tube(i * 5.67, 2.87, j * 5.67, 0.52, 0.06);
      base.block(i * 7.32, 1.47, j * 4, 0.4, 1.68, 1.4);
    }
    pins.block(i * 3.45, -1.17, i * 4.15, 1.23, 4.85, 0.42, 0.11);
    pins.block(i * 3.45, -3.67, i * 4.15, 0.88, 0.4, 0.38, 0.1);
    pins.block(i * 2.9, 1.89, i * 4.17, 3.52, 2.3, 0.26, 0.1);
    pins.block(i * 1.23, 2.63, i * 3.91, 0.35, 0.68, 0.78, 0.12);
    pins.tube(i * 1.25, 2.79, i * 3.91, 0.32, 0.25);
  }
  add('coil', 'brass').wind(Math.max(3, Math.min(9, Math.round(turns))));

  // Cruciform mount, guide rails and the two spring seats.
  const slider = add('slider', 'stem');
  slider.tube(0, 3.72, 0, 1.94, 1.9, 1.62);
  slider.block(0, 5.07, 0, 6.81, 0.64, 6.18, 0.44, 0.15);
  slider.block(0, 5.78, 0, 5.97, 1.16, 5.63, 0.45, 0.17);
  slider.block(0, 7.98, 0, 4.56, 3.9, 1.45, 0.2, 0.12);
  slider.block(0, 7.96, 0, 1.43, 3.91, 4.56, 0.2, 0.12);
  for (const i of sides) {
    slider.block(i * 3.7, 4.55, 0, 0.91, 2.14, 4.08, 0.18);
    slider.block(i * 3.56, 4.6, 0, 1.34, 2.23, 1.47, 0.18);
  }

  // The square bore goes right through the sloping upper case.
  const cover = add('cover', 'shell'),
    trims = add('cover', 'steel');
  cover.shell(
    [
      [2.72, 7.53, 7.53, 0.76],
      [2.84, 7.75, 7.75, 0.98],
      [3.39, 7.75, 7.75, 0.98],
      [3.52, 7.62, 7.62, 0.85],
      [3.52, 6.97, 6.97, 0.67],
      [3.67, 6.72, 6.72, 0.68],
      [5.76, 5.94, 5.94, 0.63],
      [6, 5.66, 5.66, 0.52],
      [6, 4.46, 4.46, 0.37],
      [5.82, 4.29, 4.29, 0.31],
      [3.09, 4.29, 4.29, 0.31],
      [2.72, 4.52, 4.52, 0.39]
    ],
    0,
    0,
    true
  );
  for (const i of sides) {
    for (const j of sides) {
      cover.block(i * 6.67, 3.99, j * 3.74, 1.1, 1.34, 1.17, 0.22);
      cover.block(i * 3.11, 4.22, j * 6.34, 1.22, 1.67, 1.16, 0.23);
      cover.block(i * 5.14, 5.95, j * 5.14, 0.78, 0.27, 0.78, 0.24);
      cover.block(i * 2.25, 1.99, j * 7.56, 0.73, 2.19, 0.56);
    }
    cover.block(0, 1.12, i * 7.56, 5.13, 0.64, 0.62);
    trims.block(i * 7.76, 3.14, 0, 0.13, 0.33, 4.19, 0.06);
    for (let j = -2; j <= 2; j++) cover.block(i * 5.13, 6, j * 0.99, 0.96, 0.21, 0.37, 0.14);
    cover.block(0, 6, i * 5.17, 5, 0.19, 0.48, 0.18);
  }

  // Hollow, tapered keycap. The last rings form the shallow dish on top.
  const cap = add('cap', 'key');
  cap.shell(
    [
      [10.94, 1.8, 1.8, 0.71],
      [10.94, 5.52, 5.52, 1.17],
      [10.74, 5.87, 5.87, 1.22],
      [6.88, 8.08, 8.08, 0.81],
      [6.7, 8.24, 8.24, 0.87],
      [6.7, 8.76, 8.76, 1.09],
      [6.77, 8.96, 8.96, 1.13],
      [6.95, 9, 9, 1.16],
      [7.31, 8.97, 8.97, 1.2],
      [12.68, 7.22, 7.22, 1.87],
      [13.01, 7.05, 7.05, 2],
      [13.22, 6.8, 6.8, 2.1],
      [13.31, 6.54, 6.54, 2.2],
      [13.3, 6.22, 6.22, 2.26],
      [13.17, 5.24, 5.24, 2.5],
      [13.03, 4.25, 4.25, 2.8],
      [12.96, 3.6, 3.6, 3.52]
    ],
    0,
    0,
    false,
    9
  );
  cap.tube(0, 7.37, 0, 2.87, 3.75, 2.45);
  const mark = add('cap', 'mark');
  const count = Math.max(3, Math.min(16, Math.round(spokes)));
  mark.tube(0, 12.93, 0, 1.19, 0.069);
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count;
    mark.block(1.99 * cos(a), 12.96, 1.99 * sin(a), 2.93, 0.079, 1.03, 0.13, 0.019, a);
  }
  return parts.map(({ group, material, vertices, indices }) => ({ group, material, vertices, indices }));
}
