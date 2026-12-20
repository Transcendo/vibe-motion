import { kit, tau, cos, sin } from '../kit.js';
export function prism(options) {
  const { T, group: g, node, link, plate, tint, ball, silver, lit, finish } = kit('prism', options);
  const crystal = node(g);
  const corners = Array.from({ length: 3 }, (_, i) => [
    0.9 * cos(Math.PI / 2 + (i * tau) / 3),
    0.9 * sin(Math.PI / 2 + (i * tau) / 3) - 0.135
  ]);
  const outline = new T.Shape(corners.map(([x, y]) => new T.Vector2(x, y)));
  outline.closePath();
  plate(crystal, outline, 0.79, tint(0.32), 0, 0.009);
  for (let i = 0; i < 3; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 3];
    for (const z of [-0.4, 0.4]) {
      link(crystal, 0.018, z > 0 ? lit : silver, [...a, z], [...b, z]);
      ball(crystal, 0.035, silver, ...a, z);
    }
    link(crystal, 0.018, silver, [...a, -0.4], [...a, 0.4]);
  }
  return finish((u) => {
    crystal.rotation.y = 0.51 * sin(u * tau);
  });
}
