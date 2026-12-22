/**
 * Saves a scene as an MP4 inside the browser: H.264 and AAC through WebCodecs, no upload, no
 * install. Chrome on Linux has no AAC encoder, so the sound is Opus there. It steps through seek(t) like the command line does, so no frame is dropped.
 *
 * The command line stays the reference: it writes lossless stills to x264. This one is quick.
 */

const VIDEO_SCALE = 15360; // ticks a second: divides evenly by 24, 30 and 60
const stereo = { sampleRate: 48000, numberOfChannels: 2, bitrate: 192_000 };
/** The sound formats we can write, best first. `step` is the number of samples in one packet. */
const SOUND = {
  aac: { step: 1024, config: { codec: 'mp4a.40.2', ...stereo } },
  opus: { step: 960, config: { codec: 'opus', ...stereo } }
};

const videoConfig = (width, height, fps, bitrate) => ({
  // High profile, level 4.2: 1080p at 60, or the same turned upright.
  codec: 'avc1.64002a',
  width,
  height,
  framerate: fps,
  bitrate,
  latencyMode: 'quality',
  avc: { format: 'avc' }
});

/** What this browser can write: { video: true or false, audio: 'aac', 'opus' or null }. */
export async function canExport({ width = 1920, height = 1080, fps = 60 } = {}) {
  const ask = async (kind, config) => {
    try {
      return Boolean((await globalThis[kind]?.isConfigSupported(config))?.supported);
    } catch {
      return false;
    }
  };
  let audio = null;
  for (const name of Object.keys(SOUND)) if (!audio && (await ask('AudioEncoder', SOUND[name].config))) audio = name;
  return { video: await ask('VideoEncoder', videoConfig(width, height, fps, 16_000_000)), audio };
}

/* ------------------------------------------------------------------ mp4 */

const text = (s) => [...s].map((c) => c.charCodeAt(0));
const u16 = (n) => [(n >> 8) & 255, n & 255];
const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const zeros = (n) => new Array(n).fill(0);

function join(parts) {
  const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

const box = (type, ...parts) => {
  const body = join(parts);
  return join([u32(body.length + 8), text(type), body]);
};
const full = (type, version, flags, ...parts) => box(type, [version, ...u32(flags).slice(1)], ...parts);
const MATRIX = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);

/** A descriptor inside esds: tag, length, body. */
const tagged = (tag, body) => [tag, 0x80, 0x80, 0x80, body.length, ...body];

const colour = ({ primaries, transfer, matrix, fullRange } = {}) => {
  const codes = { bt709: 1, smpte170m: 6, bt470bg: 5, 'iec61966-2-1': 13 };
  return box('colr', text('nclx'), u16(codes[primaries] ?? 1), u16(codes[transfer] ?? 1), u16(codes[matrix] ?? 1), [fullRange ? 0x80 : 0]);
};

const sampleEntry = {
  video: ({ width, height, config }) =>
    box(
      'avc1', zeros(6), u16(1), zeros(16), u16(width), u16(height), u32(0x480000), u32(0x480000), zeros(4), u16(1), zeros(32), u16(24), u16(0xffff),
      box('avcC', new Uint8Array(config.description)),
      colour(config.colorSpace)
    ),
  audio: ({ config, format, skip }) => {
    const entry = [zeros(6), u16(1), zeros(8), u16(2), u16(16), zeros(4), u32(48000 * 65536)];
    if (format === 'opus') return box('Opus', ...entry, box('dOps', [0, 2], u16(skip), u32(48000), u16(0), [0]));
    const specific = tagged(5, [...new Uint8Array(config.description)]);
    const decoder = tagged(4, [0x40, 0x15, 0, 0, 0, ...u32(stereo.bitrate), ...u32(stereo.bitrate), ...specific]);
    return box('mp4a', ...entry, full('esds', 0, 0, tagged(3, [0, 0, 0, ...decoder, ...tagged(6, [2])])));
  }
};

