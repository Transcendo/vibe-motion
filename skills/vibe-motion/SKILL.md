---
name: vibe-motion
description: A collection of video templates you copy into the user's project, own and edit. Picture and sound are computed from code, with no footage, stock, generative model or API key. Use when asked to create, storyboard, preview, lint, or render product launch videos (including from a real app screenshot), 3D mechanical animations, procedurally drawn ink films, algorithm/concept explainers, episodic dialogue shorts (including SoulReel script.json), or vertical motion posters as MP4s without After Effects.
---

# Vibe Motion

Copy the closest template into the user's project, write their words into it, show them the stills, and render it to MP4 after they say yes. The copied folder belongs to the user: it carries its own `runtime/` and needs neither this repository nor a framework.

Picture and sound are both computed from code. Do not add filmed footage, stock clips, stock music or AI-generated media unless the user supplies them. A screenshot of the user's own product is fine. No LLM API key is needed: the reasoning and the edits happen in the coding agent you are running in.

## 1. Copy a template

You need Node 22 or later and Chrome or Chromium. There is nothing to install or clone, and the package is a 140 kB download.

```bash
npx -y @transcendo/vibe-motion doctor
npx -y @transcendo/vibe-motion init <template-id> ./my-video
```

The package name is `@transcendo/vibe-motion`; plain `npx vibe-motion` does not work. If npm is out of reach, clone `https://github.com/Transcendo/vibe-motion`, run `npm ci && npm run build` in it, and use `node <clone>/dist/cli.js` with the same commands.

| Template | Pick it for | What to know |
| :--- | :--- | :--- |
| `app-launch` | An app, a site, anything with a screen | Put the screenshot beside `skeleton.js` and name it in `screen`. `format` is `16:9` or `9:16` |
| `keynote-glass` | A product launch told in a headline and a few numbers | Frame-filling type behind glass |
| `terminal-cli` | A command-line tool | The command, what it prints, what comes out |
| `swiss-grid` | A claim or a manifesto | Two or three short sentences |
| `receipt-ticker` | An invite or a vertical short | 1080×1920. Every line of the receipt is a row in `skeleton.js` |
| `true-diffusion` | Explaining AI | Real diffusion sampling with an exact score. There is no trained network in it, so do not caption it as one |
| `switch-3d` | A mechanism, taken apart | Colours, spring turns and key travel are in `skeleton.js`. `node ./my-video/export.mjs switch.glb` writes the animated model |
| `hui` | A title or a mood, in ink | Two koi palettes, school size, seed, one short title and two seal glyphs |
| `sitcom-dialogue` | A short story in dialogue | Takes a [SoulReel `script.json`](references/soulreel-adapter.md) |

For anything else, start from the closest one. Do not write a WebGL loader, a CAD kernel or a math typesetter from scratch: the [library index](references/ecosystem-and-3d-index.md) shows how to connect Three.js with `.glb` models, JSCAD, Anime.js, KaTeX and D3 to `seek(t)`, and where to find openly licensed models. `runtime/callout.js` places part labels so they don't overlap.

## 2. Write the user's film

1. **Edit `skeleton.js` first.** It holds the words, numbers, timing and key frames. Keeping the drawing as it is keeps the finish.
2. **Use what is true.** Take names, numbers and commands from the user's README or product. Do not invent metrics, customers or quotes.
3. **For `app-launch`, look at the screenshot.** Each feature has a `focus`: the piece to lift out, as `[x, y, width, height]` in shares of the image. Choose whole cards or panels and stop at their edges. Set `slab.corner` to match the corner radius of those cards.
4. **If you change `index.html`,** follow the [scene contract](references/scene-contract.md):
   - Every pixel is a function of `t` inside `window.seek(t)`.
   - Never use CSS `transition`, `@keyframes`, `setInterval`, `Date.now()` or unseeded `Math.random()`. `./runtime/easing.js` has `mulberry32(seed)`.
   - Draw type that moves or scales with `createPrinter` from `./runtime/print.js`.
   - Keep the main words inside the 8% title-safe margin.

While you work, `npx -y @transcendo/vibe-motion preview ./my-video` plays the film in the user's browser and reloads it on every save. It keeps running, so start it in the background, and add `--no-open` if nobody is at the screen.

## 3. Check it, then stop

```bash
npx -y @transcendo/vibe-motion lint ./my-video --json
npx -y @transcendo/vibe-motion sheet ./my-video -o ./my-video/out/contact-sheet.png
```

- **Fix every lint error.** It reports text that collides (`TEXT_OVERLAP`), text that leaves the frame (`TEXT_OVERFLOW`) and CSS transitions.
- **Look at the contact sheet** if you can read images. Check contrast, hierarchy, spacing, and that the lifted pieces of a screenshot are whole.
- **Stop and show the user.** Give them the storyline in two sentences and the contact sheet. Wait for a clear yes before the full render, unless they asked for the finished film in one go.

## 4. Render

```bash
npx -y @transcendo/vibe-motion render ./my-video -o ./my-video/out/final.mp4
```

This writes 1080p60 H.264 with sound, about as fast as the film plays on a recent laptop, and reads the file back to check its size, frame rate and length. Useful options:

- `--preview` is half size at 30 fps. `--from 2 --to 5` renders a part.
- `--mute` leaves the sound out. `--audio track.wav` uses a track the user has the rights to.
- `--exact` encodes lossless stills with ffmpeg. It takes minutes. Use it only when asked for a master.
- On Linux, Chrome has no AAC encoder. The sound is Opus unless ffmpeg is installed. Tell the user, because some upload forms only take AAC.

## Sound

`init` writes a `score.json` beside the scene, and `render` plays it. Cues that name a beat follow `skeleton.js` when you retime the film. Cues that only have a fixed `at` do not, so check those yourself. The sounds a score names are downloaded the first time and kept. Each `at` is the accent in seconds, including for sounds with a lead-in.

- All 52 sound IDs: <https://transcendo.github.io/vibe-motion/audio/catalog.json>. To listen: <https://transcendo.github.io/vibe-motion/audio/>.
- To offer a choice of music, change `music` and render a preview of each. `loop-letter`, `loop-orbit` and `loop-horizon` contrast well for an explainer. [This page](https://transcendo.github.io/vibe-motion/audio/compare.html) compares scores on the same picture.
- Remove `music` to leave only the timed effects, for example when the creator will add a trending track in a publishing app.
- `mix ./my-video/score.json --scene ./my-video/skeleton.js -o mix.wav` writes the sound alone. It needs ffmpeg.

You probably cannot hear the result. Say so when you deliver, and ask the user to listen once.

## Small 3D parts

When the user wants one part for a page they already have, leave their scene alone and take a part from the [gallery](https://transcendo.github.io/vibe-motion/elements/). IDs and inputs are in <https://transcendo.github.io/vibe-motion/elements/catalog.json>.

- Transparent still: `https://transcendo.github.io/vibe-motion/elements/assets/<id>.png`. Animated model: the same address with `.glb`.
- For HTML, save <https://transcendo.github.io/vibe-motion/dist/vibe-elements.js> beside the page, load it once, add `<vibe-part name="scan-ring"></vibe-part>` and call `Vibe3D.seekAll(t)` inside the page's own seek function.
- Eight ready diagrams go in the same way, for example `<vibe-part combo="thin-lens"></vibe-part>`. Their IDs are in <https://transcendo.github.io/vibe-motion/elements/combinations.json>. Use real data for measurements, and label example values and schematic drawings as such.
