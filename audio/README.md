# Sound for vibe-motion

[Compare music on the same picture](https://transcendo.github.io/vibe-motion/audio/compare.html) · [Listen and download](https://transcendo.github.io/vibe-motion/audio/) · [中文](#中文) · [Clip catalog](catalog.json) · [Editable scores](scores)

Forty-two effects and ten music loops for coding videos. Open `audio/index.html` directly to listen offline, search in English or Chinese, loop a track, copy a sound ID or download a file. Every [clip](clips) is a lossless 48 kHz, 16-bit stereo FLAC. There is no account, plug-in or sound service to configure.

## Audition a cut

[Sound check](https://transcendo.github.io/vibe-motion/audio/compare.html) keeps the same playhead while you switch A, B and C. Start by changing only the music. Compare the same actions with the original, soft, punchy or muted effects. Expand the cue list to replace a single sound or adjust its level. The three versions stay in memory for this page visit. Save a JSON score for later or export a mix, a music-only WAV or an effects-only WAV. The page runs over HTTP. For local use, serve the repository root with `python3 -m http.server --bind 127.0.0.1` and open [the local page](http://127.0.0.1:8000/audio/compare.html).

Built-in music choices start at −19 LUFS based on the integrated loudness of each complete loop, before trims, effects and fades. Individual excerpts can still differ in loudness. The original six mixes retain their authored levels unless you explicitly choose a loop. The browser and CLI use the same mixer.

| Use | Music ID | Tempo |
| --- | --- | --- |
| Reflective science story | `loop-letter` | 76.8 |
| Suspense and a ticking puzzle | `loop-orbit` | 112.5 |
| A build into a reveal | `loop-horizon` | 128 |
| Rapid code edits | `loop-relay` | 144 |
| Ink or history | `loop-lantern` | 100 |
| Space for a voice-over | `loop-margin` | 80 |
| Late-night programming | `loop-midnight` | 96 |
| Bright launch | `loop-prism` | 120 |
| Ambient simulation | `loop-iris` | 80 |
| Playful story | `loop-paper` | 96 |

## Start with a scene

From the repository root, after [setup](../README.md#by-hand), these commands produce a ten-second preview. The clicks follow the typing, the build accelerates as frames fill the screen, and a chord resolves when the output file appears.

```sh
node audio/mix.mjs audio/scores/terminal-cli.json -o out/terminal.wav
node dist/cli.js render templates/launch/terminal-cli --preview --audio out/terminal.wav -o out/terminal.mp4
```

| Starting point | Score | Music | Key sound |
| --- | --- | --- | --- |
| App or site | [app-launch](scores/app-launch.json) | First Light · 128 BPM | A lift and a landing for every panel |
| CLI demo | [terminal-cli](scores/terminal-cli.json) | Midnight Build · 96 BPM | Typing, Return, build counter |
| Product reveal | [keynote-glass](scores/keynote-glass.json) | Prism · 120 BPM | Crystal taps, bouncing beads |
| Motion typography | [swiss-grid](scores/swiss-grid.json) | Midnight Build · 96 BPM | A rising sweep and a tight stop |
| Algorithm explainer | [true-diffusion](scores/true-diffusion.json) | Iris · 80 BPM | Grains, a drop at 9.4 seconds |
| Vertical invite | [receipt-ticker](scores/receipt-ticker.json) | Paper Run · 96 BPM | Printer, tear and stamp |
| Dialogue | [sitcom-dialogue](scores/sitcom-dialogue.json) | Paper Run · 96 BPM | Clock ticks and quiet reactions under dialogue |
| Ink animation | [hui](scores/hui.json) | River Lanterns · 100 BPM | Water, ink and the seal |
| Mechanical cutaway | [switch-3d](scores/switch-3d.json) | Proof by Night · 112.5 BPM | Key travel, latch and return |

These are starting mixes for the default scenes. Copy a score and update its duration and cues if you change the scene. They do not contain voice recordings. To use a single effect at the start, pass its path directly to `render --audio`. The renderer fills any remaining picture with silence and trims long tracks. For a clip render, supply the whole track. The renderer seeks it to `--from`.

## Swap a track or isolate one layer

```sh
node audio/mix.mjs audio/scores/true-diffusion.json --music loop-letter --sfx soft -o out/story.wav
node audio/mix.mjs audio/scores/true-diffusion.json --music none -o out/effects.wav
node audio/mix.mjs audio/scores/true-diffusion.json --music loop-orbit --sfx none -o out/music.wav
node audio/mix.mjs audio/scores/hui.json --scene templates/stage/hui/skeleton.js --sfx-trim=-3 -o out/hui.wav
```

- `--music` selects a loop ID or `none`. `--sfx` accepts `original`, `soft`, `bold` or `none`. Each palette preserves cue times. `--music-trim=-3` and `--sfx-trim=-3` apply separate gain changes in dB. Disable one layer at a time. A score with both layers off has nothing to export.
- `--scene` imports a local JavaScript module. Use only a trusted skeleton you control. The mixer follows its duration and resolves each optional `beat` name against `SKELETON.beats` (or `lines.0.start` against `SKELETON.lines`). It adds `offset` in seconds and rounds to a sample. Other events retain their fixed `at`. Without this option every cue uses its stored `at`. The web comparison uses each shipped scene's skeleton.
- To audition your own authorized recording, choose a file in the browser, or pass `--music-file ./track.wav --start 3.5` in place of `--music`. The excerpt plays once from 3.5 seconds, with silence after the end. Local tracks start at −6 dB gain and are not loudness matched. The browser keeps them on your device and disables JSON export for that version. Export WAV instead. The repository license does not cover external tracks.

## Place a sound by its accent

Copy this into `score.json` and run `node audio/mix.mjs score.json -o out/mix.wav`. In a folder made by `init` you don't need this step, because `render` plays `score.json` by itself. The mixer needs Node 22+ and ffmpeg on your path.

```json
{
  "duration": 12,
  "music": "loop-iris",
  "musicDb": -7,
  "cues": [
    {"at": 2.1, "id": "grains", "db": -5},
    {"at": 8.7, "id": "lift", "db": -8},
    {"at": 9.4, "id": "drop", "db": -3}
  ]
}
```

- Times are seconds. Set `at` to the visual beat. The mixer subtracts the clip's `hit` offset automatically. For example, `lift` starts 1.27 seconds early so its impact lands at 8.7. Anything outside the scene is cropped.
- Music repeats in whole samples and fades out at the end of the scene. Omit `music` for effects alone or omit `cues` for music alone. Default gains are −5 dB for music and 0 dB for effects. The mixer reduces the whole mix if peaks would exceed about −2 dBFS.
- For a video editor, run `node audio/mix.mjs --export out/wav` to get all 52 individual WAVs and the license. This exports the original loop edges without score fades.

## Source and license

All sounds, melodies and rhythms in this pack were synthesized for vibe-motion. They use oscillators, seeded noise and envelopes. No external recordings, sample packs or model APIs were used. The included source, FLACs, scores and their original audio are distributed under the repository's [MIT license](../LICENSE). Include the license with redistributed copies of the pack.

Rebuild with `node audio/source/build.mjs`. Edit [effects](source/effects.mjs), [music](source/music.mjs), [the additional arrangements](source/cues.mjs) or the [synthesis functions](source/synth.mjs) first. The build writes the clips, machine-readable catalog and offline waveform index. It takes the random seed from each clip ID. The mixer uses the committed audio directly.

## 中文

[试听与下载](https://transcendo.github.io/vibe-motion/audio/?lang=zh) · [素材文件](clips) · [九份混音时间表](scores) · [选曲调研与试听建议](listening-notes.zh-CN.md)

[打开音画试配台](https://transcendo.github.io/vibe-motion/audio/compare.html?lang=zh)，选同一个镜头切换 A、B、C 三版配乐，点击「逐个替换音效」调整单一动作。当前页面会保留每版设置，关页前请下载 WAV 或保存方案 JSON。也可从仓库根目录运行 `python3 -m http.server --bind 127.0.0.1`，打开[本地试配台](http://127.0.0.1:8000/audio/compare.html?lang=zh)。

先用 `--music loop-letter` 选钢琴叙事，再试 `loop-orbit` 的悬念推演或 `loop-horizon` 的电子渐强。音效可选 `--sfx original`、`soft`、`bold` 或 `none`。用 `--music none` 导出纯音效版，方便发布时在平台配歌。用 `--music-trim=-3` 或 `--sfx-trim=-3` 单独衰减 3 dB。

`--scene` 会在本机执行你指定的 JS 模块，只传入自己信任的 `skeleton.js`。有 `beat` 的事件按对应时间加 `offset`，不传时用 `at`。例如给下面的命令加 `--scene templates/pulse/receipt-ticker/skeleton.js` 即可跟随盖章时间。自己的授权音乐可用 `--music-file ./track.wav --start 3.5` 从 3.5 秒开始播放一次。试配页选取的本机音乐不会上传，含本机音乐的版本请直接导出 WAV。外部曲目不在本仓库的许可范围内。

用浏览器直接打开本地 `audio/index.html`，可以搜索、试听、拖动、循环、复制素材 ID 和下载。素材包括 7 个编程音效、7 个界面音效、8 个转场音效、8 个拟音、12 个知识动画音效与 10 段循环配乐。所有声音均为代码原创合成，随仓库按 [MIT 许可](../LICENSE) 提供。无需外部采样或模型服务。

在仓库根目录执行下方命令，第一条导出 52 个独立 WAV，后两条合成一份小票动画音轨并渲染竖屏预览。

```sh
node audio/mix.mjs --export out/wav
node audio/mix.mjs audio/scores/receipt-ticker.json -o out/invite.wav
node dist/cli.js render templates/pulse/receipt-ticker/index.html --preview --audio out/invite.wav -o out/invite.mp4
```

用自己的视频时，复制最接近的 JSON，按场景的 `duration` 和 `beats` 改时长与重音时间。时间表中的重音可通过 `--scene` 跟随动作，固定秒数的细节仍需人工复查。上方示例中的 `at` 表示重音与画面对齐的秒数，`db` 控制相对音量。比如要在 8.7 秒落下重音，写 `"at": 8.7` 即可，`lift` 的上升声会提前 1.27 秒播放。

去掉 `music` 可单独使用音效，去掉 `cues` 可单独循环配乐。混音器会把音乐铺满场景并在结尾淡出。单个文件直接交给 `render --audio` 时，只播放一次，剩余时间补静音。截取某一段预览时仍提供整条音轨，渲染器会自动对齐起点。
