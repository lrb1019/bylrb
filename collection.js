/* 收藏页（collection.html）：可滚动对数尺度晶格宇宙
   - 借鉴 sora-to-ki 的滚动拉远镜头（sticky 100vh 画布 + 420vh 滚动深度）、刻度地标与悬浮轻量详情框
   - 贴合 Bylrb 物理体系：原子核 → 分子键圈 → 晶格阵列 → 物质星云 */
(() => {
  const page = document.getElementById("cxPage");
  const cv = document.getElementById("cxCanvas");
  const marksLayer = document.getElementById("cxMarks");
  const scope = document.getElementById("cxScope");
  const scaleText = document.getElementById("cxScaleText");
  const statsText = document.getElementById("cxStatsText");
  const railDot = document.getElementById("cxRailDot");
  const railLabels = document.getElementById("cxRailLabels");
  if (!page || !cv || !marksLayer || !scope) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  const data = window.PERIODIC_DATA || {};
  const collections = data.collections || [];
  const themes = data.themes || [];

  const TAU = Math.PI * 2;
  let INK = "244, 245, 247";
  const MIN_EXP = 0;   // 原子核近景
  const MAX_EXP = 3.2; // 宏观星云
  const NEAR_PX = 44;
  const DIVE_MS = 1350;

  const I18N_CX = {
    "zh-CN": {
      title: "收藏",
      latin: "Collection",
      sub: "引力与键能所及之处，留存下照亮过我的标本。",
      stats: (n) => `共 ${n} 件标本`,
      hint: "向下滚动拉远尺度 · 悬浮光点查看详情",
      open: "打开来源 ↗",
      scales: [
        { exp: 0.0, tag: "10⁻¹⁵ m", name: "原子核邻域" },
        { exp: 1.0, tag: "10⁻¹⁰ m", name: "分子键圈" },
        { exp: 2.0, tag: "10⁻⁷ m", name: "晶格阵列" },
        { exp: 3.0, tag: "宏观", name: "物质星云" }
      ]
    },
    "zh-TW": {
      title: "收藏",
      latin: "Collection",
      sub: "引力與鍵能所及之處，留存下照亮過我的標本。",
      stats: (n) => `共 ${n} 件標本`,
      hint: "向下捲動拉遠尺度 · 懸浮光點查看詳情",
      open: "打開來源 ↗",
      scales: [
        { exp: 0.0, tag: "10⁻¹⁵ m", name: "原子核鄰域" },
        { exp: 1.0, tag: "10⁻¹⁰ m", name: "分子鍵圈" },
        { exp: 2.0, tag: "10⁻⁷ m", name: "晶格陣列" },
        { exp: 3.0, tag: "宏觀", name: "物質星雲" }
      ]
    },
    en: {
      title: "Collection",
      latin: "Specimens",
      sub: "References and artifacts held within binding range.",
      stats: (n) => `${n} specimens`,
      hint: "Scroll down to zoom out · Hover a node to inspect",
      open: "Open source ↗",
      scales: [
        { exp: 0.0, tag: "10⁻¹⁵ m", name: "Nucleus" },
        { exp: 1.0, tag: "10⁻¹⁰ m", name: "Molecular" },
        { exp: 2.0, tag: "10⁻⁷ m", name: "Lattice" },
        { exp: 3.0, tag: "Macro", name: "Nebula" }
      ]
    }
  };

  let curAccent = "200, 169, 110";
  let curShellCount = 2;
  let curLang = document.documentElement.lang || "zh-CN";

  function langPack() {
    return I18N_CX[curLang] || I18N_CX["zh-CN"];
  }

  function syncTheme() {
    const id = document.documentElement.dataset.element || (themes[0] && themes[0].id);
    const t = themes.find((x) => x.id === id) || themes[0];
    const isLight = document.documentElement.dataset.mode === "light";
    INK = isLight ? "17, 19, 24" : "244, 245, 247";
    if (t) {
      curAccent = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || t.accentRgb || "200, 169, 110";
      curShellCount = Array.isArray(t.shells) ? Math.min(5, Math.max(2, t.shells.length)) : 2;
    }
  }
  syncTheme();

  function syncLang() {
    curLang = document.documentElement.lang || "zh-CN";
    const d = langPack();
    const tEl = document.getElementById("cxTitle");
    const lEl = document.getElementById("cxLatin");
    const sEl = document.getElementById("cxSub");
    const hEl = document.getElementById("cxHint");
    if (tEl) tEl.textContent = d.title;
    if (lEl) lEl.textContent = d.latin;
    if (sEl) sEl.textContent = d.sub;
    if (hEl) hEl.textContent = d.hint;
    if (statsText) statsText.textContent = d.stats(collections.length);
    if (railLabels) {
      railLabels.innerHTML = d.scales
        .map((sc, i) => `<button type="button" class="cx-rail-tick" data-exp="${sc.exp}" style="top:${(i / (d.scales.length - 1)) * 100}%"><span>${sc.tag}</span></button>`)
        .join("");
      railLabels.querySelectorAll(".cx-rail-tick").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetExp = parseFloat(btn.dataset.exp);
          const ratio = Math.min(1, Math.max(0, (targetExp - MIN_EXP) / (MAX_EXP - MIN_EXP)));
          const maxScroll = Math.max(1, page.offsetHeight - window.innerHeight);
          window.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
        });
      });
    }
  }
  syncLang();

  // ── 确定性伪随机 ──
  function hashStr(s) {
    let x = 2166136261;
    for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
    return (x >>> 0) / 4294967295;
  }
  function seeded(seed) {
    let x = Math.floor(seed * 4294967295) >>> 0;
    return () => {
      x = (x + 0x6d2b79f5) >>> 0;
      let z = x;
      z = Math.imul(z ^ (z >>> 15), z | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── 构造真实收藏标本节点（分布在原子-晶格尺度之间） ──
  const specimens = collections.map((c, i) => {
    const seed = hashStr(`${c.title}-${i}`);
    const rnd = seeded(seed);
    // 让 4 件真实标本分散在不同的对数半径圈，一眼能看到又随拉远展开
    const logR = 0.25 + i * 0.42 + rnd() * 0.14;
    return {
      item: c,
      logR,
      angle: seed * TAU + i * 1.45,
      speed: 0.045 / (0.65 + i * 0.35), // 统一顺时针缓慢公转
      el: null
    };
  });

  // 为真实标本创建可点击/悬浮的极简名字标牌
  specimens.forEach((sp, i) => {
    const el = document.createElement("span");
    el.className = "cx-name";
    el.textContent = sp.item.title;
    el.addEventListener("pointerenter", () => {
      hoverLabelIdx = i;
    });
    el.addEventListener("pointerleave", () => {
      if (hoverLabelIdx === i) hoverLabelIdx = -1;
    });
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (sp.item.url) window.open(sp.item.url, "_blank", "noopener,noreferrer");
    });
    marksLayer.appendChild(el);
    sp.el = el;
  });

  // ── 刻度圈地标（随对数尺度自然进出视野） ──
  const rings = [
    { logR: 0.0, label: "K", scale: false },
    { logR: 0.55, label: "10⁻¹² m", scale: true },
    { logR: 1.05, label: "10⁻¹⁰ m · 分子键圈", scale: true },
    { logR: 1.75, label: "10⁻⁸ m", scale: true },
    { logR: 2.25, label: "10⁻⁷ m · 晶格阵列", scale: true },
    { logR: 3.05, label: "物质星云", scale: true }
  ];
  const ringEls = rings.map((rg) => {
    if (!rg.scale) return null;
    const el = document.createElement("span");
    el.className = "cx-mark is-scale";
    el.textContent = rg.label;
    marksLayer.appendChild(el);
    return el;
  });

  // ── 背景远景微粒（晶格与物质星云：代表未来持续积累的标本） ──
  const rndBg = seeded(0.4219);
  const ambientNodes = Array.from({ length: 340 }, () => {
    const band = rndBg();
    const logR = band < 0.25 ? 0.1 + rndBg() * 1.1 : band < 0.65 ? 1.0 + rndBg() * 1.4 : 2.0 + rndBg() * 1.5;
    return {
      logR,
      angle: rndBg() * TAU,
      speed: (0.015 + rndBg() * 0.025) / (0.8 + logR * 0.5),
      size: 0.8 + rndBg() * 1.3,
      alpha: 0.14 + rndBg() * 0.34,
      accent: rndBg() > 0.86
    };
  });

  // ── 六角晶格顶点（仅在晶格尺度柔和浮现） ──
  const hexPoints = [];
  for (let q = -4; q <= 4; q++) {
    for (let r = -4; r <= 4; r++) {
      if (Math.abs(q + r) > 4 || (q === 0 && r === 0)) continue;
      const x = 1.5 * q;
      const y = (Math.sqrt(3) / 2) * q + Math.sqrt(3) * r;
      hexPoints.push({ x, y, d: Math.hypot(x, y) });
    }
  }

  // 对数半径 → 像素半径
  function radiusOf(logR, viewExp, unit) {
    const base = Math.min(unit * 0.34, 240);
    return base * Math.pow(10, (logR - viewExp) * 0.68);
  }

  // ── 指针 & 悬浮详情框（鼠标移入卡片锁定不跑、整卡可点击跳转） ──
  let pointer = null;
  let hoveredIdx = -1;
  let hoverLabelIdx = -1;
  let hoverScope = false;
  let lockedIdx = -1;
  let pinnedIdx = -1;
  let targetExp = 0.38;
  let currentExp = 1.4; // 进页俯冲起始位置
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) currentExp = 0.38;

  scope.addEventListener("pointerenter", () => {
    hoverScope = true;
  });
  scope.addEventListener("pointerleave", () => {
    hoverScope = false;
    lockedIdx = -1;
  });
  scope.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const idx = lockedIdx >= 0 ? lockedIdx : (hoveredIdx >= 0 ? hoveredIdx : pinnedIdx);
    if (idx >= 0 && specimens[idx] && specimens[idx].item.url) {
      window.open(specimens[idx].item.url, "_blank", "noopener,noreferrer");
    }
  });

  window.addEventListener("pointermove", (e) => {
    pointer = [e.clientX, e.clientY];
  });
  window.addEventListener("pointerleave", () => {
    pointer = null;
    if (pinnedIdx < 0) hideScope();
  });

  cv.addEventListener("click", () => {
    if (hoveredIdx >= 0) {
      const sp = specimens[hoveredIdx];
      if (sp.item.url) {
        window.open(sp.item.url, "_blank", "noopener,noreferrer");
      } else {
        pinnedIdx = pinnedIdx === hoveredIdx ? -1 : hoveredIdx;
      }
    } else {
      pinnedIdx = -1;
      hideScope();
    }
  });

  let lastScopeIdx = -1;
  function updateScope(idx, sx, sy) {
    const sp = specimens[idx];
    if (!sp) return hideScope();
    // 只有切换了目标标本时才更新 DOM 内容，防止重绘导致点击丢失
    if (lastScopeIdx !== idx) {
      lastScopeIdx = idx;
      const d = langPack();
      const c = sp.item;
      scope.innerHTML = `
        <div class="cx-scope-card">
          <div class="cx-scope-cat">${c.category || ""}</div>
          <div class="cx-scope-title">${c.title || ""}</div>
          <p class="cx-scope-note">${c.note || ""}</p>
          <div class="cx-scope-meta">
            <span>${c.meta || ""}</span>
            ${c.url ? `<a href="${c.url}" target="_blank" rel="noopener noreferrer">${d.open}</a>` : ""}
          </div>
        </div>
      `;
    }
    if (!hoverScope) {
      const flipLeft = sx > window.innerWidth - 320;
      scope.classList.toggle("is-left", flipLeft);
      const clampedY = Math.max(100, Math.min(window.innerHeight - 100, sy));
      scope.style.transform = `translate(${sx.toFixed(1)}px, ${clampedY.toFixed(1)}px)`;
    }
    scope.classList.add("is-on");
  }

  function hideScope() {
    scope.classList.remove("is-on");
    lastScopeIdx = -1;
  }

  function onScroll() {
    const maxScroll = Math.max(1, page.offsetHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    targetExp = MIN_EXP + ratio * (MAX_EXP - MIN_EXP);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function updateScaleHud(exp) {
    const d = langPack();
    let best = d.scales[0];
    for (const sc of d.scales) {
      if (exp >= sc.exp - 0.35) best = sc;
    }
    if (scaleText) scaleText.textContent = `${best.tag} · ${best.name}`;
    const ratio = Math.min(1, Math.max(0, (exp - MIN_EXP) / (MAX_EXP - MIN_EXP)));
    if (railDot) railDot.style.top = `${ratio * 100}%`;
    const hintEl = document.getElementById("cxHint");
    if (hintEl) hintEl.style.opacity = ratio < 0.08 ? "0.7" : "0";
  }

  // ── 渲染循环 ──
  let start = -1;
  let last = 0;

  function render(now) {
    requestAnimationFrame(render);
    if (start < 0) start = now;
    if (now - last < 14) return;
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016;
    last = now;
    const t = reduce ? 0 : (now - start) / 1000;
    const intro = reduce ? 1 : Math.min(1, (now - start) / DIVE_MS);

    // 平滑跟踪滚动目标（带阻尼惯性）
    const lerp = 1 - Math.exp(-dt * 7.5);
    currentExp += (targetExp - currentExp) * lerp;
    updateScaleHud(currentExp);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const unit = Math.min(w, h);

    // 1. 中心元素原子核 & 近景壳层细环
    const coreR = Math.max(2.5, Math.min(24, radiusOf(-0.62, currentExp, unit)));
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 4.2);
    halo.addColorStop(0, `rgba(${curAccent}, 0.28)`);
    halo.addColorStop(0.5, `rgba(${curAccent}, 0.06)`);
    halo.addColorStop(1, `rgba(${curAccent}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 4.2, 0, TAU);
    ctx.fill();

    ctx.fillStyle = `rgba(${curAccent}, 0.9)`;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.2, coreR * 0.28), 0, TAU);
    ctx.fill();

    // 壳层细环（随主题）
    for (let s = 1; s <= curShellCount; s++) {
      const sr = radiusOf(-0.42 + s * 0.16, currentExp, unit);
      if (sr < 6 || sr > Math.max(w, h) * 1.1) continue;
      ctx.strokeStyle = `rgba(${curAccent}, 0.16)`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, sr, 0, TAU);
      ctx.stroke();
    }

    // 2. 六角晶格背景（在 1.3 ~ 2.7 尺度区间柔和显现）
    const latVis = Math.max(0, Math.min(1, 1 - Math.abs(currentExp - 2.0) / 0.85));
    if (latVis > 0.02) {
      const cellPx = radiusOf(1.68, currentExp, unit) * 0.42;
      ctx.fillStyle = `rgba(${curAccent}, ${(0.18 * latVis).toFixed(3)})`;
      for (const hp of hexPoints) {
        const px = cx + hp.x * cellPx;
        const py = cy + hp.y * cellPx;
        if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, TAU);
        ctx.fill();
      }
    }

    // 3. 刻度参考圈 & 地标标签
    rings.forEach((rg, i) => {
      if (!rg.scale) return;
      const r = radiusOf(rg.logR, currentExp, unit);
      const vis = r > 28 && r < Math.max(w, h) * 0.92;
      const alpha = vis ? Math.min(1, (r - 28) / 80) * Math.min(1, (Math.max(w, h) * 0.92 - r) / 140) * intro : 0;
      if (alpha > 0.02) {
        ctx.save();
        ctx.setLineDash([2, 5]);
        ctx.strokeStyle = `rgba(${INK}, ${(0.14 * alpha).toFixed(3)})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      const el = ringEls[i];
      if (el) {
        el.style.opacity = String((alpha * 0.85).toFixed(3));
        el.style.transform = `translate(${cx.toFixed(1)}px, ${(cy + r).toFixed(1)}px)`;
      }
    });

    // 4. 背景远景微粒（统一顺时针）
    for (const p of ambientNodes) {
      const r = radiusOf(p.logR, currentExp, unit);
      if (r < 12 || r > Math.max(w, h) * 0.95) continue;
      const a = p.angle + t * p.speed;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
      const rgb = p.accent ? curAccent : INK;
      ctx.fillStyle = `rgba(${rgb}, ${(p.alpha * intro).toFixed(3)})`;
      ctx.fillRect(px, py, p.size, p.size);
    }

    // 5. 绘制真实收藏标本节点 & 悬浮检测
    let near = -1;
    let bestD = NEAR_PX;
    const projected = specimens.map((sp, i) => {
      const r = radiusOf(sp.logR, currentExp, unit);
      const a = sp.angle + t * sp.speed;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      const onScreen = r > 14 && r < Math.max(w, h) * 0.85;
      if (pointer && onScreen) {
        const d = Math.hypot(pointer[0] - px, pointer[1] - py);
        if (d < bestD) {
          bestD = d;
          near = i;
        }
      }
      return { sp, r, px, py, onScreen };
    });

    if (hoverScope && lockedIdx >= 0) {
      hoveredIdx = lockedIdx;
    } else if (hoverLabelIdx >= 0) {
      hoveredIdx = hoverLabelIdx;
      lockedIdx = hoverLabelIdx;
    } else {
      hoveredIdx = near;
      if (near >= 0) lockedIdx = near;
    }
    cv.style.cursor = hoveredIdx >= 0 ? "pointer" : "default";

    projected.forEach((p, i) => {
      const { sp, r, px, py, onScreen } = p;
      const isActive = i === hoveredIdx || i === pinnedIdx;
      const alpha = onScreen ? Math.min(1, (r - 14) / 36) * intro : 0;

      // 细连接虚线到圆心（只在悬浮时微亮）
      if (isActive && alpha > 0.05) {
        ctx.save();
        ctx.strokeStyle = `rgba(${curAccent}, ${(0.28 * alpha).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.restore();
      }

      if (alpha > 0.02) {
        const gR = isActive ? 22 : 12;
        const gg = ctx.createRadialGradient(px, py, 0, px, py, gR);
        gg.addColorStop(0, `rgba(${curAccent}, ${((isActive ? 0.65 : 0.34) * alpha).toFixed(3)})`);
        gg.addColorStop(1, `rgba(${curAccent}, 0)`);
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(px, py, gR, 0, TAU);
        ctx.fill();

        ctx.fillStyle = isActive ? "#fff" : `rgba(${curAccent}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, isActive ? 4.2 : 3.2, 0, TAU);
        ctx.fill();
      }

      if (sp.el) {
        sp.el.style.opacity = String((alpha * (isActive ? 1 : 0.82)).toFixed(3));
        sp.el.style.transform = `translate(${(px + 12).toFixed(1)}px, ${(py - 7).toFixed(1)}px)`;
        sp.el.classList.toggle("is-active", isActive);
      }
    });

    const activeShow = hoverScope && lockedIdx >= 0 ? lockedIdx : (hoveredIdx >= 0 ? hoveredIdx : pinnedIdx);
    if (activeShow >= 0 && projected[activeShow]) {
      const p = projected[activeShow];
      updateScope(activeShow, p.px, p.py);
    } else {
      hideScope();
    }
  }

  window.addEventListener("periodic:theme", syncTheme);
  window.addEventListener("periodic:mode", syncTheme);
  window.addEventListener("periodic:lang", syncLang);
  requestAnimationFrame(render);
})();
