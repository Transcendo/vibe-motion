/**
 * The nine templates as the front page shows them: where they live, the wall they stand in front of,
 * and which lines of skeleton.js you can edit in the page.
 *
 * A field: [path in SKELETON, label, 中文 label, second at which to look at it, options].
 */
const text = (path, en, zh, at, more = {}) => ({ path, en, zh, at, ...more });

export const REEL = [
  {
    id: 'app-launch', dir: 'launch', wall: '#1C35F2', ink: '#FFFFFF', still: 10.6,
    en: 'Your screenshot, taken apart', zh: '把你的截图拆开给人看',
    shot: 'screen', pieces: 'features',
    fields: [
      text('name', 'Name', '名字', 2.6, { max: 18 }),
      text('tagline', 'Tagline', '一句话', 2.8, { max: 60 }),
      text('features.0.title', 'Piece 1', '部分 1', 4.9, { max: 48, piece: 0 }),
      text('features.1.title', 'Piece 2', '部分 2', 6.8, { max: 48, piece: 1 }),
      text('features.2.title', 'Piece 3', '部分 3', 8.7, { max: 48, piece: 2 }),
      text('action', 'Link', '网址', 14, { max: 40 }),
      text('note', 'Last line', '结尾', 14, { max: 60 }),
      text('format', 'Shape', '画幅', 2.6, { kind: 'choice', of: ['16:9', '9:16'] })
    ]
  },
  {
    id: 'keynote-glass', dir: 'launch', wall: '#DCF83E', ink: '#1B0930', still: 4.3,
    en: 'Three numbers behind glass', zh: '玻璃后面的三个数字',
    fields: [
      text('headline', 'Headline', '标题', 2.3, { max: 44 }),
      text('subheadline', 'Subtitle', '副标题', 2.7, { max: 60 }),
      text('metrics.0.value', 'Number 1', '数字 1', 4.3, { max: 8, half: true }),
      text('metrics.0.label', 'says', '说明', 4.3, { max: 32, half: true }),
      text('metrics.1.value', 'Number 2', '数字 2', 6.1, { max: 8, half: true }),
      text('metrics.1.label', 'says', '说明', 6.1, { max: 32, half: true }),
      text('metrics.2.value', 'Number 3', '数字 3', 7.9, { max: 8, half: true }),
      text('metrics.2.label', 'says', '说明', 7.9, { max: 32, half: true }),
      text('command', 'Last line', '结尾', 11, { max: 64 })
    ]
  },
  {
    id: 'terminal-cli', dir: 'launch', wall: '#131217', ink: '#19E56F', still: 1.9,
    en: 'A launch for command-line tools', zh: '命令行工具的发布片',
    fields: [
      text('command', 'Command', '命令', 2.1, { kind: 'lines', rows: 4 }),
      text('facts.0', 'Fact 1', '事实 1', 4.2, { max: 16 }),
      text('facts.1', 'Fact 2', '事实 2', 4.2, { max: 16 }),
      text('facts.2', 'Fact 3', '事实 3', 4.2, { max: 16 }),
      text('output', 'Result', '结果', 9.4, { max: 18 }),
      text('outputNote', 'Last line', '结尾', 9.4, { max: 60 })
    ]
  },
  {
    id: 'swiss-grid', dir: 'launch', wall: '#9FE0C0', ink: '#0B1F18', still: 4.8,
    en: 'Two claims and three reasons', zh: '两句主张，三个理由',
    fields: [
      text('statementA', 'It slips', '会滑走的', 1.2, { max: 24 }),
      text('statementB', 'It holds', '站得住的', 4.8, { max: 24 }),
      text('pillars.0.title', 'Reason 1', '理由 1', 8.4, { max: 20 }),
      text('pillars.0.body', 'because', '说明', 8.4, { max: 90 }),
      text('pillars.1.title', 'Reason 2', '理由 2', 8.4, { max: 20 }),
      text('pillars.1.body', 'because', '说明', 8.4, { max: 90 }),
      text('pillars.2.title', 'Reason 3', '理由 3', 8.4, { max: 20 }),
      text('pillars.2.body', 'because', '说明', 8.4, { max: 90 })
    ]
  },
  {
    id: 'switch-3d', dir: 'launch', wall: '#FF541A', ink: '#131217', still: 4.83,
    en: 'One keypress, five moving parts', zh: '按一次键，看五个零件',
    fields: [
      text('palette.key', 'Keycap', '键帽', 4.83, { kind: 'color' }),
      text('palette.mark', 'Inlay', '图案', 1.6, { kind: 'color' }),
      text('palette.brass', 'Spring', '弹簧', 6.2, { kind: 'color' }),
      text('palette.base', 'Housing', '底座', 4.83, { kind: 'color' }),
      text('palette.field', 'Background', '背景', 4.83, { kind: 'color' }),
      text('spokes', 'Inlay arms', '图案瓣数', 1.6, { kind: 'range', from: 3, to: 14 }),
      text('turns', 'Spring turns', '弹簧圈数', 6.2, { kind: 'range', from: 4, to: 11 })
    ]
  },
  {
    id: 'true-diffusion', dir: 'compute', wall: '#FFD400', ink: '#0B0F45', still: 3,
    en: 'How diffusion works, by doing it', zh: '真的跑一遍扩散模型',
    fields: [
      text('captions.0.lines', 'Opening', '开头', 0.6, { kind: 'lines', rows: 2 }),
      text('captions.1.lines', 'Noise', '加噪', 3, { kind: 'lines', rows: 2 }),
      text('captions.2.lines', 'Way back', '去噪', 6.9, { kind: 'lines', rows: 3 }),
      text('captions.3.lines', 'Ending', '结尾', 11, { kind: 'lines', rows: 3 }),
      text('colors.orange', 'Beak', '鸟喙', 0.6, { kind: 'color' }),
      text('colors.yellow', 'Wheels', '车轮', 11, { kind: 'color' })
    ]
  },
  {
    id: 'hui', dir: 'stage', wall: '#F0E4CC', ink: '#1B1613', still: 3.6,
    en: 'Two koi, one red sun', zh: '双鲤绕日',
    fields: [
      text('title', 'Title', '题字', 16.9, { max: 2 }),
      text('credit', 'Credit', '落款', 16.9, { max: 24 }),
      text('sun', 'Sun', '太阳', 8.2, { kind: 'color' }),
      text('shoal', 'Fish', '鱼群', 8.2, { kind: 'range', from: 0, to: 1800, step: 20 }),
      text('fishLength', 'Koi size', '锦鲤大小', 3.6, { kind: 'range', from: 300, to: 520, step: 1 })
    ]
  },
  {
    id: 'sitcom-dialogue', dir: 'stage', wall: '#FFB1DA', ink: '#17122B', still: 5.4,
    en: 'A joke in four lines', zh: '四句台词一个笑话',
    fields: [
      text('sceneTitle', 'Title', '标题', 0.9, { max: 32 }),
      text('lines.0.text', 'Lin', 'Lin', 3.6, { max: 60 }),
      text('lines.1.text', 'Zhou', 'Zhou', 6, { max: 60 }),
      text('lines.2.text', 'Lin', 'Lin', 8.2, { max: 60 }),
      text('lines.3.text', 'Zhou', 'Zhou', 9.9, { max: 60 }),
      text('characters.lin.color', 'Lin', 'Lin', 2.9, { kind: 'color' }),
      text('characters.zhou.color', 'Zhou', 'Zhou', 5.4, { kind: 'color' })
    ]
  },
  {
    id: 'receipt-ticker', dir: 'pulse', wall: '#00A572', ink: '#0A1A13', still: 8.6, tall: true,
    en: 'An invitation on a till receipt', zh: '打在小票上的邀请函',
    fields: [
      text('merchant', 'From', '署名', 9.4, { max: 28 }),
      text('headline', 'Event', '活动', 9.4, { max: 28 }),
      text('items.0.val', 'Where', '地点', 9.4, { max: 18 }),
      text('items.1.val', 'When', '时间', 9.4, { max: 18 }),
      text('items.2.val', 'Table', '人数', 9.4, { max: 18 }),
      text('items.3.val', 'Topic', '主题', 9.4, { max: 18 }),
      text('totalValue', 'Total', '合计', 9.4, { max: 18 }),
      text('stampText', 'Stamp', '印章', 9.4, { max: 14 })
    ]
  }
];

