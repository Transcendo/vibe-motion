<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><img src="docs/assets/hero.webp" alt="The word seek(t) built from cubes" width="100%"></a>
</p>

<h1 align="center">vibe-motion</h1>

<p align="center">
  Turn the coding agent you already use into a deterministic 60fps scored video studio—built for <strong>Product Launch Trailers</strong>, <strong>Daily Vibe Coding Explainers</strong>, and <strong>3D Mechanical Teardowns</strong>.
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><strong>See it run</strong></a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="PLAN.md">Master plan</a> ·
  <a href="skills/vibe-motion/references/ecosystem-and-3d-index.md">3D &amp; ecosystem index</a> ·
  <a href="https://transcendo.github.io/vibe-motion/elements/">3D elements</a> ·
  <a href="skills/vibe-motion/SKILL.md">Agent skill</a> ·
  <a href="LICENSE">MIT</a>
</p>

Raw LLM webpage recordings fail in production: heavy frames drop, copy collides off-screen, handwritten 3D shaders get brittle, and mute clips lose viewers. Instead of reinventing existing ecosystems, `vibe-motion` connects the web's best permissive wheels (HTML/Canvas, Three.js `.glb` assemblies, parametric CAD, math &amp; chart libraries) to a pure `window.seek(t)` frame clock, headless Chrome layout linting (`lint`), collision-free 3D engineering callouts (`runtime/callout.js`), 6-frame review sheets (`sheet`), and 52 MIT synthesized sounds (`audio/`) for three high-impact jobs:

1. **Product Launch &amp; Promo Videos**: Turn a `README`, feature brief, CLI demo, or UI showcase into a scored `16:9` launch trailer or `9:16` social promo in minutes.
2. **Daily Vibe Coding Explainers**: Ship continuous technical, mathematical, and AI visual explainers driven by real per-frame computation.
3. **3D Mechanical &amp; Gizmo Teardowns**: Dismantle switches, gear trains, shutters, or hardware products in exploded 3D views (bridge external CC0 `.glb` assemblies or export animated `.glb`s straight to Blender)—doubling as viral explainers and crisp hardware promos.

It runs inside the agent you already use (Claude Code, Codex, Gemini / Antigravity, Cursor, Cline), with **zero LLM API keys** to set up.

## Eight templates

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/switch-3d/"><img src="docs/assets/switch-3d.webp" alt="An orange key lifts out of a keyboard and separates into five moving parts" width="100%"></a>
      <br><strong>switch-3d</strong> · 16:9 · 12 s<br>
      Press a key, follow the brass spring, then watch the switch snap back together. Built in WebGL 2. <a href="#remix-the-switch-or-the-koi">Export the animated GLB</a>. <a href="templates/launch/switch-3d/">Source</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/hui/"><img src="docs/assets/hui.webp" alt="Two koi circle a red sun that opens onto an ink landscape" width="100%"></a>
      <br><strong>hui · 洄</strong> · 16:9 · 18 s<br>
      Two koi swim through a school of 528 fish. Canvas draws the fins, ink washes and river reflections. <a href="templates/stage/hui/">Source</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/keynote-glass/"><img src="docs/assets/keynote-glass.webp" alt="keynote-glass" width="100%"></a>
      <br><strong>keynote-glass</strong> · 16:9 · 12 s<br>
      Frame-filling type behind solid glass that really refracts it. For product launches.
    </td>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/terminal-cli/"><img src="docs/assets/terminal-cli.webp" alt="terminal-cli" width="100%"></a>
      <br><strong>terminal-cli</strong> · 16:9 · 10 s<br>
      Giant terminal type, then every frame of the render on one screen. For command-line tools.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/swiss-grid/"><img src="docs/assets/swiss-grid.webp" alt="swiss-grid" width="100%"></a>
      <br><strong>swiss-grid</strong> · 16:9 · 10 s<br>
      Red, black, white and one set of rings on a real grid. For a manifesto or a claim.
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/compute/true-diffusion/"><img src="docs/assets/true-diffusion.webp" alt="true-diffusion" width="100%"></a>
      <br><strong>true-diffusion</strong> · 16:9 · 12 s<br>
      A picture is scattered into noise and sampled back in 48 real diffusion steps. For explaining AI. Draw your own picture.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/sitcom-dialogue/"><img src="docs/assets/sitcom-dialogue.webp" alt="sitcom-dialogue" width="100%"></a>
      <br><strong>sitcom-dialogue</strong> · 16:9 · 12 s<br>
      Cut-paper characters. Shots, cuts and word timing are worked out from a script file. For short stories. Works with <a href="skills/vibe-motion/references/soulreel-adapter.md">SoulReel scripts</a>.
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/pulse/receipt-ticker/"><img src="docs/assets/receipt-ticker.webp" alt="receipt-ticker" width="100%"></a>
      <br><strong>receipt-ticker</strong> · 9:16 · 10 s<br>
      One long receipt prints, rolls up, folds and gets stamped. For event invites and shorts.
    </td>
  </tr>
