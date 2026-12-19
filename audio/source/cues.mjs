// Six original miniature scores. The arrangement is in quarter notes, the clocks
// and envelopes are in seconds. All oscillators start at a known phase.
import { hz, sine } from './synth.mjs';

function voices(s, bpm) {
  const beat = 60 / bpm;
  // Detuned unisons, slightly stiff partials, soft hammer noise and a soundboard.
  function felt(b, midi, vel = 0.62, len = 3, pan = 0) {
    const start = b * beat,
      f = hz(midi);
    const parts = [1, 0.51, 0.26, 0.19, 0.094, 0.061, 0.035, 0.022];
    for (let k = 1; k <= parts.length; k++) {
      const frequency = f * k * (1 + 0.000105 * k * k);
      const life = (len * beat) / (1 + 0.132 * (k - 1));
      const level = vel * parts[k - 1] * (k > 2 ? vel : 0.92);
      const drift = s.random() * 0.0013;
      s.voice(start, life, level, pan, (t, u) => {
        const hammer = Math.min(1, t * 235) * Math.min(1, (1 - u) * 9);
        const a = t * frequency;
        return (sine(a) + 0.62 * sine(a * (0.9993 - drift))) * 0.61 * hammer * Math.exp(-u * (2.85 + 0.49 * k));
      });
    }
    s.band(start, 0.067, 0.24 * vel, pan, 160, 1820, (t) => Math.exp(-79 * t));
    s.ring(start, 103, 0.04, 0.06 * vel, pan);
  }
  function bow(b, notes, length, amp, swell = false) {
    const start = b * beat;
    for (const [idx, n] of notes.entries()) {
      const f = hz(n);
      for (const dir of [-1, 1]) {
        const detune = 1 + dir * (0.00085 + s.random() * 0.0019);
        s.voice(start + idx * 0.011, beat * length, amp * 0.68, dir * 0.68, (t, u) => {
          const v = f * detune * t + 0.011 * sine(t * 4.89 + idx * 0.11) + 0.016 * sine(t * 0.54);
          const env = Math.sin(Math.PI * u) ** (swell ? 1.78 : 0.71);
          const warmth =
            sine(v) + 0.49 * sine(v * 2) + 0.28 * sine(v * 3) + 0.13 * sine(v * 4) + 0.095 * sine(v * 5);
          return warmth * env * (swell ? 0.4 + u : 1);
        });
      }
    }
  }
  function bass(b, n, d, a = 0.46) {
    const f = hz(n);
    s.voice(b * beat, d * beat, a, 0, (t, u) => {
      const p = f * t + 0.054 * (1 - Math.exp(-52 * t));
      return (
        (sine(p) + 0.49 * sine(p * 2) + 0.16 * sine(p * 3)) * Math.min(1, 84 * t, 6 * (1 - u)) * Math.exp(-1.3 * u)
      );
    });
  }
  function click(b, a, side = 0) {
    s.ring(b * beat, 701, 0.012, a, side, 0.22);
    s.band(b * beat, 0.06, a * 1.81, side, 2200, 9900, (t) => Math.exp(-126 * t));
  }
  function snare(b, a) {
    for (const [i, pan] of [0, 0.42, -0.28].entries()) {
      s.band(b * beat + 0.008 * i, 0.27, a * (0.92 - 0.17 * i), pan, 640, 11500, (t) => Math.exp(-t * 24));
    }
    s.ring(b * beat, 194, 0.054, 0.67 * a, 0, 0.66);
  }
  function hats(b, a, pan, open = false) {
    s.band(b * beat, open ? 0.22 : 0.086, a, pan, 5500, 14500, (t) => Math.exp(-t * (open ? 26 : 82)));
  }
  function riser(b, d, a) {
    for (const pan of [-0.85, 0.85]) s.band(b * beat, d * beat, a, pan, 145, 6250, (_, u) => u ** 3.1);
  }
  // Short decaying harmonic excitation. The bend settles on the written pitch.
  function pluck(b, n, a, pan, d = 1, bend = 0) {
    const f = hz(n);
    s.voice(beat * b, beat * d, a, pan, (t, u) => {
      const ph = f * t + 0.009 * sine(5.39 * t) + bend * (1 - Math.exp(-10 * t));
      const edge =
        0.41 * sine(ph * 2.001) + 0.28 * sine(ph * 3.001) + 0.17 * sine(ph * 4.009) + 0.11 * sine(ph * 6.02);
      return (sine(ph) + edge * Math.exp(-8 * u)) * Math.exp(-4.3 * u) * Math.min(1, 530 * t);
    });
    s.band(b * beat, 0.052, 0.38 * a, pan, 580, 5350, (t) => Math.exp(-139 * t));
  }
  function room(wet) {
    for (const [d, a] of [
      [0.023, 0.14],
      [0.043, 0.17],
      [0.071, 0.12],
      [0.109, 0.19],
      [0.211, 0.16],
      [0.319, 0.15],
      [0.535, 0.09]
    ])
      s.delay(d, a * wet);
  }
  return { beat, felt, bow, bass, click, snare, hats, riser, pluck, room };
}

