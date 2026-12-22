/**
 * The front page: one template on the stage, its words beside it. Every edit rebuilds the scene from
 * its own files with a changed skeleton.js, and Download runs the same exporter a copied folder has.
 */
import { REEL, WORDS } from './reel.js';
import { remix } from './remix.js';

// On GitHub Pages this file sits next to templates/; in the repo it is one level down.
const ROOT = new URL(location.pathname.includes('/site/') ? '../' : './', location.href).href;
const CLI = 'npx -y @transcendo/vibe-motion';
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids);
  return el;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
for (const a of document.querySelectorAll('[data-root]')) a.href = ROOT + a.getAttribute('href');

/* ---------------------------------------------------------------- words */

const asked = new URLSearchParams(location.search).get('lang');
let zh = asked ? asked === 'zh' : /^zh/i.test(navigator.language);
const w = (key) => WORDS[key][zh ? 1 : 0];
WORDS.copy = ['Copy', '复制'];

function speak() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  for (const el of document.querySelectorAll('[data-w]')) el.textContent = w(el.dataset.w);
  $('lang').textContent = zh ? 'English' : '中文';
  $('lang').lang = zh ? 'en' : 'zh-CN';
  $('ask').dataset.copy = w('ask');
  for (const [i, b] of [...$('reel').children].entries()) b.title = zh ? REEL[i].zh : REEL[i].en;
  showPlay();
  showSave();
  $('agent').textContent = w('agent');
}
$('lang').onclick = () => {
  zh = !zh;
  speak();
  buildPanel();
};

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (b) copied(b.querySelector('b') ?? b, b.dataset.copy);
});
async function copied(el, text) {
  await navigator.clipboard.writeText(text);
  const was = el.textContent;
  if (was === w('copied')) return;
  el.textContent = w('copied');
  setTimeout(() => (el.textContent = was), 1400);
}

/* ------------------------------------------------------------ the scene */

const get = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);

/** What we know about each template once it has been opened. */
const known = new Map();
async function open(tpl) {
  if (!known.has(tpl.id)) {
    const base = `${ROOT}templates/${tpl.dir}/${tpl.id}/`;
    const load = Promise.all([import(`${base}skeleton.js`), fetch(`${base}index.html`).then((r) => r.text())]).then(([{ SKELETON }, html]) => ({
      base, html, original: SKELETON, edits: new Map(), shot: null
    }));
    load.catch(() => known.delete(tpl.id));
    known.set(tpl.id, load);
  }
  return known.get(tpl.id);
}

const pageOf = (k, query) => remix(k.html, k.base, k.edits, query);

const value = (k, path) => (k.edits.has(path) ? k.edits.get(path) : get(k.original, path));

let tpl = REEL.find((r) => r.id === location.hash.slice(1)) ?? REEL[0];
let now = null; // what open() gave for tpl
let film = document.querySelector('.film');
let frame = null;
let build = 0;

/** Load the scene under the picture that is there, then take over once it has drawn itself. */
function rebuild() {
  const mine = ++build;
  const k = now;
  const next = make('iframe', { title: tpl.id, tabIndex: -1, srcdoc: pageOf(k, 'embed=1&paused=1') });
  const box = film;
  box.prepend(next);
  const since = performance.now();
  return new Promise((done) => {
    (function wait() {
      const page = next.contentWindow;
      if (mine !== build || !page || page.__VIBE_ERROR__ || performance.now() - since > 15_000) {
        if (page?.__VIBE_ERROR__) say(w('failed') + page.__VIBE_ERROR__.split('\n')[0]);
        next.remove();
        return done(false);
      }
      if (!page.__VIBE_READY__) return requestAnimationFrame(wait);
      const { width, height, duration } = page.__SCENE_META__;
      const tall = height > width;
      box.classList.toggle('tall', tall);
      $('stage').classList.toggle('tall', tall);
      $('scrub').max = duration;
      page.seek(Math.min(clock.t, duration));
      requestAnimationFrame(() => {
        for (const old of box.querySelectorAll('iframe')) if (old !== next) old.remove();
        frame = next;
        clock.drawn = -1;
        done(true);
      });
    })();
  });
}

/* ------------------------------------------------------------ the clock */

const clock = { t: 0, playing: !calm, last: performance.now(), drawn: -1, seen: true };
const length = () => frame?.contentWindow?.__SCENE_META__?.duration ?? 15;