/** Sound and picture take turns in the file, half a second at a time, so it streams well. */
function group(track) {
  const chunks = [];
  let ticks = 0;
  for (const sample of track.samples) {
    const slot = Math.floor((ticks / track.scale) * 2);
    if (chunks.at(-1)?.slot !== slot) chunks.push({ slot, samples: [], offset: 0, size: 0 });
    chunks.at(-1).samples.push(sample);
    chunks.at(-1).size += sample.data.length;
    ticks += track.step;
  }
  return chunks;
}

function trackBox(track, id, movieScale) {
  const { kind, samples, chunks, step, scale } = track;
  const video = kind === 'video';
  const length = samples.length * step;
  const shown = Math.round((track.seconds ?? length / scale) * movieScale);
  const runs = chunks.reduce((out, c, i) => (out.at(-1)?.[1] === c.samples.length ? out : [...out, [i + 1, c.samples.length]]), []);
  const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));
  return box(
    'trak',
    full('tkhd', 0, 3, zeros(8), u32(id), zeros(4), u32(shown), zeros(8), u16(0), u16(video ? 0 : 1), u16(video ? 0 : 0x100), u16(0), MATRIX, u32((video ? track.width : 0) * 65536), u32((video ? track.height : 0) * 65536)),
    // The sound starts with silence that belongs to the encoder. The edit list skips it.
    box('edts', full('elst', 0, 0, u32(1), u32(shown), u32(track.skip ?? 0), u32(0x10000))),
    box(
      'mdia',
      full('mdhd', 0, 0, zeros(8), u32(scale), u32(length), u16(0x55c4), u16(0)),
      full('hdlr', 0, 0, zeros(4), text(video ? 'vide' : 'soun'), zeros(12), text(video ? 'picture\0' : 'sound\0')),
      box(
        'minf',
        video ? full('vmhd', 0, 1, zeros(8)) : full('smhd', 0, 0, zeros(4)),
        box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))),
        box(
          'stbl',
          full('stsd', 0, 0, u32(1), sampleEntry[kind](track)),
          full('stts', 0, 0, u32(1), u32(samples.length), u32(step)),
          ...(video ? [full('stss', 0, 0, u32(keys.length), keys.flatMap(u32))] : []),
          full('stsc', 0, 0, u32(runs.length), runs.flatMap(([first, n]) => [...u32(first), ...u32(n), ...u32(1)])),
          full('stsz', 0, 0, u32(0), u32(samples.length), samples.flatMap((s) => u32(s.data.length))),
          full('stco', 0, 0, u32(chunks.length), chunks.flatMap((c) => u32(c.offset)))
        )
      )
    )
  );
}

/** Tracks in, a playable file out. The index goes first, so it starts before it has finished loading. */
export function muxMP4(tracks) {
  const movieScale = 48000;
  for (const track of tracks) track.chunks = group(track);
  const order = tracks.flatMap((t) => t.chunks).sort((a, b) => a.slot - b.slot);
  const seconds = Math.max(...tracks.map((t) => t.seconds ?? (t.samples.length * t.step) / t.scale));
  const head = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const index = () =>
    box(
      'moov',
      full('mvhd', 0, 0, zeros(8), u32(movieScale), u32(Math.round(seconds * movieScale)), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(tracks.length + 1)),
      ...tracks.map((t, i) => trackBox(t, i + 1, movieScale))
    );
  // The offsets do not change the size of the index, so one dry run gives their starting point.
  let at = head.length + index().length + 8;
  const size = order.reduce((sum, c) => sum + c.size, 8);
  for (const chunk of order) {
    chunk.offset = at;
    at += chunk.size;
  }
  return new Blob([head, index(), join([u32(size), text('mdat')]), ...order.flatMap((c) => c.samples.map((s) => s.data))], { type: 'video/mp4' });
}

/* -------------------------------------------------------------- encoders */

/**
 * Wait for `job`, but not for ever. When the browser's graphics process dies, an encoder does not
 * report an error: it never answers again.
 */
