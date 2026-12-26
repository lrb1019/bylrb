/* 全站元素主题引擎 + 无边框两栏诗意展开暗幕 + 极简菜单 */
(() => {
  const data = window.PERIODIC_DATA || {};
  const themes = data.themes || [];
  const KEY = "bylrb_periodic_theme";
  const LANG_KEY = "bylrb_lang";
  const MODE_KEY = "bylrb_mode";
  const FONT_KEY = "bylrb_font";

  // 对齐 sora-to-ki 原版的 4 套中文字体
  const FONTS = [
    {
      id: "noto-serif",
      label: "思源宋体",
      css: '"Noto Serif SC", "Cormorant Garamond", "Songti SC", "STSong", Georgia, serif',
      href: "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;600&display=swap"
    },
    {
      id: "source-han",
      label: "思源黑体",
      css: '"Noto Sans SC", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      href: "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600&display=swap"
    },
    {
      id: "lxgw",
      label: "霞鹜文楷",
      css: '"LXGW WenKai Screen", "LXGW WenKai", "Kaiti SC", "STKaiti", serif',
      href: "https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.css"
    },
    {
      id: "misans",
      label: "MiSans",
      css: '"MiSans", "Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
      href: "https://cdn.jsdelivr.net/npm/misans@4.0.0/lib/Normal/MiSans-Regular.min.css"
    }
  ];

  // 浅色模式（冷白画廊纸）高对比强调色，清晰锐利不发黄发雾
  const LIGHT_ACCENTS = {
    carbon: { accent: "#8f6416", accentRgb: "143, 100, 22" },
    copper: { accent: "#b8451e", accentRgb: "184, 69, 30" },
    argon: { accent: "#1f5fa8", accentRgb: "31, 95, 168" },
    silver: { accent: "#465568", accentRgb: "70, 85, 104" },
    nickel: { accent: "#14785e", accentRgb: "20, 120, 94" },
    iodine: { accent: "#5b3ec2", accentRgb: "91, 62, 194" },
    strontium: { accent: "#b8323f", accentRgb: "184, 50, 63" }
  };

  function ensureFontLoaded(fontObj) {
    if (!fontObj || !fontObj.href) return;
    const id = `bylrb-font-${fontObj.id}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = fontObj.href;
    document.head.appendChild(link);
  }

  function loadFont() {
    try {
      const saved = localStorage.getItem(FONT_KEY);
      if (saved && FONTS.some((f) => f.id === saved)) return saved;
    } catch (_) {}
    return "noto-serif";
  }

  function applyFont(fontId) {
    const f = FONTS.find((x) => x.id === fontId) || FONTS[0];
    ensureFontLoaded(f);
    document.documentElement.dataset.font = f.id;
    document.documentElement.style.setProperty("--user-font", f.css);
    document.documentElement.style.setProperty("--sans", f.css);
    document.documentElement.style.setProperty("--serif", f.id === "noto-serif" ? f.css : `${f.css}`);
    try { localStorage.setItem(FONT_KEY, f.id); } catch (_) {}
    document.querySelectorAll("[data-font-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.fontBtn === f.id);
    });
    window.dispatchEvent(new CustomEvent("periodic:font", { detail: f.id }));
    return f.id;
  }

  function loadMode() {
    try { localStorage.removeItem(MODE_KEY); } catch (_) {}
    return "dark";
  }

  function getInkRgb() {
    return "244, 245, 247";
  }

  function applyMode(_mode, notify = true) {
    document.documentElement.dataset.mode = "dark";
    try { localStorage.removeItem(MODE_KEY); } catch (_) {}
    let savedTheme = null;
    try { savedTheme = localStorage.getItem(KEY); } catch (_) {}
    const curId = document.documentElement.dataset.element || savedTheme || (themes[0] && themes[0].id);
    if (curId && themes.some((x) => x.id === curId)) applyTheme(curId, false);
    if (notify) {
      window.dispatchEvent(new CustomEvent("periodic:mode", { detail: "dark" }));
      window.dispatchEvent(new CustomEvent("periodic:theme", { detail: getTheme(curId) }));
    }
    return "dark";
  }

  const I18N = {
    "zh-CN": {
      short: "简",
      notes: "手记",
      moments: "瞬态",
      works: "作品",
      collection: "收藏",
      about: "关于",
      modeLight: "◐ 亮",
      modeDark: "☾ 暗",
      taglines: {
        notes: "特征光谱般的记录，留给每瞬的好奇。",
        moments: "一闪而过的念头碎片，随时间流逝。",
        works: "不同元素键合后的成品与分子式。",
        collection: "引力所及，皆是值得留存的标本。",
        about: "基态坐标，当前能级与未完的故事。"
      },
      allCount: {
        notes: (n) => `全部 ${n} 篇 →`,
        moments: (n) => `全部 ${n} 条 →`,
        works: (n) => `全部 ${n} 件 →`,
        collection: (n) => `全部 ${n} 件 →`,
        about: () => "查看档案 →"
      }
    },
    "zh-TW": {
      short: "繁",
      notes: "手記",
      moments: "瞬態",
      works: "作品",
      collection: "收藏",
      about: "關於",
      modeLight: "◐ 亮",
      modeDark: "☾ 暗",
      taglines: {
        notes: "特徵光譜般的記錄，留給每瞬的好奇。",
        moments: "一閃而過的念頭碎片，隨時間流逝。",
        works: "不同元素鍵合後的成品與分子式。",
        collection: "引力所及，皆是值得留存的標本。",
        about: "基態座標，當前能階與未完的故事。"
      },
      allCount: {
        notes: (n) => `全部 ${n} 篇 →`,
        moments: (n) => `全部 ${n} 條 →`,
        works: (n) => `全部 ${n} 件 →`,
        collection: (n) => `全部 ${n} 件 →`,
        about: () => "查看檔案 →"
      }
    },
    en: {
      short: "EN",
      notes: "Notes",
      moments: "Moments",
      works: "Works",
      collection: "Collection",
      about: "About",
      modeLight: "◐ Light",
      modeDark: "☾ Dark",
      taglines: {
        notes: "Spectral notes left for every passing curiosity.",
        moments: "Brief flashes drifting along time.",
        works: "Compounds bonded from different elements.",
        collection: "Specimens held within binding range.",
        about: "Ground state coordinates and unwritten stories."
      },
      allCount: {
        notes: (n) => `All ${n} notes →`,
        moments: (n) => `All ${n} moments →`,
        works: (n) => `All ${n} works →`,
        collection: (n) => `All ${n} items →`,
        about: () => "View profile →"
      }
    }
  };
  const LANG_ORDER = ["zh-CN", "zh-TW", "en"];

  const THEME_I18N = {
    carbon: {
      "zh-CN": { name: "碳", poem: "万物之骨，亦成金刚。", essay: "它是铅笔芯里安静的石墨，也是深地高压下最坚硬的金刚石。\n6 颗电子分成两层，稳稳搭起所有有机世界的骨架。\n越是朴素的元素，越能变化出无穷形态。" },
      "zh-TW": { name: "碳", poem: "萬物之骨，亦成金剛。", essay: "它是鉛筆芯裡安靜的石墨，也是深地高壓下最堅硬的金剛石。\n6 顆電子分成兩層，穩穩搭起所有有機世界的骨架。\n越是樸素的元素，越能變化出無窮形態。" },
      en: { name: "Carbon", poem: "Spine of life, tempered into diamond.", essay: "Quiet graphite inside a pencil, or the hardest diamond born deep underground.\nSix electrons in two shells quietly scaffold every living thing.\nThe simplest elements hold the widest forms." }
    },
    copper: {
      "zh-CN": { name: "铜", poem: "导引微光，留住回响。", essay: "它是人类最早握在手里的金属之一，带着温热的赤色光芒。\n29 颗电子中，最外层那 1 颗 4s¹ 自由电子最爱远行，把信号与电流送去远方。\n我们把最活跃的作品，安放在它的轨道上。" },
      "zh-TW": { name: "銅", poem: "導引微光，留住迴響。", essay: "它是人類最早握在手裡的金屬之一，帶著溫熱的赤色光芒。\n29 顆電子中，最外層那 1 顆 4s¹ 自由電子最愛遠行，把訊號與電流送去遠方。\n我們把最活躍的作品，安放在它的軌道上。" },
      en: { name: "Copper", poem: "Carrying light, keeping the echo.", essay: "Among the first metals held by human hands, glowing with a warm red sheen.\nOf its 29 electrons, the lone outer 4s¹ traveler loves to carry signals afar.\nWe place our liveliest works on its orbit." }
    },
    argon: {
      "zh-CN": { name: "氩", poem: "静默相守，不染尘埃。", essay: "在空气里安静地占着百分之一，不轻易与谁反应，也不喧哗。\n18 颗电子恰好填满三层稳定壳层，像一盏冷冽克制的蓝灯。\n真正耐看的秩序，往往不需要过多声音。" },
      "zh-TW": { name: "氬", poem: "靜默相守，不染塵埃。", essay: "在空氣裡安靜地佔著百分之一，不輕易與誰反應，也不喧嘩。\n18 顆電子恰好填滿三層穩定殼層，像一盞冷冽克制的藍燈。\n真正耐看的秩序，往往不需要過多聲音。" },
      en: { name: "Argon", poem: "Silent company, untouched by dust.", essay: "Resting quietly as one percent of the air, unreactive and unhurried.\nEighteen electrons fill three calm shells like a cool blue lamp.\nLasting order rarely needs to raise its voice." }
    },
    silver: {
      "zh-CN": { name: "银", poem: "如镜映星，冷冽澄明。", essay: "它是最能反射光的金属，也是暗房里留住瞬间的底片灵魂。\n四十七颗电子层层舒展，像一面安静而澄澈的冷镜。\n凡经过的光，都在这里留下一瞬倒影。" },
      "zh-TW": { name: "銀", poem: "如鏡映星，冷冽澄明。", essay: "它是最能反射光的金屬，也是暗房裡留住瞬間的底片靈魂。\n四十七顆電子層層舒展，像一面安靜而澄澈的冷鏡。\n凡經過的光，都在這裡留下一瞬倒影。" },
      en: { name: "Silver", poem: "Mirror to starlight, cool and clear.", essay: "The brightest reflector among metals, and the quiet soul of darkroom film.\nForty-seven electrons unfold like a calm, lucid mirror.\nEvery passing ray leaves a fleeting reflection here." }
    },
    nickel: {
      "zh-CN": { name: "镍", poem: "玉色沉静，久历不锈。", essay: "它是溶于水时泛出翡翠青绿的过渡金属，也是耐腐蚀合金里的骨力。\n28 颗电子分成四层排布，稳固又带着一点清冽生机。\n把那些想长久留存的思绪，放在这抹青色里。" },
      "zh-TW": { name: "鎳", poem: "玉色沉靜，久歷不鏽。", essay: "它是溶於水時泛出翡翠青綠的過渡金屬，也是耐腐蝕合金裡的骨力。\n28 顆電子分成四層排布，穩固又帶著一點清冽生機。\n把那些想長久留存的思緒，放在這抹青色裡。" },
      en: { name: "Nickel", poem: "Jade-calm, enduring without rust.", essay: "A transition metal that tints water emerald-teal and lends quiet strength to alloys.\nTwenty-eight electrons span four steady shells with a cool trace of life.\nThoughts meant to last belong in this hue." }
    },
    iodine: {
      "zh-CN": { name: "碘", poem: "遇热化烟，自成紫雾。", essay: "自然界里极少见的卤素晶体，常温受热便跳过液态，直接升华成一缕紫罗兰色的烟。\n53 颗电子排满五层壳层，天然只有 127 一种稳定同位素。\n不经融化，直接跃迁。" },
      "zh-TW": { name: "碘", poem: "遇熱化煙，自成紫霧。", essay: "自然界裡極少見的鹵素晶體，常溫受熱便跳過液態，直接昇華成一縷紫羅蘭色的煙。\n53 顆電子排滿五層殼層，天然只有 127 一種穩定同位素。\n不經融化，直接躍遷。" },
      en: { name: "Iodine", poem: "Turning to violet smoke at a touch of warmth.", essay: "A rare crystalline halogen that skips liquid altogether, sublimating into violet mist.\nFifty-three electrons fill five shells, with only one stable isotope: 127.\nNo melting—just a direct leap." }
    },
    strontium: {
      "zh-CN": { name: "锶", poem: "一缕绯焰，校准光阴。", essay: "它在焰色反应里绽出清透的绯红，也是现代光晶格原子钟里最精准的节拍器之一。\n38 颗电子展开五层壳层，热烈却极为守时。\n让每一次跳转，都有自己的节律。" },
      "zh-TW": { name: "鍶", poem: "一縷緋焰，校準光陰。", essay: "它在焰色反應裡綻出清透的緋紅，也是現代光晶格原子鐘裡最精準的節拍器之一。\n38 顆電子展開五層殼層，熱烈卻極為守時。\n讓每一次跳轉，都有自己的節律。" },
      en: { name: "Strontium", poem: "A crimson flame keeping exact time.", essay: "Glowing crisp crimson in a flame test, and keeping rhythm inside modern optical lattice clocks.\nThirty-eight electrons across five shells—vivid, yet remarkably punctual.\nEvery transition keeps its own beat." }
    }
  };

  function getThemeText(t, lang) {
    const code = lang || loadLang();
    const pack = THEME_I18N[t.id] && THEME_I18N[t.id][code];
    return pack || { name: t.name, poem: t.poem, essay: t.essay };
  }

  function loadLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_) {}
    return "zh-CN";
  }

  function applyLang(lang) {
    const code = I18N[lang] ? lang : "zh-CN";
    const dict = I18N[code];
    document.documentElement.lang = code;
    try { localStorage.setItem(LANG_KEY, code); } catch (_) {}
    document.querySelectorAll("[data-i18n-sec]").forEach((el) => {
      const key = el.dataset.i18nSec;
      const textNode = el.querySelector(".orb-label-text");
      if (textNode && dict[key]) textNode.textContent = dict[key];
      else if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.langBtn === code);
    });
    // 同步翻译左上角当前元素名 + 主题悬浮面板（名称/短诗/散文）
    const curId = document.documentElement.dataset.element || (themes[0] && themes[0].id);
    const curTheme = getTheme(curId);
    const nameEl = document.getElementById("elBadgeName");
    if (nameEl && curTheme) nameEl.textContent = getThemeText(curTheme, code).name;
    document.querySelectorAll(".curtain-row[data-el-theme]").forEach((btn) => {
      const th = getTheme(btn.dataset.elTheme);
      const txt = getThemeText(th, code);
      const cn = btn.querySelector(".c-name");
      const cp = btn.querySelector(".c-poem");
      if (cn) cn.textContent = txt.name;
      if (cp) cp.textContent = txt.poem;
    });
    const curtain = document.getElementById("elementCurtain");
    if (curtain && curtain._showEssay && curTheme) curtain._showEssay(curTheme.id, code);
    const curMode = document.documentElement.dataset.mode === "light" ? "light" : "dark";
    document.querySelectorAll("[data-mode-btn]").forEach((btn) => {
      btn.textContent = curMode === "light" ? dict.modeDark : dict.modeLight;
    });
    const navDock = document.getElementById("orbNavDock");
    if (navDock && navDock._refreshLang) navDock._refreshLang();
    window.dispatchEvent(new CustomEvent("periodic:lang", { detail: code }));
    return code;
  }

  function getTheme(id) {
    return themes.find((t) => t.id === id) || themes[0];
  }

  // 彩蛋：根据当前元素主题实时更新浏览器标签页图标（C-4 特征发射光谱圆盘 + 跃迁电子）
  function updateFavicon(accent) {
    const color = accent || "#c8a96e";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><defs><linearGradient id="c4m" x1="8" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#dfe4ee"/><stop offset="100%" stop-color="#768195"/></linearGradient><mask id="c4cut"><rect width="64" height="64" fill="white"/><g transform="rotate(-22 29 35)"><rect x="13" y="0" width="3.8" height="64" fill="black"/><rect x="23" y="0" width="5.8" height="64" fill="black"/><rect x="35.5" y="0" width="3.6" height="64" fill="black"/></g><circle cx="49" cy="15" r="13" fill="black"/></mask></defs><circle cx="29" cy="35" r="25.5" fill="url(#c4m)" mask="url(#c4cut)"/><circle cx="49" cy="15" r="8.8" fill="${color}"/></svg>`;
    const href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    let link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      document.head.appendChild(link);
    }
    link.href = href;
  }

  function applyTheme(id, notify = true) {
    const t = getTheme(id);
    if (!t) return null;
    const isLight = document.documentElement.dataset.mode === "light";
    const root = document.documentElement;
    const lightAcc = isLight && LIGHT_ACCENTS[t.id];
    const resolvedAccent = lightAcc ? lightAcc.accent : t.accent;
    root.style.setProperty("--bg", isLight ? "#e5e7ec" : "#07080a");
    root.style.setProperty("--bg-core", isLight ? "#dfe2e8" : "#101218");
    root.style.setProperty("--accent", resolvedAccent);
    root.style.setProperty("--accent-rgb", lightAcc ? lightAcc.accentRgb : t.accentRgb);
    root.dataset.element = t.id;
    updateFavicon(resolvedAccent);
    try {
      localStorage.setItem(KEY, t.id);
    } catch (_) {}

    const zEl = document.getElementById("elBadgeZ");
    const symEl = document.getElementById("elBadgeSym");
    const nameEl = document.getElementById("elBadgeName");
    if (zEl) zEl.textContent = String(t.z);
    if (symEl) symEl.textContent = t.symbol;
    if (nameEl) nameEl.textContent = getThemeText(t).name;

    document.querySelectorAll("[data-el-theme]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.elTheme === t.id);
    });

    if (notify) {
      window.dispatchEvent(new CustomEvent("periodic:theme", { detail: t }));
    }
    return t;
  }

  function loadTheme() {
    let saved = themes[0] && themes[0].id;
    try {
      saved = localStorage.getItem(KEY) || saved;
    } catch (_) {}
    return applyTheme(saved, false);
  }

  function renderThemeChips(el) {
    if (!el) return;
    el.innerHTML = themes
      .map(
        (t) => `<button type="button" class="theme-chip" data-el-theme="${t.id}">
          <span class="chip-z">${t.z}</span>
          <span class="chip-sym" style="color:${t.accent}">${t.symbol}</span>
          <span>${t.name}</span>
        </button>`
      )
      .join("");
    el.querySelectorAll("[data-el-theme]").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.elTheme));
    });
  }

  // 对标 Koimsurai 的无边框两栏诗意展开暗幕（悬浮元素铭牌展开，移开/点空白收起）
  function renderElementCurtain() {
    let curtain = document.getElementById("elementCurtain");
    if (curtain) return curtain;

    curtain = document.createElement("div");
    curtain.id = "elementCurtain";
    curtain.className = "el-curtain";
    curtain.hidden = true;

    curtain.innerHTML = `
      <nav class="curtain-top-nav" aria-label="快捷导航">
        <a href="./notes.html">手记</a>
        <a href="./moments.html">瞬态</a>
        <a href="./works.html">作品</a>
        <a href="./collection.html">收藏</a>
        <a href="./about.html">关于</a>
      </nav>
      <div class="curtain-body">
        <div class="curtain-list">
          ${themes
            .map(
              (t) => `<button type="button" class="curtain-row" data-el-theme="${t.id}" style="--row-accent:${t.accent};--row-rgb:${t.accentRgb}">
                <span class="c-dot" style="background:${t.accent}"></span>
                <span class="c-sym" style="color:${t.accent}">${t.symbol}</span>
                <span class="c-name">${t.name}</span>
                <span class="c-poem">${t.poem || ""}</span>
              </button>`
            )
            .join("")}
        </div>
        <div class="curtain-essay" id="curtainEssay"></div>
      </div>
    `;

    const essayEl = curtain.querySelector("#curtainEssay");
    function showEssay(id, lang) {
      const t = getTheme(id);
      if (!t || !essayEl) return;
      const txt = getThemeText(t, lang);
      const lines = (txt.essay || "").split("\n").map((l) => `<p>${l}</p>`).join("");
      essayEl.innerHTML = `
        ${lines}
        <div class="c-meta">${t.z}p⁺ ${t.n ?? t.z}n⁰ · ${t.config || ""} · [${(t.shells || []).join(", ")}]</div>
      `;
    }

    curtain.querySelectorAll(".curtain-row").forEach((btn) => {
      btn.addEventListener("mouseenter", () => showEssay(btn.dataset.elTheme));
      btn.addEventListener("focus", () => showEssay(btn.dataset.elTheme));
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.elTheme);
        showEssay(btn.dataset.elTheme);
        curtain.hidden = true;
      });
    });

    curtain.addEventListener("click", (e) => {
      if (e.target === curtain) curtain.hidden = true;
    });

    curtain._showEssay = showEssay;
    document.body.appendChild(curtain);
    return curtain;
  }

  // 对标 Koimsurai：右上角圆点悬浮原地展开水平导航 + 两栏最新条目预览（离开缩回成一个点）
  function buildOrbNavData() {
    return [
      {
        id: "notes",
        label: "手记",
        href: "./notes.html",
        tagline: "特征光谱般的记录，留给每瞬的好奇。",
        countText: `全部 ${ (data.notes || []).length } 篇 →`,
        items: (data.notes || []).slice(0, 3).map((n) => ({
          date: n.date.slice(5).replace("-", "."),
          title: n.title,
          note: n.summary,
          href: `./note.html?id=${encodeURIComponent(n.id)}`
        }))
      },
      {
        id: "moments",
        label: "瞬态",
        href: "./moments.html",
        tagline: "一闪而过的念头碎片，随时间流逝。",
        countText: `全部 ${ (data.moments || []).length } 条 →`,
        items: (data.moments || []).slice(0, 3).map((m) => ({
          date: m.date.slice(5, 10).replace("-", "."),
          title: m.text.slice(0, 20) + (m.text.length > 20 ? "…" : ""),
          note: m.mood || "",
          href: "./moments.html"
        }))
      },
      {
        id: "works",
        label: "作品",
        href: "./works.html",
        tagline: "不同元素键合后的成品与分子式。",
        countText: `全部 ${ (data.works || []).length } 件 →`,
        items: (data.works || []).slice(0, 3).map((w) => ({
          date: w.year,
          title: w.title,
          note: w.formula,
          href: w.url || "./works.html"
        }))
      },
      {
        id: "collection",
        label: "收藏",
        href: "./collection.html",
        tagline: "引力所及，皆是值得留存的标本。",
        countText: `全部 ${ (data.collections || []).length } 件 →`,
        items: (data.collections || []).slice(0, 3).map((c) => ({
          date: c.category,
          title: c.title,
          note: c.meta,
          href: c.url || "./collection.html"
        }))
      },
      {
        id: "about",
        label: "关于",
        href: "./about.html",
        tagline: "基态坐标，当前能级与未完的故事。",
        countText: "查看档案 →",
        items: [
          {
            date: "By-01",
            title: data.profile?.name || "Bylrb",
            note: data.profile?.state || "基态 · 持续生长",
            href: "./about.html"
          }
        ]
      }
    ];
  }

  function renderOrbNav() {
    let nav = document.getElementById("orbNavDock");
    if (nav) return nav;
    const sections = buildOrbNavData();

    nav = document.createElement("div");
    nav.id = "orbNavDock";
    nav.className = "orb-nav-dock";
    nav.hidden = true;
    nav.innerHTML = `
      <nav class="orb-nav-bar" aria-label="快捷板块导航">
        ${sections
          .map(
            (s) => `<a class="orb-nav-link" href="${s.href}" data-orb-sec="${s.id}" data-i18n-sec="${s.id}"><span class="orb-active-dot"></span><span class="orb-label-text">${s.label}</span></a>`
          )
          .join("")}
        <span class="orb-nav-sep" aria-hidden="true"></span>
        <div class="orb-lang-switch" aria-label="切换语言">
          ${LANG_ORDER.map((code) => `<button type="button" class="orb-lang-btn" data-lang-btn="${code}">${I18N[code].short}</button>`).join("")}
        </div>
      </nav>
      <div class="orb-preview-shelf" id="orbPreviewShelf" hidden>
        <div class="orb-preview-inner">
          <div class="orb-preview-left">
            <p class="orb-preview-tagline" id="orbTagline"></p>
            <a class="orb-preview-all" id="orbAllLink" href="./notes.html"></a>
          </div>
          <div class="orb-preview-list" id="orbPreviewList"></div>
        </div>
      </div>
    `;

    const shelf = nav.querySelector("#orbPreviewShelf");
    const taglineEl = nav.querySelector("#orbTagline");
    const allLink = nav.querySelector("#orbAllLink");
    const listEl = nav.querySelector("#orbPreviewList");

    let lastPreviewSecId = null;
    function showSectionPreview(secId) {
      lastPreviewSecId = secId;
      const curSections = buildOrbNavData();
      const langDict = I18N[loadLang()] || I18N["zh-CN"];
      const sec = curSections.find((s) => s.id === secId);
      if (!sec) {
        shelf.hidden = true;
        nav.querySelectorAll("[data-orb-sec]").forEach((a) => a.classList.remove("is-active"));
        return;
      }
      nav.querySelectorAll("[data-orb-sec]").forEach((a) => {
        a.classList.toggle("is-active", a.dataset.orbSec === secId);
      });
      taglineEl.textContent = (langDict.taglines && langDict.taglines[secId]) || sec.tagline;
      const countFn = langDict.allCount && langDict.allCount[secId];
      allLink.textContent = countFn ? countFn(sec.items.length === 1 && secId === "about" ? 1 : (data[secId === "collection" ? "collections" : secId] || []).length) : sec.countText;
      allLink.href = sec.href;
      listEl.innerHTML = sec.items
        .map((it, idx) => {
          const external = /^https?:\/\//.test(it.href);
          return `<a class="orb-preview-row" href="${it.href}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ""}>
            <span class="op-date">${it.date}</span>
            <span class="op-title">${idx === 0 ? '<span class="op-dot"></span>' : ""}${it.title}</span>
            <span class="op-note">${it.note || ""}</span>
          </a>`;
        })
        .join("");
      shelf.hidden = false;
    }

    nav._refreshLang = () => {
      if (lastPreviewSecId && !shelf.hidden) showSectionPreview(lastPreviewSecId);
    };

    nav.querySelectorAll("[data-orb-sec]").forEach((a) => {
      a.addEventListener("mouseenter", () => showSectionPreview(a.dataset.orbSec));
      a.addEventListener("focus", () => showSectionPreview(a.dataset.orbSec));
    });
    nav.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        applyLang(btn.dataset.langBtn);
      });
    });
    nav.querySelectorAll("[data-mode-btn]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const curMode = document.documentElement.dataset.mode === "light" ? "light" : "dark";
        applyMode(curMode === "light" ? "dark" : "light");
      });
    });
    nav.querySelectorAll("[data-font-btn]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        applyFont(btn.dataset.fontBtn);
      });
    });

    nav._resetPreview = () => showSectionPreview(null);
    document.body.appendChild(nav);
    return nav;
  }

  window.PERIODIC_THEME = {
    getTheme,
    applyTheme,
    loadTheme,
    applyLang,
    loadLang,
    applyMode,
    loadMode,
    applyFont,
    loadFont,
    getInkRgb,
    FONTS
  };

  loadTheme();
  applyMode(loadMode(), false);
  applyFont(loadFont());
  document.addEventListener("DOMContentLoaded", () => {
    renderThemeChips(document.getElementById("menuThemePicker"));
    const curtain = renderElementCurtain();
    const orbNav = renderOrbNav();
    const cur = loadTheme();
    applyMode(loadMode(), false);
    applyFont(loadFont());
    applyLang(loadLang());
    if (cur && curtain._showEssay) curtain._showEssay(cur.id);

    const badgeBtn = document.getElementById("elBadgeBtn");
    let hideTimer = null;

    const openCurtain = () => {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      orbNav.hidden = true;
      const activeId = document.documentElement.dataset.element || (themes[0] && themes[0].id);
      if (curtain._showEssay) curtain._showEssay(activeId);
      curtain.hidden = false;
    };

    const scheduleClose = () => {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        curtain.hidden = true;
      }, 260);
    };

    if (badgeBtn) {
      badgeBtn.addEventListener("mouseenter", openCurtain);
      badgeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (curtain.hidden) openCurtain();
        else curtain.hidden = true;
      });
      badgeBtn.addEventListener("mouseleave", scheduleClose);
    }

    curtain.addEventListener("mouseenter", () => {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    });
    curtain.addEventListener("mouseleave", scheduleClose);

    // 右上角圆点：悬浮展开水平导航 + 预览，离开缩回成一个点
    const menuBtn = document.getElementById("menuBtn");
    const menuOverlay = document.getElementById("menuOverlay");
    let orbHideTimer = null;

    const openOrbNav = () => {
      if (orbHideTimer) { clearTimeout(orbHideTimer); orbHideTimer = null; }
      curtain.hidden = true;
      orbNav.hidden = false;
      if (menuBtn) menuBtn.style.opacity = "0";
    };

    const scheduleCloseOrb = () => {
      if (orbHideTimer) clearTimeout(orbHideTimer);
      orbHideTimer = window.setTimeout(() => {
        orbNav.hidden = true;
        if (orbNav._resetPreview) orbNav._resetPreview();
        if (menuBtn) menuBtn.style.opacity = "1";
      }, 240);
    };

    if (menuBtn) {
      menuBtn.addEventListener("mouseenter", openOrbNav);
      menuBtn.addEventListener("mouseleave", scheduleCloseOrb);
      menuBtn.addEventListener("click", () => {
        if (orbNav.hidden) openOrbNav();
        else if (menuOverlay) {
          orbNav.hidden = true;
          menuBtn.style.opacity = "1";
          menuOverlay.hidden = false;
          menuBtn.setAttribute("aria-expanded", "true");
        }
      });
    }

    orbNav.addEventListener("mouseenter", () => {
      if (orbHideTimer) { clearTimeout(orbHideTimer); orbHideTimer = null; }
    });
    orbNav.addEventListener("mouseleave", scheduleCloseOrb);

    if (menuOverlay) {
      menuOverlay.addEventListener("click", (e) => {
        if (e.target === menuOverlay) {
          menuOverlay.hidden = true;
          if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        curtain.hidden = true;
        orbNav.hidden = true;
        if (orbNav._resetPreview) orbNav._resetPreview();
        if (menuBtn) menuBtn.style.opacity = "1";
        if (menuOverlay) menuOverlay.hidden = true;
      }
    });
  });
})();
