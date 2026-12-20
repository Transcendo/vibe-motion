import { kit, tau, cos, sin } from '../kit.js';
export function nucleus(options) {
  const { group: g, node, ball, silver, accent, finish } = kit('nucleus', options);
  // Schematic close-packed cluster. Colour is a grouping cue, not an isotope label.
  const core = node(g);
  ball(core, 0.273, accent);
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    ball(core, 0.273, i % 2 ? silver : accent, 0.545 * cos(a), 0.545 * sin(a), 0);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3 + (s * tau) / 12;
      ball(core, 0.273, (i + s + 1) % 3 ? accent : silver, 0.315 * cos(a), 0.315 * sin(a), 0.446 * s);
    }
  return finish((u) => {
    core.rotation.set(0.26 * sin(u * tau), tau * u, 0);
  });
}
