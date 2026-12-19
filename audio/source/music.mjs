import { hz, sine } from './synth.mjs';

// All positions below are quarter notes. The pad, delays and drum tails wrap in synth.mjs.
function ensemble(s, bpm) {
  const beat = 60 / bpm;
  function chord(at, pitches, length, gain, bright = false) {
    pitches.forEach((note, j) => {
      const f = hz(note);
      for (const side of [-1, 1]) {
        s.voice((at + j * 0.016) * beat, length * beat, gain, side * 0.65, (t, u) => {
          const phase = f * t * (1 + side * 0.0016);
          const filter = (0.35 + (bright ? 0.72 : 0.17) * Math.cos(6.28 * u)) * Math.exp(-3 * u);
          const tone =
            sine(phase) + filter * (0.51 * sine(phase * 2) + 0.29 * sine(phase * 3) + 0.19 * sine(phase * 4));
          const shape = Math.min(1, t / (bright ? 0.012 : 0.27)) * Math.min(1, (1 - u) * 4);
          const pump = bright ? 1 - 0.84 * Math.exp(-6 * ((t / beat) % 1)) : 1;
          return tone * shape * pump;
        });
      }
    });
  }
  function bass(at, note, length = 0.7, gain = 0.54) {
    const f = hz(note);
    s.voice(at * beat, length * beat, gain, 0, (t, u) => {
      const p = t * f + 0.04 * (1 - Math.exp(-42 * t));
      const overtones = 0.48 * sine(2 * p) + 0.26 * sine(3 * p) + 0.11 * sine(4 * p);
      return (sine(p) + overtones * Math.exp(-2 * u)) * Math.min(1, 240 * t, 7 * (1 - u)) * Math.exp(-1.2 * u);
    });
  }
  function rim(at, gain = 0.47) {
    const t = at * beat;
    s.ring(t, 211, 0.048, gain * 0.55, 0, 0.38);
    s.ring(t, 414, 0.019, gain * 0.36, 0.07);
    for (const [i, p] of [-0.32, 0.3, 0].entries())
      s.band(t + 0.008 * i, 0.16, gain, p, 1100, 7300, (t) => Math.exp(-t * 29));
  }
  function hat(at, level, open = false) {
    const t = at * beat;
    s.band(t, open ? 0.24 : 0.092, level, at % 1 ? 0.29 : -0.28, 4600, 14600, (t) =>
      Math.exp(-t * (open ? 20 : 81))
    );
  }
  function marimba(at, note, level, pan) {
    const t = at * beat,
      f = hz(note);
    s.ring(t, f, 0.112, level, pan);
    s.ring(t, 4.01 * f, 0.023, level * 0.48, pan);
    s.ring(t, 9.15 * f, 0.011, level * 0.14, pan);
    s.band(t, 0.035, level * 0.49, pan, 850, 3400, (t) => Math.exp(-t * 155));
  }
  return { beat, chord, bass, rim, hat, marimba };
}

function midnight(s) {
  const { beat, chord, bass, rim, hat } = ensemble(s, 96);
  const voicings = [
    [53, 57, 60, 64],
    [53, 57, 62, 65],
    [53, 58, 62, 69],
    [52, 57, 62, 67]
  ];
  [38, 34, 31, 36].forEach((root, i) => {
    const b = i * 4;
    chord(b, voicings[i], 4.82, 0.061);
    voicings[i].forEach((pitch, j) => s.tine(beat * (b + 0.021 * j), pitch, 0.135, 0.26 * j - 0.41, 1.8, 0.64));
    bass(b + 0.02, root, 1.27);
    bass(b + 1.73, root + 12, 0.38, 0.34);
    bass(b + 2.5, root + 7, 0.87);
    bass(b + 3.57, i === 3 ? 37 : root + 12, 0.34, 0.29);
    [0, 1.72, 2.5].forEach((p, j) => s.kick((b + p) * beat, j === 1 ? 0.41 : 0.79));
    for (const p of [1.01, 3.01]) rim(b + p, 0.34);
    for (let k = 0; k < 8; k++)
      hat(b + k * 0.5 + (k % 2 ? 0.044 : 0), k % 2 ? 0.21 : 0.11, k === 7 && i % 2 === 1);
    if (i === 3) for (let k = 0; k < 3; k++) rim(b + 3.54 + k * 0.14, 0.12 + 0.05 * k);
  });
  // The little upbeat into each new bar answers the syncopated bass line.
  for (const [b, n] of [
    [0.52, 69],
    [0.85, 72],
    [1.56, 76],
    [2.33, 74],
    [3.54, 69],
    [4.07, 65],
    [5.31, 62],
    [6.52, 69],
    [7.31, 72],
    [8.06, 70],
    [9.56, 69],
    [10.31, 65],
    [11.52, 62],
    [12.25, 64],
    [13.52, 67],
    [14.31, 72],
    [15.56, 76]
  ]) {
    s.tine(beat * b, n, 0.21, 0.32 * sine(0.25 * b), 1.23, 0.65);
  }
  s.delay(beat * 0.75, 0.115);
}

