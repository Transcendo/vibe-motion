import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const repo = path.resolve(import.meta.dirname, '..');
const cli = path.join(repo, 'dist', 'cli.js');
const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

// These run the built file, from a folder outside the repository, the way someone using it would.
describe('command line', () => {
  let dir = '';
  const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8' });

  beforeAll(() => {
    // Build first, so `npm test` on its own never checks a stale dist/.
    execFileSync(process.execPath, [path.join(repo, 'node_modules/typescript/bin/tsc')], { cwd: repo });
    dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-cli-')));
    return () => fs.rmSync(dir, { recursive: true, force: true });
  }, 60_000);

  it('prints the package version', () => {
    const { version } = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
    expect(run('--version').stdout).toBe(version + '\n');
  });

  it('copies the same files with add as with init, and says what to do next', () => {
    const init = run('init', 'swiss-grid', 'a');
    const add = run('add', 'swiss-grid', 'b');
    expect(init.status, init.stderr).toBe(0);
    expect(add.status, add.stderr).toBe(0);
    const files = (name: string) => fs.readdirSync(path.join(dir, name), { recursive: true }).sort();
    expect(files('b')).toEqual(files('a'));
    expect(files('a')).toContain('score.json');
    for (const step of ['preview b', 'lint b', 'sheet b -o sheet.png', 'render b -o film.mp4']) expect(add.stdout).toContain(`cli.js ${step}`);
  });

  it('prints next commands that work the way it was started', () => {
    const bin = path.join(dir, 'vibe-motion');
    fs.symlinkSync(cli, bin);
    const next = (target: string, npm_command: string) =>
      spawnSync(process.execPath, [bin, 'init', 'swiss-grid', target], { cwd: dir, encoding: 'utf8', env: { ...process.env, npm_command } }).stdout;
    expect(next('c', 'exec')).toContain('. npx @transcendo/vibe-motion lint c');
    expect(next('d', '')).toContain('. vibe-motion lint d');
  });

  it('hands mix its own flags and passes its exit code back', () => {
    const help = run('mix', '--help');
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('--music-trim');
    const bad = run('mix', 'missing.json');
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('Usage: mix');
  });

  it.skipIf(!ffmpeg)('mixes a score to the WAV the mixer itself writes', () => {
    const score = path.join(repo, 'audio/scores/swiss-grid.json');
    const flags = ['--music', 'none', '--sfx-trim=-3', '-o'];
    expect(run('mix', score, ...flags, 'cli.wav').status).toBe(0);
    execFileSync(process.execPath, [path.join(repo, 'audio/mix.mjs'), score, ...flags, 'direct.wav'], { cwd: dir });
    const wav = fs.readFileSync(path.join(dir, 'cli.wav'));
    expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
    expect(wav.equals(fs.readFileSync(path.join(dir, 'direct.wav')))).toBe(true);
  });
});
