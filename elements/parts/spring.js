import { kit, tau, sin, cos } from '../kit.js';
export function spring(options) {
  const { T, group: g, node, disc, tube, mesh, body, lit, silver, dark, finish } = kit('spring', options);
  const seats = [-1, 1].map((sign) => {
    const p = node(g);
    p.rotation.x = Math.PI / 2;
    disc(p, 0.467, 0.134, body);
    tube(p, 0.452, 0.024, lit);
    disc(p, 0.332, 0.178, dark);
    disc(p, 0.239, 0.196, silver);
    return p;
  });
  function wound(height) {
    const curve = new T.Curve();
    curve.getPoint = (u, p = new T.Vector3()) =>
      p.set(0.337 * cos(6 * tau * u), (u - 0.5) * height, 0.337 * sin(6 * tau * u));
    return new T.TubeGeometry(curve, 192, 0.052, 10, false);
  }
  // Change pitch while keeping the wire gauge. Both end states use the same topology.
  const extended = wound(1.422),
    compressed = wound(0.738);
  extended.morphAttributes.position = [compressed.attributes.position];
  extended.morphAttributes.normal = [compressed.attributes.normal];
  const coil = mesh(g, extended, silver);
  return finish((u, v) => {
    const gap = 1.422 - 0.684 * v;
    seats[0].position.y = -(gap / 2 + 0.057);
    seats[1].position.y = gap / 2 + 0.057;
    coil.morphTargetInfluences[0] = v;
  });
}
