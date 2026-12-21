<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><img src="docs/assets/hero.webp" alt="用方块拼成的 seek(t)" width="100%"></a>
</p>

<h1 align="center">vibe-motion</h1>

<p align="center">
  把你正在用的编程 Agent 变成确定性 60 帧有声视频工作室——专攻<strong>产品宣传片</strong>、<strong>Vibe Coding 硬核科普</strong>与 <strong>3D 机械拆解讲解</strong>。
</p>

<p align="center">
  <a href="https://transcendo.github.io/vibe-motion/"><strong>在线看效果</strong></a> ·
  <a href="README.md">English</a> ·
  <a href="PLAN.zh-CN.md">总体规划</a> ·
  <a href="skills/vibe-motion/references/ecosystem-and-3d-index.md">3D 与开源生态索引</a> ·
  <a href="https://transcendo.github.io/vibe-motion/elements/?lang=zh">3D 元件库</a> ·
  <a href="skills/vibe-motion/SKILL.md">Agent 技能</a> ·
  <a href="LICENSE">MIT</a>
</p>

直接让裸模型写网页录屏，往往卡在**重计算掉帧、文字重叠出框、纯手搓复杂 3D 易崩、哑巴无声**四道坎。`vibe-motion` 不重复造轮子——把 Web / Three.js / 参数化 CAD / 数学可视化等成熟开源巨轮接入纯函数 `window.seek(t)` 帧时钟，配上无头浏览器排版防撞检查（`lint`）、3D 工程引线标注（`runtime/callout.js`）、六帧审片图（`sheet`）和 52 个 MIT 原创合成声音（`audio/`），重点帮你快速搞定三件事：

1. **产品宣发与宣传片**：新产品、开源项目、CLI 工具或活动上线，从 `README` 快速编译出带踩点配乐的 `16:9` 发布大片或 `9:16` 竖屏宣发卡。
2. **Vibe Coding 日更科普**：今天讲透一个 AI 采样直觉、明天演算一个数理或系统机制，真代码逐帧精确驱动，告别盲盒抽卡。
3. **3D 机械与小玩意儿拆解**：拆解机械轴体、齿轮机构或硬件产品（支持参数化建模、直接桥接外部 CC0 `.glb` 模型，或一键导出带动画 `.glb` 进 Blender），既是高完播率硬核讲解，也是极具质感的硬科技产品宣传。

它就跑在你现在用的 Agent 里（Claude Code、Codex、Gemini / Antigravity、Cursor、Cline），**无需另配任何模型 API Key**。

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
npm install -g @transcendo/vibe-motion                          # 或直接用 `npx @transcendo/vibe-motion` 运行

vibe-motion doctor                                              # 检查 Chrome 和 ffmpeg
vibe-motion list                                                # 查看全部内置模板
vibe-motion init keynote-glass ./my-video                       # 复制一个模板出来
vibe-motion lint ./my-video/index.html                          # 找出重叠或出框的文字
vibe-motion sheet ./my-video/index.html -o sheet.png            # 六张定帧拼成一张图
vibe-motion mix ./my-video/score.json --scene ./my-video/skeleton.js -o ./my-video/out/mix.wav
vibe-motion render ./my-video/index.html --audio ./my-video/out/mix.wav -o my-video.mp4
```

也可以克隆源码本地运行（`git clone https://github.com/Transcendo/vibe-motion && cd vibe-motion && npm ci && npm run build`，再用 `node dist/cli.js ...`）。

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

## 3D 元件库

[40 个独立元件](https://transcendo.github.io/vibe-motion/elements/?lang=zh)和 [8 组可拆开的科普示例](elements/README.md#中文)都能放进已有画面。试试把[两枚波源](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=two-sources)错开半个周期，或者让[卷积窗口](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=convolution)逐格扫过矩阵。每层都能调位置、角度、缩放、颜色和相位。可取透明 PNG、动画 GLB 或直接复制代码。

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

## 站在巨人肩膀上：开源生态接入与 3D 资源索引

我们不重复造轮子——`vibe-motion` 只提供确定性帧编译母机、3D/2D 防碰撞排版检查与采样级配乐混音，你可以直接把海量成熟开源轮子和免版权 3D 资产接进 `window.seek(t)`（详见[生态桥接与 CC0 资源索引](skills/vibe-motion/references/ecosystem-and-3d-index.md)）：

- **3D 机械与 CAD 生态**：直接接入 **Three.js**（`GLTFLoader` + `AnimationMixer.setTime(t)`）拆解多节点 `.glb` 机械总成，或用 **`@jscad/modeling` / `replicad` / `manifold-3d`** 生成参数化齿轮与剖切件，配合 `./runtime/callout.js` 自动排布不重叠的 2D 工程引线标签，并与 **Blender** 双向互通 `.glb`。
- **海量免版权（CC0 / Public Domain）模型与材质直查**：索引直达 [Khronos `glTF-Sample-Assets`](https://github.com/KhronosGroup/glTF-Sample-Assets)、[Poly Haven](https://polyhaven.com/)（影棚 HDRI 与金属贴图）、[ambientCG](https://ambientcg.com/)、[Kenney 3D](https://kenney.nl/assets/category:3D)、[NASA 3D](https://github.com/nasa/NASA-3D-Resources) 与 [Smithsonian 3D](https://3d.si.edu/)（精密钟表与科学仪器扫描）。
- **2D 动效、公式与图表**：无缝衔接 **Anime.js v4**（MIT，`.seek(t * 1000)`）、**KaTeX**、**D3**、**Shiki** 与 **Lucide / Simple Icons**（附许可证排雷指南，保持 100% 商用合规）。

## 自己写模板

先读[场景约定](skills/vibe-motion/references/scene-contract.md)，只有一页；接入外部 3D/动效库可查[生态索引](skills/vibe-motion/references/ecosystem-and-3d-index.md)。想把模板收进这个仓库，再读 [AGENTS.md](AGENTS.md)；总体路线图与多模型分工见 [PLAN.zh-CN.md](PLAN.zh-CN.md)。

```text
templates/   launch, compute, stage, pulse（共 8 套首发模板）
runtime/     播放器、缓动、带种子的随机数、可重复文字绘制、3D 投影防撞引线(callout.js)
audio/       52 个原创声音、每个模板一份混音时间表、混音脚本、试听页和配乐比较页
src/         命令行：Chrome 截帧、lint、审片图、ffmpeg
skills/      Agent 技能、场景约定与开源 3D/动效生态索引
site/        主页
tests/       npm run verify 会构建、测试并检查每个模板
```

改主页时，在仓库根目录运行 `python3 -m http.server`，再打开 <http://localhost:8000/site/>。

## 协议

[MIT](LICENSE)，可以商用。
