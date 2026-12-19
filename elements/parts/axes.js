import { kit } from '../kit.js';
export function axes(options) {
  const { group: g, node, ball, link, lit, silver, body, white, finish } = kit('axes', options);
  const origin = node(g, -0.23, -0.23, -0.23);
  ball(origin, 0.112, body);
  for (const [i, material] of [lit, white, silver].entries()) {
    const p = (r) => [0, 1, 2].map((j) => (j === i ? r : 0));
    link(origin, 0.027, material, p(-0.235), p(0.965));
    link(origin, 0.086, material, p(0.917), p(1.14), true);
    for (let j = 1; j < 5; j++) {
      const a = p(j * 0.18),
        b = p(j * 0.18);
      a[(i + 1) % 3] = -0.045;
      b[(i + 1) % 3] = 0.045;
      link(origin, 0.012, silver, a, b);
    }
  }
  const dot = ball(origin, 0.057, lit);
  return finish((u, v) => dot.position.set(0.16 + 0.64 * v, 0, 0));
}
