// The sounds are not in the npm package: a mix downloads the handful it uses, checks them
// against the catalog and keeps them. In a checkout of the repository they are already here.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const HOME = 'https://transcendo.github.io/vibe-motion/audio/';
const digest = (data) => createHash('sha256').update(data).digest('hex');

export const cacheFolder = () =>
  process.env.VIBE_MOTION_CACHE ||
  join(process.env.XDG_CACHE_HOME || process.env.LOCALAPPDATA || join(homedir(), '.cache'), 'vibe-motion', 'sounds');

/** Make sure every clip is on this machine. Returns a Map from clip ID to its local path. */
export async function fetchClips(items, root, { log = (text) => console.error(text) } = {}) {
  const paths = new Map();
  const missing = [];
  for (const item of new Set(items)) {
    const local = join(root, item.file);
    // Named by content, so a changed sound never comes out of an old cache.
    const cached = join(cacheFolder(), item.sha256 + '.flac');
    if (existsSync(local)) paths.set(item.id, local);
    else {
      paths.set(item.id, cached);
      if (!existsSync(cached) || digest(readFileSync(cached)) !== item.sha256) missing.push([item, cached]);
    }
  }
  if (!missing.length) return paths;

  const base = process.env.VIBE_MOTION_SOUNDS || HOME;
  const size = missing.reduce((sum, [item]) => sum + item.bytes, 0) / 1e6;
  log(`Downloading ${missing.length} sound${missing.length > 1 ? 's' : ''} (${size.toFixed(1)} MB, kept for next time)`);
  mkdirSync(cacheFolder(), { recursive: true });
  await Promise.all(
    missing.map(async ([item, target]) => {
      const url = new URL(item.file, base.endsWith('/') ? base : base + '/');
      let data;
      try {
        const reply = await fetch(url, { signal: AbortSignal.timeout(60_000) });
        if (!reply.ok) throw new Error('HTTP ' + reply.status);
        data = Buffer.from(await reply.arrayBuffer());
      } catch (error) {
        throw new Error(`Could not download the sound "${item.id}" from ${url}: ${error.cause?.code ?? error.message}`);
      }
      if (digest(data) !== item.sha256)
        throw new Error(`The sound "${item.id}" at ${url} is not the one this version expects. Update vibe-motion.`);
      const part = `${target}.${process.pid}.part`;
      writeFileSync(part, data);
      renameSync(part, target);
    })
  );
  return paths;
}
