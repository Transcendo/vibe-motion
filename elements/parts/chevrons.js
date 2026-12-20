import { kit, pulse } from '../kit.js';
export function chevrons(options) {
  const { T, group: g, node, plate, body, silver, lit, finish } = kit('chevrons', options);
  const path = new T.Shape();
  path.moveTo(-0.25, 0.43);
  for (const xy of [
    [-0.02, 0.43],
    [0.274, 0],
    [-0.02, -0.43],
    [-0.25, -0.43],
    [0.036, 0]
  ])
    path.lineTo(...xy);
  path.closePath();
  const arrows = Array.from({ length: 4 }, (_, i) => {
    const p = node(g, (i - 1.5) * 0.41);
    plate(p, path, 0.11, i === 0 ? body : silver, 0, 0.014);
    const front = plate(p, path, 0.045, lit, 0.074, 0.005);
    front.scale.set(0.82, 0.84, 1);
    return [p, front];
  });
  return finish((u) =>
    arrows.forEach(([p, f], i) => {
      const light = pulse(u * 2 - i * 0.165) ** 2;
      p.position.z = 0.23 * light - 0.1;
      f.position.z = 0.023 + 0.049 * light;
    })
  );
}
