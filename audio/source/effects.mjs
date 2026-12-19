import { sine, hz } from './synth.mjs';

const decay = (n) => (t) => Math.exp(-n * t);

// A mechanical switch has two contacts, with the keycap and case resonating below them.
function key(s, at, pitch, level, pan, soft = false) {
  const release = 0.042 + s.random() * 0.03;
  // The return spring is brighter and much lighter than the downstroke.
  for (const [offset, volume, scale] of [
    [0, 1, 1],
    [0.004, 0.6, 0.87],
    [release, 0.34, 1.16]
  ]) {
    const t = at + offset,
      gain = level * volume,
      f = pitch * scale;
    s.band(t, 0.044, gain * 1.28, pan, 620 * f, (soft ? 1850 : 3650) * f, decay(186));
    s.band(t, 0.026, gain * (soft ? 0.32 : 1.23), pan, 2100, 10400, decay(344));
    s.band(t, 0.067, gain * 1.38, pan, 119, 892 * f, decay(90));
    s.ring(t, f * 224, 0.012, gain * 0.31, pan, 0.39);
    s.ring(t, f * 491, 0.007, gain * 0.27, pan, 0.21);
    s.ring(t, f * 1342, 0.0038, gain * (soft ? 0.04 : 0.14), pan);
    s.ring(t + 0.0007, f * 3375, 0.0025, gain * (soft ? 0.02 : 0.14), pan);
  }
}

function bells(s, notes, spacing, length) {
  notes.forEach((note, i) => {
    const t = spacing * i,
      p = (i - (notes.length - 1) / 2) * 0.24;
    s.tine(t, note, 0.45, p, length);
    s.ring(t, hz(note) * 2.71, length * 0.061, 0.1, p);
  });
  s.delay(0.071, 0.13);
  s.delay(0.127, 0.09);
}

function wind(s, at, span, high, level, dir) {
  for (const pan of [-1, 0, 1]) {
    s.band(
      at + span * (0.13 + pan * dir * 0.13),
      span * 0.74,
      level,
      pan * 0.82,
      93,
      high * (pan === 0 ? 1 : 0.8),
      (_, u) => Math.sin(Math.PI * u) ** 3
    );
  }
}

function clink(s, t, pitch, gain, pan) {
  for (const [ratio, decayTime, amplitude] of [
    [1, 0.185, 0.27],
    [1.006, 0.206, 0.089],
    [2.68, 0.117, 0.16],
    [4.17, 0.062, 0.154],
    [5.93, 0.046, 0.08]
  ]) {
    s.ring(t, pitch * ratio, decayTime, gain * amplitude, pan);
  }
  s.band(t, 0.022, gain * 0.92, pan, 1600, 11600, decay(303));
}

export const effects = [];
function group(category) {
  return (id, name, zh, seconds, draw, hit = 0) => effects.push({ id, category, name, zh, seconds, hit, draw });
}

const code = group('code');
code('key', 'Mechanical key', '机械键', 0.16, (s) => key(s, 0, 1, 0.85, 0));
code('soft-key', 'Quiet key', '静音键', 0.16, (s) => key(s, 0, 0.82, 0.66, 0, true));
code('return', 'Return', '回车', 0.24, (s) => {
  key(s, 0, 0.68, 0.97, 0);
  key(s, 0.005, 0.82, 0.51, 0.23);
  s.ring(0.007, 145, 0.032, 0.41, 0, 0.66);
});
code('typing', 'Typing burst', '连续输入', 1.82, (s) => {
  [0, 0.084, 0.147, 0.26, 0.385, 0.448, 0.602, 0.665, 0.739, 0.816, 1.09, 1.19, 1.278, 1.34, 1.52, 1.61].forEach(
    (t) => key(s, t, 0.81 + 0.38 * s.random(), 0.46 + 0.34 * s.random(), s.random() * 0.76 - 0.38)
  );
});
code('mouse', 'Mouse click', '鼠标单击', 0.14, (s) => {
  for (const t of [0, 0.079]) {
    s.ring(t, t ? 1480 : 905, 0.0045, 0.28, 0.06);
    s.band(t, 0.024, 0.56, 0.06, 1900, 9600, decay(380));
    s.ring(t + 0.002, 4130, 0.003, 0.26, 0.15);
  }
});
code('compile', 'Build counter', '编译加速', 1.44, (s) => {
  for (let i = 0; i < 26; i++) {
    const f = i / 26,
      t = 1.3 * (1 - (1 - f) ** 1.62);
    s.band(t, 0.029, 0.55, sine(f * 2) * 0.54, 1100, 7100, decay(240));
    s.ring(t, 335 + f * 785, 0.0071, 0.19, f - 0.5, 0.14);
  }
});
code('glitch', 'Packet loss', '信号断续', 0.48, (s) => {
  for (let i = 0; i < 18; i++) {
    const f = [62, 249, 742, 98, 1175][i % 5];
    s.voice(
      i * 0.023,
      0.006 + s.random() * 0.032,
      0.24,
      sine(i / 8) * 0.77,
      (t, u) => (Math.round(3 * sine(t * f + 0.43 * sine(t * f * 2.48))) / 3) * (1 - u)
    );
    if (i % 4 === 0) s.band(i * 0.023, 0.03, 0.26, 0.25, 650, 8200, decay(120));
  }
});

