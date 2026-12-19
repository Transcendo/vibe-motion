# Make Vibe Coding videos with the agent you already use

[简体中文](PLAN.zh-CN.md) · [Try the current release](README.md#start) · [Review this plan](#review-this-plan)

**The goal is a short film someone wants to share, made quickly by describing it to their own coding agent.** A viewer should be able to watch the result, copy the prompt into Claude Code, Codex or another tool, and direct a different version. A developer should be able to use that same workflow to show what they built.

**Decision for review** — Make one excellent, reproducible film with sound, then use the same workflow for a real project launch. Publish the first example as soon as it passes review. A larger template catalog, a new editor and a model benchmark can wait.

**What should improve with each model?** Let the agent decide how to draw, move and score the scene. A first-time user can edit one file. A more capable agent can invent a new shot in HTML or Canvas. Keep the interface small and stable so either route gets the same checks, review and export.

## M1 · What works today

v0.1.0 ships six scenes across four packs. [Launch](templates/launch) covers product and CLI videos, [compute](templates/compute) visualizes a calculation, [stage](templates/stage) stages dialogue and [pulse](templates/pulse) makes a vertical short. The [skill](skills/vibe-motion/SKILL.md) guides an agent through a standalone copy, edits, layout checks, six stills, review and local MP4 export. The [renderer](src/media/render-video.ts) accepts one audio file with `--audio`.

The [sound library](audio/README.md) now provides downloadable loops, effects and six example mixes. The koi remix, project launch film and cross-tool trials below are proposed. Keep the [engineering rules](AGENTS.md) and [scene contract](skills/vibe-motion/references/scene-contract.md). Use local, MIT-compatible assets and tools. The user's agent handles reasoning. No model client, extra model key or hosted service is required by vibe-motion.

## M2 · First public example

### 1. Give the viewer a shot they can change

Start with the [cycling pelican](templates/compute/true-diffusion/skeleton.js). Show the original beside a twelve-second remix. Give the viewer this prompt in both languages.

> Use vibe-motion to turn the cycling pelican in true-diffusion into a red koi. Start close on the glint of a single scale. Scatter the pixels into noise and bring the same fish back. On the last drop of water, let its tail flick and send it swimming. Keep it legible on mute. Show me six stills and a short preview with original sound before the full render.

| Time | Picture | Sound |
| --- | --- | --- |
| 0–2.1 s | Pull back from one glint to a recognizable silhouette. | One clear plucked note. |
| 2.1–4.5 s | Break the silhouette into a cloud of squares. | Split the note into quiet grains. |
| 4.5–9.4 s | Let the existing sampler rebuild the fish. Hold briefly after the pixels settle. | Gather the grains into the opening pitch, then leave room for the drop. |
| 9.4–12 s | Flick the tail and swim out of the composition. | One drop on the first movement. Fade the wake before the cut. |

Start in a copy made by `init`. Change the drawing, focus, captions and motion in `skeleton.js`. Keep the sampler and the original scene intact. The agent draws the fish in code. The sampler rearranges pixels from that drawing. Make this distinction clear in the demo.

### 2. Share one clock between sound and picture

- Read the scene's `duration` and `beats` in a small local score script. Generate a seeded 48 kHz stereo WAV using a pluck, a cloud of grains and a drop. A cue at time `t` starts at sample `round(t × 48000)`. Derive the tail and drop from `beats.ride`. Render images with `seek(t)` and mix the WAV through the existing CLI.
- Compare the same cut muted and scored. If the action is unclear on mute, improve the motion. If a sound masks the main event, remove it. Test one retiming by moving the departure and its sound together. Keep a silent export available.
- Run the [audio check](#audio-check) on the original and the remix. The renderer now pads short tracks and trims long ones. Check that the score still covers the intended ending. Check the encoded streams independently of [verify](src/media/verify-output.ts), which reports audio presence but does not measure sync.

### 3. Make the example easy to try and share

The first implementation PR should contain the editable example, its prompt, score source, one reproduction command sequence and the preview checks. Keep generated masters, WAVs and temporary files out of Git. Link approved media from the release. Lead both READMEs with a lightweight before/after loop. Put sound-on playback, a copyable prompt and the source link together in the gallery. Try a single follow-up request such as “Turn the koi into a paper airplane.”

For the promotional post, cut a short making-of from the same material. Open on the tail flick, show the exact prompt and the small drawing change that produced it, then replay the result. Link directly to the remix instructions. Use the real source diff and label any recreated interface. Keep private conversations and account details out of the cut.

Use one clean local checkout to test the path from the [install instructions](README.md#start) to a preview. Record setup separately. **Trial targets** on a documented, ready machine are six review stills in five minutes and a playable scored preview in ten minutes from the brief, with at most one corrective prompt. Record actual times, manual edits and failed attempts. Publish only measured results.

## M3 · Test the workflow on another project and agent

1. **Change the task.** Turn a public README into a twelve-second product launch with [keynote-glass](templates/launch/keynote-glass/skeleton.js). Cite the source of each claim in the example notes. Match the glass transitions with different sounds. Reuse only timing and sound code that both films need. Try a vertical cut after the first two films ship.
2. **Change the agent.** Run the same brief from the same commit in fresh folders with Claude Code and Codex, then invite other tools. Let each agent pick its implementation. Record the tool and model version separately, elapsed time, corrections, evidence and failures. Label missing runs as untested. A second tool's availability need not delay the first film.
3. **Change the model.** Preserve the brief, inputs and review criteria when a new model arrives. Allow a basic edit, a new drawing or a whole new scene behind `seek(t)`. Compare the films on clarity, motion, sound and time to an approved result. Only make comparative claims after matched trials, including a prompt-only baseline if claiming a gain.

## Release checks for each film

- A second person can reproduce the preview from the public files and make one visible change without private assets or manual timeline editing.
- Inspect the six stills and watch the whole cut muted and with sound. The subject reads in two seconds, the transformation is clear, the ending has time to land, and no copy clips or overlaps. A human reviewer marks **share**, **revise** or **hold** with a timestamp and reason.
- Run `npm run verify` with Chrome available and require a clean scene lint. Compare PNGs at the same six times in forward and reverse order on the same machine. Confirm the twelve-second preview has 360 frames at 960×540/30. After human approval, verify the H.264 master has 720 frames at 1920×1080/60, the intended audio and a recorded SHA-256.
- Track which step stopped a first-time creator and whether they could produce a distinct remix. Fix the biggest repeatable obstacle before starting a new subsystem.

## Deferred until a film needs it

Keep the previous ideas on the backlog. These include `lexicon-card`, `oscilloscope-wave`, `stickman-lab`, `ink-scroll`, `kinetic-flash`, `glitch-poster` and the `from-script` adapter. Revisit composition when separate scenes repeatedly need hand assembly, a component library when two films share code, and a studio or registry when editing or discovery becomes the limiting step.

## Review this plan

> Review the proposal against the current code without changing it. What can we remove and still ship a compelling first film? Find one point where a new user might get stuck, one audio or visual failure the current checks miss, and one assumption specific to an agent. Cite a file or a timestamp, describe the smallest test, and separate launch blockers from follow-ups. Mark untested claims explicitly.

Use one row per finding or actual run. A plan review can use the existing scene and the test below without the proposed koi files.

| Commit and tool/model | Brief or claim | Evidence, time and corrections | Verdict and smallest fix |
| --- | --- | --- | --- |
| Record versions | Quote the input | Link a file, command output or timestamp | Block, follow up or pass |

## Audio check

Run in a fresh checkout after `npm ci && npm run build` and `node dist/cli.js doctor`. This checks the existing clip export with an isolated tone. It does not judge musical quality. For the remix, repeat with its HTML and a test tone placed at its actual departure time.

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

Expect 60 video frames in two seconds and stereo AAC at 48 kHz. The first `silence_end` should fall within one preview frame of 0.400 s (9.4 − 9). Check the actual visual event against the cue in the finished film. A correct audio offset alone cannot establish that the animation hits the beat.

**Baseline at `c768669`** — One local run with ffmpeg 8.1.1 produced 60 frames and a first tone at 0.400042 s. The video stream lasted 2.000 s and the AAC stream 1.984 s. Check the decoded cue and the final video frame separately. This run covers the existing template only.
