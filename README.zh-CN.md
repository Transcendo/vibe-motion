<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><img src="docs/assets/hero.webp" alt="用方块拼成的 seek(t)" width="100%"></a>
</p>

<h1 align="center">vibe-motion</h1>

<p align="center">
  一套 HTML 动画模板：编程 Agent 来改、来查，再一帧一帧精确渲染成 MP4。
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><strong>在线看效果</strong></a> ·
  <a href="README.md">English</a> ·
  <a href="skills/vibe-motion/SKILL.md">Agent 技能</a> ·
  <a href="LICENSE">MIT</a>
</p>

选一个模板，在一个文件里改字，看六张定帧点头，拿到 1080p60 的 MP4。想要声音，就用仓库里 52 个原创声音配上。

它就跑在你现在用的 Agent 里（Claude Code、Codex、Gemini CLI、Cursor、Cline），不用另配 API key。

## 八个模板

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/switch-3d/"><img src="docs/assets/switch-3d.webp" alt="橙色按键升起，拆成五组零件，再归位" width="100%"></a>
      <br><strong>switch-3d</strong> · 16:9 · 12 秒<br>
      按下键帽，镜头跟着弹簧钻进轴体，再看五组零件逐一归位。用 WebGL 2 建模，可<a href="#改一支自己的键轴或锦鲤短片">导出带动画的 GLB</a>。 <a href="templates/launch/switch-3d/">源码</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/hui/"><img src="docs/assets/hui.webp" alt="双鲤追逐红日，画面转入水墨山河" width="100%"></a>
      <br><strong>hui · 洄</strong> · 16:9 · 18 秒<br>
      双鲤带着 528 条小鱼绕日而游，穿过日轮，远山和渔舟浮出水面。鱼鳍、墨迹和倒影都由 Canvas 绘制。 <a href="templates/stage/hui/">源码</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/keynote-glass/"><img src="docs/assets/keynote-glass.webp" alt="keynote-glass" width="100%"></a>
      <br><strong>keynote-glass</strong> · 16:9 · 12 秒<br>
      满屏大字放在实心玻璃后面，折射是真算出来的。适合产品发布。
    </td>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/terminal-cli/"><img src="docs/assets/terminal-cli.webp" alt="terminal-cli" width="100%"></a>
      <br><strong>terminal-cli</strong> · 16:9 · 10 秒<br>
      巨型终端字，最后把整部片的每一帧铺满屏幕。适合命令行工具。
    </td>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/swiss-grid/"><img src="docs/assets/swiss-grid.webp" alt="swiss-grid" width="100%"></a>
      <br><strong>swiss-grid</strong> · 16:9 · 10 秒<br>
      只用红、黑、白，一组圆环落在真实的网格上。适合讲一个主张。
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/compute/true-diffusion/"><img src="docs/assets/true-diffusion.webp" alt="true-diffusion" width="100%"></a>
      <br><strong>true-diffusion</strong> · 16:9 · 12 秒<br>
      一张画打散成噪点，再用 48 步真实的扩散采样还原。适合讲 AI 原理，画面可以换成你自己画的。
    </td>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/sitcom-dialogue/"><img src="docs/assets/sitcom-dialogue.webp" alt="sitcom-dialogue" width="100%"></a>
      <br><strong>sitcom-dialogue</strong> · 16:9 · 12 秒<br>
      剪纸人偶，机位、剪辑和台词节奏都从剧本文件推出来。适合短剧，可接 <a href="skills/vibe-motion/references/soulreel-adapter.md">SoulReel 剧本</a>。
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/pulse/receipt-ticker/"><img src="docs/assets/receipt-ticker.webp" alt="receipt-ticker" width="100%"></a>
      <br><strong>receipt-ticker</strong> · 9:16 · 10 秒<br>
      一张长小票打印、卷起、折叠、盖章。适合活动邀请和竖屏短视频。
    </td>
  </tr>
</table>

