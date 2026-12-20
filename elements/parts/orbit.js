import { kit, tau, cos, sin } from '../kit.js';
export function orbit(options) {
  const { group: g, node, tube, ball, lit, accent, silver, finish } = kit('orbit', options);
  tube(g, 0.952, 0.014, silver);
  const pivot = node(g);
  ball(pivot, 0.089, lit, 0.952);
  for (let i = 1; i < 7; i++)
    ball(pivot, 0.046 - i * 0.005, accent, 0.952 * cos(i * 0.119), -0.952 * sin(i * 0.119));
  return finish((u) => {
    pivot.rotation.z = tau * u;
  });
}