const ui = group('ui');
ui('tick', 'Cursor tick', '光标轻点', 0.075, (s) => {
  s.ring(0, 1050, 0.006, 0.36, 0, 0.24);
  s.ring(0, 2200, 0.004, 0.15);
});
ui('pop', 'Pop open', '弹出', 0.21, (s) =>
  s.voice(0, 0.19, 0.43, 0, (t) => sine(680 * t - 8.5 * (1 - Math.exp(-49 * t))) * Math.exp(-35 * t))
);
ui('close', 'Fold away', '收起', 0.22, (s) => {
  s.ring(0, 238, 0.029, 0.4, 0, 4.75);
  s.band(0, 0.095, 0.12, 0.1, 170, 2900, decay(66));
});
ui('toggle', 'Toggle', '拨动开关', 0.19, (s) => {
  s.ring(0, 441, 0.008, 0.3, -0.35);
  s.ring(0.045, 882, 0.013, 0.38, 0.35);
  s.band(0.04, 0.02, 0.43, 0.3, 2100, 9500, decay(290));
});
ui('done', 'Build passed', '构建完成', 0.98, (s) => bells(s, [74, 81, 85], 0.089, 0.69));
ui('save', 'Saved', '保存成功', 0.6, (s) => bells(s, [78, 81], 0.064, 0.43));
ui('retry', 'Try again', '重试提醒', 0.59, (s) => {
  for (const [t, n] of [
    [0, 62],
    [0.155, 57]
  ]) {
    s.tine(t, n, 0.38, 0, 0.37, 0.34);
    s.ring(t, hz(n) * 0.5, 0.035, 0.22);
  }
});

const move = group('motion');
move('sweep', 'Left to right', '向右掠过', 0.52, (s) => wind(s, 0, 0.52, 3600, 0.72, 1), 0.26);
move('swish', 'Right to left', '向左轻扫', 0.3, (s) => wind(s, 0, 0.3, 6900, 0.58, -1), 0.15);
move(
  'dive',
  'Camera dive',
  '镜头俯冲',
  1.25,
  (s) => {
    wind(s, 0.02, 1.13, 1370, 1.14, 1);
    s.voice(0, 1.14, 0.17, 0, (t, u) => sine(231 * t - 84 * t * t) * Math.sin(Math.PI * u) ** 3);
    s.kick(0.65, 0.7);
  },
  0.65
);
move(
  'lift',
  'Reverse lift',
  '蓄力上升',
  1.6,
  (s) => {
    for (const p of [-0.76, 0.76]) {
      s.band(0, 1.27, 0.54, p, 283, 4300, (_, u) => u ** 2.4);
      s.voice(0, 1.27, 0.16, p, (t, u) => sine(103 * t + (89 + p) * t * t) * u ** 3);
    }
    s.kick(1.27, 0.43);
  },
  1.27
);
move('impact', 'Low impact', '低频重击', 1.45, (s) => {
  s.kick(0, 0.91, 36);
  s.ring(0.008, 49, 0.25, 0.56, 0, 1.35);
  s.ring(0.01, 99, 0.13, 0.29, 0, 1.05);
  for (const p of [-0.6, 0.6]) s.band(0.012, 0.96, 0.73, p, 90, 1200, decay(6.3));
});
move('snap', 'Quick cut', '利落切镜', 0.25, (s) => {
  for (const t of [0, 0.006, 0.011, 0.022]) s.band(t, 0.046, 0.53, 0, 740, 6600, decay(135));
  s.ring(0.004, 375, 0.027, 0.48, 0, 0.55);
});
move('lock', 'Grid lock', '网格吸附', 0.41, (s) => {
  s.kick(0, 0.54, 48);
  key(s, 0.009, 1.27, 0.73, 0.15);
  s.ring(0.012, 587.33, 0.043, 0.28, -0.17);
  s.ring(0.013, 1175, 0.052, 0.13, 0.17);
});
move(
  'shimmer',
  'Light streak',
  '流光',
  1.52,
  (s) => {
    [76, 81, 86, 88, 93, 98].forEach((m, i) => s.tine(i * 0.051, m, 0.19, -0.64 + i * 0.25, 1.04, 0.34));
    wind(s, 0, 0.94, 6310, 0.09, -1);
    s.delay(0.18, 0.21);
  },
  0.255
);

