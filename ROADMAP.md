# Roadmap

[简体中文](ROADMAP.zh-CN.md) · [README](README.md) · [Add a template](CONTRIBUTING.md) · [Audio check](#audio-check)

## Where this is going

vibe-motion is a collection of video templates that people copy out, own and hand to their coding agent. It is not a framework and not a dependency. A copied template is a plain folder that keeps working without this repository.

One house style runs through the collection: picture and sound are both computed from code. No footage, no stock material, no generative model, no API key.

The goal is that you give your agent one sentence and get a film you would be happy to publish. The templates sit on three shelves.

| Shelf | What it is for | Today | Next |
| :--- | :--- | :--- | :--- |
| Launch films | A product, a release or an event, from its README and its numbers | `app-launch`, `keynote-glass`, `terminal-cli`, `swiss-grid`, `receipt-ticker` | A 9:16 version of the type films |
| Daily explainers | One idea at a time, computed for real in the page | `true-diffusion` | More subjects from maths, algorithms, physics and AI |
| 3D teardowns | A mechanism taken apart and put back together | `switch-3d` | Part labels, and a second mechanism |

Two stage films sit beside the shelves: `hui` and `sitcom-dialogue`.

## Works today

- [x] A website where you type your own words, drop in a screenshot and download the MP4. The film is made in the browser.
- [x] Nine templates. `app-launch` is built around a real product screenshot, in 16:9 and 9:16. `init` copies one out with its own `runtime/` and an editable `score.json`.
- [x] A command line, [`@transcendo/vibe-motion` on npm](https://www.npmjs.com/package/@transcendo/vibe-motion), that copies, previews, lints, makes contact sheets, renders with sound and verifies. It is a 140 kB download, needs only Node and Chrome, and fetches sounds when a film first uses them.
- [x] An agent skill that stops at six stills and waits for a yes before it renders.
- [x] 52 original sounds (42 effects and ten loops), a score for each template, and a page that compares three scores on the same picture.
- [x] 40 transparent 3D parts and eight editable diagrams, as PNG, animated GLB or Three.js modules.
- [x] `runtime/callout.js`, which places part labels so they don't overlap. It has tests, but no template uses it yet.
- [x] An [index of libraries and openly licensed models](skills/vibe-motion/references/ecosystem-and-3d-index.md) that work with `seek(t)`.

## Next

### Templates

- [ ] Part labels in a teardown template, placed by `runtime/callout.js`.
- [ ] More explainers and teardowns, so that no shelf holds a single film.
- [ ] The same prompt given to a bare model and to vibe-motion, shown side by side in the README.

### Releases and the GitHub page

Each of these needs the maintainer's account.

- [ ] Publish 0.2.0 on npm. The website and the README describe it.
- [ ] Tag the first version and write a GitHub Release.
- [ ] Set the repository description, topics and social preview image (`site/card.png`), and turn on Discussions.

## Later

Shared helpers come out of finished films. Something moves into `runtime/` once two films need it, not before.

- An easier way to bring your own `.glb` or parametric CAD part into a teardown.
- Reusable pieces for formulas, code walkthroughs and before-and-after states in explainers.
- A searchable page of openly licensed 3D models, `seek(t)` snippets and prompts to copy.
- A 48-hour community challenge with one track per shelf, checked by CI.

## Open questions

None of these is decided, and nobody is building them yet. If you have a view or a use for one, open an issue.

- **Shots.** Should there be a layer of 3 to 5 second pieces taken from the nine films, with a small sequencer to join them?
- **Templates from elsewhere.** Should `init` accept a template from another repository or a URL?
- **Made with vibe-motion.** Should the site show films other people have made?

## Release gate

Every template and every film shown here passes four checks.

1. **Anyone can rebuild it.** It uses public files and MIT, CC0 or similarly open material, needs no private key or timeline software, and has at least one visible thing to change.
2. **A person has watched it.** Look at the six stills, then watch it muted and again with sound. The subject is clear within two seconds, no text collides or gets cut off, and the sounds land on the action.
3. **The frames repeat.** `npm run verify` passes. It captures each template's six key frames forwards and backwards and compares them pixel for pixel. The final file is 1920 × 1080 or 1080 × 1920 at 60 fps, H.264 (bt709) with 48 kHz stereo AAC.
4. **The sound is on time.** Measured in the encoded file, a cue lands within one frame of its picture, as below.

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

Expect 60 video frames across 2.000 seconds and 48 kHz stereo AAC. The first `silence_end` should fall within one preview frame of 0.400 s (9.4 − 9.0). At commit `c768669` it was 0.400042 s.