/** The page's own words. */
export const WORDS = {
  title: ['Type your words. Get the film.', '填上你的话，片子就好了。'],
  lead: [
    'Nine video templates. Picture and sound are computed from code in this page: no footage, no account, nothing uploaded.',
    '九个视频模板。画面和声音都由代码在这个网页里现算：不用素材，不用注册，什么都不会上传。'
  ],
  film: ['The film', '宣传片'],
  how: ['How it works', '原理'],
  parts: ['3D parts', '3D 零件'],
  sounds: ['Sounds', '声音'],
  play: ['Play', '播放'],
  pause: ['Pause', '暂停'],
  sound: ['Sound', '声音'],
  soundOn: ['Sound on', '声音已开'],
  loading: ['Loading…', '加载中…'],
  noSound: ['No sound here', '这里放不了声音'],
  drop: ['Use your screenshot', '换成你的截图'],
  swap: ['Use another screenshot', '换一张截图'],
  frameit: ['Drop a screenshot on the picture. Then pick a number and drag a box around the part to lift out.', '把截图拖到图上，再选编号，框出要抬起来的部分。'],
  save: ['Download MP4', '下载 MP4'],
  saving: ['Rendering', '渲染中'],
  finishing: ['Adding sound', '合成声音'],
  saved: ['Saved. Save again', '已保存，再存一次'],
  cancel: ['Stop', '停止'],
  agent: ['Copy for my agent', '复制给我的 agent'],
  copied: ['Copied', '已复制'],
  cannot: ['This browser cannot write MP4. Chrome and Edge can.', '这个浏览器写不了 MP4，请用 Chrome 或 Edge。'],
  silent: ['Saved without sound: this browser cannot encode AAC.', '已保存，但没有声音：这个浏览器不能编码 AAC。'],
  failed: ['That did not work: ', '没成功：'],
  handTitle: ['Or say one sentence to your agent.', '或者，对你的 agent 说一句话。'],
  handBody: [
    'The skill tells Claude Code, Codex, Cursor or Gemini CLI how to pick a template, write your words into it and check its own work. It shows you stills first and renders when you say so.',
    '装上 skill，Claude Code、Codex、Cursor、Gemini CLI 就知道怎么挑模板、填内容、自己检查。它会先给你看静帧，你点头后才渲染。'
  ],
  ask: [
    'Make a 15-second launch film for this repo with vibe-motion. Use docs/screen.png, lift out the three best parts, and show me stills before you render.',
    '用 vibe-motion 给这个仓库做一条 15 秒的发布片。截图用 docs/screen.png，把最好的三个部分抬出来，渲染前先给我看静帧。'
  ],
  copyAsk: ['Copy the sentence', '复制这句话'],
  sheet: ['The stills your agent shows you, before it renders anything.', '渲染之前，agent 会先给你看这样一张静帧。'],
  mineTitle: ['The folder is yours.', '整个文件夹都归你。'],
  mineBody: [
    'One command copies a template into your project. There is no framework to upgrade and nothing to keep installed: change any line, or delete us.',
    '一条命令把模板复制进你的项目。没有要升级的框架，也不用一直装着什么：每一行都能改，删掉我们也行。'
  ],
  fileIndex: ['the scene: one function, seek(t), draws any moment', '画面本身：一个函数 seek(t)，要哪一刻就画哪一刻'],
  fileSkeleton: ['your words, colours and timing', '你的文字、颜色和节奏'],
  fileScore: ['music and cues, tied to the beats in skeleton.js', '配乐和音效，跟着 skeleton.js 里的节拍走'],
  fileRuntime: ['a player, easing, type and the MP4 writer', '播放器、缓动、排字，还有写 MP4 的代码'],
  boxTitle: ['Also in the box', '另外还有'],
  boxParts: ['40 parts for explaining things in 3D. Drop one in as a tag, or take the animated GLB to Blender.', '40 个讲解用的 3D 零件。当标签直接用，也能导出带动画的 GLB 进 Blender。'],
  boxSounds: ['52 original sounds, MIT like the code. Press one.', '52 个原创声音，和代码一样是 MIT。点一个听听。'],
  boxHow: ['Why a film can be a function of time, told by 14,400 cubes.', '为什么一条片子可以是时间的函数：14,400 个方块讲给你听。'],
  open: ['Open', '打开'],
  source: ['Source', '源码'],
  licence: ['MIT, code and sounds alike.', '代码和声音都是 MIT。']
};
