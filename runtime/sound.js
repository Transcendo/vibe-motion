/**
 * Plays a score in the browser with the mixer the command line uses. The clips a score names are
 * fetched when they are first needed; nothing else is loaded.
 */
import { followScene, layersFor, rate, renderPCM } from './mix-core.js';

export const SOUNDS = 'https://transcendo.github.io/vibe-motion/audio/';

const catalogs = new Map();
const clips = new Map();
let decoder = null;

/** Fetch once; a failure is forgotten, so the next try can succeed. */
function once(store, key, load) {
  if (!store.has(key)) {
    const job = load();
    job.catch(() => store.delete(key));
    store.set(key, job);
  }
  return store.get(key);
}

const get = async (url) => {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`${url}: ${reply.status}`);
  return reply;
};

/** Any audio file the browser can play, as an AudioBuffer at 48 kHz. */
export async function loadTrack(url) {
  decoder ??= new OfflineAudioContext(2, 1, rate);
  return decoder.decodeAudioData(await (await get(url)).arrayBuffer());
}

/** Interleaved 16-bit stereo, as the mixer expects. */
async function decode(url) {
  const buffer = await loadTrack(url);
  const sides = [0, buffer.numberOfChannels - 1].map((c) => buffer.getChannelData(c));
  const pcm = new Int16Array(buffer.length * 2);
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-32768, Math.min(32767, Math.round(sides[i & 1][i >> 1] * 32768)));
  return pcm;
}

/** Mix `score` to an AudioBuffer. Cues that name a beat follow `skeleton`. */
export async function mixScore(score, skeleton, { base = SOUNDS } = {}) {
  const url = (file) => new URL(file, new URL(base, document.baseURI)).href;
  const catalog = await once(catalogs, url('catalog.json'), async () => (await get(url('catalog.json'))).json());
  const timed = skeleton ? followScene(score, skeleton) : score;
  const layers = layersFor(timed, catalog.clips);
  const loaded = new Map();
  await Promise.all(layers.map(async ({ item }) => loaded.set(item.id, await once(clips, url(item.file), () => decode(url(item.file))))));
  const pcm = renderPCM(timed.duration, layers, (item) => loaded.get(item.id));
  const out = new AudioBuffer({ numberOfChannels: 2, length: pcm.length / 2, sampleRate: rate });
  for (const c of [0, 1]) {
    const side = out.getChannelData(c);
    for (let i = 0; i < side.length; i++) side[i] = pcm[2 * i + c] / 32768;
  }
  return out;
}
