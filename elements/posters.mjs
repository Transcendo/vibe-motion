// npm run build first. Reuse the local Chrome capture harness and export the
// actual canvas alpha; a page screenshot would bake in an opaque background.
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { openSceneSession } from '../dist/browser/cdp-session.js';
import catalog from './catalog.json' with { type: 'json' };

import combinations from './combinations.json' with { type: 'json' };
const target = resolve(process.argv[2] || 'out/elements');
const filter = new Set(process.argv.slice(3));
const sets = filter.delete('--combinations');
const items = (sets ? combinations : catalog).filter((s) => !filter.size || filter.has(s.id));
if (filter.size && items.length !== filter.size) throw Error('Unknown element name');
mkdirSync(target, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'vibe-3d-'));
try {
  copyFileSync(new URL('../dist/vibe-elements.js', import.meta.url), join(tmp, 'kit.js'));
  const html = join(tmp, 'preview.html');
  writeFileSync(
    html,
    `<!doctype html><canvas width="720" height="720"></canvas>
    <script src="./kit.js"></script><script>
    const canvas=document.querySelector('canvas'),studio=Vibe3D.view(canvas);
    window.poster=(spec)=>{
      const parts=spec.layers ? Vibe3D.combination(spec.id).map(d=>studio.add(d.id,d))
        : [studio.add(spec.id,{tilt:spec.tilt})];
      studio.seek(spec.poster);
      const png=canvas.toDataURL('image/png').split(',')[1];
      parts.forEach(p=>studio.remove(p));
      return png;
    };
    window.__VIBE_READY__=true;
    </script>`
  );
  const session = await openSceneSession(html);
  try {
    for (const item of items) {
      const png = await session.evaluate('window.poster(' + JSON.stringify(item) + ')');
      writeFileSync(join(target, item.id + '.png'), Buffer.from(png, 'base64'));
    }
    console.log(items.length + ' transparent PNGs in ' + target);
  } finally {
    await session.close();
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
