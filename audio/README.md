# Sound for vibe-motion

[Listen and download](https://transcendo.github.io/vibe-motion/audio/) · [中文](#中文) · [Clip catalog](catalog.json) · [Editable scores](scores)

Thirty effects and four music loops for coding videos. Open `audio/index.html` directly to listen offline, search in English or Chinese, loop a track, copy a sound ID or download a file. Every [clip](clips) is a lossless 48 kHz, 16-bit stereo FLAC. There is no account, plug-in or sound service to configure.

## Start with a scene

From the repository root, after [setup](../README.md#start), these commands produce a ten-second preview. The clicks follow the typing, the build accelerates as frames fill the screen, and a chord resolves when the output file appears.

```sh
node audio/mix.mjs audio/scores/terminal-cli.json -o out/terminal.wav
node dist/cli.js render templates/launch/terminal-cli/index.html --preview --audio out/terminal.wav -o out/terminal.mp4
```

| Starting point | Score | Music | Key sound |
| --- | --- | --- | --- |
| CLI demo | [terminal-cli](scores/terminal-cli.json) | Midnight Build · 96 BPM | Typing, Return, build counter |
| Product reveal | [keynote-glass](scores/keynote-glass.json) | Prism · 120 BPM | Crystal taps, bouncing beads |
| Motion typography | [swiss-grid](scores/swiss-grid.json) | Midnight Build · 96 BPM | A rising sweep and a tight stop |
| Algorithm explainer | [true-diffusion](scores/true-diffusion.json) | Iris · 80 BPM | Grains, a drop at 9.4 seconds |
| Vertical invite | [receipt-ticker](scores/receipt-ticker.json) | Paper Run · 96 BPM | Printer, tear and stamp |
| Dialogue | [sitcom-dialogue](scores/sitcom-dialogue.json) | Paper Run · 96 BPM | Clock ticks and quiet reactions under dialogue |

These are starting mixes for the default scenes. Copy a score and update its duration and cues if you change the scene. They do not contain voice recordings. To use a single effect at the start, pass its path directly to `render --audio`. The renderer fills any remaining picture with silence and trims long tracks. For a clip render, supply the whole track. The renderer seeks it to `--from`.

## Place a sound by its accent

Copy this into `score.json` and run `node audio/mix.mjs score.json -o out/mix.wav`. The mixer only needs Node 22+ and ffmpeg on your path.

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
- For a video editor, run `node audio/mix.mjs --export out/wav` to get all 34 individual WAVs and the license. This exports the original loop edges without score fades.

## Source and license

All sounds, melodies and rhythms in this pack were synthesized for vibe-motion. They use oscillators, seeded noise and envelopes. No external recordings, sample packs or model APIs were used. The source, FLACs, scores and generated audio are distributed under the repository's [MIT license](../LICENSE). Include the license with redistributed copies of the pack.

Rebuild with `node audio/source/build.mjs`. Edit [effects](source/effects.mjs), [music](source/music.mjs) or the [synthesis functions](source/synth.mjs) first. The build writes the clips, machine-readable catalog and offline waveform index. It takes the random seed from each clip ID. The mixer uses the committed audio directly.

## 中文

[试听与下载](https://transcendo.github.io/vibe-motion/audio/?lang=zh) · [素材文件](clips) · [六份混音时间表](scores)

用浏览器直接打开本地 `audio/index.html`，可以搜索、试听、拖动、循环、复制素材 ID 和下载。素材包括 7 个编程音效、7 个界面音效、8 个转场音效、8 个拟音与 4 段循环配乐。所有声音均为代码原创合成，随仓库按 [MIT 许可](../LICENSE) 提供。无需外部采样或模型服务。

在仓库根目录执行下方命令，第一条导出 34 个独立 WAV，后两条合成一份小票动画音轨并渲染竖屏预览。

```sh
node audio/mix.mjs --export out/wav
node audio/mix.mjs audio/scores/receipt-ticker.json -o out/invite.wav
node dist/cli.js render templates/pulse/receipt-ticker/index.html --preview --audio out/invite.wav -o out/invite.mp4
```

用自己的视频时，复制最接近的 JSON，按场景的 `duration` 和 `beats` 改时长与重音时间。六份时间表对应原始模板，修改画面后需同步修改时间表。上方示例中的 `at` 表示重音与画面对齐的秒数，`db` 控制相对音量。比如要在 8.7 秒落下重音，写 `"at": 8.7` 即可，`lift` 的上升声会提前 1.27 秒播放。

去掉 `music` 可单独使用音效，去掉 `cues` 可单独循环配乐。混音器会把音乐铺满场景并在结尾淡出。单个文件直接交给 `render --audio` 时，只播放一次，剩余时间补静音。截取某一段预览时仍提供整条音轨，渲染器会自动对齐起点。