function answered(job, patience) {
  let timer;
  const silence = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new Error('The encoder stopped answering. Reload the page, or save a shorter part.')), patience);
  });
  return Promise.race([job, silence]).finally(() => clearTimeout(timer));
}

/**
 * Wrap a WebCodecs encoder: collects its output and raises its errors where we can await them.
 * `patience` is how many milliseconds it may take over one answer.
 */
function collect(Encoder, config, patience = 30_000) {
  const out = { samples: [], config: null, error: null };
  const encoder = new Encoder({
    output(chunk, meta) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      out.samples.push({ data, key: chunk.type === 'key' });
      if (meta?.decoderConfig) out.config = meta.decoderConfig;
    },
    error(e) {
      out.error = e;
      wake();
    }
  });
  // Resolves when there is room again, or when the encoder has failed.
  let wake = () => {};
  encoder.addEventListener('dequeue', () => wake());
  encoder.configure(config);
  return {
    out,
    encoder,
    async room(limit) {
      while (encoder.encodeQueueSize > limit && !out.error) await answered(new Promise((done) => (wake = done)), patience);
      if (out.error) throw out.error;
    },
    async finish() {
      await answered(encoder.flush(), patience);
      encoder.close();
      if (out.error) throw out.error;
      return out;
    }
  };
}

async function encodeSound(format, sides, frames) {
  const job = collect(AudioEncoder, SOUND[format].config);
  for (let at = 0; at < frames; at += 48000) {
    const n = Math.min(48000, frames - at);
    const data = new Float32Array(n * 2);
    sides.forEach((side, c) => data.set(side.subarray(at, at + n), c * n));
    job.encoder.encode(new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((at / 48000) * 1e6), data }));
    await job.room(8);
  }
  return job.finish();
}

/** Opus says in its header how many samples to skip: "OpusHead", version, channels, then the number. */
function opusDelay({ description }) {
  const head = description ? new Uint8Array(description.buffer ?? description, description.byteOffset ?? 0, description.byteLength) : [];
  return head.length > 11 ? head[10] + head[11] * 256 : 312;
}

/** How many samples this browser's AAC puts in front of the sound: encode one click and look for it. */
async function aacDelay() {
  const at = 9600;
  const click = new Float32Array(24000);
  for (let i = 0; i < 48; i++) click[at + i] = Math.sin((i / 48) * Math.PI) * 0.9;
  const { samples, config } = await encodeSound('aac', [click, click], click.length);
  let peak = 0;
  let where = 0;
  let count = 0;
  const decoder = new AudioDecoder({
    output(frame) {
      const side = new Float32Array(frame.numberOfFrames);
      frame.copyTo(side, { planeIndex: 0, format: 'f32-planar' });
      side.forEach((v, i) => {
        if (Math.abs(v) > peak) [peak, where] = [Math.abs(v), count + i];
      });
      count += frame.numberOfFrames;
      frame.close();
    },
    error() {}
  });
  decoder.configure(config);
  samples.forEach((s, i) => decoder.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round((i * 1024 * 1e6) / 48000), data: s.data })));
  await decoder.flush();
  decoder.close();
  return peak > 0.2 ? Math.max(0, where - at - 24) : 0;
}

/* ----------------------------------------------------------------- scene */

/** A scene that has lost the graphics card draws on without an error, and every frame is empty. */
function mustHaveCard(canvas) {
  const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  if (gl?.isContextLost()) throw new Error('The graphics card dropped this scene. Reload the page, or save it smaller.');
}

/** Let the page do other things. Not a timer: those crawl while the tab is in the background. */
const breathe = () => new Promise((done) => {
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => {
    port1.close();
    done();
  };
  port2.postMessage(0);
});

/**
 * Open a scene at full size, out of sight. Give it `src`, or `srcdoc` for a page built from a string.
 * Resolves to { window, close }.
 */
