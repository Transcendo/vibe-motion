import { kit } from '../kit.js';
export function bond(options) {
  const { group: g, node, ball, link, tube, accent, silver, lit, body, finish } = kit('bond', options);
  const left = node(g),
    right = node(g);
  ball(left, 0.27, accent);
  ball(right, 0.194, silver);
  const stick = link(g, 0.059, body, [-0.5, 0, 0], [0.5, 0, 0]);
  tube(g, 0.063, 0.024, lit).rotation.y = Math.PI / 2;
  return finish((u, v) => {
    const distance = 0.71 + 0.69 * v;
    left.position.x = -distance / 2;
    right.position.x = distance / 2;
    stick([left.position.x, 0, 0], [right.position.x, 0, 0]);
  });
}
