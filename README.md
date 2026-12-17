<p align="center">
  <img src="docs/assets/banner.svg" alt="vibe-motion — Deterministic 60fps Code-Animation Templates & Agent Skills" width="100%" />
</p>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="https://transcendo.github.io/vibe-motion/">Live Gallery</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0ea5e9.svg" alt="License: MIT" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.0.0-339933.svg" alt="Node >= 22" /></a>
  <a href="skills/vibe-motion/SKILL.md"><img src="https://img.shields.io/badge/agent_skill-Claude_%7C_Codex_%7C_Gemini_%7C_DeepSeek-6366f1.svg" alt="Agent Skill" /></a>
</p>

---

**`vibe-motion`** is the **`shadcn/ui` for Vibe-Coded Motion Videos** — a collection of copy-pasteable, deterministic `60fps` HTML/Canvas animation templates, an automated layout linter, and a cross-harness **Agent Skill** that turns creative briefs, `README.md` files, or episodic scripts into broadcast-grade `1080p60` / `9:16` MP4s.

- **Zero LLM API Keys**: Runs natively inside the Coding Agent harness you already use (**Claude Code**, **Codex**, **Antigravity / Gemini CLI**, **Cursor**, **Cline / DeepSeek**).
- **Zero Frame Drift (`window.seek(t)`)**: No flaky screen-recording or CSS `transition` race conditions. Every frame is a pure mathematical function of timestamp `t`, captured via Chrome DevTools Protocol and piped straight into `ffmpeg`.
- **100% MIT & Zero Lock-In**: Every template initializes as a self-contained folder with plain HTML/JS. No commercial seat fees, no heavy bundler lock-in.
- **Model-Equalizing Quality Floor**: Separating **`skeleton.js`** (content & timing) from **`index.html`** (visual skin) plus headless **DOM bounding-box linting** lets even fast, low-cost text models (like DeepSeek) ship crisp videos alongside frontier multimodal models.

---

## Project Goal & Design Boundaries

**Core Goal**: Provide a universal, zero-API-key motion template system and deterministic render harness so *any* Coding Agent (Claude, Codex, Gemini, DeepSeek) can reliably compose studio-grade `60fps` videos—turning AI video generation from "prompt lottery" into repeatable software engineering.

- **What `vibe-motion` IS**: Curated `window.seek(t)` HTML/Canvas templates (`skeleton` + `skin`), a headless DOM layout/collision linter, a 3×2 review contact-sheet generator, a frame-exact Chrome-CDP-to-`ffmpeg` MP4 encoder, and a cross-harness `SKILL.md`.
- **What `vibe-motion` is NOT**: It is **not** an LLM API wrapper (zero model SDKs, zero `.env` API keys), **not** a wall-clock screen recorder, and **not** a locked-in SaaS framework.

For collaborator agents (such as Claude Opus / Codex) performing feature development or dual-verification audits, read **[`AGENTS.md`](AGENTS.md)** and **[`PLAN.md`](PLAN.md)** first.

---

## Quick Start

### 1. Install as an Agent Skill (Claude Code, Codex, Gemini, Cursor, Cline)

```bash
npx skills add Transcendo/vibe-motion
```

Then ask your coding agent in natural language:

> *"Use vibe-motion to turn our README into a 12-second `keynote-glass` product launch video, show me the 3x2 contact sheet for approval, then render 1080p60 MP4."*

### 2. Or Use the Standalone CLI (`shadcn/ui` Style)

Requires **Node.js 22+**, **Google Chrome / Chromium**, and **`ffmpeg`** (`ffprobe`).

