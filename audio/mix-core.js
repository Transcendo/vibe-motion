// Pure, sample-based mixer shared by the CLI and the browser. No Web Audio clock
// or filesystem access here. Sources are interleaved 16-bit stereo at 48 kHz.
export const rate = 48000;
export const frames = (seconds) => Math.round(seconds * rate);

const palettes = {
  original: {},
  soft: {
    key: 'soft-key',
    typing: 'typing',
    return: 'wood',
    compile: 'abacus',
    tick: 'clock',
    lock: 'wood',
    toggle: 'clock',
    pop: 'tick',
    snap: 'wood',
    glass: 'question',
    beads: 'abacus',
    shimmer: 'answer',
    lift: 'bloom',
    dive: 'bloom',
    sweep: 'pencil',
    swish: 'pencil',
    impact: 'pulse',
    grains: 'pencil',
    wash: 'bloom',
    done: 'answer',
    retry: 'question',
    save: 'wood',
    printer: 'pencil',
    stamp: 'wood'
  },
  bold: {
    key: 'key',
    'soft-key': 'key',
    return: 'stamp',
    toggle: 'shutter',
    tick: 'wood',
    pop: 'lock',
    snap: 'shutter',
    compile: 'compile',
    close: 'impact',
    retry: 'glitch',
    save: 'answer',
    glass: 'sonar',
    shimmer: 'trace',
    beads: 'collapse',
    dive: 'impact',
    sweep: 'dive',
    swish: 'sweep',
    lift: 'collapse',
    wash: 'pulse',
    lock: 'stamp',
    drop: 'answer',
    printer: 'compile',
    paper: 'swish',
    stamp: 'impact'
  },
  none: {}
};
function gain(db = 0) {
  if (!Number.isFinite(db) || !Number.isFinite(10 ** (db / 20))) throw new Error('Invalid dB gain');
  return 10 ** (db / 20);
}
function find(clips, id, music) {
  const clip = clips.find((item) => item.id === id);
  if (!clip || (clip.category === 'music') !== music)
    throw new Error('Expected a known ' + (music ? 'loop' : 'effect') + ' ID, got ' + JSON.stringify(id));
  return clip;
}

// Resolve named beats from the actual scene. Fixed times remain a portable
// fallback for standalone JSON and for events that do not follow a scene beat.
export function followScene(score, scene) {
  const cues = (score.cues ?? []).map((cue) => {
    if (!cue.beat) return { ...cue };
    const source = cue.beat.startsWith('lines.') ? scene : scene.beats;
    const t = cue.beat.split('.').reduce((o, key) => (o && Object.hasOwn(o, key) ? o[key] : undefined), source);
    if (!Number.isFinite(t) || !Number.isFinite(cue.offset ?? 0))
      throw new Error('Missing or invalid scene beat ' + cue.beat);
    return { ...cue, at: frames(t + (cue.offset ?? 0)) / rate };
  });
  return { ...score, duration: scene.duration, cues };
}

// Save plain scores so the result travels with the scene. An explicit music choice
// matches the integrated loop level to -19 LUFS before applying the user's trim.
// Omitting all choices preserves the original authored gains and IDs.
export function arrange(
  score,
  clips,
  { music = score.music, sfx = 'original', musicTrim = 0, sfxTrim = 0, match = false } = {}
) {
  if (!Object.hasOwn(palettes, sfx)) throw new Error('Unknown SFX palette ' + sfx);
  gain(musicTrim);
  gain(sfxTrim);
  const out = { duration: score.duration };
  if (music && music !== 'none') {
    const track = find(clips, music, true);
    out.music = music;
    const base =
      match && Number.isFinite(track.lufs) ? -19 - track.lufs : music === score.music ? (score.musicDb ?? -5) : -6;
    out.musicDb = Number((base + musicTrim).toFixed(3));
  }
  if (sfx !== 'none' && score.cues !== undefined) {
    if (!Array.isArray(score.cues)) throw new Error('Expected cues array');
    out.cues = score.cues.map(({ id, at, db = 0, beat, offset }) => {
      find(clips, id, false);
      gain(db);
      return {
        at,
        ...(beat ? { beat, offset } : {}),
        id: palettes[sfx][id] ?? id,
        db: db + sfxTrim + (sfx === 'soft' ? -5 : 0)
      };
    });
  }
  return out;
}

export function layersFor(score, clips) {
  const { duration, music, musicDb = -5, cues = [] } = score;
  if (!Number.isFinite(duration) || frames(duration) < 2 || frames(duration) * 4 > 0xffffffff - 36)
    throw new Error('Invalid WAV duration in seconds');
  if (!Array.isArray(cues) || (!music && !cues.length)) throw new Error('Provide music or a nonempty cues array');
  const layers = cues.map(({ id, at, db }) => {
    const item = find(clips, id, false);
    if (!Number.isFinite(at) || at < 0 || frames(at) >= frames(duration))
      throw new Error('Cue outside the scene for ' + id);
    return { item, start: frames(at) - frames(item.hit), level: gain(db), loop: false };
  });
  if (music) layers.unshift({ item: find(clips, music, true), start: 0, level: gain(musicDb), loop: true });
  return layers;
}

export function renderPCM(duration, layers, load) {
  const n = frames(duration);
  const bus = new Float32Array(n * 2);
  const cache = new Map();
  for (const { item, start, level, loop } of layers) {
    if (!cache.has(item.id)) cache.set(item.id, load(item));
    const source = cache.get(item.id);
    const length = source.length / 2;
    if (!length || !Number.isInteger(length)) throw new Error('Invalid stereo PCM for ' + item.id);
    const end = loop ? n : Math.min(n, start + length);
    for (let i = Math.max(0, start); i < end; i++) {
      const index = ((i - start) % length) * 2;
      const volume = loop ? level * Math.min(1, i / 240, (n - i - 1) / Math.min(n / 4, rate * 0.32)) : level;
      bus[i * 2] += volume * source[index];
      bus[i * 2 + 1] += volume * source[index + 1];
    }
  }
  let peak = 0;
  for (const value of bus) peak = Math.max(peak, Math.abs(value));
  if (!Number.isFinite(peak) || peak < 0.5) throw new Error('Empty or invalid mix');
  const scale = Math.min(1, 26000 / peak);
  const pcm = new Int16Array(n * 2);
  for (let i = 0; i < n; i++) {
    const volume = scale * Math.min(1, i / 24, (n - i - 1) / 384);
    pcm[i * 2] = Math.round(bus[i * 2] * volume);
    pcm[i * 2 + 1] = Math.round(bus[i * 2 + 1] * volume);
  }
  return pcm;
}

export function wavBytes(pcm) {
  const buffer = new ArrayBuffer(44 + pcm.byteLength);
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const write = (i, str) => bytes.set(new TextEncoder().encode(str), i);
  write(0, 'RIFF');
  view.setUint32(4, pcm.byteLength + 36, true);
  write(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, pcm.byteLength, true);
  for (let i = 0; i < pcm.length; i++) view.setInt16(44 + i * 2, pcm[i], true);
  return bytes;
}
