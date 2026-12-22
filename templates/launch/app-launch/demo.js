/**
 * The screen the template opens with: Dawnlog, a made-up field notebook that listens for birds.
 * It is drawn here so the template needs no image file. Set `screen` in skeleton.js to use yours.
 */
import { mulberry32 } from '../../../runtime/easing.js';

const W = 2560;
const H = 1600;
const SANS = '"Helvetica Neue", Helvetica, Inter, "Segoe UI", Arial, sans-serif';
const INK = '#13203B';
const SOFT = '#7A7F8E';
const PAPER = '#FBF7EE';
const CARD = '#FFFFFF';
const LINE = '#E8E1D2';

/** Where the three panels are, as [x, y, width, height] in shares of the screen. */
export const PANELS = [
  [500 / W, 232 / H, 1250 / W, 700 / H],
  [1790 / W, 232 / H, 700 / W, 1298 / H],
  [500 / W, 972 / H, 1250 / W, 558 / H]
];

/** body, belly, wing, beak, and how the bird is built: size, tail length, tail angle, beak length. */
const BIRDS = [
  { name: 'Wren', note: 'Hedge, 4 m', count: 31, body: '#8A5A34', belly: '#D9B48A', wing: '#5E3A1E', beak: '#3B2A1C', size: 0.82, tail: 26, up: -1.15, bill: 20 },
  { name: 'Robin', note: 'Gatepost', count: 24, body: '#7C6A55', belly: '#F2622E', wing: '#5D4E3D', beak: '#2E2620', size: 0.95, tail: 28, up: 0.1, bill: 16 },
  { name: 'Blackbird', note: 'Orchard wall', count: 19, body: '#1D2230', belly: '#2C3346', wing: '#0E1119', beak: '#F7A81B', size: 1.0, tail: 34, up: 0.15, bill: 20 },
  { name: 'Blue tit', note: 'Nest box 2', count: 12, body: '#3E82D6', belly: '#FFD33D', wing: '#235CA8', beak: '#1D2230', size: 0.82, tail: 24, up: 0.12, bill: 12 },
  { name: 'Bullfinch', note: 'Blackthorn', count: 6, body: '#5D6B80', belly: '#EE6A62', wing: '#20283A', beak: '#1D2230', size: 1.02, tail: 28, up: 0.2, bill: 14 },
  { name: 'Greenfinch', note: 'Feeder', count: 4, body: '#6E9A3A', belly: '#C5D65B', wing: '#48702A', beak: '#E9C9A8', size: 0.98, tail: 26, up: 0.15, bill: 18 }
];

function bird(g, x, y, s, b) {
  g.save();
  g.translate(x, y);
  g.scale(s * b.size, s * b.size);
  g.fillStyle = b.wing;
  g.save();
  g.translate(-34, 4);
  g.rotate(Math.PI - b.up);
  g.beginPath();
  g.roundRect(0, -8, b.tail + 18, 16, 4);
  g.fill();
  g.restore();
  g.strokeStyle = b.beak;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-4, 34); g.lineTo(-8, 58); g.moveTo(10, 34); g.lineTo(8, 58);
  g.stroke();
  g.fillStyle = b.body;
  g.beginPath();
  g.ellipse(0, 6, 44, 34, 0.12, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(32, -22, 24, 0, 7);
  g.fill();
  // The breast is the same outline, cut by one straight line.
  g.save();
  g.beginPath();
  g.ellipse(0, 6, 44, 34, 0.12, 0, 7);
  g.arc(32, -22, 24, 0, 7);
  g.clip();
  g.fillStyle = b.belly;
  g.beginPath();
  g.moveTo(62, -18); g.lineTo(26, -10); g.lineTo(-20, 46); g.lineTo(80, 60);
  g.fill();
  g.restore();
  g.fillStyle = b.wing;
  g.beginPath();
  g.moveTo(-42, 2);
  g.quadraticCurveTo(-4, -26, 18, 0);
  g.quadraticCurveTo(-4, 26, -42, 2);
  g.fill();
  g.fillStyle = b.beak;
  g.beginPath();
  g.moveTo(52, -31); g.lineTo(54 + b.bill, -22); g.lineTo(52, -14);
  g.fill();
  g.fillStyle = '#FFFFFF';
  g.beginPath(); g.arc(39, -27, 6.5, 0, 7); g.fill();
  g.fillStyle = '#0B0E16';
  g.beginPath(); g.arc(40, -27, 4, 0, 7); g.fill();
  g.restore();
}

