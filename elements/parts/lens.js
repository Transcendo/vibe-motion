import { kit, tau, sin, cos } from '../kit.js';
export function lens(options) {
  const { T, group: g, node, tube, band, mesh, tint, body, silver, lit, finish } = kit('lens', options);
  // Optical axis along X, matching focus-rays. The two surfaces meet at the rim.
  const profile = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i * Math.PI) / 40;
    profile.push(new T.Vector2(0.77 * sin(a), -0.214 * cos(a)));
  }
  mesh(g, new T.LatheGeometry(profile, 64).rotateZ(-Math.PI / 2), tint(0.27));
  const rim = node(g);
  rim.rotation.y = Math.PI / 2;
  band(rim, 0.839, 0.757, 0.109, body);
  for (const z of [-0.056, 0.056]) tube(rim, 0.806, 0.021, silver, z);
  const marks = node(rim);
  for (let i = 0; i < 3; i++) band(marks, 0.853, 0.837, 0.077, lit, 0, (i * tau) / 3, 0.61);
  // Edge lines make the lens legible from a side view.
  const meridian = new T.Curve();
  meridian.getPoint = (t, p = new T.Vector3()) => p.set(0.214 * cos(t * tau), 0.77 * sin(t * tau), 0);
  mesh(g, new T.TubeGeometry(meridian, 72, 0.014, 8, true), lit);
  return finish((u) => {
    marks.rotation.z = u * tau;
  });
}