function tick(at) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.1, (at - clock.last) / 1000);
  clock.last = at;
  if (!frame || saving || !clock.seen) return;
  if (clock.playing) clock.t = ear.node ? heard() : (clock.t + dt) % length();
  if (clock.t === clock.drawn) return;
  frame.contentWindow.seek?.(clock.t);
  clock.drawn = clock.t;
  $('scrub').value = clock.t;
  $('clock').textContent = `${clock.t.toFixed(2)} s`;
}
new IntersectionObserver(([e]) => {
  clock.seen = e.isIntersecting;
  if (!clock.seen) quiet();
}).observe($('stage'));

function showPlay() {
  $('play').textContent = w(clock.playing ? 'pause' : 'play');
}
function play(on) {
  if (clock.playing === on) return;
  clock.playing = on;
  if (ear.on) on ? listen() : ear.node?.stop();
  if (!on) ear.node = null;
  showPlay();
}
/** Hold the film still at t. */
function look(t) {
  play(false);
  clock.t = Math.min(t, length());
}
$('play').onclick = () => play(!clock.playing);
$('scrub').oninput = () => look(+$('scrub').value);
addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.target.closest('input, textarea, button, a')) return;
  e.preventDefault();
  play(!clock.playing);
});

/* ------------------------------------------------------------ the sound */

const ear = { on: false, ctx: null, node: null, zero: 0, seconds: 1 };
const scores = new Map();
async function mix(id, k) {
  if (!scores.has(id)) scores.set(id, fetch(`${ROOT}audio/scores/${id}.json`).then((r) => r.json()));
  const { mixScore } = await import(`${ROOT}runtime/sound.js`);
  return mixScore(await scores.get(id), k.original, { base: `${ROOT}audio/` });
}
const heard = () => Math.max(0, ear.ctx.currentTime - (ear.ctx.outputLatency || 0) - ear.zero) % ear.seconds;

async function listen() {
  const mine = (ear.job = {});
  const label = $('sound');
  try {
    ear.ctx ??= new AudioContext();
    ear.ctx.resume();
    label.textContent = w('loading');
    now.sound ??= await mix(tpl.id, now);
    if (mine !== ear.job || !ear.on) return;
    ear.node?.stop();
    const node = ear.ctx.createBufferSource();
    node.buffer = now.sound;
    node.loop = true;
    node.connect(ear.ctx.destination);
    clock.playing = true;
    showPlay();
    Object.assign(ear, { node, zero: ear.ctx.currentTime + 0.05 - clock.t, seconds: node.buffer.duration });
    node.start(ear.ctx.currentTime + 0.05, clock.t % node.buffer.duration);
    label.textContent = w('soundOn');
  } catch (err) {
    console.warn('Sound unavailable:', err);
    quiet();
    label.textContent = w('noSound');
  }
}
function quiet() {
  ear.job = null;
  ear.on = false;
  ear.node?.stop();
  ear.node = null;
  $('sound').setAttribute('aria-pressed', 'false');
  $('sound').textContent = w('sound');
}
$('sound').onclick = () => {
  if (ear.on) return quiet();
  ear.on = true;
  $('sound').setAttribute('aria-pressed', 'true');
  listen();
};

/* ------------------------------------------------------------ the panel */

let timer = 0;
let piece = 0;
function edit(path, v, at) {
  const same = JSON.stringify(v) === JSON.stringify(get(now.original, path));
  if (same) now.edits.delete(path);
  else now.edits.set(path, v);
  if (at !== undefined) look(at);
  showSave(true);
  clearTimeout(timer);
  timer = setTimeout(rebuild, 180);
}

