import { kit, tau, sin, cos } from '../kit.js';
export function doubleHelix(options) {
  const { T, group: g, node, ball, mesh, link, body, lit, silver, accent, finish } = kit('double-helix', options);
  const pair = node(g);
  function point(u, s, p = new T.Vector3()) {
    const a = 1.57 * tau * u;
    return p.set(s * 0.352 * cos(a), 1.86 * u - 0.93, s * 0.352 * sin(a));
  }
  for (const side of [-1, 1]) {
    const curve = new T.Curve();
    curve.getPoint = (u, p) => point(u, side, p);
    mesh(pair, new T.TubeGeometry(curve, 80, 0.035, 8, false), side > 0 ? accent : silver);
  }
  for (let i = 0; i <= 12; i++) {
    const a = point(i / 12, -1).toArray(),
      b = point(i / 12, 1).toArray();
    link(pair, 0.018, i % 3 ? body : lit, a, b);
    ball(pair, 0.047, silver, ...a);
    ball(pair, 0.047, lit, ...b);
  }
  return finish((u) => {
    pair.rotation.y = tau * u;
  });
}
