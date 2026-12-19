import { kit, sin } from '../kit.js';
export function standingWave(options) {
  const { group: g, link, ball, box, lit, silver, body, finish } = kit('standing-wave', options);
  const n = 36;
  const segments = Array.from({ length: n }, () => link(g, 0.023, lit, [0, 0, 0], [1, 0, 0]));
  for (const x of [-0.93, -0.31, 0.31, 0.93]) ball(g, 0.058, silver, x);
  for (const x of [-0.995, 0.995]) box(g, 0.065, 0.35, 0.079, body, x);
  return finish((u, v) => {
    // Third normal mode. All four nodes stay fixed throughout the cycle.
    const p = (i) => [(1.86 * i) / n - 0.93, 0.424 * sin((3 * Math.PI * i) / n) * (2 * v - 1), 0];
    for (let i = 0; i < n; i++) segments[i](p(i), p(i + 1));
  });
}
