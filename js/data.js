export const CATEGORIES = [
  { id: 'all', label: '全部模板' },
  { id: 'image', label: '生图' },
  { id: 'edit', label: '局部改图' },
  { id: 'music', label: 'AI 写歌' },
  { id: 'code', label: '效率与代码' },
  { id: 'favorites', label: '已收藏' },
];

export const CATEGORY_META = {
  image: { label: '生图 · Nano Banana', short: '生图' },
  edit: { label: '局部改图', short: '改图' },
  music: { label: 'AI 写歌 · Lyria', short: '写歌' },
  code: { label: '效率与代码', short: '代码' },
};

export const DEFAULT_PROMPTS = [
  {
    id: 'tpl-watercolor-night-avatar',
    title: '水彩星空治愈系头像',
    category: 'image',
    note: '适合做微信/GitHub 头像或温暖插画封面，替换方括号里的主体与小道具即可直接出图。',
    tags: ['Nano Banana 3', '头像', '水彩', '治愈'],
    content: `日系清透水彩插画风头像，画面主体是[一只戴细框圆眼镜的小橘猫，安静捧着一杯冒热气的乌龙奶茶]，背景是深靛蓝与普鲁士蓝晕染的柔和星空，点缀细腻的星光与水彩纸纹理。暖琥珀色逆光轻轻勾勒主体边缘，神态放松治愈，居中留白构图，画面干净无杂物，无文字无水印。
Style keywords: soft Japanese watercolor illustration, deep indigo starry night sky wash, warm gentle rim lighting, delicate cold-press paper grain, clean centered avatar composition, no text, no watermark.`,
  },
  {
    id: 'tpl-cinematic-portrait',
    title: '电影感氛围人像大片',
    category: 'image',
    note: '强调真实光影与镜头光学质感，避免廉价塑料感，适合生成高质感故事感画面。',
    tags: ['Nano Banana 3', '人像', '电影感', '85mm'],
    content: `电影级实拍人像，主体为[人物外貌、神态与简约穿搭描述]，置身于[雨后微亮的法式长廊 / 傍晚书店窗边]，[黄金时刻斜射暖光与冷色环境影调形成柔和对比]。85mm f/1.4 浅景深特写镜头，自然皮肤纹理与细腻织物褶皱，柔和光学散景，克制胶片调色，构图留有呼吸感，拒绝过度磨皮与塑料反光，无文字无水印。
Style keywords: cinematic film still, 85mm f/1.4 shallow depth of field, natural skin and fabric texture, subtle 35mm film grain, restrained color grading, balanced composition, no watermark.`,
  },
  {
    id: 'tpl-minimal-tool-cover',
    title: '极简工具封面 / 图标概念图',
    category: 'image',
    note: '做小工具项目或 GitHub README 头图时直接套用，成品干净有产品感。',
    tags: ['Nano Banana 3', '产品视觉', '极简', '封面'],
    content: `现代极简工业设计风格，画面中央放置[一个磨砂玻璃与金属质感的精致工作台符号 / 工具图标]，主色调为[深青黛色与暖白]，置于干净柔灰渐变平面上。影棚级柔和漫射光，细腻的半透明折射与微弱投影，几何比例利落克制，四周保留充足留白便于排版，高清 3D 渲染质感，无文字无多余装饰。
Style keywords: minimalist studio 3D product render, frosted glass and matte ceramic textures, softbox diffused lighting, generous clean negative space, refined geometric aesthetic, no text.`,
  },
  {
    id: 'tpl-precision-inpaint',
    title: '无损局部修图与换背景',
    category: 'edit',
    note: '针对多轮改图容易“乱加无关杂物”的问题，明确锁定主体与构图边界。',
    tags: ['局部改图', '保持一致', '防翻车'],
    content: `请基于上传的原图进行精准局部修改：
1. 严格保持[原图主体的人物五官、发型、姿势、服装细节及主体轮廓] 100% 不变；
2. 仅将[背景环境 / 局部指定区域]替换为[期望的新场景或元素描述]；
3. 自动统一新环境与主体的受光方向、色温与投影，过渡自然无抠图痕迹；
4. 严禁擅自添加与指令无关的植物、道具、文字或改变原有画面比例与构图。`,
  },
  {
    id: 'tpl-lighting-regrade',
    title: '光影与时段电影级重塑',
    category: 'edit',
    note: '构图已经满意但氛围不够出彩时使用，只改光线与色调，不动画面物体。',
    tags: ['局部改图', '调色', '光影重塑'],
    content: `严格保留原图中所有物体的位置、形状、材质与构图比例，不新增也不删除任何元素。仅对整张画面的光线与色调进行重塑：将当前光线调整为[雨夜蓝调微光 / 日落前的琥珀色斜阳]，增强明暗层次与高光质感，保持自然真实的物理光影反射与克制的电影级色彩过渡。`,
  },
  {
    id: 'tpl-healing-folk-song',
    title: '治愈系中文民谣创作模板',
    category: 'music',
    note: '真实木吉他与钢琴打底的温暖民谣框架，直接填进 Gemini 音乐生成清晰流畅的旋律。',
    tags: ['Gemini 音乐', '治愈民谣', '中文歌词'],
    content: `[Style]
Warm Chinese indie folk ballad, fingerstyle acoustic guitar and gentle upright piano foundation, subtle light percussion entering at chorus, clear and intimate female vocal, natural emotional delivery, 86 BPM, organic live studio warmth.

[Theme]
围绕「[雨后巷口的微光 / 忙碌一天后的一杯热茶]」展开，情绪从轻微疲惫慢慢走向被安抚后的松弛与期待。

[Structure]
[Verse 1] 写具体的傍晚细节与温度，节奏轻缓，只留木吉他伴奏
[Pre-Chorus] 加入柔和钢琴单音，情绪微微抬升
[Chorus] 旋律朗朗上口、真挚治愈，带出核心记忆句：「[写进你最想唱出的一句副歌]」
[Verse 2] 延续日常画面感，轻鼓进入
[Bridge] 情绪收轻再自然推高
[Outro] 回归安静吉他扫弦渐弱收尾`,
  },
  {
    id: 'tpl-piano-rock-song',
    title: '情绪感中文钢琴摇滚模板',
    category: 'music',
    note: '钢琴独奏引入、副歌真乐队爆发的高记忆点结构，适合做强旋律情绪曲。',
    tags: ['Gemini 音乐', '钢琴摇滚', '强旋律'],
    content: `[Style]
Emotional Chinese piano rock / melodic J-Rock inspired arrangement, delicate grand piano arpeggio intro, building into bright electric guitars, punchy live acoustic drums and driving bassline in the chorus, expressive clear female vocal with heartfelt intensity, 118 BPM.

[Theme]
讲述「[深夜独行时的倔强与不甘 / 心照不宣的双向奔赴]」，前奏克制细腻，副歌情绪张力十足。

[Structure]
[Intro] 干净清脆的三角钢琴独奏建立记忆点旋律
[Verse 1] 钢琴与克制人声推进，留白有呼吸感
[Pre-Chorus] 鼓点渐强，电吉他蓄力铺垫
[Chorus] 全乐队进入，强旋律记忆点爆发，突出核心句：「[副歌核心歌词]」
[Bridge] 音乐骤降只剩钢琴与人声，随后推回最后一遍高潮副歌
[Outro] 电吉他余韵搭配钢琴尾音干净收束`,
  },
  {
    id: 'tpl-micro-tool-spec',
    title: '轻量网页小工具需求拆解',
    category: 'code',
    note: '想到新工具点子时先让 Gemini 输出克制可落地的静态方案，避免一上来过度设计。',
    tags: ['前端开发', '效率工具', '需求拆解'],
    content: `我想做一个部署在 GitHub Pages 上的纯前端轻量小工具：
- 工具目标：[用一句话说清解决什么高频痛点]
- 必须实现的 3 个核心功能：[功能1]、[功能2]、[功能3]
- 约束条件：零后端服务器、纯原生 HTML/CSS/ES Modules JS、数据仅保存在浏览器 localStorage 且支持 JSON 导入导出、首屏打开即可上手。

请按以下结构给出精炼可执行的设计方案：
1. 极简信息架构与交互流程（砍掉一切花哨低频功能）；
2. 文件目录拆分（确保纯逻辑模块可脱离 DOM 做 Node 单元测试）；
3. 容易踩坑的边界情况清单（如空状态、移动端适配、本地存储容错）。`,
  },
];

