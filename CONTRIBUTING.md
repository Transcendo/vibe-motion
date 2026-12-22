# Contributing

Bug reports, fixes and new templates are all welcome, in English or Chinese. For a new template, please [open a proposal](https://github.com/Transcendo/vibe-motion/issues/new?template=template_proposal.yml) first, so nobody spends a weekend on something that is already under way.

## Set up

You need Node 22 or later and Chrome or Chromium. Install ffmpeg too: rendering works without it, but some of the tests compare sound and video with it.

```bash
git clone https://github.com/Transcendo/vibe-motion
cd vibe-motion
npm ci
npm run verify
node dist/cli.js doctor
```

`npm run verify` builds the command line, runs the tests and lints every template. CI runs the same command.

## What fits the collection

- Picture and sound are computed from code. No filmed footage, stock clips, stock music or AI-generated images or audio.
- It belongs on one of the three shelves (launch films, daily explainers, 3D teardowns) or beside them as a stage film.
- Somebody else can make it theirs by editing `skeleton.js` alone.
- Everything in it is MIT, CC0, ISC, Apache-2.0 or similarly open. GSAP and anything marked NC or ND can't go in. The [library index](skills/vibe-motion/references/ecosystem-and-3d-index.md#3-license-redlines-pitfalls-to-avoid) explains why.
- It adds no package dependency. If a template needs a library, put a copy of it inside the template's folder.

## Add a template

1. Read the [scene contract](skills/vibe-motion/references/scene-contract.md). It is one page: expose `window.__SCENE_META__` and `window.seek(t)`, and draw every frame from `t` alone.
2. Copy the closest template inside the repository, for example `cp -R templates/launch/swiss-grid templates/launch/my-launch`. The folder above it is the pack: `launch`, `compute`, `stage` or `pulse`.
3. Set the new id in `template.json` and in `__SCENE_META__` in `index.html`. Keep `duration` the same in both, and choose six key frames.
4. Put the words, the timing and the key frames in `skeleton.js`. Draw moving type with `runtime/print.js`.
5. If it has sound, add `audio/scores/<id>.json`. `init` copies it out as `score.json`.
6. Add the id to the list in `tests/vibe-motion.test.ts`. The lint, pixel and score tests find the template by themselves.
7. Put it on the home page: describe the lines people can edit in `site/reel.js`, and add a still as `site/posters/<id>.webp`. Then add it to the grid in `README.md` and `README.zh-CN.md`.

Then check it:

```bash
node dist/cli.js preview templates/launch/my-launch
node dist/cli.js lint templates/launch/my-launch
node dist/cli.js sheet templates/launch/my-launch -o out/sheet.png
node dist/cli.js render templates/launch/my-launch --preview -o out/preview.mp4
npm run verify
```

`lint` has to report no errors. Look at the sheet, then watch the preview once muted and once with sound. The [release gate](ROADMAP.md#release-gate) lists what a reviewer will look for. [AGENTS.md](AGENTS.md) has the full rules, and is the file to give your coding agent.

## Change the home page

Run `python3 -m http.server` in the repository root and open <http://localhost:8000/site/>. The scene behind the film at the top of the README is `site/film/live.html`. It is too heavy to play at full speed, so the site and the README show recordings of it: `site/film/film.mp4` and `docs/assets/film.webp`.

## Open a pull request

- Keep one template or one fix to a pull request.
- Drag the contact sheet into the description if the picture changed.
- Don't commit `out/`, `dist/`, `node_modules/` or `.env` files.
- Keep `README.md` and `README.zh-CN.md` saying the same thing. If you only write one of the languages, say so and a maintainer will do the other.

Your contribution is released under the [MIT licence](LICENSE). By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).
