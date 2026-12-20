(() => {
  const $ = (id) => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  let zh = (query.get('lang') || navigator.language).startsWith('zh');
  const tr = (en, cn) => (zh ? cn : en);
  if (!window.Vibe3D) {
    $('usage').textContent = tr(
      'Run npm run build in the repository first.',
      '请先在仓库根目录运行 npm run build。'
    );
    return;
  }
  const { catalog, combinations, combination } = Vibe3D;
  const find = (id) => catalog.find((d) => d.id === id);
  const name = (s) => tr(s.name, s.zh);
  const groups = {
    all: ['All', '全部'],
    measure: ['Measure', '标注'],
    mechanics: ['Vectors', '力学'],
    waves: ['Waves', '波动'],
    optics: ['Optics', '光学'],
    matter: ['Matter', '微观'],
    compute: ['AI', '计算'],
    tracking: ['Tracking', '定位'],
    signal: ['Signal', '信号'],
    space: ['Spatial', '空间'],
    mechanism: ['Mechanical', '机械']
  };
  const canvas = $('model');
  let viewer;
  try {
    viewer = Vibe3D.view(canvas);
  } catch {
    $('usage').textContent = tr('WebGL 2 is required for preview.', '预览需要 WebGL 2。');
    return;
  }
  let group = 'all',
    showSets = false,
    chosen,
    layers = [],
    selected = 0,
    parts = [],
    time = 0,
    previous = 0,
    drag,
    message;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    mode = 'rotate';
  const active = () => layers[selected];
  const meta = () => find(active().id);
  const tags = () => layers.map((l) => l.id).join('-');
  function exportLabel() {
    const still = layers.every((l) => l.value !== undefined);
    $('glb').textContent = still ? tr('Static GLB', '静态 GLB') : tr('Animated GLB', '动画 GLB');
  }
  const fresh = (s, extra = {}) => ({
    id: s.id,
    tilt: [...s.tilt],
    position: [0, 0, 0],
    color: '#39efdb',
    scale: 1,
    phase: 0,
    speed: 1,
    ...extra
  });
  function tell(text) {
    clearTimeout(message);
    $('status').textContent = text;
    message = setTimeout(() => ($('status').textContent = ''), 2700);
  }
  function render() {
    const inputs = new Map();
    layers.forEach((d, i) => {
      if (d.value !== undefined) inputs.set(parts[i], d.value);
    });
    viewer.seek(time, inputs);
    $('seek').value = time;
    $('time').textContent = time.toFixed(2) + ' / 4 s';
  }
  function apply() {
    parts.forEach((p) => viewer.remove(p));
    parts = layers.map((d) => viewer.add(d.id, d));
    describe();
    render();
  }
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const rounded = (v) => Number(v.toFixed(3));
  function transform() {
    const { tilt, position, scale } = active();
    const g = parts[selected].group;
    g.position.set(...position);
    g.rotation.set(...tilt.map((a) => (a * Math.PI) / 180));
    g.scale.setScalar(scale);
    updateRanges();
    render();
  }
  function playButton() {
    $('play').textContent = playing ? 'Ⅱ' : '▶';
    $('play').setAttribute('aria-label', playing ? tr('Pause', '暂停') : tr('Play', '播放'));
  }
  const fromSet = (id) => combinations.find((c) => c.id === id);
  function select(s) {
    chosen = s;
    selected = 0;
    time = s.poster;
    layers = s.layers ? combination(s.id) : [fresh(s)];
    apply();
  }
  function add(s) {
    const v = Number((0.51 + 0.015 * layers.length).toFixed(3));
    layers.push(fresh(s, { scale: 0.48, position: [0, 0, v], color: active().color }));
    selected = layers.length - 1;
    apply();
  }
  $('layer').onchange = () => {
    const s = find($('layer').value);
    if (s) add(s);
  };
  $('active').onchange = () => {
    selected = Number($('active').value);
    describe();
  };
  $('remove').onclick = () => {
    if (layers.length < 2) return;
    layers.splice(selected, 1);
    selected = Math.min(selected, layers.length - 1);
    apply();
  };
  function visible() {
    const key = $('search').value.toLowerCase().trim();
    let count = 0;
    for (const card of $('grid').children) {
      card.hidden =
        (!showSets && group !== 'all' && card.dataset.family !== group) || !card.dataset.key.includes(key);
      if (!card.hidden) count++;
    }
    $('nothing').hidden = count > 0;
  }
  function mark() {
    const id = showSets ? chosen?.id : active()?.id;
    for (const el of $('grid').querySelectorAll('.part')) el.setAttribute('aria-pressed', el.dataset.id === id);
  }
  function list() {
    $('partsTab').setAttribute('aria-pressed', !showSets);
    $('setsTab').setAttribute('aria-pressed', showSets);
    $('filters').hidden = showSets;
    $('filters').replaceChildren();
    for (const [id, title] of Object.entries(groups)) {
      const b = document.createElement('button');
      b.textContent = tr(...title);
      const count = document.createElement('sup');
      count.textContent = catalog.filter((d) => id === 'all' || d.family === id).length;
      b.append(count);
      b.setAttribute('aria-pressed', group === id);
      b.onclick = () => {
        group = id;
        for (const a of $('filters').children) a.setAttribute('aria-pressed', b === a);
        visible();
      };
      $('filters').append(b);
    }
    $('grid').replaceChildren();
    $('grid').classList.toggle('sets', showSets);
    const items = showSets
      ? combinations
      : Object.keys(groups).flatMap((id) => catalog.filter((s) => s.family === id));
    for (const [i, s] of items.entries()) {
      const box = document.createElement('div');
      box.className = 'partWrap';
      box.dataset.family = s.family || 'sets';
      const words = s.layers ? s.layers.map((l) => find(l.id)) : [s];
      box.dataset.key = [
        s.id,
        s.name,
        s.zh,
        ...words.flatMap((d) => [d.id, d.name, d.zh, d.use, d.hint, ...groups[d.family]])
      ]
        .join(' ')
        .toLowerCase();
      const b = document.createElement('button');
      b.className = 'part';
      b.dataset.id = s.id;
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.src = window.elementImages?.[s.id] || (s.layers ? 'examples/' : 'assets/') + s.id + '.png';
      const index = document.createElement('i');
      index.textContent = String(i + 1).padStart(2, '0');
      const title = document.createElement('strong');
      title.textContent = name(s);
      const sub = document.createElement('small');
      sub.textContent = s.layers ? s.layers.length + tr(' layers', ' 层') : s.id;
      b.append(index, image, title, sub);
      box.append(b);
      b.onclick = () => {
        select(s);
        if (innerWidth <= 700) document.querySelector('aside').scrollIntoView({ block: 'start' });
      };
      if (!s.layers) {
        const more = document.createElement('button');
        more.className = 'more';
        more.textContent = '+';
        more.title = tr('Add layer · ', '叠加一层 · ') + name(s);
        more.setAttribute('aria-label', more.title);
        more.onclick = () => {
          add(s);
          if (innerWidth <= 700) document.querySelector('aside').scrollIntoView({ block: 'start' });
        };
        box.append(more);
      }
      $('grid').append(box);
    }
    visible();
    mark();
  }
  function tab(sets) {
    showSets = sets;
    group = 'all';
    $('search').value = '';
    list();
  }
  $('partsTab').onclick = () => tab(false);
  $('setsTab').onclick = () => tab(true);
  $('search').oninput = visible;

  function colors() {
    for (const b of $('colors').querySelectorAll('button'))
      b.setAttribute('aria-pressed', b.title === active().color);
    $('color').value = active().color;
  }
  function recolor(hex) {
    active().color = hex;
    parts[selected].setColor(hex);
    colors();
    render();
  }
  for (const hex of ['#39efdb', '#ffc91f', '#ff4d2b', '#ffb1da', '#ffffff']) {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.title = hex;
    b.setAttribute('aria-label', hex);
    b.style.backgroundColor = hex;
    b.onclick = () => recolor(hex);
    $('colors').insertBefore(b, $('color'));
  }
  $('color').oninput = () => recolor($('color').value);

  const ranges = [];
  for (const [prop, dimension, min, max, step, title, zhTitle] of [
    ['position', 0, -1.2, 1.2, 0.01, 'X', 'X'],
    ['position', 1, -1.2, 1.2, 0.01, 'Y', 'Y'],
    ['position', 2, -1.4, 1.4, 0.01, 'Depth', '深度'],
    ['tilt', 0, -180, 180, 1, 'Tilt X', '旋转 X'],
    ['tilt', 1, -180, 180, 1, 'Tilt Y', '旋转 Y'],
    ['tilt', 2, -180, 180, 1, 'Roll Z', '旋转 Z'],
    ['phase', null, 0, 1, 0.01, 'Phase', '相位']
  ]) {
    const row = document.createElement('div');
    row.className = 'ctrl';
    const label = document.createElement('label'),
      input = document.createElement('input'),
      out = document.createElement('output');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.step = step;
    input.id = prop + (dimension ?? '');
    label.htmlFor = input.id;
    input.oninput = () => {
      if (dimension === null) {
        active()[prop] = Number(input.value);
        const d = active();
        viewer.remove(parts[selected]);
        parts[selected] = viewer.add(d.id, d);
      } else active()[prop][dimension] = Number(input.value);
      transform();
    };
    row.append(label, input, out);
    $('ranges').append(row);
    ranges.push(() => {
      const val = dimension === null ? active()[prop] : active()[prop][dimension];
      label.textContent = tr(title, zhTitle);
      input.value = val;
      out.textContent = val + (prop === 'tilt' ? '°' : '');
    });
  }
  function updateRanges() {
    ranges.forEach((fn) => fn());
    $('scale').value = Math.round(active().scale * 100);
    $('scaleValue').textContent = $('scale').value + '%';
  }
  $('scale').oninput = () => {
    active().scale = Number($('scale').value) / 100;
    transform();
  };
  function updateInput() {
    const s = meta(),
      d = active(),
      multi = s.input === 'levels',
      manual = d.value !== undefined;
    $('manual').hidden = !s.input;
    $('override').checked = manual;
    $('value').hidden = multi;
    $('levels').hidden = !multi;
    $('manualLabel').textContent = tr('Set value', '手动数值');
    if (multi) {
      const n = s.channels || 13;
      $('levels').value = (
        d.value || Array.from({ length: n }, (_, i) => Math.round(5 + 4 * Math.sin(i * 1.38)) / 10)
      ).join(', ');
      $('levels').setAttribute('aria-invalid', 'false');
      $('level').textContent = n + tr(' levels', ' 路');
    } else {
      $('value').max = s.id === 'kernel' ? 8 : 100;
      $('value').value = Math.round((d.value ?? 0.6) * Number($('value').max));
      $('level').textContent = manual ? reading(s.id, d.value) : tr('Auto', '自动');
    }
  }
  function reading(id, v) {
    if (id === 'kernel') return 1 + Math.round(v * 8) + ' / 9';
    if (id === 'angle') return +(v * 180).toFixed(1) + '°';
    if (id === 'refraction') {
      const i = 70 * v,
        r = (Math.asin(Math.sin((i * Math.PI) / 180) / 1.5) * 180) / Math.PI;
      return i.toFixed(1) + '° → ' + r.toFixed(1) + '°';
    }
    return Math.round(v * 100) + '%';
  }
  function setValue() {
    if (meta().input === 'levels') {
      const levels = $('levels')
        .value.trim()
        .split(/[ ,，\s]+/)
        .map(Number);
      const ok = levels.length === (meta().channels || 13) && levels.every((v) => v >= 0 && v <= 1);
      $('levels').setAttribute('aria-invalid', !ok);
      if (!ok) {
        $('override').checked = active().value !== undefined;
        tell(tr('Use the indicated number of levels, each from 0 to 1.', '请按上方路数输入 0 到 1 的数值。'));
        return;
      }
      active().value = levels;
    } else {
      active().value = Number($('value').value) / Number($('value').max);
      $('level').textContent = reading(active().id, active().value);
    }
    $('override').checked = true;
    exportLabel();
    render();
  }
  $('override').onchange = () => {
    if ($('override').checked) setValue();
    else {
      delete active().value;
      updateInput();
      exportLabel();
      render();
    }
  };
  $('levels').onchange = setValue;
  $('value').oninput = setValue;
  function describe() {
    if (!active()) return;
    const s = meta();
    $('name').textContent =
      layers.length > 1 ? (chosen.layers ? name(chosen) : tr('Custom mix', '自定义组合')) : name(s);
    $('usage').textContent = tr(s.use, s.hint);
    $('active').replaceChildren(...layers.map((l, i) => new Option(i + 1 + ' · ' + name(find(l.id)), i)));
    $('active').value = selected;
    $('remove').disabled = layers.length === 1;
    $('layer').replaceChildren(new Option(tr('+ Add layer', '＋ 添加图层'), ''));
    for (const [id, txt] of Object.entries(groups)) {
      if (id === 'all') continue;
      const opt = document.createElement('optgroup');
      opt.label = tr(...txt);
      for (const d of catalog.filter((x) => x.family === id)) opt.append(new Option(name(d), d.id));
      $('layer').append(opt);
    }
    if (window.elementCode) {
      if ($('source').href.startsWith('blob:')) URL.revokeObjectURL($('source').href);
      $('source').href = URL.createObjectURL(
        new Blob([window.elementCode[s.id]], { type: 'text/plain;charset=utf-8' })
      );
      $('source').download = s.id + '.js';
    } else $('source').href = 'https://github.com/Transcendo/vibe-motion/blob/main/elements/parts/' + s.id + '.js';
    colors();
    updateRanges();
    updateInput();
    exportLabel();
    mark();
  }
  $('reset').onclick = () => {
    select(chosen);
  };
  $('checker').onclick = () => canvas.parentElement.classList.toggle('light');
  $('play').onclick = () => {
    playing = !playing;
    playButton();
  };
  $('seek').oninput = () => {
    playing = false;
    time = Number($('seek').value);
    playButton();
    render();
  };
  function dragMode(m) {
    mode = m;
    for (const id of ['rotate', 'move']) $(id).setAttribute('aria-pressed', id === m);
    canvas.style.cursor = mode === 'rotate' ? 'grab' : 'move';
  }
  $('move').onclick = () => dragMode('move');
  $('rotate').onclick = () => dragMode('rotate');
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  const angle = (v) => ((Math.round(v) + 540) % 360) - 180;
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag[0],
      dy = e.clientY - drag[1],
      d = active();
    if (mode === 'rotate') {
      d.tilt[0] = angle(d.tilt[0] + dy * 0.55);
      d.tilt[1] = angle(d.tilt[1] + dx * 0.55);
    } else {
      const scale = 2.46 / Math.min(canvas.clientWidth, canvas.clientHeight);
      d.position[0] = rounded(clamp(d.position[0] + dx * scale, -1.2, 1.2));
      d.position[1] = rounded(clamp(d.position[1] - dy * scale, -1.2, 1.2));
    }
    drag = [e.clientX, e.clientY];
    transform();
  };
  canvas.onlostpointercapture = () => (drag = null);
  function save(data, filename) {
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  $('png').onclick = () => {
    render();
    const path = tags() + '.png';
    canvas.toBlob((blob) => save(blob, path), 'image/png');
  };
  $('glb').onclick = async () => {
    const path = tags() + '.glb';
    $('glb').disabled = true;
    try {
      const bytes = await Vibe3D.exportGLB(layers.map((l) => ({ id: l.id, options: l, value: l.value })));
      save(new Blob([bytes], { type: 'model/gltf-binary' }), path);
    } catch (e) {
      tell(e.message);
    } finally {
      $('glb').disabled = false;
    }
  };
  function compact(l) {
    const d = { id: l.id };
    for (const k of ['color', 'tilt', 'scale', 'position', 'phase', 'speed', 'value']) {
      if (JSON.stringify(l[k]) !== JSON.stringify(fresh(find(l.id))[k])) d[k] = l[k];
    }
    return d;
  }
  $('copy').onclick = async () => {
    let attrs;
    if (layers.length === 1) {
      const d = compact(active());
      attrs = Object.entries(d)
        .map(([k, v]) => {
          const key = k === 'id' ? 'name' : k === 'value' && Array.isArray(v) ? 'levels' : k;
          return key + '="' + (Array.isArray(v) ? v.join(' ') : v) + '"';
        })
        .join(' ');
    } else if (chosen.layers && JSON.stringify(layers) === JSON.stringify(combination(chosen.id))) {
      attrs = 'combo="' + chosen.id + '"';
    } else {
      attrs = "layers='" + JSON.stringify(layers.map(compact)) + "'";
    }
    const snippet = [
      '<script src="./vibe-elements.js"></script>',
      '<vibe-part ' + attrs + ' at="' + time.toFixed(3) + '" style="width:240px"></vibe-part>',
      tr(
        '<!-- Call Vibe3D.seekAll(t) from the host frame function. -->',
        '<!-- 在现有 window.seek(t) 中调用一次 Vibe3D.seekAll(t) -->'
      )
    ].join('\n');
    try {
      await navigator.clipboard.writeText(snippet);
      tell(tr('Copied. Keep vibe-elements.js beside your page.', '已复制。运行库和页面放在同一目录。'));
    } catch {
      window.prompt(tr('Copy HTML', '复制 HTML'), snippet);
    }
  };
  function language() {
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    for (const [id, text] of Object.entries({
      heading: ['3D elements', '3D 元件库'],
      // Word joiners keep 自带时钟的 on one line; the only break is before 3D.
      title: ['Parts that keep time.', '\u81ea\u2060\u5e26\u2060\u65f6\u2060\u949f\u2060\u7684 3D\u00a0\u96f6\u2060\u4ef6\u2060\u3002'],
      intro: [
        catalog.length +
          ' transparent 3D parts on a four-second loop. Stack them into a diagram, drop one into any scene with a single tag that follows seek(t), or export PNG and animated GLB.',
        catalog.length + ' 个透明背景的 3D 元件，各带四秒循环。叠成图解，用一个跟随 seek(t) 的标签放进任意场景，或导出 PNG 与动画 GLB。'
      ],
      sounds: ['Sound library', '声音素材库'],
      soundsFoot: ['Sound library', '声音素材库'],
      language: ['中文', 'English'],
      guide: ['Guide ↗', '使用说明 ↗'],
      reset: ['Reset', '重置'],
      accent: ['Accent', '强调色'],
      png: ['Save PNG', '透明 PNG'],
      glb: ['Animated GLB', '动画 GLB'],
      copy: ['Copy HTML', '复制代码'],
      offline: ['Offline HTML', '离线元件库'],
      bundle: ['Runtime JS', '运行库 JS'],
      source: ['Source ↗', '元件源码 ↗'],
      partsTab: ['Elements · ' + catalog.length, '单件 · ' + catalog.length],
      setsTab: ['Combinations · ' + combinations.length, '组合示例 · ' + combinations.length],
      move: ['Move', '移动'],
      rotate: ['Rotate', '旋转'],
      scaleLabel: ['Scale', '缩放'],
      transform: ['Position, rotation and phase', '位置、角度与相位'],
      nothing: ['No matches. Try another category or keyword.', '没有匹配项，试试其他分类或关键词。'],
      foot: [
        'PNG saves the current pose. GLB locks manual values and loops the other layers.',
        'PNG 保存当前姿态。GLB 固定手动数值，其余图层保留循环动作。'
      ]
    }))
      $(id).textContent = tr(...text);
    for (const [id, text] of Object.entries({
      active: ['Current layer', '当前图层'],
      layer: ['Add a layer', '添加图层'],
      remove: ['Remove current layer', '移除当前层'],
      search: ['Search by name or use', '搜名称或用途'],
      levels: ['Levels from zero to one', '逐项输入 0 到 1 的数值'],
      checker: ['Preview background', '预览背景']
    })) {
      $(id).setAttribute('aria-label', tr(...text));
      $(id).title = tr(...text);
    }
    $('search').placeholder = $('search').title;
    if (!window.elementCode) $('guide').hash = zh ? '中文' : '';
    playButton();
    list();
    describe();
  }
  $('language').onclick = () => {
    zh = !zh;
    language();
  };
  const initial = fromSet(query.get('combo')) || find(query.get('id')) || find('double-helix');
  const inner = find(query.get('inner'));
  showSets = !!initial.layers;
  if (Object.hasOwn(groups, query.get('family'))) group = query.get('family');
  dragMode('rotate');
  select(initial);
  language();
  if (inner) add(inner);
  function tick(now) {
    if (playing && !document.hidden) {
      if (previous) time = (time + Math.min(0.1, (now - previous) / 1000)) % 4;
      render();
    }
    previous = now;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
