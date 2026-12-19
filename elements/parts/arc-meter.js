import { kit, tau, sin, cos } from '../kit.js';
export function arcMeter(options) {
  const {
    group: g,
    node,
    band,
    box,
    disc,
    tube,
    finish,
    lit,
    accent,
    silver,
    dark,
    body
  } = kit('arc-meter', options);
  const a = -Math.PI * 0.25,
    span = tau * 0.75;
  band(g, 0.954, 0.68, 0.108, dark, 0, a, span);
  band(g, 0.95, 0.92, 0.035, silver, 0.064, a, span);
  const cells = Array.from({ length: 27 }, (_, i) => {
    const theta = a + span * (1 - (i + 0.5) / 27);
    const base = box(g, 0.172, 0.1, 0.014, body, 0.801 * cos(theta), 0.801 * sin(theta), 0.063, 0.004);
    base.rotation.z = theta;
    const bar = box(g, 0.166, 0.089, 0.064, accent, 0.801 * cos(theta), 0.801 * sin(theta), 0.073);
    bar.rotation.z = theta;
    const tick = box(
      g,
      i % 3 === 0 ? 0.093 : 0.034,
      0.012,
      0.024,
      silver,
      0.619 * cos(theta),
      0.619 * sin(theta),
      0.015,
      0
    );
    tick.rotation.z = theta;
    return bar;
  });
  const needle = node(g, 0, 0, 0.15);
  box(needle, 0.64, 0.041, 0.051, lit, 0.29, 0, 0);
  disc(g, 0.18, 0.181, body, 0, 0, 0.107);
  tube(g, 0.137, 0.014, silver, 0.204);
  disc(g, 0.067, 0.035, lit, 0, 0, 0.22);
  return finish((u, v) => {
    needle.rotation.z = a + (1 - v) * span;
    cells.forEach((c, i) => {
      c.scale.z = i < v * 27 ? 1.5 : 0.23;
      c.position.z = i < v * 27 ? 0.106 : 0.038;
    });
  });
}
