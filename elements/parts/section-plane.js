import { kit } from '../kit.js';
export function sectionPlane(options) {
  const { group: g, node, box, radial, tint, silver, accent, lit, finish } = kit('section-plane', options);
  const sheet = node(g);
  box(sheet, 1.43, 1.43, 0.014, tint(0.16));
  radial(sheet, 4, (s) => {
    box(s, 1.45, 0.024, 0.032, lit, 0, 0.72);
    box(s, 0.195, 0.067, 0.06, silver, -0.64, 0.72);
    box(s, 0.065, 0.189, 0.064, silver, -0.72, 0.64);
  });
  for (let i = -3; i <= 3; i++) box(sheet, 0.011, 1.4, 0.01, accent, i * 0.18, 0, 0.021, 0);
  const bar = box(sheet, 1.44, 0.039, 0.04, lit);
  return finish((u, v) => {
    sheet.position.z = (v - 0.5) * 0.77;
    bar.position.set(0, 1.37 * v - 0.685, 0.044);
  });
}
