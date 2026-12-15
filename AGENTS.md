# AGENTS.md — Engineering Collaborator Contract & Dual-Verification Guide

This document defines the exact mission, architectural invariants, redlines, and verification protocol for any Coding Agent (Claude Opus, Codex / Carbon, Gemini / Antigravity, DeepSeek) working on **`vibe-motion`**.

---

## 1. Repository Goal (One-Sentence North Star)

**`vibe-motion` is the `shadcn/ui` for deterministic 60fps code-animated videos**: a zero-API-key, MIT-licensed library of copy-pasteable `window.seek(t)` HTML/Canvas motion templates, a headless DOM layout linter, a local Chrome-CDP-to-`ffmpeg` frame-exact renderer, and a cross-harness Agent Skill (`npx skills add Transcendo/vibe-motion`).

### Why This Repo Exists
1. **Equalize Visual Quality Across All Models**: Raw LLM prompting produces broken CSS animations, overlapping copy, and inconsistent aesthetics—especially across different models. Separating **`skeleton.js` (content & beat timing)** from **`index.html` (curated visual skin)** lets Claude, Codex, Gemini, and low-cost text models (like DeepSeek) all hit studio-grade `1080p60` / `9:16` output reliably.
2. **Zero LLM API Key & Zero Framework Lock-In**: Never wrap or maintain LLM SDKs. Let the user's existing Agent Harness handle reasoning and code editing, while `vibe-motion` handles deterministic time (`seek(t)`), automated bounding-box QA (`lint`), 3×2 human-review contact sheets (`sheet`), and frame-exact MP4 encoding (`render`).
3. **Production Content & Open-Source Showcase**: Serves both global developers (product launches, algorithm explainers) and downstream episodic pipelines (such as consuming `script.json` from episodic writers'-room tools like `SoulReel`, or generating vertical event promos).

### Explicit Non-Goals (Do Not Build)
- **NO LLM API Clients or `.env` Key Loaders**: Never add OpenAI/Anthropic/Gemini SDK dependencies or prompt-wrapping backends.
- **NO Non-Deterministic Screen Recording**: Never capture real-time wall-clock playback; every rendered frame must step through `window.seek(t)`.
- **NO Proprietary/Non-Commercial Dependencies**: Keep everything 100% MIT-compatible. Never introduce libraries with commercial seat restrictions or PolyForm Noncommercial licenses.
- **NO Private Business Data**: Keep all templates, fixtures, and docs 100% generic, public-safe, and free of private community PII or credentials.

---

## 2. Four Iron Architectural Invariants

When reviewing, auditing ("double-checking"), or adding new templates and CLI features, enforce all four rules:

1. **Pure `window.seek(t)` Determinism**:
   - Every scene under `templates/<pack>/<id>/index.html` must expose `window.__SCENE_META__` and `window.seek(t)`.
   - Seeking backwards (`seek(9.0)` then `seek(1.5)`) must yield pixel-identical state to seeking forwards (`seek(1.5)`).
   - **Forbidden inside `#stage`**: `CSS transition`, `CSS @keyframes`, `setInterval`, `Date.now()`, or unseeded `Math.random()` (always use `mulberry32(seed)` from `runtime/easing.js`).
2. **Standalone Copy-Paste Portability (`shadcn/ui` Principle)**:
   - Running `npx vibe-motion init <template-id> <dir>` must output a **100% self-contained directory** (with `./runtime/player.js` and `./runtime/easing.js` vendored locally and relative paths rewritten) that opens directly in a browser or renders without external package lock-in.
3. **Dual QA Gate (Multimodal + Text-Only Model Safety)**:
   - Every bundled template MUST pass `npx vibe-motion lint <index.html>` with **0 errors and 0 text collisions** across all keyframe and midpoint timestamps.
   - `skills/vibe-motion/SKILL.md` must preserve the human sign-off checkpoint (`lint` + `sheet` -> user review -> `render`).
4. **Verified Media Output**:
   - Every MP4 render must write atomically (`.tmp.mp4` -> rename) and pass `ffprobe` stream validation (`codec`, `width`, `height`, `fps`, `duration`, `SHA-256`).

---

## 3. Dual-Verification Checklist (For Opus / Reviewer Agents)

When asked to **audit, double-check, or extend** this repository, run the full verification loop and report actual command evidence:

```bash
# 1. Environment & binary check
npm run build
node ./dist/cli.js doctor

# 2. Typecheck + unit tests + headless Chrome DOM lint across all templates
npm run verify

# 3. Standalone init portability check
node ./dist/cli.js list
node ./dist/cli.js sheet templates/launch/keynote-glass/index.html -o out/audit-sheet.png
node ./dist/cli.js render templates/launch/keynote-glass/index.html --preview --from 0 --to 2 -o out/audit-preview.mp4
node ./dist/cli.js verify out/audit-preview.mp4
```

**Redlines**:
- Never commit `out/`, `dist/`, `.tmp.mp4`, `node_modules/`, or `.env*`.
- Never claim a template passes visual QA without running `vibe-motion lint` and inspecting `vibe-motion sheet` output.
- When adding a new template under `templates/<pack>/<id>/`, also register it in `site/index.html` and verify `npm test` discovers and lints it automatically.

See [PLAN.md](PLAN.md) for current milestone status and the M2–M3 roadmap.
