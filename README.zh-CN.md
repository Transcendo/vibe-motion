<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><img src="docs/assets/hero.webp" alt="用方块拼成的 seek(t)" width="100%"></a>
</p>

<h1 align="center">vibe-motion</h1>

<p align="center"><strong>Video is a function of t.</strong></p>

<p align="center">
  可以整段拷走的视频模板，交给你的 agent 去改。<br>
  不是框架，不是依赖，拷出来就是你的。
</p>

<p align="center">
  <a href="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml"><img src="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI 状态"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Transcendo/vibe-motion" alt="MIT 协议"></a>
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><strong>在线看效果</strong></a> ·
  <a href="README.md">English</a> ·
  <a href="skills/vibe-motion/SKILL.md">Agent 技能</a> ·
  <a href="https://transcendo.github.io/vibe-motion/elements/?lang=zh">3D 元件库</a> ·
  <a href="https://transcendo.github.io/vibe-motion/audio/?lang=zh">声音库</a> ·
  <a href="ROADMAP.zh-CN.md">路线图</a> ·
  <a href="CONTRIBUTING.md">参与贡献</a>
</p>

画面和声音全部由代码算出来。没有实拍，没有素材库，没有生成模型，也不需要 API key。

## 开始用

把这句话贴给 Claude Code、Codex、Gemini、Cursor，或者你在用的任何编程 agent：

> 用 https://github.com/Transcendo/vibe-motion 把我们的 README 做成一支 12 秒、带声音的发布视频。渲染之前，先给我看六张定帧。

想在每个项目里随时能用，就装一次技能，以后说「用 vibe-motion」就够了。

```bash
npx skills add Transcendo/vibe-motion
```

Agent 会把一个模板拷进你的项目，换上你的文案，给你看六张定帧，等你点头再渲染。渲染需要本机有 Node 22 以上、Chrome 或 Chromium，以及 ffmpeg。如果你就是那个 agent，请照着 [SKILL.md](skills/vibe-motion/SKILL.md) 做。

## 拷出来就是你的

每个模板拷出来都是一个普通文件夹：

```text
my-video/
  index.html     画面
  skeleton.js    文案、时间和关键帧
  score.json     哪个声音落在第几秒
  runtime/       播放器、缓动和文字绘制，都是普通 JavaScript
```

底下没有框架，不用构建，也没有要跟着升级的东西。这个文件夹之后不再需要本仓库，哪一行都可以改，提交到你自己的项目里，一直留着。这里的命令行只负责检查它，以及把它渲染成 MP4。

## 八个模板

