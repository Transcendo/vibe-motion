// Bake one independent glTF animation per part. Omit the preview camera and studio.
import { Group, AnimationClip, NumberKeyframeTrack, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createPart, place } from './index.js';
export async function exportGLB(spec) {
  const entries = Array.isArray(spec) ? spec : [{ id: spec }];
  if (!entries.length) throw Error('Select at least one element');
  const group = new Group(),
    parts = entries.map(({ id, options = {} }, i) => {
      const part = place(createPart(id, options), options);
      // Unique track names even when the same element is used several times.
      part.group.traverse((o) => {
        o.name = 'part' + i + '_' + o.name;
      });
      group.add(part.group);
      return part;
    });
  group.name = entries.map((e) => e.id).join('_');
  const period = 4;
  try {
    const nodes = [];
    group.traverse((o) => nodes.push(o));
    const tracks = [];
    const keys = Array.from({ length: 121 }, (_, i) => (i * period) / 120);
    const data = nodes.map(() => ({ position: [], quaternion: [], scale: [], morphTargetInfluences: [] }));
    for (const t of keys) {
      parts.forEach((part, i) => part.seek(t, entries[i].value));
      nodes.forEach((obj, i) => {
        const d = data[i];
        if (obj.morphTargetInfluences) d.morphTargetInfluences.push(...obj.morphTargetInfluences);
        d.position.push(...obj.position.toArray());
        d.scale.push(...obj.scale.toArray());
        const q = obj.quaternion.toArray();
        const n = d.quaternion.length;
        // Choose the same quaternion hemisphere across cycle boundaries.
        const sign = n && q.reduce((dot, x, j) => dot + x * d.quaternion[n - 4 + j], 0) < 0 ? -1 : 1;
        d.quaternion.push(...q.map((x) => sign * x));
      });
    }
    for (const [i, d] of data.entries())
      for (const [path, values] of Object.entries(d)) {
        const dimensions = path === 'quaternion' ? 4 : path === 'morphTargetInfluences' ? 1 : 3;
        if (values.every((v, j) => Math.abs(v - values[j % dimensions]) < 1e-7)) continue;
        const Track =
          dimensions === 4
            ? QuaternionKeyframeTrack
            : dimensions === 1
              ? NumberKeyframeTrack
              : VectorKeyframeTrack;
        tracks.push(new Track(nodes[i].name + '.' + path, keys, values).optimize());
      }
    // Explicit measurements stay fixed, while unbound layers keep their cycle.
    const animations = tracks.length ? [new AnimationClip(group.name, period, tracks)] : [];
    const bytes = await new GLTFExporter().parseAsync(group, { binary: true, animations });
    return new Uint8Array(bytes);
  } finally {
    for (const part of parts) part.dispose();
  }
}
