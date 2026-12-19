import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error Plain modules shared with the standalone browser components
import { createPart, catalog } from '../elements/index.js';
// @ts-expect-error Plain ESM
import { combination, combinations, parseLayers } from '../elements/layers.js';
// @ts-expect-error Plain ESM
import { directions } from '../elements/parts/refraction.js';
// @ts-expect-error Plain ESM
import { kernelOffset } from '../elements/parts/kernel.js';
// @ts-expect-error Plain ESM
import { exportGLB } from '../elements/glb.js';
// Node shim used by the offline GLB build.
import '../elements/export.mjs';

function decode(data: Uint8Array) {
  const b = Buffer.from(data);
  expect(b.readUInt32LE(8)).toBe(b.length);
  return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));
}

describe('science elements', () => {
  it('maps the nine kernel stops onto adjacent, distinct 2 × 2 patches', () => {
    const visited = new Set();
    const tile = createPart('matrix'),
      box = createPart('kernel');
    const cells = tile.group.children.filter((_: unknown, i: number) => i % 2 === 0);
    let prev;
    for (let i = 0; i < 9; i++) {
      const [x, y, z] = kernelOffset(i / 8);
      expect(z).toBeGreaterThan(0.12);
      visited.add([x, y].join('/'));
      if (prev) expect(Math.hypot(prev[0] - x, prev[1] - y)).toBeCloseTo(0.39);
      prev = [x, y];
      expect(
        cells.filter(
          (c: { position: { x: number; y: number } }) =>
            Math.abs(c.position.x - x) < 0.39 && Math.abs(c.position.y - y) < 0.39
        )
      ).toHaveLength(4);
      box.seek(0.15, i / 8);
      expect(box.group.children[0].position.toArray()).toEqual([x, y, z]);
    }
    expect(visited.size).toBe(9);
    box.dispose();
    tile.dispose();
  });

  it('uses unit vectors and Snell’s law for each selectable incidence', () => {
    for (let step = 0; step <= 100; step++) {
      const [a, b] = directions(step / 100);
      expect(Math.hypot(...a)).toBeCloseTo(1, 10);
      expect(Math.hypot(...b)).toBeCloseTo(1, 10);
      expect((Math.acos(a[1]) * 180) / Math.PI).toBeCloseTo(step * 0.7, 7);
      expect(-a[0]).toBeCloseTo(1.5 * b[0], 10);
      expect(b[1]).toBeLessThan(0);
    }
  });

  it('holds four nodes still and gives the projectile a constant second difference', () => {
    const string = createPart('standing-wave'),
      arc = createPart('projectile');
    const y: number[] = [];
    for (let i = 0; i <= 20; i++) {
      string.seek(i / 5);
      for (const j of [0, 12, 24, 36]) {
        const bar = string.group.children[Math.min(35, j)];
        const end = bar.localToWorld(bar.position.clone().set(0, j === 36 ? 0.5 : -0.5, 0));
        expect(end.y).toBeCloseTo(0, 8);
      }
      arc.seek(1, i / 20);
      y.push(arc.group.children.at(-1).position.y);
    }
    for (let i = 1; i < 20; i++) expect(y[i - 1] - 2 * y[i] + y[i + 1]).toBeCloseTo(-6.88 / 400, 9);
    string.dispose();
    arc.dispose();
  });

  it('makes independent copies, preserves data arrays and rejects invalid specifications', () => {
    const a = combination('orbitals'),
      b = combination('orbitals');
    a[1].tilt[0] = 88;
    a[2].position[0] = 1;
    expect(a[1].tilt).not.toEqual(b[1].tilt);
    expect(b[2].position).toEqual([0, 0, 0]);
    const weights = [0, 0.6, 0.2, 0.1, 0.1];
    expect(parseLayers(JSON.stringify([{ id: 'attention', value: weights }]))[0].value).toEqual(weights);
    expect(() => parseLayers('[]')).toThrow();
    expect(() => parseLayers('[{"id":"missing"}]')).toThrow();
    expect(() => combination('missing')).toThrow();
  });

  it('ships a transparent preview for each editable combination and bakes repeated parts independently', async () => {
    for (const entry of combinations) {
      const png = readFileSync('elements/examples/' + entry.id + '.png');
      expect(png[25]).toBe(6);
      const rows = combination(entry.id);
      expect(rows.length).toBeGreaterThan(1);
      for (const row of rows) expect(catalog.some((d: { id: string }) => d.id === row.id)).toBe(true);
      const doc = decode(await exportGLB(rows.map((l: { id: string }) => ({ id: l.id, options: l }))));
      expect(doc.nodes[0].children).toHaveLength(rows.length);
      expect(new Set(doc.nodes.map((n: { name: string }) => n.name)).size).toBe(doc.nodes.length);
      expect(doc.animations[0].channels.length).toBeGreaterThan(0);
    }
  });

  it('locks explicit measurements in exported meshes without freezing other layers', async () => {
    const fixed = { id: 'kernel', value: 0.75 };
    const still = decode(await exportGLB([fixed]));
    expect(still.animations).toBeUndefined();
    const moving = decode(await exportGLB([fixed, { id: 'matrix' }]));
    for (const { target } of moving.animations[0].channels)
      expect(moving.nodes[target.node].name).toMatch(/^part1_/);
    expect(moving.nodes.find((n: { name: string }) => n.name.startsWith('part0_kernel_')).translation).toEqual(
      kernelOffset(0.75)
    );
  });
});
