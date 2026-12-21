---
name: vibe-motion
description: A collection of video templates you copy into the user's project, own and edit. Picture and sound are computed from code, with no footage, stock, generative model or API key. Use when asked to create, storyboard, preview, lint, or render product launch videos, 3D mechanical animations, procedurally drawn ink films, algorithm/concept explainers, episodic dialogue shorts (including SoulReel script.json), or vertical motion posters as MP4s without After Effects.
---

# Vibe Motion

A collection of video templates. Copy the closest one into the user's project, write their brief, README, concept or script into it, show six stills, and render it to MP4 after they say yes. The copied folder belongs to the user: it carries its own `runtime/` and needs neither this repository nor a framework.

Picture and sound are both computed from code. Do not add filmed footage, stock clips, stock music or AI-generated media unless the user supplies them. Openly licensed 3D models are fine (Phase 1, step 2 links the index). No LLM API key is needed: the reasoning and the edits happen in the coding agent you are running in.

## Small 3D elements

The files in this section are in the `~/.vibe-motion` clone, not next to this skill. If the clone is missing, make and build it first (the second block in Phase 1, step 1).

When asked for a single part, keep the host scene intact. Look up its ID and inputs in `~/.vibe-motion/elements/catalog.json` or the [3D elements gallery](https://transcendo.github.io/vibe-motion/elements/). Hand off `~/.vibe-motion/elements/assets/<id>.png` for a transparent still or `~/.vibe-motion/elements/assets/<id>.glb` for an animated model. For HTML, copy `~/.vibe-motion/dist/vibe-elements.js` beside the target page, add the script once and insert a `<vibe-part name="scan-ring"></vibe-part>` tag. Call `Vibe3D.seekAll(t)` inside the host's existing seek function. For direct Three.js integration use the selected module in `~/.vibe-motion/elements/parts/` and `~/.vibe-motion/elements/kit.js`. See `~/.vibe-motion/elements/README.md` for composition and data inputs.

For small science overlays, look up `~/.vibe-motion/elements/combinations.json`. Try `<vibe-part combo="thin-lens"></vibe-part>` or `combo="convolution"`. The gallery copies editable layer data with per-layer colour, tilt, position, scale, phase and optional input. You can repeat an ID. For measurements use the scene's data. Label example values, schematic orbits and illustrative weights appropriately. Manual values are held fixed in GLB exports.

## 4-Phase Production Workflow

### Phase 1: Environment Check & Template Match

1. Check the machine once (Node 22+, Chrome or Chromium, and ffmpeg are required). Commands run through `npx`, so there is nothing to install:
   ```bash
   npx -y @transcendo/vibe-motion doctor
   npx -y @transcendo/vibe-motion list
   ```
   The package name is `@transcendo/vibe-motion`; plain `npx vibe-motion` does not work. You need a clone only to read the parts and sound lists under `~/.vibe-motion/`, or when npm is out of reach:
   ```bash
   git clone --depth 1 https://github.com/Transcendo/vibe-motion ~/.vibe-motion
   (cd ~/.vibe-motion && npm ci && npm run build)
   ```
   If `~/.vibe-motion` already exists, run `git -C ~/.vibe-motion pull` in place of the first line. `node ~/.vibe-motion/dist/cli.js` then takes the same commands as `npx -y @transcendo/vibe-motion`.
2. Select the closest visual foundation rather than inventing layout physics from scratch:
   - **`launch` pack** (`keynote-glass`, `terminal-cli`, `swiss-grid`): SaaS / open-source repo launches, CLI demos, typographic manifestos.
   - **`launch` pack** (`switch-3d`): A 12-second mechanical key loop in WebGL 2. Edit the palette, spring turns and key travel in `skeleton.js`. Run `node ./my-video/export.mjs ./my-video/out/switch.glb` for the animated model without the studio or camera.
   - **`compute` pack** (`true-diffusion`): True-compute math/AI simulations where real algorithms execute on Canvas. It samples with an exact score; there is no trained network in it, so do not caption it as one.
   - **`stage` pack** (`sitcom-dialogue`): 2D character dialogue scenes and episodic shorts (compatible with SoulReel `script.json`, see [references/soulreel-adapter.md](references/soulreel-adapter.md)).
   - **`stage` pack** (`hui`): An 18-second Canvas ink film. Edit the two koi palettes, school size, seed, title and seal in `skeleton.js`. Use one short title and two seal glyphs.
   - **`pulse` pack** (`receipt-ticker`): Vertical `1080x1920` (`9:16`) fast-paced event promos and social cards.
   - **External 3D / CAD / Math / UI Wheels**: Do **not** reinvent raw WebGL loaders, CAD kernels, or math typesetters from scratch when dismantling 3D gizmos or building complex explainers—check [references/ecosystem-and-3d-index.md](references/ecosystem-and-3d-index.md) for drop-in `window.seek(t)` bridges (Three.js + `.glb`, `@jscad/modeling`, Anime.js, KaTeX, D3), `runtime/callout.js` collision-free 3D leader labels, and CC0 mechanical asset repositories.
3. Scaffold a self-contained working directory (includes its own `./runtime/`):
   ```bash
   npx -y @transcendo/vibe-motion init <template-id> ./my-video
   ```

### Phase 2: Skeleton-First Authoring & Determinism Rules

1. **Edit `skeleton.js` first** to inject the user's copy, metrics, timestamps, dialogue lines, or simulation parameters. Keeping the proven visual skin intact guarantees high visual polish across every model tier.
2. When customizing `index.html` visuals or adding new scene beats, strictly obey [references/scene-contract.md](references/scene-contract.md):
   - Every visual state MUST be a pure function of `t` inside `window.seek(t)`.
   - **NEVER** use `CSS transition`, `CSS @keyframes`, `setInterval`, or unseeded `Math.random()` (use `mulberry32(seed)` from `./runtime/easing.js`).
   - To move or scale type, draw it with `createPrinter` from `./runtime/print.js`: it paints each line on a software canvas and keeps a DOM twin for the linter. Chrome antialiases moving DOM text differently depending on the previous frame, so plain DOM type does not repeat to the pixel when seeking backwards.
   - Keep primary text inside the 8% title-safe margin so nothing clips on desktop or mobile feeds.

### Optional sound before review

When sound is requested, start with the bundled audio kit (`init` automatically drops an editable `./my-video/score.json` when the template has one; read `~/.vibe-motion/audio/catalog.json` for all 52 sound IDs). Match its duration and cue times to the edited scene—or pass `--scene ./my-video/skeleton.js` to follow named beats automatically. Each `at` is the accent in seconds, including for effects with a lead-in. Omit `music` for effects only.

```bash
npx -y @transcendo/vibe-motion mix ./my-video/score.json --scene ./my-video/skeleton.js -o ./my-video/out/mix.wav
```

If the user wants choices, keep the picture and cue times fixed and offer three contrasting loops from the catalog. For an explainer try `--music loop-letter`, `--music loop-orbit` and `--music loop-horizon`. Then compare effects separately with `--sfx original`, `--sfx soft`, `--sfx bold` or `--sfx none`. The [sound check](https://transcendo.github.io/vibe-motion/audio/compare.html) plays these choices against the same picture.

For a trusted project you authored, pass `--scene ./my-video/skeleton.js` to follow named beats and scene duration. This runs the JS module locally. Review any fixed cue times as well. If the creator will pick a trending track in a publishing app, export `--music none` and leave only the timed effects in the MP4. Use `--music-file` only for an authorized local track. Keep that file out of the repository.

After lint and the sheet, add `--audio ./my-video/out/mix.wav` to preview and final render commands. Use the complete mix even for partial previews. Check the ending and listen for sync before delivery. If audio cannot be monitored, report that limitation. Keep the approval step below.

### Phase 3: Dual Automated QA & Human Approval Gate (MANDATORY STOP)

Before running a full 60fps MP4 render, always execute both local checks:

```bash
npx -y @transcendo/vibe-motion lint ./my-video/index.html --json
npx -y @transcendo/vibe-motion sheet ./my-video/index.html -o ./my-video/out/contact-sheet.png
```

- **Fix all Lint Errors**: `lint` runs headless DOM inspection across keyframes to catch text bounding-box collisions (`TEXT_OVERLAP`), off-canvas clipping (`TEXT_OVERFLOW`), and forbidden CSS transitions. Fix any reported issues immediately—this protects text-only models (such as DeepSeek) as well as multimodal models.
- **Visual Self-Review**: If your harness supports image reading, open `./my-video/out/contact-sheet.png` and inspect contrast, hierarchy, and spacing across all 6 keyframes.
- **Stop for Human Sign-Off**: Present the storyline summary and `./my-video/out/contact-sheet.png` path to the user. Wait for explicit confirmation before starting full-resolution rendering (unless the user explicitly asked for one-shot full render).

### Phase 4: Deterministic Render & Delivery

1. For rapid motion-rhythm iteration:
   ```bash
   npx -y @transcendo/vibe-motion render ./my-video/index.html --preview -o ./my-video/out/preview.mp4
   ```
2. For final master delivery (`1080p60` / `bt709` / `+faststart` / automatic `ffprobe` + SHA-256 verification):
   ```bash
   npx -y @transcendo/vibe-motion render ./my-video/index.html -o ./my-video/out/final.mp4
   ```
   *(Optional audio track: append `--audio ./path/to/soundtrack.wav`.)*
