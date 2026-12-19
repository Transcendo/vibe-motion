// Single classic script for offline use, including the local Three.js renderer.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const notices = ['../LICENSE', './THREE-LICENSE.txt'].map((p) => readFileSync(file(p), 'utf8')).join('\n');
await build({
  entryPoints: [file('./embed.js')],
  outfile: file('../dist/vibe-elements.js'),
  bundle: true,
  format: 'iife',
  globalName: 'Vibe3D',
  platform: 'browser',
  minify: true,
  target: 'es2022',
  banner: { js: '/*!\n' + notices + '\n*/' }
});
