import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import catalog from '../audio/catalog.json';
import { initTemplate } from '../src/registry.js';
// @ts-expect-error the audio kit also runs without the TypeScript build
import { fetchClips } from '../audio/clips.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

describe('npm package', () => {
  it('stays small: no sound files, 3D assets or pictures', () => {
    const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const parsed = JSON.parse(out);
    const pack = Array.isArray(parsed) ? parsed[0] : parsed.files ? parsed : Object.values(parsed)[0];
    const files: string[] = pack.files.map((f: { path: string }) => f.path);
    expect(files.filter((f) => /\.(flac|wav|glb|png|webp|mp4)$/.test(f))).toEqual([]);
    expect(files.some((f) => f.startsWith('elements/'))).toBe(false);
    for (const needed of ['runtime/mix-core.js', 'audio/mix.mjs', 'audio/clips.mjs', 'audio/catalog.json', 'audio/scores/keynote-glass.json'])
      expect(files).toContain(needed);
    expect(pack.size).toBeLessThan(250_000);
  });
});

describe('sounds on demand', () => {
  it('lists the checksum and size of every clip', () => {
    for (const clip of catalog.clips) {
      const data = fs.readFileSync(path.join(repo, 'audio', clip.file));
      expect(clip.bytes, clip.id).toBe(data.length);
      expect(clip.sha256, clip.id).toBe(createHash('sha256').update(data).digest('hex'));
    }
  });

  it('downloads what is missing once, and refuses a file that does not match', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-sounds-'));
    let hits = 0;
    const server = http.createServer((req, res) => {
      hits++;
      const name = path.basename(req.url ?? '');
      res.end(name === 'tick.flac' ? 'not a sound' : fs.readFileSync(path.join(repo, 'audio/clips', name)));
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const before = { ...process.env };
    process.env.VIBE_MOTION_CACHE = tmp;
    process.env.VIBE_MOTION_SOUNDS = `http://127.0.0.1:${(server.address() as AddressInfo).port}/audio`;
    try {
      const pick = (id: string) => catalog.clips.find((c) => c.id === id)!;
      const quiet = { log() {} };
      const paths = await fetchClips([pick('key'), pick('key')], tmp, quiet);
      expect(fs.readFileSync(paths.get('key')).equals(fs.readFileSync(path.join(repo, 'audio/clips/key.flac')))).toBe(true);
      await fetchClips([pick('key')], tmp, quiet);
      expect(hits).toBe(1);
      await expect(fetchClips([pick('tick')], tmp, quiet)).rejects.toThrow('not the one this version expects');
      expect(fs.readdirSync(tmp).filter((f) => f.endsWith('.part'))).toEqual([]);
    } finally {
      process.env = before;
      server.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it.skipIf(!ffmpeg)('mixes a copied scene inside a CommonJS project', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-cjs-'));
    try {
      fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"commonjs"}');
      initTemplate('swiss-grid', path.join(tmp, 'film'));
      const args = [path.join(repo, 'audio/mix.mjs'), 'film/score.json', '--scene', 'film/skeleton.js', '--music', 'none', '-o', 'mix.wav'];
      const run = spawnSync(process.execPath, args, { cwd: tmp, encoding: 'utf8' });
      expect(run.status, run.stderr).toBe(0);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('uses the files in the repository when they are there', async () => {
    const paths = await fetchClips([catalog.clips[0]], path.join(repo, 'audio'));
    expect(paths.get(catalog.clips[0].id)).toBe(path.join(repo, 'audio', catalog.clips[0].file));
  });
});
