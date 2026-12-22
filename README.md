<h1 align="center">vibe-motion</h1>

<p align="center"><strong>Video templates you copy, own and hand to your coding agent.</strong></p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/film/"><img src="docs/assets/film.webp" alt="A koi pond turns out to be a keycap; the camera flies into nine films on nine keys" width="100%"></a>
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><strong>Type your words into one and download the MP4</strong></a> ·
  <a href="https://transcendo.github.io/vibe-motion/film/">Watch this film with sound</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml"><img src="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://www.npmjs.com/package/@transcendo/vibe-motion"><img src="https://img.shields.io/npm/v/@transcendo/vibe-motion" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Transcendo/vibe-motion" alt="MIT licence"></a>
</p>

Picture and sound are both computed from code: no footage, no stock, no generative model, no API key. The film above is made the same way. [Its source](site/film/) is in this repository: the nine templates play on nine keycaps, and the camera flies through them in one take.

## Try it

**In the browser.** [Open the site](https://transcendo.github.io/vibe-motion/), pick a film, type your own words, drop in a screenshot and press **Download MP4**. The film is made on your computer. Nothing is uploaded and there is no account.

**With your coding agent.** Paste this into Claude Code, Codex, Gemini, Cursor or whichever you use:

> Use https://github.com/Transcendo/vibe-motion to turn our README into a launch film with sound. Show me the stills before you render.

To have it at hand in every project, install the skill once. After that, "use vibe-motion" is enough.

```bash
npx skills add Transcendo/vibe-motion
```

**By yourself.** You need Node 22 or later and Chrome. The npm package is a 140 kB download with no dependencies.

```bash
npx -y @transcendo/vibe-motion init app-launch my-video
npx -y @transcendo/vibe-motion preview my-video
npx -y @transcendo/vibe-motion render my-video
```

`preview` opens the film and reloads it whenever you save a file. `render` writes a 1080p60 MP4 with its sound.

## Nine templates

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#app-launch"><img src="docs/assets/app-launch.webp" alt="A product screenshot standing up as a slab while its parts lift out" width="100%"></a>
      <br><strong>app-launch</strong> · 16:9 or 9:16 · 15 s<br>
      Your real screenshot becomes a solid slab, and the parts you mark lift out of it. For apps and sites. <a href="templates/launch/app-launch/">Source</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#keynote-glass"><img src="docs/assets/keynote-glass.webp" alt="Frame-filling type behind solid glass" width="100%"></a>
      <br><strong>keynote-glass</strong> · 16:9 · 12 s<br>
      Frame-filling type behind glass that really refracts it. For product launches. <a href="templates/launch/keynote-glass/">Source</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#terminal-cli"><img src="docs/assets/terminal-cli.webp" alt="Giant terminal type" width="100%"></a>
      <br><strong>terminal-cli</strong> · 16:9 · 10 s<br>
      Giant terminal type, then every frame of the film on one screen. For command-line tools. <a href="templates/launch/terminal-cli/">Source</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#swiss-grid"><img src="docs/assets/swiss-grid.webp" alt="Red, black and white type with one set of rings" width="100%"></a>
      <br><strong>swiss-grid</strong> · 16:9 · 10 s<br>
      Red, black, white and one set of rings on a real grid. For making a claim. <a href="templates/launch/swiss-grid/">Source</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#receipt-ticker"><img src="docs/assets/receipt-ticker.webp" alt="A long printed receipt" width="100%"></a>
      <br><strong>receipt-ticker</strong> · 9:16 · 10 s<br>
      One long receipt prints, rolls up, folds and gets stamped. For invites and shorts. <a href="templates/pulse/receipt-ticker/">Source</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#true-diffusion"><img src="docs/assets/true-diffusion.webp" alt="A pixel picture scattered into noise" width="100%"></a>
      <br><strong>true-diffusion</strong> · 16:9 · 12 s<br>
      A picture scattered into noise and sampled back in 48 real diffusion steps. For explaining AI. <a href="templates/compute/true-diffusion/">Source</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#switch-3d"><img src="docs/assets/switch-3d.webp" alt="An orange key lifts out of a keyboard and separates into five moving parts" width="100%"></a>
      <br><strong>switch-3d</strong> · 16:9 · 12 s<br>
      A key switch comes apart around its brass spring and snaps back. Exports an animated GLB. <a href="templates/launch/switch-3d/">Source</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#hui"><img src="docs/assets/hui.webp" alt="Two koi circle a red sun that opens onto an ink landscape" width="100%"></a>
      <br><strong>hui</strong> · 16:9 · 18 s<br>
      Two koi swim through a school of 528 fish into an ink landscape. For titles and moods. <a href="templates/stage/hui/">Source</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/#sitcom-dialogue"><img src="docs/assets/sitcom-dialogue.webp" alt="Cut-paper characters talking" width="100%"></a>
      <br><strong>sitcom-dialogue</strong> · 16:9 · 12 s<br>
      Cut-paper actors. Shots, cuts and word timing come from a script file. For short stories. <a href="templates/stage/sitcom-dialogue/">Source</a>
    </td>
  </tr>
</table>

The previews are small and run at 10 to 15 frames a second. Click one to see it at full speed with sound.

## The copy is yours

`init` gives you a plain folder:

```text
my-video/
  skeleton.js    the words, the timing and the key frames
  index.html     draws the scene
  score.json     which sound lands on which second
  runtime/       player, easing, type and MP4 export, in plain JavaScript
```

There is no framework underneath, nothing to build and nothing to keep up to date. Change any line of it, commit it to your own project and keep it.

Most films only need `skeleton.js`:

```js
export const SKELETON = {
  format: '16:9',                 // or '9:16'
  screen: './screen.png',         // your screenshot, next to this file
  name: 'Dawnlog',
  tagline: 'The field notebook that listens.',
  features: [                     // focus: the piece to lift out, in shares of the screenshot
    { title: 'It hears every bird.', focus: [0.195, 0.145, 0.488, 0.4375] }
  ],
  action: 'dawnlog.example',
  beats: { open: 0, features: 3.75, apart: 9.375, action: 11.25 }   // seconds
  // …
};
```

Type sizes itself to the frame, so a longer headline gets smaller instead of spilling out. Chinese works too.

## By hand

```bash
npm install -g @transcendo/vibe-motion

vibe-motion list                       # the templates
vibe-motion init keynote-glass my-video
vibe-motion preview my-video           # watch it while you edit
vibe-motion lint my-video              # text that collides or leaves the frame
vibe-motion sheet my-video             # the key frames on one PNG
vibe-motion render my-video            # 1080p60 H.264 with sound
```

| Command | What it does |
| :--- | :--- |
| `doctor` | Checks the machine: Node and Chrome, plus ffmpeg, which is optional |
| `list` | Lists the templates |
| `init <template> [folder]` | Copies a template and its runtime into a folder. `add` does the same |
| `preview <folder> [--port 4321]` | Plays the film in your browser, with a scrub bar, key frames, a title-safe guide, sound and Save MP4 |
| `lint <folder>` | Checks the layout and finds anything that would not repeat |
| `sheet <folder> [-o file.png] [--times 1,3,5]` | Writes the contact sheet and the stills |
| `render <folder> [-o film.mp4]` | Renders the film. `--preview` is half size at 30 fps, `--from 0 --to 4` a part of it, `--mute` leaves the sound out, `--audio track.wav` uses your own |
| `mix <score.json> -o <file.wav>` | Mixes a score to a WAV. Needs ffmpeg. `mix --help` lists the options |
| `verify <film.mp4>` | Reads the finished file back: codec, size, frame rate, length, SHA-256 |

Every command except `mix` and `preview` takes `--json`. To run from source, clone this repository, run `npm ci && npm run build` and use `node dist/cli.js`.

### Remix the switch or the koi

`init switch-3d my-switch`, then `node my-switch/export.mjs switch.glb` writes the five animated parts, spring included, for Blender. Or give your agent one of these:

> In `my-switch/skeleton.js`, make the key cobalt blue, give its inlay six arms and wind the spring nine times. Keep the 12-second loop. Show me the stills and export the updated GLB.

> In `my-ink/skeleton.js`, thin the school to 120 fish, turn the sun amber and change the title to 潮. Show me the stills before rendering.

## Sound

Every template comes with a score: a short JSON list of sounds and the seconds they land on. `render` plays it, and the sounds follow the picture when you retime it. They come from a kit of [42 effects and ten music loops](https://transcendo.github.io/vibe-motion/audio/), written for this repository and MIT licensed like the rest. The few a film needs are downloaded the first time and kept.

You can [compare three scores on the same picture](https://transcendo.github.io/vibe-motion/audio/compare.html), read [how a score works](audio/README.md), or export every sound for another editor with `vibe-motion mix --export wav`.

## Also in the box

[40 transparent 3D parts and eight diagrams](https://transcendo.github.io/vibe-motion/elements/) to drop into your own page, as PNG, animated GLB or Three.js modules. Try [two wave sources](https://transcendo.github.io/vibe-motion/elements/?combo=two-sources) or [a kernel sliding over a matrix](https://transcendo.github.io/vibe-motion/elements/?combo=convolution).

## Why the frames are exact

A template is a page with one function, `window.seek(t)`. Give it a time and it draws that moment, whatever it drew before. There are no CSS transitions, no timers and no unseeded randomness. [See how that works](https://transcendo.github.io/vibe-motion/how/).

- **`render`** asks for one frame after another and encodes each inside Chrome. A slow computer takes longer, but no frame is dropped. A 12-second film takes about 15 seconds on an M1 Mac. `--exact` goes through lossless stills and ffmpeg instead, which takes minutes. Chrome on Linux can't write AAC, so there the sound is Opus, or AAC if ffmpeg is installed.
- **`lint`** measures every line of text at the key frames and between them, so even a model that can't see images can fix its own layout.
- **`sheet`** puts the key frames on one picture, so you can say no before anything is rendered.

## Write your own

Anything that can draw a given moment fits inside `seek(t)`. The [scene contract](skills/vibe-motion/references/scene-contract.md) is one page. The [library index](skills/vibe-motion/references/ecosystem-and-3d-index.md) shows how to connect Three.js, CAD kernels, Anime.js, KaTeX, D3 and Shiki, and which licences to avoid in commercial work. To add a template here, read [CONTRIBUTING.md](CONTRIBUTING.md). The [roadmap](ROADMAP.md) says what is missing.

```text
templates/   nine templates
runtime/     player, easing, seeded random, type, MP4 export, 3D part labels
audio/       52 original sounds, a score per template, the mixer
elements/    40 transparent 3D parts and eight diagrams
src/         the command line
skills/      the agent skill, the scene contract, the library index
site/        the home page and the film
```

## License

[MIT](LICENSE), including for commercial work.
