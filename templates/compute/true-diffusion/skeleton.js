/**
 * Everything you normally edit for `true-diffusion`.
 * `picture` is the data. Draw anything in it, in the five colours, and the film is computed from that.
 */
export const SKELETON = {
  duration: 12,
  keyframes: [0.4, 1.9, 4.2, 6.9, 8.2, 11.2],
  seed: 20261215,

  /** Sampler steps on the way back. Each one is a real DDIM step along the exact score. */
  steps: 48,

  /** The picture is cols x rows squares. One square is one sample. */
  grid: [320, 180],
  colors: { white: '#FFFFFF', orange: '#FF6B1A', yellow: '#FFD400', pale: '#9DB2FF', ink: '#0B0F45' },

  /** Where the film opens, in squares: something worth seeing up close. */
  focus: { x: 221, y: 29, zoom: 7 },

  /** {step}, {steps}, {total} and {moved} are filled in from the computation. */
  captions: [
    { at: 0, lines: ['A pelican', 'riding a bicycle.'] },
    { at: 2.2, lines: ['Add noise until', 'nothing is left.'] },
    { at: 4.5, lines: ['Now walk back', 'up the score.', 'Step {step} of {steps}'] },
    { at: 9.3, lines: ['Same picture.', '{moved} of {total}', 'traded places.'] }
  ],

  /** Seconds at which each part begins and ends. */
  beats: { noise: [2.1, 4.2], denoise: [4.5, 8.7], snap: 8.7, ride: 9.4 },

  picture
};

/**
 * Draw on a cols x rows canvas with nothing but flat colours. `turn` is how far the wheels have
 * gone round, in radians; it only moves once the picture is finished.
 */
function picture(ctx, c, turn) {
  const line = (color, width, ...points) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
  };
  const disc = (color, x, y, rx, ry = rx, tilt = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const rear = [150, 124];
  const front = [262, 124];
  const crank = [200, 126];
  const R = 34;
  const bob = Math.round(Math.sin(turn * 2) * 1.2);

  // Road.
  ctx.fillStyle = c.ink;
  ctx.fillRect(0, 161, 320, 19);
  ctx.fillStyle = c.yellow;
  for (let x = -60; x < 360; x += 60) ctx.fillRect(x + 60 - ((turn * R) % 60), 169, 30, 4);

  ctx.save();
  ctx.translate(-8, 0);

  // Far leg and crank.
  leg(Math.PI);

  // Wheels.
  for (const [x, y] of [rear, front]) {
    for (let s = 0; s < 5; s++) {
      const a = turn + (s * Math.PI) / 5;
      line(c.pale, 1.6, [x - R * Math.cos(a), y - R * Math.sin(a)], [x + R * Math.cos(a), y + R * Math.sin(a)]);
    }
    ctx.strokeStyle = c.yellow;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.stroke();
    disc(c.yellow, x, y, 5);
  }

  // Frame, fork and bars.
  const seat = [184, 94];
  const head = [243, 88];
  line(c.yellow, 5.5, rear, crank, head, seat, rear);
  line(c.yellow, 5.5, [182, 88], crank);
  line(c.yellow, 5.5, front, head, [239, 74], [252, 72]);
  line(c.ink, 6, [172, 88], [194, 88]);

  // Bird: tail, body, neck, head.
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = c.white;
  ctx.beginPath();
  ctx.moveTo(160, 54);
  ctx.lineTo(128, 70);
  ctx.lineTo(134, 76);
  ctx.lineTo(128, 82);
  ctx.lineTo(168, 84);
  ctx.fill();
  disc(c.white, 186, 64, 36, 24, -0.18);
  ctx.strokeStyle = c.white;
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(206, 60);
  ctx.bezierCurveTo(236, 58, 208, 34, 232, 28);
  ctx.stroke();
  disc(c.white, 235, 28, 13, 12);
  line(c.white, 3, [226, 20], [214, 14]);
  line(c.white, 3, [224, 25], [211, 22]);

  // Bill and pouch.
  ctx.fillStyle = c.orange;
  ctx.beginPath();
  ctx.moveTo(244, 22);
  ctx.lineTo(312, 42);
  ctx.quadraticCurveTo(314, 46, 309, 46);
  ctx.bezierCurveTo(296, 62, 262, 70, 244, 36);
  ctx.fill();
  line(c.ink, 1.8, [246, 31], [309, 45]);
  disc(c.ink, 239, 25, 3.4);
  ctx.restore();

  // Near leg, then the wing that holds the bars.
  leg(0);
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = c.pale;
  ctx.beginPath();
  ctx.moveTo(164, 54);
  ctx.bezierCurveTo(186, 40, 212, 50, 222, 64);
  ctx.lineTo(250, 70 - bob);
  ctx.lineTo(250, 77 - bob);
  ctx.lineTo(214, 78);
  ctx.bezierCurveTo(196, 86, 172, 78, 164, 54);
  ctx.fill();
  line(c.ink, 1.8, [180, 62], [204, 72]);
  line(c.ink, 1.8, [184, 55], [214, 68]);
  ctx.restore();
  ctx.restore();

  /** A leg of two straight bones from the hip to its pedal. */
  function leg(offset) {
    const a = turn + offset + 0.5;
    const hip = [192, 84 + bob];
    const foot = [crank[0] + 12 * Math.cos(a), crank[1] + 12 * Math.sin(a)];
    const near = offset === 0;
    line(near ? c.white : c.pale, 3.4, crank, foot);
    const dx = foot[0] - hip[0];
    const dy = foot[1] - hip[1];
    const d = Math.hypot(dx, dy);
    const bone = 30;
    const up = Math.sqrt(Math.max(0, bone * bone - (d * d) / 4));
    const knee = [hip[0] + dx / 2 + (dy / d) * up, hip[1] + dy / 2 - (dx / d) * up];
    line(c.orange, near ? 6 : 5, hip, knee, foot);
    ctx.fillStyle = c.orange;
    ctx.beginPath();
    ctx.moveTo(foot[0] - 4, foot[1] - 1);
    ctx.lineTo(foot[0] + 13, foot[1] + 5);
    ctx.lineTo(foot[0] - 3, foot[1] + 5);
    ctx.fill();
  }
}
