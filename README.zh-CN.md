<p align="center">
  <img src="docs/assets/banner.svg" alt="vibe-motion — 代码动画界的 shadcn/ui 与跨模型导演 Skill" width="100%" />
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> · <a href="https://transcendo.github.io/vibe-motion/">在线同步画廊</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0ea5e9.svg" alt="License: MIT" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.0.0-339933.svg" alt="Node >= 22" /></a>
  <a href="skills/vibe-motion/SKILL.md"><img src="https://img.shields.io/badge/agent_skill-Claude_%7C_Codex_%7C_Gemini_%7C_DeepSeek-6366f1.svg" alt="Agent Skill" /></a>
</p>

---

**`vibe-motion`** 是面向 Vibe Coding 视频创作的**「代码动画界 `shadcn/ui`」**——一套可按需复制的确定性 `60fps` 代码动效母版库、无头版式体检工具与跨宿主 **Agent 导演 Skill**。无需打开 After Effects 或剪辑软件，在任意 AI 编程工具里即可将产品 `README`、硬核算法概念、单元剧对白剧本或线下活动海报直出为 `1080p60` / `9:16` 高清 MP4。

- **零大模型 API Key**：不额外包一层模型调用客户端，完全寄生在你现有的 Agent Harness 中（**Claude Code**、**Codex**、**Antigravity / Gemini CLI**、**Cursor**、**Cline / DeepSeek** 开箱通吃）。
- **逐帧确定性 `window.seek(t)`**：拒绝录屏掉帧与 CSS 动画时间漂移。每一帧都是时间戳 `t` 的纯数学函数，经无头 Chrome CDP 精确截帧并管道直喂 `ffmpeg` 编码。
- **好模板抹平模型差距**：采用**「骨架数据（`skeleton.js`）+ 视觉皮肤（`index.html`）」分离**，配合自动检测文字重叠与出框的 `vibe-motion lint`，哪怕使用高性价比的纯文本模型（如 DeepSeek）也能稳定跑出大片质感。
- **100% MIT 免费商用**：生成的每个模板目录自带极轻 `runtime/`，浏览器双击即看，无重型框架绑架，无商业团队席位授权限制。

---

## 项目目标与设计边界

**核心目标**：提供一套零 API Key、跨模型通用的确定性代码动画母版库与本地逐帧渲染工具链，把 Coding Agent 做视频从“裸写 Prompt 抽卡”变成“骨架填数据 + 版式自动体检 + 人工审联排图 + 逐帧确定性出片”的可控工程流水线。

- **我们做什么**：`window.seek(t)` 确定性 HTML/Canvas 动效母版（`skeleton` 数据与皮肤分离）、无头 DOM 文字碰撞/越界检测器（`lint`）、3×2 关键帧审片联排图（`sheet`）、Chrome CDP 到 `ffmpeg` 的逐帧高清渲染器（`render`），以及跨 Harness 的导演 `SKILL.md`。
- **我们不做什么**：**不写**任何大模型 API 调用层或密钥管理（推理与改代码全部交给宿主 Agent Harness），**不做**依赖真实时钟的录屏，**不引入**有商业席位限制的第三方渲染依赖。

后续使用 Claude Opus / Codex 等模型接力开发或执行双重校验（Dual Verification）时，请直接从 **[`AGENTS.md`](AGENTS.md)**（架构铁律与校验清单）和 **[`PLAN.md`](PLAN.md)**（定位与 M1–M3 路线图）进入。

---

## 快速开始

### 方式一：作为 Agent Skill 一键安装（推荐）

```bash
npx skills add Transcendo/vibe-motion
```

安装后直接在 Claude Code / Codex / Antigravity / Cursor 中对 Agent 说：

> *“用 vibe-motion 把当前仓库的 README 做成一支 12 秒的 `keynote-glass` 发布会宣传视频，先跑 lint 并导出 3×2 关键帧联排图给我确认，确认后再渲染 1080p60 MP4。”*

### 方式二：直接使用本地命令行（`shadcn/ui` 式按需复制）

需本机已安装 **Node.js 22+**、**Google Chrome / Chromium** 与 **`ffmpeg`**（含 `ffprobe`）。

```bash
# 1. 检查本机 Chrome 与 ffmpeg 环境
npx vibe-motion doctor

# 2. 查看内置四大系列动效母版
npx vibe-motion list

# 3. 将指定模板连同轻量运行时复制到独立目录 ./my-video
npx vibe-motion init keynote-glass ./my-video

# 4. 运行无头浏览器版式体检（自动抓出文字碰撞重叠、出框及违规 CSS transition）
npx vibe-motion lint ./my-video/index.html

# 5. 秒出 6 张关键帧与 3x2 审片联排图 PNG
npx vibe-motion sheet ./my-video/index.html -o ./my-video/out/sheet.png

# 6. 逐帧确定性渲染 1080p60 MP4（加 --preview 可快速出半分辨率 30fps 预览片）
npx vibe-motion render ./my-video/index.html -o ./my-video/out/final.mp4
```

任何时候都可以直接用浏览器打开 `./my-video/index.html`，拖动时间轴、点击 `K1..K6` 跳关键帧，或点 `Safe` 开关 8% 字幕安全区辅助线。

---

## 内置四大模板系列

| 系列 | 模板 ID | 画幅 | 适用场景 |
| :--- | :--- | :---: | :--- |
| **`launch` 发布会** | `keynote-glass` | `16:9` | 满屏大字印在纯色墙上，隔着实心玻璃看：玻璃棒、球和方块逐像素折射，并推着画面换场 |
| **`launch` 发布会** | `terminal-cli` | `16:9` | 巨型反白终端字：镜头贴着光标跑，参数整行砸进来，再把整部片的每一帧铺满屏幕 |
| **`launch` 发布会** | `swiss-grid` | `16:9` | 只用红黑白，坐在真实的 16×9 网格上：同一组圆环先乱转、再锁进网格、最后用四分之一圆数出你的要点 |
| **`compute` 真算实验室** | `true-diffusion` | `16:9` | **画面即真算法**：一张像素画的每个方块先加噪，再沿精确 score 走 48 步 DDIM 回到画面；换一张画就重算一遍 |
| **`stage` 角色剧场** | `sitcom-dialogue` | `16:9` | 剪纸人偶按一秒十二格定格表演，机位、剪辑和台词节奏都由剧本文件推出（原生兼容 **SoulReel** 单元剧 `script.json`） |
| **`pulse` 竖屏快闪** | `receipt-ticker` | `9:16` | `1080x1920` 竖屏：一张长小票逐行吐出、自己卷成纸卷、撕下展开、折成风琴褶再盖章，适合小红书/视频号活动招募与清单盘点 |

六套模板都能在[主页](https://transcendo.github.io/vibe-motion/)上实时拖动预览。本地查看：在仓库根目录运行 `python3 -m http.server`，再打开 `/site/`。

---

## 本地开发与验证

```bash
git clone git@github.com:Transcendo/vibe-motion.git
cd vibe-motion
npm install
npm run verify
```

## 开源协议

基于 [MIT License](LICENSE) 开源，个人与商业团队均可自由使用与二次分发。
