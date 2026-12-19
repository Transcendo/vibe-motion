import { kit, tau } from '../kit.js';
export function scanRing(options) {
  const {
    group: g,
    node,
    box,
    band,
    tube,
    ticks,
    radial,
    finish,
    dark,
    silver,
    accent,
    lit
  } = kit('scan-ring', options);
  band(g, 0.85, 0.775, 0.074, dark);
  tube(g, 0.786, 0.011, silver, 0.04);
  ticks(g, 0.704, 72, silver, 0.02, 6);
  radial(g, 4, (s) => band(s, 0.95, 0.876, 0.075, silver, 0, 0.055, tau / 4 - 0.11));
  const head = node(g);
  band(head, 0.59, 0.531, 0.056, accent, 0.025, -1.24, 1.23);
  band(head, 0.953, 0.871, 0.078, lit, 0.09, -0.43, 0.43);
  box(head, 0.501, 0.032, 0.045, lit, 0.717, 0, 0.124);
  const inner = node(g);
  radial(inner, 3, (s) => band(s, 0.49, 0.471, 0.027, accent, 0.065, 0.21, 0.87));
  return finish((u) => {
    head.rotation.z = -tau * u;
    inner.rotation.z = tau * u;
  });
}
