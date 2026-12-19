import { exportGLB } from './glb.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from './index.js';
import { combination, combinations } from './layers.js';

// Three's binary exporter reads two Blobs with the web FileReader API.
if (typeof FileReader === 'undefined')
  globalThis.FileReader = class {
    async readAsArrayBuffer(blob) {
      this.result = await blob.arrayBuffer();
      this.onloadend();
    }
  };

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] || 'out/elements');
  mkdirSync(dir, { recursive: true });
  const sets = process.argv.includes('--combinations');
  for (const item of sets ? combinations : catalog) {
    const spec = sets ? combination(item.id).map((row) => ({ id: row.id, options: row })) : item.id;
    const bytes = await exportGLB(spec);
    writeFileSync(join(dir, item.id + '.glb'), bytes);
    console.log(item.id, Math.round(bytes.length / 1024), 'KB');
  }
}
