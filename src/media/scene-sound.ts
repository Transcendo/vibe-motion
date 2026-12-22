import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PKG_ROOT } from '../registry.js';

const AUDIO = path.join(PKG_ROOT, 'audio');

interface Clip {
  id: string;
  file: string;
}

/** The score that travels with a scene, or null. A template that was not copied out has its score in audio/scores/. */
export function sceneScore(sceneDir: string): string | null {
  const bundled = sceneDir.startsWith(path.join(PKG_ROOT, 'templates') + path.sep) ? path.join(AUDIO, 'scores', `${path.basename(sceneDir)}.json`) : '';
  return [path.join(sceneDir, 'score.json'), bundled].find((file) => file && fs.existsSync(file)) ?? null;
}

/** Fetch the clips a score names, and say where the page can load them. */
export async function mountSounds(scorePath: string, mounts: Map<string, string>): Promise<void> {
  const { clips } = JSON.parse(fs.readFileSync(path.join(AUDIO, 'catalog.json'), 'utf8')) as { clips: Clip[] };
  const score = JSON.parse(fs.readFileSync(scorePath, 'utf8')) as { music?: string; cues?: Array<{ id: string }> };
  const wanted = new Set([score.music, ...(score.cues ?? []).map((c) => c.id)]);
  const { fetchClips } = await import(pathToFileURL(path.join(AUDIO, 'clips.mjs')).href);
  const items = clips.filter((c) => wanted.has(c.id));
  const paths: Map<string, string> = await fetchClips(items, AUDIO);
  mounts.set('/__vibe__/score.json', scorePath);
  mounts.set('/__vibe__/sounds/catalog.json', path.join(AUDIO, 'catalog.json'));
  for (const item of items) mounts.set(`/__vibe__/sounds/${item.file}`, paths.get(item.id)!);
}

/** Mix a score to a WAV with ffmpeg, for the exact renderer. */
export function mixToFile(scorePath: string, sceneDir: string, out: string): void {
  const skeleton = path.join(sceneDir, 'skeleton.js');
  const args = [path.join(AUDIO, 'mix.mjs'), scorePath, '-o', out];
  if (fs.existsSync(skeleton)) args.push('--scene', skeleton);
  const run = spawnSync(process.execPath, args, { encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`Could not mix ${scorePath}: ${run.stderr.trim()}`);
}
