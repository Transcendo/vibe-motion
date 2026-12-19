import { kit, clamp, pulse } from '../kit.js';
// One query and five links. Bar heights can be supplied by the caller.
export function attention(options) {
  const { T, group: g, mesh, ball, box, silver, lit, accent, body, finish } = kit('attention', options);
  const a = new T.Vector3(-0.85, -0.18, 0);
  box(g, 0.217, 0.284, 0.16, accent, a.x, -0.34);
  ball(g, 0.066, lit, ...a.toArray());
  const links = Array.from({ length: 5 }, (_, i) => {
    const x = (i - 2) * 0.329 + 0.222;
    const b = new T.Vector3(x, -0.18, 0);
    const curve = new T.QuadraticBezierCurve3(a, new T.Vector3((x + a.x) * 0.5, 0.39 + 0.23 * i, 0.07 * i), b);
    mesh(g, new T.TubeGeometry(curve, 26, 0.012, 6, false), i % 2 ? silver : accent);
    box(g, 0.249, 0.275, 0.126, body, x, -0.34);
    const weight = box(g, 0.136, 1, 0.028, lit, x, -0.34, 0.079);
    const dot = ball(g, 0.047, lit);
    return { dot, weight, curve };
  });
  return finish((u, v, levels) =>
    links.forEach(({ dot, weight, curve }, i) => {
      const w = levels ? clamp(Number.isFinite(levels[i]) ? levels[i] : 0) : pulse(u - i * 0.17);
      weight.scale.y = 0.018 + 0.184 * w;
      weight.position.y = -0.444 + weight.scale.y / 2;
      curve.getPoint(w, dot.position);
      dot.scale.setScalar(0.53 + 0.75 * w);
    })
  );
}
