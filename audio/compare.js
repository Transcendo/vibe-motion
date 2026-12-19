import { arrange, followScene, frames, layersFor, rate, renderPCM, wavBytes } from './mix-core.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let zh = (params.get('lang') || navigator.language).startsWith('zh');
const tr = (en, cn) => (zh ? cn : en);
const name = (s) => tr(s.name, s.zh);
const templates = {
  'true-diffusion': ['compute', 'letter', 'orbit', 'horizon'],
  hui: ['stage', 'lantern', 'letter', 'iris'],
  'switch-3d': ['launch', 'orbit', 'prism', 'relay'],
  'terminal-cli': ['launch', 'relay', 'midnight', 'orbit'],
  'keynote-glass': ['launch', 'horizon', 'prism', 'margin'],
  'swiss-grid': ['launch', 'orbit', 'relay', 'lantern'],
  'receipt-ticker': ['pulse', 'paper', 'lantern', 'prism'],
  'sitcom-dialogue': ['stage', 'margin', 'paper', 'iris']
};
const profiles = {
  original: ['Original', '原版'],
  soft: ['Soft', '轻柔'],
  bold: ['Punchy', '冲击'],
  none: ['Off', '关闭']
};
const bank = [...sounds, { id: 'local', category: 'music', name: 'Local file', zh: '本机音频' }];
const tracks = sounds.filter((c) => c.bpm),
  effects = sounds.filter((c) => !c.bpm);
const presets = {},
  cache = new Map();
let scene,
  score,
  slots,
  index = 0,
  epoch = 0,
  sceneEpoch = 0,
  loaded = false,
  pristine = true;
let audio,
  node,
  playing = false,
  pending = false,
  position = 0,
  origin = 0,
  repeat = true,
  raf;
const slot = () => slots[index];
const db = (n) => (n > 0 ? '+' : '') + n + ' dB';
const status = (text) => ($('status').textContent = text);
const option = (value, title) => new Option(title, value);
function context() {
  if (!audio) audio = new AudioContext({ sampleRate: rate });
  return audio;
}
const decoder = new OfflineAudioContext(2, 1, rate);
function stereo(buffer, offset = 0, length = buffer.length) {
  const l = buffer.getChannelData(0),
    r = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : l;
  // Chromium maps the positive half of signed PCM16 to 0…1 using 32767.
  // Some other decoders use 32768 for both signs. Pick the closest grid for FLAC.
  let positive = 32768;
  for (let i = offset; i < Math.min(offset + length, l.length); i++) {
    if (l[i] < 0.015 || l[i] >= 1) continue;
    const error = (k) => Math.abs(l[i] * k - Math.round(l[i] * k));
    if (error(32767) < 0.003) positive = 32767;
    break;
  }
  const quantize = (v) => Math.max(-32768, Math.min(32767, Math.round(v * (v > 0 ? positive : 32768))));
  const pcm = new Int16Array(length * 2);
  for (let i = 0; i < Math.min(length, l.length - offset); i++) {
    pcm[2 * i] = quantize(l[i + offset]);
    pcm[2 * i + 1] = quantize(r[i + offset]);
  }
  return pcm;
}
function read(clip) {
  if (!cache.has(clip.id)) {
    const result = fetch(clip.file)
      .then((r) => {
        if (!r.ok) throw Error(clip.file + ' · HTTP ' + r.status);
        return r.arrayBuffer();
      })
      .then((bytes) => decoder.decodeAudioData(bytes))
      .then((buffer) => stereo(buffer))
      .catch((e) => {
        cache.delete(clip.id);
        throw e;
      });
    cache.set(clip.id, result);
  }
  return cache.get(clip.id);
}
function settings() {
  const current = slot();
  const recipe = arrange(score, bank, { ...current, match: true });
  if (recipe.cues)
    recipe.cues = recipe.cues.map((cue, i) => {
      const edit = current.changes[i];
      const out = { ...cue, ...edit };
      if (edit?.db !== undefined) out.db = edit.db + current.sfxTrim;
      return out;
    });
  return recipe;
}
function audible(part = 'both') {
  const recipe = settings();
  if (part === 'sfx') delete recipe.music;
  if (part === 'music') delete recipe.cues;
  if (recipe.cues) recipe.cues = recipe.cues.filter((c) => c.id !== 'none');
  if (!recipe.music) delete recipe.musicDb;
  return recipe;
}
async function prepare(recipe) {
  if (!recipe.music && !recipe.cues?.length) return new Int16Array(frames(recipe.duration) * 2);
  const { file, start } = slot();
  const layers = layersFor(recipe, bank);
  const loaded = new Map();
  await Promise.all(
    layers.map(async ({ item }) => {
      if (item.id === 'local') {
        if (!file || !Number.isFinite(start) || start < 0 || start >= file.buffer.duration)
          throw Error(tr('Pick a start time inside the file.', '请在音频时长范围内选择起点。'));
        loaded.set(item.id, stereo(file.buffer, frames(start), frames(recipe.duration)));
      } else loaded.set(item.id, await read(item));
    })
  );
  return renderPCM(recipe.duration, layers, (c) => loaded.get(c.id));
}