export async function openScene({ src, srcdoc }) {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;left:-20000px;top:0;width:1920px;height:1920px;border:0;pointer-events:none;';
  if (srcdoc !== undefined) frame.srcdoc = srcdoc;
  else {
    const url = new URL(src, document.baseURI);
    url.searchParams.set('capture', '1');
    frame.src = url.href;
  }
  document.body.append(frame);
  const since = performance.now();
  for (;;) {
    const w = frame.contentWindow;
    if (w?.__VIBE_ERROR__) {
      frame.remove();
      throw new Error(w.__VIBE_ERROR__);
    }
    if (w?.__VIBE_READY__) return { window: w, close: () => frame.remove() };
    if (performance.now() - since > 20_000) {
      frame.remove();
      throw new Error('The scene did not load.');
    }
    await new Promise((done) => setTimeout(done, 30));
  }
}

/**
 * Render an open scene to an MP4 Blob, all of it or the part between `from` and `to` in seconds.
 * `audio` is an AudioBuffer at 48 kHz or null. `progress` gets 0 to 1. `signal` is an AbortSignal.
 * It fails, and does not hang, when the encoder is silent for `patience` milliseconds.
 */
export async function exportMP4(scene, { audio = null, fps, from = 0, to, scale = 1, bitrate = 16_000_000, progress = () => {}, signal, patience } = {}) {
  const meta = scene.__SCENE_META__;
  const rate = fps ?? meta.fps ?? 60;
  const canvas = scene.document.querySelector('#stage canvas');
  if (!canvas) throw new Error('This scene does not draw on a canvas. Use the command line to render it.');
  const [width, height] = [meta.width, meta.height].map((n) => Math.round((n * scale) / 2) * 2);
  const small = scale === 1 ? null : new OffscreenCanvas(width, height).getContext('2d', { alpha: false });
  if (small) small.imageSmoothingQuality = 'high';
  const total = Math.max(1, Math.round(((to ?? meta.duration) - from) * rate));
  const duration = total / rate;
  const can = await canExport({ width, height, fps: rate });
  if (!can.video) throw new Error('This browser cannot write H.264. Try Chrome or Edge, or use the command line.');

  const job = collect(VideoEncoder, videoConfig(width, height, rate, bitrate), patience);
  let picture;
  try {
    for (let f = 0; f < total; f++) {
      signal?.throwIfAborted();
      scene.seek(from + f / rate);
      if (scene.__VIBE_ERROR__) throw new Error(scene.__VIBE_ERROR__);
      mustHaveCard(canvas);
      small?.drawImage(canvas, 0, 0, width, height);
      const frame = new VideoFrame(small?.canvas ?? canvas, { timestamp: Math.round((f * 1e6) / rate), duration: Math.round(1e6 / rate) });
      job.encoder.encode(frame, { keyFrame: f % (rate * 2) === 0 });
      frame.close();
      await job.room(6);
      if (f % 4 === 0) {
        progress(f / total);
        await breathe();
      }
    }
    picture = await job.finish();
    mustHaveCard(canvas);
  } catch (error) {
    if (job.encoder.state !== 'closed') job.encoder.close();
    throw error;
  }
  const tracks = [{ kind: 'video', width, height, scale: VIDEO_SCALE, step: VIDEO_SCALE / rate, samples: picture.samples, config: picture.config }];

  if (audio && can.audio) {
    const length = Math.round(duration * 48000);
    const start = Math.round(from * 48000);
    const sides = [0, 1].map((c) => {
      // Two frames of silence at the end push the last real samples out of the encoder.
      const side = new Float32Array(length + 4096);
      side.set(audio.getChannelData(Math.min(c, audio.numberOfChannels - 1)).subarray(start, start + length));
      return side;
    });
    const sound = await encodeSound(can.audio, sides, length + 4096);
    const skip = can.audio === 'opus' ? opusDelay(sound.config) : await aacDelay();
    tracks.push({ kind: 'audio', format: can.audio, scale: 48000, step: SOUND[can.audio].step, samples: sound.samples, config: sound.config, skip, seconds: duration });
  }
  progress(1);
  return Object.assign(muxMP4(tracks), { silent: tracks.length < 2 });
}

/** Hand a Blob to the browser's downloads. */
export function download(blob, name) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
