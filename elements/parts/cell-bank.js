import { kit, ease } from '../kit.js';
export function cellBank(options) {
  const { group: g, box, body, dark, lit, accent, silver, finish } = kit('cell-bank', options);
  for (const side of [-1, 1]) {
    box(g, 0.095, 0.69, 0.259, silver, 0.85 * side, 0, 0, 0.026);
    box(g, 1.68, 0.066, 0.204, body, 0, 0.323 * side, -0.03);
    box(g, 0.085, 0.31, 0.15, dark, 0.937 * side, 0, -0.018);
  }
  const cells = Array.from({ length: 8 }, (_, i) => {
    const x = (i - 3.5) * 0.198;
    box(g, 0.167, 0.52, 0.109, dark, x, 0, -0.074);
    return [box(g, 0.162, 0.49, 0.116, accent, x), box(g, 0.107, 0.044, 0.018, lit, x, 0.152)];
  });
  return finish((u, v) =>
    cells.forEach(([cell, mark], i) => {
      const fill = ease(v * 8 - i);
      cell.position.z = -0.096 + 0.146 * fill;
      mark.position.z = cell.position.z + 0.061;
    })
  );
}
