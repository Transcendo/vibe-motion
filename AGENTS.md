# AGENTS.md — Engineering Collaborator Contract, Model Roles & Ecosystem Rules

This document defines the anchored scenarios, empirical multi-model division of labor, "don't reinvent the wheel" ecosystem rules, architectural invariants, and verification protocol for any Coding Agent (Gemini / Antigravity, Claude, GPT / Codex, DeepSeek) working on **`vibe-motion`**.

---

## 1. Repository Goal & Three Anchored Scenarios

**`vibe-motion` is a collection of video templates that people copy, own and hand to their coding agent** (`shadcn/ui`-style copy-out: not a framework, not a dependency). Picture and sound are all computed from code: no footage, no stock, no generative model, no API key. Exact frames through `window.seek(t)`, `lint` and the contact sheet support that; they are not the headline. The templates sit on **three shelves**:

1. **Product Launch & Promo Videos (产品宣发与宣传片)**:
   - Turn a `README.md`, product metrics, CLI demo, or real product UI showcase into a `16:9` launch trailer or `9:16` vertical social promo with beat-locked sound in minutes.
2. **Daily Vibe Coding Explainers (Vibe Coding 硬核科普日更)**:
   - Continuously ship high-retention technical, mathematical, AI, and scientific visual explainers powered by real per-frame computation that bare LLM prompting cannot reliably capture.
3. **3D Mechanical & Gizmo Teardowns (3D 机械与小玩意儿拆解讲解)**:
   - Dismantle mechanical assemblies (switches, gears, escapements, shutters, hardware products) with exploded views, collision-free 2D engineering callouts (`runtime/callout.js`), mechanical sound cues, and two-way animated `.glb` interoperability with Blender / Three.js.

### Don't Reinvent the Wheel — Bridge Permissive Ecosystems
- **Integrate Mature MIT / CC0 Wheels**: Prefer bridging battle-tested permissive libraries (**Three.js + `GLTFLoader`**, **`@jscad/modeling` / `replicad` / `manifold-3d`**, **Anime.js v4 `.seek()`**, **KaTeX**, **D3**, **Shiki**) and curated **CC0 / Public Domain 3D mechanical assets** (Khronos `glTF-Sample-Assets`, Poly Haven, ambientCG, Kenney 3D, NASA 3D, Smithsonian 3D) into `window.seek(t)`. See [ecosystem-and-3d-index.md](skills/vibe-motion/references/ecosystem-and-3d-index.md).
- **Build Only Our Unique Glue**: Focus custom runtime code strictly on deterministic `window.seek(t)` capture, `runtime/print.js` + `runtime/callout.js` collision-safe typography, headless DOM `lint`, 6-frame `sheet` sign-off, and `audio/mix.mjs` (`--scene`) sample-exact scoring.

### Explicit Non-Goals & License Redlines
- **NO LLM API Clients or `.env` Key Loaders**: Never add OpenAI/Anthropic/Gemini SDKs or hosted wrappers.
- **NO Non-Deterministic Screen Recording**: Never capture wall-clock playback; every frame steps through `window.seek(t)`.
- **NO Non-MIT / Proprietary / Non-Commercial Dependencies**: Never bundle **GSAP** (proprietary Webflow license with competitive-builder restriction), Remotion non-MIT packages, or `CC-BY-NC` / `CC-BY-ND` 3D models. Keep everything 100% commercial-safe MIT/CC0/ISC/Apache-2.0.
- **NO Private Business Data**: Keep all templates, fixtures, and docs public-safe and free of private PII or credentials.

---

## 2. Empirical Multi-Model Division of Labor (Direction + Autonomy)

- **Gemini — Brain (Strategic Direction, Ecosystem Curation & Release Standards)**
  - Defines North Star positioning, anchored scenarios ([ROADMAP.md](ROADMAP.md) / [ROADMAP.zh-CN.md](ROADMAP.zh-CN.md)), permissive ecosystem & license guardrails, objective QA release gates, and community growth/hackathon frameworks—leaving concrete creative design and implementation choices open for executor models to shine.
- **Claude — Frontend Aesthetics, Typography & Interactive UI**
  - Exercises full creative latitude over visual skins, product UI presentation, editorial typography, engineering HUD overlays, and `site/` gallery UX while maintaining `0` `lint` collisions.
- **GPT (Codex) — 3D Mechanics, Shaders, True-Compute & Audio/Video Engine**
  - Exercises full creative and engineering latitude over parametric 3D mechanical teardowns, Three.js/WebGL `.glb` pipelines, mathematical/physical simulations, `audio/` procedural synthesis & `--scene` scoring, and `ffmpeg` stream/sync verification.

---

## 3. Four Iron Architectural Invariants

1. **Pure `window.seek(t)` Determinism**:
   - Every scene under `templates/<pack>/<id>/index.html` must expose `window.__SCENE_META__` and `window.seek(t)`.
   - Seeking backwards (`seek(9.0)` then `seek(1.5)`) must yield pixel-identical state to seeking forwards (`seek(1.5)`).
   - **Forbidden inside `#stage`**: `CSS transition`, `CSS @keyframes`, `setInterval`, `Date.now()`, or unseeded `Math.random()` (use `mulberry32(seed)` from `runtime/easing.js`; draw moving type via `runtime/print.js` and 3D part labels via `runtime/callout.js`).
2. **Standalone Copy-Paste Portability (`shadcn/ui` Principle)**:
   - Running `node ./dist/cli.js init <template-id> <dir>` must output a self-contained scene directory (with `./runtime/` vendored locally, relative paths rewritten, and editable `score.json` included when available) that opens directly in a browser without external lock-in.
3. **Dual QA Gate (Multimodal + Text-Only Model Safety)**:
   - Every bundled template MUST pass `node ./dist/cli.js lint <index.html>` with **0 errors and 0 text collisions** across all keyframe and midpoint timestamps.
   - `skills/vibe-motion/SKILL.md` must preserve the human sign-off checkpoint (`lint` + `sheet` -> user review -> `render`).
4. **Verified Media Output**:
   - Every MP4 render must write atomically (`.tmp.mp4` -> rename) and pass `verify` (`ffprobe`, or our own MP4 reader when it is not installed) (`codec`, `width`, `height`, `fps`, `duration`, audio presence/duration, `SHA-256`).

---

## 4. Dual-Verification Checklist

```bash
# 1. Environment & binary check
npm run build
node ./dist/cli.js doctor

# 2. Typecheck + unit tests + audio tests + visual rewind tests + headless Chrome DOM lint across all 9 templates
npm run verify

# 3. Standalone init, sheet & preview render verification
node ./dist/cli.js list
node ./dist/cli.js sheet templates/launch/keynote-glass -o out/audit-sheet.png
node ./dist/cli.js render templates/launch/keynote-glass --preview --from 0 --to 2 -o out/audit-preview.mp4
node ./dist/cli.js verify out/audit-preview.mp4
```

**Redlines**:
- Never commit `out/`, `dist/`, `.tmp.mp4`, `node_modules/`, or `.env*`.
- Never claim a template passes visual or audio QA without running `lint`, inspecting `sheet`, and checking audio-visual beat alignment.
- When adding a new template under `templates/<pack>/<id>/`, also add its score under `audio/scores/<id>.json` (when scored), register it in `site/reel.js` with a still in `site/posters/`, and verify `npm test` discovers and lints it automatically.

See [ROADMAP.md](ROADMAP.md) and [ROADMAP.zh-CN.md](ROADMAP.zh-CN.md) for what works today, what is next and what is still undecided.
