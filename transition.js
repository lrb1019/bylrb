/* 跨页丝滑「光点穿梭」转场引擎（transition.js v2）
   - 精确锚点重合（Match Cut）：实时读取目标页真实 DOM / 几何公式坐标
   - 极轻渲染（零 per-frame 渐变重建、落地即销毁 Canvas），杜绝跳转后卡顿 */
(() => {
  const KEY = "bylrb_jump";
  const TAU = Math.PI * 2;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  function getAccentRgb() {
    return getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "200, 169, 110";
  }

  function centerOf(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function getPageAnchor() {
    const p = location.pathname;
    const w = window.innerWidth;
    const h = window.innerHeight;

    // 1. 瞬态：精确重合顶部亮核圆点 .mo-dot.is-core
    if (p.endsWith("moments.html")) {
      return centerOf(document.querySelector(".mo-dot.is-core")) || { x: w < 760 ? 30 : w * 0.5, y: 260 };
    }
    // 2. 关于：精确重合「归于基态.」末尾主题色句号
    if (p.endsWith("about.html")) {
      return centerOf(document.querySelector(".af-top .af-dot")) || { x: w * 0.5, y: h * 0.5 };
    }
    // 3. 文章详情：精确重合光谱开场条左端
    if (p.endsWith("note.html")) {
      const bar = document.querySelector(".article-head .spectral-bar");
      if (bar) {
        const r = bar.getBoundingClientRect();
        if (r.width > 0) return { x: r.left, y: r.top + r.height * 0.5 };
      }
      return { x: Math.max(40, w * 0.5 - 320), y: 120 };
    }
    // 4. 作品：精确使用与 works.js 一致的螺旋起点公式
    if (p.endsWith("works.html")) {
      const INCLINE = 0.48;
      if (w >= h) {
        const rx = Math.min(w * 0.4, (h * 0.37) / INCLINE);
        return { x: w * 0.5 + 0.16 * rx, y: h * 0.52 };
      }
      const ry = Math.min(h * 0.32, (w * 0.42) / INCLINE);
      return { x: w * 0.5 + 0.16 * ry * INCLINE, y: h * 0.55 };
    }
    // 5. 手记：同心电子环中心 (0.78w, 0.36h)
    if (p.endsWith("notes.html")) return { x: w * 0.78, y: h * 0.36 };
    // 6. 收藏：中心核 (0.5w, 0.5h)
    if (p.endsWith("collection.html")) return { x: w * 0.5, y: h * 0.5 };
    // 7. 首页：优先追踪 atom.js 暴露的真实原子核圆心（不追移动的电子）
    if (window.__BYLRB_CORE && typeof window.__BYLRB_CORE.x === "number") {
      return window.__BYLRB_CORE;
    }
    return { x: w * 0.5, y: h * 0.44 };
  }

  function makeCanvas() {
    const cv = document.createElement("canvas");
    cv.id = "bylrbJumpCanvas";
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;will-change:transform;";
    document.body.appendChild(cv);
    return cv;
  }

  function sizeCanvas(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function quadPt(p0, cp, p1, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * cp.x + t * t * p1.x,
      y: u * u * p0.y + 2 * u * t * cp.y + t * t * p1.y
    };
  }

  // 轻量高帧率彗星（无 per-frame createRadialGradient，零卡顿）
  function drawComet(ctx, p0, cp, p1, t, rgb, alpha) {
    const tailSteps = 12;
    const tailSpan = 0.2;
    ctx.lineCap = "round";
    for (let i = 0; i < tailSteps; i++) {
      const k0 = Math.max(0, t - (i / tailSteps) * tailSpan);
      const k1 = Math.max(0, t - ((i + 1) / tailSteps) * tailSpan);
      if (k0 === k1) continue;
      const a = quadPt(p0, cp, p1, k0);
      const b = quadPt(p0, cp, p1, k1);
      const fade = (1 - i / tailSteps) * (1 - i / tailSteps);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(${rgb}, ${(0.7 * fade * alpha).toFixed(3)})`;
      ctx.lineWidth = 3.0 * (0.35 + 0.65 * fade);
      ctx.stroke();
    }

    const head = quadPt(p0, cp, p1, t);
    ctx.beginPath();
    ctx.arc(head.x, head.y, 13, 0, TAU);
    ctx.fillStyle = `rgba(${rgb}, ${(0.18 * alpha).toFixed(3)})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(head.x, head.y, 7.2, 0, TAU);
    ctx.fillStyle = `rgba(${rgb}, ${(0.38 * alpha).toFixed(3)})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(head.x, head.y, 3.4, 0, TAU);
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
    ctx.fill();
  }

  function playArrive() {
    let raw = null;
    try {
      raw = sessionStorage.getItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch (_) {}
    if (!raw) return;

    let info;
    try { info = JSON.parse(raw); } catch (_) { return; }
    if (!info || Date.now() - (info.ts || 0) > 4000) return;

    const start = {
      x: typeof info.x === "number" ? info.x : window.innerWidth * 0.5,
      y: typeof info.y === "number" ? info.y : 48
    };
    const cv = makeCanvas();
    const { ctx, w, h } = sizeCanvas(cv);
    const rgb = getAccentRgb();

    const main = document.querySelector("main") || document.body;
    main.style.opacity = "0";
    main.style.transition = "opacity 0.36s ease-out";
    requestAnimationFrame(() => {
      main.style.opacity = "1";
    });

    const FLY_MS = 380;
    const t0 = performance.now();

    function step(now) {
      const elapsed = now - t0;
      const k = Math.min(1, elapsed / FLY_MS);
      const ease = 1 - Math.pow(1 - k, 3);
      // 实时追踪真实锚点，防止首帧布局尚未就绪导致偏移
      const target = getPageAnchor();
      const dx = target.x - start.x;
      const dy = target.y - start.y;
      const cp = {
        x: (start.x + target.x) * 0.5 - dy * 0.14,
        y: (start.y + target.y) * 0.5 + dx * 0.06
      };

      ctx.clearRect(0, 0, w, h);
      const alpha = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
      drawComet(ctx, start, cp, target, ease, rgb, alpha);

      if (k < 1) {
        requestAnimationFrame(step);
      } else {
        cv.remove();
        main.style.transition = "";
        main.style.opacity = "";
      }
    }
    requestAnimationFrame(step);
  }

  let navigating = false;
  function launchTo(url, x, y) {
    if (navigating) return;
    navigating = true;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ x, y, ts: Date.now() }));
    } catch (_) {}

    const cv = makeCanvas();
    const { ctx, w, h } = sizeCanvas(cv);
    const rgb = getAccentRgb();

    const start = { x, y };
    const end = { x: w * 0.5, y: h * 0.44 };
    const cp = { x: (start.x + end.x) * 0.5, y: Math.min(start.y, end.y) - 42 };

    const nav = document.getElementById("orbNavDock");
    if (nav) nav.hidden = true;
    const curtain = document.getElementById("elCurtain") || document.getElementById("elementCurtain");
    if (curtain) curtain.hidden = true;

    const LEAVE_MS = 65;
    const t0 = performance.now();
    function step(now) {
      const k = Math.min(1, (now - t0) / LEAVE_MS);
      ctx.clearRect(0, 0, w, h);
      drawComet(ctx, start, cp, end, k * k * 0.65, rgb, 1);
      if (k < 1) {
        requestAnimationFrame(step);
      } else {
        location.href = url;
      }
    }
    requestAnimationFrame(step);
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || a.target === "_blank") return;
    if (/^https?:\/\//.test(href)) {
      try {
        if (new URL(href).origin !== location.origin) return;
      } catch (_) { return; }
    }
    const rect = a.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width * 0.5;
    const y = e.clientY || rect.top + rect.height * 0.5;
    e.preventDefault();
    launchTo(a.href, x, y);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", playArrive);
  } else {
    playArrive();
  }
})();
