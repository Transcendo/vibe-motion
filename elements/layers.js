// Shared by the picker and the embeddable tag. All transforms are in the same
// orthographic scene. Coordinates are local units; +Z comes towards the viewer.
import catalog from './catalog.json' with { type: 'json' };
import combinations from './combinations.json' with { type: 'json' };
export { combinations };
export const findItem = (id) => catalog.find((s) => s.id === id);
const triple = (v, fallback) =>
  Array.isArray(v) && v.length === 3 && v.every(Number.isFinite) ? v.slice() : fallback.slice();

export function layer(data) {
  const s = findItem(data?.id);
  if (!s) throw new Error('Unknown element ' + data?.id);
  const layer = {
    id: s.id,
    tilt: triple(data.tilt, s.tilt),
    color: /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : '#39efdb',
    position: triple(data.position, [0, 0, 0]),
    scale: Number.isFinite(data.scale) && data.scale > 0 ? data.scale : 1,
    phase: Number.isFinite(data.phase) ? data.phase : 0,
    speed: Number.isFinite(data.speed) ? data.speed : 1
  };
  if (s.input === 'value' && Number.isFinite(data.value)) layer.value = data.value;
  if (s.input === 'levels' && Array.isArray(data.value))
    layer.value = data.value.map((v) => (Number.isFinite(v) ? v : 0));
  return layer;
}

export function parseLayers(json) {
  const data = JSON.parse(json);
  if (!Array.isArray(data) || !data.length) throw new Error('Expected a nonempty array of 3D layers');
  return data.map(layer);
}

export function combination(id) {
  const group = combinations.find((c) => c.id === id);
  if (!group) throw new Error('Unknown combination ' + id);
  return group.layers.map(layer);
}