export const IMAGE_BUILDER_GROUPS = [
  {
    id: 'style',
    label: '画风质感',
    multi: false,
    options: [
      { id: 'cinematic', zh: '电影级写实光影', en: 'cinematic photorealistic film still' },
      { id: 'watercolor', zh: '日系清透水彩插画', en: 'soft Japanese watercolor illustration, textured paper' },
      { id: '3d', zh: '精致 3D 渲染质感', en: 'refined 3D studio render, delicate tactile materials' },
      { id: 'film', zh: '35mm 胶片纪实摄影', en: '35mm analog film photography, subtle natural grain' },
      { id: 'minimal', zh: '极简现代平面设计', en: 'minimalist modern graphic composition, clean geometry' },
    ],
  },
  {
    id: 'lighting',
    label: '光线氛围',
    multi: false,
    options: [
      { id: 'morning', zh: '清晨柔和漫射光', en: 'soft morning diffused daylight' },
      { id: 'golden', zh: '黄金时刻琥珀暖阳', en: 'warm golden hour rim lighting' },
      { id: 'rainy', zh: '雨夜蓝调微光倒影', en: 'rainy blue-hour night with subtle reflections' },
      { id: 'moonlit', zh: '月下清冷靛蓝氛围', en: 'cool moonlit indigo atmosphere' },
      { id: 'studio', zh: '影棚级柔和布光', en: 'clean softbox studio lighting' },
    ],
  },
  {
    id: 'camera',
    label: '镜头与构图',
    multi: false,
    options: [
      { id: 'closeup', zh: '85mm 浅景深特写', en: '85mm f/1.4 close-up portrait, creamy bokeh' },
      { id: 'medium', zh: '自然平衡半身构图', en: 'balanced medium shot, rule-of-thirds framing' },
      { id: 'wide', zh: '35mm 广角氛围大场景', en: '35mm wide environmental shot with clear depth' },
      { id: 'flatlay', zh: '干净俯拍桌面视角', en: 'clean top-down flat lay perspective' },
      { id: 'centered', zh: '居中留白极简构图', en: 'centered minimalist framing with generous negative space' },
    ],
  },
  {
    id: 'details',
    label: '画面细节（可多选）',
    multi: true,
    options: [
      { id: 'texture', zh: '自然皮肤与织物纹理', en: 'intricate natural material and fabric texture' },
      { id: 'bokeh', zh: '柔和光学背景散景', en: 'soft natural optical bokeh' },
      { id: 'cleanbg', zh: '干净背景无杂物', en: 'clean uncluttered background' },
      { id: 'glow', zh: '克制层次感微光', en: 'subtle atmospheric glow and delicate shadows' },
    ],
  },
  {
    id: 'negatives',
    label: '避坑约束（可多选）',
    multi: true,
    options: [
      { id: 'anatomy', zh: '严禁肢体畸变或多余手指', en: 'no deformed anatomy or extra fingers' },
      { id: 'no-extra', zh: '不随意新增无关杂物', en: 'do not add unrelated objects or stray artifacts' },
      { id: 'no-text', zh: '无水印无杂乱文字', en: 'no watermark, no stray text, no logo' },
      { id: 'no-plastic', zh: '避免塑料感过度锐化', en: 'avoid plastic sheen or over-sharpened HDR' },
    ],
  },
];

