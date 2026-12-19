import { MathUtils } from 'three';
// Entry point for an existing Three.js scene. Each part also works as a direct import.
import catalog from './catalog.json' with { type: 'json' };
import { scanRing } from './parts/scan-ring.js';
import { lockCorners } from './parts/lock-corners.js';
import { arcMeter } from './parts/arc-meter.js';
import { crosshair } from './parts/crosshair.js';
import { equalizer } from './parts/equalizer.js';
import { cellBank } from './parts/cell-bank.js';
import { chevrons } from './parts/chevrons.js';
import { dataLink } from './parts/data-link.js';
import { gimbal } from './parts/gimbal.js';
import { voxel } from './parts/voxel.js';
import { layerStack } from './parts/layer-stack.js';
import { wireGlobe } from './parts/wire-globe.js';
import { gear } from './parts/gear.js';
import { iris } from './parts/iris.js';
import { rotor } from './parts/rotor.js';
import { spring } from './parts/spring.js';
const builders = new Map([
  ['scan-ring', scanRing],
  ['lock-corners', lockCorners],
  ['arc-meter', arcMeter],
  ['crosshair', crosshair],
  ['equalizer', equalizer],
  ['cell-bank', cellBank],
  ['chevrons', chevrons],
  ['data-link', dataLink],
  ['gimbal', gimbal],
  ['voxel', voxel],
  ['layer-stack', layerStack],
  ['wire-globe', wireGlobe],
  ['gear', gear],
  ['iris', iris],
  ['rotor', rotor],
  ['spring', spring]
]);
export { catalog };
export function createPart(id, options = {}) {
  if (!builders.has(id)) throw new RangeError('Unknown element ' + id);
  return builders.get(id)(options);
}

export function place(part, { scale = 1, tilt = [0, 0, 0], position = [0, 0, 0] } = {}) {
  part.group.position.set(...position);
  part.group.rotation.set(...tilt.map(MathUtils.degToRad));
  part.group.scale.setScalar(scale);
  return part;
}
