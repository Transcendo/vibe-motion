import { kit } from '../kit.js';
export function iris(options) {
  const {
    T,
    group: g,
    node,
    plate,
    band,
    radial,
    tube,
    disc,
    body,
    silver,
    dark,
    lit,
    black,
    finish
  } = kit('iris', options);
  band(g, 0.936, 0.705, 0.178, dark, 0.07);
  tube(g, 0.887, 0.031, silver, 0.151);
  tube(g, 0.705, 0.019, lit, 0.151);
  const shape = new T.Shape();
  shape.moveTo(0.055, 0.076);
  shape.quadraticCurveTo(-0.15, 0.37, -0.65, 0.294);
  shape.lineTo(-0.65, -0.017);
  shape.lineTo(-0.49, -0.198);
  shape.quadraticCurveTo(-0.27, -0.123, 0.055, -0.057);
  shape.closePath();
  const blades = radial(g, 9, (s, i) => {
    disc(s, 0.031, 0.025, silver, 0.807, 0, 0.162);
    const hinge = node(s, 0.696, 0, -0.114 + i * 0.018);
    plate(hinge, shape, 0.009, i % 2 ? body : black, 0, 0.002);
    return hinge;
  });
  const index = node(g, 0, 0, 0.174);
  band(index, 0.823, 0.787, 0.017, lit, 0, -0.36, 0.72);
  return finish((u, v) => {
    blades.forEach((b) => (b.rotation.z = 0.19 + v * 0.802));
    index.rotation.z = -v * 1.12;
  });
}
