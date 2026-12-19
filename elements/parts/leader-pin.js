import { kit } from '../kit.js';
// Open end for a label drawn by the host. No glyphs or scale assumptions.
export function leaderPin(options) {
  const {
    group: g,
    node,
    disc,
    tube,
    link,
    ball,
    box,
    silver,
    accent,
    lit,
    dark,
    finish
  } = kit('leader-pin', options);
  const anchor = node(g, -0.65, -0.43);
  disc(anchor, 0.139, 0.085, dark);
  tube(anchor, 0.132, 0.021, silver, 0.047);
  disc(anchor, 0.067, 0.05, lit, 0, 0, 0.068);
  const echo = tube(anchor, 0.195, 0.009, accent, 0.028);
  link(g, 0.021, silver, [-0.554, -0.33, 0], [0.06, 0.33, 0]);
  ball(g, 0.044, lit, 0.06, 0.33, 0);
  box(g, 0.92, 0.042, 0.044, accent, 0.52, 0.33, 0);
  box(g, 0.143, 0.092, 0.068, lit, 0.885, 0.33, 0);
  const bead = ball(g, 0.04, lit);
  return finish((u, v) => {
    echo.scale.setScalar(0.89 + 0.33 * v);
    bead.position.set(-0.554 + 0.614 * v, -0.33 + 0.66 * v, 0.02);
  });
}