// A glint, a question and an answer. The highest note lands twelve beats in.
function letter(s, bpm) {
  const { beat, felt, bow, bass, room } = voices(s, bpm);
  const changes = [
    [38, 53, 57, 64],
    [34, 53, 60, 62],
    [29, 53, 57, 60],
    [36, 52, 55, 62],
    [31, 50, 58, 65],
    [34, 53, 57, 62],
    [33, 52, 55, 62],
    [33, 52, 55, 61]
  ];
  changes.forEach(([root, ...c], i) => {
    const b = i * 4;
    felt(b, root, 0.48, 4.7, -0.12);
    felt(b + 0.51, root + 12, 0.23, 3, -0.36);
    felt(b + 1, c[0], 0.3, 2.1, -0.22);
    felt(b + 1.49, c[2], 0.25, 2.5, 0.24);
    felt(b + 2.51, c[1], 0.2, 1.64, 0.33);
    if (i !== 7) felt(b + 3.52, c[2], 0.18, 1.8, -0.16);
    bow(b - 0.66, c, 5.88, i === 7 ? 0.032 : 0.074);
    if (i > 0 && i < 7) bass(b, root, 3.5, 0.18);
    if (i === 2 || i === 5) bow(b, [c[1] + 12, c[0] + 12], 4.6, 0.061, true);
  });
  for (const [b, n, v] of [
    [0, 76, 0.69],
    [0.76, 74, 0.48],
    [1.25, 69, 0.36],
    [2.52, 65, 0.44],
    [3.78, 69, 0.31],
    [4.02, 72, 0.59],
    [5.51, 70, 0.35],
    [6.03, 69, 0.43],
    [7.26, 65, 0.31],
    [7.75, 67, 0.33],
    [8.01, 69, 0.56],
    [8.75, 72, 0.49],
    [9.25, 76, 0.53],
    [10.52, 74, 0.39],
    [11.55, 76, 0.48],
    [12, 79, 0.66],
    [13.53, 76, 0.41],
    [14, 72, 0.4],
    [15, 67, 0.34],
    [16.02, 70, 0.53],
    [17.25, 69, 0.4],
    [18.49, 65, 0.58],
    [19.03, 62, 0.29],
    [20, 69, 0.6],
    [21.52, 65, 0.37],
    [22, 64, 0.39],
    [23.52, 62, 0.27],
    [24, 67, 0.49],
    [24.77, 69, 0.4],
    [25.28, 74, 0.5],
    [26.5, 76, 0.4],
    [27.25, 74, 0.39],
    [28, 73, 0.55],
    [30.05, 69, 0.29]
  ]) {
    felt(b, n, v, 3.8, 0.19);
  }
  s.delay(beat * 0.75, 0.108);
  room(1.12);
}

// A mechanical ostinato that leaves a hole just before the explanation.
function orbit(s, bpm) {
  const { beat, pluck, click, bass, bow, room } = voices(s, bpm);
  const chords = [
    [38, 50, 57, 65],
    [38, 50, 58, 64],
    [34, 50, 57, 62],
    [33, 52, 55, 61],
    [31, 50, 58, 65],
    [34, 53, 57, 62],
    [38, 53, 57, 64],
    [33, 52, 55, 61]
  ];
  chords.forEach(([r, ...notes], i) => {
    const b = 4 * i;
    bow(b - 0.45, notes, 4.96, 0.056);
    bass(b, r, 2.6, 0.49);
    if (i !== 3) bass(b + 2.75, r, 0.76, 0.3);
    [0, 2, 1, 2, 0, 1, 2, 1].forEach((x, j) => {
      if ((i === 3 || i === 7) && j > 4) return;
      const p = j % 2 ? 0.42 : -0.42;
      pluck(b + j / 2, notes[x], j % 3 ? 0.21 : 0.36, p, 0.48);
      if (j % 2 === 0) click(b + j / 2, 0.095, p);
      if (i > 1 && i < 7) pluck(b + j / 2 + 0.25, notes[2 - x] + 12, 0.082, -p, 0.51);
    });
    if (i % 2 === 0) s.kick(b * beat, 0.59, 34);
    if (i === 3 || i === 6) bow(b + 0.25, [65, 69, 76], 2.61, 0.093, true);
  });
  room(0.63);
}

