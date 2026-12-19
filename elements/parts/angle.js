import { kit, cos, sin } from '../kit.js';
// The angle is measured from +X at the local origin.
export function angle(options) {
  const { group: g, node, box, tube, ball, disc, silver, lit, accent, body, finish } = kit('angle', options);
  tube(g, 0.828, 0.022, body, 0, Math.PI);
  for (let i = 0; i <= 18; i++) {
    const t = (i * Math.PI) / 18;
    box(g, i % 3 ? 0.06 : 0.124, 0.024, 0.036, i % 3 ? silver : lit, 0.81 * cos(t), 0.81 * sin(t)).rotation.z = t;
  }
  box(g, 0.99, 0.046, 0.052, silver, 0.495, 0, 0.012);
  disc(g, 0.104, 0.141, body);
  disc(g, 0.055, 0.064, lit, 0, 0, 0.073);
  const arm = node(g, 0, 0, 0.058);
  box(arm, 0.94, 0.046, 0.055, accent, 0.49);
  ball(arm, 0.068, lit, 0.828);
  return finish((u, v) => {
    arm.rotation.z = Math.PI * v;
  });
}
