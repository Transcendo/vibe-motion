// The clips and their measured waveforms are in library.js. No network calls for metadata.
const $ = (id) => document.getElementById(id);
const player = $('audio');
let active = sounds[0],
  filter = 'all',
  timer,
  frame;
let zh = (new URLSearchParams(location.search).get('lang') || navigator.language).startsWith('zh');
const tr = (en, cn) => (zh ? cn : en);
const nameOf = (s) => tr(s.name, s.zh);
const groups = {
  all: ['All', '全部'],
  music: ['Loops', '配乐'],
  code: ['Coding', '编程'],
  ui: ['UI', '界面'],
  motion: ['Motion', '转场'],
  texture: ['Textures', '拟音'],
  explain: ['Explainers', '知识']
};
const label = (id) => tr(...groups[id]);
const icon = (kind) => {
  const lines = {
    play: '<path fill="currentColor" stroke="none" d="M6 3v18l15-9Z"/>',
    pause: '<path stroke-width="5" d="M7 3v18M17 3v18"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/>',
    download: '<path d="M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6"/>',
    loop: '<path d="M3 12V9a4 4 0 0 1 4-4h13m-4-4 4 4-4 4m5 3v3a4 4 0 0 1-4 4H4m4-4-4 4 4 4"/>'
  };
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-width="1.8" fill="none">' +
    lines[kind] +
    '</svg>'
  );
};
function wave(s, hero = false) {
  const bins = Uint8Array.from(atob(waveforms[s.id]), (b) => b.charCodeAt(0));
  const rects = Array.from(bins, (v, i) => {
    const h = Math.max(3, v * 0.4);
    return (
      '<rect x="' + i * 4 + '" y="' + (52 - h / 2) + '" width="' + (hero ? 2.8 : 2.5) + '" height="' + h + '"/>'
    );
  }).join('');
  return (
    '<svg width="100%" height="100%" aria-hidden="true" viewBox="0 0 640 104" preserveAspectRatio="none" fill="currentColor">' +
    rects +
    '</svg>'
  );
}
function cover(s) {
  // Stereo groove illustration, with the actual amplitude envelope cut into the outer ring.
  const colors = { music: '#f4ff72', code: '#ffb5d7', ui: '#93f4d2', motion: '#ff8258', texture: '#c3c1ff' };
  const data = atob(waveforms[s.id]);
  const index = sounds.indexOf(s) + 1;
  let art = '<rect width="300" height="300" fill="' + colors[s.category] + '"/>';
  art += '<circle cx="150" cy="150" r="102" fill="#111327"/>';
  for (let i = 0; i < data.length; i++) {
    const r = 106 + data.charCodeAt(i) * 0.13;
    art +=
      '<path stroke="#111327" stroke-width="2.25" transform="rotate(' +
      (360 * i) / data.length +
      ' 150 150)" d="M150 49V' +
      (150 - r) +
      '"/>';
  }
  for (let k = 0; k < 23; k++)
    art +=
      '<circle cx="' +
      (150 + Math.cos(k * 0.28 + index) * 6) +
      '" cy="' +
      (150 + Math.sin(k * 0.28) * 6) +
      '" r="' +
      (37 + k * 2.64) +
      '" fill="none" stroke="' +
      colors[s.category] +
      '" stroke-width="1.05"/>';
  art +=
    '<circle cx="150" cy="150" r="29" fill="' +
    colors[s.category] +
    '"/><circle cx="150" cy="150" r="6" fill="#111327"/>';
  $('cover').innerHTML = art;
}
function announce(message) {
  clearTimeout(timer);
  $('notice').textContent = message;
  timer = setTimeout(() => ($('notice').textContent = ''), 2600);
}
function progress() {
  const t = Math.min(player.currentTime, active.seconds);
  $('clock').textContent = t.toFixed(2) + ' / ' + active.seconds.toFixed(2) + ' s';
  $('range').value = t;
  $('scrubber').style.left = (100 * t) / active.seconds + '%';
  if (!player.paused) frame = requestAnimationFrame(progress);
}
function buttons() {
  const kind = player.paused ? 'play' : 'pause';
  const text = player.paused ? tr('Play', '播放') : tr('Pause', '暂停');
  $('play').innerHTML = icon(kind);
  $('play').setAttribute('aria-label', text + ' ' + nameOf(active));
  for (const row of $('list').children) {
    const selected = row.dataset.id === active.id;
    row.classList.toggle('active', selected);
    const play = row.querySelector('.round');
    play.innerHTML = icon(selected ? kind : 'play');
    play.setAttribute(
      'aria-label',
      (selected ? text : tr('Play', '播放')) + ' ' + row.querySelector('.name').firstChild.textContent
    );
  }
}
function display() {
  const s = active;
  $('song').textContent = nameOf(s);
  $('group').textContent =
    String(sounds.indexOf(s) + 1).padStart(2, '0') + ' / ' + sounds.length + '   ·   ' + label(s.category);
  $('meta').textContent = s.bpm
    ? s.bpm + ' BPM   ·   ' + s.key + '   ·   ' + s.bars + tr(' bars', ' 小节') + ' · ' + tr(s.style, s.styleZh)
    : s.id + '   ·   ' + tr('Hit at ', '重音 ') + s.hit + ' s';
  $('download').href = s.file;
  $('download').innerHTML = icon('download') + tr('Download FLAC', '下载 FLAC');
  $('bars').innerHTML = wave(s, true);
  $('range').max = s.seconds;
  $('range').setAttribute('aria-label', tr('Seek', '播放位置'));
  cover(s);
  buttons();
  cancelAnimationFrame(frame);
  progress();
}
async function toggle(s) {
  if (active !== s) {
    player.pause();
    active = s;
    player.src = s.file;
    display();
  } else if (!player.paused) {
    player.pause();
    return;
  }
  try {
    await player.play();
  } catch (e) {
    if (e.name !== 'AbortError') announce(tr('Open the FLAC file to listen.', '请下载 FLAC 文件试听。'));
  }
}
function list() {
  const query = $('search').value.trim().toLowerCase();
  const rows = sounds.filter(
    (s) =>
      (filter === 'all' || filter === s.category) &&
      [s.name, s.zh, s.id, s.category, label(s.category), s.bpm, s.key, s.style, s.styleZh]
        .join(' ')
        .toLowerCase()
        .includes(query)
  );
  $('empty').hidden = rows.length > 0;
  $('list').replaceChildren();
  for (const s of rows) {
    const row = document.createElement('div');
    row.className = 'row';
    row.dataset.id = s.id;
    const copy = tr('Copy sound ID', '复制素材 ID') + ' ' + s.id;
    const get = tr('Download', '下载') + ' ' + nameOf(s);
    row.innerHTML =
      '<button class="round"></button><button class="name">' +
      nameOf(s) +
      '<small>' +
      s.id +
      (s.bpm ? ' · ' + s.bpm + ' BPM · ' + tr(s.style, s.styleZh) : '') +
      '</small></button><button tabindex="-1" aria-hidden="true" class="wave">' +
      wave(s) +
      '</button><span class="category">' +
      label(s.category) +
      '</span><span class="length time">' +
      s.seconds.toFixed(2) +
      ' s</span><button class="copy icon" aria-label="' +
      copy +
      '" title="' +
      copy +
      '">' +
      icon('copy') +
      '</button><a download class="icon" aria-label="' +
      get +
      '" title="' +
      get +
      '" href="' +
      s.file +
      '">' +
      icon('download') +
      '</a>';
    for (const b of row.querySelectorAll('.round,.wave,.name')) b.onclick = () => toggle(s);
    row.querySelector('.copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(s.id);
        announce(tr('Copied ', '已复制 ') + s.id);
      } catch {
        prompt(tr('Copy this ID', '复制素材 ID'), s.id);
      }
    };
    $('list').append(row);
  }
  buttons();
}
function tabs() {
  $('tabs').replaceChildren();
  for (const id of Object.keys(groups)) {
    const b = document.createElement('button');
    b.innerHTML =
      label(id) +
      '<span class="count">' +
      sounds.filter((s) => id === 'all' || s.category === id).length +
      '</span>';
    b.setAttribute('aria-pressed', filter === id);
    b.onclick = () => {
      filter = id;
      for (const tab of $('tabs').children) tab.setAttribute('aria-pressed', tab === b);
      list();
    };
    $('tabs').append(b);
  }
}
function language() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  $('lang').textContent = tr('中文', 'English');
  $('heading').textContent = tr('Sound library', '声音素材库');
  $('guide').textContent = tr('Usage ↗', '使用说明 ↗');
  $('compare').textContent = tr('Sound check ↗', '音画试配 ↗');
  $('compare').href =
    (location.protocol === 'file:' ? 'https://transcendo.github.io/vibe-motion/audio/' : '') +
    'compare.html?lang=' +
    (zh ? 'zh' : 'en');
  $('guide').hash = tr('', '中文');
  $('search').placeholder = tr('Search sounds', '搜索声音');
  $('search').setAttribute('aria-label', $('search').placeholder);
  $('loop').innerHTML = icon('loop') + tr('Loop', '循环');
  $('empty').textContent = tr(
    'No matches. Try a different sound or category.',
    '没有匹配的素材，请更换关键词或分类。'
  );
  $('format').textContent =
    tr('Original sounds', '原创声音') + '   /   FLAC   /   48 kHz   /   16 bit   /   ' + tr('Stereo', '立体声');
  tabs();
  list();
  display();
}
$('search').oninput = list;
$('lang').onclick = () => {
  zh = !zh;
  language();
};
$('play').onclick = () => toggle(active);
$('loop').onclick = () => {
  player.loop = !player.loop;
  $('loop').setAttribute('aria-pressed', player.loop);
};
$('range').oninput = () => {
  player.currentTime = Number($('range').value);
  cancelAnimationFrame(frame);
  progress();
};
for (const e of ['play', 'pause', 'ended'])
  player.addEventListener(e, () => {
    buttons();
    cancelAnimationFrame(frame);
    progress();
  });
player.src = active.file;
language();
