// Bylrb 元素周期体系：全站唯一数据源
// 周期表 (table.html) 会自动从以下 5 大主板块汇总生成元素，无需重复维护两份数据。
window.PERIODIC_DATA = {
  brand: "Bylrb",
  themes: [
    {
      id: "carbon",
      z: 6,
      n: 6,
      mass: "12.011",
      symbol: "C",
      name: "碳",
      en: "Carbon",
      poem: "万物之骨，亦成金刚。",
      essay: "它是铅笔芯里安静的石墨，也是深地高压下最坚硬的金刚石。\n6 颗电子分成两层，稳稳搭起所有有机世界的骨架。\n越是朴素的元素，越能变化出无穷形态。",
      config: "1s² 2s² 2p²",
      shells: [2, 4],
      spectrum: [
        { nm: 247.86, i: 0.72 },
        { nm: 426.70, i: 0.92 },
        { nm: 657.81, i: 0.78 },
        { nm: 658.29, i: 0.56 },
        { nm: 723.13, i: 0.74 },
        { nm: 833.52, i: 0.48 }
      ],
      bindings: { about: [0, 0], notes: [1, 0], moments: [1, 1], works: [1, 2], collection: [1, 3] },
      bg: "#08080a",
      bgCore: "#151418",
      accent: "#c8a96e",
      accentRgb: "200, 169, 110"
    },
    {
      id: "copper",
      z: 29,
      n: 34,
      mass: "63",
      symbol: "Cu",
      name: "铜",
      en: "Copper",
      poem: "导引微光，留住回响。",
      essay: "它是人类最早握在手里的金属之一，带着温热的赤色光芒。\n29 颗电子中，最外层那 1 颗 4s¹ 自由电子最爱远行，把信号与电流送去远方。\n我们把最活跃的作品，安放在它的轨道上。",
      config: "[Ar] 3d¹⁰ 4s¹",
      shells: [2, 8, 18, 1],
      spectrum: [
        { nm: 324.75, i: 1.0 },
        { nm: 327.40, i: 0.78 },
        { nm: 510.55, i: 0.88 },
        { nm: 515.32, i: 0.45 },
        { nm: 521.82, i: 0.58 },
        { nm: 570.00, i: 0.42 },
        { nm: 578.21, i: 0.64 }
      ],
      bindings: { about: [0, 0], notes: [1, 2], moments: [2, 4], collection: [2, 13], works: [3, 0] },
      bg: "#0a0807",
      bgCore: "#1c130f",
      accent: "#d97d54",
      accentRgb: "217, 125, 84"
    },
    {
      id: "argon",
      z: 18,
      n: 22,
      mass: "39.948",
      symbol: "Ar",
      name: "氩",
      en: "Argon",
      poem: "静默相守，不染尘埃。",
      essay: "在空气里安静地占着百分之一，不轻易与谁反应，也不喧哗。\n18 颗电子恰好填满三层稳定壳层，像一盏冷冽克制的蓝灯。\n真正耐看的秩序，往往不需要过多声音。",
      config: "[Ne] 3s² 3p⁶",
      shells: [2, 8, 8],
      spectrum: [
        { nm: 696.54, i: 0.54 },
        { nm: 706.72, i: 0.62 },
        { nm: 727.29, i: 0.48 },
        { nm: 738.39, i: 0.52 },
        { nm: 750.39, i: 0.74 },
        { nm: 763.51, i: 0.88 },
        { nm: 772.38, i: 0.56 },
        { nm: 794.82, i: 0.68 },
        { nm: 811.53, i: 1.0 },
        { nm: 826.45, i: 0.82 }
      ],
      bindings: { about: [0, 0], notes: [1, 0], moments: [1, 4], works: [2, 2], collection: [2, 6] },
      bg: "#06090f",
      bgCore: "#0e1726",
      accent: "#6ea8d9",
      accentRgb: "110, 168, 217"
    },
    {
      id: "silver",
      z: 47,
      n: 60,
      mass: "107",
      symbol: "Ag",
      name: "银",
      en: "Silver",
      poem: "如镜映星，冷冽澄明。",
      essay: "它是最能反射光的金属，也是暗房里记录瞬间的底片灵魂。\n47 颗电子正好排成 K 到 O 五层壳层，不多不少，每层恰好点亮一个板块。\n安静地转动，各自安其位。",
      config: "[Kr] 4d¹⁰ 5s¹",
      shells: [2, 8, 18, 18, 1],
      spectrum: [
        { nm: 328.07, i: 1.0 },
        { nm: 338.29, i: 0.76 },
        { nm: 405.55, i: 0.36 },
        { nm: 520.91, i: 0.72 },
        { nm: 546.55, i: 0.74 }
      ],
      bindings: { about: [0, 0], notes: [1, 2], moments: [2, 6], collection: [3, 12], works: [4, 0] },
      bg: "#08090a",
      bgCore: "#17181b",
      accent: "#d8d6d0",
      accentRgb: "216, 214, 208"
    },
    {
      id: "nickel",
      z: 28,
      n: 30,
      mass: "58",
      symbol: "Ni",
      name: "镍",
      en: "Nickel",
      poem: "玉色沉静，久历不锈。",
      essay: "它是溶于水时泛出翡翠青绿的过渡金属，也是耐腐蚀合金里的骨力。\n28 颗电子分成四层排布，稳固又带着一点清冽生机。\n把那些想长久留存的思绪，放在这抹青色里。",
      config: "[Ar] 3d⁸ 4s²",
      shells: [2, 8, 16, 2],
      spectrum: [
        { nm: 341.48, i: 0.86 },
        { nm: 352.45, i: 1.0 },
        { nm: 361.94, i: 0.72 },
        { nm: 508.11, i: 0.45 },
        { nm: 547.69, i: 0.52 }
      ],
      bindings: { about: [0, 0], notes: [1, 2], moments: [2, 5], collection: [2, 12], works: [3, 0] },
      bg: "#060b0a",
      bgCore: "#0e1a17",
      accent: "#4bc4a0",
      accentRgb: "75, 196, 160"
    },
    {
      id: "iodine",
      z: 53,
      n: 74,
      mass: "127",
      symbol: "I",
      name: "碘",
      en: "Iodine",
      poem: "遇热化烟，自成紫雾。",
      essay: "自然界里极少见的卤素晶体，常温受热便跳过液态，直接升华成一缕紫罗兰色的烟。\n53 颗电子排满五层壳层，天然只有 127 一种稳定同位素。\n不经融化，直接跃迁。",
      config: "[Kr] 4d¹⁰ 5s² 5p⁵",
      shells: [2, 8, 18, 18, 7],
      spectrum: [
        { nm: 467.55, i: 0.55 },
        { nm: 516.12, i: 0.78 },
        { nm: 546.46, i: 0.72 },
        { nm: 595.03, i: 0.64 },
        { nm: 621.31, i: 0.52 }
      ],
      bindings: { about: [0, 0], notes: [1, 3], moments: [2, 7], collection: [3, 11], works: [4, 2] },
      bg: "#08070d",
      bgCore: "#161124",
      accent: "#a78bfa",
      accentRgb: "167, 139, 250"
    },
    {
      id: "strontium",
      z: 38,
      n: 50,
      mass: "88",
      symbol: "Sr",
      name: "锶",
      en: "Strontium",
      poem: "一缕绯焰，校准光阴。",
      essay: "它在焰色反应里绽出清透的绯红，也是现代光晶格原子钟里最精准的节拍器之一。\n38 颗电子展开五层壳层，热烈却极为守时。\n让每一次跳转，都有自己的节律。",
      config: "[Kr] 5s²",
      shells: [2, 8, 18, 8, 2],
      spectrum: [
        { nm: 407.77, i: 0.88 },
        { nm: 421.55, i: 0.82 },
        { nm: 460.73, i: 1.0 },
        { nm: 640.85, i: 0.58 },
        { nm: 679.10, i: 0.44 }
      ],
      bindings: { about: [0, 0], notes: [1, 1], moments: [2, 8], collection: [3, 4], works: [4, 0] },
      bg: "#0b0708",
      bgCore: "#1c1113",
      accent: "#e8797a",
      accentRgb: "232, 121, 122"
    }
  ],

  // 严格对齐 sora-to-ki：首页永远只有刚好 5 颗主板块电子
  orbitals: [
    {
      id: "notes",
      symbol: "Nt",
      labelEn: "NOTES",
      labelZh: "手记",
      desc: "特征光谱般的实验记录、方法思考与随笔",
      url: "./notes.html",
      tilt: -0.22,
      rxRatio: 0.34,
      ryRatio: 0.14
    },
    {
      id: "moments",
      symbol: "Mm",
      labelEn: "MOMENTS",
      labelZh: "瞬态",
      desc: "转瞬即逝的想法碎片与日常记录",
      url: "./moments.html",
      tilt: 0.34,
      rxRatio: 0.38,
      ryRatio: 0.165
    },
    {
      id: "works",
      symbol: "Wk",
      labelEn: "WORKS",
      labelZh: "作品",
      desc: "由不同技术元素键合而成的成品与分子式",
      url: "./works.html",
      tilt: -0.46,
      rxRatio: 0.41,
      ryRatio: 0.185
    },
    {
      id: "collection",
      symbol: "Cl",
      labelEn: "COLLECTION",
      labelZh: "收藏",
      desc: "值得长期留存的网站、影像与灵感标本",
      url: "./collection.html",
      tilt: 0.14,
      rxRatio: 0.44,
      ryRatio: 0.21
    },
    {
      id: "about",
      symbol: "By",
      labelEn: "ABOUT",
      labelZh: "档案",
      desc: "Bylrb 标准元素档案卡、当前能级与命名法则",
      url: "./about.html",
      tilt: 0.56,
      rxRatio: 0.31,
      ryRatio: 0.125
    }
  ],

  // 周期表筛选族（严格对应 5 大主板块，零多余假族）
  families: [
    { id: "all", label: "全部", code: "All" },
    { id: "notes", label: "手记", code: "Nt" },
    { id: "moments", label: "瞬态", code: "Mm" },
    { id: "works", label: "作品", code: "Wk" },
    { id: "collection", label: "收藏", code: "Cl" },
    { id: "about", label: "档案", code: "By" }
  ],

  // 1. 手记族 (Nt)
  notes: [
    {
      id: "periodic-origin",
      code: "Nt-01",
      date: "2026-12-24",
      title: "为什么把「星系」换成「元素周期表」",
      summary: "借鉴世界观的严密感，但换成真正属于 Bylrb 的秩序与隐喻。",
      category: "体系设计",
      readMinutes: 3,
      contentHtml: `
        <p>看完 <code>sora-to-ki</code> 后最打动我的不是某个按钮有多炫，而是它用一整套天文学隐喻把所有页面严密地串了起来。</p>
        <h2>微观是原子，宏观是周期表</h2>
        <p>既然“星系”是别人的标志，我们干脆借用同样严密的化学体系：首页是 <strong>原子核 + 5 条立体交叉电子壳层</strong>，顶层总览则是 <strong>元素周期表</strong>——全站每一条真实内容自动汇聚成表。</p>
        <h2>只保留 5 个主缩写</h2>
        <p><code>Nt</code>（手记）、<code>Mm</code>（瞬态）、<code>Wk</code>（作品）、<code>Cl</code>（收藏）、<code>By</code>（档案）。越克制，越耐看。</p>
      `
    },
    {
      id: "calm-motion",
      code: "Nt-02",
      date: "2026-12-20",
      title: "克制的动效，比堆满特效更耐看",
      summary: "让运动只服务于“状态跃迁”和“空间坍缩”，而不是不停抢注意力。",
      category: "视觉思考",
      readMinutes: 2,
      contentHtml: `
        <p>电子轨道缓慢呼吸、点击时最短路径平滑跃迁到正前方、进入二级页时原子核向点击位置轻轻坍缩收拢——这些克制的动效足够传达秩序和生命力。</p>
      `
    },
    {
      id: "reference-first",
      code: "Nt-03",
      date: "2026-12-12",
      title: "先看懂好体系，再动手做第一版",
      summary: "拆解别人做对了什么，比空喊“再高级一点”管用十倍。",
      category: "方法论",
      readMinutes: 2,
      contentHtml: `
        <p>先找到真正打动自己的作品，看清它的层级、留白节奏和导航秩序，再把这套“骨架”用自己的世界观重新生长出来。</p>
      `
    }
  ],

  // 2. 瞬态族 (Mm) —— 对应 sora-to-ki 的 Moments
  moments: [
    {
      code: "Mm-01",
      date: "2026-12-24 13:45",
      text: "把多余的假元素全砍掉之后，整套周期表瞬间清爽多了。首页还是 5 颗轨道最稳。",
      mood: "整理"
    },
    {
      code: "Mm-02",
      date: "2026-12-24 13:30",
      text: "突然想到用「元素周期表 + 原子轨道」来对标星系，越想越自洽。",
      mood: "灵感"
    },
    {
      code: "Mm-03",
      date: "2026-12-24 11:20",
      text: "本机 Docker Desktop 一启动就把原版 sora-to-ki 完整跑起来了，源码里读到的细节比光看网页透彻得多。",
      mood: "折腾"
    },
    {
      code: "Mm-04",
      date: "2026-12-20 21:10",
      text: "好网站不一定要塞满东西，留白本身就是内容的一部分。",
      mood: "随想"
    }
  ],

  // 3. 作品族 (Wk)
  works: [
    {
      code: "Wk-01",
      year: "2026",
      formula: "HTML·CSS·Canvas₂·JS",
      title: "Bylrb 元素周期站",
      status: "进行中",
      desc: "基于原创「原子核 + 元素周期表」世界观打造的个人门户，含 4 套元素主题与坍缩转场。",
      url: "./index.html"
    },
    {
      code: "Wk-02",
      year: "2026",
      formula: "AutoGrid·Inspector",
      title: "自动生成的周期表索引",
      status: "已上线",
      desc: "不再手写第二份重复清单，直接从手记、瞬态、作品、收藏与档案实时汇总成表。",
      url: "./table.html"
    },
    {
      code: "Wk-03",
      year: "2026",
      formula: "TBD",
      title: "下一个待合成的作品",
      status: "筹备中",
      desc: "先留好编号与位置，等想好做什么再填进来。",
      url: ""
    }
  ],

  // 4. 收藏族 (Cl)
  collections: [
    {
      code: "Cl-01",
      category: "灵感源",
      title: "Koimsurai · 宙と木",
      note: "极具系统感的星系个人站，启发了我们对完整世界观、层级秩序与转场动效的追求。",
      meta: "koimsurai.com",
      url: "https://koimsurai.com/zh-cn"
    },
    {
      code: "Cl-02",
      category: "结构参考",
      title: "Anthony Fu · Projects",
      note: "清晰的项目分组与重点展示，非常适合作为索引范本。",
      meta: "antfu.me/projects",
      url: "https://antfu.me/projects"
    },
    {
      code: "Cl-03",
      category: "写作参考",
      title: "Steph Ango",
      note: "素净耐看的极简个人站，长期写作最没有视觉负担。",
      meta: "stephango.com",
      url: "https://stephango.com"
    },
    {
      code: "Cl-04",
      category: "工具",
      title: "GitHub Pages",
      note: "零服务器成本托管纯静态网页，随时发布上线。",
      meta: "pages.github.com",
      url: "https://pages.github.com"
    }
  ],

  // 5. 档案族 (By)
  profile: {
    code: "By-01",
    name: "Bylrb",
    state: "基态 · 持续生长",
    summary: "本站的主元素与个人坐标，记录现在正在折腾的事情与命名规范。"
  }
};