function field(f) {
  const v = value(now, f.path);
  let input;
  if (f.kind === 'choice') {
    input = make('div', { className: 'pick' });
    for (const o of f.of) {
      const b = make('button', { type: 'button', textContent: o });
      b.setAttribute('aria-pressed', o === v);
      b.onclick = () => {
        edit(f.path, o);
        for (const x of input.children) x.setAttribute('aria-pressed', x === b);
      };
      input.append(b);
    }
  } else if (f.kind === 'lines') {
    input = make('textarea', { rows: f.rows, value: v.join('\n'), spellcheck: false });
    input.oninput = () => edit(f.path, input.value.split('\n').map((l) => l.trimEnd()).filter(Boolean).slice(0, f.rows), f.at);
  } else if (f.kind === 'color') {
    input = make('input', { type: 'color', value: v });
    input.oninput = () => edit(f.path, input.value, f.at);
  } else if (f.kind === 'range') {
    input = make('input', { type: 'range', min: f.from, max: f.to, step: f.step ?? 1, value: v });
    input.oninput = () => edit(f.path, +input.value, f.at);
  } else {
    input = make('input', { value: v, maxLength: f.max, spellcheck: false, autocomplete: 'off' });
    // An empty line keeps the words it had: most scenes need something there.
    input.oninput = () => edit(f.path, input.value.trim() || get(now.original, f.path), f.at);
  }
  if (f.kind !== 'choice')
    input.addEventListener('focus', () => {
      look(f.at);
      if (f.piece !== undefined) choose(f.piece);
    });
  const row = make(f.kind === 'choice' ? 'div' : 'label', { className: 'row' }, make('span', { textContent: zh ? f.zh : f.en }), input);
  return row;
}

let choose = () => {};
function buildPanel() {
  const form = $('panel');
  form.replaceChildren(make('div', { className: 'what', textContent: zh ? tpl.zh : tpl.en }));
  if (tpl.shot) form.append(shotDesk());
  let pair = null;
  for (const f of tpl.fields) {
    if (!f.half) form.append(field(f));
    else if (pair) {
      pair.append(field(f));
      pair = null;
    } else form.append((pair = make('div', { className: 'pair' }, field(f))));
  }
}
$('panel').onsubmit = (e) => e.preventDefault();

