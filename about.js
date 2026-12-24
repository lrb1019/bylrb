/* 关于页（about.html）：能级跃迁 · 归于基态
   - 借鉴 sora-to-ki 的下坠叙事：滚动拉出粒子速度线 + 右侧实时标尺 + 交错排版 + 落地微光
   - 贴合 Bylrb 元素体系：高能态 (n=5) 逐级跃迁至基态 (n=1)，最终收于一点主题色微光 */
(() => {
  const page = document.getElementById("afPage");
  const cv = document.getElementById("afCanvas");
  const meterVal = document.getElementById("afMeterVal");
  const meterLabel = document.getElementById("afMeterLabel");
  const meterDot = document.getElementById("afMeterDot");
  const landSec = document.getElementById("afLand");
  const coreSec = document.getElementById("afCore");
  if (!page || !cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  const themes = (window.PERIODIC_DATA && window.PERIODIC_DATA.themes) || [];
  const TAU = Math.PI * 2;
  let INK = "244, 245, 247";

  const I18N_AF = {
    "zh-CN": {
      kick: "关于",
      title: "归于基态",
      hint: "向下滚动 · 开始跃迁",
      meterFall: "能级",
      meterGround: "基态",
      ch1Tag: "01 · 激发态",
      ch1Title: "好奇与探索",
      ch1Sub: "为什么折腾这个站",
      ch1Body: "喜欢拆解真正有意思的作品和网站，从星系看到元素周期表，想明白背后的秩序，再动手做属于自己的版本。",
      ch2Tag: "02 · 跃迁中",
      ch2Title: "正在做的事",
      ch2Sub: "Bylrb · 持续生长",
      ch2Body: "打磨这套元素周期个人站——让首页保持安静克制，让每个板块拥有专属的物理隐喻，之后慢慢填入真实的文章与实验作品。",
      ch3Tag: "03 · 稳态偏好",
      ch3Title: "握在手里的",
      ch3Sub: "简洁 · 秩序 · 可生长",
      ch3Body: "不堆砌多余的按钮与装饰框，让动效只服务于状态变化和空间感。好的结构，越素净越耐看。",
      landTitle: "就此落下",
      landSub: "在基态里，继续保持好奇。",
      coreSub: "还没写完的故事，留在下一条轨道。"
    },
    "zh-TW": {
      kick: "關於",
      title: "歸於基態",
      hint: "向下捲動 · 開始躍遷",
      meterFall: "能階",
      meterGround: "基態",
      ch1Tag: "01 · 激發態",
      ch1Title: "好奇與探索",
      ch1Sub: "為什麼折騰這個站",
      ch1Body: "喜歡拆解真正有意思的作品和網站，從星系看到元素週期表，想明白背後的秩序，再動手做屬於自己的版本。",
      ch2Tag: "02 · 躍遷中",
      ch2Title: "正在做的事",
      ch2Sub: "Bylrb · 持續生長",
      ch2Body: "打磨這套元素週期個人站——讓首頁保持安靜克制，讓每個板塊擁有專屬的物理隱喻，之後慢慢填入真實的文章與實驗作品。",
      ch3Tag: "03 · 穩態偏好",
      ch3Title: "握在手裡的",
      ch3Sub: "簡潔 · 秩序 · 可生長",
      ch3Body: "不堆砌多餘的按鈕與裝飾框，讓動效只服務於狀態變化和空間感。好的結構，越素淨越耐看。",
      landTitle: "就此落下",
      landSub: "在基態裡，繼續保持好奇。",
      coreSub: "還沒寫完的故事，留在下一條軌道。"
    },
    en: {
      kick: "About",
      title: "Ground State",
      hint: "Scroll down · Begin transition",
      meterFall: "Energy",
      meterGround: "Ground",
      ch1Tag: "01 · Excited",
      ch1Title: "Curiosity",
      ch1Sub: "Why build this site",
      ch1Body: "I enjoy taking thoughtful sites apart—from galaxies to the periodic table—understanding their underlying order, and rebuilding something of my own.",
      ch2Tag: "02 · In Transit",
      ch2Title: "What I'm Building",
      ch2Sub: "Bylrb · Work in progress",
      ch2Body: "Refining this element-themed personal space: keeping the home quiet and restrained, giving each section its own physical metaphor, and slowly filling it with real notes and experiments.",
      ch3Tag: "03 · Preferences",
      ch3Title: "In Hand",
      ch3Sub: "Minimal · Ordered · Living",
      ch3Body: "No unnecessary boxes or decorative clutter. Motion exists only to convey state transitions and spatial depth.",
      landTitle: "Settled Here",
      landSub: "Staying curious in the ground state.",
      coreSub: "The unwritten chapters wait on the next orbit."
    }
  };

  let curAccent = "200, 169, 110";
  let curLang = document.documentElement.lang || "zh-CN";

  function syncTheme() {
    const id = document.documentElement.dataset.element || (themes[0] && themes[0].id);
    const t = themes.find((x) => x.id === id) || themes[0];
    const isLight = document.documentElement.dataset.mode === "light";
    INK = isLight ? "17, 19, 24" : "244, 245, 247";
    curAccent = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || (t && t.accentRgb) || "200, 169, 110";
  }
  syncTheme();

  function syncLang() {
    curLang = document.documentElement.lang || "zh-CN";
    const d = I18N_AF[curLang] || I18N_AF["zh-CN"];
    document.querySelectorAll("[data-af]").forEach((el) => {
      const key = el.dataset.af;
      if (d[key]) el.textContent = d[key];
    });
  }
  syncLang();

  // ── 背景下坠微粒（随滚动速度拉长成速度线） ──
  const count = window.innerWidth < 760 ? 120 : 220;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.3 + Math.random() * 0.9, // 景深
    r: 0.7 + Math.random() * 1.1,
    accent: Math.random() > 0.88
  }));

  // ── 章节淡入观察 ──
  const revealEls = [...document.querySelectorAll(".af-ch, .af-land, .af-core")];
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.classList.add("is-in");
      });
    },
    { threshold: 0.2 }
  );
  revealEls.forEach((el) => io.observe(el));

  // ── 滚动速度平滑 & 渲染循环 ──
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastScroll = window.scrollY;
  let smoothVel = 0;
  let lastTime = 0;

  function updateMeter(scrollY, maxScroll) {
    const d = I18N_AF[curLang] || I18N_AF["zh-CN"];
    const landY = landSec ? landSec.offsetTop - window.innerHeight * 0.35 : maxScroll * 0.78;
    const pTotal = Math.min(1, Math.max(0, scrollY / Math.max(1, maxScroll)));
    const pFall = Math.min(1, Math.max(0, scrollY / Math.max(1, landY)));

    if (meterDot) meterDot.style.top = `${(pTotal * 100).toFixed(2)}%`;

    if (pFall < 0.98) {
      // 从高能态 n=5 (13.6 eV) 线性近似降向 n=1 (0.0 eV 相对基态)
      const level = Math.max(1, 5 - pFall * 4);
      const ev = (1 - pFall) * 13.6;
      if (meterLabel) meterLabel.textContent = d.meterFall;
      if (meterVal) meterVal.textContent = `${ev.toFixed(1)} eV · n=${level.toFixed(1)}`;
    } else {
      if (meterLabel) meterLabel.textContent = d.meterGround;
      if (meterVal) meterVal.textContent = `0.0 eV · n=1`;
    }
    return { pTotal, pFall, landY };
  }

  function render(now) {
    requestAnimationFrame(render);
    if (now - lastTime < 14) return;
    const dt = lastTime ? Math.min(0.08, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
    const rawVel = (scrollY - lastScroll) / Math.max(dt, 0.016);
    lastScroll = scrollY;
    smoothVel += (rawVel - smoothVel) * Math.min(1, dt * 8);
    const clampedVel = reduce ? 0 : Math.max(-1600, Math.min(1600, smoothVel));
    const speedNorm = clampedVel / 1600; // -1..1

    const { pTotal, pFall } = updateMeter(scrollY, maxScroll);

    // 1. 粒子 / 滚动速度线
    const drift = reduce ? 0 : 12 * dt;
    for (const p of particles) {
      p.y -= (clampedVel * 0.00055 + drift * 0.0012) * p.z;
      if (p.y < -0.05) p.y += 1.1;
      if (p.y > 1.05) p.y -= 1.1;
      const sx = p.x * w;
      const sy = p.y * h;
      const streak = Math.abs(speedNorm) * 58 * p.z;
      const alpha = (0.14 + 0.34 * p.z) * (1 - pTotal * 0.25);
      const rgb = p.accent ? curAccent : INK;

      if (streak > 2.2) {
        const dir = speedNorm >= 0 ? 1 : -1;
        ctx.strokeStyle = `rgba(${rgb}, ${Math.min(0.65, alpha + 0.15).toFixed(3)})`;
        ctx.lineWidth = p.r * 0.85;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + dir * streak);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.r, 0, TAU);
        ctx.fill();
      }
    }

    // 2. 落地基态参考线（接近 landing 时柔和浮现）
    const landScreenY = landSec ? landSec.getBoundingClientRect().top + landSec.offsetHeight * 0.56 : h * 2;
    if (landScreenY > -80 && landScreenY < h + 80) {
      const k = Math.max(0, Math.min(1, 1 - Math.abs(landScreenY - h * 0.56) / (h * 0.55)));
      const grad = ctx.createLinearGradient(0, landScreenY, w, landScreenY);
      grad.addColorStop(0, "rgba(244, 245, 247, 0)");
      grad.addColorStop(0.5, `rgba(${curAccent}, ${(0.28 * k).toFixed(3)})`);
      grad.addColorStop(1, "rgba(244, 245, 247, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, landScreenY);
      ctx.lineTo(w * 0.9, landScreenY);
      ctx.stroke();
    }

    // 3. 底部基态核微光（进入 core 区域逐渐亮起）
    if (coreSec) {
      const rect = coreSec.getBoundingClientRect();
      const coreVis = Math.max(0, Math.min(1, (h - rect.top) / (h * 0.9)));
      if (coreVis > 0.02) {
        const cx = w / 2;
        const cy = Math.min(h * 0.72, Math.max(h * 0.35, rect.top + rect.height * 0.5));
        const r = 160 + coreVis * 90;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(${curAccent}, ${(0.18 * coreVis).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(${curAccent}, ${(0.05 * coreVis).toFixed(3)})`);
        g.addColorStop(1, `rgba(${curAccent}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();

        ctx.fillStyle = `rgba(${curAccent}, ${(0.9 * coreVis).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, TAU);
        ctx.fill();
      }
    }

    // 顶部极淡当前能量弧光
    if (pFall < 0.35) {
      const topAlpha = (1 - pFall / 0.35) * 0.07;
      const gTop = ctx.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.38, 280);
      gTop.addColorStop(0, `rgba(${curAccent}, ${topAlpha.toFixed(3)})`);
      gTop.addColorStop(1, `rgba(${curAccent}, 0)`);
      ctx.fillStyle = gTop;
      ctx.fillRect(0, 0, w, h);
    }
  }

  window.addEventListener("periodic:theme", syncTheme);
  window.addEventListener("periodic:mode", syncTheme);
  window.addEventListener("periodic:lang", syncLang);
  requestAnimationFrame(render);
})();
