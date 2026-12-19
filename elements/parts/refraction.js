import { kit, cos, sin } from '../kit.js';
// Angles are measured from the surface normal. Indices are fixed at 1 and 1.5.
export function directions(v) {
  const incident = (v * 70 * Math.PI) / 180;
  const refracted = Math.asin(sin(incident) / 1.5);
  return [
    [-sin(incident), cos(incident), 0],
    [sin(refracted), -cos(refracted), 0]
  ];
}
export function refraction(options) {
  const { group: g, box, link, tint, lit, white, silver, accent, finish } = kit('refraction', options);
  box(g, 1.77, 0.85, 0.053, tint(0.16), 0, -0.44, -0.078);
  box(g, 1.86, 0.026, 0.11, silver, 0, 0, -0.051);
  for (let i = -5; i <= 5; i++) box(g, 0.014, 0.088, 0.012, silver, 0, i * 0.177, -0.023, 0);
  const rays = [white, lit].map((c) => link(g, 0.019, c, [0, 0, 0], [1, 0, 0]));
  const arrows = [white, accent].map((c) => link(g, 0.06, c, [0, 0, 0], [1, 0, 0], true));
  const point = (xyz, d) => xyz.map((x) => x * d);
  return finish((u, v) => {
    const [a, b] = directions(v);
    rays[0]([0, 0, 0], point(a, 0.94));
    rays[1]([0, 0, 0], point(b, 0.848));
    arrows[0](point(a, 0.61), point(a, 0.456));
    arrows[1](point(b, 0.433), point(b, 0.583));
  });
}
