import { kit } from '../kit.js';
export function lockCorners(options) {
  const { group: g, node, box, radial, finish, body, lit, silver, dark } = kit('lock-corners', options);
  const parts = radial(g, 4, (s) => {
    const c = node(s);
    box(c, 0.44, 0.125, 0.143, body, -0.16, 0, 0, 0.024);
    box(c, 0.125, 0.385, 0.143, body, 0, -0.198, 0, 0.024);
    box(c, 0.32, 0.058, 0.024, lit, -0.144, 0, 0.083);
    box(c, 0.058, 0.277, 0.024, lit, 0, -0.156, 0.083);
    box(c, 0.115, 0.169, 0.164, silver, -0.39, 0, -0.005);
    box(c, 0.169, 0.115, 0.164, silver, 0, -0.39, -0.005);
    box(c, 0.078, 0.078, 0.074, dark, -0.148, -0.148, 0);
    return c;
  });
  return finish((u, v) => parts.forEach((c) => c.position.set(0.693 - 0.147 * v, 0.693 - 0.147 * v, 0)));
}
