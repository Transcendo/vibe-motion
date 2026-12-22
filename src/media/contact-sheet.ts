import fs from 'node:fs';
import path from 'node:path';
import { openSceneSession, resolveScene } from '../browser/cdp-session.js';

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
  const absScene = resolveScene(options.scenePath);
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

    // Chrome puts the stills together too, so a sheet needs nothing but Chrome.
    const pad = 14;
    await session.evaluate(`window.__sheet = Object.assign(document.createElement('canvas'), {
      width: ${cols * (thumbW + pad) + pad}, height: ${rows * (thumbH + pad) + pad}
    }).getContext('2d'), window.__sheet.fillStyle = '#111114', window.__sheet.imageSmoothingQuality = 'high',
    window.__sheet.fillRect(0, 0, 1e4, 1e4), null`);
    for (let i = 0; i < framePaths.length; i++) {
      const png = fs.readFileSync(framePaths[i]).toString('base64');
      const x = pad + (i % cols) * (thumbW + pad);
      const y = pad + Math.floor(i / cols) * (thumbH + pad);
      await session.evaluate(`(async () => {
        const still = new Image();
        still.src = 'data:image/png;base64,${png}';
        await still.decode();
        window.__sheet.drawImage(still, ${x}, ${y}, ${thumbW}, ${thumbH});
      })()`);
    }
    const sheet = await session.evaluate<string>(`window.__sheet.canvas.toDataURL('image/png').split(',')[1]`);
    fs.writeFileSync(sheetPath, Buffer.from(sheet, 'base64'));

    return {
      sheetPath,
      framePaths,
      timestamps
    };
  } finally {
    await session.close();
  }
}
