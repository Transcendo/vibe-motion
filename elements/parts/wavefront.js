import { kit } from '../kit.js';
export function wavefront(options) {
  const { T, group: g, tube, ball, silver, accent, lit, finish } = kit('wavefront', options);
  ball(g, 0.088, lit);
  const rings = Array.from({ length: 4 }, (_, i) => tube(g, 1, 0.021, i % 2 ? accent : silver));
  // Narrow the wire at the perimeter before the next front is emitted.
  const geometry = rings[0].geometry;
  const thin = new T.TorusGeometry(1, 0.0001, 8, 80);
  geometry.morphAttributes.position = [thin.attributes.position];
  for (const ring of rings) ring.updateMorphTargets();
  return finish((u) => {
    rings.forEach((r, i) => {
      const phase = (u + i / 4) % 1;
      r.scale.setScalar(0.001 + phase);
      r.morphTargetInfluences[0] = 1 - Math.min(1, 10 * (1 - phase));
    });
  });
}
