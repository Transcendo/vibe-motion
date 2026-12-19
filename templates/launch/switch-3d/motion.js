import { clamp, lerp, seg } from '../../../runtime/easing.js';

const rad = Math.PI / 180;
const ease = (u) => u * u * u * (10 + u * (-15 + 6 * u));

/** Five moving assemblies. The two ends of the wire stay on their seats
 * during a press. Only the pitch changes, never the wire diameter. */
export function shot(t, { beats: b, duration, travel, spread, tilt }) {
  const move = (start, end) => ease(seg(t, start, end));
  const pulse = (at) => move(at, at + 0.18) - move(at + 0.26, at + 0.58);
  const push = clamp(travel, 0, 1.6) * (pulse(b.press) + pulse(b.return - 0.42));
  const gap = clamp(spread, 0.9, 1.25);
  const lift = move(b.lift, b.open) - move(b.return, duration);
  const open = (delay) =>
    gap *
    (move(b.open + delay, b.open + 1.65 + delay) -
      move(b.close + 0.72 * (0.34 - delay), b.return - 0.32 + 0.72 * (0.34 - delay)));
  const release = open(0.12);
  const offsets = {
    base: 0,
    coil: 6.3 * open(0.34),
    slider: 17.8 * open(0.22) - push,
    cover: 31.3 * release,
    cap: 39.6 * open(0) - push
  };
  // A relaxed spring is longer, with dead turns at both ends.
  const extension = 6.4 * open(0.28) - push;
  const wide = move(b.open - 0.2, b.open + 1.52) - move(b.close + 0.41, b.return);
  const macro = move(b.macro, b.macro + 0.79) - move(b.close - 1.41, b.close - 0.47);
  const track = move(b.macro + 0.35, b.close - 1.08);
  const pan = move(b.lift - 0.9, b.return + 0.92);
  const angle = -24 + 360 * pan + 30 * Math.sin(pan * Math.PI * 2) - 12 * Math.sin(pan * Math.PI * 4);
  const elevation = 58 - 28 * lift - 11 * wide + 4 * Math.sin(2 * Math.PI * pan);
  const roll = -9 * (1 - lift) + wide * (tilt + 2 * Math.sin(2 * Math.PI * pan)) - macro * 25;
  const span = lerp(32 - 3 * lift + (18 + 25 * (gap - 1)) * wide + 19 * wide * (1 - wide), 14.8, macro);
  const focus = lerp(9.6 - 4.3 * lift + offsets.cap * 0.5 + 2.72 * wide, lerp(11.4, 23.4, track) * gap, macro);
  const neighbours = [];
  // A wave travelling through the adjacent rows opens the shot and closes the loop.
  if (lift < 1) {
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++) {
        const r = Math.hypot(i, j);
        if (!r) continue;
        const k = ease(clamp(lift * 1.38 - 0.07 * r));
        if (k >= 1) continue;
        const pitch = 19.1 + (10 * k) / (1.06 - k);
        neighbours.push([i * pitch, -5 * k - 2.5 * pulse(b.press + 0.08 * r), j * pitch]);
      }
  }
  return {
    offsets,
    extension,
    neighbours,
    span,
    focus,
    lift,
    wide,
    macro,
    azimuth: angle * rad,
    elevation: elevation * rad,
    roll: roll * rad
  };
}
