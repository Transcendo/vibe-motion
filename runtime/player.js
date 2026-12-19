/**
 * vibe-motion zero-build browser preview & headless capture harness.
 * - In `?capture` mode: strips UI chrome, locks exact pixel dimensions, exposes __VIBE_READY__ & error trap.
 * - In interactive mode: scales #stage proportionally into viewport with scrub bar, keyframe pills & safe-area guide.
 */

export function bootScene(options = {}) {
  // A page built from a string (iframe srcdoc) has no query of its own: it can carry one as <html data-query>.
  const params = new URLSearchParams(document.documentElement.dataset.query ?? window.location.search);
  const isCapture = params.has('capture');
  const isEmbed = params.has('embed');
  const initialT = params.has('t') ? Number(params.get('t')) : 0;

  let errorBox = document.getElementById('__vibe_error__');
  if (!errorBox) {
    errorBox = document.createElement('pre');
    errorBox.id = '__vibe_error__';
    errorBox.style.cssText = 'display:none;position:fixed;inset:0;z-index:99999;margin:0;padding:24px;background:#1a0505;color:#fca5a5;font:14px/1.5 ui-monospace,monospace;white-space:pre-wrap;';
    document.body.appendChild(errorBox);
  }

  const trapError = (err) => {
    const msg = err instanceof Error ? `${err.message}\n${err.stack || ''}` : String(err);
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
    window.__VIBE_ERROR__ = msg;
  };

  window.addEventListener('error', (e) => trapError(e.error || e.message));
  window.addEventListener('unhandledrejection', (e) => trapError(e.reason));

  const meta = Object.assign(
    {
      id: 'untitled-scene',
      title: 'Untitled Scene',
      width: 1920,
      height: 1080,
      fps: 60,
      duration: 12,
      keyframes: [0.8, 3.0, 6.0, 9.0, 11.5]
    },
    window.__SCENE_META__ || {},
    options.meta || {}
  );
  window.__SCENE_META__ = meta;

  const stage = document.getElementById(options.stageId || 'stage');
  if (!stage) {
    trapError(new Error('Missing #stage element in scene HTML.'));
    return;
  }

  stage.style.width = `${meta.width}px`;
  stage.style.height = `${meta.height}px`;
  stage.style.position = 'relative';
  stage.style.overflow = 'hidden';
  stage.style.boxSizing = 'border-box';

  const safeSeek = (t) => {
    const clamped = Math.max(0, Math.min(meta.duration, Number.isFinite(t) ? t : 0));
    window.__CURRENT_TIME__ = clamped;
    try {
      if (typeof window.seek === 'function') {
        window.seek(clamped);
      }
    } catch (err) {
      trapError(err);
    }
    return clamped;
  };

  if (isCapture) {
    document.documentElement.style.cssText = 'margin:0;padding:0;overflow:hidden;background:#000;';
    document.body.style.cssText = `margin:0;padding:0;width:${meta.width}px;height:${meta.height}px;overflow:hidden;background:#000;`;
    stage.style.transformOrigin = '0 0';
    stage.style.transform = 'none';
    safeSeek(initialT);
    const markReady = () => {
      safeSeek(initialT);
      window.__VIBE_READY__ = true;
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markReady, markReady);
    } else {
      markReady();
    }
    return { meta, seek: safeSeek, isCapture: true };
  }

  // Interactive / Embed Browser Mode
  const compact = () => window.innerWidth < 760;
  const barHeight = () => isEmbed ? 0 : compact() ? 96 : 54;
  document.documentElement.style.cssText = 'margin:0;padding:0;height:100%;background:#09090b;color:#f4f4f5;font-family:system-ui,-apple-system,sans-serif;';
  document.body.style.cssText = 'margin:0;padding:0;height:100%;display:flex;flex-direction:column;overflow:hidden;user-select:none;';

  const viewport = document.createElement('div');
  viewport.style.cssText = `flex:1;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(circle at 50% 45%,#18181b,#09090b 75%);`;
  stage.parentNode.insertBefore(viewport, stage);
  viewport.appendChild(stage);
  stage.style.boxShadow = '0 24px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)';
  stage.style.flexShrink = '0';

  // Optional 10% title-safe guide overlay
  const safeGuide = document.createElement('div');
  safeGuide.setAttribute('data-vibe-ignore', 'true');
  safeGuide.style.cssText = 'display:none;position:absolute;inset:8% 8%;border:1.5px dashed rgba(56,189,248,0.65);pointer-events:none;z-index:9998;';
  stage.appendChild(safeGuide);

  const fitStage = () => {
    const pad = isEmbed ? 0 : compact() ? 10 : 32;
    const availW = Math.max(120, window.innerWidth - pad * 2);
    const availH = Math.max(120, window.innerHeight - barHeight() - pad * 2);
    const scale = Math.min(availW / meta.width, availH / meta.height);
    stage.style.transformOrigin = 'center center';
    stage.style.transform = `scale(${scale})`;
  };
  window.addEventListener('resize', fitStage);
  fitStage();

  let currentT = initialT;
  let playing = !params.has('paused') && !params.has('t');
  let speed = 1;
  let lastWall = performance.now();

  let scrubInput = null;
  let timeLabel = null;
  let playBtn = null;

  if (!isEmbed) {
    const bar = document.createElement('div');
    bar.setAttribute('data-vibe-ignore', 'true');
    bar.style.cssText = 'flex:none;box-sizing:border-box;align-items:center;background:#111114;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;';

    playBtn = document.createElement('button');
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.style.cssText = 'min-width:60px;height:30px;border-radius:6px;border:1px solid rgba(255,255,255,0.16);background:#1f1f25;color:#fff;cursor:pointer;font-weight:600;font-size:12px;';

    timeLabel = document.createElement('span');
    timeLabel.style.cssText = 'font-variant-numeric:tabular-nums;font-family:ui-monospace,monospace;color:#a1a1aa;min-width:104px;';

    scrubInput = document.createElement('input');
    scrubInput.type = 'range';
    scrubInput.setAttribute('aria-label', 'Time in seconds');
    scrubInput.min = '0';
    scrubInput.max = String(meta.duration);
    scrubInput.step = String(1 / meta.fps);
    scrubInput.value = String(currentT);
    scrubInput.style.cssText = 'flex:1;min-width:0;accent-color:#38bdf8;cursor:pointer;';

    const kfWrap = document.createElement('div');
    kfWrap.style.cssText = 'display:flex;gap:5px;align-items:center;grid-area:2 / 1 / 3 / -1;';
    (meta.keyframes || []).forEach((kf, idx) => {
      const b = document.createElement('button');
      b.textContent = `K${idx + 1}`;
      b.title = `${kf}s`;
      b.style.cssText = 'height:24px;padding:0 7px;border-radius:4px;border:1px solid rgba(255,255,255,0.12);background:#18181d;color:#d4d4d8;cursor:pointer;font-size:11px;font-family:ui-monospace,monospace;';
      b.onclick = () => {
        playing = false;
        playBtn.textContent = 'Play';
        currentT = safeSeek(kf);
        updateHud();
      };
      kfWrap.appendChild(b);
    });

    const safeBtn = document.createElement('button');
    safeBtn.textContent = 'Safe';
    safeBtn.title = 'Toggle 8% safe-area margin guide';
    safeBtn.style.cssText = 'height:26px;padding:0 9px;border-radius:5px;border:1px solid rgba(255,255,255,0.12);background:#18181d;color:#a1a1aa;cursor:pointer;font-size:11px;';
    safeBtn.onclick = () => {
      const on = safeGuide.style.display === 'none';
      safeGuide.style.display = on ? 'block' : 'none';
      safeBtn.style.color = on ? '#38bdf8' : '#a1a1aa';
    };

    const speedBtn = document.createElement('button');
    speedBtn.textContent = '1x';
    speedBtn.style.cssText = 'height:26px;padding:0 9px;border-radius:5px;border:1px solid rgba(255,255,255,0.12);background:#18181d;color:#d4d4d8;cursor:pointer;font-size:11px;font-family:ui-monospace,monospace;';
    speedBtn.onclick = () => {
      speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1;
      speedBtn.textContent = `${speed}x`;
    };

    playBtn.onclick = () => {
      playing = !playing;
      if (playing && currentT >= meta.duration) currentT = 0;
      lastWall = performance.now();
      playBtn.textContent = playing ? 'Pause' : 'Play';
    };

    scrubInput.oninput = () => {
      playing = false;
      playBtn.textContent = 'Play';
      currentT = safeSeek(Number(scrubInput.value));
      updateHud();
    };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        playBtn.click();
      } else if (e.code === 'ArrowRight') {
        playing = false;
        playBtn.textContent = 'Play';
        currentT = safeSeek(currentT + 1 / meta.fps);
        updateHud();
      } else if (e.code === 'ArrowLeft') {
        playing = false;
        playBtn.textContent = 'Play';
        currentT = safeSeek(currentT - 1 / meta.fps);
        updateHud();
      }
    });

    // On phones give all six keyframes their own row below the scrubber.
    function fitControls() {
      const small = compact();
      Object.assign(bar.style, {
        height: barHeight() + 'px',
        display: small ? 'grid' : 'flex',
        gridTemplateColumns: 'auto auto minmax(0, 1fr) auto auto',
        padding: small ? '5px 8px' : '0 18px',
        gap: small ? '4px' : '12px'
      });
      scrubInput.style.width = small ? '100%' : '';
      for (const button of kfWrap.children) {
        button.style.flex = small ? '1' : '';
        button.style.height = small ? '36px' : '24px';
      }
    }
    fitControls();
    window.addEventListener('resize', fitControls);
    bar.append(playBtn, timeLabel, scrubInput, kfWrap, safeBtn, speedBtn);
    document.body.appendChild(bar);
  }

  function updateHud() {
    if (scrubInput) scrubInput.value = String(currentT);
    if (timeLabel) timeLabel.textContent = `${currentT.toFixed(2)}s / ${meta.duration.toFixed(1)}s`;
  }

  safeSeek(currentT);
  updateHud();
  window.__VIBE_READY__ = true;

  function tick(now) {
    const dt = (now - lastWall) / 1000;
    lastWall = now;
    if (playing) {
      currentT += dt * speed;
      if (currentT >= meta.duration) {
        currentT = 0; // loop smoothly in preview
      }
      safeSeek(currentT);
      updateHud();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return { meta, seek: safeSeek, isCapture: false };
}
