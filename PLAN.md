# PLAN.md — Project Positioning, Architecture & Roadmap

> **Current Status**: `v0.1.0 (M1 Complete & Verified)` — Core `seek(t)` runtime, zero-API TypeScript CLI (`doctor / list / init / lint / sheet / render / verify`), cross-harness `SKILL.md`, synchronized live gallery (`site/index.html`), and 6 flagship templates across 4 packs are implemented and verified.

---

## 1. Problem & Strategic Positioning

Coding Agents (Claude Code, Codex, Antigravity/Gemini, Cline/DeepSeek) can generate code-driven motion graphics, but **raw prompting fails in production**:
- Wall-clock CSS animations drop frames or desynchronize during video capture;
- Models frequently overlap text boxes, overflow safe margins, or drift in visual taste;
- Teams hesitate to adopt heavy frameworks with multi-seat commercial licensing hurdles for simple automated video generation.

**Our Solution (`vibe-motion`)**:
Position the project as **the `shadcn/ui` of deterministic code animation + a universal Agent Director Skill**:
1. **Curated Skeleton + Skin Templates**: Copy a self-contained HTML/Canvas skin (`npx vibe-motion init <id>`), edit `skeleton.js` data/timings, and get consistent studio aesthetics regardless of which LLM or harness drives the edits.
2. **Deterministic `window.seek(t)` + Headless DOM Lint**: Catch CSS transition violations, off-screen text clipping, and bounding-box collisions via headless Chrome *before* encoding video.
3. **Zero LLM API Key Footprint**: No model SDKs, no billing wrappers—works natively inside every major Coding Agent via `npx skills add Transcendo/vibe-motion`.

---

## 2. Four Template Families

| Pack | Target Scenarios | M1 Delivered Templates | M2 Planned Additions |
| :--- | :--- | :--- | :--- |
| **`launch`** | Open-source repo & SaaS product launches, developer demos, manifestos | `keynote-glass`, `terminal-cli`, `swiss-grid` | — (3/3 complete) |
| **`compute`** | **True-Compute Lab**: real math/AI algorithms executing live per frame | `true-diffusion` | `lexicon-card` (concept flashcard), `oscilloscope-wave` (signal/softmax wave) |
| **`stage`** | Character theatre & episodic dialogue (`SoulReel` `script.json` downstream) | `sitcom-dialogue` | `stickman-lab` (rule-world explorer), `ink-scroll` (vertical Eastern ink narrative) |
| **`pulse`** | Vertical `9:16` (`1080x1920`) high-tempo social shorts & offline event invites | `receipt-ticker` | `kinetic-flash` (120BPM beat typography), `glitch-poster` (cyber event promo) |

---

## 3. Milestone Roadmap

| Milestone | Scope | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **M1: Core Engine & Founding 6 Skins** | `runtime/` (`easing.js`, `player.js`), `src/` CLI (`doctor`, `list`, `init`, `lint`, `sheet`, `render`, `verify`), `skills/vibe-motion/SKILL.md`, `site/index.html` synced gallery, 6 templates across all 4 packs, bilingual READMEs, CI + GitHub Pages workflow | `npm run verify` passes; all 6 templates pass headless `lint`; real `sheet` PNG and `render` MP4 verified via `ffprobe` | **DONE** |
| **M2: Full 12-Skin Matrix & Script Adapter** | Add remaining 6 templates (`lexicon-card`, `oscilloscope-wave`, `stickman-lab`, `ink-scroll`, `kinetic-flash`, `glitch-poster`); add CLI helper `vibe-motion from-script <script.json>` for one-command episodic scene generation; optional procedural WebAudio/WAV cue generator | All 12 templates pass `lint` and play in sync on `site/index.html`; `script.json` end-to-end sample tested | Planned |
| **M3: Multi-Model Visual Benchmark & Launch** | Run identical prompts across Claude, Codex (Carbon/Astra), Gemini, and DeepSeek (**Raw Prompt vs. `vibe-motion` Skill**); embed 2×2 comparison showcase GIFs/MP4s in `README.md` for launch | Reproducible benchmark prompts & side-by-side artifacts published | Planned |