/** Loudness by pitch and time. Every call is a few swept partials; the colours are five flat steps. */
function spectrogram(g, x, y, w, h) {
  const cols = 230;
  const rows = 92;
  const field = new Float32Array(cols * rows);
  const random = mulberry32(512);
  const sweep = (t0, t1, f0, f1, loud, bend = 0, wide = 1.5) => {
    for (let c = Math.floor(t0 * cols); c <= t1 * cols; c++) {
      const p = (c / cols - t0) / (t1 - t0);
      if (p < 0 || p > 1 || c < 0 || c >= cols) continue;
      const f = (f0 + (f1 - f0) * p + bend * Math.sin(p * Math.PI)) * rows;
      const a = loud * Math.min(1, p * 6, (1 - p) * 6);
      for (let r = Math.max(0, Math.floor(f - 8)); r < Math.min(rows, f + 9); r++) field[r * cols + c] += a * Math.exp(-(((r - f) / wide) ** 2));
    }
  };
  // Wren: a fast rattle. Blackbird: low, slow flutes. Robin: thin notes falling from the top.
  for (let i = 0; i < 17; i++) sweep(0.03 + i * 0.0152, 0.0415 + i * 0.0152, 0.84 + 0.1 * Math.sin(i * 0.9), 0.46 + 0.14 * Math.sin(i * 0.9), 1.25, 0, 3);
  for (const [a, b, f0, f1, k] of [[0.36, 0.42, 0.18, 0.28, 0.1], [0.428, 0.475, 0.38, 0.17, 0.02], [0.485, 0.55, 0.16, 0.24, 0.13], [0.558, 0.6, 0.44, 0.2, 0]])
    for (const n of [1, 2]) sweep(a, b, f0 * n, f1 * n, n === 1 ? 1.35 : 0.55, k * n, 3.2);
  for (let i = 0; i < 9; i++) sweep(0.67 + i * 0.033, 0.694 + i * 0.033, 0.93 - (i % 4) * 0.12, 0.5 + (i % 3) * 0.14, 1.2, i % 2 ? 0.1 : -0.1, 2.6);
  const steps = ['#101A33', '#2B2A5E', '#7A2F78', '#E14F4B', '#FF9E3D', '#FFE9A8'];
  g.fillStyle = steps[0];
  g.fillRect(x, y, w, h);
  const [cw, ch] = [w / cols, h / rows];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const hum = 0.24 * Math.exp(-r / 7) + 0.08 * random();
      const v = Math.min(5, Math.floor((field[r * cols + c] + hum) * 5.2));
      if (!v) continue;
      g.fillStyle = steps[v];
      g.fillRect(x + c * cw, y + h - (r + 1) * ch, cw + 0.4, ch + 0.4);
    }
}