它们分在三个架子上，另外还有两支舞台短片。八个现在都能用。[主页上可以看全速、带声音的版本](https://transcendo.github.io/vibe-motion/)，还能直接打字，看你自己的文案动起来。下面是缩小的预览，每秒只有 10 到 15 帧。

<table>
  <tr>
    <th colspan="2" align="left">发布片 · 4</th>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/keynote-glass/"><img src="docs/assets/keynote-glass.webp" alt="实心玻璃后面的满屏大字" width="100%"></a>
      <br><strong>keynote-glass</strong> · 16:9 · 12 秒<br>
      满屏大字放在实心玻璃后面，折射是真算出来的。适合产品发布。 <a href="templates/launch/keynote-glass/">源码</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/terminal-cli/"><img src="docs/assets/terminal-cli.webp" alt="巨型终端字" width="100%"></a>
      <br><strong>terminal-cli</strong> · 16:9 · 10 秒<br>
      巨型终端字，最后把整部片的每一帧铺满屏幕。适合命令行工具。 <a href="templates/launch/terminal-cli/">源码</a>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/swiss-grid/"><img src="docs/assets/swiss-grid.webp" alt="红黑白大字和一组圆环" width="100%"></a>
      <br><strong>swiss-grid</strong> · 16:9 · 10 秒<br>
      只用红、黑、白，一组圆环落在真实的网格上。适合讲一个主张。 <a href="templates/launch/swiss-grid/">源码</a>
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/pulse/receipt-ticker/"><img src="docs/assets/receipt-ticker.webp" alt="一张打印出来的长小票" width="100%"></a>
      <br><strong>receipt-ticker</strong> · 9:16 · 10 秒<br>
      一张长小票打印、卷起、折叠、盖章。适合活动邀请和竖屏短视频。 <a href="templates/pulse/receipt-ticker/">源码</a>
    </td>
  </tr>
  <tr>
    <th align="left">日更科普 · 1</th>
    <th align="left">3D 拆解 · 1</th>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/compute/true-diffusion/"><img src="docs/assets/true-diffusion.webp" alt="一张像素画打散成噪点" width="100%"></a>
      <br><strong>true-diffusion</strong> · 16:9 · 12 秒<br>
      一张画打散成噪点，再用 48 步真实的扩散采样还原。适合讲 AI 原理，画面可以换成你自己画的。 <a href="templates/compute/true-diffusion/">源码</a>
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/launch/switch-3d/"><img src="docs/assets/switch-3d.webp" alt="橙色按键升起，拆成五组零件，再归位" width="100%"></a>
      <br><strong>switch-3d</strong> · 16:9 · 12 秒<br>
      按下键帽，镜头跟着弹簧钻进轴体，再看五组零件逐一归位。用 WebGL 2 建模，可<a href="#改一支自己的键轴或锦鲤短片">导出带动画的 GLB</a>。 <a href="templates/launch/switch-3d/">源码</a>
    </td>
  </tr>
  <tr>
    <th colspan="2" align="left">舞台短片 · 2</th>
  </tr>
  <tr>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/hui/"><img src="docs/assets/hui.webp" alt="双鲤追逐红日，画面转入水墨山河" width="100%"></a>
      <br><strong>hui · 洄</strong> · 16:9 · 18 秒<br>
      双鲤带着 528 条小鱼绕日而游，穿过日轮，远山和渔舟浮出水面。鱼鳍、墨迹和倒影都由 Canvas 绘制。 <a href="templates/stage/hui/">源码</a>
    </td>
    <td valign="top">
      <a href="https://transcendo.github.io/vibe-motion/templates/stage/sitcom-dialogue/"><img src="docs/assets/sitcom-dialogue.webp" alt="剪纸人偶对话" width="100%"></a>
      <br><strong>sitcom-dialogue</strong> · 16:9 · 12 秒<br>
      剪纸人偶，机位、剪辑和台词节奏都从剧本文件推出来。适合短剧，可接 <a href="skills/vibe-motion/references/soulreel-adapter.md">SoulReel 剧本</a>。 <a href="templates/stage/sitcom-dialogue/">源码</a>
    </td>
  </tr>
</table>

**接下来要做的。** 下面这些仓库里还没有：

- 拆解片里的零件标注。排标注用的 `runtime/callout.js` 已经写好也有测试，但还没有模板用上它
- 同一句提示词，裸模型和 vibe-motion 各做一版，并排对比
- 一支围绕真实产品界面的发布片，以及更多科普和拆解

其余的见[路线图](ROADMAP.zh-CN.md)。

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

## 自己动手

需要 Node 22 以上、Chrome 或 Chromium，以及 ffmpeg。

```bash
npm install -g @transcendo/vibe-motion

vibe-motion doctor                                         # 检查 Chrome 和 ffmpeg
vibe-motion list                                           # 看看有哪些模板
vibe-motion init keynote-glass ./my-video                  # 复制一个模板出来
vibe-motion lint ./my-video/index.html                     # 找出重叠或出框的文字
vibe-motion sheet ./my-video/index.html -o sheet.png       # 六张定帧拼成一张图
vibe-motion render ./my-video/index.html -o my-video.mp4   # 1080p60 H.264
```

不想安装，就把 `vibe-motion` 换成 `npx @transcendo/vibe-motion`。想从源码运行，就克隆这个仓库，执行 `npm ci && npm run build`，再用 `node dist/cli.js`。

想边改边看，就运行 `python3 -m http.server -d my-video`，再打开 <http://localhost:8000>。页面自带时间轴、关键帧按钮和字幕安全区参考线。

### 改一支自己的键轴或锦鲤短片

在[键轴演示](https://transcendo.github.io/vibe-motion/#switch-3d)下点 **Download GLB**，也可以[装好命令行](#自己动手)后运行以下命令。GLB 里有五组带动画的零件，包括会压缩的弹簧。导入 Blender 后可以自己打光、换机位。

```sh
vibe-motion init switch-3d ./my-switch
node my-switch/export.mjs out/switch.glb
vibe-motion init hui ./my-ink
```

选一句交给编程 agent 试试。

> 改 `my-switch/skeleton.js`，把键帽换成钴蓝色，白色图案改成六角，弹簧绕九圈。保留 12 秒循环，给我看六张定帧，再导出新版 GLB。

> 改 `my-ink/skeleton.js`，把鱼群减到 120 条，红日换成琥珀色，片尾题字改为「潮」。渲染之前，先给我看六张定帧。

键轴的[几何模型](templates/launch/switch-3d/model.js)和[镜头运动](templates/launch/switch-3d/motion.js)分别存放。《洄》可以从[鱼身骨架和鳍条](templates/stage/hui/carp.js)看到[山水倒影](templates/stage/hui/land.js)的画法。片尾题字调用本机字体，不同系统的笔画会有差异。

## 3D 元件库

[40 个独立元件](https://transcendo.github.io/vibe-motion/elements/?lang=zh)和 [8 组可拆开的科普示例](elements/README.md#中文)都能放进已有画面。试试把[两枚波源](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=two-sources)错开半个周期，或者让[卷积窗口](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=convolution)逐格扫过矩阵。每层都能调位置、角度、缩放、颜色和相位。可取透明 PNG、动画 GLB 或直接复制代码。

## 配声音

[同一画面试听三版配乐](https://transcendo.github.io/vibe-motion/audio/compare.html?lang=zh) · [试听 42 个音效和 10 段循环配乐](https://transcendo.github.io/vibe-motion/audio/?lang=zh)，也可以在本地直接打开 `audio/index.html`。每个模板都有一份[可编辑的混音时间表](audio/README.md#中文)，配乐和踩点音效都在里面，`init` 会把它拷成 `score.json`。

```sh
vibe-motion mix ./my-video/score.json --scene ./my-video/skeleton.js -o out/mix.wav
vibe-motion render ./my-video/index.html --preview --audio out/mix.wav -o out/my-video.mp4
```

混音时间表是一小段 JSON，写着哪个声音落在第几秒。大多数声音还标了它跟随 `skeleton.js` 里的哪个节拍。加上 `--scene`，改了节奏后这些声音会跟着画面一起挪。只写了固定秒数的声音，要自己听一遍再调。要拿到别的剪辑软件里用，`vibe-motion mix --export out/wav` 会把每个声音导出成单独的 WAV。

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
| `mix <score.json> -o <file.wav> [--scene skeleton.js]` | 把混音时间表混成 WAV。`mix --help` 列出配乐和音效选项 |
| `render <scene.html> [-o file.mp4] [--preview] [--from 0 --to 4] [--audio track.wav]` | 渲染成片。`--preview` 是半尺寸、30 帧的预览 |
| `verify <video.mp4>` | 读回成片核对：编码、尺寸、帧率、时长、SHA-256 |

除了 `mix`，每条命令都支持 `--json`。下一个 npm 版本会加上 `--version`，还有 `init` 的另一个名字 `add`，从源码运行时现在就能用。

## 接入别的库

只要能画出某一刻，就能放进 `seek(t)`。[3D 与开源库索引](skills/vibe-motion/references/ecosystem-and-3d-index.md)写了怎么接 Three.js 和 `.glb` 模型、JSCAD 等 CAD 内核、Anime.js、KaTeX、D3 和 Shiki，也列出了去哪里找开放授权的模型和材质，以及商用时要避开哪些许可证。

## 自己写模板

先读[场景约定](skills/vibe-motion/references/scene-contract.md)，只有一页。想把模板收进这个仓库，再读 [CONTRIBUTING.md](CONTRIBUTING.md)。

```text
templates/   launch, compute, stage, pulse（共八个模板）
runtime/     播放器、缓动、带种子的随机数、可重复的文字绘制、3D 零件标注
audio/       52 个原创声音、每个模板一份混音时间表、混音脚本、试听页和配乐比较页
elements/    40 个透明 3D 元件和八组示例
src/         命令行：Chrome 截帧、lint、审片图、ffmpeg
skills/      Agent 技能、场景约定、3D 与开源库索引
site/        主页
tests/       npm run verify 会构建、测试并检查每个模板
```

改主页时，在仓库根目录运行 `python3 -m http.server`，再打开 <http://localhost:8000/site/>。

## 协议

[MIT](LICENSE)，可以商用。
