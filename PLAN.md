# vibe-motion Master Plan: Three Anchored Pillars, Researched Model Roles & Ecosystem-First Architecture

[简体中文](PLAN.zh-CN.md) · [Quick Start](README.md#start) · [Ecosystem & CC0 3D Index](skills/vibe-motion/references/ecosystem-and-3d-index.md) · [Engineering Contract](AGENTS.md) · [Audio Sync Check](#audio-check)

---

## 1. North Star: A High-Star, Immediately Usable GitHub Studio Anchored on Three Scenarios

Our goal is a **category-defining, high-star GitHub repository** that developers and creators can pick up and use immediately. Within 10 seconds of landing on the repo, visitors should see the exact three high-value jobs `vibe-motion` solves (where bare LLM webpage recording consistently fails):

1. **Product Launch & Promo Trailers (产品宣传片)**
   - Turn a `README.md`, product metrics, CLI workflow, or real product UI screenshots into a scored `16:9` launch trailer (GitHub, X, Product Hunt, YouTube, Bilibili) or `9:16` social promo (Shorts, Reels, Xiaohongshu, TikTok) in minutes.
2. **Daily Vibe Coding Explainers (Vibe Coding 硬核科普日更)**
   - Ship continuous, high-retention visual explainers ("one concept today, another tomorrow"—AI sampling, algorithms, math intuition, wave/physics simulations) backed by real per-frame computation, automated text-collision linting, and 52 synthesized MIT sounds.
3. **3D Mechanical & Gizmo Teardowns (3D 机械与小玩意儿拆解讲解)**
   - Dismantle mechanical switches (`switch-3d`), planetary gears, watch escapements, camera shutters, or hardware products in exploded 3D views—complete with collision-free 2D engineering leader lines (`runtime/callout.js`), synchronized mechanical latch/spring SFX, and two-way animated `.glb` interoperability with Blender. **A crisp 3D teardown is both a viral technical explainer and an unforgettable hardware/brand promo.**

---

## 2. Empirical Model Research & Three-Model Division of Labor

Based on current industry coding/3D benchmarks (Frontend Code Arena, unattended 3D/WebGL spatial evaluations) and an empirical code audit of the **8 templates and 52-sound engine already shipped in this repository**, each frontier model family has distinct strengths and blind spots:

### Key Research Findings
1. **Hard-Surface Mechanical Geometry >> Freehand Organic Meshes**:
   - Across all LLMs, generating organic 3D characters/animals purely in code yields brittle meshes, whereas **parametric hard-surface engineering geometry** (gears, springs, housings, linkages, cutaways) and **orchestrating multi-node `.glb` CAD assemblies** achieve dramatically higher spatial accuracy—making **3D Mechanical Teardowns** an ideal showcase vertical.
2. **Measured Strengths of Each Model**:
   - **Claude (Frontend Aesthetics, Editorial Typography & UI-to-Canvas Polish — #1)**:
     - *Evidence*: Industry gold standard for UI design taste, layout spacing, CSS/DOM hierarchy, and interactive web surfaces—demonstrated in this repo's live scored gallery (`site/index.html`), `swiss-grid`, pleated `receipt-ticker`, and `runtime/print.js` deterministic DOM-twin typography.
     - *Trade-off*: Deriving complex 3D mechanical sweep normals, GLSL shadow maps, or raw DSP synthesis filters takes more iterations than GPT.
   - **GPT / Codex (Parametric 3D Math, GLSL Shaders, Procedural DSP Audio & Binary Pipelines — #1)**:
     - *Evidence*: Superior mathematical rigor in vector kinematics, GLSL vertex/fragment shaders, DSP synthesis, and binary container specs—demonstrated in `switch-3d` (millimeter-accurate 5-part key switch geometry, dual-pass WebGL2 softbox shadow studio, zero-dependency animated `.glb` morph-target exporter) and `audio/` (52 lossless `48 kHz` synthesized sounds with `-19 LUFS` loudness matching).
     - *Trade-off*: Left unguided, tends to hand-write 600+ lines of raw WebGL boilerplate from scratch and omit viewer-facing HUD callout copy.
   - **Gemini (The Brain — Whole-Repo Strategy, Multimodal Director, 3D Spatial Orchestration & Ecosystem Integration)**:
     - *Evidence*: Massive native context window, top-tier spatial/WebGL scene planning, and multimodal frame/video critique. Excels at **setting repository strategy, preventing wheel-reinvention, auditing open-source license safety, decomposing briefs into exact storyboards + shared `beats`, critiquing 6-frame `sheet` outputs, and designing community growth flywheels**.

### Multi-Model Studio Philosophy (Clear Direction, Creative Autonomy)

**Core Principle**: The Brain (**Gemini**) defines the **strategic direction, anchored scenarios, permissive ecosystem/license guardrails, resource indexes, and objective release gates**—without micromanaging or locking executors into rigid, predefined template names. **Claude** and **GPT** retain full creative and engineering autonomy to invent shots, choose compelling 3D mechanisms or visual styles, and combine MIT/CC0 open-source wheels where each model shines brightest.

| Role | Model | Strength Quadrant & Creative Latitude |
| :--- | :--- | :--- |
| **Brain (Strategy & Ecosystem Architecture)** | **Gemini** | Owns North Star positioning, three scenario anchors, permissive ecosystem & license curation, architectural invariants, objective QA release gates, and community growth/hackathon frameworks. |
| **Frontend Aesthetics, Typography & UI Craft** | **Claude** | Full creative latitude across editorial visual design, product UI presentation, kinetic typography, engineering HUD overlays, and interactive web gallery experiences—ensuring effortless visual polish and `0` `lint` collisions. |
| **3D Mechanics, True-Compute & Audio/Video Engine** | **GPT** | Full engineering & creative latitude across parametric 3D gizmo/mechanical teardowns, Three.js/WebGL shaders, `.glb` interoperability, true mathematical/physical simulations, procedural sound synthesis, and `ffmpeg` frame/audio sync. |

---

## 3. High-Star Ecosystem Philosophy: Never Reinvent Existing Wheels

To become a widely starred, daily-driver GitHub repository, **we never rebuild what mature open-source ecosystems already do brilliantly—we bridge and index them, and build only our unique deterministic glue.**

### A. Clear Differentiation vs. Existing Video-as-Code Tools
- **vs. Remotion (60k+ Stars)**: Remotion shines for React teams but requires a React bundler and **paid company licensing above 3 seats**. `vibe-motion` is **100% MIT for any team size**, zero-build HTML/Canvas/Three.js native, and ships with headless text-collision `lint` + 52 MIT synthesized sounds out of the box.
- **vs. Manim (42k+ Stars)**: Manim excels at Python math proofs but suffers from heavy Python/LaTeX setup and rigid academic styling unsuited for SaaS product promos or PBR 3D hardware teardowns.
- **vs. Motion Canvas (19k+ Stars)**: No custom generator (`yield*`) DSL for LLMs to hallucinate—agents write standard Web/Three.js/Anime.js code behind one function: `window.seek(t)`.

### B. Giant Open-Source Wheels We Integrate & Index (Do Not Reinvent)
Documented for humans and agents in [ecosystem-and-3d-index.md](skills/vibe-motion/references/ecosystem-and-3d-index.md):
1. **3D Engines & Parametric Mechanical CAD**:
   - **Three.js (MIT)** (`GLTFLoader` + `AnimationMixer.setTime(t)` + PBR lighting) for dismantling existing multi-node `.glb` hardware/mechanical assemblies without raw WebGL boilerplate;
   - **`@jscad/modeling` (MIT)**, **`manifold-3d` (Apache-2.0)**, and **`replicad` (MIT)** for parametric gears, boolean cross-section cutaways, and precision CAD parts;
   - Two-way **Blender / FreeCAD `.glb` pipeline** (import external `.glb` assemblies into `vibe-motion`, or export procedural animated `.glb`s like `switch-3d` into Blender).
2. **Massive Permissive (CC0 / MIT / Public Domain) Asset Repositories**:
   - Direct lookup index to **Khronos `glTF-Sample-Assets`**, **Poly Haven** (CC0 studio HDRIs & PBR metals), **ambientCG** (2,000+ CC0 materials), **Kenney 3D Kits** (CC0 modular hardware), **NASA 3D Resources**, and **Smithsonian Open Access 3D** (historical clocks & mechanisms).
3. **2D Timelines, Math, Charts & Icons (License-Vetted)**:
   - **Anime.js v4 (MIT, `.seek(t * 1000)`)**, **KaTeX (MIT)**, **D3 (ISC)**, **Shiki (MIT)**, **Lucide / Simple Icons**;
   - **Explicit License Guardrails**: Blocks **GSAP** (proprietary Webflow license with competitive-builder restriction—not MIT) and **CC-BY-NC** 3D models.

### C. The Four Unique Wheels Only `vibe-motion` Builds
1. **Deterministic `window.seek(t)` Frame Capture Harness**: Steps any HTML, Canvas, Three.js, or Anime.js scene frame-by-frame via Chrome CDP into `ffmpeg` at exact `1080p60` with zero dropped frames.
2. **`runtime/print.js` + `runtime/callout.js` (3D-to-2D Collision-Free Engineering Callouts)**: Projects 3D mechanical part anchors to 2D screen rails, automatically separates bunched labels inside the 8% safe margin, draws crisp leader lines, and exposes DOM twins to `lint`.
3. **Headless Chrome Layout `lint` + 6-Frame `sheet` Human Review Gate**: Eliminates text overlaps, margin clipping, and blind full-render retries across both multimodal and text-only models.
4. **52 MIT Procedural Sounds + `--scene` Beat-Synced Mixer (`audio/`)**: `init` scaffolds `score.json` alongside `skeleton.js`; `--scene` keeps audio accents locked to retimed visual beats at `48 kHz` sample accuracy, paired with browser A/B/C auditioning (`audio/compare.html`).

---

## 4. Roadmap to a High-Star Repository (M1 → M4)

### M1 · Deterministic Core, 8 Flagship Templates, 52 Sounds & 3D Callout Runtime (Completed)
- [x] Zero-key TypeScript CLI (`doctor / list / init / lint / sheet / render / verify`) with automatic `runtime/` (including `callout.js`) and `score.json` scaffolding on `init`.
- [x] Eight templates across four packs: `switch-3d` (WebGL2 mechanical switch teardown + animated GLB export), `hui` (18s procedural ink koi film), `keynote-glass`, `terminal-cli`, `swiss-grid`, `true-diffusion`, `sitcom-dialogue`, and `receipt-ticker`.
- [x] 52 MIT synthesized clips, shared browser/CLI PCM mixer (`audio/mix-core.js`), `--scene` beat tracking, and live A/B/C comparison page (`audio/compare.html`).
- [x] Curated open-source bridge guide & CC0 3D/motion asset index (`skills/vibe-motion/references/ecosystem-and-3d-index.md`).

### M2 · Flagship Showcases Across All 3 Pillars + Raw-LLM Baseline Proof (Current Focus)
Within the three anchored scenarios, executor models have full freedom to select subjects, combine permissive libraries, and craft standout showcase films:
1. **3D Mechanical & Gizmo Teardowns**: Combine parametric engineering geometry or external CC0 multi-node `.glb` assemblies (via Three.js or WebGL), clean engineering callouts, and synchronized mechanical sound effects—demonstrating fast, reusable 3D teardowns with two-way Blender `.glb` support.
2. **Real Product Launch & Promo Films**: Move beyond text-only slides by incorporating real product UI views, sharp feature framing, and `16:9` / `9:16` deliverables built directly from real project `README`s.
3. **Daily Vibe Coding Explainers & Bare-Prompt Baseline**: Ship true-compute visual explainers and publish side-by-side comparisons (identical prompt on a bare LLM vs. `vibe-motion`) in the `README` to make the determinism, layout-lint, and audio-sync gap unmistakable.

### M3 · Reusable Ecosystem Connectors (Extracted from Proven Films)
Extract shared abstractions only after multiple real films prove the pattern (avoiding speculative template bloat):
1. **Drop-In `.glb` & Parametric CAD Teardown Bridges**: Streamline bringing external Blender/CAD/CC0 `.glb` assemblies or `@jscad/modeling` / `replicad` / `manifold-3d` parts into `window.seek(t)`.
2. **Product UI Showcase & Multi-Shot Sequencing**: When multi-beat product trailers repeatedly need scene stitching (`Hook -> Demo -> Proof -> CTA`), promote shared sequencing and unified soundtrack utilities.
3. **Explainer Primitives (KaTeX / Anime.js / D3 / Shiki)**: Package reusable math, code-walkthrough, and state-comparison helpers proven across daily explainers.

### M4 · Ecosystem Growth: Interactive Resource Hub & 48h Three-Track Challenge
1. **Interactive Ecosystem & CC0 Asset Explorer on GitHub Pages**: Turn the site into both a live template studio and a searchable directory of permissive 3D mechanical models, `seek(t)` library snippets, and copyable agent prompts.
2. **Vibe Motion 48h Three-Track Challenge** *(co-promoted across `skills.sh`, indie hacker, Blender/CAD, and AI explainer communities)*:
   - **Track 1 · Show Your Ship**: A 15–30s scored promo for the entrant's own repo/product (built-in viral incentive: every entry is an asset the builder immediately posts on X / Product Hunt / social feeds);
   - **Track 2 · Explain One Thing**: A 20s true-compute visual explainer;
   - **Track 3 · Awesome Teardown**: A 3D mechanical/gadget exploded-view explainer using parametric CAD or CC0 `.glb` assets.
   - **CI-Automated Fair Judging**: PR submissions are automatically validated by GitHub Actions (`lint` 0 collisions, forward/reverse `seek(t)` pixel identity, `sheet` generation), with winners featured in the live remix gallery.

---

## 5. Release Gate & Audio Sync Verification

Every template and official showcase must pass four checks:
1. **Zero-Lock-In Reproducibility**: Reproducible from public files and MIT/CC0 assets with one visible user edit and no private keys or manual timeline software.
2. **Muted + Scored Human Sign-Off**: Inspect the 6-frame `sheet`, then watch muted and scored cuts end-to-end (clear subject within 2s, zero text overlap/clipping, clean beat hits).
3. **Pixel Determinism & Stream Verification**: `npm run verify` passes; forward and reverse PNG captures at 6 timestamps match pixel-for-pixel; masters verify at `1920×1080` (or `1080×1920`) `60 fps` H.264 `bt709` + `48 kHz` stereo AAC with `SHA-256`.
4. **Sub-Frame Audio Cue Alignment**: Verify encoded audio cue timing independently of `verify-output.ts`.

### Audio check

Run in a fresh checkout after `npm ci && npm run build` and `node dist/cli.js doctor`:

```bash
node dist/cli.js init true-diffusion out/plan-check
node dist/cli.js lint out/plan-check/index.html --json
ffmpeg -v error -f lavfi -i "sine=frequency=880:sample_rate=48000:duration=0.06" \
  -af "afade=t=out:st=0.01:d=0.05,adelay=9400:all=1,apad=whole_dur=12" \
  -ac 2 -c:a pcm_s16le out/plan-cue.wav
node dist/cli.js render out/plan-check/index.html --preview --from 9 --to 11 \
  --audio out/plan-cue.wav -o out/plan-cue.mp4 --json
ffprobe -v error -show_entries stream=codec_name,duration,nb_frames,sample_rate,channels \
  -of json out/plan-cue.mp4
ffmpeg -hide_banner -nostats -i out/plan-cue.mp4 -vn \
  -af silencedetect=noise=-35dB:d=0.05 -f null -
```

Expect 60 video frames across 2.000 seconds and `48 kHz` stereo AAC, with the first `silence_end` within one preview frame of `0.400 s` (`9.4 − 9.0`; baseline at `c768669`: `0.400042 s`).
