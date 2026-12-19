import { kit, tau, cos, sin } from '../kit.js';
export function gear(options) {
  const {
    T,
    group: g,
    node,
    band,
    plate,
    box,
    radial,
    tube,
    lit,
    body,
    silver,
    dark,
    finish
  } = kit('gear', options);
  const wheel = node(g),
    shape = new T.Shape();
  const n = 18;
  for (let i = 0; i < n; i++) {
    for (const [t, r] of [
      [0, 0.795],
      [0.2, 0.795],
      [0.315, 0.935],
      [0.63, 0.935],
      [0.74, 0.795]
    ]) {
      const a = ((i + t) * tau) / n;
      if (!i && !t) shape.moveTo(r, 0);
      else shape.lineTo(r * cos(a), r * sin(a));
    }
  }
  shape.closePath();
  function hole(x, y, r) {
    const h = new T.Path();
    h.absarc(x, y, r, 0, tau, true);
    shape.holes.push(h);
  }
  hole(0, 0, 0.198);
  for (let i = 0; i < 6; i++) hole(0.516 * cos((i * tau) / 6), 0.516 * sin((i * tau) / 6), 0.147);
  plate(wheel, shape, 0.181, silver, 0, 0.014);
  band(wheel, 0.338, 0.193, 0.26, body);
  tube(wheel, 0.268, 0.021, lit, 0.132);
  band(wheel, 0.771, 0.699, 0.021, dark, 0.107);
  radial(wheel, 6, (s) => box(s, 0.056, 0.03, 0.022, lit, 0.734, 0, 0.124));
  box(wheel, 0.077, 0.113, 0.039, lit, 0.455, 0.265, 0.12).rotation.z = Math.PI / 6;
  return finish((u) => {
    wheel.rotation.z = -u * tau;
  });
}
