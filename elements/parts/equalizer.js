import { kit, clamp, pulse } from '../kit.js';
export function equalizer(options) {
  const { group: g, node, box, body, silver, dark, lit, accent, finish } = kit('equalizer', options);
  const bars = Array.from({ length: 13 }, (_, i) => {
    const o = node(g, (i - 6) * 0.142, 0, 0);
    box(o, 0.126, 0.047, 0.343, dark, 0, -0.641);
    box(o, 0.086, 0.018, 0.13, silver, 0, -0.613, 0.089);
    return [
      box(o, 0.092, 1, 0.177, i % 3 === 0 ? silver : body),
      box(o, 0.096, 0.063, 0.187, lit),
      box(o, 0.024, 1, 0.014, accent, 0, 0, 0.092)
    ];
  });
  return finish((u, v, levels) => {
    bars.forEach(([bar, cap, line], i) => {
      const raw = levels?.[i];
      const level = Number.isFinite(raw)
        ? clamp(raw)
        : (0.22 + 0.78 * pulse(2 * u + i * 0.165)) * (0.44 + 0.56 * pulse(u + i * 0.057));
      const h = 0.13 + 1.16 * level;
      bar.scale.y = line.scale.y = h;
      bar.position.y = line.position.y = -0.59 + h / 2;
      cap.position.y = h - 0.55;
    });
  });
}
