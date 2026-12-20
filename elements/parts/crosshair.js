import { kit, tau } from '../kit.js';
export function crosshair(options) {
  const { group: g, node, radial, band, tube, box, finish, silver, lit, dark } = kit('crosshair', options);
  const dial = node(g);
  const markers = radial(g, 4, (s) => {
    box(s, 0.37, 0.086, 0.08, dark, 0.69, 0, -0.01);
    box(s, 0.32, 0.033, 0.036, silver, 0.67, 0, 0.04);
    for (let i = 0; i < 3; i++) box(s, 0.026, 0.029, 0.044, silver, 0.396, 0.079 * i - 0.079, 0.03, 0);
    return box(s, 0.209, 0.027, 0.051, lit, 0.225, 0, 0.03);
  });
  radial(dial, 4, (s) => band(s, 0.534, 0.498, 0.055, silver, 0, 0.28, 1.0));
  tube(g, 0.118, 0.019, lit, 0.084);
  return finish((u, v) => {
    dial.rotation.z = tau * u;
    markers.forEach((c) => (c.position.x = 0.245 + 0.062 * (1 - v)));
  });
}