export function drawDemo() {
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const text = (s, x, y, size, color = INK, weight = 500, align = 'left', track = -0.02) => {
    g.font = `${weight} ${size}px ${SANS}`;
    g.letterSpacing = `${track * size}px`;
    g.textAlign = align;
    g.fillStyle = color;
    g.fillText(s, x, y);
  };
  const card = (x, y, w, h, fill = CARD) => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, h, 28);
    g.fill();
  };
  const at = (p) => [p[0] * W, p[1] * H, p[2] * W, p[3] * H];

  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);

  // Side bar
  g.fillStyle = INK;
  g.fillRect(0, 0, 430, H);
  bird(g, 92, 108, 0.92, { ...BIRDS[1], body: '#FFE9A8', wing: '#FF9E3D', belly: '#FF9E3D', beak: '#FFE9A8' });
  text('Dawnlog', 160, 122, 50, '#FFFFFF', 700, 'left', -0.035);
  [['This morning', 1], ['Life list'], ['Places'], ['Recordings'], ['Shared']].forEach(([label, on], i) => {
    const y = 236 + i * 84;
    if (on) {
      g.fillStyle = '#FF9E3D';
      g.beginPath(); g.roundRect(36, y - 8, 358, 72, 18); g.fill();
    }
    text(label, 68, y + 40, 34, on ? INK : '#B9C1D6', on ? 700 : 500);
  });
  text('Marsh recorder', 68, 1440, 30, '#FFFFFF', 600);
  text('Listening since 04:12', 68, 1486, 28, '#B9C1D6');
  g.fillStyle = '#4ED08A';
  g.beginPath(); g.arc(356, 1430, 11, 0, 7); g.fill();

  // Top line
  text('Tuesday, 05:38', 500, 126, 68, INK, 700, 'left', -0.04);
  text('Reedmere Marsh, 7°C, light mist', 500, 180, 32, SOFT);
  g.fillStyle = INK;
  g.beginPath(); g.roundRect(2214, 78, 276, 84, 42); g.fill();
  text('Share', 2352, 131, 34, '#FFFFFF', 600, 'center');

  // Panel 1: what the microphone hears
  {
    const [x, y, w, h] = at(PANELS[0]);
    card(x, y, w, h, '#101A33');
    text('Live', x + 48, y + 74, 40, '#FFFFFF', 700);
    text('0 to 12 kHz', x + w - 48, y + 74, 30, '#B9C1D6', 500, 'right');
    spectrogram(g, x + 48, y + 172, w - 96, h - 220);
    for (const [name, a, b, c] of [['Wren', 0.03, 0.29, '#FFE9A8'], ['Blackbird', 0.36, 0.6, '#FF9E3D'], ['Robin', 0.67, 0.965, '#FF8A73']]) {
      const l = x + 48 + a * (w - 96);
      const r = x + 48 + b * (w - 96);
      g.fillStyle = c;
      g.beginPath(); g.roundRect(l, y + 108, r - l, 50, 10); g.fill();
      text(name, l + 16, y + 144, 32, '#101A33', 700);
    }
  }

  // Panel 2: who was here
  {
    const [x, y, w, h] = at(PANELS[1]);
    card(x, y, w, h);
    text('Heard so far', x + 48, y + 74, 40, INK, 700);
    text('96', x + w - 48, y + 76, 44, INK, 700, 'right');
    BIRDS.forEach((b, i) => {
      const top = y + 122 + i * 194;
      g.fillStyle = LINE;
      g.fillRect(x + 48, top, w - 96, 2);
      bird(g, x + 128, top + 98, 1.12, b);
      text(b.name, x + 232, top + 86, 42, INK, 700, 'left', -0.03);
      text(b.note, x + 232, top + 130, 30, SOFT);
      text(String(b.count), x + w - 48, top + 90, 46, INK, 700, 'right', -0.03);
      const full = 172;
      g.fillStyle = '#EFE9DB';
      g.beginPath(); g.roundRect(x + w - 48 - full, top + 116, full, 14, 7); g.fill();
      g.fillStyle = b.belly;
      g.beginPath(); g.roundRect(x + w - 48 - full, top + 116, Math.max(14, (full * b.count) / 31), 14, 7); g.fill();
    });
  }

  // Panel 3: the chorus, quarter hour by quarter hour
  {
    const [x, y, w, h] = at(PANELS[2]);
    card(x, y, w, h);
    text('Dawn chorus', x + 48, y + 74, 40, INK, 700);
    text('Sunrise 05:21', x + w - 48, y + 74, 30, SOFT, 500, 'right');
    const [bx, by, bw, bh] = [x + 48, y + 128, w - 96, h - 212];
    const bars = 26;
    const random = mulberry32(77);
    const step = bw / bars;
    for (let i = 0; i < bars; i++) {
      const p = i / (bars - 1);
      const v = (0.1 + 0.9 * Math.exp(-(((p - 0.56) / 0.2) ** 2))) * (0.82 + 0.18 * random());
      const tall = v * bh;
      const cut = [0.5, 0.8, 1];
      ['#13203B', '#F2622E', '#FFC247'].forEach((c, k) => {
        const lo = (k ? cut[k - 1] : 0) * tall;
        g.fillStyle = c;
        g.fillRect(bx + i * step + 5, by + bh - cut[k] * tall, step - 10, cut[k] * tall - lo - (k ? 4 : 0));
      });
    }
    ['04:15', '05:00', '05:45', '06:30', '07:15'].forEach((s, i) => text(s, bx + (i / 4) * bw, y + h - 34, 28, SOFT, 500, i === 0 ? 'left' : i === 4 ? 'right' : 'center'));
  }
  return canvas;
}
