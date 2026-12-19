import { kit, clamp } from '../kit.js';
export function dataLink(options) {
  const { group: g, node, disc, tube, ball, box, dark, lit, silver, body, finish } = kit('data-link', options);
  for (const y of [-0.053, 0.053]) box(g, 1.48, 0.027, 0.044, body, 0, y, -0.022);
  for (const side of [-1, 1]) {
    const n = node(g, 0.71 * side);
    disc(n, 0.226, 0.14, dark);
    tube(n, 0.204, 0.035, silver, 0.054);
    tube(n, 0.137, 0.017, lit, 0.076);
    disc(n, 0.088, 0.069, body, 0, 0, 0.091);
    ball(n, 0.045, lit, 0, 0, 0.124);
  }
  const packet = node(g, 0, 0, 0.106);
  box(packet, 0.18, 0.18, 0.18, lit, 0, 0, 0, 0.033);
  const tail = [0, 1, 2].map((i) => ball(g, 0.042 - i * 0.007, silver));
  return finish((u, v, input) => {
    const progress = Number.isFinite(input) ? v : (2 * u) % 1;
    packet.position.x = 1.38 * (progress - 0.5);
    packet.rotation.x = progress * Math.PI;
    packet.scale.setScalar(
      Number.isFinite(input) ? 1 : Math.max(0.001, clamp(7 * Math.min(progress, 1 - progress)))
    );
    tail.forEach((b, i) => {
      const p = progress - 0.098 * (i + 1);
      b.position.set(1.38 * (p - 0.5), 0, 0.108);
      b.scale.setScalar(Math.max(0.001, Math.min(clamp(10 * p), clamp((1 - progress) * 6))));
    });
  });
}
