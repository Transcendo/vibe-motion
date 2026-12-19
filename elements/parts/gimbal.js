import { kit, tau } from '../kit.js';
export function gimbal(options) {
  const {
    T,
    group: g,
    node,
    band,
    disc,
    mesh,
    tube,
    radial,
    finish,
    body,
    silver,
    lit,
    dark
  } = kit('gimbal', options);
  const axes = [];
  let parent = g;
  for (let i = 0; i < 3; i++) {
    const o = node(parent),
      r = 0.926 - i * 0.199;
    band(o, r, r - 0.095, 0.1, i === 1 ? body : silver);
    tube(o, r - 0.098, 0.013, lit, 0.024);
    radial(
      o,
      2,
      (s) => {
        disc(s, 0.077, 0.164, dark, r - 0.06, 0, 0);
        disc(s, 0.047, 0.036, lit, r - 0.06, 0, 0.084);
      },
      i % 2 ? Math.PI / 2 : 0
    );
    axes.push(o);
    parent = o;
  }
  mesh(parent, new T.OctahedronGeometry(0.293), lit);
  return finish((u) => {
    axes[0].rotation.x = 0.29 + u * tau;
    axes[1].rotation.y = 1.12 - u * 2 * tau;
    axes[2].rotation.x = 0.84 + u * 3 * tau;
  });
}
