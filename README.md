<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><img src="docs/assets/hero.webp" alt="The word seek(t) built from cubes" width="100%"></a>
</p>

<h1 align="center">vibe-motion</h1>

<p align="center"><strong>Video is a function of t.</strong></p>

<p align="center">
  Video templates you copy, own and hand to your coding agent.<br>
  Not a framework. Not a dependency.
</p>

<p align="center">
  <a href="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml"><img src="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Transcendo/vibe-motion" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><strong>See it run</strong></a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="skills/vibe-motion/SKILL.md">Agent skill</a> ·
  <a href="https://transcendo.github.io/vibe-motion/elements/">3D elements</a> ·
  <a href="https://transcendo.github.io/vibe-motion/audio/">Sounds</a> ·
  <a href="ROADMAP.md">Roadmap</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

Picture and sound are all computed from code. There is no footage, no stock material, no generative model and no API key.

## Start

Paste this into Claude Code, Codex, Gemini, Cursor or whichever coding agent you use:

> Use https://github.com/Transcendo/vibe-motion to turn our README into a 12-second launch video with sound. Show me the six stills before you render.

To have it at hand in every project, install the skill once. After that, "use vibe-motion" is enough.

```bash
npx skills add Transcendo/vibe-motion
```

The agent copies a template into your project, writes your words into it, shows you six stills and waits for your yes. Rendering needs Node 22 or later, Chrome or Chromium, and ffmpeg on your machine. If you are the agent, follow [SKILL.md](skills/vibe-motion/SKILL.md).

## The copy is yours

Every template comes out as a plain folder:

```text
my-video/
  index.html     draws the scene
  skeleton.js    the words, the timing and the key frames
  score.json     which sound lands on which second
  runtime/       player, easing and type, in plain JavaScript
```

There is no framework underneath, nothing to build and nothing to keep up to date. The folder no longer needs this repository, so change any line of it, commit it to your own project and keep it. The command line here only checks the folder and renders it to MP4.

## Eight templates

