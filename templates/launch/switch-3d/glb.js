// Bake the same five assemblies in metres, Y up. The studio, camera and
// adjacent keys stay in the film so the model can be lit and framed afresh.
import { SKELETON as S } from './skeleton.js';
import { buildModel } from './model.js';
import { shot } from './motion.js';

export function switchGlb() {
  const parts = buildModel(S);
  const groups = [...new Set(parts.map((p) => p.group))];
  const colours = [...new Set(parts.map((p) => p.material))];
  const times = Array.from({ length: Math.round(S.duration * 60) + 1 }, (_, i) => i / 60);
  const frames = times.map((t) => shot(t, S));
  const minPitch = Math.min(...frames.map((f) => f.extension));
  const range = Math.max(...frames.map((f) => f.extension)) - minPitch || 1;
  const chunks = [],
    accessors = [],
    bufferViews = [];
  let byteLength = 0;

  // glTF requires four-byte chunk alignment. Take the bounds after conversion
  // to float32 so the declared position ranges include the actual vertices.
  function add(values, type, target) {
    const data = target === 34963 ? new Uint16Array(values) : new Float32Array(values);
    const width = type === 'SCALAR' ? 1 : 3;
    const view = { buffer: 0, byteOffset: byteLength, byteLength: data.byteLength, target };
    const accessor = {
      bufferView: bufferViews.length,
      componentType: data instanceof Uint16Array ? 5123 : 5126,
      count: data.length / width,
      type,
      min: Array(width).fill(Infinity),
      max: Array(width).fill(-Infinity)
    };
    data.forEach((value, i) => {
      const j = i % width;
      accessor.min[j] = Math.min(accessor.min[j], value);
      accessor.max[j] = Math.max(accessor.max[j], value);
    });
    const pad = -data.byteLength & 3;
    chunks.push(new Uint8Array(data.buffer), new Uint8Array(pad));
    byteLength += data.byteLength + pad;
    bufferViews.push(view);
    return accessors.push(accessor) - 1;
  }

  const animation = { name: 'Press and release', samplers: [], channels: [] };
  const input = add(times, 'SCALAR');
  function animate(node, path, values) {
    const sampler =
      animation.samplers.push({ input, output: add(values, path === 'weights' ? 'SCALAR' : 'VEC3') }) - 1;
    animation.channels.push({ sampler, target: { node, path } });
  }

  function primitive({ vertices: v, indices, group, material }) {
    const points = [],
      normals = [],
      delta = [];
    for (let i = 0; i < v.length; i += 7) {
      points.push(v[i] / 1000, (v[i + 1] + v[i + 6] * minPitch) / 1000, v[i + 2] / 1000);
      normals.push(v[i + 3], v[i + 4], v[i + 5]);
      if (group === 'coil') delta.push(0, (v[i + 6] * range) / 1000, 0);
    }
    const item = {
      attributes: { POSITION: add(points, 'VEC3', 34962), NORMAL: add(normals, 'VEC3', 34962) },
      indices: add(indices, 'SCALAR', 34963),
      material: colours.indexOf(material)
    };
    if (delta.length) item.targets = [{ POSITION: add(delta, 'VEC3', 34962) }];
    return item;
  }

  const meshes = groups.map((name, i) => {
    const mesh = { name, primitives: parts.filter((p) => p.group === name).map(primitive) };
    if (name !== 'base')
      animate(
        i,
        'translation',
        frames.flatMap((f) => [0, f.offsets[name] / 1000, 0])
      );
    if (name === 'coil') {
      const weights = frames.map((f) => (f.extension - minPitch) / range);
      mesh.weights = [weights[0]];
      animate(i, 'weights', weights);
    }
    return mesh;
  });

  const materials = colours.map((name) => {
    const metal = name === 'brass' || name === 'steel';
    const rgb = [1, 3, 5].map((i) => (parseInt(S.palette[name].slice(i, i + 2), 16) / 255) ** 2.2);
    return {
      name,
      pbrMetallicRoughness: {
        baseColorFactor: [...rgb, 1],
        metallicFactor: metal ? 1 : 0,
        roughnessFactor: metal ? 0.24 : 0.4
      }
    };
  });
  const nodes = groups.map((name, mesh) => ({ name, mesh }));
  const json = new TextEncoder().encode(
    JSON.stringify({
      asset: { version: '2.0', generator: 'vibe-motion / switch-3d' },
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes,
      meshes,
      materials,
      animations: [animation],
      buffers: [{ byteLength }],
      bufferViews,
      accessors
    })
  );

  const textSize = json.byteLength + (-json.byteLength & 3);
  const bytes = new Uint8Array(28 + textSize + byteLength);
  const view = new DataView(bytes.buffer);
  const uint = (at, n) => view.setUint32(at, n, true);
  const label = (at, s) => bytes.set(new TextEncoder().encode(s), at);
  label(0, 'glTF');
  uint(4, 2);
  uint(8, bytes.length);
  uint(12, textSize);
  label(16, 'JSON');
  bytes.set(json, 20);
  bytes.fill(0x20, 20 + json.length, 20 + textSize);
  uint(20 + textSize, byteLength);
  label(24 + textSize, 'BIN\0');
  let offset = 28 + textSize;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
