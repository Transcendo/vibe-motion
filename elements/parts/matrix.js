import { kit, clamp, pulse } from '../kit.js';
// Row-major inputs, top left first. Each value controls extrusion towards +Z.
export function matrix(options) {
  const { group: g, box, body, lit, accent, finish } = kit('matrix', options);
  const tiles = Array.from({ length: 16 }, (_, i) => {
    const x = ((i % 4) - 1.5) * 0.39,
      y = (1.5 - Math.floor(i / 4)) * 0.39;
    const cell = box(g, 0.33, 0.33, 1, body, x, y, 0, 0.03);
    const face = box(g, 0.281, 0.281, 0.026, i % 5 === 0 ? lit : accent, x, y, 0, 0.01);
    return { cell, face };
  });
  return finish((u, v, levels) =>
    tiles.forEach(({ cell, face }, i) => {
      const a = levels
        ? clamp(Number.isFinite(levels[i]) ? levels[i] : 0)
        : pulse(u - ((i % 4) + Math.floor(i / 4)) * 0.11);
      const h = 0.056 + a * 0.185;
      cell.scale.z = h;
      cell.position.z = -0.151 + h / 2;
      face.position.z = h - 0.137;
    })
  );
}
