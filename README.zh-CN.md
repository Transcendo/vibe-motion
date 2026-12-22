<h1 align="center">vibe-motion</h1>

<p align="center"><strong>可以整段拷走的视频模板，交给你的 agent 去改。</strong></p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/film/"><img src="docs/assets/film.webp" alt="锦鲤池原来是一颗键帽，镜头接着飞进九颗键上的九支片子" width="100%"></a>
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/?lang=zh"><strong>打开网页，改成你的文案，直接下载 MP4</strong></a> ·
  <a href="https://transcendo.github.io/vibe-motion/film/?lang=zh">带声音看这支片子</a> ·
  <a href="README.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml"><img src="https://github.com/Transcendo/vibe-motion/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI 状态"></a>
  <a href="https://www.npmjs.com/package/@transcendo/vibe-motion"><img src="https://img.shields.io/npm/v/@transcendo/vibe-motion" alt="npm 版本"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Transcendo/vibe-motion" alt="MIT 协议"></a>
</p>

画面和声音都由代码算出来：没有实拍，没有素材库，没有生成模型，也不需要 API key。上面这支片子也是。[它的源码](site/film/)就在仓库里：九个模板在九颗键帽上播放，镜头一口气飞完，中间没有剪辑。

## 试一试

**在浏览器里。** [打开网站](https://transcendo.github.io/vibe-motion/?lang=zh)，挑一支片子，打上自己的文案，拖进一张截图，按「下载 MP4」。片子在你自己的电脑上生成，不上传任何东西，也不用注册。

**交给编程 agent。** 把这句话贴给 Claude Code、Codex、Gemini、Cursor，或者你在用的任何一个：

> 用 https://github.com/Transcendo/vibe-motion 把我们的 README 做成一支带声音的发布视频。渲染之前，先给我看定帧。

想在每个项目里随时能用，就装一次技能，以后说「用 vibe-motion」就够了。

```bash
npx skills add Transcendo/vibe-motion
```

**自己动手。** 需要 Node 22 以上和 Chrome。npm 包下载只有 140 kB，没有任何依赖。

```bash
npx -y @transcendo/vibe-motion init app-launch my-video
npx -y @transcendo/vibe-motion preview my-video
npx -y @transcendo/vibe-motion render my-video
```

`preview` 会打开片子，你每存一次文件它就刷新。`render` 写出一个带声音的 1080p60 MP4。

## 九个模板

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#app-launch"><img src="docs/assets/app-launch.webp" alt="产品截图立成一块厚板，界面一块块升起来" width="100%"></a>
      <br><strong>app-launch</strong> · 16:9 或 9:16 · 15 秒<br>
      放进真实的产品截图，圈出的部分会从厚板里升起来。适合应用和网站。 <a href="templates/launch/app-launch/">源码</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#keynote-glass"><img src="docs/assets/keynote-glass.webp" alt="实心玻璃后面的满屏大字" width="100%"></a>
      <br><strong>keynote-glass</strong> · 16:9 · 12 秒<br>
      满屏大字放在玻璃后面，折射是真算出来的。适合产品发布。 <a href="templates/launch/keynote-glass/">源码</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#terminal-cli"><img src="docs/assets/terminal-cli.webp" alt="巨型终端字" width="100%"></a>
      <br><strong>terminal-cli</strong> · 16:9 · 10 秒<br>
      巨型终端字，最后把整部片的每一帧铺满屏幕。适合命令行工具。 <a href="templates/launch/terminal-cli/">源码</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#swiss-grid"><img src="docs/assets/swiss-grid.webp" alt="红黑白大字和一组圆环" width="100%"></a>
      <br><strong>swiss-grid</strong> · 16:9 · 10 秒<br>
      只用红、黑、白，一组圆环落在真实的网格上。适合讲一个主张。 <a href="templates/launch/swiss-grid/">源码</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#receipt-ticker"><img src="docs/assets/receipt-ticker.webp" alt="一张打印出来的长小票" width="100%"></a>
      <br><strong>receipt-ticker</strong> · 9:16 · 10 秒<br>
      一张长小票打印、卷起、折叠、盖章。适合活动邀请和竖屏短视频。 <a href="templates/pulse/receipt-ticker/">源码</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#true-diffusion"><img src="docs/assets/true-diffusion.webp" alt="一张像素画打散成噪点" width="100%"></a>
      <br><strong>true-diffusion</strong> · 16:9 · 12 秒<br>
      一张画打散成噪点，再用 48 步真实的扩散采样还原。适合讲 AI 原理。 <a href="templates/compute/true-diffusion/">源码</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#switch-3d"><img src="docs/assets/switch-3d.webp" alt="橙色按键升起，拆成五组零件，再归位" width="100%"></a>
      <br><strong>switch-3d</strong> · 16:9 · 12 秒<br>
      键轴绕着弹簧拆开，再逐一归位。可以导出带动画的 GLB。 <a href="templates/launch/switch-3d/">源码</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#hui"><img src="docs/assets/hui.webp" alt="双鲤追逐红日，画面转入水墨山河" width="100%"></a>
      <br><strong>hui</strong> · 16:9 · 18 秒<br>
      双鲤带着 528 条小鱼绕日而游，游进一片水墨山河。适合片头和氛围片。 <a href="templates/stage/hui/">源码</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://transcendo.github.io/vibe-motion/?lang=zh#sitcom-dialogue"><img src="docs/assets/sitcom-dialogue.webp" alt="剪纸人偶对话" width="100%"></a>
      <br><strong>sitcom-dialogue</strong> · 16:9 · 12 秒<br>
      剪纸人偶，机位、剪辑和台词节奏都从剧本文件推出来。适合短剧。 <a href="templates/stage/sitcom-dialogue/">源码</a>
    </td>
  </tr>
</table>

这里是缩小的预览，每秒只有 10 到 15 帧。点开可以看全速、带声音的版本。

## 拷出来就是你的

`init` 给你的是一个普通文件夹：

```text
my-video/
  skeleton.js    文案、时间和关键帧
  index.html     画面
  score.json     哪个声音落在第几秒
  runtime/       播放器、缓动、文字绘制和 MP4 导出，都是普通 JavaScript
```

底下没有框架，不用构建，也没有要跟着升级的东西。哪一行都可以改，提交到你自己的项目里，一直留着。

大多数时候只改 `skeleton.js` 就够：

```js
export const SKELETON = {
  format: '16:9',                 // 或 '9:16'
  screen: './screen.png',         // 你的截图，放在这个文件旁边
  name: '小票管家',
  tagline: '拍一下，账就记好了。',
  features: [                     // focus：要升起来的那一块，按截图的比例写
    { title: '自动认出金额', focus: [0.195, 0.145, 0.488, 0.4375] }
  ],
  action: 'receipts.example',
  beats: { open: 0, features: 3.75, apart: 9.375, action: 11.25 }   // 秒
  // …
};
```

字号会自动适应画面：标题长了就变小，不会冲出画框。中文也一样。

## 自己动手

```bash
npm install -g @transcendo/vibe-motion

vibe-motion list                       # 看看有哪些模板
vibe-motion init keynote-glass my-video
vibe-motion preview my-video           # 边改边看
vibe-motion lint my-video              # 找出重叠或出框的文字
vibe-motion sheet my-video             # 关键帧拼成一张图
vibe-motion render my-video            # 1080p60 H.264，带声音
```

| 命令 | 作用 |
| :--- | :--- |
| `doctor` | 检查 Node 和 Chrome，顺带看看有没有 ffmpeg（可以没有） |
| `list` | 列出全部模板 |
| `init <template> [folder]` | 把模板和运行时拷到一个文件夹。写 `add` 也一样 |
| `preview <folder> [--port 4321]` | 在浏览器里播放，带时间轴、关键帧、字幕安全区、声音和保存 MP4 |
| `lint <folder>` | 检查排版，找出会让画面不可重复的写法 |
| `sheet <folder> [-o file.png] [--times 1,3,5]` | 导出审片图和单张定帧 |
| `render <folder> [-o film.mp4]` | 渲染成片。`--preview` 是半尺寸 30 帧，`--from 0 --to 4` 只渲一段，`--mute` 不要声音，`--audio track.wav` 换成你自己的音轨 |
| `mix <score.json> -o <file.wav>` | 把混音时间表混成 WAV，需要 ffmpeg。`mix --help` 列出全部选项 |
| `verify <film.mp4>` | 读回成片核对：编码、尺寸、帧率、时长、SHA-256 |

除了 `mix` 和 `preview`，每条命令都支持 `--json`。想从源码运行，就克隆这个仓库，执行 `npm ci && npm run build`，再用 `node dist/cli.js`。

### 改一支自己的键轴或锦鲤短片

`init switch-3d my-switch` 之后运行 `node my-switch/export.mjs switch.glb`，会写出五组带动画的零件，包括会压缩的弹簧，可以导入 Blender。也可以选一句交给 agent：

> 改 `my-switch/skeleton.js`，把键帽换成钴蓝色，白色图案改成六角，弹簧绕九圈。保留 12 秒循环，给我看定帧，再导出新版 GLB。

> 改 `my-ink/skeleton.js`，把鱼群减到 120 条，红日换成琥珀色，片尾题字改为「潮」。渲染之前，先给我看定帧。

## 声音

每个模板都带一份混音时间表：一小段 JSON，写着哪个声音落在第几秒。`render` 会照着放，你改了节奏，声音会跟着画面一起挪。声音来自为这个仓库写的 [42 个音效和 10 段循环配乐](https://transcendo.github.io/vibe-motion/audio/?lang=zh)，和代码一样是 MIT 协议。一支片子用到的几个，第一次用时下载，之后留在本机。

可以[在同一画面上比较三版配乐](https://transcendo.github.io/vibe-motion/audio/compare.html?lang=zh)，看看[时间表怎么写](audio/README.md#中文)，或者用 `vibe-motion mix --export wav` 把每个声音导出来，拿到别的剪辑软件里用。

## 盒子里还有

[40 个透明 3D 元件和 8 组科普示例](https://transcendo.github.io/vibe-motion/elements/?lang=zh)，可以放进你自己的网页，有 PNG、动画 GLB 和 Three.js 模块三种。试试[两枚波源](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=two-sources)，或者[卷积窗口扫过矩阵](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=convolution)。

## 为什么每一帧都精确

每个模板都是一个网页，对外只有一个函数 `window.seek(t)`。给它一个时间，它就画出那一刻，和之前画过什么无关。里面没有 CSS 过渡、没有定时器，也没有不带种子的随机数。[看看它是怎么工作的](https://transcendo.github.io/vibe-motion/how/)。

- **`render`**：一帧一帧地要画面，直接在 Chrome 里编码。电脑慢就多等一会儿，但不会丢帧。12 秒的片子在 M1 Mac 上大约 15 秒渲完。加 `--exact` 会改走无损截图和 ffmpeg，要几分钟。Linux 上的 Chrome 写不了 AAC，声音会是 Opus；装了 ffmpeg 就会自动转成 AAC。
- **`lint`**：在关键帧和它们之间量每一行字。看不了图的模型也能据此自己修排版。
- **`sheet`**：把关键帧拼成一张图。不满意当场就能说，不用等渲染。

## 自己写模板

只要能画出某一刻，就能放进 `seek(t)`。[场景约定](skills/vibe-motion/references/scene-contract.md)只有一页。[开源库索引](skills/vibe-motion/references/ecosystem-and-3d-index.md)写了怎么接 Three.js、CAD 内核、Anime.js、KaTeX、D3 和 Shiki，以及商用时要避开哪些许可证。想把模板收进这个仓库，读 [CONTRIBUTING.md](CONTRIBUTING.md)。还缺什么，看[路线图](ROADMAP.zh-CN.md)。

```text
templates/   九个模板
runtime/     播放器、缓动、带种子的随机数、文字绘制、MP4 导出、3D 零件标注
audio/       52 个原创声音、每个模板一份混音时间表、混音脚本
elements/    40 个透明 3D 元件和 8 组示例
src/         命令行
skills/      agent 技能、场景约定、开源库索引
site/        主页和这支片子
```

## 协议

[MIT](LICENSE)，可以商用。
