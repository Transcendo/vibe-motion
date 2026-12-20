import { kit, clamp, ease } from '../kit.js';
// A 2x2 footprint moving over the nine valid positions of a 4x4 matrix.
export function kernelOffset(v) {
  const p = 8 * clamp(v),
    a = Math.floor(p),
    b = Math.min(8, a + 1);
  const xy = (k) => [Math.floor(k / 3) % 2 ? 2 - (k % 3) : k % 3, Math.floor(k / 3)];
  const [x, y] = xy(a),
    [u, w] = xy(b);
  return [0.39 * (x - 1 + (u - x) * (p - a)), 0.39 * (1 - y - (w - y) * (p - a)), 0.181];
}
export function kernel(options) {
  const { group: g, node, box, tint, lit, white, finish } = kit('kernel', options);
  const frame = node(g);
  box(frame, 0.77, 0.77, 0.013, tint(0.2));
  box(frame, 0.024, 0.74, 0.028, white, 0, 0, 0.008);
  box(frame, 0.74, 0.024, 0.028, white, 0, 0, 0.008);
  for (const side of [-1, 1]) {
    box(frame, 0.803, 0.044, 0.065, lit, 0, side * 0.38);
    box(frame, 0.044, 0.803, 0.065, lit, side * 0.38);
    for (const y of [-1, 1]) box(frame, 0.061, 0.061, 0.056, white, side * 0.195, y * 0.195, 0.033);
  }
  return finish((u, v, input) => {
    // Hold each exact 2 × 2 footprint between moves. A provided value still
    // selects a continuous point so the caller can choose a custom transition.
    const step = Math.min(u, 1 - u) * 16;
    const index = Math.floor(step);
    const auto = (index + ease((step - index - 0.35) / 0.6)) / 8;
    frame.position.set(...kernelOffset(Number.isFinite(input) ? v : auto));
  });
}
