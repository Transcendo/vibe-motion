import { kit } from '../kit.js';
export function focusRays(options) {
  const { group: g, link, ball, lit, silver, accent, finish } = kit('focus-rays', options);
  const heights = [-0.57, -0.285, 0, 0.285, 0.57];
  const rays = heights.map((h) => {
    link(g, 0.011, silver, [-0.99, h, 0], [0, h, 0]);
    link(g, 0.035, accent, [-0.58, h, 0], [-0.487, h, 0], true);
    return link(g, 0.014, lit, [0, h, 0], [0.7, 0, 0]);
  });
  const spot = ball(g, 0.058, lit);
  // Thin-lens diagram with a user-controlled focal distance.
  return finish((u, v) => {
    const focus = 0.31 + 0.663 * v;
    spot.position.x = focus;
    rays.forEach((set, i) => set([0, heights[i], 0], [focus, 0, 0]));
  });
}
