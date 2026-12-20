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
import { leaderPin } from './parts/leader-pin.js';
import { dimension } from './parts/dimension.js';
import { ruler } from './parts/ruler.js';
import { sectionPlane } from './parts/section-plane.js';
import { axes } from './parts/axes.js';
import { vector } from './parts/vector.js';
import { angle } from './parts/angle.js';
import { torque } from './parts/torque.js';
import { wavefront } from './parts/wavefront.js';
import { travelWave } from './parts/travel-wave.js';
import { standingWave } from './parts/standing-wave.js';
import { projectile } from './parts/projectile.js';
import { lens } from './parts/lens.js';
import { focusRays } from './parts/focus-rays.js';
import { prism } from './parts/prism.js';
import { refraction } from './parts/refraction.js';
import { nucleus } from './parts/nucleus.js';
import { orbit } from './parts/orbit.js';
import { bond } from './parts/bond.js';
import { doubleHelix } from './parts/double-helix.js';
import { matrix } from './parts/matrix.js';
import { kernel } from './parts/kernel.js';
import { neuron } from './parts/neuron.js';
import { attention } from './parts/attention.js';
const builders = new Map([
  ['leader-pin', leaderPin],
  ['dimension', dimension],
  ['ruler', ruler],
  ['section-plane', sectionPlane],
  ['axes', axes],
  ['vector', vector],
  ['angle', angle],
  ['torque', torque],
  ['wavefront', wavefront],
  ['travel-wave', travelWave],
  ['standing-wave', standingWave],
  ['projectile', projectile],
  ['lens', lens],
  ['focus-rays', focusRays],
  ['prism', prism],
  ['refraction', refraction],
  ['nucleus', nucleus],
  ['orbit', orbit],
  ['bond', bond],
  ['double-helix', doubleHelix],
  ['matrix', matrix],
  ['kernel', kernel],
  ['neuron', neuron],
  ['attention', attention],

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
