import { bootScene } from '../../../runtime/player.js';
import { createPrinter } from '../../../runtime/print.js';
import { seg, lerp } from '../../../runtime/easing.js';
import { cos, sin, exp, pow, ramp, mix } from './brush.js';
import { SKELETON as S } from './skeleton.js';
import { carp } from './carp.js';

import { bed, currents, rice, sun, shoal, surface } from './pond.js';
import { landscape } from './land.js';
const W = 1920,
  H = 1080,
  B = S.beats;
const print = createPrinter(document.querySelector('#poster'), { family: '"Songti SC",serif' });
const c = print.ctx;
const type = {
  glyph: print.line(S.title, { weight: 400, family: '"Xingkai SC","STKaiti","Songti SC",serif' }),
  credit: print.line(S.credit, {
    weight: 600,
    family: '"Avenir Next","Helvetica Neue",sans-serif',
    tracking: 0.35
  }),
  seal: S.seal.slice(0, 2).map((s) => print.line(s, { weight: 600, family: '"Libian SC","STKaiti",serif' }))
};
window.__SCENE_META__ = {
  id: 'hui',
  title: S.title,
  width: W,
  height: H,
  duration: S.duration,
  keyframes: S.keyframes,
  fps: 60,
  pack: 'stage'
};

function shot(t) {
  const orbit = ramp(t, B.turn, B.pair),
    night = ramp(t, 6.9, B.night),
    dive = pow(seg(t, B.dive, B.land), 3);
  const a =
    -0.87 + 0.247 * t + (0.71 * Math.log(1 + exp(3 * (t - 2.76)))) / 3 + 0.45 * ramp(t, 6.15, 8.8) + 1.32 * dive;
  const z =
    2.89 -
    0.54 * ramp(t, -0.6, 2.65) -
    1.33 * ramp(t, 1.86, 4.32) +
    0.11 * ramp(t, 4.65, 6.3) -
    0.41 * ramp(t, 6.3, 8.85) +
    0.37 * ramp(t, 8.9, 12.8) +
    4.8 * dive;
  const r = 298 + 55 * night + 30 * cos(0.78 * t - 0.6);
  const R = r * z;
  const cx = lerp(1040 + 340 * ramp(t, -0.82, 3.4) - R * sin(a), 960, orbit);
  const cy = lerp(440 - 74 * sin(0.82 * t) + R * cos(a) + 106 * sin(orbit * Math.PI), 540, orbit);
  return { t, a, z, r, R, cx, cy, orbit, night, dive, bend: lerp(0.22, 1.68, orbit) - night * 0.22 };
}
function draw(t) {
  const q = shot(t);
  const { cx, cy, z, a, R, night, bend } = q;
  print.clear('rgb(' + mix([247, 237, 215], [7, 21, 32], night) + ')');
  if (t >= B.land) return landscape(c, t, print, type);
  bed(c, q);
  currents(c, q);
  shoal(c, q);
  if (t > 6) sun(c, cx, cy, 236 * z * ramp(t, 6.22, B.night), night);
  for (const i of [1, 0]) {
    const angle = a + Math.PI * i;
    carp(
      c,
      t,
      cx + R * sin(angle),
      cy - R * cos(angle),
      angle,
      S.fishLength * z * (i ? 0.956 : 1),
      bend,
      i,
      night,
      i ? ramp(t, 2.3, 3.45) : 1
    );
  }
  surface(c, q);
  rice(c, 0.83);
}
window.seek = draw;
bootScene();