/** The screenshot with one box per piece. Drag to draw the chosen one again. */
function shotDesk() {
  const k = now;
  const pick = make('input', { type: 'file', accept: 'image/*' });
  const swap = make('label', {}, w(k.shot ? 'swap' : 'drop'), pick);
  const top = make('div', { className: 'top' });
  const picture = make('img', { alt: '', draggable: false });
  const desk = make('div', { className: 'desk', tabIndex: 0 }, picture);
  desk.setAttribute('role', 'application');
  desk.setAttribute('aria-label', w('frameit'));
  const box = make('div', { className: 'shot' }, top, desk, make('small', { textContent: w('frameit') }));
  const looks = tpl.fields.filter((f) => f.piece !== undefined);
  const path = (i) => `${tpl.pieces}.${i}.focus`;
  const marks = looks.map((f, i) => make('i'));
  marks.forEach((m, i) => (m.dataset.n = i + 1));
  const chips = looks.map((f, i) => {
    const b = make('button', { type: 'button', textContent: i + 1 });
    b.onclick = () => {
      choose(i);
      look(f.at);
    };
    return b;
  });
  top.append(...chips, swap);
  desk.append(...marks);
  const show = () =>
    marks.forEach((m, i) => {
      const [x, y, bw, bh] = value(k, path(i));
      Object.assign(m.style, { left: `${x * 100}%`, top: `${y * 100}%`, width: `${bw * 100}%`, height: `${bh * 100}%`, zIndex: i === piece ? 1 : 0 });
      m.classList.toggle('on', i === piece);
      chips[i].setAttribute('aria-pressed', i === piece);
    });
  choose = (i) => {
    piece = i;
    show();
  };

  const set = (r) => {
    edit(path(piece), r.map((n) => +n.toFixed(4)), looks[piece].at);
    show();
  };
  const spot = (e) => {
    const r = desk.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((n) => Math.min(1, Math.max(0, n)));
  };
  desk.onpointerdown = (e) => {
    e.preventDefault();
    desk.focus({ preventScroll: true });
    desk.setPointerCapture(e.pointerId);
    const from = spot(e);
    const drag = (m) => {
      const to = spot(m);
      const r = [Math.min(from[0], to[0]), Math.min(from[1], to[1]), Math.abs(from[0] - to[0]), Math.abs(from[1] - to[1])];
      if (r[2] > 0.04 && r[3] > 0.03) set(r);
    };
    desk.onpointermove = drag;
    desk.onpointerup = desk.onpointercancel = () => (desk.onpointermove = null);
  };
  // Arrow keys move the box; with Shift they change its size.
  desk.onkeydown = (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const [x, y, bw, bh] = value(k, path(piece));
    const [dx, dy] = d.map((n) => n * 0.01);
    if (e.shiftKey) set([x, y, Math.min(1 - x, Math.max(0.05, bw + dx)), Math.min(1 - y, Math.max(0.04, bh + dy))]);
    else set([Math.min(1 - bw, Math.max(0, x + dx)), Math.min(1 - bh, Math.max(0, y + dy)), bw, bh]);
  };

  async function take(file) {
    if (!file?.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const probe = make('img', { src: url });
    try {
      await probe.decode();
    } catch {
      return say(w('failed') + file.name);
    }
    k.shot = { url, name: file.name, type: file.type };
    k.edits.set(tpl.shot, url);
    // The boxes that fit the demo do not fit this picture: start again with three plain bands.
    looks.forEach((f, i) => k.edits.set(path(i), [0.06, 0.08 + i * 0.29, 0.88, 0.26]));
    buildPanel();
    look(2.8);
    showSave(true);
    rebuild();
  }
  pick.onchange = () => take(pick.files[0]);
  for (const type of ['dragover', 'dragleave', 'drop'])
    box.addEventListener(type, (e) => {
      e.preventDefault();
      box.classList.toggle('over', type === 'dragover');
      if (type === 'drop') take(e.dataTransfer.files[0]);
    });

  if (k.shot) picture.src = k.shot.url;
  else if (k.demo) picture.src = k.demo;
  else
    import(`${k.base}demo.js`).then(({ drawDemo }) => {
      picture.src = k.demo = drawDemo().toDataURL('image/webp', 0.8);
    });
  show();
  return box;
}

/* --------------------------------------------------------- the download */

let saving = null;
let done = false;
const say = (text) => ($('word').textContent = text);
function showSave(fresh) {
  if (fresh) {
    done = false;
    say('');
  }
  if (!saving) $('save').lastElementChild.textContent = w(done ? 'saved' : 'save');
}

$('save').onclick = async () => {
  if (saving) return saving.abort();
  const stop = (saving = new AbortController());
  const fill = $('save').firstElementChild;
  const word = $('save').lastElementChild;
  const [id, k] = [tpl.id, now];
  quiet();
  say('');
  word.textContent = `${w('saving')} 0%`;
  let scene = null;
  try {
    const { canExport, download, exportMP4, openScene } = await import(`${ROOT}runtime/export.js`);
    if (!(await canExport({})).video) return say(w('cannot'));
    const audio = await mix(id, k).catch((err) => (console.warn('No sound:', err), null));
    scene = await openScene({ srcdoc: pageOf(k, 'capture=1') });
    const blob = await exportMP4(scene.window, {
      audio,
      signal: stop.signal,
      progress(p) {
        fill.style.transform = `scaleX(${p})`;
        word.textContent = p < 0.99 ? `${w('saving')} ${Math.round(p * 100)}%  ·  ${w('cancel')}` : w('finishing');
      }
    });
    download(blob, `${id}.mp4`);
    done = true;
    window.__film = blob;
    if (blob.silent) say(w('silent'));
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error(err);
      say(w('failed') + err.message);
    }
  } finally {
    scene?.close();
    saving = null;
    fill.style.transform = '';
    showSave();
  }
};

/** What to paste into a coding agent to get this very film as a folder. */
$('agent').onclick = () => {
  const own = [...now.edits].filter(([path]) => path !== tpl.shot);
  const lines = [
    zh ? '用 vibe-motion 做这条片子：' : 'Make this film with vibe-motion:',
    '',
    `1. ${CLI} init ${tpl.id} my-film`
  ];
  if (now.shot) lines.push(`2. ${zh ? `把我的截图 ${now.shot.name} 放进 my-film/，在 my-film/skeleton.js 里写 screen: './${now.shot.name}'` : `Put my screenshot ${now.shot.name} into my-film/ and set screen: './${now.shot.name}' in my-film/skeleton.js`}`);
  if (own.length) lines.push(`${lines.length - 1}. ${zh ? '在 my-film/skeleton.js 里改这些：' : 'In my-film/skeleton.js, set:'}`, ...own.map(([path, v]) => `   ${path} = ${JSON.stringify(v)}`));
  const n = 2 + (now.shot ? 1 : 0) + (own.length ? 1 : 0);
  lines.push(
    `${n}. ${CLI} lint my-film, ${CLI} sheet my-film -o sheet.png. ${zh ? '把静帧给我看。' : 'Show me the stills.'}`,
    `${n + 1}. ${zh ? '我同意后：' : 'When I say yes: '}${CLI} render my-film -o my-film.mp4`
  );
  copied($('agent'), lines.join('\n'));
};