</table>

These previews are small and run at 10 to 15 frames a second. On the [home page](https://transcendo.github.io/vibe-motion/) the real templates run at full speed with their scores, and you can type your own words into one.

## Start

### With your agent

```bash
npx skills add Transcendo/vibe-motion
```

Then ask for a film:

> Use vibe-motion to turn our README into a 12-second launch video with sound. Show me the contact sheet before you render.

The skill tells the agent to stop at the contact sheet and wait for your yes.

### By hand

You need Node 22 or later, Chrome or Chromium, and ffmpeg.

```bash
npm install -g @transcendo/vibe-motion                          # or run via `npx @transcendo/vibe-motion`

vibe-motion doctor                                              # are Chrome and ffmpeg there?
vibe-motion list                                                # see all bundled templates
vibe-motion init keynote-glass ./my-video                       # copy a template out
vibe-motion lint ./my-video/index.html                          # find text that collides or leaves the frame
vibe-motion sheet ./my-video/index.html -o sheet.png            # six stills on one PNG
vibe-motion mix ./my-video/score.json --scene ./my-video/skeleton.js -o ./my-video/out/mix.wav
vibe-motion render ./my-video/index.html --audio ./my-video/out/mix.wav -o my-video.mp4
```

Or run from a local clone (`git clone https://github.com/Transcendo/vibe-motion && cd vibe-motion && npm ci && npm run build`, then `node dist/cli.js ...`).

`my-video` is a plain folder with its own copy of the runtime. It doesn't need this repository any more.

To watch it while you edit, serve the folder (`python3 -m http.server -d my-video`) and open <http://localhost:8000>. You get a scrub bar, a button for each key frame and a title-safe guide.

### Remix the switch or the koi

Click **Download GLB** on the [live switch](https://transcendo.github.io/vibe-motion/#switch-3d), or run these commands from the repository root after [setup](#by-hand). The GLB contains the five animated parts, including the spring. Import it into Blender to set your own camera and lights.

```sh
node dist/cli.js init switch-3d ./my-switch
node my-switch/export.mjs out/switch.glb
node dist/cli.js init hui ./my-ink
```

Try either prompt with your coding agent.

> In `my-switch/skeleton.js`, make the key cobalt blue, give its inlay six arms and wind the spring nine times. Keep the 12-second loop. Show me six stills and export the updated GLB.

> In `my-ink/skeleton.js`, thin the school to 120 fish, turn the sun amber and change the title to 潮. Show me the six stills before rendering.

The [switch geometry](templates/launch/switch-3d/model.js) and [camera path](templates/launch/switch-3d/motion.js) are separate. In *Hui*, follow the [spine and fins](templates/stage/hui/carp.js) from the close-up to the [reflected mountains](templates/stage/hui/land.js). The title uses a local font, so its brushwork varies by system.

## 3D elements

[Choose from 40 parts](https://transcendo.github.io/vibe-motion/elements/) or open one of [eight editable diagrams](elements/README.md#compose-a-diagram). Try [two wave sources](https://transcendo.github.io/vibe-motion/elements/?combo=two-sources) or [slide a kernel over a matrix](https://transcendo.github.io/vibe-motion/elements/?combo=convolution). Each layer has its own position, scale, orientation, colour and phase. Use the transparent PNGs, animated GLBs or small Three.js modules in your own scene.

## Add sound

[Compare three scores on the same picture](https://transcendo.github.io/vibe-motion/audio/compare.html) · [Listen to 42 effects and ten loops](https://transcendo.github.io/vibe-motion/audio/) or open `audio/index.html` offline. The [eight editable scores](audio/README.md) combine music and timed effects. From the repository root, try the CLI film.

```sh
node audio/mix.mjs audio/scores/terminal-cli.json -o out/terminal.wav
node dist/cli.js render templates/launch/terminal-cli/index.html --preview --audio out/terminal.wav -o out/terminal.mp4
```

A score is a short JSON list of sounds and the seconds they land on. Most cues also name a beat from `skeleton.js`, so after you retime your copy, add `--scene ./my-video/skeleton.js` and those sounds move with the picture. Check the cues with fixed times by ear. For a film in another tool, `node audio/mix.mjs --export out/wav` writes every sound as its own WAV.

## What you edit

Each template keeps its words and timing in `skeleton.js` and draws the scene in `index.html` or its JavaScript modules. Most films only need the first one.

```js
export const SKELETON = {
  duration: 12,
  headline: 'Video, compiled.',
  subheadline: 'HTML in, 60 fps MP4 out. No timeline to drag.',
  metrics: [
    { value: '60', label: 'frames a second', note: 'Seek to any of them and get the same pixels.' }
  ],
  command: 'npx skills add Transcendo/vibe-motion',
  beats: { headline: 0, metrics: 3.2, command: 8.6 }   // seconds at which each part starts
  // …
};
```

Type sizes itself to the frame, so a longer headline gets smaller instead of spilling out.

## Why the frames are exact

A template is a page with one function, `window.seek(t)`. Give it a time and it draws that moment, whatever it drew before. There are no CSS transitions, no timers and no unseeded randomness.

- **`render`** sets `t`, waits for the paint, takes the picture and pipes it to ffmpeg. A slow computer takes longer. It doesn't drop frames. A sound written for second 9.4 starts at sample 451,200 of 48,000 a second, so it lands on the frame drawn for 9.4.
- **`lint`** opens the page in headless Chrome and measures every line of text at the key frames and between them. It reports collisions, text outside the frame and forbidden CSS transitions, so even a model that can't see images can fix its own layout.
- **`sheet`** puts the key frames on one PNG, so you can say no before anyone waits for a full render.

## Commands

| Command | What it does |
| :--- | :--- |
| `doctor` | Checks for Node, Chrome, ffmpeg and ffprobe |
| `list` | Lists the templates |
| `init <template> [dir]` | Copies a template and its runtime into a folder |
| `lint <scene.html>` | Checks layout and determinism |
| `sheet <scene.html> [-o file.png] [--times 1,3,5]` | Writes the contact sheet and the stills |
| `render <scene.html> [-o file.mp4] [--preview] [--from 0 --to 4] [--audio track.wav]` | Renders the film. `--preview` is half size at 30 fps |
| `verify <video.mp4>` | Reads the finished file back: codec, size, frame rate, length, SHA-256 |

Every command takes `--json`.

## Don't reinvent the wheel: 3D, CAD & motion ecosystem index

`vibe-motion` provides the deterministic capture, layout lint, 3D callout projection, and `48 kHz` audio-sync glue so your agent can plug straight into mature MIT / CC0 ecosystems (see the [Ecosystem Bridges & Permissive 3D Index](skills/vibe-motion/references/ecosystem-and-3d-index.md)):

- **3D & Parametric Mechanical CAD**: Drive multi-node `.glb` exploded views with **Three.js** (`GLTFLoader` + `AnimationMixer.setTime(t)`), generate gears and boolean cutaways with **`@jscad/modeling` / `replicad` / `manifold-3d`**, attach collision-free 2D leader labels via `./runtime/callout.js`, and round-trip animated `.glb` files with **Blender**.
- **Curated CC0 / Public Domain 3D & PBR Repositories**: Direct lookup index for [Khronos `glTF-Sample-Assets`](https://github.com/KhronosGroup/glTF-Sample-Assets), [Poly Haven](https://polyhaven.com/) (studio HDRIs & metals), [ambientCG](https://ambientcg.com/), [Kenney 3D](https://kenney.nl/assets/category:3D), [NASA 3D](https://github.com/nasa/NASA-3D-Resources), and [Smithsonian Open Access 3D](https://3d.si.edu/).
- **2D Motion, Math & Code**: Drop-in `window.seek(t)` patterns for **Anime.js v4** (MIT, `.seek(t * 1000)`), **KaTeX**, **D3**, **Shiki**, and **Lucide / Simple Icons**, complete with license guardrails to keep every project 100% commercial-safe.

## Write your own

Read the [scene contract](skills/vibe-motion/references/scene-contract.md) (one page) and the [3D & ecosystem index](skills/vibe-motion/references/ecosystem-and-3d-index.md). If you want a template in this repository, read [AGENTS.md](AGENTS.md) too; the full roadmap and multi-model studio workflow are in [PLAN.md](PLAN.md).

```text
templates/   launch, compute, stage, pulse (8 founding templates)
runtime/     player, easing, seeded random, repeatable type, 3D callout leaders (callout.js)
audio/       52 original sounds, a score per template, the mixer, the listening and comparison pages
src/         the command line: Chrome capture, lint, contact sheet, ffmpeg
skills/      the agent skill, scene contract, and 3D/ecosystem index
site/        the home page
tests/       npm run verify builds, tests and lints every template
```

To work on the home page, run `python3 -m http.server` in the repository root and open <http://localhost:8000/site/>.

## License

[MIT](LICENSE), including for commercial work.