function prism(s) {
  const { beat, chord, bass, rim, hat } = ensemble(s, 120);
  const chords = [
    [54, 57, 61, 64],
    [52, 57, 61, 64],
    [54, 57, 62, 66],
    [54, 59, 62, 69],
    [55, 59, 62, 66],
    [52, 57, 62, 66]
  ];
  [38, 37, 35, 31, 40, 33].forEach((root, i) => {
    const notes = chords[i],
      b = 4 * i;
    chord(b, notes, 4.15, 0.097, true);
    for (let j = 0; j < 4; j++) {
      s.kick((b + j) * beat, j ? 0.62 : 0.76);
      hat(b + j + 0.51, 0.282, true);
      if (j % 2 === 1) rim(b + j, 0.36);
      if (j !== 3 || i !== 5) bass(b + j + 0.42, root, j === 3 ? 0.31 : 0.51, 0.52);
    }
    const arp = i % 2 ? [3, 1, 0, 2, 1, 2] : [0, 2, 3, 1, 3, 2];
    [0.01, 0.75, 1.5, 2.24, 2.75, 3.51].forEach((j, k) => {
      const at = (b + j) * beat,
        note = notes[arp[k]] + 12;
      // Pair detuned, filtered saw partials. Narrow the spectrum as the note closes.
      for (const side of [-1, 1]) {
        const f = hz(note) * (1 + 0.0029 * side);
        s.voice(at + (side + 1) * 0.003, 0.68, k % 2 ? 0.085 : 0.127, 0.76 * side, (t) => {
          const p = f * t,
            e = Math.exp(-8 * t);
          const edge = 0.52 * sine(2 * p) + 0.38 * sine(3 * p) + 0.23 * sine(4 * p) + 0.17 * sine(5 * p);
          return (sine(p) + e * edge) * Math.min(1, t * 115) * e;
        });
      }
    });
    if (i === 2 || i === 5) s.band((b + 2) * beat, 1, 0.24, -0.16, 1300, 13100, (_, u) => u ** 2);
  });
  s.delay(0.1875, 0.11);
}

function iris(s) {
  const { beat, chord } = ensemble(s, 80);
  [
    [38, 50, 57, 64, 69],
    [34, 50, 53, 60, 69],
    [31, 50, 58, 65, 69],
    [33, 52, 55, 62, 64]
  ].forEach((notes, j) => {
    chord(4 * j, notes, 6, 0.067);
    s.ring(j * 3 + 0.1, hz(notes[0]), 0.76, 0.32, 0);
    for (const pan of [-0.74, 0.74]) {
      s.band(j * 3, 4.88, 0.051, pan, 300, 2300, (_, u) => Math.sin(Math.PI * u) ** 2);
    }
  });
  for (const [b, n, g] of [
    [0, 62, 1],
    [0.27, 69, 0.57],
    [1.5, 76, 0.36],
    [2.75, 74, 0.91],
    [4.52, 69, 0.84],
    [5.75, 65, 0.6],
    [6, 62, 0.44],
    [7.51, 57, 0.66],
    [8.54, 62, 0.9],
    [9.27, 69, 0.6],
    [10.5, 77, 0.56],
    [11, 74, 0.69],
    [12.25, 76, 0.72],
    [13.5, 69, 0.75],
    [14, 64, 0.48],
    [15.75, 57, 0.38]
  ]) {
    const f = hz(n),
      p = sine(b / 5) * 0.46;
    s.tine(beat * b, n, 0.33 * g, p, 2.9, 0.32);
    s.ring(beat * b, f * 3.01, 0.26, 0.061 * g, p);
    s.band(beat * b, 0.08, 0.18 * g, p, 450, 5300, (t) => Math.exp(-140 * t));
  }
  for (const [t, v] of [
    [0.375, 0.2],
    [0.5625, 0.18],
    [0.842, 0.12],
    [1.613, 0.12]
  ])
    s.delay(t, v);
}

