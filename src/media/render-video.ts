import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CdpSceneSession, openSceneSession, resolveScene } from '../browser/cdp-session.js';
import { VerifyReport } from '../types.js';
import { mixToFile, mountSounds, sceneScore } from './scene-sound.js';
import { verifyVideoFile } from './verify-output.js';

export interface RenderOptions {
  scenePath: string;
  outPath?: string;
  from?: number;
  to?: number;
  fps?: number;
  preview?: boolean;
  /** A track to use in place of the scene's own score. */
  audioPath?: string;
  /** Leave the scene's own score out. */
  mute?: boolean;
  /** Lossless stills into x264, in place of Chrome's own encoder. Slower; needs ffmpeg. */
  exact?: boolean;
  quiet?: boolean;
}

/**
 * Does the canvas hold the whole picture? Compares it with a screenshot at three key frames, so a
 * scene that also draws with DOM or SVG is never exported with parts missing.
 */
async function canvasIsThePicture(session: CdpSceneSession): Promise<boolean> {
  if (!(await session.evaluate<boolean>(`document.querySelectorAll('#stage canvas').length === 1`))) return false;
  const { keyframes, duration } = session.meta;
  for (const t of [keyframes[0], keyframes[Math.floor(keyframes.length / 2)], duration * 0.93]) {
    const still = (await session.captureFrame(t, 'png')).toString('base64');
    const same = await session.evaluate<boolean>(`(async () => {
      const shot = new Image();
      shot.src = 'data:image/png;base64,${still}';
      await shot.decode();
      const read = (source) => {
        const c = new OffscreenCanvas(${session.meta.width}, ${session.meta.height}).getContext('2d', { willReadFrequently: true });
        c.drawImage(source, 0, 0, c.canvas.width, c.canvas.height);
        return c.getImageData(0, 0, c.canvas.width, c.canvas.height).data;
      };
      window.seek(${t});
      const a = read(document.querySelector('#stage canvas'));
      const b = read(shot);
      let off = 0;
      for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 24) off++;
      return off < a.length * 0.0002;
    })()`);
    if (!same) return false;
  }
  return true;
}

interface Span {
  from: number;
  to: number;
  fps: number;
  scale: number;
}

/**
 * Let Chrome encode the scene. Resolves to the sound format it wrote ('aac', 'opus' or 'none'), or to
 * null when this scene or this browser needs the exact way.
 */
async function renderInChrome(
  session: CdpSceneSession,
  outPath: string,
  { from, to, fps, scale }: Span,
  sound: { track?: boolean; score?: boolean },
  quiet: boolean
): Promise<'aac' | 'opus' | 'none' | null> {
  const { width, height } = session.meta;
  const can = await session.evaluate<{ video: boolean; audio: 'aac' | 'opus' | null }>(
    `import('/__vibe__/runtime/export.js').then((m) => m.canExport({ width: ${width}, height: ${height}, fps: ${fps} }))`
  );
  const wanted = Boolean(sound.track || sound.score);
  if (!can.video || (wanted && !can.audio)) return null;
  if (!(await canvasIsThePicture(session))) return null;

  await session.evaluate(`window.__job = { done: 0 }, (async () => {
    const { exportMP4 } = await import('/__vibe__/runtime/export.js');
    const { mixScore, loadTrack } = await import('/__vibe__/runtime/sound.js');
    let audio = null;
    if (${Boolean(sound.track)}) audio = await loadTrack('/__vibe__/track');
    else if (${Boolean(sound.score)}) {
      const score = await (await fetch('/__vibe__/score.json')).json();
      const scene = await import('/skeleton.js').then((m) => m.SKELETON, () => null);
      audio = await mixScore(score, scene, { base: '/__vibe__/sounds/' });
    }
    const film = await exportMP4(window, { audio, fps: ${fps}, from: ${from}, to: ${to}, scale: ${scale}, progress: (p) => (window.__job.done = p) });
    window.__job.bytes = new Uint8Array(await film.arrayBuffer());
  })().catch((e) => (window.__job.error = String(e?.message ?? e))), null`);

  const total = Math.round((to - from) * fps);
  for (;;) {
    const job = await session.evaluate<{ done: number; size: number; error?: string }>(
      `({ done: window.__job.done, size: window.__job.bytes?.length ?? 0, error: window.__job.error })`
    );
    if (job.error) throw new Error(job.error);
    if (!quiet) process.stderr.write(`\r[vibe-motion] rendered ${Math.round(job.done * total)}/${total} frames`);
    if (job.size) {
      if (!quiet) process.stderr.write('\n');
      const file = fs.openSync(outPath, 'w');
      try {
        const step = 6_000_000;
        for (let at = 0; at < job.size; at += step) {
          const part = await session.evaluate<string>(`new Promise((done) => {
            const reader = new FileReader();
            reader.onload = () => done(reader.result.split(',')[1]);
            reader.readAsDataURL(new Blob([window.__job.bytes.subarray(${at}, ${at + step})]));
          })`);
          fs.writeSync(file, Buffer.from(part, 'base64'));
        }
      } finally {
        fs.closeSync(file);
      }
      return wanted ? can.audio : 'none';
    }
    await new Promise((r) => setTimeout(r, 200));
  }
}

/** Opus plays in browsers, but some players and upload forms only take AAC. ffmpeg can change the sound alone. */
function opusToAac(file: string, quiet: boolean): void {
  const out = `${file}.aac.mp4`;
  const res = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
  if (res.status === 0) return fs.renameSync(out, file);
  fs.rmSync(out, { force: true });
  if (!quiet) process.stderr.write('[vibe-motion] this Chrome cannot write AAC, so the sound is Opus. Install ffmpeg to get AAC\n');
}

