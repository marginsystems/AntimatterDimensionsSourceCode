/* Open Web Arcade — Antimatter Dimensions Polish Layer
 * Adds: Cosmic Title Screen, 5-Step Guided Interactive Tutorial,
 * Procedural Quantum Synth Audio (wired to OWA volume),
 * Cosmic Scoreboard (wired to window.OWA.score),
 * Production Role Badges, and Clean Progressive UI.
 */
(function () {
  "use strict";

  const INIT_KEY = "ad_owa_init_v1";
  const MUTE_KEY = "ad_owa_muted_v1";
  const TUT_DONE_KEY = "ad_owa_tut_done_v1";
  const SCORE_KEY = "ad_owa_score_v1";

  const DIM_ROLES = [
    "→ makes Antimatter",
    "→ makes 1st Dims",
    "→ makes 2nd Dims",
    "→ makes 3rd Dims",
    "→ makes 4th Dims",
    "→ makes 5th Dims",
    "→ makes 6th Dims",
    "→ makes 7th Dims",
  ];

  const RANKS = [
    { name: "Subatomic", min: 0 },
    { name: "Quantum", min: 250 },
    { name: "Atomic", min: 750 },
    { name: "Stellar", min: 2000 },
    { name: "Nebular", min: 5000 },
    { name: "Galactic", min: 12000 },
    { name: "Infinite", min: 30000 },
    { name: "Eternal", min: 75000 },
    { name: "Celestial", min: 200000 },
  ];

  // Apply polished dark cosmic class immediately to avoid unstyled flash
  document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("owa-polished");
  });
  if (document.body) {
    document.body.classList.add("owa-polished");
  }

  /* =========================================================
   * 1. PROCEDURAL QUANTUM SYNTH AUDIO (OWA Volume Integrated)
   * ========================================================= */
  let audioCtx = null;
  let masterGain = null;
  let userMuted = false;
  let owaMuted = false;
  let owaLevel = 0.8;
  let lastSfxAt = 0;

  try {
    userMuted = localStorage.getItem(MUTE_KEY) === "1";
  } catch (_) {}

  try {
    if (window.name) {
      const seed = JSON.parse(window.name);
      if (seed && typeof seed === "object") {
        if (typeof seed.owaVolume === "number") {
          owaLevel = Math.max(0, Math.min(1, seed.owaVolume));
        }
        if (typeof seed.owaMuted === "boolean") {
          owaMuted = seed.owaMuted;
        }
      }
    }
  } catch (_) {}

  function isAudioMuted() {
    return userMuted || owaMuted;
  }

  function effectiveGain() {
    if (isAudioMuted()) return 0;
    return Math.max(0, Math.min(1, owaLevel)) * 0.28;
  }

  function applyAudioGain() {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(effectiveGain(), now, 0.02);
    } catch (_) {
      masterGain.gain.value = effectiveGain();
    }
  }

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try {
        audioCtx = new Ctx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = effectiveGain();
        masterGain.connect(audioCtx.destination);
      } catch (_) {
        audioCtx = null;
        return null;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    applyAudioGain();
    return audioCtx;
  }

  function playTone(opts) {
    const c = ensureAudio();
    if (!c || effectiveGain() <= 0) return;
    const now = c.currentTime + (opts.delay || 0);
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = opts.wave || "sine";
    osc.frequency.setValueAtTime(opts.freq, now);
    if (opts.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, opts.freqEnd),
        now + opts.dur
      );
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(
      opts.vol || 0.14,
      now + Math.min(0.012, opts.dur * 0.2)
    );
    env.gain.exponentialRampToValueAtTime(0.0001, now + opts.dur);
    osc.connect(env);
    env.connect(masterGain);
    osc.start(now);
    osc.stop(now + opts.dur + 0.03);
  }

  const TIER_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

  function sfxClick() {
    playTone({ freq: 520, freqEnd: 380, dur: 0.035, vol: 0.1, wave: "triangle" });
  }

  function sfxBuyDimension(tier, hitTen) {
    const now = performance.now();
    if (now - lastSfxAt < 45) return;
    lastSfxAt = now;
    const base = TIER_NOTES[Math.max(0, Math.min(7, (tier || 1) - 1))];
    playTone({ freq: base, freqEnd: base * 1.03, dur: 0.095, vol: 0.14, wave: "triangle" });
    if (hitTen) {
      playTone({ freq: base * 1.5, dur: 0.15, vol: 0.13, wave: "sine", delay: 0.045 });
      playTone({ freq: base * 2.0, dur: 0.22, vol: 0.12, wave: "sine", delay: 0.09 });
    }
  }

  function sfxTickspeed() {
    const now = performance.now();
    if (now - lastSfxAt < 50) return;
    lastSfxAt = now;
    playTone({ freq: 370, freqEnd: 740, dur: 0.11, vol: 0.13, wave: "sine" });
    playTone({ freq: 554.37, dur: 0.14, vol: 0.1, wave: "triangle", delay: 0.05 });
  }

  function sfxMaxAll() {
    const now = performance.now();
    if (now - lastSfxAt < 80) return;
    lastSfxAt = now;
    [329.63, 440.0, 587.33].forEach(function (f, i) {
      playTone({ freq: f, dur: 0.1, vol: 0.1, wave: "sine", delay: i * 0.035 });
    });
  }

  function sfxBoost() {
    [220, 329.63, 440, 659.25].forEach(function (f, i) {
      playTone({ freq: f, dur: 0.22, vol: 0.14, wave: "triangle", delay: i * 0.06 });
    });
  }

  function sfxGalaxy() {
    [261.63, 392.0, 523.25, 783.99, 1046.5].forEach(function (f, i) {
      playTone({ freq: f, dur: 0.34, vol: 0.13, wave: "sine", delay: i * 0.07 });
    });
  }

  function sfxMilestone() {
    [523.25, 659.25, 783.99].forEach(function (f, i) {
      playTone({ freq: f, dur: 0.18, vol: 0.14, wave: "sine", delay: i * 0.06 });
    });
  }

  function toggleMute() {
    if (!userMuted && owaMuted) {
      owaMuted = false;
      userMuted = false;
    } else {
      userMuted = !userMuted;
    }
    try {
      localStorage.setItem(MUTE_KEY, userMuted ? "1" : "0");
    } catch (_) {}
    applyAudioGain();
    syncSoundButtons();
    if (!isAudioMuted()) {
      ensureAudio();
      sfxClick();
    }
  }

  window.addEventListener("message", function (ev) {
    const d = ev && ev.data;
    if (!d || d.owa !== "volume") return;
    if (typeof d.level === "number") owaLevel = Math.max(0, Math.min(1, d.level));
    if (typeof d.muted === "boolean") owaMuted = d.muted;
    applyAudioGain();
    syncSoundButtons();
  });

  window.addEventListener("pointerdown", ensureAudio, { once: true });
  window.addEventListener("keydown", ensureAudio, { once: true });

  /* =========================================================
   * 2. COSMIC SCOREBOARD & OWA SCORE ENGINE
   * ========================================================= */
  let bestScore = 0;
  let lastReportedScore = -1;
  let lastReportAt = 0;
  let usedMaxAll = false;
  let tutorialSkipped = false;
  let lastTutorialStep = -1;
  let titleDismissed = false;

  try {
    bestScore = Math.max(0, parseInt(localStorage.getItem(SCORE_KEY) || "0", 10) || 0);
    tutorialSkipped = localStorage.getItem(TUT_DONE_KEY) === "1";
  } catch (_) {}

  function safeLog10(dec) {
    if (!dec) return 0;
    try {
      if (typeof dec.pLog10 === "function") {
        const v = dec.pLog10();
        return Number.isFinite(v) && v > 0 ? v : 0;
      }
      if (typeof dec.log10 === "function") {
        const v = dec.log10();
        return Number.isFinite(v) && v > 0 ? v : 0;
      }
      const n = Number(dec);
      return n > 1 ? Math.log10(n) : 0;
    } catch (_) {
      return 0;
    }
  }

  function safeNum(val) {
    if (typeof val === "number") return Number.isFinite(val) ? val : 0;
    if (val && typeof val.toNumber === "function") {
      const n = val.toNumber();
      return Number.isFinite(n) ? n : 1e9;
    }
    return 0;
  }

  function getAchCount() {
    try {
      if (window.Achievements) {
        if (typeof window.Achievements.effectiveCount === "number") {
          return window.Achievements.effectiveCount;
        }
        const list =
          (window.Achievements.normal && window.Achievements.normal.all) ||
          window.Achievements.all;
        if (Array.isArray(list)) {
          let count = 0;
          for (let i = 0; i < list.length; i++) {
            if (list[i] && list[i].isUnlocked) count++;
          }
          return count;
        }
      }
      if (window.player && Array.isArray(window.player.achievementBits)) {
        let bits = 0;
        for (let i = 0; i < window.player.achievementBits.length; i++) {
          let v = window.player.achievementBits[i] | 0;
          while (v) {
            bits += v & 1;
            v >>>= 1;
          }
        }
        return bits;
      }
    } catch (_) {}
    return 0;
  }

  function computeScoreBreakdown() {
    const p = window.player;
    if (!p) {
      return {
        score: bestScore,
        currentScore: 0,
        amPts: 0,
        achPts: 0,
        boostPts: 0,
        galaxyPts: 0,
        prestigePts: 0,
        achCount: 0,
        dimBoosts: 0,
        galaxies: 0,
        infinities: 0,
        rank: RANKS[0],
        nextRank: RANKS[1],
        rankPct: 0,
      };
    }

    const curAM = safeLog10(p.antimatter);
    const bestAM = p.records && p.records.totalAntimatter ? safeLog10(p.records.totalAntimatter) : curAM;
    const peakLog = Math.max(curAM, bestAM);
    const amPts = Math.max(0, Math.floor(Math.max(0, peakLog - 1) * 100));

    const achCount = getAchCount();
    const achPts = achCount * 150;

    const dimBoosts = Math.max(0, safeNum(p.dimensionBoosts));
    const boostPts = dimBoosts * 300;

    const galaxies = Math.max(0, safeNum(p.galaxies));
    const galaxyPts = galaxies * 1200;

    const infinities = Math.min(1000, Math.max(0, Math.floor(safeNum(p.infinities))));
    const eternities = Math.min(1000, Math.max(0, Math.floor(safeNum(p.eternities))));
    const realities = Math.min(1000, Math.max(0, Math.floor(safeNum(p.realities))));
    const prestigePts = infinities * 5000 + eternities * 25000 + realities * 100000;

    const currentScore = amPts + achPts + boostPts + galaxyPts + prestigePts;
    if (currentScore > bestScore) {
      bestScore = currentScore;
      try {
        localStorage.setItem(SCORE_KEY, String(bestScore));
      } catch (_) {}
    }

    const score = Math.max(bestScore, currentScore);
    let rankIdx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (score >= RANKS[i].min) rankIdx = i;
    }
    const rank = RANKS[rankIdx];
    const nextRank = RANKS[rankIdx + 1] || null;
    const rankPct = nextRank
      ? Math.max(
          0,
          Math.min(100, Math.round(((score - rank.min) / (nextRank.min - rank.min)) * 100))
        )
      : 100;

    return {
      score,
      currentScore,
      amPts,
      achPts,
      boostPts,
      galaxyPts,
      prestigePts,
      achCount,
      dimBoosts,
      galaxies,
      infinities,
      rank,
      nextRank,
      rankPct,
    };
  }

  function reportScoreToOWA(checkpoint) {
    const data = computeScoreBreakdown();
    if (data.score <= 0) return;
    const now = Date.now();
    if (checkpoint) {
      if (data.score <= lastReportedScore) return;
      if (now - lastReportAt < 3500 && data.score - lastReportedScore < 150) return;
    }
    lastReportedScore = data.score;
    lastReportAt = now;
    if (window.OWA && typeof window.OWA.score === "function") {
      try {
        window.OWA.score(data.score, { unit: "pts", checkpoint: !!checkpoint });
      } catch (_) {}
    }
  }

  /* =========================================================
   * 3. TOASTS & UI DOM BUILDERS
   * ========================================================= */
  let toastRoot = null;

  function showToast(kicker, msg) {
    if (!toastRoot) return;
    const el = document.createElement("div");
    el.className = "owa-toast";
    el.innerHTML =
      '<span class="owa-toast-icon">✦</span>' +
      '<div><div class="owa-toast-kicker"></div><div class="owa-toast-msg"></div></div>';
    el.querySelector(".owa-toast-kicker").textContent = kicker;
    el.querySelector(".owa-toast-msg").textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 260);
    }, 3400);
  }

  function syncSoundButtons() {
    const muted = isAudioMuted();
    const hudBtn = document.getElementById("owa-btn-sound");
    if (hudBtn) {
      hudBtn.classList.toggle("muted", muted);
      hudBtn.title = muted ? "Unmute Audio" : "Mute Audio";
      hudBtn.textContent = muted ? "✕ Sound" : "♪ Sound";
    }
    const titleBtn = document.getElementById("owa-title-sound");
    if (titleBtn) {
      titleBtn.textContent = muted ? "✕ Sound Muted" : "♪ Sound On";
    }
  }

  function toggleFullscreen() {
    sfxClick();
    const doc = document;
    const el = doc.documentElement;
    try {
      if (!doc.fullscreenElement) {
        if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      } else {
        if (doc.exitFullscreen) doc.exitFullscreen().catch(function () {});
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
      }
    } catch (_) {}
  }

  /* =========================================================
   * 4. STARFIELD ANIMATION ON TITLE SCREEN
   * ========================================================= */
  let starAnimId = null;

  function startStarfield() {
    const canvas = document.getElementById("owa-starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();

    const stars = [];
    for (let i = 0; i < 85; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.6,
        a: 0.2 + Math.random() * 0.65,
        s: 0.00015 + Math.random() * 0.00045,
        hue: i % 3 === 0 ? "198, 93%, 72%" : i % 3 === 1 ? "258, 90%, 78%" : "160, 84%, 70%",
      });
    }

    let t = 0;
    function frame() {
      const overlay = document.getElementById("owa-title-overlay");
      if (!overlay || overlay.classList.contains("owa-hidden")) {
        starAnimId = null;
        return;
      }
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        resize();
      }
      t += 0.014;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle orbiting antimatter rings behind title card
      const cx = w * 0.5;
      const cy = h * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      for (let ring = 0; ring < 3; ring++) {
        const rad = Math.min(w, h) * (0.28 + ring * 0.11);
        ctx.strokeStyle =
          ring === 0
            ? "rgba(56, 189, 248, 0.12)"
            : ring === 1
            ? "rgba(167, 139, 250, 0.1)"
            : "rgba(16, 185, 129, 0.08)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 1.35, rad * 0.75, t * (ring % 2 === 0 ? 0.18 : -0.14) + ring, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        st.y -= st.s;
        if (st.y < 0) st.y = 1;
        const pulse = st.a * (0.7 + 0.3 * Math.sin(t * 2 + i));
        ctx.fillStyle = "hsla(" + st.hue + ", " + pulse.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      starAnimId = requestAnimationFrame(frame);
    }

    if (starAnimId) cancelAnimationFrame(starAnimId);
    starAnimId = requestAnimationFrame(frame);
  }

  /* =========================================================
   * 5. BUILD CUSTOM OVERLAYS (HUD, Mission, Title, Modals)
   * ========================================================= */
  function buildOverlays() {
    // Toast container
    toastRoot = document.createElement("div");
    toastRoot.id = "owa-toast-root";
    document.body.appendChild(toastRoot);

    // Top-right Cosmic HUD Bar
    const hud = document.createElement("div");
    hud.id = "owa-hud-bar";
    hud.innerHTML =
      '<button type="button" class="owa-score-pill" id="owa-btn-score" title="Open Cosmic Scoreboard">' +
      '  <span class="owa-score-star">★</span>' +
      '  <span class="owa-score-val" id="owa-hud-score">0</span>' +
      '  <span class="owa-score-rank" id="owa-hud-rank">Subatomic</span>' +
      "</button>" +
      '<button type="button" class="owa-hud-btn" id="owa-btn-sound" title="Toggle Audio">♪ Sound</button>' +
      '<button type="button" class="owa-hud-btn" id="owa-btn-guide" title="Quick Visual Guide">? Guide</button>' +
      '<button type="button" class="owa-hud-btn" id="owa-btn-fs" title="Fullscreen">⤢</button>' +
      '<button type="button" class="owa-hud-btn" id="owa-btn-menu" title="Title Menu">Menu</button>';
    document.body.appendChild(hud);

    // Guided Interactive Mission Bar
    const missionWrap = document.createElement("div");
    missionWrap.id = "owa-mission-wrap";
    missionWrap.innerHTML = '<div class="owa-mission-card" id="owa-mission-card"></div>';
    document.body.appendChild(missionWrap);

    // Cosmic Title Screen Overlay
    const titleOverlay = document.createElement("div");
    titleOverlay.id = "owa-title-overlay";
    titleOverlay.innerHTML =
      '<canvas id="owa-starfield" aria-hidden="true"></canvas>' +
      '<div class="owa-title-card" role="dialog" aria-label="Antimatter Dimensions Title Screen">' +
      '  <div class="owa-title-eyebrow">✦ EXPONENTIAL SCI-FI IDLE</div>' +
      '  <h1 class="owa-title-heading">ANTIMATTER DIMENSIONS</h1>' +
      '  <p class="owa-title-sub">Build cascading Dimensions that produce each other — grow from <strong>10 Antimatter</strong> all the way to <strong>Infinity (1.80e308)</strong> and beyond.</p>' +
      '  <div class="owa-flow-grid">' +
      '    <div class="owa-flow-step">' +
      '      <div class="owa-flow-num">1</div>' +
      '      <div class="owa-flow-title">Chain Dimensions</div>' +
      '      <div class="owa-flow-desc">1st makes Antimatter, 2nd builds 1st, 3rd builds 2nd — creating runaway exponential growth.</div>' +
      "    </div>" +
      '    <div class="owa-flow-step">' +
      '      <div class="owa-flow-num">2</div>' +
      '      <div class="owa-flow-title">10× &amp; Tickspeed</div>' +
      '      <div class="owa-flow-desc">Every 10 bought doubles output (×2). Tickspeed accelerates every Dimension at once.</div>' +
      "    </div>" +
      '    <div class="owa-flow-step">' +
      '      <div class="owa-flow-num">3</div>' +
      '      <div class="owa-flow-title">Boost to Infinity</div>' +
      '      <div class="owa-flow-desc">Trigger Dimension Boosts &amp; Galaxies to unlock Tiers 5–8 and shatter Infinity!</div>' +
      "    </div>" +
      "  </div>" +
      '  <div class="owa-title-stats">' +
      '    <div class="owa-stat-tile"><div class="owa-stat-k">COSMIC SCORE</div><div class="owa-stat-v" id="owa-t-score">0</div></div>' +
      '    <div class="owa-stat-tile"><div class="owa-stat-k">RANK TIER</div><div class="owa-stat-v" id="owa-t-rank">Subatomic</div></div>' +
      '    <div class="owa-stat-tile"><div class="owa-stat-k">ACHIEVEMENTS</div><div class="owa-stat-v" id="owa-t-ach">0</div></div>' +
      "  </div>" +
      '  <div class="owa-title-actions">' +
      '    <button type="button" class="owa-btn-hero" id="owa-title-play">Start Guided Play</button>' +
      '    <button type="button" class="owa-btn-ghost" id="owa-title-guide">How to Play</button>' +
      "  </div>" +
      '  <div class="owa-title-footer">' +
      '    <button type="button" class="owa-pill-toggle" id="owa-title-sound">♪ Sound On</button>' +
      '    <button type="button" class="owa-pill-toggle" id="owa-title-fs">⤢ Fullscreen</button>' +
      "  </div>" +
      "</div>";
    document.body.appendChild(titleOverlay);

    // Quick Visual Guide Modal
    const guideModal = document.createElement("div");
    guideModal.id = "owa-guide-modal";
    guideModal.className = "owa-modal-backdrop owa-hidden";
    guideModal.innerHTML =
      '<div class="owa-modal-panel" role="dialog" aria-label="How to Play">' +
      '  <div class="owa-modal-head">' +
      '    <div><div class="owa-modal-kicker">QUICK VISUAL GUIDE</div><div class="owa-modal-title">How Antimatter Dimensions Works</div></div>' +
      '    <button type="button" class="owa-modal-close" id="owa-guide-close" aria-label="Close">✕</button>' +
      "  </div>" +
      '  <div class="owa-guide-diagram">' +
      '    <span>4th Dim</span><span class="owa-guide-arrow">→ builds →</span>' +
      '    <span>3rd Dim</span><span class="owa-guide-arrow">→ builds →</span>' +
      '    <span>2nd Dim</span><span class="owa-guide-arrow">→ builds →</span>' +
      '    <span>1st Dim</span><span class="owa-guide-arrow">→ makes →</span>' +
      '    <span style="color:#38bdf8">Antimatter</span>' +
      "  </div>" +
      '  <div class="owa-guide-list">' +
      '    <div class="owa-guide-item"><h4>Buy 10 = ×2.00 Multiplier</h4><p>Every time you buy 10 of a Dimension, its multiplier doubles. Keep buying up to multiples of 10 for massive speed spikes.</p></div>' +
      '    <div class="owa-guide-item"><h4>Tickspeed Upgrades</h4><p>Unlocks right after your first 2nd Dimension. Each Tickspeed upgrade speeds up ALL Dimensions together.</p></div>' +
      '    <div class="owa-guide-item"><h4>Dimension Boosts</h4><p>When you reach 20 of your highest unlocked Dimension, reset to unlock the 5th–8th Dimensions and multiply production!</p></div>' +
      '    <div class="owa-guide-item"><h4>Galaxies &amp; Infinity</h4><p>At 80 8th Dimensions, buy an Antimatter Galaxy to supercharge Tickspeed. Reach 1.80e308 Antimatter to trigger Big Crunch (Infinity)!</p></div>' +
      "  </div>" +
      '  <div class="owa-modal-kicker" style="margin-bottom:7px;">FAST KEYBOARD SHORTCUTS</div>' +
      '  <div class="owa-kbd-grid">' +
      '    <div class="owa-kbd-row"><kbd>M</kbd><span>Max All (buy everything affordable)</span></div>' +
      '    <div class="owa-kbd-row"><kbd>1 – 8</kbd><span>Buy 1st through 8th Dimension</span></div>' +
      '    <div class="owa-kbd-row"><kbd>T</kbd><span>Buy Tickspeed upgrade</span></div>' +
      '    <div class="owa-kbd-row"><kbd>D / G / C</kbd><span>DimBoost / Galaxy / Big Crunch</span></div>' +
      "  </div>" +
      '  <div style="display:flex;gap:8px;justify-content:flex-end;">' +
      '    <button type="button" class="owa-btn-ghost" style="height:36px;font-size:12.5px;" id="owa-replay-tut">Replay 5-Step Tutorial</button>' +
      '    <button type="button" class="owa-btn-hero" style="height:36px;padding:0 18px;font-size:13px;" id="owa-guide-done">Got It</button>' +
      "  </div>" +
      "</div>";
    document.body.appendChild(guideModal);

    // Cosmic Scoreboard Modal
    const scoreModal = document.createElement("div");
    scoreModal.id = "owa-score-modal";
    scoreModal.className = "owa-modal-backdrop owa-hidden";
    scoreModal.innerHTML =
      '<div class="owa-modal-panel" role="dialog" aria-label="Cosmic Scoreboard">' +
      '  <div class="owa-modal-head">' +
      '    <div><div class="owa-modal-kicker">OPEN WEB ARCADE LEADERBOARD</div><div class="owa-modal-title">Cosmic Score &amp; Rank</div></div>' +
      '    <button type="button" class="owa-modal-close" id="owa-score-close" aria-label="Close">✕</button>' +
      "  </div>" +
      '  <div class="owa-score-hero">' +
      '    <div><div class="owa-stat-k">PEAK COSMIC SCORE</div><div class="owa-score-big" id="owa-sb-score">0 pts</div></div>' +
      '    <div class="owa-rank-badge" id="owa-sb-rank">Subatomic</div>' +
      "  </div>" +
      '  <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#94a3b8;">' +
      '    <span id="owa-sb-next-label">Next Rank: Quantum (250 pts)</span>' +
      '    <span id="owa-sb-pct" style="font-family:var(--owa-font-mono);color:#7dd3fc;">0%</span>' +
      "  </div>" +
      '  <div class="owa-rank-track"><div class="owa-rank-fill" id="owa-sb-bar" style="width:0%"></div></div>' +
      '  <div class="owa-breakdown-grid">' +
      '    <div class="owa-breakdown-row"><span>Peak Antimatter Growth</span><strong id="owa-sb-am">+0</strong></div>' +
      '    <div class="owa-breakdown-row"><span>Achievements (<span id="owa-sb-ach-n">0</span>)</span><strong id="owa-sb-ach">+0</strong></div>' +
      '    <div class="owa-breakdown-row"><span>Dimension Boosts (<span id="owa-sb-db-n">0</span>)</span><strong id="owa-sb-db">+0</strong></div>' +
      '    <div class="owa-breakdown-row"><span>Galaxies (<span id="owa-sb-gal-n">0</span>)</span><strong id="owa-sb-gal">+0</strong></div>' +
      '    <div class="owa-breakdown-row" style="grid-column:span 2;"><span>Infinities / Eternities / Realities</span><strong id="owa-sb-prestige">+0</strong></div>' +
      "  </div>" +
      '  <div style="font-size:11.5px;color:#94a3b8;line-height:1.45;">Your highest Cosmic Score is saved automatically and synced to the Open Web Arcade leaderboard — Dimension Boosts and Galaxies never lower your best score.</div>' +
      "</div>";
    document.body.appendChild(scoreModal);

    // Wire events
    document.getElementById("owa-btn-sound").addEventListener("click", toggleMute);
    document.getElementById("owa-title-sound").addEventListener("click", toggleMute);
    document.getElementById("owa-btn-fs").addEventListener("click", toggleFullscreen);
    document.getElementById("owa-title-fs").addEventListener("click", toggleFullscreen);

    document.getElementById("owa-title-play").addEventListener("click", function () {
      ensureAudio();
      sfxMilestone();
      hideTitleScreen();
    });

    document.getElementById("owa-title-guide").addEventListener("click", function () {
      ensureAudio();
      sfxClick();
      openGuideModal();
    });

    document.getElementById("owa-btn-menu").addEventListener("click", function () {
      ensureAudio();
      sfxClick();
      reportScoreToOWA(false);
      showTitleScreen();
    });

    document.getElementById("owa-btn-guide").addEventListener("click", function () {
      ensureAudio();
      sfxClick();
      openGuideModal();
    });

    document.getElementById("owa-guide-close").addEventListener("click", closeModals);
    document.getElementById("owa-guide-done").addEventListener("click", closeModals);
    document.getElementById("owa-replay-tut").addEventListener("click", function () {
      sfxClick();
      tutorialSkipped = false;
      usedMaxAll = false;
      lastTutorialStep = -1;
      try {
        localStorage.removeItem(TUT_DONE_KEY);
      } catch (_) {}
      closeModals();
      hideTitleScreen();
      if (window.Tabs && window.Tabs.dimensions) {
        try {
          window.Tabs.dimensions.show(true);
        } catch (_) {}
      }
    });

    document.getElementById("owa-btn-score").addEventListener("click", function () {
      ensureAudio();
      sfxClick();
      openScoreModal();
    });
    document.getElementById("owa-score-close").addEventListener("click", closeModals);

    guideModal.addEventListener("click", function (e) {
      if (e.target === guideModal) closeModals();
    });
    scoreModal.addEventListener("click", function (e) {
      if (e.target === scoreModal) closeModals();
    });

    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!guideModal.classList.contains("owa-hidden") || !scoreModal.classList.contains("owa-hidden")) {
          closeModals();
        }
      }
      if (e.key && e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        usedMaxAll = true;
      }
    });

    syncSoundButtons();
    startStarfield();
  }

  function showTitleScreen() {
    const el = document.getElementById("owa-title-overlay");
    if (!el) return;
    updateTitleStats();
    el.classList.remove("owa-hidden");
    startStarfield();
  }

  function hideTitleScreen() {
    titleDismissed = true;
    const el = document.getElementById("owa-title-overlay");
    if (el) el.classList.add("owa-hidden");
  }

  function openGuideModal() {
    document.getElementById("owa-score-modal").classList.add("owa-hidden");
    document.getElementById("owa-guide-modal").classList.remove("owa-hidden");
  }

  function openScoreModal() {
    updateScoreModal();
    document.getElementById("owa-guide-modal").classList.add("owa-hidden");
    document.getElementById("owa-score-modal").classList.remove("owa-hidden");
  }

  function closeModals() {
    sfxClick();
    document.getElementById("owa-guide-modal").classList.add("owa-hidden");
    document.getElementById("owa-score-modal").classList.add("owa-hidden");
  }

  function updateTitleStats() {
    const d = computeScoreBreakdown();
    const scoreEl = document.getElementById("owa-t-score");
    const rankEl = document.getElementById("owa-t-rank");
    const achEl = document.getElementById("owa-t-ach");
    const playBtn = document.getElementById("owa-title-play");
    if (scoreEl) scoreEl.textContent = d.score.toLocaleString();
    if (rankEl) rankEl.textContent = d.rank.name;
    if (achEl) achEl.textContent = String(d.achCount);
    if (playBtn) {
      const hasProgress =
        titleDismissed ||
        (window.AntimatterDimension && window.AntimatterDimension(1).bought > 0) ||
        d.score > 0;
      playBtn.textContent = hasProgress ? "Continue Run" : "Start Guided Play";
    }
  }

  function updateScoreModal() {
    const d = computeScoreBreakdown();
    const set = function (id, txt) {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    set("owa-sb-score", d.score.toLocaleString() + " pts");
    set("owa-sb-rank", d.rank.name);
    set(
      "owa-sb-next-label",
      d.nextRank
        ? "Next Rank: " + d.nextRank.name + " (" + d.nextRank.min.toLocaleString() + " pts)"
        : "Maximum Rank Reached!"
    );
    set("owa-sb-pct", d.rankPct + "%");
    const bar = document.getElementById("owa-sb-bar");
    if (bar) bar.style.width = d.rankPct + "%";
    set("owa-sb-am", "+" + d.amPts.toLocaleString());
    set("owa-sb-ach-n", String(d.achCount));
    set("owa-sb-ach", "+" + d.achPts.toLocaleString());
    set("owa-sb-db-n", String(d.dimBoosts));
    set("owa-sb-db", "+" + d.boostPts.toLocaleString());
    set("owa-sb-gal-n", String(d.galaxies));
    set("owa-sb-gal", "+" + d.galaxyPts.toLocaleString());
    set("owa-sb-prestige", "+" + d.prestigePts.toLocaleString());
  }

  /* =========================================================
   * 6. INTERACTIVE 5-STEP GUIDED MISSION + TARGET PULSE
   * ========================================================= */
  let currentPulseEl = null;
  let lastMissionKey = "";

  function setTargetPulse(el) {
    if (currentPulseEl === el) return;
    if (currentPulseEl) {
      currentPulseEl.classList.remove("owa-target-pulse");
    }
    currentPulseEl = el || null;
    if (currentPulseEl) {
      currentPulseEl.classList.add("owa-target-pulse");
    }
  }

  function getDimBuyButton(tier) {
    const rows = document.querySelectorAll(".l-dimension-row-antimatter-dim");
    const row = rows[tier - 1];
    if (!row) return null;
    return row.querySelector("button.o-primary-btn");
  }

  function getTickspeedButton() {
    return document.querySelector(".l-tickspeed-container button.tickspeed-btn");
  }

  function getMaxAllButton() {
    const btns = document.querySelectorAll(".l-antimatter-dim-tab__header button");
    for (let i = 0; i < btns.length; i++) {
      if (/max all/i.test(btns[i].textContent || "")) return btns[i];
    }
    return null;
  }

  function formatShortAM(dec) {
    if (typeof window.format === "function") {
      try {
        return window.format(dec, 2, 0);
      } catch (_) {}
    }
    return String(dec || 0);
  }

  function updateMissionBar() {
    const card = document.getElementById("owa-mission-card");
    if (!card || !window.player || !window.AntimatterDimension) return;

    const p = window.player;
    const d1 = window.AntimatterDimension(1);
    const d2 = window.AntimatterDimension(2);
    const d3 = window.AntimatterDimension(3);
    const d4 = window.AntimatterDimension(4);
    const d8 = window.AntimatterDimension(8);
    const tsBought = (p.totalTickBought || 0) > 0;
    const inAdvanced =
      (p.dimensionBoosts || 0) > 0 ||
      (p.galaxies || 0) > 0 ||
      safeNum(p.infinities) > 0;

    // Determine guided tutorial step (0..4) or completed (-1)
    let step = -1;
    if (!tutorialSkipped && !inAdvanced) {
      if (d1.bought < 1) step = 0;
      else if (d1.bought < 10 && d2.bought < 1) step = 1;
      else if (d2.bought < 1) step = 2;
      else if (!tsBought) step = 3;
      else if (!usedMaxAll && d3.bought < 1) step = 4;
      else {
        // Completed all 5 guided steps!
        if (lastTutorialStep >= 0 && lastTutorialStep <= 4) {
          tutorialSkipped = true;
          try {
            localStorage.setItem(TUT_DONE_KEY, "1");
          } catch (_) {}
          sfxMilestone();
          showToast("Tutorial Complete", "You mastered the core loop — race to Infinity!");
        }
        step = -1;
      }
    }

    if (step > lastTutorialStep && lastTutorialStep >= 0) {
      sfxMilestone();
    }
    lastTutorialStep = step;

    const onDimTab = !!document.querySelector(".l-dimension-row-antimatter-dim");

    if (step === 0) {
      setTargetPulse(onDimTab ? getDimBuyButton(1) : null);
      renderMission(card, {
        key: "s0_" + d1.isAffordable,
        milestone: false,
        badge: "Step 1 / 5",
        title: "Generate Your First Antimatter",
        text: "Click the glowing green <strong>Buy 1</strong> button on <strong>1st Dimension</strong> (or press <kbd>1</kbd>) to start producing Antimatter.",
        progress: "0 / 1",
        ctaLabel: "Buy 1st Dim",
        ctaDisabled: !d1.isAffordable,
        ctaFn: function () {
          if (typeof window.buyOneDimension === "function") window.buyOneDimension(1);
        },
      });
      return;
    }

    if (step === 1) {
      setTargetPulse(onDimTab && d1.isAffordable ? getDimBuyButton(1) : null);
      renderMission(card, {
        key: "s1_" + d1.bought + "_" + d1.isAffordable,
        milestone: false,
        badge: "Step 2 / 5",
        title: "Reach 10× for a ×2.00 Speed Bonus",
        text: "Keep buying <strong>1st Dimension</strong> (<kbd>1</kbd>). Every <strong>10 bought</strong> doubles its production multiplier!",
        progress: d1.bought + " / 10",
        ctaLabel: d1.isAffordable ? "Buy 1st Dim" : "Generating…",
        ctaDisabled: !d1.isAffordable,
        ctaFn: function () {
          if (typeof window.buyAsManyAsYouCanBuy === "function") {
            window.buyAsManyAsYouCanBuy(1);
          } else if (typeof window.buyOneDimension === "function") {
            window.buyOneDimension(1);
          }
        },
      });
      return;
    }

    if (step === 2) {
      setTargetPulse(onDimTab && d2.isAffordable ? getDimBuyButton(2) : null);
      renderMission(card, {
        key: "s2_" + d2.isAffordable + "_" + formatShortAM(p.antimatter),
        milestone: false,
        badge: "Step 3 / 5",
        title: "Start the Exponential Chain Reaction",
        text: "Buy <strong>2nd Dimension</strong> (Cost: 100 AM). <strong>2nd Dims produce 1st Dims</strong>, which multiply your Antimatter!",
        progress: formatShortAM(p.antimatter) + " / 100 AM",
        ctaLabel: d2.isAffordable ? "Buy 2nd Dim" : "Wait for 100 AM",
        ctaDisabled: !d2.isAffordable,
        ctaFn: function () {
          if (typeof window.buyOneDimension === "function") window.buyOneDimension(2);
        },
      });
      return;
    }

    if (step === 3) {
      const tsCan = window.Tickspeed && window.Tickspeed.isAffordable;
      setTargetPulse(onDimTab && tsCan ? getTickspeedButton() : null);
      renderMission(card, {
        key: "s3_" + tsCan + "_" + formatShortAM(p.antimatter),
        milestone: false,
        badge: "Step 4 / 5",
        title: "Accelerate Everything with Tickspeed",
        text: "You unlocked <strong>Tickspeed</strong>! Click the Tickspeed button (or press <kbd>T</kbd>) to speed up <strong>every Dimension</strong> at once.",
        progress: tsCan ? "Ready!" : formatShortAM(p.antimatter) + " / 1K AM",
        ctaLabel: tsCan ? "Buy Tickspeed" : "Save 1K AM",
        ctaDisabled: !tsCan,
        ctaFn: function () {
          if (typeof window.buyTickSpeed === "function") window.buyTickSpeed();
        },
      });
      return;
    }

    if (step === 4) {
      setTargetPulse(onDimTab ? getMaxAllButton() : null);
      renderMission(card, {
        key: "s4_" + d3.isAffordable,
        milestone: false,
        badge: "Step 5 / 5",
        title: "Scale Fast with Max All (M)",
        text: "Press <kbd>M</kbd> or click <strong>Max All</strong> to buy every affordable Dimension &amp; Tickspeed at once. Next big unlock: <strong>3rd &amp; 4th Dimensions</strong>!",
        progress: "Final Step",
        ctaLabel: "Max All (M)",
        ctaDisabled: false,
        ctaFn: function () {
          usedMaxAll = true;
          if (typeof window.maxAll === "function") window.maxAll();
        },
      });
      return;
    }

    // Post-tutorial compact Next Milestone Tracker
    setTargetPulse(null);
    let mTitle = "Race to Infinity (1.80e308 AM)";
    let mProg = "";
    if (d3.bought < 1 && !inAdvanced) {
      mTitle = "Unlock 3rd Dimension (10K AM) · Press M";
      mProg = formatShortAM(p.antimatter) + " / 10K";
    } else if (d4.bought < 1 && !inAdvanced) {
      mTitle = "Unlock 4th Dimension (1M AM) · Builds 3rd Dims";
      mProg = formatShortAM(p.antimatter) + " / 1M";
    } else if ((p.dimensionBoosts || 0) < 4 && safeNum(p.infinities) === 0) {
      const req = window.DimBoost && window.DimBoost.requirement;
      const tier = req ? req.tier : 4;
      const amt = req ? req.amount : 20;
      const have = Math.floor(safeNum(window.AntimatterDimension(tier).amount));
      mTitle = "Dimension Boost → Reach " + amt + " × Tier " + tier + " Dims (unlocks Tier " + Math.min(8, tier + 1) + ")";
      mProg = have + " / " + amt;
    } else if ((p.galaxies || 0) < 1 && safeNum(p.infinities) === 0) {
      const have8 = Math.floor(safeNum(d8.amount));
      mTitle = "Antimatter Galaxy → Reach 80 × 8th Dims (supercharges Tickspeed)";
      mProg = have8 + " / 80";
    } else if (safeNum(p.infinities) === 0) {
      const pct = Math.min(100, (safeLog10(p.antimatter) / 308.25) * 100);
      mTitle = "Reach 1.80e308 Antimatter to trigger Big Crunch (Infinity!)";
      mProg = pct.toFixed(1) + "%";
    } else {
      mTitle = "Break Infinity & climb through Challenges, Eternity & Reality!";
      mProg = computeScoreBreakdown().rank.name;
    }

    renderMission(card, {
      key: "mile_" + mTitle + "_" + mProg,
      milestone: true,
      badge: "Next Goal",
      title: mTitle,
      text: "",
      progress: mProg,
    });
  }

  function renderMission(card, cfg) {
    if (cfg.key === lastMissionKey) return;
    lastMissionKey = cfg.key;
    card.className = cfg.milestone
      ? "owa-mission-card milestone-mode"
      : "owa-mission-card";
    card.innerHTML =
      '<span class="owa-mission-badge"></span>' +
      '<div class="owa-mission-body">' +
      '  <div class="owa-mission-title"></div>' +
      (cfg.text ? '<div class="owa-mission-text"></div>' : "") +
      "</div>" +
      (cfg.progress ? '<span class="owa-mission-progress"></span>' : "") +
      (cfg.ctaLabel ? '<button type="button" class="owa-mission-cta"></button>' : "") +
      (!cfg.milestone
        ? '<button type="button" class="owa-mission-skip" title="Skip tutorial">✕</button>'
        : "");

    card.querySelector(".owa-mission-badge").textContent = cfg.badge;
    card.querySelector(".owa-mission-title").textContent = cfg.title;
    if (cfg.text) card.querySelector(".owa-mission-text").innerHTML = cfg.text;
    if (cfg.progress) card.querySelector(".owa-mission-progress").textContent = cfg.progress;

    const cta = card.querySelector(".owa-mission-cta");
    if (cta) {
      cta.textContent = cfg.ctaLabel;
      cta.disabled = !!cfg.ctaDisabled;
      cta.addEventListener("click", function () {
        ensureAudio();
        if (cfg.ctaFn) cfg.ctaFn();
      });
    }

    const skip = card.querySelector(".owa-mission-skip");
    if (skip) {
      skip.addEventListener("click", function () {
        sfxClick();
        tutorialSkipped = true;
        try {
          localStorage.setItem(TUT_DONE_KEY, "1");
        } catch (_) {}
        setTargetPulse(null);
        lastMissionKey = "";
        updateMissionBar();
      });
    }
  }

  /* =========================================================
   * 7. GAME HOOKS & LIVE SYNC LOOP
   * ========================================================= */
  function tagGameDOM() {
    // 1. Tag dead Shop tab so CSS hides it cleanly
    const tabBtns = document.querySelectorAll(".c-modern-sidebar .o-tab-btn");
    for (let i = 0; i < tabBtns.length; i++) {
      const txt = (tabBtns[i].textContent || "").trim();
      if (/\bShop\b/.test(txt)) {
        tabBtns[i].setAttribute("data-owa-hide-shop", "1");
      }
    }

    // 2. Tag Dimension rows 1..8 with clear inline production role badges on the title span
    const dimRows = document.querySelectorAll(".l-dimension-row-antimatter-dim");
    for (let i = 0; i < dimRows.length && i < DIM_ROLES.length; i++) {
      const labelEl = dimRows[i].querySelector(".l-narrow-box .c-dim-row__large");
      if (labelEl && labelEl.getAttribute("data-owa-role") !== DIM_ROLES[i]) {
        labelEl.setAttribute("data-owa-role", DIM_ROLES[i]);
      }
    }

    // 3. Progressive disclosure flags on body
    if (window.player && window.player.options && window.player.options.news) {
      document.body.classList.toggle("owa-hide-news", !window.player.options.news.enabled);
    }
    if (window.Tickspeed) {
      document.body.classList.toggle("owa-no-tickspeed", !window.Tickspeed.isUnlocked);
    }
    if (window.player && window.AntimatterDimension) {
      const early =
        window.AntimatterDimension(3).bought === 0 &&
        (window.player.dimensionBoosts || 0) === 0 &&
        (window.player.galaxies || 0) === 0 &&
        safeNum(window.player.infinities) === 0;
      document.body.classList.toggle("owa-early-stage", early);
    }
  }

  function installGameHooks() {
    // Clean default: turn off distracting top news ticker on first visit
    try {
      if (!localStorage.getItem(INIT_KEY)) {
        if (window.player && window.player.options && window.player.options.news) {
          window.player.options.news.enabled = false;
        }
        if (window.ui && window.ui.view) {
          window.ui.view.news = false;
        }
        document.body.classList.add("owa-hide-news");
        localStorage.setItem(INIT_KEY, "1");
      }
    } catch (_) {}

    // Wrap purchase globals to add responsive synth audio without altering game logic
    if (typeof window.buyOneDimension === "function" && !window.buyOneDimension.__owaWrapped) {
      const origBuyOne = window.buyOneDimension;
      window.buyOneDimension = function (tier) {
        const before = window.AntimatterDimension ? window.AntimatterDimension(tier).bought : 0;
        const res = origBuyOne.apply(this, arguments);
        const after = window.AntimatterDimension ? window.AntimatterDimension(tier).bought : 0;
        if (after > before) {
          const hitTen = Math.floor(after / 10) > Math.floor(before / 10);
          sfxBuyDimension(tier, hitTen);
          if (hitTen) {
            showToast("×2.00 Multiplier!", "Tier " + tier + " hit " + after + " bought — output doubled!");
          }
        }
        return res;
      };
      window.buyOneDimension.__owaWrapped = true;
    }

    if (
      typeof window.buyAsManyAsYouCanBuy === "function" &&
      !window.buyAsManyAsYouCanBuy.__owaWrapped
    ) {
      const origBuyMany = window.buyAsManyAsYouCanBuy;
      window.buyAsManyAsYouCanBuy = function (tier) {
        const before = window.AntimatterDimension ? window.AntimatterDimension(tier).bought : 0;
        const res = origBuyMany.apply(this, arguments);
        const after = window.AntimatterDimension ? window.AntimatterDimension(tier).bought : 0;
        if (after > before) {
          const hitTen = Math.floor(after / 10) > Math.floor(before / 10);
          sfxBuyDimension(tier, hitTen);
          if (hitTen && after <= 20) {
            showToast("×2.00 Multiplier!", "Tier " + tier + " reached " + after + " — speed doubled!");
          }
        }
        return res;
      };
      window.buyAsManyAsYouCanBuy.__owaWrapped = true;
    }

    if (typeof window.buyTickSpeed === "function" && !window.buyTickSpeed.__owaWrapped) {
      const origTs = window.buyTickSpeed;
      window.buyTickSpeed = function () {
        const before = window.player ? window.player.totalTickBought : 0;
        const res = origTs.apply(this, arguments);
        const after = window.player ? window.player.totalTickBought : 0;
        if (after > before) {
          sfxTickspeed();
        }
        return res;
      };
      window.buyTickSpeed.__owaWrapped = true;
    }

    if (typeof window.maxAll === "function" && !window.maxAll.__owaWrapped) {
      const origMax = window.maxAll;
      window.maxAll = function () {
        usedMaxAll = true;
        const beforeAM = window.player && window.player.antimatter ? window.player.antimatter.toString() : "";
        const res = origMax.apply(this, arguments);
        const afterAM = window.player && window.player.antimatter ? window.player.antimatter.toString() : "";
        if (afterAM !== beforeAM) {
          sfxMaxAll();
        }
        return res;
      };
      window.maxAll.__owaWrapped = true;
    }

    // Subscribe to major prestige & achievement events via EventHub
    if (window.EventHub && window.EventHub.logic && window.GAME_EVENT) {
      const E = window.GAME_EVENT;
      const hub = window.EventHub.logic;
      const tag = { __owaPolish: true };

      if (E.DIMBOOST_AFTER) {
        hub.on(E.DIMBOOST_AFTER, function () {
          sfxBoost();
          reportScoreToOWA(false);
          showToast("Dimension Boost!", "+300 Cosmic Score · Higher Dimension unlocked!");
        }, tag);
      }
      if (E.GALAXY_RESET_AFTER) {
        hub.on(E.GALAXY_RESET_AFTER, function () {
          sfxGalaxy();
          reportScoreToOWA(false);
          showToast("Antimatter Galaxy!", "+1,200 Cosmic Score · Tickspeed supercharged!");
        }, tag);
      }
      if (E.BIG_CRUNCH_AFTER) {
        hub.on(E.BIG_CRUNCH_AFTER, function () {
          sfxGalaxy();
          reportScoreToOWA(false);
          showToast("INFINITY REACHED!", "+5,000 Cosmic Score · Big Crunch complete!");
        }, tag);
      }
      if (E.ACHIEVEMENT_UNLOCKED) {
        hub.on(E.ACHIEVEMENT_UNLOCKED, function () {
          sfxMilestone();
          reportScoreToOWA(false);
        }, tag);
      }
    }

    // Subtle click feedback on sidebar navigation buttons
    document.addEventListener("click", function (ev) {
      const target = ev.target && ev.target.closest
        ? ev.target.closest(".c-modern-sidebar .o-tab-btn, .c-modern-sidebar .o-subtab-btn")
        : null;
      if (target) {
        ensureAudio();
        sfxClick();
      }
    });
  }

  function tickUI() {
    tagGameDOM();
    updateMissionBar();

    const data = computeScoreBreakdown();
    const hudScore = document.getElementById("owa-hud-score");
    const hudRank = document.getElementById("owa-hud-rank");
    if (hudScore) hudScore.textContent = data.score.toLocaleString();
    if (hudRank) hudRank.textContent = data.rank.name;

    const scoreModal = document.getElementById("owa-score-modal");
    if (scoreModal && !scoreModal.classList.contains("owa-hidden")) {
      updateScoreModal();
    }

    const titleEl = document.getElementById("owa-title-overlay");
    if (titleEl && !titleEl.classList.contains("owa-hidden")) {
      updateTitleStats();
    }

    reportScoreToOWA(true);
  }

  // Wait for Antimatter Dimensions Vue app + globals to initialize cleanly
  function bootPolish() {
    buildOverlays();
    let tries = 0;
    const waitTimer = setInterval(function () {
      tries++;
      if (window.player && window.AntimatterDimension) {
        clearInterval(waitTimer);
        installGameHooks();
        tickUI();
        setInterval(tickUI, 200);
      } else if (tries > 150) {
        clearInterval(waitTimer);
      }
    }, 80);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootPolish);
  } else {
    bootPolish();
  }
})();
