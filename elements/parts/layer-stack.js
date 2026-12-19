import { kit } from '../kit.js';
export function layerStack(options) {
  const { group: g, node, box, body, dark, silver, lit, accent, finish } = kit('layer-stack', options);
  const layers = [dark, accent, body, silver].map((m, i) => {
    const p = node(g);
    box(p, 1.15, 0.118, 1.15, m, 0, 0, 0, 0.045);
    box(p, 1.024, 0.037, 1.024, dark, 0, 0.061, 0);
    for (const side of [-1, 1]) {
      box(p, 0.73, 0.022, 0.014, lit, 0, 0, side * 0.572, 0);
      box(p, 0.014, 0.022, 0.73, lit, side * 0.572, 0, 0, 0);
    }
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++)
        box(p, 0.255, 0.026, 0.255, i === 3 && j === 1 && k === 1 ? lit : m, 0.3 * (j - 1), 0.083, 0.3 * (k - 1));
    return p;
  });
  return finish((u, v) =>
    layers.forEach((p, i) => {
      p.position.y = (i - 1.5) * (0.17 + 0.158 * v);
    })
  );
}
