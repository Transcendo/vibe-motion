#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { fetchClips } from './clips.mjs';
import { arrange, followScene, rate, frames, layersFor, renderPCM, wavBytes } from './mix-core.js';

const root = dirname(fileURLToPath(import.meta.url));
const { clips } = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8'));
const usage = `Usage: mix <score.json> -o <mix.wav>
  [--music <loop-id|none> | --music-file <local-file> [--start <seconds>]]
  [--scene <trusted-skeleton.js>] [--sfx original|soft|bold|none] [--music-trim <dB>] [--sfx-trim <dB>]
       mix --export <folder>`;

/** Where each clip is on this machine. Filled by fetchClips before anything is decoded. */
let paths = new Map();

function decode(item) {
  const bytes = frames(item.seconds) * 4;
  const data = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', paths.get(item.id) ?? join(root, item.file), '-ar', String(rate), '-ac', '2', '-f', 's16le', '-'],
    { maxBuffer: bytes + 65536 }
  );
  if (data.length !== bytes) throw new Error('Check file length for ' + item.id);
  return data;
}

function samples(buffer) {
  const pcm = new Int16Array(buffer.length / 2);
  for (let i = 0; i < pcm.length; i++) pcm[i] = buffer.readInt16LE(i * 2);
  return pcm;
}

export function mix(score, load = decode, bank = clips) {
  const layers = layersFor(score, bank);
  const pcm = renderPCM(score.duration, layers, (item) => samples(load(item)));
  return Buffer.from(wavBytes(pcm));
}

// User-supplied material is never catalogued, copied into the kit or fetched from a URL.
function localTrack(filename, start, duration) {
  if (!Number.isFinite(start) || start < 0) throw new Error('Invalid --start offset');
  const path = resolve(filename);
  if (!statSync(path).isFile() || !/[.](wav|mp3|aac|m4a|flac|ogg|opus|aiff?)$/i.test(path))
    throw new Error('Expected a local audio file');
  const data = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-protocol_whitelist',
      'file',
      '-ss',
      String(start),
      '-i',
      path,
      '-map',
      '0:a:0',
      '-t',
      String(duration),
      '-ar',
      String(rate),
      '-ac',
      '2',
      '-f',
      's16le',
      '-'
    ],
    { maxBuffer: frames(duration) * 4 + 65536 }
  );
  // A song excerpt plays once. Pad any shortfall instead of jumping back to the start.
  if (!data.length) throw new Error('No audio at the requested offset');
  const segment = Buffer.alloc(frames(duration) * 4);
  data.copy(segment);
  return segment;
}

async function main(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      output: { type: 'string', short: 'o' },
      export: { type: 'string' },
      music: { type: 'string' },
      scene: { type: 'string' },
      sfx: { type: 'string' },
      'music-trim': { type: 'string' },
      'sfx-trim': { type: 'string' },
      'music-file': { type: 'string' },
      start: { type: 'string' },
      help: { type: 'boolean', short: 'h' }
    }
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  if (values.export && !positionals.length && Object.keys(values).length === 1) {
    const folder = resolve(values.export);
    paths = await fetchClips(clips, root);
    mkdirSync(folder, { recursive: true });
    for (const item of clips) writeFileSync(join(folder, item.id + '.wav'), wavBytes(samples(decode(item))));
    copyFileSync(join(root, '../LICENSE'), join(folder, 'LICENSE'));
    console.log('Wrote ' + clips.length + ' WAV files to ' + folder);
    return;
  }
  const output = values.output,
    file = values['music-file'];
  if (
    values.export ||
    positionals.length !== 1 ||
    !output ||
    !/[.]wav$/i.test(output) ||
    (file && values.music !== undefined) ||
    (!file && values.start !== undefined)
  )
    throw new Error(usage);
  let original = JSON.parse(readFileSync(positionals[0], 'utf8'));
  // Only import a JS module explicitly named by the CLI caller, never a path in a score.
  if (values.scene) {
    const { SKELETON } = await import(pathToFileURL(resolve(values.scene)).href);
    if (!SKELETON) throw new Error('The selected module must export SKELETON');
    original = followScene(original, SKELETON);
  }
  const bank = file ? [...clips, { id: 'local', category: 'music' }] : clips;
  const score = arrange(original, bank, {
    music: file ? 'local' : values.music,
    sfx: values.sfx,
    musicTrim: Number(values['music-trim'] ?? 0),
    sfxTrim: Number(values['sfx-trim'] ?? 0),
    match: !!values.music
  });
  if (file && resolve(file) === resolve(output))
    throw new Error('Choose a different output from the source track');
  paths = await fetchClips(
    layersFor(score, bank).map(({ item }) => item).filter((item) => item.id !== 'local'),
    root
  );
  const data = mix(
    score,
    (item) => (item.id === 'local' ? localTrack(file, Number(values.start ?? 0), score.duration) : decode(item)),
    bank
  );
  mkdirSync(dirname(resolve(output)), { recursive: true });
  writeFileSync(output, data);
  console.log(output + ' · ' + score.duration + ' s · ' + rate + ' Hz stereo');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
