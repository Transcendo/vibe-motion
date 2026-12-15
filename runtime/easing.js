/**
 * vibe-motion deterministic math, easing & seeded PRNG primitives.
 * Pure functions of t: zero wall-clock drift, identical output across browsers & headless capture.
 */

export function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Normalized progress [0, 1] of time t across window [t0, t1]. */
export function seg(t, t0, t1) {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

/** Smooth fade-in then fade-out envelope within [t0, t1]. */
export function envelope(t, t0, t1, fadeIn = 0.25, fadeOut = 0.2) {
  if (t < t0 || t > t1) return 0;
  const aIn = fadeIn > 0 ? seg(t, t0, t0 + fadeIn) : 1;
  const aOut = fadeOut > 0 ? 1 - seg(t, t1 - fadeOut, t1) : 1;
  return easeOutCubic(Math.min(aIn, aOut));
}

export function easeOutCubic(x) {
  const u = clamp(x);
  return 1 - Math.pow(1 - u, 3);
}

export function easeInOutCubic(x) {
  const u = clamp(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function easeOutQuart(x) {
  const u = clamp(x);
  return 1 - Math.pow(1 - u, 4);
}

export function easeOutExpo(x) {
  const u = clamp(x);
  return u === 1 ? 1 : 1 - Math.pow(2, -10 * u);
}

export function easeOutBack(x, overshoot = 1.70158) {
  const u = clamp(x);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + overshoot * Math.pow(u - 1, 2);
}

/** Analytic damped spring step response in [0, ~1], deterministic at any normalized progress x in [0,1]. */
export function spring(x, damping = 0.72, frequency = 12) {
  const u = clamp(x);
  if (u === 0) return 0;
  if (u === 1) return 1;
  return 1 - Math.exp(-damping * frequency * u) * Math.cos(frequency * u);
}

/** Deterministic 32-bit PRNG (Mulberry32). Never use Math.random() in seek(t) scenes. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Short aliases matching compact template ergonomics
export const eo = easeOutCubic;
export const eio = easeInOutCubic;