```bash
# Check local Chrome + ffmpeg readiness
npx vibe-motion doctor

# Browse available templates across 4 packs
npx vibe-motion list

# Copy a standalone template + runtime into ./my-launch
npx vibe-motion init keynote-glass ./my-launch

# Run headless DOM layout & determinism checks (catches text overlap & CSS transitions)
npx vibe-motion lint ./my-launch/index.html

# Export 6 keyframes + a 3x2 review contact sheet PNG
npx vibe-motion sheet ./my-launch/index.html -o ./my-launch/out/sheet.png

# Render frame-exact 1080p60 H.264 MP4 (or add --preview for rapid 30fps half-res drafts)
npx vibe-motion render ./my-launch/index.html -o ./my-launch/out/launch.mp4
```

Open `./my-launch/index.html` directly in any browser to scrub `t`, jump across keyframes (`K1..K6`), and toggle the `Safe` title-margin overlay.

---

## Bundled Template Packs

| Pack | Template ID | Aspect | Description |
| :--- | :--- | :---: | :--- |
| **`launch`** | `keynote-glass` | `16:9` | Frame-filling type behind solid glass. Rods, a ball and a cube refract it live and carry every change of scene. |
| **`launch`** | `terminal-cli` | `16:9` | Giant inverse-video type. The lens rides the cursor, the facts slam in edge to edge, then every frame of the render fills the screen. |
| **`launch`** | `swiss-grid` | `16:9` | Red, black and white on a real 16 x 9 module grid. One set of rings spins loose, locks to the grid, then counts your points. |
| **`compute`** | `true-diffusion` | `16:9` | **Computed, not faked**: every square of a pixel drawing is noised and sampled back with 48 DDIM steps along the exact score. Draw your own picture. |
| **`stage`** | `sitcom-dialogue` | `16:9` | Cut-paper characters acting on twos, with shots, cuts and word timing worked out from a script (compatible with **SoulReel** `script.json`). |
| **`pulse`** | `receipt-ticker` | `9:16` | Vertical `1080x1920`. A till prints one long receipt that winds into a roll, is torn off, folds into pleats and takes a stamp. For event invites and shorts. |

Scrub every template live on the [home page](https://transcendo.github.io/vibe-motion/). To run it locally, serve the repo root (`python3 -m http.server`) and open `/site/`.

---

## Why `window.seek(t)` + Headless DOM Lint?

When LLMs write raw motion graphics from scratch, three things routinely break:

1. **Wall-Clock Desync**: Models write `CSS transition` or `requestAnimationFrame` loops tied to real time, causing dropped or frozen frames under headless capture.
   - *Fix*: `vibe-motion` enforces a pure `window.seek(t)` contract and flags any non-zero CSS `transition-duration` or `animation-duration` during `vibe-motion lint`.
2. **Blind Text Collisions**: Text-only models (and even multimodal models before rendering) frequently overlap headlines or clip copy off-canvas.
   - *Fix*: `vibe-motion lint --json` samples keyframe & midpoint timestamps in headless Chrome, computes exact `getBoundingClientRect()` intersections across visible text nodes, and reports actionable JSON errors so the Agent self-repairs before rendering.
3. **Expensive Blind Renders**: Rendering 720 frames before noticing a typo wastes minutes.
   - *Fix*: `SKILL.md` mandates generating a 3×2 `contact-sheet.png` in seconds and pausing for human sign-off prior to full `1080p60` encoding.

---

## Repository Structure

```text
vibe-motion/
├── skills/vibe-motion/      # Cross-harness SKILL.md + determinism & SoulReel references
├── runtime/                 # Zero-build browser player, scrub HUD, easing & seeded PRNG
├── templates/               # Copy-pasteable templates (launch / compute / stage / pulse)
├── src/                     # Zero-API TypeScript CLI (CDP capture, DOM lint, sheet, ffmpeg pipe)
├── site/                    # Home page: a scroll-driven WebGL film + live templates (GitHub Pages)
└── tests/                   # Automated contract, registry & headless DOM-lint test suite
```

## Development

```bash
git clone git@github.com:Transcendo/vibe-motion.git
cd vibe-motion
npm install
npm run verify
```

## License

Released under the [MIT License](LICENSE). Commercial and studio productions are unrestricted.