/* -------------------------------------------------------------- the reel */

async function show(next, first) {
  tpl = next;
  build++;
  clearTimeout(timer);
  quiet();
  done = false;
  say('');
  const buttons = [...$('reel').children];
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', REEL[i] === tpl));
  if (!first) {
    history.replaceState(null, '', `#${tpl.id}`);
    const b = buttons[REEL.indexOf(tpl)];
    $('reel').scrollTo({ left: b.offsetLeft - ($('reel').clientWidth - b.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  // The wall changes the way it does in the films: behind one straight edge.
  const root = document.documentElement.style;
  const wipe = $('wipe');
  const paint = () => {
    root.setProperty('--wall', next.wall);
    document.querySelector('meta[name="theme-color"]').content = next.wall;
  };
  if (first || calm) paint();
  else {
    wipe.style.background = next.wall;
    wipe.animate([{ clipPath: 'polygon(108% 0, 208% 0, 200% 100%, 100% 100%)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, -8% 100%)' }], { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)' }).onfinish = () => tpl === next && paint();
  }
  root.setProperty('--ink', next.ink);

  const box = make('div', { className: `film${next.tall ? ' tall' : ''}` });
  box.style.backgroundImage = `url(posters/${next.id}.webp)`;
  $('stage').classList.toggle('tall', !!next.tall);
  film.replaceWith(box);
  film = box;
  frame = null;
  clock.t = 0;
  $('panel').replaceChildren();
  let k;
  try {
    k = await open(next);
  } catch (err) {
    return say(w('failed') + err.message);
  }
  if (tpl !== next) return;
  now = k;
  piece = 0;
  buildPanel();
  await rebuild();
  if (tpl === next && !calm) play(true);
  if (calm) look(next.still);
}

for (const r of REEL) {
  const b = make('button', { type: 'button', title: r.en }, make('img', { src: `posters/${r.id}.webp`, alt: r.id, width: 960, height: 600, loading: 'lazy' }));
  b.onclick = () => show(r);
  $('reel').append(b);
}
speak();
show(tpl, true);
requestAnimationFrame(tick);
addEventListener('hashchange', () => {
  const to = REEL.find((r) => r.id === location.hash.slice(1));
  if (to && to !== tpl) show(to);
});

/* ------------------------------------------------------------ the pads */

const PADS = [
  ['pop', '#FFC91F'], ['glass', '#C9B8FF'], ['abacus', '#FF8A5B'], ['shutter', '#9FE0C0'],
  ['stamp', '#FF8A5B'], ['answer', '#9FE0C0'], ['typing', '#FFC91F'], ['drop', '#C9B8FF'],
  ['beads', '#9FE0C0'], ['trace', '#FFC91F'], ['wood', '#C9B8FF'], ['collapse', '#FF8A5B']
];
fetch(`${ROOT}audio/catalog.json`)
  .then((r) => r.json())
  .then(({ clips }) => {
    for (const [id, color] of PADS) {
      const c = clips.find((x) => x.id === id);
      const b = make('button', { type: 'button', textContent: zh ? c.zh : c.name });
      b.style.setProperty('--c', color);
      b.onclick = () => {
        const a = new Audio(`${ROOT}audio/${c.file}`);
        b.classList.add('on');
        a.onended = a.onerror = () => b.classList.remove('on');
        a.play().catch(() => b.classList.remove('on'));
      };
      $('pads').append(b);
    }
  });

/* ---------------------------------------------------------- the 3D part */

const pod = $('pod');
new IntersectionObserver(
  ([e], self) => {
    if (!e.isIntersecting) return;
    self.disconnect();
    const js = make('script', { src: `${ROOT}dist/vibe-elements.js` });
    js.onload = () => {
      const part = document.createElement('vibe-part');
      part.setAttribute('name', 'double-helix');
      pod.append(part);
      (function spin(at) {
        const r = pod.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) part.seek?.(calm ? 1 : (at / 1000) % 4);
        requestAnimationFrame(spin);
      })(0);
    };
    document.head.append(js);
  },
  { rootMargin: '300px' }
).observe(pod);
