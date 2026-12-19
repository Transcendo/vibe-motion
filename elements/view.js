// Optional transparent overlay. Three.js applications can skip this file entirely.
import {
  Scene,
  WebGLRenderer,
  OrthographicCamera,
  DirectionalLight,
  HemisphereLight,
  PMREMGenerator,
  SRGBColorSpace
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createPart, place } from './index.js';
export { catalog, createPart } from './index.js';

export { exportGLB } from './glb.js';
export function view(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const world = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  camera.position.z = 8;
  const ar = canvas.width / canvas.height;
  camera.left = -1.23 * Math.max(1, ar);
  camera.right = -camera.left;
  camera.top = 1.23 * Math.max(1, 1 / ar);
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const lighting = pmrem.fromScene(room, 0.035);
  world.environment = lighting.texture;
  world.environmentIntensity = 1.04;
  room.dispose();
  pmrem.dispose();
  function light(color, intensity, x, y, z) {
    const l = new DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    world.add(l);
  }
  light(0xfff7e8, 2.1, -3, 5, 4);
  light(0xabdcff, 2.8, 3, 2, -2);
  light(0xbbd4ff, 0.73, -2, -3, 1);
  world.add(new HemisphereLight(0xf4f9ff, 0x799ab6, 0.5));
  const parts = new Set();
  return {
    add(id, options = {}) {
      const part = place(createPart(id, options), options);
      parts.add(part);
      world.add(part.group);
      return part;
    },
    remove(part) {
      if (parts.delete(part)) part.dispose();
    },
    seek(t, inputs) {
      for (const part of parts) if (part.group.visible) part.seek(t, inputs?.get(part));
      renderer.render(world, camera);
    },
    dispose() {
      for (const p of parts) p.dispose();
      parts.clear();
      world.environment = null;
      lighting.dispose();
      renderer.dispose();
    }
  };
}
