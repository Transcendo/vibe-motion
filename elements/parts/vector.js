import { kit } from '../kit.js';
// Tail stays at the origin. Rotate the parent to set the force direction.
export function vector(options) {
  const { group: g, ball, link, disc, tube, dark, lit, silver, accent, finish } = kit('vector', options);
  disc(g, 0.102, 0.054, dark);
  tube(g, 0.106, 0.013, silver, 0.017);
  ball(g, 0.048, lit, 0, 0, 0.044);
  const shaft = link(g, 0.031, accent, [0, 0, 0], [1, 0, 0]);
  const head = link(g, 0.102, lit, [0, 0, 0], [1, 0, 0], true);
  return finish((u, v) => {
    const r = 1.1 * v;
    shaft([0, 0, 0], [Math.max(0.00001, r - 0.16), 0, 0]);
    const tip = head([Math.max(0, r - 0.209), 0, 0], [r, 0, 0]);
    tip.scale.x = tip.scale.z = Math.max(0.001, Math.min(1, r / 0.209));
  });
}
