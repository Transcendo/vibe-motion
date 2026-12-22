# Deterministic `window.seek(t)` Scene Contract

Every `vibe-motion` template is a zero-build HTML page that renders identically at any arbitrary timestamp `t` (in seconds), whether scrubbed interactively in a browser or captured frame-by-frame via headless Chrome DevTools Protocol.

## Required Globals

1. `window.__SCENE_META__`:
   ```js
   window.__SCENE_META__ = {
     id: 'my-scene',
     title: 'My Scene',
     width: 1920,       // 1920x1080 (16:9) or 1080x1920 (9:16)
     height: 1080,
     fps: 60,
     duration: 12.0,    // seconds
     keyframes: [0.8, 3.0, 6.0, 9.0, 11.4]
   };
   ```
2. `window.seek = function (t) { ... }`:
   - Must mutate DOM / Canvas / SVG / WebGL synchronously (or resolve within two animation frames) solely as a function of `t`.
   - Must support random-access seeking backwards and forwards (`seek(8.5)` followed by `seek(1.2)` must produce the exact `t = 1.2s` pixel state with zero leftover state leakage).
3. `bootScene()` from `./runtime/player.js`:
   - Call `bootScene()` at the end of your `<script type="module">`.
   - In normal browser viewing, `bootScene()` mounts the proportional viewport scaler, play/pause scrub bar, keyframe jump buttons (`K1..K6`), `Safe` margin overlay, and the `Sound` and `Save MP4` buttons.
   - When `?capture=1` is present in the URL, `bootScene()` hides all player controls, locks `#stage` to exact `width × height` pixels, waits for `document.fonts.ready`, and sets `window.__VIBE_READY__ = true`.

## Draw on One Canvas

Draw the whole picture on a single canvas in `#stage`, at full size, and keep any DOM text behind it as a twin for `lint` and screen readers. `render`, `Save MP4` and the website can then encode the canvas directly in Chrome, which takes seconds. A scene that shows DOM or several canvases still renders, but through page screenshots and ffmpeg, which takes minutes.

## Five Iron Rules of Determinism

1. **No CSS Transitions or Animations**: `transition: all 0.3s` or `@keyframes` run on wall-clock browser time and will desynchronize or freeze during headless frame capture. `vibe-motion lint` treats any non-zero `transition-duration` or `animation-duration` inside `#stage` as a hard error.
2. **No Unseeded Randomness**: Never call `Math.random()`. Always initialize `const rand = mulberry32(seed)` once during setup (or derive per-frame noise deterministically from `t` and particle index).
3. **Clear Canvas Completely Each Frame**: In Canvas/WebGL templates, never accumulate motion trails across previous `seek()` calls unless you recompute the trail deterministically from `[t - trailWindow, t]` inside `seek(t)`.
4. **Moving Type Goes Through `print.js`**: Chrome antialiases moving DOM text differently depending on the frame before it, so seeking backwards does not land on the same pixels. Draw type that moves or scales with `createPrinter` from `./runtime/print.js`. It paints each line on a software canvas and keeps a DOM twin for `lint` and screen readers. Type that stands still can stay in the DOM.
5. **No Overlapping Visible Copy**: `vibe-motion lint` checks bounding boxes of all visible leaf text nodes across keyframes. Fade out exiting text (`opacity < 0.08` or `display: none`) before incoming text occupies the same region.
