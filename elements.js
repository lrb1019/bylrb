(() => {
  const data = window.PERIODIC_DATA || {};
  const families = data.families || [];
  const notes = data.notes || [];
  const moments = data.moments || [];
  const works = data.works || [];
  const collections = data.collections || [];
  const profile = data.profile || { code: "By-01", name: "Bylrb", state: "基态", summary: "" };

  function getTheme() {
    return window.PERIODIC_THEME
      ? window.PERIODIC_THEME.loadTheme()
      : { accent: "#c8a96e", accentRgb: "200, 169, 110" };
  }

  function buildAutoElements() {
    const raw = [
      { symbol: "By", name: profile.name, family: "about", state: profile.state, meta: profile.code, summary: profile.summary, url: "./about.html" },
      ...notes.map((n) => ({ symbol: n.code.replace("-", ""), name: n.title, family: "notes", state: n.category, meta: `${n.code} · ${n.date}`, summary: n.summary, url: `./note.html?id=${encodeURIComponent(n.id)}` })),
      ...moments.map((m) => ({ symbol: m.code.replace("-", ""), name: m.mood || "瞬态", family: "moments", state: "瞬态记录", meta: `${m.code} · ${m.date}`, summary: m.text, url: "./moments.html" })),
      ...works.map((w) => ({ symbol: w.code.replace("-", ""), name: w.title, family: "works", state: w.status, meta: `${w.code} · ${w.formula}`, summary: w.desc, url: w.url || "./works.html" })),
      ...collections.map((c) => ({ symbol: c.code.replace("-", ""), name: c.title, family: "collection", state: c.category, meta: `${c.code} · ${c.meta}`, summary: c.note, url: c.url || "./collection.html" }))
    ];
    return raw.map((item, idx) => ({ ...item, z: idx + 1 }));
  }

  // 1. 周期表 (table.html)
  const grid = document.getElementById("periodicGrid");
  const familyBar = document.getElementById("familyFilterBar");
  const inspector = document.getElementById("inspector");
  const inspectorBackdrop = document.getElementById("inspectorBackdrop");
  const inspectorClose = document.getElementById("inspectorClose");

  if (grid && familyBar) {
    const autoElements = buildAutoElements();
    let activeFamily = "all";
    let selectedZ = null;

    function getFamilyLabel(id) {
      const f = families.find((x) => x.id === id);
      return f ? `${f.label} (${f.code})` : id;
    }

    function openInspector(el) {
      selectedZ = el.z;
      document.getElementById("insZ").textContent = String(el.z).padStart(2, "0");
      document.getElementById("insSym").textContent = el.symbol;
      document.getElementById("insName").textContent = el.name;
      document.getElementById("insFamily").textContent = getFamilyLabel(el.family);
      document.getElementById("insState").textContent = el.state;
      document.getElementById("insMeta").textContent = el.meta;
      document.getElementById("insSummary").textContent = el.summary;
      const cta = document.getElementById("insCta");
      if (el.url) {
        const external = /^https?:\/\//.test(el.url);
        cta.href = el.url;
        cta.hidden = false;
        cta.target = external ? "_blank" : "_self";
        cta.rel = external ? "noopener noreferrer" : "";
        cta.textContent = external ? "访问外部来源 ↗" : "进入对应页面 →";
      } else {
        cta.hidden = true;
      }
      inspectorBackdrop.hidden = false;
      inspector.hidden = false;
      renderGrid();
    }

    function closeInspector() {
      inspector.hidden = true;
      inspectorBackdrop.hidden = true;
      selectedZ = null;
      renderGrid();
    }

    function renderFilters() {
      familyBar.innerHTML = families
        .map((f) => {
          const count = f.id === "all" ? autoElements.length : autoElements.filter((e) => e.family === f.id).length;
          return `<button type="button" class="filter-btn${f.id === activeFamily ? " is-active" : ""}" data-fam="${f.id}">
            <span class="filter-dot"></span><span class="filter-code">${f.code}</span><span>${f.label}</span>
            <span style="color:var(--ink-dim);font-size:12px">${count}</span>
          </button>`;
        })
        .join("");
      familyBar.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeFamily = btn.dataset.fam;
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      grid.innerHTML = "";
      autoElements.forEach((el) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "el-tile";
        btn.dataset.family = el.family;
        if (activeFamily !== "all" && el.family !== activeFamily) btn.classList.add("is-dimmed");
        if (selectedZ === el.z) btn.classList.add("is-selected");
        btn.innerHTML = `<span class="tile-z">${String(el.z).padStart(2, "0")}</span><span class="tile-sym">${el.symbol}</span><span class="tile-name">${el.name}</span>`;
        btn.addEventListener("click", () => openInspector(el));
        grid.appendChild(btn);
      });
    }

    if (inspectorClose) inspectorClose.addEventListener("click", closeInspector);
    if (inspectorBackdrop) inspectorBackdrop.addEventListener("click", closeInspector);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && inspector && !inspector.hidden) closeInspector();
    });
    renderFilters();
    renderGrid();
  }

  // 2. 手记列表页 (notes.html)：分类筛选 + 年份分组 + 搜索 + 真实元素发射光谱仪联动背景
  const notesContainer = document.getElementById("notesContainer");
  const noteFilterBar = document.getElementById("noteFilterBar");
  const noteSearch = document.getElementById("noteSearch");
  const spectrumCanvas = document.getElementById("spectrumCanvas");
  let hoveredNoteIdx = -1;
  let drawSpectrumRef = null;

  if (spectrumCanvas) {
    const spCtx = spectrumCanvas.getContext("2d");
    let spin = 0;
    let expose = 0;
    let lastThemeId = "";
    let ringGroups = [];

    // 严格按当前元素的真实壳层数与每圈真实电子数完整展示（细锐克制）
    function buildThemeRings(theme) {
      const shells = theme.shells || [2, 4];
      const shellCount = shells.length;
      const groups = [];
      for (let g = 0; g < shellCount; g++) {
        const rRatio = 0.16 + (g / Math.max(1, shellCount - 1 || 1)) * 0.45;
        const count = shells[g];
        const span = count >= 14 ? 0.19 : count >= 6 ? 0.34 : 0.62;
        const arcs = Array.from({ length: count }, (_, k) => ({
          start: (k * Math.PI * 2) / count + g * 0.45,
          span,
          speed: 0.00032 + (shellCount - g) * 0.000055
        }));
        groups.push({ rRatio, arcs, count });
      }
      return groups;
    }

    function renderSpectrum() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      spectrumCanvas.width = Math.round(w * dpr);
      spectrumCanvas.height = Math.round(h * dpr);
      spectrumCanvas.style.width = `${w}px`;
      spectrumCanvas.style.height = `${h}px`;
      spCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spCtx.clearRect(0, 0, w, h);

      const theme = getTheme();
      if (theme.id !== lastThemeId) {
        lastThemeId = theme.id;
        ringGroups = buildThemeRings(theme);
        expose = 0.18;
      }

      spin += 1;
      expose = Math.min(1, expose + 0.015);
      const ease = 1 - Math.pow(1 - expose, 3);
      const isLight = document.documentElement.dataset.mode === "light";
      const inkRgb = isLight ? "17, 19, 24" : "244, 245, 247";
      const rgb = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || theme.accentRgb;
      const accentHex = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || theme.accent;
      const cx = w * 0.78;
      const cy = h * 0.36;
      const baseScale = Math.hypot(w, h) * 0.78;

      // 极轻的中心暗场晕染（克制不抢戏）
      const halo = spCtx.createRadialGradient(cx, cy, 4, cx, cy, baseScale * 0.56);
      halo.addColorStop(0, `rgba(${rgb}, ${((isLight ? 0.08 : 0.11) * ease).toFixed(3)})`);
      halo.addColorStop(0.45, `rgba(${rgb}, ${((isLight ? 0.02 : 0.03) * ease).toFixed(3)})`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      spCtx.fillStyle = halo;
      spCtx.fillRect(0, 0, w, h);

      // 精确画出与元素壳层数一致的几道极细底环 + 每圈少量旋转的细锐电子弧光
      ringGroups.forEach((grp, gIdx) => {
        const r = Math.max(54, grp.rRatio * baseScale);
        const isGroupHot = hoveredNoteIdx >= 0 && hoveredNoteIdx % ringGroups.length === gIdx;

        // 极细整圈底轨
        spCtx.beginPath();
        spCtx.arc(cx, cy, r, 0, Math.PI * 2);
        spCtx.strokeStyle = isGroupHot
          ? `rgba(${rgb}, ${(0.28 * ease).toFixed(3)})`
          : `rgba(${inkRgb}, ${((isLight ? 0.1 : 0.065) * ease).toFixed(3)})`;
        spCtx.lineWidth = isGroupHot ? 0.95 : 0.6;
        spCtx.stroke();

        // 该圈上每一颗真实电子：点永远在运动最前方，尾巴沿反方向拖在后方并渐隐消散
        grp.arcs.forEach((a) => {
          const dir = a.speed >= 0 ? 1 : -1;
          const head = a.start + spin * a.speed;
          const span = a.span * ease;
          const segs = 10;

          for (let s = 0; s < segs; s++) {
            const t0 = s / segs;
            const t1 = (s + 1) / segs;
            const a0 = head - dir * span * t0;
            const a1 = head - dir * span * t1;
            const fade = Math.pow(1 - t0, 1.35);

            spCtx.beginPath();
            spCtx.arc(cx, cy, r, a0, a1, dir > 0);
            spCtx.strokeStyle = isGroupHot
              ? `rgba(${rgb}, ${(0.82 * fade * ease).toFixed(3)})`
              : `rgba(${inkRgb}, ${((isLight ? 0.36 : 0.28) * fade * ease).toFixed(3)})`;
            spCtx.lineWidth = (isGroupHot ? 1.35 : 0.9) * (0.45 + 0.55 * fade);
            spCtx.stroke();
          }

          const ex = cx + Math.cos(head) * r;
          const ey = cy + Math.sin(head) * r;
          const egR = isGroupHot ? 11 : 6;
          const eg = spCtx.createRadialGradient(ex, ey, 0.3, ex, ey, egR);
          eg.addColorStop(0, `rgba(${rgb}, ${((isGroupHot ? 0.65 : 0.25) * ease).toFixed(3)})`);
          eg.addColorStop(1, "rgba(0,0,0,0)");
          spCtx.fillStyle = eg;
          spCtx.beginPath();
          spCtx.arc(ex, ey, egR, 0, Math.PI * 2);
          spCtx.fill();

          spCtx.beginPath();
          spCtx.arc(ex, ey, isGroupHot ? 2.4 : 1.5, 0, Math.PI * 2);
          spCtx.fillStyle = isGroupHot ? accentHex : `rgba(${inkRgb}, 0.85)`;
          spCtx.fill();
        });
      });

      window.requestAnimationFrame(renderSpectrum);
    }

    drawSpectrumRef = () => {};
    renderSpectrum();
  }

  if (notesContainer) {
    const NOTE_UI = {
      "zh-CN": { title: "手记", sub: "电子在流转，给每一瞬的好奇留下一道弧线。", all: "全部", min: (m) => `约 ${m} 分`, empty: "没有找到匹配的手记。" },
      "zh-TW": { title: "手記", sub: "電子在流轉，給每一瞬的好奇留下一道弧線。", all: "全部", min: (m) => `約 ${m} 分`, empty: "沒有找到匹配的手記。" },
      en: { title: "Notes", sub: "Electrons drifting, leaving an arc for every passing curiosity.", all: "All", min: (m) => `~${m} min`, empty: "No matching notes found." }
    };
    const CAT_I18N = {
      "体系设计": { "zh-CN": "体系设计", "zh-TW": "體系設計", en: "Systems" },
      "视觉思考": { "zh-CN": "视觉思考", "zh-TW": "視覺思考", en: "Visual" },
      "方法论": { "zh-CN": "方法论", "zh-TW": "方法論", en: "Method" }
    };
    const NOTE_TEXT = {
      "periodic-origin": {
        en: {
          title: "Why replace the Galaxy with a Periodic Table",
          summary: "Borrowing the rigor of a cohesive world, while building an order that truly belongs to Bylrb."
        },
        "zh-TW": {
          title: "為什麼把「星系」換成「元素週期表」",
          summary: "借鑑世界觀的嚴密感，但換成真正屬於 Bylrb 的秩序與隱喻。"
        }
      },
      "calm-motion": {
        en: {
          title: "Restrained motion ages better than spectacle",
          summary: "Let motion serve state transitions and spatial collapse instead of fighting for attention."
        },
        "zh-TW": {
          title: "克制的動效，比堆滿特效更耐看",
          summary: "讓運動只服務於「狀態躍遷」和「空間坍縮」，而不是不停搶注意力。"
        }
      },
      "reference-first": {
        en: {
          title: "Understand a great system before building v1",
          summary: "Dissecting what works is ten times more useful than vaguely asking for something sleeker."
        },
        "zh-TW": {
          title: "先看懂好體系，再動手做第一版",
          summary: "拆解別人做對了什麼，比空喊「再高級一點」管用十倍。"
        }
      }
    };
    const getLangCode = () => document.documentElement.lang || "zh-CN";
    const tNote = (n) => {
      const code = getLangCode();
      const pack = NOTE_TEXT[n.id] && NOTE_TEXT[n.id][code];
      return {
        title: (pack && pack.title) || n.title,
        summary: (pack && pack.summary) || n.summary,
        cat: (CAT_I18N[n.category] && CAT_I18N[n.category][code]) || n.category
      };
    };

    const cats = ["全部", ...new Set(notes.map((n) => n.category))];
    let curCat = "全部";
    let keyword = "";

    function syncNotesHeader() {
      const ui = NOTE_UI[getLangCode()] || NOTE_UI["zh-CN"];
      const h1 = document.querySelector(".title-zh");
      const sub = document.querySelector(".page-sub");
      if (h1) h1.textContent = ui.title;
      if (sub) sub.textContent = ui.sub;
    }

    function renderNoteFilters() {
      if (!noteFilterBar) return;
      const code = getLangCode();
      const ui = NOTE_UI[code] || NOTE_UI["zh-CN"];
      noteFilterBar.innerHTML = cats
        .map((c) => {
          const count = c === "全部" ? notes.length : notes.filter((n) => n.category === c).length;
          const label = c === "全部" ? ui.all : ((CAT_I18N[c] && CAT_I18N[c][code]) || c);
          return `<button type="button" class="filter-btn${c === curCat ? " is-active" : ""}" data-ncat="${c}">
            <span class="filter-dot"></span><span>${label}</span>
            <span style="color:var(--ink-dim);font-size:12px">${count}</span>
          </button>`;
        })
        .join("");
      noteFilterBar.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          curCat = btn.dataset.ncat;
          renderNoteFilters();
          renderNoteList();
        });
      });
    }

    function renderNoteList() {
      const ui = NOTE_UI[getLangCode()] || NOTE_UI["zh-CN"];
      const q = keyword.trim().toLowerCase();
      const filtered = notes.filter((n) => {
        if (curCat !== "全部" && n.category !== curCat) return false;
        const tn = tNote(n);
        if (q && !`${tn.title} ${tn.summary} ${n.code}`.toLowerCase().includes(q)) return false;
        return true;
      });
      if (filtered.length === 0) {
        notesContainer.innerHTML = `<p class="row-desc">${ui.empty}</p>`;
        return;
      }
      const groups = new Map();
      filtered.forEach((n) => {
        const y = n.date.slice(0, 4);
        if (!groups.has(y)) groups.set(y, []);
        groups.get(y).push(n);
      });
      notesContainer.innerHTML = [...groups.keys()]
        .sort((a, b) => b.localeCompare(a))
        .map(
          (y) => `<section class="year-block">
            <h2 class="year-label">${y}</h2>
            <div class="notes-rows">${groups
              .get(y)
              .map(
                (n, idx) => {
                  const tn = tNote(n);
                  return `<a class="note-line" data-note-idx="${idx}" href="./note.html?id=${encodeURIComponent(n.id)}">
                    <span class="nl-date">${n.date.slice(5).replace("-", ".")}</span>
                    <div>
                      <h2 class="nl-title">${tn.title}</h2>
                      <p class="nl-desc">${tn.summary}</p>
                    </div>
                    <span class="nl-meta">${tn.cat} · ${ui.min(n.readMinutes)}</span>
                  </a>`;
                }
              )
              .join("")}</div>
          </section>`
        )
        .join("");

      notesContainer.querySelectorAll(".note-line[data-note-idx]").forEach((row) => {
        row.addEventListener("mouseenter", () => {
          hoveredNoteIdx = parseInt(row.dataset.noteIdx, 10);
        });
        row.addEventListener("mouseleave", () => {
          hoveredNoteIdx = -1;
        });
      });
    }

    if (noteSearch) {
      noteSearch.addEventListener("input", (e) => {
        keyword = e.target.value;
        renderNoteList();
      });
    }
    syncNotesHeader();
    renderNoteFilters();
    renderNoteList();
    window.addEventListener("periodic:lang", () => {
      syncNotesHeader();
      renderNoteFilters();
      renderNoteList();
    });
  }

  // 3. 单篇阅读页 (note.html)：极简无框版头 + 右侧纵向能级标尺目录 + 字体/字号无框控制 + 上下篇
  const articleView = document.getElementById("articleView");
  if (articleView) {
    const id = new URLSearchParams(window.location.search).get("id");
    const nIdx = Math.max(0, notes.findIndex((x) => x.id === id));
    const n = notes[nIdx];
    if (n) {
      document.title = `${n.title} — Bylrb`;
      articleView.innerHTML = `
        <header class="article-head">
          <div class="spectral-bar" aria-hidden="true"></div>
          <h1 class="article-title">${n.title}</h1>
          <p class="row-desc">${n.summary}</p>
          <div class="row-meta">${n.date.replace(/-/g, ".")} · ${n.category} · 约 ${n.readMinutes} 分</div>
        </header>
        <div class="article-body" id="articleBody">${n.contentHtml}</div>
      `;

      const pager = document.getElementById("articlePager");
      if (pager) {
        const prev = notes[nIdx + 1];
        const next = notes[nIdx - 1];
        pager.innerHTML = `
          ${prev ? `<a href="./note.html?id=${encodeURIComponent(prev.id)}"><span>← 上一篇</span>${prev.title}</a>` : `<span></span>`}
          ${next ? `<a href="./note.html?id=${encodeURIComponent(next.id)}" style="text-align:right"><span>下一篇 →</span>${next.title}</a>` : ""}
        `;
      }

      const bodyEl = document.getElementById("articleBody");
      const tocEl = document.getElementById("tocList");
      if (tocEl && bodyEl) {
        const heads = [...bodyEl.querySelectorAll("h2")];
        if (heads.length === 0) {
          tocEl.innerHTML = `<span style="font-size:12px;color:var(--ink-dim)">本文暂无小节</span>`;
        } else {
          tocEl.classList.add("toc-rail");
          tocEl.innerHTML =
            `<span class="toc-rail-track" aria-hidden="true"></span>` +
            `<span class="toc-rail-fill" id="tocRailFill" aria-hidden="true"></span>` +
            `<span class="toc-rail-dot" id="tocRailDot" aria-hidden="true"></span>` +
            heads
              .map((h, i) => {
                const hid = `sec-${i}`;
                h.id = hid;
                return `<a href="#${hid}" data-sec-idx="${i}">${h.textContent}</a>`;
              })
              .join("");

          const fill = document.getElementById("tocRailFill");
          const dot = document.getElementById("tocRailDot");
          const links = [...tocEl.querySelectorAll("a")];

          function syncRail() {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
            const railH = Math.max(0, tocEl.clientHeight - 8);
            if (fill) fill.style.height = `${ratio * railH}px`;
            if (dot) dot.style.top = `${4 + ratio * railH}px`;

            let cur = 0;
            heads.forEach((h, i) => {
              if (h.getBoundingClientRect().top <= 160) cur = i;
            });
            links.forEach((a, i) => a.classList.toggle("is-current", i === cur));
          }
          syncRail();
          window.addEventListener("scroll", syncRail, { passive: true });
          window.addEventListener("resize", syncRail);
        }
      }

      // 字体切换（与 sora-to-ki 一致的 4 套字体：思源宋体 / 思源黑体 / 霞鹜文楷 / MiSans）
      const noteFontGrid = document.getElementById("noteFontGrid");
      if (noteFontGrid && window.PERIODIC_THEME && window.PERIODIC_THEME.FONTS) {
        const fonts = window.PERIODIC_THEME.FONTS;
        const syncNoteFontBtns = (activeId) => {
          noteFontGrid.querySelectorAll("[data-note-font]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.noteFont === activeId);
          });
        };
        noteFontGrid.innerHTML = fonts
          .map((f) => `<button type="button" class="quiet-btn quiet-font-choice" data-note-font="${f.id}">${f.label}</button>`)
          .join("");
        syncNoteFontBtns(window.PERIODIC_THEME.loadFont());
        noteFontGrid.querySelectorAll("[data-note-font]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = window.PERIODIC_THEME.applyFont(btn.dataset.noteFont);
            syncNoteFontBtns(id);
          });
        });
      }

      // 字号调节
      const FONT_KEY = "bylrb_read_font";
      let fontSize = 16;
      try {
        fontSize = Math.min(22, Math.max(14, parseInt(localStorage.getItem(FONT_KEY) || "16", 10) || 16));
      } catch (_) {}
      const fontVal = document.getElementById("fontVal");
      const applyFont = () => {
        if (bodyEl) bodyEl.style.fontSize = `${fontSize}px`;
        if (fontVal) fontVal.textContent = String(fontSize);
        try { localStorage.setItem(FONT_KEY, String(fontSize)); } catch (_) {}
      };
      applyFont();
      const down = document.getElementById("fontDown");
      const up = document.getElementById("fontUp");
      if (down) down.addEventListener("click", () => { fontSize = Math.max(14, fontSize - 1); applyFont(); });
      if (up) up.addEventListener("click", () => { fontSize = Math.min(22, fontSize + 1); applyFont(); });

      const topBtn = document.getElementById("backTopBtn");
      if (topBtn) topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }
  }

  // 4. 瞬态时间线页 (moments.html)
  const momentsContainer = document.getElementById("momentsContainer");
  if (momentsContainer) {
    momentsContainer.innerHTML = moments
      .map(
        (m, idx) => `<article class="moment-item${idx === 0 ? " is-latest" : ""}">
          <span class="moment-dot" aria-hidden="true"></span>
          <div class="moment-head">
            <span class="formula-tag">${m.code}</span>
            <span>${m.date}</span>
            <span>${m.mood || ""}</span>
          </div>
          <p class="moment-text">${m.text}</p>
        </article>`
      )
      .join("");
  }

  // 5. 作品页 (works.html)：螺旋延展的分子链节点图 + 列表
  const worksContainer = document.getElementById("worksContainer");
  const spiralCanvas = document.getElementById("worksSpiralCanvas");
  if (spiralCanvas) {
    const sCtx = spiralCanvas.getContext("2d");
    function drawSpiral() {
      const rect = spiralCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width;
      const h = rect.height;
      spiralCanvas.width = Math.round(w * dpr);
      spiralCanvas.height = Math.round(h * dpr);
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sCtx.clearRect(0, 0, w, h);

      const theme = getTheme();
      const cx = w * 0.5;
      const cy = h * 0.52;

      // 螺旋轨迹
      sCtx.beginPath();
      for (let t = 0; t <= 420; t++) {
        const a = t * 0.045;
        const r = 10 + t * 0.28;
        const x = cx + Math.cos(a) * r * 1.45;
        const y = cy + Math.sin(a) * r * 0.72;
        if (t === 0) sCtx.moveTo(x, y);
        else sCtx.lineTo(x, y);
      }
      sCtx.strokeStyle = `rgba(${theme.accentRgb}, 0.25)`;
      sCtx.lineWidth = 1;
      sCtx.stroke();

      // 节点
      const nodes = works.map((wk, idx) => {
        const a = 0.8 + idx * 1.95;
        const r = 36 + idx * 42;
        return { wk, x: cx + Math.cos(a) * r * 1.35, y: cy + Math.sin(a) * r * 0.68 };
      });
      sCtx.beginPath();
      nodes.forEach((p, i) => (i === 0 ? sCtx.moveTo(p.x, p.y) : sCtx.lineTo(p.x, p.y)));
      sCtx.strokeStyle = `rgba(${theme.accentRgb}, 0.5)`;
      sCtx.lineWidth = 1.2;
      sCtx.stroke();

      nodes.forEach((p) => {
        sCtx.beginPath();
        sCtx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        sCtx.fillStyle = theme.accent;
        sCtx.shadowColor = `rgba(${theme.accentRgb}, 0.8)`;
        sCtx.shadowBlur = 14;
        sCtx.fill();
        sCtx.shadowBlur = 0;

        sCtx.font = "12px Inter, sans-serif";
        sCtx.fillStyle = "#f1efe9";
        sCtx.fillText(`${p.wk.code} · ${p.wk.title}`, p.x + 12, p.y + 4);
      });
    }
    drawSpiral();
    window.addEventListener("resize", drawSpiral);
    window.addEventListener("periodic:theme", drawSpiral);
  }
  if (worksContainer) {
    worksContainer.innerHTML = works
      .map((w) => {
        const inner = `
          <span class="row-code">${w.code}</span>
          <div>
            <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:6px">
              <h2 class="row-title" style="margin:0">${w.title}</h2>
              <span class="formula-tag">${w.formula}</span>
            </div>
            <p class="row-desc">${w.desc}</p>
            <div class="row-meta">${w.year} · ${w.status}</div>
          </div>`;
        return w.url ? `<a class="editorial-row" href="${w.url}">${inner}</a>` : `<div class="editorial-row">${inner}</div>`;
      })
      .join("");
  }

  // 6. 收藏页 (collection.html)：滚轮可缩放的「晶格宇宙」
  const uCanvas = document.getElementById("latticeUniverse");
  if (uCanvas) {
    const uCtx = uCanvas.getContext("2d");
    const scaleLabel = document.getElementById("scaleLabel");
    const statsEl = document.getElementById("collectionStats");
    const colBackdrop = document.getElementById("colBackdrop");
    const colInspector = document.getElementById("colInspector");
    const colClose = document.getElementById("colClose");

    const catCount = new Map();
    collections.forEach((c) => catCount.set(c.category, (catCount.get(c.category) || 0) + 1));
    if (statsEl) {
      statsEl.textContent = `共 ${collections.length} 件标本 · ` + [...catCount.entries()].map(([k, v]) => `${k} ${v}`).join(" / ");
    }

    let w = 0;
    let h = 0;
    let zoom = 1.0;
    let targetZoom = 1.0;
    let tick = 0;
    let hitNodes = [];

    // 180 颗背景晶体微粒（模拟放大缩小进入晶格星云）
    const latticePts = Array.from({ length: 180 }, (_, i) => {
      const a = i * 2.39996;
      const dist = 70 + Math.sqrt(i + 1) * 44;
      return { x: Math.cos(a) * dist, y: Math.sin(a) * dist * 0.85, r: 0.9 + (i % 3) * 0.4 };
    });

    function resizeU() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      uCanvas.width = Math.round(w * dpr);
      uCanvas.height = Math.round(h * dpr);
      uCanvas.style.width = `${w}px`;
      uCanvas.style.height = `${h}px`;
      uCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function openCol(c) {
      document.getElementById("colCode").textContent = c.code;
      document.getElementById("colCategory").textContent = c.category;
      document.getElementById("colTitle").textContent = c.title;
      document.getElementById("colNote").textContent = c.note;
      document.getElementById("colMeta").textContent = c.meta;
      const link = document.getElementById("colLink");
      if (c.url) {
        link.href = c.url;
        link.hidden = false;
      } else {
        link.hidden = true;
      }
      colBackdrop.hidden = false;
      colInspector.hidden = false;
    }

    function closeCol() {
      colInspector.hidden = true;
      colBackdrop.hidden = true;
    }

    if (colClose) colClose.addEventListener("click", closeCol);
    if (colBackdrop) colBackdrop.addEventListener("click", closeCol);

    uCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 0.88 : 1.14;
        targetZoom = Math.min(2.1, Math.max(0.28, targetZoom * factor));
      },
      { passive: false }
    );

    uCanvas.addEventListener("click", (e) => {
      const mx = e.clientX;
      const my = e.clientY;
      for (const node of hitNodes) {
        if (Math.hypot(mx - node.x, my - node.y) < 28) {
          openCol(node.c);
          return;
        }
      }
    });

    function renderU() {
      tick += 0.005;
      zoom += (targetZoom - zoom) * 0.1;
      const theme = getTheme();
      uCtx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.48;

      if (scaleLabel) {
        scaleLabel.textContent =
          zoom >= 1.35 ? "尺度 · 原子核邻域" :
          zoom >= 0.85 ? "尺度 · 分子键合层" :
          zoom >= 0.5 ? "尺度 · 晶格矩阵" : "尺度 · 物质星云";
      }

      // 中心主晶核
      const g = uCtx.createRadialGradient(cx, cy, 4, cx, cy, 80 * zoom);
      g.addColorStop(0, `rgba(${theme.accentRgb}, 0.28)`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      uCtx.fillStyle = g;
      uCtx.beginPath();
      uCtx.arc(cx, cy, 80 * zoom, 0, Math.PI * 2);
      uCtx.fill();

      // 晶体背景点阵随缩放展开/收敛
      for (const p of latticePts) {
        const px = cx + p.x * zoom;
        const py = cy + p.y * zoom;
        if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
        uCtx.fillStyle = "rgba(244, 245, 247, 0.22)";
        uCtx.beginPath();
        uCtx.arc(px, py, p.r, 0, Math.PI * 2);
        uCtx.fill();
      }

      // 真实收藏标本围绕中心旋转
      hitNodes = collections.map((c, idx) => {
        const r = (120 + idx * 46) * zoom;
        const a = tick * (0.9 - idx * 0.08) + idx * 1.65;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.62;

        // 晶格轨道细圈
        uCtx.beginPath();
        uCtx.ellipse(cx, cy, r, r * 0.62, 0, 0, Math.PI * 2);
        uCtx.strokeStyle = `rgba(${theme.accentRgb}, 0.14)`;
        uCtx.lineWidth = 0.7;
        uCtx.stroke();

        // 光点
        uCtx.beginPath();
        uCtx.arc(x, y, 5.5, 0, Math.PI * 2);
        uCtx.fillStyle = theme.accent;
        uCtx.shadowColor = `rgba(${theme.accentRgb}, 0.85)`;
        uCtx.shadowBlur = 14;
        uCtx.fill();
        uCtx.shadowBlur = 0;

        uCtx.font = "12px Inter, sans-serif";
        uCtx.fillStyle = "#f1efe9";
        uCtx.fillText(c.title, x + 10, y + 4);
        return { x, y, c };
      });

      window.requestAnimationFrame(renderU);
    }

    resizeU();
    window.addEventListener("resize", resizeU);
    renderU();
  }
})();
