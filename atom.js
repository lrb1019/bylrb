(() => {
  const data = window.PERIODIC_DATA;
  const orbitals = data.orbitals; // 5 个主板块
  const canvas = document.getElementById("atomCanvas");
  const ctx = canvas.getContext("2d");

  const labelsEl = document.getElementById("orbitalLabels");
  const focusCard = document.getElementById("focusCard");
  const focusSymbol = document.getElementById("focusSymbol");
  const focusZh = document.getElementById("focusZh");
  const focusEn = document.getElementById("focusEn");
  const focusDesc = document.getElementById("focusDesc");
  const focusCount = document.getElementById("focusCount");
  const focusEnterBtn = document.getElementById("focusEnterBtn");
  const physSym = document.getElementById("physSym");
  const physNucleus = document.getElementById("physNucleus");
  const physConfig = document.getElementById("physConfig");
  const physShells = document.getElementById("physShells");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let activeIndex = 0;
  let phase = 0;
  let wheelLock = 0;
  let touchStartX = null;
  let currentTheme = window.PERIODIC_THEME.loadTheme();
  let lastBoundPositions = [];

  // 坍缩转场状态
  let collapsing = false;
  let collapseProgress = 0;
  let collapseTarget = { x: 0, y: 0 };
  let collapseUrl = null;

  // 闲置提示
  let userInteracted = false;
  let idleTimer = null;

  // 根据每个元素预先精确设计好的 bindings 把 5 大板块分散挂载到不同真实壳层
  function buildBoundElectrons(theme) {
    const shells = theme.shells || [2, 4];
    const total = shells.reduce((sum, n) => sum + n, 0);
    const bindMap = new Map();

    if (theme.bindings) {
      orbitals.forEach((orb, idx) => {
        const pair = theme.bindings[orb.id];
        if (pair && pair.length === 2) {
          bindMap.set(`${pair[0]}-${pair[1]}`, idx);
        }
      });
    }

    return { shells, bindMap, total, activeCount: bindMap.size };
  }

  let atomStructure = buildBoundElectrons(currentTheme);

  function updatePhysicsReadout(theme) {
    if (!theme || !physSym) return;
    const massNum = Math.round(parseFloat(theme.mass || theme.z * 2));
    physSym.textContent = `${theme.symbol}-${massNum}`;
    physNucleus.textContent = `${theme.z}p⁺ ${theme.n ?? theme.z}n⁰`;
    physConfig.textContent = theme.config || "";
    physShells.textContent = `[${(theme.shells || []).join(", ")}] · ${atomStructure.activeCount}/${atomStructure.total} 激活`;
  }

  // 紧凑精密核子布局（小巧科学图谱风格，不再是一大坨泡泡）
  function buildNucleons(theme) {
    const pCount = theme.z || 6;
    const nCount = theme.n || 6;
    const total = Math.min(24, pCount + nCount);
    return Array.from({ length: total }, (_, i) => {
      // 紧致球面黄金螺旋采样
      const r = Math.cbrt((i + 0.5) / total);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / total);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        isProton: i % 2 === 0
      };
    });
  }

  let nucleons = buildNucleons(currentTheme);
  updatePhysicsReadout(currentTheme);

  window.addEventListener("periodic:theme", (e) => {
    currentTheme = e.detail;
    atomStructure = buildBoundElectrons(currentTheme);
    nucleons = buildNucleons(currentTheme);
    updatePhysicsReadout(currentTheme);
  });

  // 多层量子云室微尘粒子（远层细尘 + 中层浮粒 + 极少量呼吸亮粒子）
  const dust = Array.from({ length: 420 }, (_, i) => {
    const tier = i % 37 === 0 ? 2 : i % 5 === 0 ? 1 : 0;
    return {
      x: Math.random(),
      y: Math.random(),
      r: tier === 2 ? Math.random() * 1.35 + 0.85 : tier === 1 ? Math.random() * 0.9 + 0.45 : Math.random() * 0.55 + 0.2,
      a: tier === 2 ? Math.random() * 0.36 + 0.32 : tier === 1 ? Math.random() * 0.22 + 0.12 : Math.random() * 0.16 + 0.05,
      speed: Math.random() * 0.6 + 0.18,
      p: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.000018,
      driftY: (Math.random() - 0.5) * 0.000012
    };
  });

  function getCountText(orb) {
    if (orb.id === "notes") return `${data.notes.length} 篇手记`;
    if (orb.id === "moments") return `${data.moments.length} 条瞬态`;
    if (orb.id === "works") return `${data.works.length} 个作品`;
    if (orb.id === "collection") return `${data.collections.length} 件标本`;
    return "Now · 档案";
  }

  // 对齐 sora-to-ki HomeOrbit.tsx 的真实交互参数
  const NEAR_PX = 72;
  const IDLE_HINT_MS = 2200;
  const HINT_MS = 4000;

  let mouseX = -9999;
  let mouseY = -9999;
  let lastInput = performance.now();
  let hintStart = performance.now();
  let displayedIdx = -1;
  let hoverIdx = -1;
  let cardAlpha = 0; // 由 JS 逐帧平滑驱动 opacity，完全不用 CSS transition

  window.addEventListener(
    "mousemove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      lastInput = performance.now();
    },
    { passive: true }
  );
  window.addEventListener("mouseleave", () => {
    mouseX = -9999;
    mouseY = -9999;
  });

  // 对齐 orbitLabels.ts 的 outward()：字卡永远沿“远离原子核”的外侧方向连续伸展，绝不跳边
  function positionCardOutward(pos) {
    if (!pos) return;
    const cx = width * 0.5;
    const cy = height * 0.44;
    const dx = pos.x - cx;
    const dy = (pos.y - cy) * 2.1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const fx = 0.5 - 0.5 * ux;
    const fy = 0.5 - 0.5 * uy;
    const w = 260;
    const h = 114;
    const x = Math.max(20, Math.min(width - w - 20, pos.x + ux * 36 - w * fx));
    const y = Math.max(82, Math.min(height - h - 24, pos.y + uy * 28 - h * fy));
    focusCard.style.left = `${x}px`;
    focusCard.style.top = `${y}px`;
    focusCard.style.textAlign = fx > 0.65 ? "right" : fx < 0.35 ? "left" : "center";
  }

  function ensureCardContent(idx) {
    if (idx === displayedIdx) return;
    displayedIdx = idx;
    activeIndex = idx;
    updateFocusCard(idx);
  }

  const buttons = orbitals.map((orb, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "orbit-btn";
    btn.innerHTML = `<span class="orbit-btn-en">${orb.labelEn}</span>`;
    btn.addEventListener("click", () => {
      markInteracted();
      collapseAtomTo(idx);
    });
    labelsEl.appendChild(btn);
    return btn;
  });

  function markInteracted() {
    userInteracted = true;
    lastInput = performance.now();
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function scheduleIdleCycle() {
    // 闲置轮播改为在 render() 中严格按 IDLE_HINT_MS / HINT_MS 的平滑曲线逐帧计算，不再用定时器乱跳
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getLatestPreview(orb) {
    if (orb.id === "notes" && data.notes[0]) {
      const n = data.notes[0];
      return {
        excerpt: n.summary || n.title,
        meta: `${data.notes.length} 篇 · 最近 ${n.date.slice(5).replace("-", ".")}`
      };
    }
    if (orb.id === "moments" && data.moments[0]) {
      const m = data.moments[0];
      return {
        excerpt: m.text,
        meta: `${data.moments.length} 条 · 最近 ${m.date.slice(5, 10).replace("-", ".")}`
      };
    }
    if (orb.id === "works" && data.works[0]) {
      const w = data.works[0];
      return {
        excerpt: `${w.title} — ${w.desc}`,
        meta: `${data.works.length} 件 · ${w.year}`
      };
    }
    if (orb.id === "collection" && data.collections[0]) {
      const c = data.collections[0];
      return {
        excerpt: `${c.title}：${c.note}`,
        meta: `${data.collections.length} 件标本`
      };
    }
    return {
      excerpt: data.profile?.summary || orb.desc,
      meta: "基态 · Now"
    };
  }

  function updateFocusCard(idx) {
    const orb = orbitals[idx];
    const latest = getLatestPreview(orb);
    focusSymbol.textContent = orb.symbol;
    focusZh.textContent = orb.labelZh;
    focusEn.textContent = orb.labelEn;
    focusDesc.textContent = latest.excerpt;
    focusCount.textContent = latest.meta;
  }

  function setActive(index, fromUser = true) {
    if (collapsing) return;
    if (fromUser) markInteracted();
    const next = (index + orbitals.length) % orbitals.length;
    ensureCardContent(next);
  }

  function collapseAtomTo(index) {
    const orb = orbitals[index];
    if (!orb || collapsing) return;
    if (reduceMotion) {
      window.location.href = orb.url;
      return;
    }
    markInteracted();
    collapsing = true;
    collapseProgress = 0;
    collapseUrl = orb.url;
    const pos = lastBoundPositions[index];
    collapseTarget = pos ? { x: pos.x, y: pos.y } : { x: width * 0.5, y: height * 0.44 };
    document.body.classList.add("is-collapsing");
  }

  // 绘制精密、克制的科学原子核（等势能细环 + 紧凑高对比核子点）
  function drawPrecisionNucleus(cx, cy, coreR, alphaMul) {
    const isLight = document.documentElement.dataset.mode === "light";
    const rgb = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || currentTheme.accentRgb;
    const accentHex = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || currentTheme.accent;
    ctx.save();
    ctx.globalAlpha = alphaMul;

    // 精密同心等势能细圈（浅色模式加深为清晰墨线）
    [1.25, 1.85].forEach((m, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * m, 0, Math.PI * 2);
      ctx.strokeStyle = isLight
        ? `rgba(14, 16, 21, ${idx === 0 ? 0.5 : 0.26})`
        : `rgba(${rgb}, ${idx === 0 ? 0.3 : 0.13})`;
      ctx.lineWidth = isLight ? 0.85 : 0.65;
      ctx.stroke();
    });

    // 紧凑 3D 自转质子/中子核子（清晰锐利的实心微球，零模糊雾感）
    const rotY = phase * 0.38;
    const rotX = phase * 0.22;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const pts = nucleons
      .map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2, isProton: n.isProton };
      })
      .sort((a, b) => a.z - b.z);

    for (const p of pts) {
      const px = cx + p.x * coreR * 0.66;
      const py = cy + p.y * coreR * 0.66;
      const pr = Math.max(2.0, (coreR * 0.15) * (0.8 + (p.z + 1) * 0.14));
      const a = 0.42 + (p.z + 1) * 0.28;

      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      if (p.isProton) {
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = alphaMul * Math.min(1, a + 0.18);
      } else {
        ctx.fillStyle = isLight ? "rgb(138, 144, 156)" : "rgb(200, 204, 214)";
        ctx.globalAlpha = alphaMul * Math.min(0.95, a * 0.85);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    if (!reduceMotion) {
      phase += 0.0034; // 更沉静舒缓的运行速度，便于欣赏与悬停
    }

    let scaleMul = 1;
    let alphaMul = 1;
    let cx = width * 0.5;
    let cy = height * 0.44;
    if (!collapsing) window.__BYLRB_CORE = { x: cx, y: cy };

    if (collapsing) {
      collapseProgress = Math.min(1, collapseProgress + 0.042);
      const ease = 1 - Math.pow(1 - collapseProgress, 3);
      scaleMul = 1 - ease * 0.92;
      alphaMul = 1 - ease;
      cx = cx + (collapseTarget.x - cx) * ease * 0.72;
      cy = cy + (collapseTarget.y - cy) * ease * 0.72;
      if (collapseProgress >= 1 && collapseUrl) {
        try {
          sessionStorage.setItem("bylrb_jump", JSON.stringify({ x: collapseTarget.x, y: collapseTarget.y, ts: Date.now() }));
        } catch (_) {}
        window.location.href = collapseUrl;
        return;
      }
    }

    ctx.clearRect(0, 0, width, height);

    const isLight = document.documentElement.dataset.mode === "light";
    const inkRgb = isLight ? "17, 19, 24" : "244, 245, 247";
    const rgb = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || currentTheme.accentRgb;
    const accentHex = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || currentTheme.accent;

    // 分层量子微尘背景（带极轻缓慢漂移与呼吸，无发灰雾蒙版）
    for (const d of dust) {
      if (!reduceMotion) {
        d.x = (d.x + d.driftX + 1) % 1;
        d.y = (d.y + d.driftY + 1) % 1;
      }
      const tw = reduceMotion ? 1 : 0.72 + 0.28 * Math.sin(phase * 3.2 * d.speed + d.p);
      ctx.fillStyle = `rgba(${inkRgb}, ${(d.a * tw * alphaMul * (isLight ? 0.6 : 1)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x * width, d.y * height, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const minSide = Math.min(width, height);
    const coreR = Math.max(15, Math.min(26, minSide * 0.032)) * scaleMul;
    const shells = atomStructure.shells;
    const shellCount = shells.length;
    const innerRx = Math.max(coreR * 4.2, minSide * 0.17) * scaleMul;
    const outerRx = Math.max(innerRx + 60, Math.min(width * 0.43, minSide * 0.46)) * scaleMul;
    const stepRx = shellCount > 1 ? (outerRx - innerRx) / (shellCount - 1) : 0;

    // 统一收集所有真实电子，按前后景深分层绘制（背面 -> 原子核 -> 前面）
    const backElectrons = [];
    const frontElectrons = [];
    const boundPositions = [];

    shells.forEach((electronCount, sIdx) => {
      const rx = innerRx + stepRx * sIdx;
      const ry = rx * (0.42 + (sIdx % 2) * 0.08);
      // 真实壳层交叉倾角
      const tilt = (sIdx - (shellCount - 1) / 2) * 0.24 - 0.1;
      // 全部统一顺时针旋转（越靠近原子核越快、越外层越稳，无对冲感）
      const speed = 1.15 / Math.sqrt(sIdx + 1);
      const baseTheta = phase * speed + sIdx * 1.1;

      // 前后景深渐变的极细壳层轨迹环（后半渐隐、前半柔和，穿进画面深处）
      ctx.save();
      ctx.globalAlpha = alphaMul;
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      const frontA = sIdx === shellCount - 1 ? (isLight ? 0.58 : 0.2) : (isLight ? 0.42 : 0.13);
      const backA = sIdx === shellCount - 1 ? (isLight ? 0.26 : 0.065) : (isLight ? 0.18 : 0.035);

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
      ctx.strokeStyle = `rgba(${inkRgb}, ${frontA.toFixed(3)})`;
      ctx.lineWidth = isLight ? 0.95 : 0.65;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = `rgba(${inkRgb}, ${backA.toFixed(3)})`;
      ctx.lineWidth = isLight ? 0.72 : 0.55;
      ctx.stroke();
      ctx.restore();

      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let eIdx = 0; eIdx < electronCount; eIdx++) {
        const key = `${sIdx}-${eIdx}`;
        const boundIdx = atomStructure.bindMap.has(key) ? atomStructure.bindMap.get(key) : null;
        const theta = baseTheta + (eIdx * Math.PI * 2) / electronCount;
        const lx = Math.cos(theta) * rx;
        const ly = Math.sin(theta) * ry;
        const sx = cx + lx * cosT - ly * sinT;
        const sy = cy + lx * sinT + ly * cosT;
        const depth = Math.sin(theta);

        const rec = {
          sx,
          sy,
          rx,
          ry,
          tilt,
          theta,
          speed,
          depth,
          boundIdx
        };

        if (boundIdx !== null) {
          boundPositions[boundIdx] = { x: sx, y: sy, depth };
        }
        if (depth < 0) backElectrons.push(rec);
        else frontElectrons.push(rec);
      }
    });
    lastBoundPositions = boundPositions;

    function drawElectron(rec) {
      const isBound = rec.boundIdx !== null;
      const isFocused = isBound && cardAlpha > 0.08 && rec.boundIdx === displayedIdx;

      ctx.save();
      ctx.globalAlpha = alphaMul;

      if (isBound) {
        // 极短彗星式渐隐光晕拖尾（无硬细线）：头部亮、尾部迅速消散，明确传达前进方向
        const dir = rec.speed >= 0 ? -1 : 1;
        const cosT = Math.cos(rec.tilt);
        const sinT = Math.sin(rec.tilt);
        const puffs = isFocused ? 7 : 5;
        const stepTheta = isFocused ? 0.032 : 0.026;

        for (let k = 1; k <= puffs; k++) {
          const t = k / puffs;
          const th = rec.theta + dir * k * stepTheta;
          const px0 = Math.cos(th) * rec.rx;
          const py0 = Math.sin(th) * rec.ry;
          const px = cx + px0 * cosT - py0 * sinT;
          const py = cy + px0 * sinT + py0 * cosT;
          const pr = (isFocused ? 5.6 : 3.8) * (1 - t * 0.78);
          const pa = (isFocused ? 0.42 : 0.28) * Math.pow(1 - t, 1.5);

          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${pa.toFixed(3)})`;
          ctx.fill();
        }

        // 电子头部径向光晕（浅色模式下收紧更利落，避免发污）
        const headGlowR = isFocused ? (isLight ? 12 : 18) : (isLight ? 8 : 12);
        const hg = ctx.createRadialGradient(rec.sx, rec.sy, 1, rec.sx, rec.sy, headGlowR);
        hg.addColorStop(0, `rgba(${rgb}, ${isFocused ? (isLight ? 0.34 : 0.55) : (isLight ? 0.2 : 0.35)})`);
        hg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(rec.sx, rec.sy, headGlowR, 0, Math.PI * 2);
        ctx.fill();

        const r = isFocused ? 5.2 : 3.6;
        ctx.beginPath();
        ctx.arc(rec.sx, rec.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = accentHex;
        ctx.fill();
      } else {
        // 未使用的真实电子：浅色用清晰深墨灰点，暗色用安静银灰点
        ctx.beginPath();
        ctx.arc(rec.sx, rec.sy, isLight ? 2.15 : 2.0, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(24, 28, 36, ${(0.45 + (rec.depth + 1) * 0.16).toFixed(2)})`
          : `rgba(186, 192, 204, ${(0.28 + (rec.depth + 1) * 0.12).toFixed(2)})`;
        ctx.fill();
      }

      ctx.restore();
    }

    backElectrons.forEach(drawElectron);
    drawPrecisionNucleus(cx, cy, coreR, alphaMul);
    frontElectrons.forEach(drawElectron);

    // 严格对齐 sora-to-ki HomeOrbit.tsx：JS 逐帧平滑计算悬停与闲置轮播透明度，零 CSS 重建闪烁
    if (!collapsing) {
      const now = performance.now();
      let near = -1;
      let best = NEAR_PX;
      boundPositions.forEach((pos, idx) => {
        if (!pos) return;
        const d = Math.hypot(mouseX - pos.x, mouseY - pos.y);
        if (d < best) {
          best = d;
          near = idx;
        }
      });

      if (hoverCard && displayedIdx >= 0) {
        near = displayedIdx;
      }

      let targetIdx = -1;
      let targetAlpha = 0;

      if (near >= 0) {
        hoverIdx = near;
        targetIdx = near;
        targetAlpha = 1;
        hintStart = now;
      } else {
        hoverIdx = -1;
        const menuClosed = document.getElementById("menuOverlay").hidden;
        if (!reduceMotion && menuClosed && now - lastInput > IDLE_HINT_MS) {
          const cycle = (now - hintStart) / HINT_MS;
          const idx = Math.floor(cycle) % orbitals.length;
          const frac = cycle - Math.floor(cycle); // 0..1
          // 前 25% 渐显、中间 40% 停留、最后 35% 渐隐（利落有呼吸感）
          let env = 0;
          if (frac < 0.25) env = frac / 0.25;
          else if (frac < 0.65) env = 1;
          else env = (1 - frac) / 0.35;
          env = env * env * (3 - 2 * env);
          targetIdx = idx;
          targetAlpha = env * 0.92;
        }
      }

      if (targetIdx >= 0 && (cardAlpha < 0.05 || near >= 0 || targetIdx === displayedIdx)) {
        ensureCardContent(targetIdx);
      }

      const lerpRate = near >= 0 ? 0.14 : 0.1;
      cardAlpha += (targetAlpha - cardAlpha) * lerpRate;
      if (cardAlpha < 0.004 && targetAlpha === 0) cardAlpha = 0;

      focusCard.style.opacity = cardAlpha.toFixed(3);
      focusCard.style.pointerEvents = cardAlpha > 0.12 ? "auto" : "none";
      if (displayedIdx >= 0 && cardAlpha > 0.01) {
        positionCardOutward(boundPositions[displayedIdx]);
      }
      canvas.style.cursor = near >= 0 ? "pointer" : "default";

      // 常驻小标注：对应字卡浮出时整个柔和让位
      orbitals.forEach((_, idx) => {
        const pos = boundPositions[idx];
        const btn = buttons[idx];
        if (!pos) return;
        const hideForCard = idx === displayedIdx && cardAlpha > 0.08;
        const offsetY = pos.depth >= 0 ? 24 : -22;
        btn.style.left = `${pos.x}px`;
        btn.style.top = `${Math.max(82, Math.min(height - 96, pos.y + offsetY))}px`;
        btn.style.opacity = hideForCard ? "0" : (0.52 + (pos.depth + 1) * 0.22).toFixed(2);
        btn.style.zIndex = pos.depth >= 0 ? "12" : "8";
      });
    }

    window.requestAnimationFrame(render);
  }

  let hoverCard = false;
  focusCard.addEventListener("pointerenter", () => {
    if (cardAlpha > 0.12 && displayedIdx >= 0) hoverCard = true;
  });
  focusCard.addEventListener("pointerleave", () => {
    hoverCard = false;
  });
  focusCard.addEventListener("click", (e) => {
    e.stopPropagation();
    if (cardAlpha > 0.08 && displayedIdx >= 0) collapseAtomTo(displayedIdx);
  });

  // 画布大热区点击：点在电子点周围 88px 内的任意位置都能直接跳转
  canvas.addEventListener("click", (e) => {
    if (collapsing || !document.getElementById("menuOverlay").hidden) return;
    let bestIdx = -1;
    let bestDist = 88;
    lastBoundPositions.forEach((pos, idx) => {
      if (!pos) return;
      const d = Math.hypot(e.clientX - pos.x, e.clientY - pos.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) collapseAtomTo(bestIdx);
  });

  focusEnterBtn.addEventListener("click", () => collapseAtomTo(activeIndex));

  window.addEventListener("keydown", (e) => {
    if (!document.getElementById("menuOverlay").hidden) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") setActive(activeIndex + 1);
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") setActive(activeIndex - 1);
    if (e.key === "Enter") collapseAtomTo(activeIndex);
  });

  window.addEventListener(
    "wheel",
    (e) => {
      if (!document.getElementById("menuOverlay").hidden || collapsing) return;
      const now = Date.now();
      if (now - wheelLock < 260) return;
      if (Math.abs(e.deltaY) > 12 || Math.abs(e.deltaX) > 12) {
        wheelLock = now;
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        setActive(activeIndex + (delta > 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "touchstart",
    (e) => {
      if (!document.getElementById("menuOverlay").hidden || collapsing) return;
      touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );
  window.addEventListener(
    "touchend",
    (e) => {
      if (touchStartX === null || !document.getElementById("menuOverlay").hidden || collapsing) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 40) setActive(activeIndex + (dx < 0 ? 1 : -1));
    },
    { passive: true }
  );

  window.addEventListener("resize", resize);
  resize();
  updateFocusCard(activeIndex);
  render();
  scheduleIdleCycle();
})();