function horizon(s, bpm) {
  const { beat, bass, bow, snare, hats, riser, room } = voices(s, bpm);
  const notes = [
    [34, 53, 57, 62],
    [36, 55, 60, 64],
    [38, 53, 57, 64],
    [41, 57, 60, 65]
  ];
  const motif = [74, 72, 69, 65, 69, 72, 76, 74, 72, 69, 77, 76, 74, 72, 69, 67];
  for (let i = 0; i < 8; i++) {
    const b = i * 4,
      [r, ...voicing] = notes[i % 4];
    bow(b - 0.65, voicing, 5.25, 0.074);
    const drop = i >= 4;
    for (const [j, n] of voicing.entries())
      for (const side of [-1, 1]) {
        const f = hz(n) * (1 + side * (0.002 + j * 0.00094));
        s.voice(beat * b, 4 * beat, drop ? 0.115 : 0.06, side * 0.72, (t, u) => {
          const x = f * t,
            pump = 1 - 0.98 * Math.exp(-(t % beat) * 10);
          const bright = drop ? 1 : 0.36;
          return (
            (sine(x) +
              bright *
                (0.57 * sine(2 * x) +
                  0.28 * sine(3 * x) +
                  0.23 * sine(4 * x) +
                  0.16 * sine(5 * x) +
                  0.1 * sine(8 * x))) *
            pump *
            Math.min(1, 100 * t, 23 * (1 - u))
          );
        });
      }
    for (let j = 0; j < 4; j++) {
      if (i === 3 && j >= 3) continue;
      const t = b + j;
      bass(t + 0.28, r, 0.69, drop ? 0.57 : 0.34);
      if (drop || j === 0) s.kick(t * beat, drop ? 0.95 : 0.61);
      if (j % 2 && i > 0) snare(t, drop ? 0.39 : 0.22);
      hats(t + 0.49, drop ? 0.34 : 0.16, 0.18, true);
      const m = motif[t % 16] + (drop ? 12 : 0);
      s.tine(t * beat, m, 0.27, 0.11, beat * 2.31, 0.48);
      if (j % 2 === 0) s.tine((t + 0.76) * beat, m - 12, 0.12, -0.34, beat * 0.93);
    }
  }
  riser(10, 5.6, 0.32);
  for (let j = 0; j < 7; j++) snare(14 + j * 0.21, 0.08 + j * 0.044);
  riser(30, 1.98, 0.17);
  room(0.31);
}

function relay(s, bpm) {
  const { beat, bass, hats, pluck, snare, click, room } = voices(s, bpm);
  for (const [i, r] of [38, 38, 34, 36, 31, 31, 38, 33].entries()) {
    const b = i * 4;
    const chord = [
      [62, 65, 69],
      [62, 64, 69],
      [62, 65, 70],
      [60, 64, 67],
      [58, 62, 67],
      [58, 65, 69],
      [57, 62, 65],
      [57, 61, 64]
    ][i];
    for (const j of i % 2 ? [0, 0.75, 2.5] : [0, 1.76, 2.5]) s.kick((b + j) * beat, 0.86, 39);
    for (const j of [1, 3]) snare(b + j, 0.49);
    for (let j = 0; j < 16; j++) {
      if (j % 2 === 0 || i % 2) hats(b + j * 0.25, 0.09 + 0.12 * (j % 4 === 2), j % 2 ? -0.41 : 0.41);
      if (j % 3 === 2) click(b + j * 0.25, 0.05, 0.5);
    }
    bass(b + 0.07, r, 1.24, 0.64);
    bass(b + 1.45, r + 12, 0.49, 0.45);
    bass(b + 2.5, r, 0.94, 0.66);
    for (const [j, x] of [0, 0.75, 1.5, 2.25, 2.75, 3.51].entries()) {
      const n = chord[(j + i) % 3] + (i >= 4 && j % 2 ? 12 : 0);
      pluck(b + x, n, 0.26, 0.43 * sine(0.25 * j), 0.54, 0.19);
      if (j === 0 || j === 4) pluck(b + x, n - 12, 0.22, -0.29, 0.8);
    }
  }
  s.delay(beat * 0.75, 0.108);
  room(0.17);
}