function paper(s) {
  const { beat, bass, hat, marimba } = ensemble(s, 96);
  const voicings = [
    [60, 64, 67, 69],
    [58, 62, 65, 69],
    [57, 60, 64, 67],
    [58, 62, 67, 72]
  ];
  [41, 34, 38, 36].forEach((n, i) => {
    const b = i * 4;
    bass(b, n, 0.61, 0.41);
    bass(b + 1.52, n + 7, 0.38, 0.32);
    bass(b + 2, n + 12, 0.61, 0.38);
    bass(b + 3.34, n + 7, 0.45, 0.31);
    for (const j of [0, 2]) s.kick((b + j) * beat, 0.56, 43);
    for (let j = 0; j < 8; j++) hat(b + j * 0.5 + (j % 2 ? 0.075 : 0), 0.12 + 0.046 * (j % 3));
    for (const j of [1, 2.75, 3]) {
      s.ring((b + j) * beat, 630, 0.016, 0.27, -0.25, 0.33);
      s.band((b + j) * beat, 0.07, 0.32, 0.33, 610, 3800, (t) => Math.exp(-90 * t));
    }
    for (const j of [0.52, 1.78, 3.11])
      voicings[i].forEach((m, k) => s.tine((b + j + k * 0.027) * beat, m, 0.11, -0.45 + k * 0.3, 0.31, 0.54));
  });
  for (const [a, n] of [
    [0, 77],
    [0.75, 76],
    [1.25, 72],
    [1.75, 69],
    [2.5, 72],
    [3.71, 67],
    [4, 70],
    [5.52, 74],
    [6.28, 77],
    [7.54, 79],
    [8, 81],
    [8.77, 77],
    [9.25, 76],
    [10, 72],
    [11.56, 69],
    [12, 67],
    [13.56, 72],
    [14.31, 74],
    [15.26, 76]
  ]) {
    marimba(a, n, 0.34, 0.32 * sine(a / 3));
  }
  s.delay(beat * 0.5, 0.093);
}

const styles = {
  midnight: ['Coding · electric piano', '深夜编程 · 电钢琴'],
  prism: ['Launch · bright synths', '产品发布 · 合成器'],
  iris: ['Dreamlike · ambient', '自然科学 · 氛围'],
  paper: ['Playful · marimba', '轻喜剧 · 马林巴']
};

export const music = [
  { id: 'midnight', name: 'Midnight Build', zh: '深夜编译', bpm: 96, key: 'D minor', bars: 4, draw: midnight },
  { id: 'prism', name: 'Prism', zh: '折光', bpm: 120, key: 'D major', bars: 6, draw: prism },
  { id: 'iris', name: 'Iris', zh: '水镜', bpm: 80, key: 'D minor', bars: 4, draw: iris },
  { id: 'paper', name: 'Paper Run', zh: '纸上漫步', bpm: 96, key: 'F major', bars: 4, draw: paper }
].map((track) => ({
  ...track,
  style: styles[track.id][0],
  styleZh: styles[track.id][1],
  id: 'loop-' + track.id,
  category: 'music',
  seconds: (track.bars * 240) / track.bpm,
  hit: 0
}));
