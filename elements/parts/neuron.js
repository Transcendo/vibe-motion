import { kit, clamp } from '../kit.js';
export function neuron(options) {
  const { group: g, link, ball, tube, body, lit, accent, silver, finish } = kit('neuron', options);
  ball(g, 0.183, body);
  tube(g, 0.245, 0.029, accent);
  const core = ball(g, 0.115, lit, 0, 0, 0.109);
  const inputs = [-0.574, 0, 0.574].map((y) => {
    link(g, 0.018, silver, [-0.802, y, 0], [0, 0, 0]);
    ball(g, 0.079, accent, -0.802, y);
    return { y, p: ball(g, 0.046, lit) };
  });
  link(g, 0.025, silver, [0.17, 0, 0], [0.836, 0, 0]);
  ball(g, 0.098, silver, 0.836);
  const output = ball(g, 0.061, lit);
  return finish((u, v, input) => {
    const t = Number.isFinite(input) ? v : u;
    const d = 1 - clamp(t / 0.58);
    for (const { p, y } of inputs) {
      p.position.set(-0.802 * d, y * d, 0.04);
      p.scale.setScalar(Number.isFinite(input) ? 1 : Math.max(0.001, Math.min(1, t * 23)));
    }
    core.scale.setScalar(0.72 + 0.9 * Math.exp(-(((t - 0.58) / 0.105) ** 2)));
    output.position.x = 0.16 + 0.676 * clamp((t - 0.58) / 0.42);
    output.scale.setScalar(
      Math.max(0.001, Math.min(1, (t - 0.565) * 20, Number.isFinite(input) ? 1 : (1 - t) * 19))
    );
  });
}