function lantern(s, bpm) {
  const { beat, bow, pluck, bass, room } = voices(s, bpm);
  for (const [i, r] of [38, 35, 31, 33, 35, 38, 31, 33].entries()) {
    const b = i * 4;
    bass(b, r, 2.65, 0.34);
    bow(b - 0.7, [50, 57, 64], 5.4, 0.048);
    if (i > 0) s.ring(b * beat, 86, 0.26, 0.45, 0, 1.23);
    if (i % 2 === 0)
      for (const [j, n] of [50, 57, 59, 62, 64, 69].entries())
        pluck(b + j * 0.091, n, 0.21, j * 0.18 - 0.56, 2.38);
    if (i % 2 === 1)
      for (const [j, n] of [76, 74, 71, 69, 66].entries()) pluck(b + 2.83 + j * 0.104, n, 0.15, -0.22, 1.84);
  }
  for (const [u, n, v] of [
    [0.55, 74, 1],
    [1.5, 71, 0.6],
    [2, 69, 0.83],
    [2.75, 66, 0.57],
    [4, 64, 0.95],
    [5.5, 66, 0.61],
    [6.25, 69, 0.82],
    [7, 71, 0.88],
    [8, 76, 0.94],
    [9.52, 74, 1],
    [10.5, 71, 0.5],
    [12, 69, 0.96],
    [14, 64, 0.62],
    [15.72, 66, 0.78],
    [16, 71, 0.94],
    [17.75, 69, 0.67],
    [18.25, 66, 0.62],
    [20, 62, 1],
    [21.5, 64, 0.62],
    [22, 69, 0.74],
    [24.5, 74, 1],
    [26, 71, 0.8],
    [26.74, 69, 0.61],
    [28, 66, 0.74],
    [29, 64, 0.68],
    [30, 62, 0.48]
  ]) {
    pluck(u, n, v * 0.48, 0.1, 3.6, -1.45 * v);
    if (u === 8 || u === 16 || u === 24.5) {
      const f = hz(n);
      s.voice(
        u * beat,
        beat * 3.5,
        0.16,
        -0.47,
        (t, x) => sine(f * t + 0.074 * sine(t * 4.81)) * Math.sin(x * Math.PI) ** 1.5
      );
    }
  }
  s.delay(0.45, 0.14);
  room(0.89);
}

// Soft midrange with room between phrases for spoken words.
function margin(s, bpm) {
  const { felt, bow, bass, hats, beat, room } = voices(s, bpm);
  for (const [i, r] of [38, 34, 41, 36].entries()) {
    const b = i * 4;
    const chord = [
      [53, 57, 64],
      [53, 57, 62],
      [57, 60, 64],
      [55, 60, 62]
    ][i];
    bass(b, r, 2.85, 0.21);
    bow(b - 0.5, chord, 5.27, 0.061);
    chord.forEach((n, j) => felt(b + 0.018 * j, n, 0.235, 3, j * 0.3 - 0.3));
    felt(b + 2.56, chord[1], 0.137, 1.44, 0.1);
    for (let j = 0; j < 4; j++) hats(b + j + 0.52, 0.042, -0.3);
    s.ring(b * beat, 94, 0.12, 0.081, 0, 0.14);
  }
  room(0.9);
}

export const additions = [
  [
    'letter',
    'Light Years',
    '光年来信',
    76.8,
    'D minor',
    8,
    'Discovery · felt piano',
    '知识叙事 · 柔音钢琴',
    letter
  ],
  ['orbit', 'Proof by Night', '暗夜推演', 112.5, 'D minor', 8, 'Suspense · clockwork', '悬念推演 · 发条', orbit],
  [
    'horizon',
    'First Light',
    '破晓',
    128,
    'F major',
    8,
    'Reveal · electronic lift',
    '高燃揭晓 · 电子渐强',
    horizon
  ],
  ['relay', 'Hot Reload', '热更新', 144, 'D minor', 8, 'Fast cuts · breakbeat', '代码快剪 · 碎拍', relay],
  [
    'lantern',
    'River Lanterns',
    '河灯',
    100,
    'D major',
    8,
    'History · plucked strings',
    '人文历史 · 拨弦',
    lantern
  ],
  ['margin', 'Room to Speak', '留白', 80, 'D minor', 4, 'Voice-over · sparse keys', '旁白打底 · 稀疏琴音', margin]
].map(([id, name, zh, bpm, key, bars, style, styleZh, play]) => ({
  id: 'loop-' + id,
  name,
  zh,
  bpm,
  key,
  bars,
  style,
  styleZh,
  category: 'music',
  hit: 0,
  seconds: (bars * 240) / bpm,
  draw: (s) => play(s, bpm)
}));
