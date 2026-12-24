/* 瞬态页（moments.html）：粒子径迹 / 电离尾迹
   - 借鉴 sora-to-ki 的正弦弧线彗星排版：最新一条为亮核，文字交错排在弯曲对侧不穿字
   - 贴合 Bylrb 元素世界观：主题色激发态粒子 + 渐宽电离微粒尾迹 + 无框极简正文 */
(() => {
  const page = document.getElementById("moPage");
  const cv = document.getElementById("moCanvas");
  const head = document.getElementById("moHead");
  const listEl = document.getElementById("moList");
  const dotsEl = document.getElementById("moDots");
  const endEl = document.getElementById("moEnd");
  if (!page || !cv || !listEl || !dotsEl) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  const data = window.PERIODIC_DATA || {};
  const moments = data.moments || [];
  const themes = data.themes || [];

  const TAU = Math.PI * 2;
  let INK = "244, 245, 247";
  const PERIOD = 1120;
  const NARROW_PX = 760;
  const GAP = 220;
  const GAP_NARROW = 185;
  const REVEAL_MS = 1050;
  const TINT_REACH = 0.22;

  const I18N_MO = {
    "zh-CN": {
      title: "瞬态",
      latin: "Moments",
      sub: "激发态里留下的电离径迹，最新的一条亮在最上方。",
      end: "更早的微光，已归于基态。"
    },
    "zh-TW": {
      title: "瞬態",
      latin: "Moments",
      sub: "激發態裡留下的電離徑跡，最新的一條亮在最上方。",
      end: "更早的微光，已歸於基態。"
    },
    en: {
      title: "Moments",
      latin: "Tracks",
      sub: "Brief ionization tracks left from excited states, newest at the core.",
      end: "Earlier flashes have settled back to ground state."
    }
  };

  let curAccent = "200, 169, 110";
  let tintTable = [];

  function parseRgb(str) {
    return str.split(",").map((x) => parseInt(x.trim(), 10) || 200);
  }
  function buildTintTable() {
    const a = parseRgb(curAccent);
    const b = parseRgb(INK);
    const steps = 16;
    tintTable = Array.from({ length: steps + 1 }, (_, i) => {
      const k = 0.42 + 0.58 * Math.sqrt(i / steps);
      return a.map((v, c) => Math.round(v + (b[c] - v) * k)).join(", ");
    });
  }
  function tinted(u) {
    const idx = Math.round(Math.min(1, Math.max(0, u / TINT_REACH)) * (tintTable.length - 1));
    return tintTable[idx] || INK;
  }

  function syncTheme() {
    const id = document.documentElement.dataset.element || (themes[0] && themes[0].id);
    const t = themes.find((x) => x.id === id) || themes[0];
    const isLight = document.documentElement.dataset.mode === "light";
    INK = isLight ? "17, 19, 24" : "244, 245, 247";
    curAccent = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || (t && t.accentRgb) || "200, 169, 110";
    buildTintTable();
  }
  syncTheme();

  function syncLang() {
    const code = document.documentElement.lang || "zh-CN";
    const d = I18N_MO[code] || I18N_MO["zh-CN"];
    const tEl = document.getElementById("moTitle");
    const lEl = document.getElementById("moLatin");
    const sEl = document.getElementById("moSub");
    if (tEl) tEl.textContent = d.title;
    if (lEl) lEl.textContent = d.latin;
    if (sEl) sEl.textContent = d.sub;
    if (endEl) endEl.textContent = d.end;
  }

  // ── 创建无框条目 + 对应节点圆点 ──
  let hoverIdx = -1;
  const postEls = moments.map((m, i) => {
    const li = document.createElement("li");
    li.className = `mo-post${i === 0 ? " is-core" : ""}`;
    const shortDate = (m.date || "").replace(/^(\d{4})-/, "$1.").replace("-", ".");
    li.innerHTML = `
      <div class="mo-post-head">
        <span class="mo-time">${shortDate}</span>
        ${m.mood ? `<span class="mo-mood">${m.mood}</span>` : ""}
      </div>
      <p class="mo-text">${m.text || ""}</p>
    `;
    li.addEventListener("pointerenter", () => { hoverIdx = i; });
    li.addEventListener("pointerleave", () => { hoverIdx = -1; });
    listEl.appendChild(li);
    return li;
  });

  const dotEls = moments.map((_, i) => {
    const d = document.createElement("span");
    d.className = `mo-dot${i === 0 ? " is-core" : ""}`;
    d.setAttribute("aria-hidden", "true");
    dotsEl.appendChild(d);
    return d;
  });

  syncLang();

  // ── 近似正态随机数 ──
  const gauss = () => {
    let u = 0;
    for (let k = 0; k < 4; k++) u += Math.random();
    return (u - 2) / 1.15;
  };

  // 电离微粒 & 核心光晕粒子
  const dust = Array.from({ length: 340 }, () => ({
    u: Math.pow(Math.random(), 0.85),
    side: gauss() * 0.52,
    j: Math.random(),
    spd: 0.012 + Math.random() * 0.02
  }));
  const coma = Array.from({ length: 90 }, () => ({
    u: Math.pow(Math.random(), 1.6),
    s: gauss() * 0.45,
    j: Math.random()
  }));
  const bgStars = Array.from({ length: 70 }, () => ({
    u: Math.random(),
    v: Math.random(),
    r: 0.4 + Math.random() * 0.85,
    a: 0.07 + Math.random() * 0.14
  }));

  // ── 布局计算（弧线左右摆动，文字放在弯曲对侧） ──
  let L = null;
  function arcX(y) {
    return L.cx + L.amp * Math.sin(((y - L.y0) / L.period) * TAU + L.phase);
  }
  function tailHalfWidth(y) {
    const u = Math.min(1, Math.max(0, (y - L.y0) / Math.max(1, L.yEnd - L.y0)));
    return 6 + (L.narrow ? 14 : 42) * Math.sqrt(u);
  }

  function layout() {
    const width = page.clientWidth;
    const narrow = width < NARROW_PX;
    const headBottom = head ? head.offsetTop + head.offsetHeight : 140;
    const y0 = headBottom + 86;
    const base = {
      cx: narrow ? 30 : width * 0.5,
      amp: narrow ? 16 : Math.min(width * 0.21, 300),
      y0,
      period: PERIOD,
      phase: 0.88,
      narrow
    };
    const xAt = (y) => base.cx + base.amp * Math.sin(((y - base.y0) / base.period) * TAU + base.phase);
    const sideAt = (y) => !narrow && xAt(y + 150) > xAt(y);
    const gap = narrow ? GAP_NARROW : GAP;

    const heights = postEls.map((el) => el.offsetHeight || 72);
    const posts = [];
    let y = y0;
    heights.forEach((h, i) => {
      posts.push({ y, left: sideAt(y) });
      if (i < heights.length - 1) y += Math.max(gap, h + 72);
    });
    const lastH = heights[heights.length - 1] || 72;
    const endY = y + lastH + 140;
    const totalH = Math.max(window.innerHeight + 40, endY + 180);

    L = { ...base, posts, endY, yEnd: totalH - 40, height: totalH };
    page.style.minHeight = `${totalH}px`;

    // 定位文字和圆点
    const edgeGap = narrow ? 28 : 42;
    posts.forEach((p, i) => {
      const el = postEls[i];
      const dot = dotEls[i];
      const x = xAt(p.y);
      el.classList.toggle("is-left", p.left);
      const pw = el.offsetWidth || 320;
      const lx = narrow
        ? x + edgeGap
        : p.left
          ? Math.max(24, x - edgeGap - pw)
          : Math.min(width - pw - 24, x + edgeGap);
      el.style.transform = `translate(${lx.toFixed(1)}px, ${(p.y - 16).toFixed(1)}px)`;
      dot.style.transform = `translate(${x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    });

    if (endEl) {
      const ex = xAt(endY);
      const eLeft = sideAt(endY);
      endEl.classList.toggle("is-left", eLeft);
      const ew = endEl.offsetWidth || 220;
      const elx = narrow ? ex + edgeGap : eLeft ? Math.max(24, ex - edgeGap - ew) : ex + edgeGap;
      endEl.style.transform = `translate(${elx.toFixed(1)}px, ${(endY - 10).toFixed(1)}px)`;
    }
  }

  // ── 渲染循环 ──
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let start = -1;
  let last = 0;

  function render(now) {
    requestAnimationFrame(render);
    if (!L) return;
    if (start < 0) start = now;
    if (now - last < 14) return;
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016;
    last = now;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 极淡背景微尘
    for (const s of bgStars) {
      ctx.fillStyle = `rgba(${INK}, ${s.a})`;
      ctx.fillRect(s.u * w, s.v * h, s.r, s.r);
    }

    const rect = page.getBoundingClientRect();
    const ox = rect.left;
    const oy = rect.top;
    const elapsed = now - start;
    const revealProg = reduce ? 1 : Math.min(1, easeOut(Math.min(1, elapsed / REVEAL_MS)));
    const revealY = L.y0 + (L.yEnd - L.y0) * revealProg;
    const hoverY = hoverIdx >= 0 && L.posts[hoverIdx] ? L.posts[hoverIdx].y : null;

    // 1. 中心细径迹弧线（极淡主题色 → 墨白）
    const steps = 160;
    const maxY = Math.min(revealY, L.yEnd);
    if (maxY > L.y0) {
      ctx.lineWidth = 0.9;
      for (let i = 0; i < steps; i++) {
        const y1 = L.y0 + ((maxY - L.y0) * i) / steps;
        const y2 = L.y0 + ((maxY - L.y0) * (i + 1)) / steps;
        const sy1 = oy + y1;
        const sy2 = oy + y2;
        if (sy2 < -40 || sy1 > h + 40) continue;
        const u = (y1 - L.y0) / Math.max(1, L.yEnd - L.y0);
        const rgb = tinted(u);
        const a = (0.34 - u * 0.24) * (1 - u * 0.3);
        ctx.strokeStyle = `rgba(${rgb}, ${Math.max(0.05, a).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ox + arcX(y1), sy1);
        ctx.lineTo(ox + arcX(y2), sy2);
        ctx.stroke();
      }
    }

    // 2. 沿径迹向下飘散的电离微粒
    for (const p of dust) {
      if (!reduce) {
        p.u += dt * p.spd;
        if (p.u > 1) p.u = Math.random() * 0.04;
      }
      const py = L.y0 + p.u * (L.yEnd - L.y0);
      if (py > revealY) continue;
      const sy = oy + py;
      if (sy < -20 || sy > h + 20) continue;
      const spread = tailHalfWidth(py);
      const sx = ox + arcX(py) + p.side * spread;
      let boost = 0;
      if (hoverY !== null) {
        const dist = Math.abs(py - hoverY);
        if (dist < 130) boost = (1 - dist / 130) * 0.45;
      }
      const rgb = tinted(p.u);
      const a = Math.min(0.85, (0.12 + 0.34 * p.j * (1 - p.u * 0.72)) + boost);
      const sz = 0.9 + p.j * 1.15 + boost * 0.9;
      ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
      ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
    }

    // 3. 顶部核心激发态粒子（亮核 + 柔和尾发）
    const hx = ox + arcX(L.y0);
    const hy = oy + L.y0;
    if (hy > -120 && hy < h + 120) {
      for (const c of coma) {
        const cy = L.y0 + c.u * 110;
        const spread = 5 + Math.sqrt(c.u) * 26;
        const sx = ox + arcX(cy) + c.s * spread;
        const sy = oy + cy;
        const a = (1 - c.u) * (0.25 + 0.45 * c.j) * revealProg;
        ctx.fillStyle = `rgba(${curAccent}, ${a.toFixed(3)})`;
        ctx.fillRect(sx, sy, 1.35, 1.35);
      }

      const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 34);
      glow.addColorStop(0, `rgba(${curAccent}, 0.55)`);
      glow.addColorStop(0.35, `rgba(${curAccent}, 0.16)`);
      glow.addColorStop(1, `rgba(${curAccent}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hx, hy, 34, 0, TAU);
      ctx.fill();

      ctx.fillStyle = `rgba(${curAccent}, 0.95)`;
      ctx.beginPath();
      ctx.arc(hx, hy, 3.8, 0, TAU);
      ctx.fill();
    }

    // 4. 径迹长到对应节点才显示文字与圆点
    L.posts.forEach((p, i) => {
      const shown = p.y <= revealY + 12;
      postEls[i].classList.toggle("is-shown", shown);
      postEls[i].classList.toggle("is-active", i === hoverIdx);
      dotEls[i].classList.toggle("is-shown", shown);
      dotEls[i].classList.toggle("is-active", i === hoverIdx);
    });
    if (endEl) endEl.classList.toggle("is-shown", L.endY <= revealY + 24);
  }

  window.addEventListener("resize", layout);
  window.addEventListener("periodic:theme", syncTheme);
  window.addEventListener("periodic:mode", syncTheme);
  window.addEventListener("periodic:lang", () => {
    syncLang();
    layout();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(layout);
  }
  layout();
  requestAnimationFrame(render);
})();