They sit on three shelves, plus two stage films. All eight work today. [Watch them at full speed with sound](https://transcendo.github.io/vibe-motion/), and type your own words into one. The previews below are small and run at 10 to 15 frames a second.

<table>
  <tr>
    <th colspan="2" align="left">Launch films · 4</th>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/keynote-glass/"><img src="docs/assets/keynote-glass.webp" alt="Frame-filling type behind solid glass" width="100%"></a>
      <br><strong>keynote-glass</strong> · 16:9 · 12 s<br>
      Frame-filling type behind solid glass that really refracts it. For product launches. <a href="templates/launch/keynote-glass/">Source</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/terminal-cli/"><img src="docs/assets/terminal-cli.webp" alt="Giant terminal type" width="100%"></a>
      <br><strong>terminal-cli</strong> · 16:9 · 10 s<br>
      Giant terminal type, then every frame of the render on one screen. For command-line tools. <a href="templates/launch/terminal-cli/">Source</a>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/swiss-grid/"><img src="docs/assets/swiss-grid.webp" alt="Red, black and white type with one set of rings" width="100%"></a>
      <br><strong>swiss-grid</strong> · 16:9 · 10 s<br>
      Red, black, white and one set of rings on a real grid. For a manifesto or a claim. <a href="templates/launch/swiss-grid/">Source</a>
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/pulse/receipt-ticker/"><img src="docs/assets/receipt-ticker.webp" alt="A long printed receipt" width="100%"></a>
      <br><strong>receipt-ticker</strong> · 9:16 · 10 s<br>
      One long receipt prints, rolls up, folds and gets stamped. For event invites and shorts. <a href="templates/pulse/receipt-ticker/">Source</a>
    </td>
  </tr>
  <tr>
    <th align="left">Daily explainers · 1</th>
    <th align="left">3D teardowns · 1</th>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/compute/true-diffusion/"><img src="docs/assets/true-diffusion.webp" alt="A pixel picture scattered into noise" width="100%"></a>
      <br><strong>true-diffusion</strong> · 16:9 · 12 s<br>
      A picture is scattered into noise and sampled back in 48 real diffusion steps. For explaining AI. Draw your own picture. <a href="templates/compute/true-diffusion/">Source</a>
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/switch-3d/"><img src="docs/assets/switch-3d.webp" alt="An orange key lifts out of a keyboard and separates into five moving parts" width="100%"></a>
      <br><strong>switch-3d</strong> · 16:9 · 12 s<br>
      Press a key, follow the brass spring, then watch the switch snap back together. Built in WebGL 2. <a href="#remix-the-switch-or-the-koi">Export the animated GLB</a>. <a href="templates/launch/switch-3d/">Source</a>
    </td>
  </tr>
  <tr>
    <th colspan="2" align="left">Stage films · 2</th>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/hui/"><img src="docs/assets/hui.webp" alt="Two koi circle a red sun that opens onto an ink landscape" width="100%"></a>
      <br><strong>hui · 洄</strong> · 16:9 · 18 s<br>
      Two koi swim through a school of 528 fish. Canvas draws the fins, ink washes and river reflections. <a href="templates/stage/hui/">Source</a>
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/sitcom-dialogue/"><img src="docs/assets/sitcom-dialogue.webp" alt="Cut-paper characters talking" width="100%"></a>
      <br><strong>sitcom-dialogue</strong> · 16:9 · 12 s<br>
      Cut-paper characters. Shots, cuts and word timing are worked out from a script file. For short stories. Works with <a href="skills/vibe-motion/references/soulreel-adapter.md">SoulReel scripts</a>. <a href="templates/stage/sitcom-dialogue/">Source</a>
    </td>
  </tr>
</table>

**Coming next.** These are not in the repository yet:

- part labels in a teardown. The label helper, `runtime/callout.js`, is written and tested, but no template uses it so far
- the same prompt given to a bare model and to vibe-motion, side by side
- a launch film built around real product screens, and more explainers and teardowns

The [roadmap](ROADMAP.md) has the rest.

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

## By hand

You need Node 22 or later, Chrome or Chromium, and ffmpeg.

```bash
npm install -g @transcendo/vibe-motion

vibe-motion doctor                                         # are Chrome and ffmpeg there?
vibe-motion list                                           # see the templates
vibe-motion init keynote-glass ./my-video                  # copy one out
vibe-motion lint ./my-video/index.html                     # find text that collides or leaves the frame
vibe-motion sheet ./my-video/index.html -o sheet.png       # six stills on one PNG
vibe-motion render ./my-video/index.html -o my-video.mp4   # 1080p60 H.264
```

To skip the install, write `npx @transcendo/vibe-motion` in place of `vibe-motion`. To run it from source, clone this repository, run `npm ci && npm run build`, and use `node dist/cli.js`.

To watch it while you edit, serve the folder (`python3 -m http.server -d my-video`) and open <http://localhost:8000>. You get a scrub bar, a button for each key frame and a title-safe guide.

### Remix the switch or the koi

Click **Download GLB** on the [live switch](https://transcendo.github.io/vibe-motion/#switch-3d), or run these commands after [installing the command line](#by-hand). The GLB contains the five animated parts, including the spring. Import it into Blender to set your own camera and lights.

```sh
vibe-motion init switch-3d ./my-switch
node my-switch/export.mjs out/switch.glb
vibe-motion init hui ./my-ink
```

Try either prompt with your coding agent.

> In `my-switch/skeleton.js`, make the key cobalt blue, give its inlay six arms and wind the spring nine times. Keep the 12-second loop. Show me six stills and export the updated GLB.

> In `my-ink/skeleton.js`, thin the school to 120 fish, turn the sun amber and change the title to 潮. Show me the six stills before rendering.

The [switch geometry](templates/launch/switch-3d/model.js) and [camera path](templates/launch/switch-3d/motion.js) are separate. In *Hui*, follow the [spine and fins](templates/stage/hui/carp.js) from the close-up to the [reflected mountains](templates/stage/hui/land.js). The title uses a local font, so its brushwork varies by system.

## 3D elements

[Choose from 40 parts](https://transcendo.github.io/vibe-motion/elements/) or open one of [eight editable diagrams](elements/README.md#compose-a-diagram). Try [two wave sources](https://transcendo.github.io/vibe-motion/elements/?combo=two-sources) or [slide a kernel over a matrix](https://transcendo.github.io/vibe-motion/elements/?combo=convolution). Each layer has its own position, scale, orientation, colour and phase. Use the transparent PNGs, animated GLBs or small Three.js modules in your own scene.

## Add sound

[Compare three scores on the same picture](https://transcendo.github.io/vibe-motion/audio/compare.html) · [Listen to 42 effects and ten loops](https://transcendo.github.io/vibe-motion/audio/) or open `audio/index.html` offline. Every template has an [editable score](audio/README.md) that combines music and timed effects, and `init` copies it out as `score.json`.

```sh
vibe-motion mix ./my-video/score.json --scene ./my-video/skeleton.js -o out/mix.wav
vibe-motion render ./my-video/index.html --preview --audio out/mix.wav -o out/my-video.mp4
```

A score is a short JSON list of sounds and the seconds they land on. Most cues also name a beat from `skeleton.js`. With `--scene`, those sounds move with the picture after you retime it. Check the cues with fixed times by ear. For a film in another tool, `vibe-motion mix --export out/wav` writes every sound as its own WAV.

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
| `mix <score.json> -o <file.wav> [--scene skeleton.js]` | Mixes a score to WAV. `mix --help` lists the music and effect options |
| `render <scene.html> [-o file.mp4] [--preview] [--from 0 --to 4] [--audio track.wav]` | Renders the film. `--preview` is half size at 30 fps |
| `verify <video.mp4>` | Reads the finished file back: codec, size, frame rate, length, SHA-256 |

Every command except `mix` takes `--json`. The next npm release adds `--version`, and `add` as another name for `init`. Both already work from source.

## Bring your own libraries

Anything that can draw a given moment fits inside `seek(t)`. The [3D and library index](skills/vibe-motion/references/ecosystem-and-3d-index.md) shows how to connect Three.js with `.glb` models, JSCAD and other CAD kernels, Anime.js, KaTeX, D3 and Shiki. It also lists where to find openly licensed models and materials, and which licences to avoid in commercial work.

## Write your own

Read the [scene contract](skills/vibe-motion/references/scene-contract.md) (one page). To add a template to this repository, read [CONTRIBUTING.md](CONTRIBUTING.md).

```text
templates/   launch, compute, stage, pulse (eight templates)
runtime/     player, easing, seeded random, repeatable type, 3D part labels
audio/       52 original sounds, a score per template, the mixer, the listening and comparison pages
elements/    40 transparent 3D parts and eight diagrams
src/         the command line: Chrome capture, lint, contact sheet, ffmpeg
skills/      the agent skill, the scene contract, the 3D and library index
site/        the home page
tests/       npm run verify builds, tests and lints every template
```

To work on the home page, run `python3 -m http.server` in the repository root and open <http://localhost:8000/site/>.

## License

[MIT](LICENSE), including for commercial work.
