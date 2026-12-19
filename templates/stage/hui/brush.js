import { mulberry32, clamp, lerp, seg } from '../../../runtime/easing.js';
export const TAU = 2 * Math.PI,
  { cos, sin, abs, sqrt, exp, pow } = Math;
export const ease = (t) => t * t * (3 - 2 * t);
export const ramp = (t, a, b) => ease(seg(t, a, b));
export const rgba = (c, a) => 'rgba(' + c + ',' + clamp(a) + ')';
export const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',');
export function canvas(w = 1920, h = 1080) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.lineCap = g.lineJoin = 'round';
  return g;
}
export function stops(grad, list) {
  for (const [i, c] of list) grad.addColorStop(i, c);
  return grad;
}
export function dot(c, x, y, r, ink, ry = r, ang = 0) {
  c.beginPath();
  c.ellipse(x, y, r, ry, ang, 0, TAU);
  c.fillStyle = ink;
  c.fill();
}
export function path(c, points, fill, width, stroke) {
  if (points.length < 2) return;
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (width && stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
export const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export function quadratic(c, a, b, d, width, ink) {
  c.beginPath();
  c.moveTo(...a);
  c.quadraticCurveTo(...b, ...d);
  c.lineWidth = width;
  c.strokeStyle = ink;
  c.stroke();
}
export function cubic(c, a, b, d, e, width, ink) {
  c.beginPath();
  c.moveTo(...a);
  c.bezierCurveTo(...b, ...d, ...e);
  c.lineWidth = width;
  c.strokeStyle = ink;
  c.stroke();
}
const noiseBank = (() => {
  const rnd = mulberry32(681);
  return Float32Array.from({ length: 65536 }, () => rnd() * 2 - 1);
})();
export function noise(x, y = 0) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = ease(x - i),
    v = ease(y - j);
  const k = (i + j * 413) & 65535;
  return lerp(
    lerp(noiseBank[k], noiseBank[(k + 1) & 65535], u),
    lerp(noiseBank[(k + 413) & 65535], noiseBank[(k + 414) & 65535], u),
    v
  );
}
export function fbm(x, y = 0) {
  return (
    noise(x, y) +
    0.49 * noise(x * 2.12 + 11, y * 2.03) +
    0.22 * noise(x * 4.63, y * 4.81) +
    0.106 * noise(9.52 * x, 9.73 * y) +
    0.059 * noise(x * 20, y * 20)
  );
}
