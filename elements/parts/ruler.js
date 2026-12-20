import { kit } from '../kit.js';
export function ruler(options) {
  const { group: g, box, node, plate, T, silver, dark, lit, accent, finish } = kit('ruler', options);
  box(g, 2, 0.077, 0.098, dark, 0, -0.141);
  box(g, 1.91, 0.026, 0.023, silver, 0, -0.136, 0.055);
  for (let i = 0; i <= 20; i++) {
    const h = i % 5 === 0 ? 0.288 : i % 2 ? 0.112 : 0.174;
    box(g, i % 5 === 0 ? 0.048 : 0.023, h, 0.055, i % 5 === 0 ? accent : silver, (i - 10) * 0.095, h / 2 - 0.109);
  }
  const index = node(g);
  const tip = new T.Shape();
  tip.moveTo(0, 0.208);
  tip.lineTo(-0.093, 0.35);
  tip.lineTo(0.093, 0.35);
  tip.closePath();
  plate(index, tip, 0.065, lit, 0.073);
  box(index, 0.022, 0.488, 0.022, lit, 0, -0.048, 0.089);
  box(index, 0.158, 0.064, 0.066, accent, 0, -0.26, 0.09);
  return finish((u, v) => {
    index.position.x = 1.9 * v - 0.95;
  });
}