export const MUSIC_BUILDER_GROUPS = [
  {
    id: 'genre',
    label: '曲风基底',
    multi: false,
    options: [
      { id: 'folk', zh: '治愈系城市民谣', en: 'Warm healing indie folk ballad' },
      { id: 'piano-rock', zh: '情绪感钢琴摇滚', en: 'Emotional piano rock / melodic J-Rock' },
      { id: 'jpop', zh: '日系清透流行', en: 'Melodic Japanese pop ballad' },
      { id: 'lofi', zh: '深夜温暖 Lo-Fi', en: 'Warm late-night lo-fi chill' },
      { id: 'acoustic', zh: '原声抒情叙事', en: 'Intimate acoustic storytelling ballad' },
    ],
  },
  {
    id: 'instruments',
    label: '核心乐器（可多选）',
    multi: true,
    options: [
      { id: 'guitar', zh: '原声指弹木吉他', en: 'fingerstyle acoustic guitar' },
      { id: 'piano', zh: '清脆三角/立式钢琴', en: 'expressive grand piano' },
      { id: 'band', zh: '真实乐队鼓组与贝斯', en: 'live acoustic drums and warm bassline' },
      { id: 'strings', zh: '温暖细腻弦乐铺底', en: 'subtle warm string section' },
      { id: 'electric', zh: '清亮情绪电吉他', en: 'bright emotional electric guitar' },
    ],
  },
  {
    id: 'vocal',
    label: '人声与情绪',
    multi: false,
    options: [
      { id: 'soft-female', zh: '清澈温柔女声', en: 'clear intimate female vocal, gentle breathiness' },
      { id: 'power-female', zh: '副歌有穿透力女声', en: 'expressive female vocal with soaring emotional chorus' },
      { id: 'warm-male', zh: '克制温暖叙事男声', en: 'warm restrained storytelling male vocal' },
      { id: 'instrumental', zh: '纯乐器无人声', en: 'instrumental only, no vocals' },
    ],
  },
  {
    id: 'pacing',
    label: '节奏与层次',
    multi: false,
    options: [
      { id: 'slow', zh: '舒缓娓娓道来 (78-86 BPM)', en: 'slow 82 BPM, gentle intimate pacing' },
      { id: 'mid', zh: '中速轻快律动 (96-108 BPM)', en: 'mid-tempo 100 BPM, crisp uplifting groove' },
      { id: 'build', zh: '安静钢琴引入到副歌爆发 (118 BPM)', en: 'quiet piano intro building into an explosive chorus, 118 BPM' },
    ],
  },
];