export async function renderSceneVideo(options: RenderOptions): Promise<VerifyReport> {
  const absScene = resolveScene(options.scenePath);
  const defaultOut = path.join(
    path.dirname(absScene),
    'out',
    options.preview ? 'preview.mp4' : 'render.mp4'
  );
  const outPath = path.resolve(options.outPath || defaultOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  if (options.audioPath && !fs.existsSync(options.audioPath)) {
    throw new Error(`Audio file not found: ${path.resolve(options.audioPath)}`);
  }
  const score = options.audioPath || options.mute ? null : sceneScore(path.dirname(absScene));
  const mounts = new Map<string, string>();
  if (options.audioPath) mounts.set('/__vibe__/track', path.resolve(options.audioPath));
  if (score) await mountSounds(score, mounts);

  const session = await openSceneSession(absScene, mounts);
  const tmpOut = `${outPath}.tmp.mp4`;
  const tmpMix = `${outPath}.tmp.wav`;

  try {
    const { meta } = session;
    const fps = options.fps || (options.preview ? 30 : meta.fps);
    const from = options.from ?? 0;
    const to = options.to ?? meta.duration;
    if (to <= from) {
      throw new Error(`Invalid time range: from=${from}, to=${to}`);
    }

    const totalFrames = Math.max(1, Math.round((to - from) * fps));
    const isPreview = Boolean(options.preview);
    const outW = isPreview ? Math.round(meta.width / 2 / 2) * 2 : meta.width;
    const outH = isPreview ? Math.round(meta.height / 2 / 2) * 2 : meta.height;

    if (!options.exact) {
      const span = { from, to, fps, scale: isPreview ? 0.5 : 1 };
      const sound = { track: Boolean(options.audioPath), score: Boolean(score) };
      const wrote = await renderInChrome(session, tmpOut, span, sound, Boolean(options.quiet));
      if (wrote) {
        if (wrote === 'opus') opusToAac(tmpOut, Boolean(options.quiet));
        fs.renameSync(tmpOut, outPath);
        const report = verifyVideoFile(outPath, { width: outW, height: outH, fps, duration: totalFrames / fps });
        return { ...report, mode: 'quick' };
      }
      if (!options.quiet) process.stderr.write('[vibe-motion] this scene or browser needs the exact renderer, which is slower\n');
    }
    if (spawnSync('ffmpeg', ['-version']).error) {
      throw new Error('This render needs ffmpeg. Install it from https://ffmpeg.org/download.html and try again.');
    }
    const track = options.audioPath ?? (score ? tmpMix : undefined);
    if (score) mixToFile(score, path.dirname(absScene), tmpMix);

    const vfChain = isPreview
      ? `scale=${outW}:${outH}:flags=bicubic,format=yuv420p`
      : 'format=yuv420p';

    const ffArgs: string[] = [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-i',
      '-'
    ];

    if (track) {
      const absAudio = path.resolve(track);
      // A single sound effect must not end the video. Trim or pad after seeking
      // the source track, using the actual length of the rounded frame count.
      const span = (totalFrames / fps).toFixed(9);
      ffArgs.push(
        '-ss', String(from), '-i', absAudio, '-map', '0:v:0', '-map', '1:a:0',
        '-af', `apad=whole_dur=${span},atrim=duration=${span}`,
        '-c:a', 'aac', '-b:a', '192k'
      );
    }

    ffArgs.push(
      '-vf',
      vfChain,
      '-c:v',
      'libx264',
      '-preset',
      isPreview ? 'veryfast' : 'medium',
      '-crf',
      isPreview ? '23' : '17',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      tmpOut
    );

    const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffStderr = '';
    ff.stderr.on('data', (chunk) => {
      ffStderr += String(chunk);
    });

    const ffDone = new Promise<number>((resolve, reject) => {
      ff.on('error', reject);
      ff.on('close', (code) => resolve(code ?? 1));
    });

    const started = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      const t = from + f / fps;
      const frameBuf = await session.captureFrame(t, isPreview ? 'jpeg' : 'png');
      if (!ff.stdin.write(frameBuf)) {
        await new Promise<void>((resolve) => ff.stdin.once('drain', () => resolve()));
      }
      if (!options.quiet && ((f + 1) % Math.max(1, fps) === 0 || f === totalFrames - 1)) {
        const elapsedSec = Math.max(0.01, (Date.now() - started) / 1000);
        const speedFps = ((f + 1) / elapsedSec).toFixed(1);
        process.stderr.write(
          `\r[vibe-motion] rendered ${f + 1}/${totalFrames} frames (${speedFps} fps)`
        );
      }
    }
    if (!options.quiet) process.stderr.write('\n');

    ff.stdin.end();
    const exitCode = await ffDone;
    if (exitCode !== 0) {
      throw new Error(`ffmpeg exited with code ${exitCode}: ${ffStderr.trim()}`);
    }

    fs.renameSync(tmpOut, outPath);

    const report = verifyVideoFile(outPath, { width: outW, height: outH, fps, duration: to - from });
    return { ...report, mode: 'exact' };
  } catch (err) {
    try {
      if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
    } catch {}
    throw err;
  } finally {
    fs.rmSync(tmpMix, { force: true });
    await session.close();
  }
}
