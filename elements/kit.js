// All makers use a local, centred frame. Positive Z faces the viewer.
// Geometry is built once. A seek only assigns absolute transforms.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const tau = 2 * Math.PI;
export const { sin, cos } = Math;
export const pulse = (u) => 0.5 - 0.5 * cos(tau * u);
export const clamp = (u) => Math.max(0, Math.min(1, u));
export const ease = (u) => clamp(u) ** 2 * (3 - 2 * clamp(u));

export function kit(id, { color = '#39efdb', shell = '#485b70', speed = 1, phase = 0 } = {}) {
  const group = new T.Group();
  group.name = id;
  let seq = 0;
  const mat = (name, c, metalness, roughness, glow = 0) => {
    const m = new T.MeshStandardMaterial({ color: c, metalness, roughness, emissive: c, emissiveIntensity: glow });
    m.name = name;
    return m;
  };
  const dark = mat('Carbon', 0x172333, 0.56, 0.36);
  const body = mat('Titanium', shell, 0.65, 0.3);
  const silver = mat('Nickel', 0xb7c6db, 0.76, 0.24);
  const white = mat('Ceramic', 0xe4eef6, 0.22, 0.27);
  const accent = mat('Anodized', color, 0.57, 0.28, 0.035);
  const lit = mat('Signal', color, 0.04, 0.26, 0.92);
  const black = mat('Inset', 0x07121e, 0.32, 0.54);
  const materials = [dark, body, silver, white, accent, lit, black];
  const geometry = new Map();
  function cached(key, build) {
    if (!geometry.has(key)) geometry.set(key, build());
    return geometry.get(key);
  }
  function put(parent, object, x, y, z) {
    object.name = id + '_' + ++seq;
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  const node = (parent, x = 0, y = 0, z = 0) => put(parent, new T.Group(), x, y, z);
  const mesh = (parent, g, m, x = 0, y = 0, z = 0) => put(parent, new T.Mesh(g, m), x, y, z);
  function box(parent, w, h, d, m, x = 0, y = 0, z = 0, bevel = 0.012) {
    const radius = Math.min(bevel, w * 0.45, h * 0.45, d * 0.45);
    const g = cached(['b', w, h, d, radius].join(), () =>
      radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new T.BoxGeometry(w, h, d)
    );
    return mesh(parent, g, m, x, y, z);
  }
  function disc(parent, r, d, m, x = 0, y = 0, z = 0) {
    const g = cached(['d', r, d].join(), () => new T.CylinderGeometry(r, r, d, 48).rotateX(Math.PI / 2));
    return mesh(parent, g, m, x, y, z);
  }
  function ball(parent, r, m, x = 0, y = 0, z = 0) {
    return mesh(
      parent,
      cached('s' + r, () => new T.SphereGeometry(r, 24, 16)),
      m,
      x,
      y,
      z
    );
  }
  function tube(parent, r, w, m, z = 0, arc = tau) {
    const g = cached(
      ['t', r, w, arc].join(),
      () => new T.TorusGeometry(r, w, 8, Math.max(10, Math.ceil((80 * arc) / tau)), arc)
    );
    return mesh(parent, g, m, 0, 0, z);
  }
  // Index the repeated bevel vertices. None of the parts needs a texture atlas.
  function compact(raw) {
    raw.deleteAttribute('uv');
    const g = mergeVertices(raw, 1e-5);
    raw.dispose();
    return g;
  }
  const plates = new Map();
  function plate(parent, shape, depth, m, z = 0, bevel = 0.006) {
    if (!plates.has(shape)) plates.set(shape, plates.size);
    const g = cached(['p', plates.get(shape), depth, bevel].join(), () =>
      compact(
        new T.ExtrudeGeometry(shape, {
          depth,
          curveSegments: 14,
          bevelEnabled: bevel > 0,
          bevelSize: bevel,
          bevelThickness: bevel,
          bevelSegments: 2
        }).translate(0, 0, -depth / 2)
      )
    );
    return mesh(parent, g, m, 0, 0, z);
  }
  function band(parent, outer, inner, depth, m, z = 0, start = 0, span = tau) {
    const g = cached(['a', outer, inner, depth, span].join(), () => {
      const shape = new T.Shape();
      shape.absarc(0, 0, outer, 0, span, false);
      if (span === tau) {
        const h = new T.Path();
        h.absarc(0, 0, inner, 0, tau, true);
        shape.holes.push(h);
      } else {
        shape.lineTo(inner * cos(span), inner * sin(span));
        shape.absarc(0, 0, inner, span, 0, true);
        shape.closePath();
      }
      const bevel = Math.min(0.006, depth * 0.15, (outer - inner) * 0.15);
      return compact(
        new T.ExtrudeGeometry(shape, {
          depth,
          bevelSize: bevel,
          bevelThickness: bevel,
          bevelSegments: 1,
          curveSegments: Math.max(3, Math.ceil((40 * span) / tau))
        }).translate(0, 0, -depth / 2)
      );
    });
    const o = mesh(parent, g, m, 0, 0, z);
    o.rotation.z = start;
    return o;
  }
  function radial(parent, count, make, phase = 0) {
    return Array.from({ length: count }, (_, i) => {
      const a = (tau * i) / count + phase;
      const root = node(parent);
      root.rotation.z = a;
      return make(root, i, a);
    });
  }
  function ticks(parent, r, count, m, z = 0, major = 5) {
    return radial(parent, count, (g, i) => {
      const long = i % major === 0;
      return box(g, long ? 0.087 : 0.036, long ? 0.018 : 0.009, 0.019, m, r, 0, z, 0);
    });
  }
  // A unit cylinder between two points. All coordinates are in the parent's
  // frame. Move the endpoints without rebuilding geometry, also when exporting.
  const up = new T.Vector3(0, 1, 0);
  function link(parent, width, material, a, b, cone = false) {
    const g = cached(
      [cone ? 'head' : 'rod', width].join(),
      () => new T.CylinderGeometry(cone ? 0 : width, width, 1, cone ? 20 : 10)
    );
    const obj = mesh(parent, g, material);
    const axis = new T.Vector3();
    function set(start, end) {
      axis.fromArray(end);
      obj.position.fromArray(start);
      axis.sub(obj.position);
      obj.position.addScaledVector(axis, 0.5);
      const length = axis.length();
      obj.scale.y = Math.max(0.00001, length);
      if (length < 0.00001) obj.quaternion.identity();
      else obj.quaternion.setFromUnitVectors(up, axis.multiplyScalar(1 / length));
      return obj;
    }
    set(a, b);
    return set;
  }
  function tint(opacity = 0.21) {
    const m = mat('Tint', color, 0.11, 0.25, 0.05);
    Object.assign(m, { transparent: true, opacity, side: T.DoubleSide, depthWrite: false });
    materials.push(m);
    return m;
  }
  function finish(update) {
    const period = 4;
    const api = {
      group,
      period,
      seek(t, input) {
        const time = (t * speed) / period + phase;
        const u = time - Math.floor(time);
        const value = Number.isFinite(input) ? clamp(input) : pulse(u);
        update(u, value, input);
        group.updateMatrixWorld(true);
        return group;
      },
      setColor(hex) {
        for (const m of materials) {
          if (m !== accent && m !== lit && m.name !== 'Tint') continue;
          m.color.set(hex);
          m.emissive.set(hex);
        }
      },
      dispose() {
        const used = new Set();
        group.traverse((o) => {
          if (o.geometry) used.add(o.geometry);
        });
        for (const g of used) g.dispose();
        for (const m of materials) m.dispose();
        group.removeFromParent();
      }
    };
    api.seek(0);
    return api;
  }
  return {
    T,
    group,
    node,
    link,
    tint,
    mesh,
    box,
    disc,
    ball,
    tube,
    plate,
    band,
    radial,
    ticks,
    finish,
    body,
    dark,
    black,
    silver,
    white,
    accent,
    lit
  };
}
