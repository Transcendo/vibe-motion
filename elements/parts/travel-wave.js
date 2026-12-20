import { kit, tau, sin } from '../kit.js';
export function travelWave(options) {
  const { group: g, link, ball, box, lit, accent, silver, finish } = kit('travel-wave', options);
  for (let i = -8; i <= 8; i++) box(g, 0.062, 0.011, 0.018, silver, i * 0.12, 0, -0.04, 0);
  const n = 36;
  const segments = Array.from({ length: n }, () => link(g, 0.026, accent, [0, 0, 0], [1, 0, 0]));
  const points = Array.from({ length: 7 }, (_, i) => ball(g, i === 3 ? 0.059 : 0.036, i === 3 ? lit : silver));
  return finish((u) => {
    const p = (i) => [(1.92 * i) / n - 0.96, 0.378 * sin(tau * ((2 * i) / n - u)), 0];
    for (let i = 0; i < n; i++) segments[i](p(i), p(i + 1));
    points.forEach((b, i) => b.position.set(...p(6 * i)));
  });
}
