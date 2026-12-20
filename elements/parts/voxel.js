import { kit } from '../kit.js';
export function voxel(options) {
  const { group: g, node, box, finish, dark, silver, lit, body, accent } = kit('voxel', options);
  const layers = [-1, 0, 1].map((i) => {
    const part = node(g);
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) {
        const mat = i === 0 ? (j === 0 || k === 0 ? lit : accent) : i === 1 ? silver : j === k ? body : dark;
        box(part, 0.329, 0.327, 0.329, mat, j * 0.35, 0, k * 0.35, 0.034);
      }
    return part;
  });
  return finish((u, v) =>
    layers.forEach((part, i) => {
      part.position.y = (i - 1) * (0.352 + 0.228 * v);
      part.rotation.y = (i - 1) * 0.18 * v;
    })
  );
}
