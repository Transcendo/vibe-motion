import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { openSceneSession } from '../src/browser/cdp-session.js';
import { locateChrome } from '../src/browser/locate-chrome.js';
import { initTemplate, listTemplates } from '../src/registry.js';

it('exports an animated GLB from a standalone switch with no package dependencies', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'switch-3d-'));
  try {
    initTemplate('switch-3d', dir);
    execFileSync(process.execPath, ['export.mjs', 'model.glb'], { cwd: dir });
    const file = fs.readFileSync(path.join(dir, 'model.glb'));
    expect(file.toString('ascii', 0, 4)).toBe('glTF');
    expect(file.readUInt32LE(4)).toBe(2);
    expect(file.readUInt32LE(8)).toBe(file.length);
    const end = 20 + file.readUInt32LE(12);
    const doc = JSON.parse(file.toString('utf8', 20, end));
    expect(end + 8 + doc.buffers[0].byteLength).toBe(file.length);
    expect(doc.nodes.map((n: { name: string }) => n.name)).toEqual(['base', 'coil', 'slider', 'cover', 'cap']);

    // Read back the actual translation and morph samples. Both must return to the initial pose.
    const anim = doc.animations[0];
    function track(node: number, target: string) {
      const channel = anim.channels.find(
        (c: { target: { node: number; path: string } }) => c.target.node === node && c.target.path === target
      );
      const a = doc.accessors[anim.samplers[channel.sampler].output];
      const start = end + 8 + doc.bufferViews[a.bufferView].byteOffset;
      expect(a.count).toBe(721);
      return (frame: number) => file.readFloatLE(start + 4 * (target === 'translation' ? 3 * frame + 1 : frame));
    }
    const key = track(4, 'translation');
    const spring = track(1, 'weights');
    expect(key(46)).toBeCloseTo(-0.00145, 6);
    expect(key(300)).toBeCloseTo(0.0396, 6);
    expect(spring(46)).toBeLessThan(spring(0));
    expect(spring(300)).toBeGreaterThan(spring(0));
    expect(key(720)).toBe(key(0));
    expect(spring(720)).toBe(spring(0));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

it.skipIf(!locateChrome()).each(listTemplates().map((t) => t.id))(
  '%s repeats each keyframe pixel for pixel after seeking backwards',
  async (id) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-rewind-'));
    try {
      const { entryHtml, template } = initTemplate(id, dir);
      const scene = await openSceneSession(entryHtml);
      try {
        expect(scene.meta.id).toBe(id);
        expect(scene.meta.duration).toBe(template.duration);
        expect(scene.meta.keyframes).toHaveLength(6);
        const hash = async (t: number) =>
          createHash('sha256')
            .update(await scene.captureFrame(t))
            .digest('hex');
        const forward = new Map<number, string>();
        for (const t of scene.meta.keyframes) forward.set(t, await hash(t));
        expect(new Set(forward.values()).size).toBe(6);
        for (const t of [...scene.meta.keyframes].reverse()) expect(await hash(t), String(t)).toBe(forward.get(t));
        if (id === 'switch-3d') expect(await hash(scene.meta.duration)).toBe(await hash(0));
      } finally {
        await scene.close();
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
  // Twelve full-size captures. On a CI runner with no GPU the WebGL templates (keynote-glass,
  // switch-3d) draw every one of them on the CPU.
  300_000
);