const foley = group('texture');
foley('glass', 'Crystal tap', '玻璃轻碰', 1.28, (s) => clink(s, 0, 1174.66, 0.7, 0));
foley('beads', 'Falling beads', '玻璃珠落下', 1.67, (s) => {
  [0, 0.22, 0.36, 0.455, 0.51, 0.556].forEach((t, i) =>
    clink(s, t, 880 + i * 14, 0.72 * 0.74 ** i, i * 0.21 - 0.47)
  );
});
foley('paper', 'Paper tear', '撕纸', 0.49, (s) => {
  let t = 0;
  while (t < 0.38) {
    s.band(t, 0.032, 0.26 + s.random() * 0.44, t * 3.5 - 0.67, 1350, 7600, decay(126));
    t += 0.002 + s.random() * 0.012;
  }
  s.band(0, 0.42, 0.52, 0, 184, 2350, (_, u) => Math.sin(Math.PI * u));
  for (const t of [0, 0.044, 0.109, 0.208, 0.233, 0.304, 0.386]) {
    s.ring(t, 322 + s.random() * 150, 0.012, 0.34, t - 0.26, 0.86);
    s.band(t, 0.06, 0.76, 0.4, 620, 5400, decay(155));
  }
});
foley('printer', 'Thermal feed', '小票打印', 0.92, (s) => {
  for (let i = 0; i < 41; i++) {
    const t = i * 0.021;
    s.band(t, 0.023, 0.36, 0, 450, 3500, decay(125));
    s.ring(t, 394 + (i % 4) * 15, 0.007, 0.21, 0, -0.37);
  }
  s.voice(0, 0.9, 0.049, 0, (t, u) => sine(688 * t + 0.31 * sine(t * 21)) * Math.sin(Math.PI * u) ** 0.25);
});
foley('stamp', 'Rubber stamp', '盖章', 0.45, (s) => {
  s.ring(0, 110, 0.063, 0.69, 0, 1.48);
  s.ring(0.007, 222, 0.026, 0.59, 0, 0.31);
  s.band(0.002, 0.147, 1, 0, 245, 2750, decay(43));
  s.band(0.096, 0.21, 0.35, 0.13, 1570, 6700, decay(51));
});
foley('drop', 'Single drop', '水滴', 0.61, (s) => {
  s.voice(0, 0.41, 0.38, 0.06, (t) => sine(910 * t - 10.6 * (1 - Math.exp(-37 * t))) * Math.exp(-19 * t));
  s.band(0, 0.082, 0.09, 0, 410, 2950, decay(70));
  s.delay(0.073, 0.17);
  s.delay(0.139, 0.12);
});
foley(
  'wash',
  'Ink wash',
  '水墨晕开',
  2.18,
  (s) => {
    for (const p of [-0.78, 0.78])
      s.band(0, 2.18, 0.57, p, 102, 1270, (_, u) => Math.sin(Math.PI * Math.sqrt(u)) ** 2);
    for (let i = 0; i < 126; i++) {
      const t = 0.01 + 1.83 * s.random();
      s.ring(t, 790 + 1350 * s.random(), 0.013, 0.044 * s.random(), 2 * s.random() - 1, -2.13);
    }
  },
  0.54
);
foley('grains', 'Pixel scatter', '像素散开', 1.83, (s) => {
  for (let i = 0; i < 172; i++) {
    const u = i / 172,
      n = [62, 64, 69, 74, 77, 81, 86, 88][Math.floor(s.random() * 8)];
    s.tine(u ** 1.46 * 1.62, n, 0.056 + 0.12 * (1 - u), s.random() * 2 - 1, 0.07 + 0.16 * (1 - u), 0.57);
  }
});

