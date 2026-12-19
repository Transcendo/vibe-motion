// node export.mjs out/switch.glb
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { switchGlb } from './glb.js';

const output = process.argv[2] || 'out/switch.glb';
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, switchGlb());
console.log('Wrote', output);
