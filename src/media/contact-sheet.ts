import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openSceneSession } from '../browser/cdp-session.js';

export interface ContactSheetOptions {
  scenePath: string;
  outPath?: string;
  times?: number[];
  cols?: number;
}

export interface ContactSheetResult {
  sheetPath: string;
  framePaths: string[];
  timestamps: number[];
}

export async function generateContactSheet(
  options: ContactSheetOptions
): Promise<ContactSheetResult> {
  const absScene = path.resolve(options.scenePath);
  const defaultOut = path.join(path.dirname(absScene), 'out', 'contact-sheet.png');
  const sheetPath = path.resolve(options.outPath || defaultOut);
  const outDir = path.dirname(sheetPath);
  fs.mkdirSync(outDir, { recursive: true });

  const session = await openSceneSession(absScene);
  try {
    const { meta } = session;
    let timestamps =
      options.times && options.times.length > 0
        ? options.times
        : meta.keyframes && meta.keyframes.length >= 4
          ? meta.keyframes.slice(0, 6)
          : Array.from({ length: 6 }, (_, i) =>
              Number((((i + 0.5) / 6) * meta.duration).toFixed(2))
            );

    // Pad or trim to a clean grid count if default 6
    timestamps = timestamps.map((t) => Math.max(0, Math.min(meta.duration, Number(t))));
    const cols = options.cols || (meta.height > meta.width ? 6 : 3);
    const rows = Math.ceil(timestamps.length / cols);

    const stem = path.basename(sheetPath, path.extname(sheetPath));
    const framePaths: string[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      const fPath = path.join(outDir, `${stem}_k${String(i + 1).padStart(2, '0')}.png`);
      const png = await session.captureFrame(timestamps[i], 'png');
      fs.writeFileSync(fPath, png);
      framePaths.push(fPath);
    }

    const thumbW = meta.height > meta.width ? 360 : 640;
    const thumbH = Math.round((thumbW * meta.height) / meta.width);

    const ff = spawnSync(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-framerate',
        '1',
        '-i',
        path.join(outDir, `${stem}_k%02d.png`),
        '-vf',
        `scale=${thumbW}:${thumbH},tile=${cols}x${rows}:padding=14:margin=14:color=0x111114`,
        '-frames:v',
        '1',
        sheetPath
      ],
      { encoding: 'utf8' }
    );

    if (ff.status !== 0) {
      throw new Error(`ffmpeg contact-sheet tile failed: ${ff.stderr || 'unknown error'}`);
    }

    return {
      sheetPath,
      framePaths,
      timestamps
    };
  } finally {
    await session.close();
  }
}
