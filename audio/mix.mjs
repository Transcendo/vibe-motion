#!/usr/bin/env node
// Mix a small, editable cue sheet into one exact-length WAV for render --audio.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8'));
const byId = new Map(catalog.clips.map((item) => [item.id, item]));
const rate = catalog.sampleRate;
const frames = (seconds) => Math.round(seconds * rate);

function clip(id, music) {
  const item = byId.get(id);
  if (!item || (item.category === 'music') !== music)
    throw new Error('Expected a known ' + (music ? 'loop' : 'effect') + ' ID, got ' + JSON.stringify(id));
  return item;
}

function gain(db = 0) {
  if (!Number.isFinite(db) || !Number.isFinite(10 ** (db / 20))) throw new Error('Invalid dB gain');
  return 10 ** (db / 20);
}

function decode(item) {
  const bytes = frames(item.seconds) * 4;
  const data = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', join(root, item.file), '-ar', String(rate), '-ac', '2', '-f', 's16le', '-'],
    { maxBuffer: bytes + 65536 }
  );
  if (data.length !== bytes) throw new Error('Check file length for ' + item.id);
  return data;
}

function wave(data) {
  const head = Buffer.alloc(44);
  head.write('RIFF');
  head.writeUInt32LE(data.length + 36, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(2, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 4, 28);
  head.writeUInt16LE(4, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

export function mix(score, load = decode) {
  const { duration, music, musicDb = -5, cues = [] } = score;
  if (!Number.isFinite(duration) || frames(duration) < 2 || frames(duration) * 4 > 0xffffffff - 36)
    throw new Error('Invalid WAV duration in seconds');
  if (!Array.isArray(cues) || (!music && !cues.length)) throw new Error('Provide music or a nonempty cues array');

  const layers = cues.map(({ id, at, db }) => {
    const item = clip(id, false);
    if (!Number.isFinite(at) || at < 0 || frames(at) >= frames(duration))
      throw new Error('Cue outside the scene for ' + id);
    // "at" locates the accent, so a sweep can start before the cut.
    return { item, start: frames(at) - frames(item.hit), level: gain(db), loop: false };
  });
  if (music) layers.unshift({ item: clip(music, true), start: 0, level: gain(musicDb), loop: true });

  const n = frames(duration);
  const bus = new Float32Array(n * 2);
  const cache = new Map();
  for (const { item, start, level, loop } of layers) {
    if (!cache.has(item.id)) cache.set(item.id, load(item));
    const source = cache.get(item.id);
    const length = source.length / 4;
    const end = loop ? n : Math.min(n, start + length);
    for (let i = Math.max(0, start); i < end; i++) {
      const index = ((i - start) % length) * 4;
      // Fade only the end of the score. The body repeats with the original loop seam intact.
      const volume = loop ? level * Math.min(1, i / 240, (n - i - 1) / Math.min(n / 4, rate * 0.32)) : level;
      bus[i * 2] += volume * source.readInt16LE(index);
      bus[i * 2 + 1] += volume * source.readInt16LE(index + 2);
    }
  }
  let peak = 0;
  for (const value of bus) peak = Math.max(peak, Math.abs(value));
  if (!Number.isFinite(peak) || peak < 0.5) throw new Error('Empty or invalid mix');
  // Leave headroom for AAC. Apply one gain to the whole mix to preserve dynamics.
  const scale = Math.min(1, 26000 / peak);
  const pcm = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const volume = scale * Math.min(1, i / 24, (n - i - 1) / 384);
    pcm.writeInt16LE(Math.round(bus[i * 2] * volume), i * 4);
    pcm.writeInt16LE(Math.round(bus[i * 2 + 1] * volume), i * 4 + 2);
  }
  return wave(pcm);
}

function main(args) {
  if (args[0] === '--export' && args.length === 2) {
    const folder = resolve(args[1]);
    mkdirSync(folder, { recursive: true });
    for (const item of catalog.clips) writeFileSync(join(folder, item.id + '.wav'), wave(decode(item)));
    copyFileSync(join(root, '../LICENSE'), join(folder, 'LICENSE'));
    console.log('Wrote ' + catalog.clips.length + ' WAV files to ' + folder);
    return;
  }
  const [source, flag, output] = args;
  if (args.length !== 3 || flag !== '-o' || !/\.wav$/i.test(output)) {
    throw new Error('Use node audio/mix.mjs <score.json> -o <mix.wav> or node audio/mix.mjs --export <folder>');
  }
  const score = JSON.parse(readFileSync(source, 'utf8'));
  const data = mix(score);
  mkdirSync(dirname(resolve(output)), { recursive: true });
  writeFileSync(output, data);
  console.log(output + ' · ' + score.duration + ' s · ' + rate + ' Hz stereo');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
