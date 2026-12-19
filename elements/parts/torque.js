import { kit, tau, sin, cos } from '../kit.js';
export function torque(options) {
  const { group: g, node, band, tube, link, lit, silver, body, finish } = kit('torque', options);
  const arm = node(g);
  tube(arm, 0.747, 0.051, silver, 0, 5.23);
  const p = (a) => [0.747 * cos(a), 0.747 * sin(a), 0];
  link(arm, 0.152, lit, p(5.14), p(5.59), true);
  for (let j = 0; j < 3; j++) band(arm, 0.804, 0.688, 0.118, body, 0, 0.21 * j, 0.081);
  return finish((u) => {
    arm.rotation.z = tau * u;
  });
}