// Accents for diagrams and explanations. Offsets identify the moment that should
// meet the picture, including gestures with an audible lead-in.
const explain = group('explain');
explain('pencil', 'Pencil underline', '铅笔划线', 0.52, (s) => {
  for (let i = 0; i < 47; i++) {
    const b = i * 0.0094;
    s.band(b, 0.046, 0.29 + s.random() * 0.28, i / 38 - 0.58, 1400, 6300, (t) => Math.exp(-100 * t));
  }
  s.ring(0, 384, 0.022, 0.23, -0.56);
  s.band(0.431, 0.047, 0.47, 0.6, 210, 2600, decay(95));
});
explain('wood', 'Wooden tick', '木质轻敲', 0.22, (s) => {
  for (const [f, a, l] of [
    [534, 0.35, 0.022],
    [1522, 0.15, 0.013],
    [2438, 0.048, 0.016]
  ])
    s.ring(0, f, l, a, 0, 0.39);
  s.band(0, 0.032, 0.45, 0, 620, 4520, decay(174));
});
explain('abacus', 'Counting beads', '算盘计数', 0.76, (s) => {
  for (const [i, t] of [0, 0.165, 0.294, 0.398, 0.485, 0.554, 0.604].entries()) {
    const f = 345 + i * 37;
    s.ring(t, f, 0.018, 0.34, i * 0.17 - 0.5, 0.29);
    s.band(t, 0.03, 0.58, 0.12, 930, 5880, decay(167));
    s.ring(t + 0.007, f * 2.74, 0.008, 0.13, -0.29);
  }
});
explain(
  'trace',
  'Rising graph',
  '曲线上扬',
  0.85,
  (s) => {
    s.voice(0, 0.79, 0.26, 0, (t, u) => sine(246 * t + 289 * t * t) * Math.sin(Math.PI * u) ** 1.4);
    s.tine(0.68, 79, 0.21, 0.21, 0.163, 0.3);
  },
  0.68
);
explain('clock', 'Clock escapement', '秒针走动', 0.23, (s) => {
  for (const t of [0, 0.021]) {
    s.band(t, 0.056, 0.64, t === 0 ? -0.25 : 0.25, 1900, 9100, decay(172));
    s.ring(t, t === 0 ? 1140 : 1722, 0.007, 0.31, -0.1);
    s.ring(t, 342, 0.012, 0.16, 0.21);
  }
});
explain('sonar', 'Sonar echo', '回声定位', 1.48, (s) => {
  s.ring(0, 880, 0.157, 0.37, 0.11, 0.91);
  s.ring(0.003, 1760, 0.053, 0.11, -0.19);
  s.delay(0.26, 0.33);
  s.delay(0.49, 0.2);
});
explain('question', 'Open question', '抛出问题', 1.16, (s) => {
  s.tine(0, 57, 0.23, -0.19, 1.08, 0.33);
  s.tine(0.21, 64, 0.18, 0.15, 0.91, 0.41);
  s.delay(0.113, 0.14);
});
explain('answer', 'Answer bell', '答案揭晓', 1.63, (s) => {
  for (const [i, n] of [62, 69, 76, 81].entries())
    s.tine(i * 0.042, n, 0.28 - i * 0.041, -0.34 + i * 0.21, 1.42, 0.38);
  s.delay(0.182, 0.14);
});
explain(
  'bloom',
  'Slow bloom',
  '柔光扩散',
  1.94,
  (s) => {
    for (const p of [-0.8, 0.8]) {
      s.band(0, 1.86, 0.27, p, 260, 2100, (_, u) => Math.sin(u * Math.PI) ** 2);
      for (const f of [293.66, 440, 587.33])
        s.voice(0, 1.92, 0.079, p, (t, u) => sine(t * (f + p * 0.62)) * Math.sin(Math.PI * u) ** 2);
    }
  },
  0.96
);
explain('shutter', 'Frame freeze', '定格快门', 0.48, (s) => {
  for (const [t, n, v] of [
    [0, 285, 0.44],
    [0.018, 772, 0.24],
    [0.096, 216, 0.33],
    [0.146, 442, 0.27]
  ]) {
    s.band(t, 0.036, 0.84, 0.17, 418, 7620, decay(123));
    s.ring(t, n, 0.014, v, -0.2, 0.42);
  }
  wind(s, 0.142, 0.26, 3600, 0.12, 1);
});
explain('pulse', 'Double pulse', '双重脉冲', 0.74, (s) => {
  for (const [t, v] of [
    [0, 0.78],
    [0.224, 0.46]
  ]) {
    s.ring(t, 64, 0.081, v, 0, 0.92);
    s.ring(t + 0.002, 135, 0.062, v * 0.43, 0, 0.54);
    s.band(t, 0.13, 0.38, 0, 105, 670, decay(68));
  }
});
explain(
  'collapse',
  'Reverse particles',
  '粒子归位',
  1.39,
  (s) => {
    for (let i = 0; i < 81; i++) {
      const u = i / 81,
        freq = hz([62, 69, 74, 76, 81][i % 5]);
      s.ring(1.08 * (1 - (1 - u) ** 1.61), freq, 0.024, 0.025 + 0.064 * u, (s.random() * 2 - 1) * (1 - u), -0.76);
    }
    s.kick(1.08, 0.44);
    s.ring(1.08, 587, 0.055, 0.28);
  },
  1.08
);