上面是缩小的预览，每秒只有 10 到 15 帧。[主页](https://transcendo.github.io/vibe-motion/)上跑的是全速的真模板，每个都能带着配乐播放，还能直接打字，看你自己的文案动起来。

## 开始用

### 交给 Agent

```bash
npx skills add Transcendo/vibe-motion
```

装好后直接说：

> 用 vibe-motion 把我们的 README 做成一支 12 秒、带声音的发布视频。渲染之前，先给我看审片图。

这个技能要求 Agent 出完审片图就停下，等你点头再渲染。

### 自己动手

需要 Node 22 以上、Chrome 或 Chromium，以及 ffmpeg。

```bash
git clone https://github.com/Transcendo/vibe-motion
cd vibe-motion
npm ci && npm run build

node dist/cli.js doctor                                         # 检查 Chrome 和 ffmpeg
node dist/cli.js init keynote-glass ./my-video                  # 复制一个模板出来
node dist/cli.js lint ./my-video/index.html                     # 找出重叠或出框的文字
node dist/cli.js sheet ./my-video/index.html -o sheet.png       # 六张定帧拼成一张图
node dist/cli.js render ./my-video/index.html -o my-video.mp4   # 1080p60 H.264
```

`my-video` 是一个普通文件夹，自带运行时，之后不再依赖这个仓库。

想边改边看，就运行 `python3 -m http.server -d my-video`，再打开 <http://localhost:8000>。页面自带时间轴、关键帧按钮和字幕安全区参考线。

### 改一支自己的键轴或锦鲤短片

在[键轴演示](https://transcendo.github.io/vibe-motion/#switch-3d)下点 **Download GLB**，也可以完成[本地安装](#自己动手)后在仓库根目录运行以下命令。GLB 里有五组带动画的零件，包括会压缩的弹簧。导入 Blender 后可以自己打光、换机位。

```sh
node dist/cli.js init switch-3d ./my-switch
node my-switch/export.mjs out/switch.glb
node dist/cli.js init hui ./my-ink
```

选一句交给编程 Agent 试试。

> 改 `my-switch/skeleton.js`，把键帽换成钴蓝色，白色图案改成六角，弹簧绕九圈。保留 12 秒循环，给我看六帧审片图，再导出新版 GLB。

> 改 `my-ink/skeleton.js`，把鱼群减到 120 条，红日换成琥珀色，片尾题字改为「潮」。先给我看六帧审片图。

键轴的[几何模型](templates/launch/switch-3d/model.js)和[镜头运动](templates/launch/switch-3d/motion.js)分别存放。《洄》可以从[鱼身骨架和鳍条](templates/stage/hui/carp.js)看到[山水倒影](templates/stage/hui/land.js)的画法。片尾题字调用本机字体，不同系统的笔画会有差异。

## 配声音

[同一画面试听三版配乐](https://transcendo.github.io/vibe-motion/audio/compare.html?lang=zh) · [试听 42 个音效和 10 段循环配乐](https://transcendo.github.io/vibe-motion/audio/?lang=zh)，也可以在本地直接打开 `audio/index.html`。库中有[八份可编辑的混音时间表](audio/README.md#中文)。在仓库根目录运行下面两条命令，就能听到命令行短片里的敲键、编译和构建完成提示声。

```sh
node audio/mix.mjs audio/scores/terminal-cli.json -o out/terminal.wav
node dist/cli.js render templates/launch/terminal-cli/index.html --preview --audio out/terminal.wav -o out/terminal.mp4
```

混音时间表是一小段 JSON，写着哪个声音落在第几秒。大多数声音还标了它跟随 `skeleton.js` 里的哪个节拍：改了节奏后加上 `--scene ./my-video/skeleton.js`，这些声音会跟着画面一起挪。只写了固定秒数的声音，要自己听一遍再调。要拿到别的剪辑软件里用，`node audio/mix.mjs --export out/wav` 会把每个声音导出成单独的 WAV。

## 改哪里

文案和时间都在 `skeleton.js`，画面由 `index.html` 及其引用的 JavaScript 模块绘制。大多数时候只改前一个就够。

```js
export const SKELETON = {
  duration: 12,
  headline: '视频，编译出来。',
  subheadline: 'HTML 进，60 帧 MP4 出。',
  metrics: [
    { value: '60', label: '帧每秒', note: '跳到哪一帧，画面都一样。' }
  ],
  command: 'npx skills add Transcendo/vibe-motion',
  beats: { headline: 0, metrics: 3.2, command: 8.6 }   // 每一段从第几秒开始
  // …
};
```

字号会自动适应画面：标题长了就变小，不会冲出画框。

## 为什么每一帧都精确

每个模板都是一个网页，对外只有一个函数 `window.seek(t)`。给它一个时间，它就画出那一刻，和之前画过什么无关。里面没有 CSS 过渡、没有定时器，也没有不带种子的随机数。

- **`render`**：设好 `t`，等画面画完，截图，送进 ffmpeg。电脑慢就多等一会儿，但不会丢帧。写在第 9.4 秒的声音从第 451,200 个采样点（每秒 48,000 个）开始，正好落在 9.4 秒画出的那一帧上。
- **`lint`**：在无界面的 Chrome 里打开页面，在关键帧和它们之间量每一行字，报告文字重叠、出框和违规的 CSS 过渡。看不了图的模型也能据此自己修排版。
- **`sheet`**：把关键帧拼成一张图。不满意当场就能说，不用等整片渲完。

## 命令

| 命令 | 作用 |
| :--- | :--- |
| `doctor` | 检查 Node、Chrome、ffmpeg 和 ffprobe |
| `list` | 列出全部模板 |
| `init <template> [dir]` | 把模板和运行时复制到一个文件夹 |
| `lint <scene.html>` | 检查排版和确定性 |
| `sheet <scene.html> [-o file.png] [--times 1,3,5]` | 导出审片图和单张定帧 |
| `render <scene.html> [-o file.mp4] [--preview] [--from 0 --to 4] [--audio track.wav]` | 渲染成片。`--preview` 是半尺寸、30 帧的预览 |
| `verify <video.mp4>` | 读回成片核对：编码、尺寸、帧率、时长、SHA-256 |

每条命令都支持 `--json`。

## 自己写模板

先读[场景约定](skills/vibe-motion/references/scene-contract.md)，只有一页。想把模板收进这个仓库，再读 [AGENTS.md](AGENTS.md)；后续计划在 [PLAN.md](PLAN.md)。

```text
templates/   launch, compute, stage, pulse
runtime/     播放器、缓动、带种子的随机数、可重复的文字绘制
audio/       52 个原创声音、每个模板一份混音时间表、混音脚本、试听页和配乐比较页
src/         命令行：Chrome 截帧、lint、审片图、ffmpeg
skills/      Agent 技能和参考文档
site/        主页
tests/       npm run verify 会构建、测试并检查每个模板
```

改主页时，在仓库根目录运行 `python3 -m http.server`，再打开 <http://localhost:8000/site/>。

## 协议

[MIT](LICENSE)，可以商用。
