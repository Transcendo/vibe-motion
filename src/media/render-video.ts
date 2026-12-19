import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openSceneSession } from '../browser/cdp-session.js';
import { VerifyReport } from '../types.js';
import { verifyVideoFile } from './verify-output.js';

export interface RenderOptions {
  scenePath: string;
  outPath?: string;
  from?: number;
  to?: number;
  fps?: number;
  preview?: boolean;
  audioPath?: string;
  quiet?: boolean;
}

export async function renderSceneVideo(options: RenderOptions): Promise<VerifyReport> {
  const absScene = path.resolve(options.scenePath);
  const defaultOut = path.join(
    path.dirname(absScene),
    'out',
    options.preview ? 'preview.mp4' : 'render.mp4'
  );
  const outPath = path.resolve(options.outPath || defaultOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const session = await openSceneSession(absScene);
  const tmpOut = `${outPath}.tmp.mp4`;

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

    if (options.audioPath) {
      const absAudio = path.resolve(options.audioPath);
      if (!fs.existsSync(absAudio)) {
        throw new Error(`Audio file not found: ${absAudio}`);
      }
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

    return verifyVideoFile(outPath, {
      width: outW,
      height: outH,
      fps,
      duration: to - from
    });
  } catch (err) {
    try {
      if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
    } catch {}
    throw err;
  } finally {
    await session.close();
  }
}
