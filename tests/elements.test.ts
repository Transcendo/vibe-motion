import { expect, it, describe } from 'vitest';
import { readFileSync } from 'node:fs';
// @ts-expect-error raw Three.js modules work independently of the CLI
import { catalog, createPart } from '../elements/index.js';
// @ts-expect-error Three.js is used as a JavaScript development dependency
import { AnimationMixer, Box3 } from 'three';
// @ts-expect-error loader for the shipped interchange files
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

type Item = { id: string; input?: string; channels?: number };
function snapshot(part: ReturnType<typeof createPart>, t: number, value?: number | number[]) {
  part.seek(t, value);
  const data: number[] = [];
  part.group.traverse((node: { matrixWorld: { elements: number[] }; morphTargetInfluences?: number[] }) => {
    data.push(...node.matrixWorld.elements, ...(node.morphTargetInfluences || []));
  });
  return data;
}

describe('individual 3D elements', () => {
  it('keeps inputs and geometry independent across copies', () => {
    expect(new Set(catalog.map((c: Item) => c.id)).size).toBe(catalog.length);
    expect(() => createPart('unknown')).toThrow(/Unknown/);
    for (const d of catalog as Item[]) {
      if (!d.input) continue;
      const a = createPart(d.id),
        b = createPart(d.id);
      const before = snapshot(b, 0.25);
      const input = (v: number) => (d.input === 'levels' ? Array(d.channels ?? 13).fill(v) : v);
      expect(snapshot(a, 0.25, input(0))).not.toEqual(snapshot(a, 0.25, input(1)));
      expect(snapshot(a, 1.1, input(0.2))).toEqual(snapshot(a, 2.7, input(0.2)));
      a.setColor('#cc5500');
      a.dispose();
      expect(snapshot(b, 0.25)).toEqual(before);
      b.dispose();
    }
  });
  it.each(catalog as Item[])('$id repeats, loops and exports a real animated object', async ({ id }) => {
    const p = createPart(id);
    const before = snapshot(p, 0.37);
    expect(before.every(Number.isFinite)).toBe(true);
    expect(snapshot(p, 2.41)).not.toEqual(before);
    expect(snapshot(p, 0.37)).toEqual(before);
    expect(snapshot(p, p.period)).toEqual(snapshot(p, 0));
    expect(snapshot(p, -0.5)).toEqual(snapshot(p, 3.5));
    const png = readFileSync('elements/assets/' + id + '.png');
    expect(png.readUInt32BE(16)).toBe(720);
    expect(png.readUInt32BE(20)).toBe(720);
    expect(png[25]).toBe(6);
    const file = readFileSync('elements/assets/' + id + '.glb');
    const gltf = await new GLTFLoader().parseAsync(
      file.buffer.slice(file.byteOffset, file.byteOffset + file.length),
      ''
    );
    expect(gltf.animations).toHaveLength(1);
    expect(gltf.animations[0].duration).toBe(p.period);
    expect(gltf.animations[0].tracks.length).toBeGreaterThan(0);
    const mixer = new AnimationMixer(gltf.scene);
    mixer.clipAction(gltf.animations[0]).play();
    for (const t of [0, 1, 2, 3, 0.5]) {
      mixer.setTime(t);
      gltf.scene.updateMatrixWorld(true);
      p.seek(t);
      const bounds = new Box3().setFromObject(p.group, true);
      expect(bounds.isEmpty()).toBe(false);
      const baked = new Box3().setFromObject(gltf.scene, true);
      expect(baked.min.distanceTo(bounds.min)).toBeLessThan(0.0001);
      expect(baked.max.distanceTo(bounds.max)).toBeLessThan(0.0001);
    }
    p.dispose();
  });
});
