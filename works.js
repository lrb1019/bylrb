/* 作品页（works.html）：全屏无框的「螺旋合成链」
   - 借鉴 sora-to-ki 的倾斜螺旋航线、笔尖生长动效、符号→立体展开与极简径向文字
   - 贴合 Bylrb 化学元素体系：中心主原子 + 成键配体原子 + 元素壳层细环 + 统一顺时针运转 */
(() => {
  const stage = document.getElementById("wkSpiral");
  const cv = document.getElementById("wkCanvas");
  const labelsList = document.getElementById("wkLabels");
  if (!stage || !cv || !labelsList) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  const data = window.PERIODIC_DATA || {};
  const rawWorks = data.works || [];
  const themes = data.themes || [];

  const TAU = Math.PI * 2;
  const INCLINE = 0.48;
  const STEP = 1.45;
  const AHEAD = 2.4;
  const NEAR_PX = 76;
  const GROW_S = 2.2;
  const SETTLE_S = 0.9;
  const PEN_TAIL = 0.85;
  let INK = "244, 245, 247";

  const I18N_WK = {
    "zh-CN": {
      title: "作品",
      latin: "Works",
      sub: "从基态出发，沿时间向外键合成的一条螺旋。",
      pending: "待合成",
      legend: [
        "核 主作品",
        "键 技术组成",
        "环 元素壳层",
        "虚点 未完待续",
        "悬浮展开立体结构"
      ]
    },
    "zh-TW": {
      title: "作品",
      latin: "Works",
      sub: "從基態出發，沿時間向外鍵合成的一條螺旋。",
      pending: "待合成",
      legend: [
        "核 主作品",
        "鍵 技術組成",
        "環 元素殼層",
        "虛點 未完待續",
        "懸浮展開立體結構"
      ]
    },
    en: {
      title: "Works",
      latin: "Compounds",
      sub: "A spiral bonded outward from ground state along time.",
      pending: "Planned",
      legend: [
        "Core Work",
        "Bonds Stack",
        "Rings Element shells",
        "Dots Upcoming",
        "Hover to expand 3D"
      ]
    }
  };

  let curAccent = "200, 169, 110";
  let curBg = "#08080a";
  let curShellCount = 2;

  function syncTheme() {
    const id = document.documentElement.dataset.element || (themes[0] && themes[0].id);
    const t = themes.find((x) => x.id === id) || themes[0];
    const isLight = document.documentElement.dataset.mode === "light";
    INK = isLight ? "17, 19, 24" : "244, 245, 247";
    if (t) {
      curAccent = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || t.accentRgb || "200, 169, 110";
      curBg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || (isLight ? "#f5f3ee" : (t.bg || "#08080a"));
      curShellCount = Array.isArray(t.shells) ? Math.min(4, Math.max(2, t.shells.length)) : 2;
    }
  }
  syncTheme();

  function syncLang() {
    const code = document.documentElement.lang || "zh-CN";
    const d = I18N_WK[code] || I18N_WK["zh-CN"];
    const tEl = document.getElementById("wkTitle");
    const lEl = document.getElementById("wkLatin");
    const sEl = document.getElementById("wkSub");
    const legEl = document.getElementById("wkLegend");
    if (tEl) tEl.textContent = d.title;
    if (lEl) lEl.textContent = d.latin;
    if (sEl) sEl.textContent = d.sub;
    if (legEl) legEl.innerHTML = d.legend.map((item) => `<li>${item}</li>`).join("");
  }
  syncLang();

  // ── 确定性伪随机（刷新不跳位置） ──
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

  // ── 3D 工具与球面斐波那契点阵 ──
  const LIGHT = (() => {
    const v = [-0.55, 0.5, 0.67];
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  })();
  const SPHERE = Array.from({ length: 520 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 520;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963229728653;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  function rot3(tilt, roll, spin, x0, y0, z0) {
    const cs = Math.cos(spin);
    const sn = Math.sin(spin);
    let x = x0 * cs + z0 * sn;
    let y = y0;
    let z = -x0 * sn + z0 * cs;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    [y, z] = [y * ct - z * st, y * st + z * ct];
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    [x, y] = [x * cr - y * sr, x * sr + y * cr];
    return [x, y, z];
  }
  const lit3 = (x, y, z) => Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
  const smooth = (a, b, x) => {
    const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function dashForPart(part) {
    const p = part.toLowerCase();
    if (/html|js|ts|script/.test(p)) return [];
    if (/css|style/.test(p)) return [1.5, 2.2];
    if (/canvas|grid|auto|inspect/.test(p)) return [4, 2.5];
    if (/tbd|待/.test(p)) return [1, 3.5];
    return [3, 2];
  }

  // ── 解析作品数据 → 分子簇模型 ──
  const molecules = rawWorks.map((w, i) => {
    const seed = hashStr(`${w.title}-${i}`);
    const rnd = seeded(seed);
    const rawParts = (w.formula || "TBD")
      .split("·")
      .map((s) => s.trim())
      .filter(Boolean);
    const isPlanned = !w.url || w.status === "筹备中" || w.formula === "TBD";
    const size = isPlanned ? 0.56 : Math.min(1, 0.68 + rawParts.length * 0.08);
    const ligands = rawParts.map((name, k) => {
      const ringR = 1.65 + (k % 2) * 0.42 + rnd() * 0.14;
      const doubleBond = /[₂₃₄234]/.test(name);
      return {
        name,
        r: ringR,
        phase: seed * TAU + (k * TAU) / Math.max(1, rawParts.length),
        speed: isPlanned ? 0.18 : 0.34 / Math.sqrt(ringR),
        incl: (rnd() - 0.5) * (k === 0 ? 0.25 : 0.82),
        atomSize: doubleBond ? 3.2 : 2.3,
        doubleBond,
        dash: dashForPart(name)
      };
    });
    const maxR = ligands.reduce((m, l) => Math.max(m, l.r), 1.6);
    return {
      w,
      isPlanned,
      size,
      tilt: 0.26 + rnd() * 0.42,
      roll: (rnd() - 0.5) * 0.48,
      spinSpeed: isPlanned ? 0.08 : 0.18 + (i === rawWorks.length - 1 ? 0.08 : 0),
      ligands,
      span: Math.max(maxR + 0.35, 2.0),
      open: 0
    };
  });

  // ── 创建 DOM 标签（常态只显示 作品名 + 年份，悬浮才浮现简介与分子式） ──
  const labelEls = molecules.map((m, i) => {
    const li = document.createElement("li");
    li.className = "wk-label";
    if (m.isPlanned) li.classList.add("is-planned");
    const statusDot = m.w.status === "进行中" ? `<em class="wk-live"></em>` : "";
    const metaText = m.w.formula && m.w.formula !== "TBD" ? `${m.w.formula} · ${m.w.status}` : m.w.status;
    const inner = `
      <span class="wk-name">${m.w.title}${statusDot}</span>
      <span class="wk-year">${m.w.year || ""}</span>
      <span class="wk-what">${m.w.desc || ""}<span class="wk-formula">${metaText}</span></span>
    `;
    let interactive;
    if (m.w.url) {
      interactive = document.createElement("a");
      interactive.href = m.w.url;
      if (/^https?:/.test(m.w.url)) {
        interactive.target = "_blank";
        interactive.rel = "noopener noreferrer";
      }
      interactive.innerHTML = inner;
    } else {
      interactive = document.createElement("span");
      interactive.innerHTML = inner;
    }
    interactive.addEventListener("focus", () => { focusIdx = i; });
    interactive.addEventListener("blur", () => { focusIdx = -1; });
    interactive.addEventListener("pointerenter", () => { focusIdx = i; });
    interactive.addEventListener("pointerleave", () => { focusIdx = -1; });
    li.appendChild(interactive);
    labelsList.appendChild(li);
    return li;
  });

  // ── 螺旋几何 & 流动微粒 ──
  const n = molecules.length;
  const tLast = Math.max(0, n - 1) * STEP;
  const flow = Array.from({ length: 240 }, () => ({
    th: Math.random() * (tLast + AHEAD),
    off: (Math.random() - 0.5) * 2,
    j: Math.random()
  }));

  // 极淡背景微星点（保持深黑底干净通透）
  const bgDust = Array.from({ length: 90 }, () => ({
    u: Math.random(),
    v: Math.random(),
    r: 0.4 + Math.random() * 0.9,
    a: 0.08 + Math.random() * 0.16
  }));

  function frameOf(w, h) {
    if (w >= h) {
      const rx = Math.min(w * 0.4, (h * 0.37) / INCLINE);
      return { cx: w / 2, cy: h * 0.52, rx, ry: rx * INCLINE };
    }
    const ry = Math.min(h * 0.32, (w * 0.42) / INCLINE);
    return { cx: w / 2, cy: h * 0.55, rx: ry * INCLINE, ry };
  }

  function makePlacer(w, h, t) {
    const { cx, cy, rx, ry } = frameOf(w, h);
    // 统一顺时针缓慢旋转
    const spin = t * 0.022;
    return (th, off = 0) => {
      const r = 0.16 + (0.84 * th) / (tLast + AHEAD);
      const a = th + spin;
      return [cx + Math.cos(a) * (r * rx + off), cy + Math.sin(a) * (r * ry + off * 0.78)];
    };
  }

  function ligandPos(l, t, pace) {
    // 统一顺时针：Canvas Y 轴向下，角度递增即为顺时针
    const a = l.phase + t * l.speed * pace;
    const s = Math.sin(a) * l.r;
    return [Math.cos(a) * l.r, s * Math.sin(l.incl), s * Math.cos(l.incl)];
  }

  function baseRadius(m, unit) {
    return (10 + 13 * m.size) * Math.max(0.82, Math.min(1.22, unit / 920));
  }

  // 绘制单个分子/原子簇：平面符号 ↔ 3D 展开平滑混合
  function drawMolecule(x, y, rc, m, t, appear, isLit, k) {
    if (appear <= 0.01) return rc * m.span;
    const S = rc * (1 + k * 1.45);
    const spin = t * m.spinSpeed * (1 + k * 0.7);
    const alpha = appear;
    const hidden = (px, py, pz) => pz < 0 && px * px + py * py < 1;

    // 展开时极克制的主题光晕（只在悬浮态柔和浮现）
    if (k > 0.02) {
      const haloR = S * 2.45;
      const g = ctx.createRadialGradient(x, y, 0, x, y, haloR);
      g.addColorStop(0, `rgba(${curAccent}, ${(0.12 * k * alpha).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(${curAccent}, ${(0.04 * k * alpha).toFixed(3)})`);
      g.addColorStop(1, `rgba(${curAccent}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, TAU);
      ctx.fill();
    }

    // 元素壳层细环（环数跟随当前元素主题）
    const drawRings = (front) => {
      const rings = m.isPlanned ? 1 : curShellCount;
      for (let ri = 0; ri < rings; ri++) {
        const rr = 1.42 + ri * 0.34;
        const rTilt = m.tilt + (ri % 2 === 0 ? 0.14 : -0.22);
        const rRoll = m.roll + ri * 0.36;
        ctx.save();
        ctx.lineWidth = front ? 0.75 : 0.55;
        if (m.isPlanned) ctx.setLineDash([2, 4]);
        ctx.strokeStyle = isLit
          ? `rgba(${curAccent}, ${((front ? 0.38 : 0.18) * alpha).toFixed(3)})`
          : `rgba(${INK}, ${((front ? 0.16 : 0.08) * alpha).toFixed(3)})`;
        ctx.beginPath();
        let pen = false;
        for (let s = 0; s <= 72; s++) {
          const th = (s / 72) * TAU;
          const [px, py, pz] = rot3(rTilt, rRoll, 0, Math.cos(th) * rr, 0, Math.sin(th) * rr);
          if ((pz >= 0) !== front || hidden(px, py, pz)) {
            pen = false;
            continue;
          }
          const sx = x + px * S;
          const sy = y + py * S;
          if (pen) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
          pen = true;
        }
        ctx.stroke();
        ctx.restore();
      }
    };

    // 成键线 + 配体小原子
    const drawLigands = (front) => {
      const pace = 1.45 + (1 - k) * 0.8;
      m.ligands.forEach((l, li) => {
        const [lx, ly, lz] = ligandPos(l, t, pace);
        const [px, py, pz] = rot3(m.tilt, m.roll, 0, lx, ly, lz);
        if ((pz >= 0) !== front || hidden(px, py, pz)) return;
        const ax = x + px * S;
        const ay = y + py * S;
        const len = Math.hypot(px, py) || 1;
        const startX = x + (px / len) * (S * 0.92);
        const startY = y + (py / len) * (S * 0.92);

        // 化学键连线
        ctx.save();
        ctx.lineWidth = l.doubleBond ? 0.85 : 0.7;
        ctx.setLineDash(l.dash);
        const bondColor = isLit && li === 0 ? curAccent : INK;
        ctx.strokeStyle = `rgba(${bondColor}, ${((front ? 0.34 : 0.16) * (0.65 + k * 0.35) * alpha).toFixed(3)})`;
        if (l.doubleBond) {
          const nx = (-py / len) * 1.9;
          const ny = (px / len) * 1.9;
          ctx.beginPath();
          ctx.moveTo(startX + nx, startY + ny);
          ctx.lineTo(ax + nx, ay + ny);
          ctx.moveTo(startX - nx, startY - ny);
          ctx.lineTo(ax - nx, ay - ny);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(ax, ay);
          ctx.stroke();
        }
        ctx.restore();

        // 配体小原子
        const isPrimary = isLit && li === 0;
        const dotR = l.atomSize * (0.85 + k * 0.32);
        if (isPrimary) {
          const gg = ctx.createRadialGradient(ax, ay, 0, ax, ay, dotR * 3.6);
          gg.addColorStop(0, `rgba(${curAccent}, ${(0.65 * alpha).toFixed(3)})`);
          gg.addColorStop(1, `rgba(${curAccent}, 0)`);
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(ax, ay, dotR * 3.6, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = isPrimary
          ? `rgba(${curAccent}, ${alpha.toFixed(3)})`
          : `rgba(${INK}, ${((front ? 0.84 : 0.4) * alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ax, ay, dotR, 0, TAU);
        ctx.fill();
      });
    };

    drawRings(false);
    drawLigands(false);

    // 中心主原子（暗底遮挡后方线条）
    ctx.fillStyle = curBg;
    ctx.beginPath();
    ctx.arc(x, y, S, 0, TAU);
    ctx.fill();

    // 常态：克制的线画圆 + 内圈极淡晶格弧
    const lineAlpha = (1 - k * 0.55) * alpha;
    if (lineAlpha > 0.02) {
      ctx.save();
      if (m.isPlanned) ctx.setLineDash([2.5, 3.5]);
      ctx.lineWidth = isLit ? 1.05 : 0.85;
      ctx.strokeStyle = isLit
        ? `rgba(${curAccent}, ${(0.85 * lineAlpha).toFixed(3)})`
        : `rgba(${INK}, ${(0.68 * lineAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, S, 0, TAU);
      ctx.stroke();
      ctx.restore();

      // 内层原子核小点 + 极淡内圈
      ctx.strokeStyle = `rgba(${INK}, ${(0.18 * lineAlpha).toFixed(3)})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(x, y, S * 0.48, 0, TAU);
      ctx.stroke();

      ctx.fillStyle = isLit
        ? `rgba(${curAccent}, ${(0.9 * lineAlpha).toFixed(3)})`
        : `rgba(${INK}, ${(0.72 * lineAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.8, S * 0.16), 0, TAU);
      ctx.fill();
    }

    // 悬浮展开：3D 点阵球面（亮面密、暗面疏）
    if (k > 0.03) {
      ctx.strokeStyle = `rgba(${isLit ? curAccent : INK}, ${(0.28 * k * alpha).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(x, y, S, 0, TAU);
      ctx.stroke();

      for (let i = 0; i < SPHERE.length; i++) {
        const p = SPHERE[i];
        const [px, py, pz] = rot3(m.tilt, m.roll, spin, p[0], p[1], p[2]);
        if (pz <= 0) continue;
        const l = lit3(px, -py, pz);
        if ((i * 0.618034) % 1 > 0.14 + l * 0.88) continue;
        const ds = (0.75 + l * 1.15) * (0.7 + k * 0.3);
        const dotColor = l > 0.68 && isLit ? curAccent : INK;
        ctx.fillStyle = `rgba(${dotColor}, ${((0.26 + l * 0.68) * k * alpha).toFixed(3)})`;
        ctx.fillRect(x + px * S - ds / 2, y + py * S - ds / 2, ds, ds);
      }
    }

    drawRings(true);
    drawLigands(true);

    return S * m.span;
  }

  // ── 指针 & 主循环 ──
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pointer = null;
  let focusIdx = -1;
  let start = -1;
  let last = 0;

  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    pointer = [e.clientX - r.left, e.clientY - r.top];
  });
  stage.addEventListener("pointerleave", () => {
    pointer = null;
  });

  function render(now) {
    requestAnimationFrame(render);
    if (start < 0) start = now;
    if (now - last < 14) return;
    const dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016;
    last = now;
    const t = reduce ? 0 : (now - start) / 1000;
    const grow = reduce ? 1 : Math.min(1, easeOut(Math.min(1, t / GROW_S)));
    const settle = reduce ? 1 : Math.min(1, Math.max(0, (t - GROW_S) / SETTLE_S));

    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 极淡深空尘点
    for (const s of bgDust) {
      ctx.fillStyle = `rgba(${INK}, ${s.a})`;
      ctx.fillRect(s.u * w, s.v * h, s.r, s.r);
    }

    const P = makePlacer(w, h, t);
    const { cx, cy } = frameOf(w, h);
    const reach = tLast * grow;

    // 1. 螺旋实线（从中心起点向最新作品延伸）
    if (reach > 0.01) {
      ctx.strokeStyle = `rgba(${INK}, 0.24)`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (let k = 0; k <= 320; k++) {
        const [x, y] = P((k / 320) * reach);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 2. 未来虚点（待合成）
    if (grow >= 0.92) {
      const fFade = smooth(0.92, 1, grow);
      for (let th = tLast; th < tLast + AHEAD; th += 0.045) {
        const [x, y] = P(th);
        const fade = (1 - (th - tLast) / AHEAD) * fFade;
        ctx.fillStyle = `rgba(${INK}, ${(0.22 * fade).toFixed(3)})`;
        ctx.fillRect(x, y, 1.35, 1.35);
      }
    }

    // 3. 沿螺旋向外流动的微粒
    for (const p of flow) {
      p.th += dt * (0.1 + 0.09 * p.j);
      if (p.th > tLast + AHEAD) p.th = Math.random() * 0.35;
      if (p.th > reach + 0.35) continue;
      const [x, y] = P(p.th, p.off * 8);
      const a = 0.1 + 0.28 * p.j * (1 - p.th / (tLast + AHEAD));
      ctx.fillStyle = `rgba(${INK}, ${a.toFixed(3)})`;
      ctx.fillRect(x, y, 1.35, 1.35);
    }

    // 4. 进页笔尖光点 + 渐亮短尾
    const pen = grow < 1 ? 1 : 1 - settle;
    if (grow > 0 && pen > 0.01) {
      const tail = Math.max(0, reach - PEN_TAIL);
      for (let k = 1; k <= 26; k++) {
        const [x0, y0] = P(tail + ((k - 1) / 26) * (reach - tail));
        const [x1, y1] = P(tail + (k / 26) * (reach - tail));
        ctx.strokeStyle = `rgba(${curAccent}, ${(0.62 * Math.pow(k / 26, 2) * pen).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      const [px, py] = P(reach);
      const gg = ctx.createRadialGradient(px, py, 0, px, py, 14);
      gg.addColorStop(0, `rgba(${curAccent}, ${(0.68 * pen).toFixed(3)})`);
      gg.addColorStop(1, `rgba(${curAccent}, 0)`);
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, TAU);
      ctx.fill();

      ctx.fillStyle = `rgba(${curAccent}, ${pen.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, TAU);
      ctx.fill();
    }

    // 5. 最近悬停判定
    let near = focusIdx;
    if (near < 0 && pointer) {
      let best = NEAR_PX;
      molecules.forEach((_, i) => {
        const [x, y] = P(i * STEP);
        const d = Math.hypot(pointer[0] - x, pointer[1] - y);
        if (d < best) {
          best = d;
          near = i;
        }
      });
    }

    // 6. 绘制所有分子节点
    const unit = Math.min(w, h);
    const placed = molecules.map((m, i) => {
      const [x, y] = P(i * STEP);
      const appear = Math.min(1, Math.max(0, (reach - i * STEP) / 0.55 + 1));
      const isOn = i === near;
      const isLit = isOn || (near < 0 && i === n - 1 && grow >= 1);
      m.open += ((isOn ? 1 : 0) - m.open) * Math.min(1, dt * 7);
      const k = m.open * m.open * (3 - 2 * m.open);
      const dimOthers = near >= 0 && !isOn ? 0.36 : 1;
      const rc = baseRadius(m, unit);
      const reachOut = drawMolecule(x, y, rc, m, t, appear * dimOthers, isLit, k);
      return { x, y, reach: reachOut + 12, appear };
    });

    // 7. 径向排布文字标签（先一次性读尺寸，再写位置，避免抖动重排）
    const sizes = labelEls.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
    placed.forEach((p, i) => {
      const el = labelEls[i];
      const sz = sizes[i];
      if (!el || !sz) return;
      const dx = p.x - cx;
      const dy = p.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const right = dx >= 0;
      let lx = p.x + (dx / d) * p.reach + (right ? 0 : -sz.w);
      let ly = p.y + (dy / d) * p.reach - sz.h / 2;
      if (i === 0) {
        lx = p.x - sz.w / 2;
        ly = p.y - p.reach - sz.h - 2;
      }
      lx = Math.max(18, Math.min(w - sz.w - 18, lx));
      ly = Math.max(76, Math.min(h - sz.h - 46, ly));
      el.classList.toggle("is-left", i !== 0 && !right);
      el.classList.toggle("is-on", i === near);
      el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
      el.style.opacity = String((p.appear * (near < 0 || i === near ? 1 : 0.34)).toFixed(3));
    });
  }

  window.addEventListener("periodic:theme", syncTheme);
  window.addEventListener("periodic:mode", syncTheme);
  window.addEventListener("periodic:lang", syncLang);
  requestAnimationFrame(render);
})();
