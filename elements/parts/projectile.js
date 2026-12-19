import { kit } from '../kit.js';
export function projectile(options) {
  const { group: g, ball, tube, silver, lit, accent, finish } = kit('projectile', options);
  // Equal time intervals under constant downward acceleration, no drag.
  const p = (t) => [1.8 * t - 0.9, 3.44 * t * (1 - t) - 0.415, 0];
  for (let j = 0; j <= 18; j++) ball(g, j % 3 ? 0.017 : 0.029, silver, ...p(j / 18));
  for (const sign of [-1, 1]) tube(g, 0.101, 0.013, accent).position.set(sign * 0.9, -0.415, 0);
  const bead = ball(g, 0.082, lit);
  return finish((u, v, input) => {
    const t = Number.isFinite(input) ? v : u;
    bead.position.set(...p(t));
    bead.scale.setScalar(Number.isFinite(input) ? 1 : Math.min(1, 0.001 + 15 * Math.min(t, 1 - t)));
  });
}
