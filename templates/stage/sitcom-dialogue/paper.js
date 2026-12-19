import { mulberry32, lerp } from '../../../runtime/easing.js';

const INK = '#17122B';
const SHADE = 'rgba(23,18,43,0.22)';

/**
 * Cut-paper drawing. Every shape is a polygon with scissor facets and a hard shadow. There are three
 * cuttings of each shape; `recut(k)` picks one, so holding a pose still looks handled, not frozen.
 */
export function createPaper(ctx) {
  let cutting = 0;
  let side = 1;

  const jitter = (seed) => {
    const base = mulberry32(seed * 7919 + 13);
    const live = mulberry32(seed * 7919 + 101 + cutting * 37);
    return () => (base() - 0.5) * 1.5 + (live() - 0.5) * 0.5;
  };

  /** Fill a polygon; `lift` is how far it stands off what is behind it. */
  function cut(points, color, lift = 0) {
    const draw = () => {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
    };
    if (lift) {
      ctx.save();
      ctx.translate(lift * side, lift * 1.2);
      ctx.fillStyle = SHADE;
      draw();
      ctx.restore();
    }
    ctx.fillStyle = color;
    draw();
  }

  /** Roughen the corners of a polygon by up to `r`. */
  const rough = (seed, points, r = 3) => {
    const j = jitter(seed);
    return points.map(([x, y]) => [x + j() * r, y + j() * r]);
  };

  /** An oval cut with n snips. */
  const oval = (seed, cx, cy, rx, ry, n = 14, r = 0.035) => {
    const j = jitter(seed);
    return Array.from({ length: n }, (_, i) => {
      const a = ((i + j() * 0.25) / n) * Math.PI * 2;
      const k = 1 + j() * r;
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    });
  };

  /** A strip from a to b, tapering from width w0 to w1. */
  const strip = (seed, [ax, ay], [bx, by], w0, w1 = w0, r = 2) => {
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d;
    const ny = (bx - ax) / d;
    return rough(seed, [[ax + (nx * w0) / 2, ay + (ny * w0) / 2], [bx + (nx * w1) / 2, by + (ny * w1) / 2], [bx - (nx * w1) / 2, by - (ny * w1) / 2], [ax - (nx * w0) / 2, ay - (ny * w0) / 2]], r);
  };

  const box = (seed, x, y, w, h, r = 4) => rough(seed, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

  function inside(points, draw) {
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.clip();
    draw();
    ctx.restore();
  }

  const dark = (hex, k = 0.82) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).join(',')})`;

  /**
   * A character from the waist up. The middle of the head is (x, y) and is 200 units wide at size 1.
   * face: -1 looks left, 1 looks right.
   */
  function figure(look, pose, x, y, size, face = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size * face, size);
    side = face;
    const { skin, hair, hairColor, shirt, glasses } = look;
    const skinShade = dark(skin, 0.86);
    const lift = 9;
    const sway = pose.lean * 40;

    // Torso.
    cut(rough(1, [[-70 + sway * 0.6, 128], [72 + sway * 0.6, 128], [158, 178], [196, 330], [206, 700], [-206, 700], [-196, 330], [-158, 178]], 6), shirt, lift);
    if (hair === 'beanie') for (let i = 0; i < 6; i++) cut(box(70 + i, -190, 232 + i * 84, 380, 26, 4), look.trim ?? '#E8323C');
    if (hair !== 'beanie') {
      cut(strip(60, [-38, 168], [-44, 262], 9), '#FFFDF6');
      cut(strip(61, [38, 168], [44, 250], 9), '#FFFDF6');
    }
    cut(rough(2, [[-40 + sway, 80], [42 + sway, 80], [46 + sway * 0.5, 160], [0, 188], [-46 + sway * 0.5, 160]], 3), skinShade);

    // Head, turned about the neck.
    ctx.save();
    ctx.translate(sway + pose.dx, 90 + pose.dy);
    ctx.rotate(pose.tilt);
    ctx.translate(0, -90);

    if (hair === 'bob' || hair === 'curly') cut(oval(3, -4, 6, 132, 140, hair === 'curly' ? 11 : 16, hair === 'curly' ? 0.16 : 0.03), hairColor, lift);
    cut(oval(4, -98, 14, 22, 30, 9), skinShade, lift);
    cut(oval(5, 0, 0, 100, 120, 17, 0.03), skin, lift);

    // Eyes: white, pupil, lid. Far eye a touch smaller, so the head reads as turned.
    const eye = (seed, ex, ey, r) => {
      const ball = oval(seed, ex, ey, r * 1.02, r * lerp(0.95, 1.16, pose.wide), 12, 0.03);
      cut(ball, '#FFFFFF');
      inside(ball, () => {
        cut(oval(seed + 1, ex + 5 + pose.look[0] * r * 0.5, ey + pose.look[1] * r * 0.5, r * pose.pupil, r * pose.pupil, 10, 0.04), INK);
        const lid = pose.lid * 2.3 * r;
        if (lid > 0.5) cut(rough(seed + 2, [[ex - r * 1.4, ey - r * 1.4], [ex + r * 1.4, ey - r * 1.4], [ex + r * 1.4, ey - r * 1.2 + lid], [ex - r * 1.4, ey - r * 1.2 + lid]], 1), skinShade);
      });
    };
    eye(10, -30, -14, 27);
    eye(14, 46, -16, 25);
    if (glasses) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.lineJoin = 'miter';
      for (const [sx, ex, r] of [[18, -30, 38], [19, 48, 36]]) {
        ctx.beginPath();
        for (const [px, py] of oval(sx, ex, -14, r, r * 1.02, 10, 0.02)) ctx.lineTo(px, py);
        ctx.closePath();
        ctx.stroke();
      }
      cut(strip(20, [-68, -18], [-100, -10], 8), INK);
    }

    // Brows.
    const b = pose.brow;
    cut(strip(21, [-60, -56 - b[0] * 22 + b[1] * 14], [-6, -56 - b[0] * 22 - b[1] * 14], 13, 10), hair === 'beanie' ? INK : hairColor);
    cut(strip(22, [24, -58 - b[2] * 22 - b[3] * 14], [74, -58 - b[2] * 22 + b[3] * 14], 10, 13), hair === 'beanie' ? INK : hairColor);

    // Nose.
    cut(rough(23, [[6, 0], [30, 30], [4, 34]], 2), skinShade);

    mouth(pose.mouth);

    // Hair.
    if (hair === 'spiky') {
      const up = 1 + pose.wide * 0.45;
      cut(rough(30, [[-104, 12], [-112, -50], [-146, -78 * up], [-98, -92], [-108, -150 * up], [-58, -122], [-38, -178 * up], [-8, -128], [34, -182 * up], [46, -124], [96, -148 * up], [88, -96], [122, -84 * up], [100, -44], [84, -74], [50, -92], [26, -70], [-10, -94], [-40, -68], [-72, -80], [-84, -30]], 4), hairColor, 5);
    } else if (hair === 'beanie') {
      cut(rough(31, [[-108, -46], [-104, -104], [-70, -150], [-14, -172], [48, -164], [92, -126], [106, -72], [106, -50]], 4), hairColor, 5);
      cut(box(32, -114, -78, 228, 44, 5), dark(hairColor, 0.84), 4);
      cut(oval(33, 0, -182, 27, 25, 9, 0.1), '#FFFDF6', 4);
    } else {
      cut(rough(34, [[-104, 0], [-112, -70], [-70, -128], [0, -146], [72, -128], [112, -66], [104, 0], [84, -54], [30, -78], [-40, -62], [-84, -34]], 4), hairColor, 4);
    }
    ctx.restore();

    arms(pose, look, lift);
    ctx.restore();
    side = 1;
  }

  function mouth({ kind, open }) {
    const cx = 14;
    const cy = 66;
    if (kind === 'grin') {
      const h = 8 + open * 20;
      const shape = rough(40, [[cx - 42, cy + 2], [cx, cy + 6], [cx + 50, cy - 18], [cx + 44, cy + h * 0.7], [cx + 8, cy + h + 12], [cx - 26, cy + h * 0.8]], 1.5);
      cut(shape, '#6A0F2E');
      inside(shape, () => cut(rough(41, [[cx - 60, cy - 30], [cx + 60, cy - 30], [cx + 56, cy + 2], [cx + 2, cy + 20], [cx - 60, cy + 12]], 1), '#FFFFFF'));
      return;
    }
    if (open < 0.06) {
      const bend = kind === 'wobble' ? 8 : 0;
      cut(rough(42, [[cx - 30, cy + bend], [cx - 4, cy - 4 - bend], [cx + 34, cy + bend], [cx + 34, cy + 9 + bend], [cx - 4, cy + 6 - bend], [cx - 30, cy + 9 + bend]], 1), INK);
      return;
    }
    const w = kind === 'round' ? lerp(22, 34, open) : lerp(34, 46, open);
    const h = kind === 'round' ? lerp(14, 48, open) : lerp(8, 42, open);
    const shape = oval(43, cx, cy + h * 0.25, w, h, 12, 0.05);
    cut(shape, '#6A0F2E');
    inside(shape, () => {
      cut(oval(44, cx + 4, cy + h * 1.05, w * 0.8, h * 0.5, 9), '#FF4D5E');
      cut(box(45, cx - 60, cy + h * 0.25 - h - 12, 120, 12 + Math.min(14, h * 0.5), 1), '#FFFFFF');
    });
  }

  function arms({ arms: kind, beat }, { skin, shirt }, lift) {
    const sleeve = dark(shirt, 0.88);
    const hand = (seed, hx, hy, dir, spread) => {
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (i - 1.5) * spread + dir * 0.12;
        cut(strip(seed + i, [hx + Math.cos(a) * 18, hy + Math.sin(a) * 18], [hx + Math.cos(a) * 66, hy + Math.sin(a) * 66], 19, 15), skin);
      }
      cut(oval(seed + 5, hx, hy, 33, 36, 10), skin);
      cut(strip(seed + 6, [hx - dir * 20, hy + 8], [hx - dir * 56, hy - 18], 20, 15), skin);
    };
    if (kind === 'up') {
      for (const s of [-1, 1]) {
        const wave = beat * 16 * s;
        const elbow = [s * 262, 300];
        const wrist = [s * 226 + wave, 78 - Math.abs(wave) * 0.6];
        cut(strip(50 + s, [s * 150, 222], elbow, 92, 82), sleeve, lift);
        cut(strip(52 + s, elbow, wrist, 84, 62), shirt, lift);
        hand(80 + s * 10, wrist[0], wrist[1] - 34, s, 0.3);
      }
    } else if (kind === 'mug') {
      const elbow = [214, 420];
      const wrist = [112, 262 - beat * 10];
      cut(strip(56, [150, 232], elbow, 96, 88), sleeve, lift);
      cut(rough(57, [[40, 186], [124, 186], [118, 284], [48, 284]].map(([x, y]) => [x, y - beat * 10]), 2), '#FFFFFF', lift);
      cut(rough(58, [[42, 212], [122, 212], [120, 238], [44, 238]].map(([x, y]) => [x, y - beat * 10]), 1), '#2A3FD0');
      cut(strip(59, elbow, wrist, 86, 66), shirt, lift);
      for (let i = 0; i < 4; i++) cut(strip(90 + i, [wrist[0] + 14, wrist[1] - 44 + i * 21], [wrist[0] - 52, wrist[1] - 46 + i * 21], 19, 17), skin);
    }
  }

  return { cut, rough, oval, strip, box, figure, recut: (k) => (cutting = k), INK };
}
