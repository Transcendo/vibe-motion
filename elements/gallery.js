(() => {
  const $ = (id) => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  let zh = (query.get('lang') || navigator.language).startsWith('zh');
  const tr = (a, b) => (zh ? b : a);
  if (!window.Vibe3D) {
    $('usage').textContent = tr(
      'Run npm run build in the repository first.',
      '请先在仓库根目录运行 npm run build。'
    );
    return;
  }
  const { catalog } = Vibe3D;
  const find = (id) => catalog.find((d) => d.id === id);
  const groups = {
    all: ['All', '全部'],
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
  let filter = 'all',
    item = find(query.get('id')) || catalog[0],
    tilt = [...item.tilt],
    inner = '',
    parts = [];
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    time = item.poster,
    previous = 0,
    message,
    drag;
  const name = (s) => tr(s.name, s.zh);
  function tell(text) {
    clearTimeout(message);
    $('status').textContent = text;
    message = setTimeout(() => ($('status').textContent = ''), 2600);
  }
  function spec() {
    const color = $('color').value;
    const list = [{ id: item.id, options: { tilt: tilt.slice(), color } }];
    if (inner)
      list.push({ id: inner, options: { tilt: find(inner).tilt, scale: 0.48, position: [0, 0, 0.53], color } });
    return list;
  }
  function render() {
    const inputs = $('override').checked ? new Map([[parts[0], Number($('value').value) / 100]]) : null;
    viewer.seek(time, inputs);
    $('seek').value = time;
    $('time').textContent = time.toFixed(2) + ' / 4 s';
  }
  function apply() {
    parts.forEach((p) => viewer.remove(p));
    parts = spec().map(({ id, options }) => viewer.add(id, options));
    render();
  }
  function updatePlay() {
    $('play').textContent = playing ? 'Ⅱ' : '▶';
    $('play').setAttribute('aria-label', playing ? tr('Pause', '暂停') : tr('Play', '播放'));
  }
  function filterList() {
    $('filters').replaceChildren();
    for (const [id, label] of Object.entries(groups)) {
      const button = document.createElement('button');
      button.textContent = tr(...label);
      const count = document.createElement('sup');
      count.textContent = catalog.filter((d) => d.family === id || id === 'all').length;
      button.append(count);
      button.setAttribute('aria-pressed', filter === id);
      button.onclick = () => {
        filter = id;
        for (const b of $('filters').children) b.setAttribute('aria-pressed', b === button);
        for (const b of $('grid').children) b.hidden = filter !== 'all' && b.dataset.family !== filter;
      };
      $('filters').append(button);
    }
    $('grid').replaceChildren();
    catalog.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'part';
      b.dataset.family = s.family;
      b.dataset.id = s.id;
      b.hidden = filter !== 'all' && s.family !== filter;
      b.innerHTML =
        '<i>' +
        String(i + 1).padStart(2, '0') +
        '</i><img alt="" src="assets/' +
        s.id +
        '.png"><strong>' +
        name(s) +
        '</strong><small>' +
        s.id +
        '</small>';
      b.onclick = () => {
        select(s);
        if (innerWidth <= 700) document.querySelector('aside').scrollIntoView({ block: 'start' });
      };
      $('grid').append(b);
    });
  }
  function describe() {
    for (const b of $('grid').children) b.setAttribute('aria-pressed', b.dataset.id === item.id);
    $('name').textContent = name(item);
    $('usage').textContent = tr(item.use, item.hint);
    $('manual').hidden = item.input !== 'value';
    $('layer').replaceChildren(new Option(tr('None', '不叠加'), ''));
    for (const s of catalog) if (s !== item) $('layer').append(new Option(name(s), s.id));
    $('layer').value = inner;
    $('source').href = 'https://github.com/Transcendo/vibe-motion/blob/main/elements/parts/' + item.id + '.js';
  }
  function select(s) {
    item = s;
    tilt = [...s.tilt];
    inner = '';
    time = item.poster;
    $('override').checked = false;
    describe();
    apply();
  }
  function colors() {
    for (const b of $('colors').querySelectorAll('button'))
      b.setAttribute('aria-pressed', b.title === $('color').value);
    parts.forEach((p) => p.setColor($('color').value));
    render();
  }
  for (const color of ['#39efdb', '#ff6338', '#a88aff', '#ffd354', '#e6f1ff']) {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.title = color;
    b.setAttribute('aria-label', color);
    b.style.backgroundColor = color;
    b.onclick = () => {
      $('color').value = color;
      colors();
    };
    $('colors').insertBefore(b, $('color'));
  }
  $('color').oninput = colors;
  $('layer').onchange = () => {
    inner = $('layer').value;
    apply();
  };
  $('override').onchange = render;
  $('value').oninput = () => {
    $('override').checked = true;
    $('level').textContent = $('value').value + '%';
    render();
  };
  $('reset').onclick = () => {
    $('color').value = '#39efdb';
    $('value').value = 60;
    $('level').textContent = '60%';
    select(item);
    colors();
  };
  $('checker').onclick = () => canvas.parentElement.classList.toggle('light');
  $('play').onclick = () => {
    playing = !playing;
    updatePlay();
  };
  $('seek').oninput = () => {
    playing = false;
    time = Number($('seek').value);
    updatePlay();
    render();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    tilt[0] = Math.round((tilt[0] + (e.clientY - drag[1]) * 0.55) % 360);
    tilt[1] = Math.round((tilt[1] + (e.clientX - drag[0]) * 0.55) % 360);
    drag = [e.clientX, e.clientY];
    parts[0].group.rotation.set(...tilt.map((a) => (a * Math.PI) / 180));
    render();
  };
  canvas.onlostpointercapture = () => (drag = null);
  function save(data, filename) {
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  }
  const filename = () => item.id + (inner ? '-' + inner : '');
  $('png').onclick = () => {
    render();
    const path = filename() + '.png';
    canvas.toBlob((blob) => save(blob, path), 'image/png');
  };
  $('glb').onclick = async () => {
    const path = filename() + '.glb';
    $('glb').disabled = true;
    try {
      const bytes = await Vibe3D.exportGLB(spec());
      save(new Blob([bytes], { type: 'model/gltf-binary' }), path);
    } catch (e) {
      tell(e.message);
    } finally {
      $('glb').disabled = false;
    }
  };
  $('copy').onclick = async () => {
    const attrs = [
      'name="' + item.id + '"',
      'color="' + $('color').value + '"',
      'tilt="' + tilt.join(' ') + '"',
      'at="' + time.toFixed(3) + '"'
    ];
    if (inner) attrs.push('inner="' + inner + '"');
    if ($('override').checked) attrs.push('value="' + Number($('value').value) / 100 + '"');
    const snippet = [
      '<script src="./vibe-elements.js"></script>',
      '<vibe-part ' + attrs.join(' ') + ' style="width:240px"></vibe-part>',
      tr(
        '<!-- Inside your existing window.seek(t), call Vibe3D.seekAll(t) once. -->',
        '<!-- 在现有 window.seek(t) 中调用一次 Vibe3D.seekAll(t) -->'
      )
    ].join('\n');
    try {
      await navigator.clipboard.writeText(snippet);
      tell(tr('Copied. Place vibe-elements.js beside your HTML.', '已复制。将运行库放到 HTML 同目录。'));
    } catch {
      window.prompt(tr('Copy HTML', '复制 HTML'), snippet);
    }
  };
  function language() {
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    const text = {
      heading: ['3D elements', '3D 元件库'],
      language: ['中文', 'English'],
      guide: ['Guide ↗', '使用说明 ↗'],
      reset: ['Reset', '重置'],
      hint: ['Drag to rotate', '拖动旋转'],
      accent: ['Accent', '强调色'],
      manualLabel: ['Set value', '手动数值'],
      layerLabel: ['Add centre element', '叠加中心元件'],
      png: ['Save PNG', '透明 PNG'],
      glb: ['Animated GLB', '动画 GLB'],
      copy: ['Copy HTML', '复制代码'],
      bundle: ['Get vibe-elements.js', '下载运行库 JS'],
      source: ['Source ↗', '元件源码 ↗'],
      foot: [
        'Transparent PNG captures the current pose. GLB includes the full cycle, independent of manual values.',
        '透明 PNG 保存当前姿态。GLB 保存完整循环，手动数值仅用于预览、PNG 和代码。'
      ]
    };
    for (const [id, pair] of Object.entries(text)) $(id).textContent = tr(...pair);
    $('guide').hash = zh ? '中文' : '';
    updatePlay();
    filterList();
    describe();
  }
  $('language').onclick = () => {
    zh = !zh;
    language();
  };
  language();
  apply();
  colors();
  if (find(query.get('inner')) && query.get('inner') !== item.id) {
    inner = query.get('inner');
    describe();
    apply();
  }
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