function paint() {
  const frame = $('sceneFrame').contentWindow;
  if (frame?.__VIBE_READY__) frame.seek(pristine ? score.duration * 0.16 : position);
  $('time').textContent = position.toFixed(2) + ' / ' + score.duration.toFixed(2);
  $('seek').value = position;
}
function transport() {
  const label = pending ? tr('Cancel', '取消') : playing ? tr('Pause', '暂停') : tr('Play', '播放');
  $('play').setAttribute('aria-label', label);
  $('canvasBtn').setAttribute('aria-label', label);
  $('play').innerHTML =
    '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="' +
    (pending ? 'M4 4H16V16H4Z' : playing ? 'M4 3H8V17H4ZM12 3H16V17H12Z' : 'M4 2L18 10L4 18Z') +
    '"/></svg>';
}
function stop() {
  epoch++;
  cancelAnimationFrame(raf);
  if (node) {
    const t = audio.currentTime;
    node.gain.gain.cancelScheduledValues(t);
    node.gain.gain.setTargetAtTime(0, t, 0.004);
    node.source.stop(t + 0.024);
    node = null;
  }
  pending = false;
  playing = false;
  transport();
  status('');
}
function tick() {
  if (!playing) return;
  position = Math.max(0, audio.currentTime - origin);
  if (position >= score.duration) {
    if (repeat) position %= score.duration;
    else {
      position = score.duration;
      stop();
      paint();
      return;
    }
  }
  paint();
  raf = requestAnimationFrame(tick);
}
async function play() {
  if (!score) return;
  stop();
  if (position >= score.duration) position = 0;
  pristine = false;
  const ticket = epoch;
  pending = true;
  transport();
  status(tr('Preparing audio…', '正在准备音轨…'));
  try {
    const ctx = context();
    const [, pcm] = await Promise.all([ctx.resume(), prepare(audible())]);
    if (ticket !== epoch) return;
    const buffer = ctx.createBuffer(2, pcm.length / 2, rate);
    for (let k = 0; k < 2; k++) {
      const data = buffer.getChannelData(k);
      for (let i = 0; i < data.length; i++) data[i] = pcm[2 * i + k] / 32768;
    }
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = repeat;
    source.connect(gain).connect(ctx.destination);
    const now = ctx.currentTime;
    if (position > 0.001) {
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + 0.012);
    }
    node = { source, gain };
    origin = now - position;
    source.start(now, position);
    pending = false;
    playing = true;
    transport();
    status('');
    tick();
  } catch (e) {
    if (ticket === epoch) {
      stop();
      status(e.message);
    }
  }
}
function seek(t) {
  if (!score || !loaded) return;
  const run = playing || pending;
  pristine = false;
  stop();
  position = Math.max(0, Math.min(t, score.duration));
  paint();
  if (run) play();
}
function change(refresh = true) {
  const run = playing || pending;
  stop();
  if (refresh) controls();
  else exportsState();
  if (run) play();
}
function exportsState() {
  const recipe = audible();
  const silent = !recipe.music && !recipe.cues?.length;
  $('save').disabled = silent;
  $('score').disabled = silent || recipe.music === 'local';
  $('bgOnly').disabled = !recipe.music;
  $('fxOnly').disabled = !recipe.cues?.length;
}
function drawCues() {
  const cues = settings().cues || [];
  $('cues').replaceChildren();
  $('editor').hidden = !cues.length;
  for (const [i, cue] of cues.entries()) {
    const row = document.createElement('div');
    row.className = 'cue';
    const time = document.createElement('button'),
      list = document.createElement('select');
    time.textContent = cue.at.toFixed(2) + ' s';
    time.title = tr('Listen from just before this accent', '从此处重音前开始听');
    time.onclick = () => {
      stop();
      pristine = false;
      const hit = effects.find((s) => s.id === cue.id)?.hit || 0;
      position = Math.max(0, cue.at - hit - 0.28);
      paint();
      play();
    };
    list.append(option('none', tr('Muted', '静音')), ...effects.map((s) => option(s.id, name(s))));
    list.value = cue.id;
    list.setAttribute('aria-label', time.textContent + ' SFX');
    const level = document.createElement('input'),
      out = document.createElement('output');
    level.type = 'range';
    level.min = -54;
    level.max = 18;
    level.step = 1;
    level.value = cue.db;
    level.setAttribute('aria-label', time.textContent + ' dB');
    out.textContent = db(cue.db);
    const reset = document.createElement('button');
    reset.textContent = tr('Reset', '还原');
    reset.onclick = () => {
      delete slot().changes[i];
      change();
    };
    list.onchange = () => {
      slot().changes[i] = { ...slot().changes[i], id: list.value };
      change();
    };
    level.oninput = () => {
      out.textContent = db(+level.value);
    };
    level.onchange = () => {
      slot().changes[i] = { ...slot().changes[i], db: +level.value - slot().sfxTrim };
      change(false);
    };
    row.append(time, list, level, out, reset);
    $('cues').append(row);
  }
}
function controls() {
  const current = slot();
  for (const [i, b] of Array.from($('slots').children).entries()) {
    const track = bank.find((t) => t.id === slots[i].music);
    b.lastChild.textContent = track ? name(track) : tr('SFX only', '纯音效');
    b.setAttribute('aria-pressed', i === index);
  }
  $('music').replaceChildren(...tracks.map((t) => option(t.id, name(t) + '  ·  ' + t.bpm + ' BPM')));
  if (current.file) $('music').append(option('local', current.file.name));
  $('music').append(option('none', tr('No music · platform track later', '无配乐 · 发布时再选歌')));
  $('music').value = current.music;
  const track = tracks.find((c) => c.id === current.music);
  const local = current.music === 'local';
  $('tags').textContent = track
    ? tr(track.style, track.styleZh) + '  ·  ' + track.key
    : local
      ? tr('Local playback only. The file stays on this device.', '文件仅在本机处理，不会上传。')
      : tr('Keep just the timed effects.', '保留动作音效，方便到平台再配歌。');
  $('fileControls').hidden = !local;
  if (local) {
    $('start').value = current.start;
    $('fileInfo').textContent = tr('Plays once. Use WAV export.', '只播放一次，选用 WAV 导出。');
  }
  for (const kind of ['music', 'sfx']) {
    const el = $(kind + 'Gain');
    el.value = current[kind + 'Trim'];
    el.disabled = current[kind] === 'none';
    el.nextElementSibling.textContent = db(+el.value);
  }
  for (const b of $('profiles').children) b.setAttribute('aria-pressed', b.dataset.id === current.sfx);
  drawCues();
  exportsState();
}
function defaultSlot(i) {
  return {
    music: 'loop-' + templates[scene][i + 1],
    sfx: 'original',
    musicTrim: 0,
    sfxTrim: 0,
    changes: {},
    start: 0
  };
}
async function switchScene(id) {
  stop();
  const ticket = ++sceneEpoch;
  score = null;
  slots = null;
  loaded = false;
  scene = id;
  $('seek').disabled = true;
  $('sceneFrame').onload = () => {
    if (ticket !== sceneEpoch) return;
    const w = $('sceneFrame').contentWindow;
    if (!w.__VIBE_READY__ || !w.seek) {
      status(tr('Scene unavailable. Reload to retry.', '场景不可用，请重新加载。'));
      return;
    }
    loaded = true;
    if (score) ready();
  };
  $('scene').value = id;
  $('play').disabled = true;
  $('sceneFrame').src = '../templates/' + templates[id][0] + '/' + id + '/index.html?embed=1&paused=1';
  $('settings').inert = true;
  $('editor').hidden = true;
  $('slots').inert = true;
  status(tr('Loading scene…', '加载场景…'));
  try {
    const result = await fetch('scores/' + id + '.json');
    if (!result.ok) throw Error(id + ' · HTTP ' + result.status);
    const { SKELETON } = await import('../templates/' + templates[id][0] + '/' + id + '/skeleton.js');
    const next = followScene(await result.json(), SKELETON);
    if (ticket !== sceneEpoch) return;
    score = next;
    slots = presets[id] ??= [0, 1, 2].map(defaultSlot);
    index = 0;
    position = 0;
    pristine = true;
    $('seek').max = score.duration;
    if (loaded) ready();
  } catch (e) {
    if (ticket === sceneEpoch) status(e.message);
  }
}
function ready() {
  controls();
  paint();
  $('slots').inert = false;
  $('settings').inert = false;
  $('play').disabled = false;
  $('seek').disabled = false;
  status('');
}
function download(bytes, type, filename) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function save(part) {
  const recipe = audible(part),
    label = scene + '-' + 'ABC'[index] + '-' + part;
  try {
    if (part === 'score') download(JSON.stringify(recipe, null, 2) + '\n', 'application/json', label + '.json');
    else {
      status(tr('Mixing…', '混音中…'));
      const pcm = await prepare(recipe);
      download(wavBytes(pcm), 'audio/wav', label + '.wav');
    }
    status(tr('Saved ', '已导出 ') + label + (part === 'score' ? '.json' : '.wav'));
  } catch (e) {
    status(e.message);
  }
}
function language() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  const translations = {
    title: ['Sound check', '音画试配'],
    library: ['Sound library ↗', '声音素材库 ↗'],
    lang: ['中文', 'English'],
    hint: [
      'Switch versions at the same frame. Each remembers your choices.',
      '同一画面切换三版声音，每版独立保留调整。'
    ],
    sceneLabel: ['Scene', '模板'],
    musicLabel: ['Music', '背景音乐'],
    sfxLabel: ['Effects', '动作音效'],
    fileBtn: ['Choose a local track', '试用本机音乐'],
    offsetLabel: ['Start (s)', '起点（秒）'],
    reset: ['Reset this version', '恢复此版'],
    save: ['Mix WAV', '下载混音 WAV'],
    score: ['Score JSON', '保存方案 JSON'],
    fxOnly: ['Effects only', '仅音效 WAV'],
    bgOnly: ['Music only', '仅配乐 WAV'],
    events: ['Edit sound effects', '逐个替换音效'],
    help: [
      'Select a time to listen. Individual edits override presets.',
      '点时间试听。单独调整的音效优先于整组预设。'
    ],
    note: [
      'Built-in tracks are level matched at −19 LUFS before effects and trims. Adjust by ear for your footage. Only use local tracks you have permission to use.',
      '内置配乐按整段响度校准至 −19 LUFS，再叠加音效与音量调整。请按画面试听微调，本机曲目请使用有权使用的音频。'
    ]
  };
  for (const [id, pair] of Object.entries(translations)) $(id).textContent = tr(...pair);
  $('library').href = './?lang=' + (zh ? 'zh' : 'en');
  $('seek').setAttribute('aria-label', tr('Seek', '播放位置'));
  $('repeat').setAttribute('aria-label', tr('Loop', '循环播放'));
  for (const el of document.querySelectorAll('.slider label')) el.textContent = tr('Trim', '音量');
  for (const b of $('profiles').children) b.textContent = tr(...profiles[b.dataset.id]);
  if (slots) controls();
  transport();
}
for (let i = 0; i < 3; i++) {
  const button = document.createElement('button');
  const key = document.createElement('b');
  key.textContent = 'ABC'[i];
  button.append(key, document.createElement('span'));
  button.onclick = () => {
    index = i;
    change();
  };
  $('slots').append(button);
}
for (const id of Object.keys(profiles)) {
  const b = document.createElement('button');
  b.dataset.id = id;
  b.onclick = () => {
    if (slot().sfx !== id) {
      slot().sfx = id;
      change();
    }
  };
  $('profiles').append(b);
}
for (const key of Object.keys(templates)) $('scene').append(option(key, key));
$('scene').onchange = () => switchScene($('scene').value);
$('music').onchange = () => {
  slot().music = $('music').value;
  change();
};
$('fileBtn').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0],
    current = slot();
  if (!file || !current) return;
  try {
    const buffer = await decoder.decodeAudioData(await file.arrayBuffer());
    if (current !== slot()) return;
    current.file = { buffer, name: file.name };
    current.music = 'local';
    current.start = 0;
    change();
  } catch {
    status(tr('Unable to decode the local track.', '本机音频无法解码。'));
  }
  $('file').value = '';
};
$('start').onchange = () => {
  slot().start = Number($('start').value);
  change();
};
$('reset').onclick = () => {
  slots[index] = defaultSlot(index);
  change();
};
for (const kind of ['music', 'sfx']) {
  const el = $(kind + 'Gain');
  el.oninput = () => (el.nextElementSibling.textContent = db(+el.value));
  el.onchange = () => {
    slot()[kind + 'Trim'] = +el.value;
    change();
  };
}
$('lang').onclick = () => {
  zh = !zh;
  language();
};
$('play').onclick = $('canvasBtn').onclick = () => {
  if (!$('play').disabled && score) playing || pending ? stop() : play();
};
$('repeat').onclick = () => {
  repeat = !repeat;
  $('repeat').setAttribute('aria-pressed', repeat);
  if (node) play();
};
$('seek').oninput = () => seek(Number($('seek').value));
for (const [id, part] of Object.entries({ save: 'both', score: 'score', bgOnly: 'music', fxOnly: 'sfx' }))
  $(id).onclick = () => save(part);
language();
switchScene(Object.hasOwn(templates, params.get('scene')) ? params.get('scene') : 'true-diffusion');
