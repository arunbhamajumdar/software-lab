(() => {
  "use strict";

  const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const GROUP_LABELS = {
    A: "A: Foundations",
    B: "B: Core Integration",
    C: "C: Standard Patterns",
    D: "D: Multi-Tier Systems",
    E: "E: Distributed Scale",
    F: "F: High-Throughput",
    G: "G: Resilient Mesh",
    H: "H: Zero-Trust & AI",
    I: "I: Sovereign Cloud",
    J: "J: Principal Mastery"
  };
  const GROUP_SLOT_RANGE = {
    A: [4, 5], B: [4, 6], C: [5, 7], D: [5, 8], E: [6, 8],
    F: [6, 9], G: [7, 9], H: [7, 10], I: [8, 10], J: [9, 10]
  };
  const LEVELS_PER_GROUP = 500;
  const TOTAL_LEVELS = GROUPS.length * LEVELS_PER_GROUP;
  const PTS_ITEM_OK = 100;
  const PTS_ITEM_BAD = -40;
  const PTS_LINK_OK = 150;
  const PTS_LINK_BAD = -60;
  const PTS_SOLVE = 250;

  const PLANE_COLORS = {
    edge: "#38bdf8",
    compute: "#60a5fa",
    data: "#4ade80",
    security: "#f87171",
    ai: "#c084fc",
    cicd: "#facc15",
    test: "#34d399",
    obs: "#fb923c",
    arch: "#e2b857"
  };
  const PLANE_LABELS = {
    edge: "Edge / Ingress",
    compute: "Compute / Runtime",
    data: "Data / Storage",
    security: "Security / IAM",
    ai: "AI / ML Tier",
    cicd: "CI/CD / GitOps",
    test: "Testing / Chaos",
    obs: "Observability",
    arch: "Architecture / Mesh"
  };

  const BLUEPRINTS = [
    ...(window.ROYAL_BLUEPRINTS_A || []),
    ...(window.ROYAL_BLUEPRINTS_B || [])
  ];
  const SCENARIO_CONTEXTS = window.ROYAL_SCENARIO_CONTEXTS || [
    { vertical: "Enterprise Cloud", sla: "99.99% SLA", target: "p99 < 50ms", reg: "SOC2 Type II" }
  ];

  const STORAGE_KEY = "royal_sw_arch_studio_v2";
  const LEGACY_KEY = "royal_sw_arch_lab_a_minus_v1";

  // ==================== YOUTUBE PLAYABLES SDK WRAPPER ====================
  const YT = (() => {
    const g = window.ytgame || null;
    let audioEnabled = true;
    const pauseCbs = new Set();
    const resumeCbs = new Set();
    const audioCbs = new Set();

    try {
      if (g?.system?.isAudioEnabled) audioEnabled = Boolean(g.system.isAudioEnabled());
      g?.system?.onAudioEnabledChange?.((en) => {
        audioEnabled = Boolean(en);
        audioCbs.forEach((cb) => cb(audioEnabled));
      });
      g?.game?.onPause?.(() => pauseCbs.forEach((cb) => cb()));
      g?.game?.onResume?.(() => resumeCbs.forEach((cb) => cb()));
    } catch (_) {}

    return {
      isAudioEnabled: () => audioEnabled,
      onAudioChange(cb) { audioCbs.add(cb); },
      onPause(cb) { pauseCbs.add(cb); },
      onResume(cb) { resumeCbs.add(cb); },
      firstFrameReady() { try { g?.game?.firstFrameReady?.(); } catch (_) {} },
      gameReady() { try { g?.game?.gameReady?.(); } catch (_) {} },
      sendScore(v) {
        try { g?.engagement?.sendScore?.({ value: Math.max(0, Math.floor(v)) }); } catch (_) {}
      },
      saveData(obj) {
        let s;
        try { s = JSON.stringify(obj); } catch (_) { return; }
        if (typeof s.isWellFormed === "function" && !s.isWellFormed()) return;
        if (s.length > 2800000) return;
        try { localStorage.setItem(STORAGE_KEY, s); } catch (_) {}
        try { g?.gameSave?.saveData?.(s); } catch (_) {}
      },
      loadLocal() {
        try {
          const r = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
          return r ? JSON.parse(r) : null;
        } catch (_) { return null; }
      },
      async loadCloud() {
        try {
          if (g?.gameSave?.loadData) {
            const raw = await g.gameSave.loadData();
            return raw ? JSON.parse(raw) : null;
          }
        } catch (_) {}
        return null;
      }
    };
  })();

  // ==================== WEB AUDIO SYNTHESIZER ====================
  let audioCtx = null;
  function playTone(notes, type = "triangle", vol = 0.045) {
    if (!state.audioPref || !YT.isAudioEnabled() || state.paused) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      let t = audioCtx.currentTime;
      for (const [freq, dur] of notes) {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(t);
        o.stop(t + dur + 0.01);
        t += dur * 0.72;
      }
    } catch (_) {}
  }

  const SFX = {
    placeOk: () => playTone([[523.25, 0.07], [659.25, 0.09]], "triangle", 0.05),
    placeBad: () => playTone([[210, 0.08], [165, 0.13]], "sawtooth", 0.035),
    linkOk: () => playTone([[659.25, 0.07], [880, 0.1]], "triangle", 0.05),
    linkBad: () => playTone([[195, 0.12], [150, 0.14]], "sawtooth", 0.035),
    solve: () => playTone([[523.25, 0.09], [659.25, 0.09], [783.99, 0.11], [1046.5, 0.18]], "triangle", 0.055),
    click: () => playTone([[440, 0.035]], "sine", 0.025)
  };

  // ==================== VECTOR ICONS ====================
  function svgIcon(kind) {
    const icons = {
      cloud: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.9"><path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A5.5 5.5 0 0 0 7.7 8.5 4 4 0 0 0 6.5 19z"/></svg>`,
      edge: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
      ai: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="1.9"><rect x="5" y="5" width="14" height="14" rx="3"/><circle cx="9.5" cy="11" r="1.2" fill="#c084fc"/><circle cx="14.5" cy="11" r="1.2" fill="#c084fc"/><path d="M9 15.5h6M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
      db: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="1.9"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg>`,
      arch: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#f7e2a8" stroke-width="1.9"><rect x="3" y="4" width="7" height="6" rx="1.2"/><rect x="14" y="4" width="7" height="6" rx="1.2"/><rect x="8.5" y="14" width="7" height="6" rx="1.2"/><path d="M6.5 10v2h11v-2M12 12v2"/></svg>`,
      cicd: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="1.9"><path d="M4 12a8 8 0 0 1 13.6-5.6L20 9"/><path d="M20 12a8 8 0 0 1-13.6 5.6L4 15"/><path d="M20 4v5h-5M4 20v-5h5"/></svg>`,
      test: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="1.9"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="m9 15 2 2 4-4"/></svg>`,
      sec: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="1.9"><path d="M12 3 5 6v6c0 5 3 8.5 7 9.5 4-1 7-4.5 7-9.5V6l-7-3z"/><path d="m9.5 12 1.7 1.7 3.5-3.5"/></svg>`,
      obs: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#fb923c" stroke-width="1.9"><path d="M3 12h4l2.5-6 5 12 2.5-6H21"/></svg>`,
      hub: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/></svg>`,
      floppy: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.9"><path d="M5 3h11l3 3v15H5z"/><path d="M9 3v5h6V3M8 14h8v7H8z"/></svg>`,
      fax: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.9"><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M7 9V4h10v5M8 14h2M14 14h2"/></svg>`,
      spaghetti: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#f472b6" stroke-width="1.9"><path d="M3 9c4-5 7 5 11 0s7 5 7 0"/><path d="M3 16c4-5 7 5 11 0s7 5 7 0"/></svg>`,
      rotary: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="1.9"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v3M18 8l-2 2M6 8l2 2"/></svg>`,
      tape: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.9"><circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M7 8h10M7 16h10"/></svg>`,
      sticky: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="1.9"><path d="M4 4h16v11l-5 5H4z"/><path d="M15 20v-5h5"/></svg>`
    };
    return icons[kind] || icons.arch;
  }

  function escHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function seededRng(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // ==================== SMART LOGICAL ARCHITECTURAL LAYOUT ====================
  function fitCanvasToViewport(slotCount = 4) {
    const wrap = document.getElementById("benchWrap");
    const availW = wrap && wrap.clientWidth ? Math.floor(wrap.clientWidth - 4) : 740;
    const targetW = slotCount >= 8 ? Math.max(availW, 920) : Math.max(580, availW);
    const targetH = slotCount >= 8 ? 560 : 470;
    applyCanvasSize(targetW, targetH);
  }

  function logicalCoordsForSlots(nodes, w, h) {
    const padX = Math.min(96, Math.max(82, Math.round(w * 0.13)));
    const padY = 58;
    const usableW = Math.max(260, w - padX * 2);
    const usableH = Math.max(220, h - padY * 2);

    const cols = nodes.map((n) => n.col);
    const rows = nodes.map((n) => n.row);
    const minC = Math.min(...cols), maxC = Math.max(...cols);
    const minR = Math.min(...rows), maxR = Math.max(...rows);
    const spanC = Math.max(0.5, maxC - minC);
    const spanR = Math.max(0.5, maxR - minR);

    const pts = nodes.map((n) => {
      const nx = (n.col - minC) / spanC;
      const ny = (n.row - minR) / spanR;
      return [
        Math.round(padX + nx * usableW),
        Math.round(padY + ny * usableH)
      ];
    });

    // Gentle iterative de-overlap pass so nodes never collide even on compact viewports
    const minDX = 166, minDY = 94;
    for (let iter = 0; iter < 18; iter++) {
      let moved = false;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[j][0] - pts[i][0];
          const dy = pts[j][1] - pts[i][1];
          if (Math.abs(dx) < minDX && Math.abs(dy) < minDY) {
            const pushX = dx >= 0 ? 12 : -12;
            const pushY = dy >= 0 ? 10 : -10;
            if (Math.abs(dx) / minDX >= Math.abs(dy) / minDY) {
              pts[i][0] -= pushX;
              pts[j][0] += pushX;
            } else {
              pts[i][1] -= pushY;
              pts[j][1] += pushY;
            }
            moved = true;
          }
        }
      }
      for (let i = 0; i < pts.length; i++) {
        pts[i][0] = Math.round(Math.max(padX - 10, Math.min(w - padX + 10, pts[i][0])));
        pts[i][1] = Math.round(Math.max(padY - 8, Math.min(h - padY + 8, pts[i][1])));
      }
      if (!moved) break;
    }
    return pts;
  }

  function scatterCoordsForCount(n, seed, w, h) {
    const rng = seededRng(seed * 7919 + n * 104729);
    const pts = [];
    const minX = 104, maxX = Math.max(260, w - 104);
    const minY = 66, maxY = Math.max(200, h - 66);
    const minDistX = 168, minDistY = 96;
    let attempts = 0;
    while (pts.length < n && attempts < 2200) {
      attempts++;
      const x = Math.round(minX + rng() * (maxX - minX));
      const y = Math.round(minY + rng() * (maxY - minY));
      const tooClose = pts.some(([px, py]) => Math.abs(px - x) < minDistX && Math.abs(py - y) < minDistY);
      if (!tooClose) pts.push([x, y]);
    }
    if (pts.length < n) {
      const cols = Math.ceil(Math.sqrt(n * 1.4));
      const rows = Math.ceil(n / cols);
      for (let i = pts.length; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        pts.push([
          Math.round(minX + ((c + 0.5) / cols) * (maxX - minX)),
          Math.round(minY + ((r + 0.5) / rows) * (maxY - minY))
        ]);
      }
    }
    return pts;
  }

  // ==================== LEVEL GENERATOR (5,000 LEVELS, 24 BLUEPRINTS) ====================
  function levelKey(grp, lv) { return `${grp}:${lv}`; }
  function linkKey(a, b) { return [a, b].sort().join("--"); }

  function buildSolutionEdges(slots, bp) {
    const n = slots.length;
    const chosen = [];
    const seen = new Set();
    for (const e of bp.edges) {
      if (e.a < n && e.b < n && (e.unless === undefined || e.unless >= n)) {
        const k = linkKey(slots[e.a].id, slots[e.b].id);
        if (seen.has(k)) continue;
        seen.add(k);
        chosen.push({
          from: slots[e.a].id,
          to: slots[e.b].id,
          flowType: e.flow,
          protocol: e.proto,
          bidirectional: Boolean(e.bi),
          inPayload: e.inP,
          outPayload: e.outP,
          description: e.desc
        });
      }
    }
    return chosen;
  }

  function buildLevel(lv, grp) {
    const gIdx = Math.max(0, GROUPS.indexOf(grp));
    const globalSeed = gIdx * LEVELS_PER_GROUP + lv;
    const bp = BLUEPRINTS[(globalSeed - 1) % BLUEPRINTS.length];
    const [minS, maxS] = GROUP_SLOT_RANGE[grp] || [4, 10];
    const slotCount = minS + ((globalSeed - 1) % (maxS - minS + 1));

    const ctxIdx = Math.floor((globalSeed - 1) / BLUEPRINTS.length);
    const ctx = SCENARIO_CONTEXTS[ctxIdx % SCENARIO_CONTEXTS.length];
    const variantNum = Math.floor(ctxIdx / SCENARIO_CONTEXTS.length) + 1;
    const title = `[${grp}-${lv}] ${bp.title}` + (variantNum > 1 ? ` · Scenario ${variantNum}` : "");

    const activeNodes = bp.nodes.slice(0, slotCount);
    const pts = logicalCoordsForSlots(activeNodes, state.canvasW, state.canvasH);

    const slots = activeNodes.map((n, i) => ({
      id: `s${i}`,
      seq: i + 1,
      roleName: n.role,
      plane: n.plane,
      col: n.col,
      row: n.row,
      x: pts[i][0],
      y: pts[i][1]
    }));

    const requiredItems = activeNodes.map((n, i) => ({
      id: `req_${i}`,
      name: n.name,
      tech: n.tech,
      icon: n.icon,
      desc: n.desc,
      protocol: n.protocol,
      plane: n.plane,
      roleHint: n.role,
      tag: bp.disc,
      required: true,
      risk: null
    }));

    const antiCount = Math.min(bp.antiPatterns.length, 1 + Math.floor(gIdx / 3) + (globalSeed % 2));
    // Pick deterministic rotating anti-patterns so levels feel fresh
    const antiItems = [];
    for (let i = 0; i < antiCount; i++) {
      const ap = bp.antiPatterns[(globalSeed + i) % bp.antiPatterns.length];
      antiItems.push({
        id: `anti_${i}`,
        name: ap.name,
        tech: ap.tech,
        icon: ap.icon,
        desc: ap.desc,
        protocol: "Anti-Pattern Risk",
        plane: activeNodes[i % activeNodes.length].plane,
        roleHint: "Evaluate carefully",
        tag: bp.disc, // Intentionally matches discipline so player uses real architectural judgment!
        required: false,
        risk: ap.risk
      });
    }

    const palette = [...requiredItems, ...antiItems];
    const rng = seededRng(globalSeed * 4099 + 17);
    for (let i = palette.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [palette[i], palette[j]] = [palette[j], palette[i]];
    }

    const solutionMap = {};
    slots.forEach((s, i) => { solutionMap[s.id] = requiredItems[i].id; });

    const solutionEdges = buildSolutionEdges(slots, bp);
    const solutionLinks = solutionEdges.map((e) => [e.from, e.to]);
    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const linkMeta = {};
    for (const e of solutionEdges) {
      const sa = slotMap[e.from], sb = slotMap[e.to];
      const key = linkKey(e.from, e.to);
      linkMeta[key] = {
        ...e,
        shortLabel: `${e.flowType} (${e.protocol})`,
        dirLabel: `${sa.roleName} ${e.bidirectional ? "↔" : "→"} ${sb.roleName}`
      };
    }

    return {
      group: grp,
      level: lv,
      blueprintId: bp.id,
      disc: bp.disc,
      context: ctx,
      slotCount,
      title,
      desc: `${bp.brief} Context: ${ctx.vertical} (${ctx.sla}, ${ctx.target}, ${ctx.reg}). Select the ${slotCount} sound engineering components, reject anti-patterns, and wire all ${solutionLinks.length} architectural flows.`,
      takeaways: bp.takeaways,
      slots,
      palette,
      solutionMap,
      solutionLinks,
      linkMeta
    };
  }

  // ==================== STATE ====================
  const state = {
    group: "A",
    level: 1,
    canvasW: 820,
    canvasH: 490,
    mode: "place", // "place" | "wire"
    score: 0,
    streak: 0,
    solved: {},
    picksOk: 0,
    picksBad: 0,
    linksOk: 0,
    linksBad: 0,
    wireLabelMode: "flow",
    showSlotNumbers: true,
    paletteFilter: "",
    selectedItemId: null,
    inspectedItemId: null,
    connectSrcSlot: null,
    pointerWirePos: null,
    hoveredLinkKey: null,
    placed: {},
    scoredSlots: {},
    links: [],
    tempBadLinks: [],
    scoredLinks: {},
    hintsUsed: 0,
    levelMistakes: 0,
    assisted: false,
    audioPref: true,
    guideDismissed: false,
    paused: false,
    problem: null,
    savedSolutions: []
  };

  const levelCache = new Map();
  let streamToken = 0;

  function slotLabel(s) {
    return state.showSlotNumbers ? `${s.seq}. ${s.roleName}` : s.roleName;
  }

  function applySavedObject(d) {
    if (!d || typeof d !== "object") return;
    state.score = Math.max(state.score, Number(d.score) || 0);
    state.streak = Number(d.streak) || state.streak || 0;
    state.picksOk = Math.max(state.picksOk, Number(d.picksOk) || 0);
    state.picksBad = Math.max(state.picksBad, Number(d.picksBad) || 0);
    state.linksOk = Math.max(state.linksOk, Number(d.linksOk) || 0);
    state.linksBad = Math.max(state.linksBad, Number(d.linksBad) || 0);
    if (d.solved && typeof d.solved === "object") state.solved = { ...state.solved, ...d.solved };
    if (Array.isArray(d.savedSolutions) && d.savedSolutions.length > state.savedSolutions.length) {
      state.savedSolutions = d.savedSolutions;
    }
    if (d.guideDismissed) state.guideDismissed = true;
  }

  function saveProgress() {
    YT.saveData({
      score: state.score,
      streak: state.streak,
      solved: state.solved,
      picksOk: state.picksOk,
      picksBad: state.picksBad,
      linksOk: state.linksOk,
      linksBad: state.linksBad,
      savedSolutions: state.savedSolutions,
      guideDismissed: state.guideDismissed
    });
  }

  function setMode(nextMode) {
    state.mode = nextMode === "wire" ? "wire" : "place";
    if (state.mode === "wire") {
      state.selectedItemId = null;
    } else {
      state.connectSrcSlot = null;
      state.pointerWirePos = null;
    }
    updateModeUI();
    renderPalette();
    renderWiresAndSlots();
  }

  function updateModeUI() {
    const placeBtn = document.getElementById("modePlaceBtn");
    const wireBtn = document.getElementById("modeWireBtn");
    const wrap = document.getElementById("benchWrap");
    placeBtn.classList.toggle("active", state.mode === "place");
    wireBtn.classList.toggle("wire-active", state.mode === "wire");
    wrap.classList.toggle("wire-mode", state.mode === "wire");
  }

  function setFeedback(msg, cls = "") {
    const el = document.getElementById("feedback");
    el.textContent = msg;
    el.className = `feedback-bar${cls ? ` ${cls}` : ""}`;
  }

  function spawnFloatPop(slotOrMidX, slotOrMidY, text, isGood) {
    const stage = document.getElementById("benchStage");
    if (!stage) return;
    const pop = document.createElement("div");
    pop.className = `float-pop ${isGood ? "good" : "bad"}`;
    pop.textContent = text;
    pop.style.left = `${(slotOrMidX / state.canvasW) * 100}%`;
    pop.style.top = `${(slotOrMidY / state.canvasH) * 100}%`;
    stage.appendChild(pop);
    setTimeout(() => pop.remove(), 980);
  }

  // ==================== LEVEL LOADING ====================
  function loadLevel(lv, grp = state.group) {
    state.group = GROUPS.includes(grp) ? grp : "A";
    state.level = Math.max(1, Math.min(LEVELS_PER_GROUP, Number(lv) || 1));
    const key = levelKey(state.group, state.level);
    if (!levelCache.has(key)) {
      levelCache.set(key, buildLevel(state.level, state.group));
    }
    // Clone slot positions fresh on reset/load so positions respect current canvas
    const cached = levelCache.get(key);
    const wrap = document.getElementById("benchWrap");
    const availW = wrap && wrap.clientWidth ? Math.floor(wrap.clientWidth - 4) : 740;
    const idealW = cached.slotCount >= 8 ? Math.max(availW, 920) : Math.max(580, availW);
    const idealH = cached.slotCount >= 8 ? 560 : 470;
    state.canvasW = idealW;
    state.canvasH = idealH;
    const stageEl = document.getElementById("benchStage");
    if (stageEl && wrap) {
      stageEl.style.width = idealW <= wrap.clientWidth ? "100%" : `${idealW}px`;
      stageEl.style.height = `${idealH}px`;
      wrap.style.height = `${Math.min(idealH, Math.round(window.innerHeight * 0.74))}px`;
    }
    const pts = logicalCoordsForSlots(cached.slots, state.canvasW, state.canvasH);
    cached.slots.forEach((s, i) => { s.x = pts[i][0]; s.y = pts[i][1]; });
    state.problem = cached;

    state.mode = "place";
    state.selectedItemId = null;
    state.inspectedItemId = null;
    state.connectSrcSlot = null;
    state.pointerWirePos = null;
    state.hoveredLinkKey = null;
    state.placed = {};
    state.scoredSlots = {};
    state.links = [];
    state.tempBadLinks = [];
    state.scoredLinks = {};
    state.hintsUsed = 0;
    state.levelMistakes = 0;
    state.assisted = false;
    state.paletteFilter = "";
    const searchEl = document.getElementById("paletteSearch");
    if (searchEl) searchEl.value = "";

    document.getElementById("groupSelect").value = state.group;
    document.getElementById("levelSelect").value = String(state.level);
    document.getElementById("hintBox").classList.remove("open");
    document.getElementById("hintBox").textContent = "";
    document.getElementById("nextBtn").style.display = state.solved[key] ? "inline-flex" : "none";
    updateModeUI();
    setFeedback(`Mission ready: place all ${cached.slotCount} valid components (avoid anti-patterns), then wire ${cached.solutionLinks.length} protocol links.`, "");
    render();
  }

  // ==================== COMPONENT INSPECTION ====================
  function openItemPopup(itemId) {
    const item = state.problem?.palette.find((i) => i.id === itemId);
    if (!item) return;
    state.inspectedItemId = item.id;
    document.getElementById("itemModalIcon").innerHTML = svgIcon(item.icon);
    document.getElementById("itemModalTitle").textContent = item.name;
    document.getElementById("itemModalTag").textContent = item.tag;
    document.getElementById("itemModalPlane").textContent = PLANE_LABELS[item.plane] || item.plane;
    document.getElementById("itemModalProto").textContent = item.protocol === "Anti-Pattern Risk" ? "Evaluate Trade-offs" : item.protocol;
    document.getElementById("itemModalDesc").textContent = item.desc;
    document.getElementById("itemModalTech").innerHTML = `<strong>Real-World Examples / Pattern:</strong> ${escHtml(item.tech)}<br /><span style="color:var(--muted);">Evaluate whether this component satisfies the mission SLA, security boundaries, and target role before placing.</span>`;
    document.getElementById("itemModal").classList.add("open");
  }

  // ==================== PLACEMENT & WIRING LOGIC ====================
  function applyPlacement(slotId, itemId) {
    const p = state.problem;
    const slotObj = p.slots.find((s) => s.id === slotId);
    const itemObj = p.palette.find((i) => i.id === itemId);
    if (!slotObj || !itemObj) return;

    const label = slotLabel(slotObj);
    // Remove item if it was already placed in another slot
    for (const [k, v] of Object.entries(state.placed)) {
      if (v === itemId && k !== slotId) delete state.placed[k];
    }

    state.placed[slotId] = itemId;
    state.selectedItemId = null;

    const expected = p.solutionMap[slotId];
    if (itemId === expected) {
      if (!state.scoredSlots[slotId]) {
        state.scoredSlots[slotId] = true;
        state.score += PTS_ITEM_OK;
        state.picksOk += 1;
        spawnFloatPop(slotObj.x, slotObj.y - 24, `+${PTS_ITEM_OK}`, true);
      }
      SFX.placeOk();
      const allSlotsOk = p.slots.every((s) => state.placed[s.id] === p.solutionMap[s.id]);
      if (allSlotsOk && state.links.length < p.solutionLinks.length) {
        state.mode = "wire";
        updateModeUI();
        setFeedback(`All ${p.slotCount} components verified! Switched to ⚡ Wire Flow mode — click two nodes or drag from any ⚡ port to connect.`, "good");
      } else {
        setFeedback(`Verified: ${itemObj.name} assigned to ${label} (${itemObj.protocol}).`, "good");
      }
    } else {
      state.score += PTS_ITEM_BAD;
      state.picksBad += 1;
      state.levelMistakes += 1;
      spawnFloatPop(slotObj.x, slotObj.y - 24, `${PTS_ITEM_BAD}`, false);
      SFX.placeBad();
      if (!itemObj.required && itemObj.risk) {
        setFeedback(`Anti-Pattern Detected (${PTS_ITEM_BAD} pts): "${itemObj.name}" — ${itemObj.risk}`, "bad");
      } else {
        setFeedback(`Role Mismatch (${PTS_ITEM_BAD} pts): "${itemObj.name}" is a valid component, but belongs in a different architectural role than ${label}.`, "bad");
      }
    }
    YT.sendScore(state.score);
    saveProgress();
    render();
  }

  function clearSlot(slotId) {
    if (!state.placed[slotId]) return;
    delete state.placed[slotId];
    SFX.click();
    setFeedback("Cleared mismatched slot. Select the right component from the library.", "");
    render();
  }

  function handleSlotClick(slotId) {
    const p = state.problem;
    const slotObj = p.slots.find((s) => s.id === slotId);
    const label = slotObj ? slotLabel(slotObj) : slotId;

    if (state.selectedItemId && state.mode === "place") {
      applyPlacement(slotId, state.selectedItemId);
      return;
    }

    // Wire interaction (in Wire Mode OR when a source slot is already active)
    if (state.mode === "wire" || state.connectSrcSlot) {
      if (!state.connectSrcSlot) {
        state.connectSrcSlot = slotId;
        SFX.click();
        setFeedback(`Wiring from ${label} — click a target node to create a protocol link (Esc to cancel).`, "");
        renderWiresAndSlots();
      } else if (state.connectSrcSlot === slotId) {
        state.connectSrcSlot = null;
        state.pointerWirePos = null;
        setFeedback("Wire selection cancelled.", "");
        renderWiresAndSlots();
      } else {
        toggleLink(state.connectSrcSlot, slotId);
        state.connectSrcSlot = null;
        state.pointerWirePos = null;
      }
      return;
    }

    // If in place mode with no item selected: clicking a slot starts wiring smoothly if filled, or reminds user
    if (state.placed[slotId]) {
      state.connectSrcSlot = slotId;
      SFX.click();
      setFeedback(`Started wire from ${label} — click another node to link, or select an item in the palette to replace.`, "");
      renderWiresAndSlots();
    } else {
      setFeedback(`Select a component from the left Component Library first, or drag one onto ${label}.`, "");
    }
  }

  function toggleLink(a, b) {
    if (!a || !b || a === b) return;
    const p = state.problem;
    const slotMap = Object.fromEntries(p.slots.map((s) => [s.id, s]));
    const sa = slotMap[a], sb = slotMap[b];
    const labelA = sa ? slotLabel(sa) : a;
    const labelB = sb ? slotLabel(sb) : b;
    const key = linkKey(a, b);
    const existingIdx = state.links.findIndex(([x, y]) => linkKey(x, y) === key);

    if (existingIdx >= 0) {
      state.links.splice(existingIdx, 1);
      SFX.click();
      setFeedback(`Removed link ${labelA} ↔ ${labelB}.`, "");
      render();
      return;
    }

    const valid = p.solutionLinks.some(([x, y]) => linkKey(x, y) === key);
    const midX = sa && sb ? (sa.x + sb.x) / 2 : state.canvasW / 2;
    const midY = sa && sb ? (sa.y + sb.y) / 2 : state.canvasH / 2;

    if (valid) {
      state.links.push([a, b]);
      if (!state.scoredLinks[key]) {
        state.scoredLinks[key] = true;
        state.score += PTS_LINK_OK;
        state.linksOk += 1;
        spawnFloatPop(midX, midY, `+${PTS_LINK_OK}`, true);
      }
      const meta = p.linkMeta[key];
      const arrow = meta?.bidirectional ? "↔" : "→";
      const fromName = meta ? slotLabel(slotMap[meta.from]) : labelA;
      const toName = meta ? slotLabel(slotMap[meta.to]) : labelB;
      SFX.linkOk();
      setFeedback(
        `Valid Link (+${PTS_LINK_OK} pts): ${fromName} ${arrow} ${toName} [${meta?.flowType} · ${meta?.protocol}] — ${meta?.description}`,
        "good"
      );
    } else {
      state.score += PTS_LINK_BAD;
      state.linksBad += 1;
      state.levelMistakes += 1;
      spawnFloatPop(midX, midY, `${PTS_LINK_BAD}`, false);
      const badId = `${key}_${Date.now()}_${Math.random()}`;
      state.tempBadLinks.push({ id: badId, a, b });
      SFX.linkBad();
      setFeedback(
        `Invalid Flow (${PTS_LINK_BAD} pts): ${labelA} should not connect directly to ${labelB}. Check intermediate gateways, brokers, or security planes.`,
        "bad"
      );
      setTimeout(() => {
        state.tempBadLinks = state.tempBadLinks.filter((w) => w.id !== badId);
        renderWiresOnly();
      }, 2200);
    }
    YT.sendScore(state.score);
    saveProgress();
    render();
  }

  // ==================== PROGRESSIVE HINTS ====================
  function showNextHint() {
    const p = state.problem;
    if (!p) return;
    state.hintsUsed = Math.min(3, state.hintsUsed + 1);
    const box = document.getElementById("hintBox");

    const badSlot = p.slots.find((s) => state.placed[s.id] !== p.solutionMap[s.id]);
    const activeKeys = new Set(state.links.map(([a, b]) => linkKey(a, b)));
    const missingEdge = p.solutionLinks.find(([a, b]) => !activeKeys.has(linkKey(a, b)));
    const itemMap = Object.fromEntries(p.palette.map((i) => [i.id, i]));
    const slotMap = Object.fromEntries(p.slots.map((s) => [s.id, s]));

    let text = "";
    if (state.hintsUsed === 1) {
      if (badSlot) {
        const exp = itemMap[p.solutionMap[badSlot.id]];
        text = `Hint 1/3 (Component Guidance): Role "${slotLabel(badSlot)}" belongs to the ${PLANE_LABELS[badSlot.plane]} plane and requires "${exp.protocol}" capabilities (e.g. ${exp.tech}).`;
      } else if (missingEdge) {
        const meta = p.linkMeta[linkKey(missingEdge[0], missingEdge[1])];
        text = `Hint 1/3 (Flow Guidance): Look for an unwired "${meta.flowType}" (${meta.protocol}) flow originating from "${slotLabel(slotMap[meta.from])}".`;
      } else {
        text = `Hint 1/3: All slots and links look complete — click Verify Architecture!`;
      }
    } else if (state.hintsUsed === 2) {
      if (badSlot) {
        const exp = itemMap[p.solutionMap[badSlot.id]];
        text = `Hint 2/3 (Direct Match): Place "${exp.name}" into "${slotLabel(badSlot)}". Avoid anti-patterns that violate ${p.context.sla} or ${p.context.reg}.`;
      } else if (missingEdge) {
        const meta = p.linkMeta[linkKey(missingEdge[0], missingEdge[1])];
        text = `Hint 2/3 (Direct Link): Wire "${slotLabel(slotMap[meta.from])}" ${meta.bidirectional ? "↔" : "→"} "${slotLabel(slotMap[meta.to])}" for ${meta.flowType}.`;
      } else {
        text = `Hint 2/3: Ready to verify! Click Verify Architecture.`;
      }
    } else {
      const remSlots = p.slots.filter((s) => state.placed[s.id] !== p.solutionMap[s.id]);
      const remEdges = p.solutionLinks.filter(([a, b]) => !activeKeys.has(linkKey(a, b)));
      const parts = [];
      if (remSlots.length) {
        parts.push("Remaining slots: " + remSlots.slice(0, 3).map((s) => `${slotLabel(s)} ← ${itemMap[p.solutionMap[s.id]].name}`).join("; "));
      }
      if (remEdges.length) {
        parts.push("Remaining links: " + remEdges.slice(0, 3).map(([a, b]) => {
          const m = p.linkMeta[linkKey(a, b)];
          return `${slotLabel(slotMap[m.from])} ${m.bidirectional ? "↔" : "→"} ${slotLabel(slotMap[m.to])}`;
        }).join("; "));
      }
      text = `Hint 3/3 (Blueprint Audit): ${parts.length ? parts.join(" | ") : "Everything is wired — click Verify Architecture!"}`;
    }

    box.textContent = text;
    box.classList.add("open");
    SFX.click();
    render();
  }

  // ==================== VERIFY & VICTORY ====================
  function verifyDesign() {
    const p = state.problem;
    const allItemsOk = p.slots.every((s) => state.placed[s.id] === p.solutionMap[s.id]);
    const reqKeys = new Set(p.solutionLinks.map(([a, b]) => linkKey(a, b)));
    const curKeys = new Set(state.links.map(([a, b]) => linkKey(a, b)));
    const allLinksOk = [...reqKeys].every((k) => curKeys.has(k)) && curKeys.size === reqKeys.size;

    if (allItemsOk && allLinksOk) {
      const key = levelKey(state.group, state.level);
      const bonus = state.assisted ? 0 : PTS_SOLVE;
      if (!state.solved[key]) {
        state.solved[key] = true;
        state.score += bonus;
        state.streak += 1;
      }
      YT.sendScore(state.score);
      saveProgress();
      SFX.solve();

      // Update level option checkmark without rebuilding full list
      const sel = document.getElementById("levelSelect");
      const opt = sel.querySelector(`option[value="${state.level}"]`);
      if (opt && !opt.textContent.includes("✓")) opt.textContent += " ✓";

      const stars = state.assisted ? 1 : (state.levelMistakes === 0 && state.hintsUsed === 0 ? 3 : (state.levelMistakes <= 2 ? 2 : 1));
      document.getElementById("completeStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
      document.getElementById("completeTitle").textContent = `${p.title} — Verified!`;
      document.getElementById("completeText").textContent = state.assisted
        ? `Reference architecture verified (assisted mode). Total Score: ${state.score.toLocaleString()}`
        : `All ${p.slotCount} components and ${p.solutionLinks.length} protocol flows verified! Solve Bonus +${bonus} · Total Score: ${state.score.toLocaleString()}`;

      const tBox = document.getElementById("completeTakeaways");
      tBox.innerHTML = `<h3>Key Architectural Takeaways</h3><ul>${(p.takeaways || []).map((t) => `<li>${escHtml(t)}</li>`).join("")}</ul>`;

      document.getElementById("nextBtn").style.display = "inline-flex";
      document.getElementById("completeOverlay").classList.add("open");
      setFeedback(`Architecture verified! Earned ${stars}/3 stars.`, "good");
      render();
    } else {
      const badSlots = p.slots.filter((s) => state.placed[s.id] !== p.solutionMap[s.id]);
      const missingLinks = [...reqKeys].filter((k) => !curKeys.has(k)).length;
      SFX.linkBad();
      setFeedback(
        `Verification Incomplete: ${badSlots.length} role slot(s) need valid components and ${missingLinks} protocol link(s) remain unwired.`,
        "bad"
      );
    }
  }

  function showFinalSolution() {
    const p = state.problem;
    state.placed = { ...p.solutionMap };
    state.links = p.solutionLinks.map(([a, b]) => [a, b]);
    state.tempBadLinks = [];
    state.assisted = true;
    state.selectedItemId = null;
    state.connectSrcSlot = null;
    state.pointerWirePos = null;
    const pts = logicalCoordsForSlots(p.slots, state.canvasW, state.canvasH);
    p.slots.forEach((s, i) => { s.x = pts[i][0]; s.y = pts[i][1]; });
    setFeedback("Reference architecture applied. Inspect each node and protocol flow, then click Verify Architecture.", "");
    render();
  }

  // ==================== RENDERING: PALETTE ====================
  function renderPalette() {
    const p = state.problem;
    if (!p) return;
    const placedSlotByItem = {};
    for (const [sid, iid] of Object.entries(state.placed)) placedSlotByItem[iid] = sid;

    const filter = state.paletteFilter.trim().toLowerCase();
    const visibleItems = p.palette.filter((item) => {
      if (!filter) return true;
      return (
        item.name.toLowerCase().includes(filter) ||
        item.tech.toLowerCase().includes(filter) ||
        item.protocol.toLowerCase().includes(filter)
      );
    });

    document.getElementById("paletteCountPill").textContent = `${visibleItems.length} / ${p.palette.length}`;
    const el = document.getElementById("palette");
    el.innerHTML = "";

    for (const item of visibleItems) {
      const row = document.createElement("div");
      row.className = "item-row";

      const placedSlot = placedSlotByItem[item.id];
      const isPlacedOk = placedSlot && p.solutionMap[placedSlot] === item.id;
      const isPlacedWrong = placedSlot && !isPlacedOk;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.draggable = true;
      btn.style.setProperty("--plane-color", PLANE_COLORS[item.plane] || "#dfb85c");
      btn.className = `item-btn${state.selectedItemId === item.id ? " selected" : ""}${isPlacedOk ? " placed" : ""}${isPlacedWrong ? " placed-wrong" : ""}`;
      btn.innerHTML = `
        <span class="item-left">
          ${svgIcon(item.icon)}
          <span class="item-meta">
            <span class="item-name">${escHtml(item.name)}</span>
            <span class="item-tech">${escHtml(item.tech)}</span>
          </span>
        </span>
        <span class="item-status">${isPlacedOk ? "✓ Set" : (isPlacedWrong ? "! Fix" : item.tag.slice(0, 5))}</span>
      `;

      btn.addEventListener("click", () => {
        state.mode = "place";
        updateModeUI();
        state.selectedItemId = state.selectedItemId === item.id ? null : item.id;
        state.connectSrcSlot = null;
        state.pointerWirePos = null;
        SFX.click();
        if (state.selectedItemId) {
          setFeedback(`Selected "${item.name}" — click its matching role slot on the workbench.`, "");
        }
        renderPalette();
        renderWiresOnly();
      });

      btn.addEventListener("dragstart", (e) => {
        state.mode = "place";
        updateModeUI();
        state.selectedItemId = item.id;
        e.dataTransfer.setData("text/plain", item.id);
        e.dataTransfer.effectAllowed = "move";
      });

      const qBtn = document.createElement("button");
      qBtn.type = "button";
      qBtn.className = "info-btn";
      qBtn.setAttribute("aria-label", `Inspect ${item.name}`);
      qBtn.title = `Inspect ${item.name} specification`;
      qBtn.textContent = "?";
      qBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openItemPopup(item.id);
      });

      row.appendChild(btn);
      row.appendChild(qBtn);
      el.appendChild(row);
    }
  }

  // ==================== GEOMETRY: EDGE-TO-EDGE BEZIER INTERSECTION ====================
  function rectEdgePoint(cx, cy, tx, ty, halfW, halfH) {
    const dx = tx - cx;
    const dy = ty - cy;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return [cx, cy];
    const sx = Math.abs(dx) > 0.01 ? halfW / Math.abs(dx) : Infinity;
    const sy = Math.abs(dy) > 0.01 ? halfH / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  }

  function curvedPath(x1, y1, x2, y2, idxSeed = 0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const curveAmp = Math.min(34, dist * 0.14) * (idxSeed % 2 === 0 ? 1 : -1);
    const cx = (x1 + x2) / 2 + nx * curveAmp;
    const cy = (y1 + y2) / 2 + ny * curveAmp;
    const mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
    const my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
    return {
      d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      dRev: `M ${x2.toFixed(1)} ${y2.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`,
      mx,
      my
    };
  }

  // ==================== RENDERING: WIRES & SLOTS ====================
  function renderWiresAndSlots() {
    const p = state.problem;
    if (!p) return;
    renderWiresOnly();

    const layer = document.getElementById("slotsLayer");
    layer.innerHTML = "";
    const itemMap = Object.fromEntries(p.palette.map((i) => [i.id, i]));

    for (const s of p.slots) {
      const div = document.createElement("div");
      div.setAttribute("role", "button");
      div.tabIndex = 0;
      div.dataset.slotId = s.id;
      div.style.setProperty("--plane-color", PLANE_COLORS[s.plane] || "#dfb85c");

      const placedId = state.placed[s.id];
      const placedItem = placedId ? itemMap[placedId] : null;
      const isOk = placedItem && p.solutionMap[s.id] === placedId;
      const isBad = placedItem && !isOk;
      const isSrc = state.connectSrcSlot === s.id;

      div.className = `slot${isOk ? " filled-ok" : ""}${isBad ? " filled-bad" : ""}${isSrc ? " connect-src" : ""}`;
      div.style.left = `${(s.x / state.canvasW) * 100}%`;
      div.style.top = `${(s.y / state.canvasH) * 100}%`;

      div.innerHTML = `
        <div class="slot-head">
          <span class="slot-role" title="${escHtml(slotLabel(s))}">${escHtml(slotLabel(s))}</span>
          ${isOk ? `<span class="slot-badge ok" title="Verified component">✓</span>` : ""}
          ${isBad ? `<span class="slot-badge bad" data-clear-slot="${s.id}" title="Wrong component — click to clear">×</span>` : ""}
        </div>
        ${placedItem ? svgIcon(placedItem.icon) : ""}
        <div class="${placedItem ? "slot-item" : "slot-empty-hint"}">${placedItem ? escHtml(placedItem.name) : "Drop or click to place"}</div>
        ${placedItem ? `<div class="slot-tech">${escHtml(placedItem.tech)}</div>` : ""}
        <button type="button" class="slot-port" data-port-slot="${s.id}" title="Drag or click to wire from ${escHtml(s.roleName)}" aria-label="Wire from ${escHtml(s.roleName)}">⚡</button>
      `;

      // Clear mismatched item button
      const clearBtn = div.querySelector("[data-clear-slot]");
      if (clearBtn) {
        clearBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
        clearBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          clearSlot(s.id);
        });
      }

      // Dedicated wire port: supports BOTH click-to-wire AND drag-to-wire!
      const portBtn = div.querySelector("[data-port-slot]");
      if (portBtn) {
        portBtn.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          if (e.button !== 0 && e.pointerType === "mouse") return;
          state.selectedItemId = null;
          state.connectSrcSlot = s.id;
          const rect = layer.getBoundingClientRect();
          state.pointerWirePos = {
            x: ((e.clientX - rect.left) / rect.width) * state.canvasW,
            y: ((e.clientY - rect.top) / rect.height) * state.canvasH
          };
          setFeedback(`Dragging wire from ${slotLabel(s)} — release on target node to connect.`, "");
          renderWiresOnly();

          const startX = e.clientX, startY = e.clientY;
          let draggedWire = false;

          const onMove = (ev) => {
            if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) draggedWire = true;
            const r = layer.getBoundingClientRect();
            state.pointerWirePos = {
              x: ((ev.clientX - r.left) / r.width) * state.canvasW,
              y: ((ev.clientY - r.top) / r.height) * state.canvasH
            };
            renderWiresOnly();
          };
          const onUp = (ev) => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            if (draggedWire) {
              const targetEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.("[data-slot-id]");
              const targetId = targetEl?.dataset?.slotId;
              state.pointerWirePos = null;
              if (targetId && targetId !== s.id) {
                toggleLink(s.id, targetId);
                state.connectSrcSlot = null;
              } else {
                state.connectSrcSlot = null;
                renderWiresAndSlots();
              }
            }
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
        });
        portBtn.addEventListener("click", (e) => e.stopPropagation());
      }

      // HTML5 drag-and-drop from palette
      div.addEventListener("dragover", (e) => {
        e.preventDefault();
        div.classList.add("drop-target");
      });
      div.addEventListener("dragleave", () => div.classList.remove("drop-target"));
      div.addEventListener("drop", (e) => {
        e.preventDefault();
        div.classList.remove("drop-target");
        const droppedId = e.dataTransfer.getData("text/plain") || state.selectedItemId;
        if (droppedId) applyPlacement(s.id, droppedId);
      });

      // Node dragging on canvas
      let dragState = null;
      div.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        if (state.mode === "wire") return; // In wire mode, clicks wire cleanly without accidental drag
        const rect = layer.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const curX = (s.x / state.canvasW) * rect.width;
        const curY = (s.y / state.canvasH) * rect.height;
        dragState = {
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          offsetX: e.clientX - (rect.left + curX),
          offsetY: e.clientY - (rect.top + curY),
          moved: false
        };
        div.setPointerCapture(e.pointerId);
      });

      div.addEventListener("pointermove", (e) => {
        if (!dragState || dragState.pointerId !== e.pointerId) return;
        const dx = e.clientX - dragState.startClientX;
        const dy = e.clientY - dragState.startClientY;
        if (!dragState.moved && Math.hypot(dx, dy) > 6) {
          dragState.moved = true;
          div.classList.add("dragging");
        }
        if (!dragState.moved) return;
        const rect = layer.getBoundingClientRect();
        const localX = e.clientX - rect.left - dragState.offsetX;
        const localY = e.clientY - rect.top - dragState.offsetY;
        s.x = Math.max(88, Math.min(state.canvasW - 88, Math.round((localX / rect.width) * state.canvasW)));
        s.y = Math.max(54, Math.min(state.canvasH - 54, Math.round((localY / rect.height) * state.canvasH)));
        div.style.left = `${(s.x / state.canvasW) * 100}%`;
        div.style.top = `${(s.y / state.canvasH) * 100}%`;
        renderWiresOnly();
      });

      const finishDrag = (e) => {
        if (!dragState || dragState.pointerId !== e.pointerId) return;
        const wasMoved = dragState.moved;
        dragState = null;
        div.classList.remove("dragging");
        if (div.hasPointerCapture(e.pointerId)) {
          try { div.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        if (wasMoved) {
          div.dataset.suppressClick = "1";
          setTimeout(() => { delete div.dataset.suppressClick; }, 60);
        }
      };
      div.addEventListener("pointerup", finishDrag);
      div.addEventListener("pointercancel", finishDrag);

      div.addEventListener("click", () => {
        if (div.dataset.suppressClick === "1") return;
        handleSlotClick(s.id);
      });
      div.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSlotClick(s.id);
        }
      });

      layer.appendChild(div);
    }
  }

  function renderWiresOnly() {
    const p = state.problem;
    if (!p || !Array.isArray(p.slots)) return;
    const slotMap = Object.fromEntries(p.slots.map((s) => [s.id, s]));
    const slotLabelMap = Object.fromEntries(p.slots.map((s) => [s.id, slotLabel(s)]));
    const svg = document.getElementById("wireSvg");
    const stage = document.getElementById("benchStage");
    const stageW = Math.max(1, stage ? stage.clientWidth : state.canvasW);
    const stageH = Math.max(1, stage ? stage.clientHeight : state.canvasH);
    const scaleX = stageW / state.canvasW;
    const scaleY = stageH / state.canvasH;
    svg.setAttribute("viewBox", `0 0 ${stageW} ${stageH}`);
    svg.setAttribute("preserveAspectRatio", "none");

    const defs = `
      <defs>
        <marker id="arrowOkEnd" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 10 5 L 0 8.8 z" fill="#4ade80" />
        </marker>
        <marker id="arrowBadEnd" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 10 5 L 0 8.8 z" fill="#f87171" />
        </marker>
        <marker id="arrowPreview" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.2 L 10 5 L 0 8.8 z" fill="#38bdf8" />
        </marker>
      </defs>
    `;

    const halfW = 79, halfH = 42;
    const pathLayer = [];
    const dotsLayer = [];
    const labelPlacements = [];

    state.links.forEach(([a, b], idx) => {
      const key = linkKey(a, b);
      const meta = p.linkMeta[key];
      const fromId = meta ? meta.from : a;
      const toId = meta ? meta.to : b;
      const sa = slotMap[fromId], sb = slotMap[toId];
      if (!sa || !sb) return;

      const cx1 = sa.x * scaleX, cy1 = sa.y * scaleY;
      const cx2 = sb.x * scaleX, cy2 = sb.y * scaleY;
      const [x1, y1] = rectEdgePoint(cx1, cy1, cx2, cy2, halfW, halfH);
      const [x2, y2] = rectEdgePoint(cx2, cy2, cx1, cy1, halfW, halfH);
      const { d, dRev, mx, my } = curvedPath(x1, y1, x2, y2, idx);
      const markerStart = meta?.bidirectional ? 'marker-start="url(#arrowOkEnd)"' : "";
      const pid = `wp_${idx}`;

      pathLayer.push(`
        <g class="wire-group" data-wire-key="${key}">
          <path id="${pid}" class="wire-path" d="${d}" fill="none" stroke="#4ade80" stroke-width="2.6" stroke-linecap="round" ${markerStart} marker-end="url(#arrowOkEnd)" />
          <path class="wire-hit" data-wire-a="${fromId}" data-wire-b="${toId}" data-wire-key="${key}" d="${d}" fill="none" stroke="transparent" stroke-width="14" />
        </g>
      `);

      dotsLayer.push(`
        <circle r="3.1" fill="#bbf7d0" opacity="0.92">
          <animateMotion dur="2.1s" repeatCount="indefinite" path="${d}" />
        </circle>
        ${meta?.bidirectional ? `<circle r="2.7" fill="#7dd3fc" opacity="0.88"><animateMotion dur="2.4s" begin="1.1s" repeatCount="indefinite" path="${dRev}" /></circle>` : ""}
      `);

      if (state.wireLabelMode !== "off") {
        const txt = state.wireLabelMode === "full"
          ? `${meta?.flowType || "Flow"} · ${meta?.protocol || ""}`
          : (meta?.flowType || "Flow");
        const boxW = Math.max(72, Math.min(230, txt.length * 5.5 + 16));
        labelPlacements.push({ fromId, toId, key, txt, boxW, x: mx, y: my });
      }
    });

    // De-overlap protocol pill labels against each other and node boxes
    for (let iter = 0; iter < 8; iter++) {
      for (let i = 0; i < labelPlacements.length; i++) {
        const lp = labelPlacements[i];
        // Push away from other labels
        for (let j = i + 1; j < labelPlacements.length; j++) {
          const op = labelPlacements[j];
          const minDx = (lp.boxW + op.boxW) / 2 + 6;
          if (Math.abs(lp.x - op.x) < minDx && Math.abs(lp.y - op.y) < 22) {
            const dy = lp.y <= op.y ? -11 : 11;
            lp.y += dy;
            op.y -= dy;
          }
        }
        // Push away from node boxes
        for (const s of p.slots) {
          const sx = s.x * scaleX, sy = s.y * scaleY;
          if (Math.abs(lp.x - sx) < halfW + lp.boxW / 2 - 8 && Math.abs(lp.y - sy) < halfH + 11) {
            lp.y += lp.y < sy ? -12 : 12;
          }
        }
        lp.x = Math.max(lp.boxW / 2 + 6, Math.min(stageW - lp.boxW / 2 - 6, lp.x));
        lp.y = Math.max(14, Math.min(stageH - 14, lp.y));
      }
    }

    const labelsLayer = labelPlacements.map((lp) => `
      <g class="wire-label-g" data-wire-a="${lp.fromId}" data-wire-b="${lp.toId}" data-wire-key="${lp.key}" transform="translate(${lp.x.toFixed(1)}, ${lp.y.toFixed(1)})">
        <rect x="${(-lp.boxW / 2).toFixed(1)}" y="-9.5" width="${lp.boxW.toFixed(1)}" height="19" rx="6" fill="rgba(7,13,24,0.96)" stroke="rgba(74,222,128,0.72)" stroke-width="1" />
        <text x="0" y="3.2" text-anchor="middle" fill="#dcfce7" font-size="8.8" font-weight="700">${escHtml(lp.txt)}</text>
      </g>
    `);

    const goodSvg = `<g class="wires-paths-layer">${pathLayer.join("")}</g><g class="wires-dots-layer">${dotsLayer.join("")}</g><g class="wires-labels-layer">${labelsLayer.join("")}</g>`;

    const badSvg = state.tempBadLinks.map((w) => {
      const sa = slotMap[w.a], sb = slotMap[w.b];
      if (!sa || !sb) return "";
      const [x1, y1] = rectEdgePoint(sa.x * scaleX, sa.y * scaleY, sb.x * scaleX, sb.y * scaleY, halfW, halfH);
      const [x2, y2] = rectEdgePoint(sb.x * scaleX, sb.y * scaleY, sa.x * scaleX, sa.y * scaleY, halfW, halfH);
      const { d } = curvedPath(x1, y1, x2, y2, 1);
      return `<path class="bad-wire" d="${d}" fill="none" stroke="#f87171" stroke-width="3.6" stroke-dasharray="9 6" stroke-linecap="round" marker-end="url(#arrowBadEnd)" />`;
    }).join("");

    // Live rubber-band wire preview when wiring!
    let previewSvg = "";
    if (state.connectSrcSlot && state.pointerWirePos) {
      const sa = slotMap[state.connectSrcSlot];
      if (sa) {
        const tx = state.pointerWirePos.x * scaleX;
        const ty = state.pointerWirePos.y * scaleY;
        const [x1, y1] = rectEdgePoint(sa.x * scaleX, sa.y * scaleY, tx, ty, halfW, halfH);
        const { d } = curvedPath(x1, y1, tx, ty, 0);
        previewSvg = `<path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" marker-end="url(#arrowPreview)" />`;
      }
    }

    svg.innerHTML = defs + goodSvg + badSvg + previewSvg;

    // Bind click-to-remove and hover-to-highlight on wires
    svg.querySelectorAll("[data-wire-a]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleLink(el.dataset.wireA, el.dataset.wireB);
      });
      el.addEventListener("mouseenter", () => {
        state.hoveredLinkKey = el.dataset.wireKey;
        highlightConnectorChip(state.hoveredLinkKey);
      });
      el.addEventListener("mouseleave", () => {
        state.hoveredLinkKey = null;
        highlightConnectorChip(null);
      });
    });

    renderConnectorPanel(slotLabelMap);
  }

  function highlightConnectorChip(key) {
    document.querySelectorAll(".connector-chip").forEach((c) => {
      c.classList.toggle("highlighted", Boolean(key && c.dataset.linkKey === key));
    });
  }

  function renderConnectorPanel(slotLabelMap) {
    const p = state.problem;
    const listEl = document.getElementById("connectorList");
    const pillEl = document.getElementById("connectorStatusPill");
    if (!p || !listEl || !pillEl) return;

    const reqLinks = p.solutionLinks || [];
    pillEl.textContent = `${state.links.length} / ${reqLinks.length} Wired`;

    if (!state.links.length) {
      listEl.innerHTML = `<div class="muted">No connections wired yet. Drag from any node's <strong>⚡</strong> port or switch to <strong>⚡ Wire Flow</strong> mode to inspect live protocols and payloads.</div>`;
      return;
    }

    listEl.innerHTML = state.links.map(([a, b]) => {
      const key = linkKey(a, b);
      const meta = p.linkMeta[key];
      const fromName = slotLabelMap[meta?.from || a] || a;
      const toName = slotLabelMap[meta?.to || b] || b;
      const arrow = meta?.bidirectional ? "↔" : "→";
      return `
        <div class="connector-chip${state.hoveredLinkKey === key ? " highlighted" : ""}" data-link-key="${key}">
          <div class="connector-chip-head">
            <strong>${escHtml(fromName)} ${arrow} ${escHtml(toName)}</strong>
            <span class="proto-badge">${escHtml(meta?.protocol || "Flow")}</span>
          </div>
          <div style="color:var(--text-soft);">${escHtml(meta?.description || "")}</div>
          <div style="margin-top:3px;color:#bae6fd;"><strong>Req / In:</strong> ${escHtml(meta?.inPayload || "")}</div>
          <div style="color:#bbf7d0;"><strong>Res / Out:</strong> ${escHtml(meta?.outPayload || "")}</div>
        </div>
      `;
    }).join("");
  }

  function render() {
    const p = state.problem;
    if (!p) return;

    document.getElementById("levelPill").textContent = `Group ${state.group} · Lv ${p.level} / ${LEVELS_PER_GROUP}`;
    document.getElementById("discPill").textContent = p.disc;
    document.getElementById("countPill").textContent = `${p.slotCount} Nodes · ${p.solutionLinks.length} Flows`;
    document.getElementById("problemTitle").textContent = p.title;
    document.getElementById("problemDesc").textContent = p.desc;

    const ctx = p.context;
    document.getElementById("scenarioPills").innerHTML = `
      <span class="pill subtle">${escHtml(ctx.vertical)}</span>
      <span class="pill good">${escHtml(ctx.sla)}</span>
      <span class="pill disc">${escHtml(ctx.target)}</span>
      <span class="pill">${escHtml(ctx.reg)}</span>
    `;

    document.getElementById("scoreHud").textContent = `Score: ${state.score.toLocaleString()}`;
    document.getElementById("streakHud").textContent = `Streak: ${state.streak}`;

    const verifiedSlots = p.slots.filter((s) => state.placed[s.id] === p.solutionMap[s.id]).length;
    const reqLinks = p.solutionLinks.length;
    document.getElementById("slotsProgTxt").textContent = `${verifiedSlots} / ${p.slotCount}`;
    document.getElementById("slotsProgBar").style.width = `${Math.round((verifiedSlots / p.slotCount) * 100)}%`;
    document.getElementById("linksProgTxt").textContent = `${state.links.length} / ${reqLinks}`;
    document.getElementById("linksProgBar").style.width = `${Math.round((state.links.length / Math.max(1, reqLinks)) * 100)}%`;

    const globalSolved = Object.keys(state.solved).length;
    const groupSolved = Object.keys(state.solved).filter((k) => k.startsWith(`${state.group}:`)).length;
    const totalActions = state.picksOk + state.picksBad + state.linksOk + state.linksBad;
    const acc = totalActions ? Math.round(((state.picksOk + state.linksOk) / totalActions) * 100) : 100;

    document.getElementById("solvedHud").textContent = `${globalSolved} / ${TOTAL_LEVELS}`;
    document.getElementById("groupSolvedHud").textContent = `${groupSolved} / ${LEVELS_PER_GROUP}`;
    document.getElementById("accHud").textContent = `${acc}%`;
    document.getElementById("picksHud").textContent = String(state.picksOk);
    document.getElementById("wrongPicksHud").textContent = String(state.picksBad);
    document.getElementById("linksHud").textContent = String(state.linksOk);
    document.getElementById("wrongLinksHud").textContent = String(state.linksBad);
    document.getElementById("hintBtn").textContent = `Hint (${state.hintsUsed}/3)`;
    document.getElementById("savedListBtn").textContent = `Saved (${state.savedSolutions.length})`;
    document.getElementById("showNumsChk").checked = state.showSlotNumbers;
    document.getElementById("canvasSizeHud").textContent = `${state.canvasW}×${state.canvasH}`;
    document.getElementById("guideStrip").classList.toggle("hidden", state.guideDismissed);

    renderPalette();
    renderWiresAndSlots();
  }

  // ==================== LEVEL & GROUP SELECTORS (RACE-FREE) ====================
  function populateGroupSelect() {
    const gSel = document.getElementById("groupSelect");
    gSel.innerHTML = "";
    for (const g of GROUPS) {
      const o = document.createElement("option");
      o.value = g;
      o.textContent = `${GROUP_LABELS[g]} (500)`;
      gSel.appendChild(o);
    }
    gSel.value = state.group;
  }

  function streamLevelsAsync() {
    const token = ++streamToken;
    const sel = document.getElementById("levelSelect");
    sel.innerHTML = "";
    const gIdx = Math.max(0, GROUPS.indexOf(state.group));
    const [minS, maxS] = GROUP_SLOT_RANGE[state.group] || [4, 10];
    let done = 0;

    const step = () => {
      if (token !== streamToken) return;
      const start = done + 1;
      const end = Math.min(LEVELS_PER_GROUP, done + 125);
      const frag = document.createDocumentFragment();
      for (let l = start; l <= end; l++) {
        const o = document.createElement("option");
        o.value = String(l);
        const seed = gIdx * LEVELS_PER_GROUP + l;
        const bp = BLUEPRINTS[(seed - 1) % BLUEPRINTS.length];
        const cnt = minS + ((seed - 1) % (maxS - minS + 1));
        const k = levelKey(state.group, l);
        o.textContent = `${state.group}-${l} [${bp.disc.slice(0, 5)}·${cnt}]${state.solved[k] ? " ✓" : ""}`;
        frag.appendChild(o);
      }
      sel.appendChild(frag);
      sel.value = String(state.level);
      done = end;
      if (done < LEVELS_PER_GROUP) setTimeout(step, 4);
    };
    step();
  }

  // ==================== CANVAS RESIZING ====================
  const MIN_W = 560, MAX_W = 1920, MIN_H = 420, MAX_H = 1200;
  function applyCanvasSize(w, h) {
    const nextW = Math.max(MIN_W, Math.min(MAX_W, Math.round(Number(w) || 820)));
    const nextH = Math.max(MIN_H, Math.min(MAX_H, Math.round(Number(h) || 490)));
    const prevW = state.canvasW || 820;
    const prevH = state.canvasH || 490;
    state.canvasW = nextW;
    state.canvasH = nextH;

    const stage = document.getElementById("benchStage");
    const wrap = document.getElementById("benchWrap");
    stage.style.width = nextW <= wrap.clientWidth ? "100%" : `${nextW}px`;
    stage.style.height = `${nextH}px`;
    wrap.style.height = `${Math.min(nextH, Math.round(window.innerHeight * 0.76))}px`;
    document.getElementById("canvasSizeHud").textContent = `${nextW}×${nextH}`;

    if (state.problem?.slots) {
      for (const s of state.problem.slots) {
        s.x = Math.max(88, Math.min(nextW - 88, Math.round((s.x / prevW) * nextW)));
        s.y = Math.max(54, Math.min(nextH - 54, Math.round((s.y / prevH) * nextH)));
      }
      renderWiresAndSlots();
    }
  }

  // Live rubber-band pointer tracking in Wire Mode
  document.getElementById("benchStage").addEventListener("pointermove", (e) => {
    if (!state.connectSrcSlot) return;
    const layer = document.getElementById("slotsLayer");
    const rect = layer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.pointerWirePos = {
      x: ((e.clientX - rect.left) / rect.width) * state.canvasW,
      y: ((e.clientY - rect.top) / rect.height) * state.canvasH
    };
    renderWiresOnly();
  });

  // ==================== SAVED BLUEPRINTS & EXPORTS (JSON / MD / VECTOR PDF) ====================
  function saveCurrentSolution() {
    const p = state.problem;
    const itemMap = Object.fromEntries(p.palette.map((i) => [i.id, i]));
    const slotMap = Object.fromEntries(p.slots.map((s) => [s.id, s]));

    const selectedItems = p.slots.map((s) => {
      const pid = state.placed[s.id];
      const it = pid ? itemMap[pid] : null;
      return {
        slotId: s.id,
        role: s.roleName,
        seq: s.seq,
        plane: s.plane,
        x: s.x,
        y: s.y,
        itemId: it ? it.id : null,
        itemName: it ? it.name : "Empty Slot",
        tech: it ? it.tech : "",
        tag: it ? it.tag : "Unassigned",
        description: it ? it.desc : "No component assigned.",
        matchesExpected: it ? it.id === p.solutionMap[s.id] : false
      };
    });

    const links = state.links.map(([a, b]) => {
      const meta = p.linkMeta[linkKey(a, b)];
      return {
        fromSlot: meta?.from || a,
        toSlot: meta?.to || b,
        fromRole: slotMap[meta?.from || a]?.roleName || a,
        toRole: slotMap[meta?.to || b]?.roleName || b,
        bidirectional: Boolean(meta?.bidirectional),
        flowType: meta?.flowType || "Flow",
        protocol: meta?.protocol || "",
        inPayload: meta?.inPayload || "",
        outPayload: meta?.outPayload || "",
        description: meta?.description || ""
      };
    });

    state.savedSolutions.unshift({
      id: `sol_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      group: p.group,
      level: p.level,
      discipline: p.disc,
      context: p.context,
      title: p.title,
      designDescription: p.desc,
      slotCount: p.slotCount,
      canvasW: state.canvasW,
      canvasH: state.canvasH,
      scoreAtSave: state.score,
      assisted: state.assisted,
      selectedItems,
      links
    });
    if (state.savedSolutions.length > 200) state.savedSolutions.length = 200;
    saveProgress();
    SFX.placeOk();
    setFeedback(`Blueprint saved for ${p.title}.`, "good");
    render();
  }

  function downloadBlob(filename, content, mime) {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
    } catch (_) {}
  }

  function slugify(s) {
    return String(s || "blueprint").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "blueprint";
  }

  function buildMarkdownExport() {
    const out = ["# Royal Software Architecture Studio — Saved Blueprints", ""];
    for (const r of state.savedSolutions) {
      out.push(`## ${r.title} (${r.discipline} · Group ${r.group || "A"} Lv ${r.level})`);
      out.push(`- **Saved:** ${r.savedAt} | **Score:** ${r.scoreAtSave}`);
      out.push(`- **Mission Brief:** ${r.designDescription}`);
      out.push("- **Components:**");
      for (const it of r.selectedItems || []) {
        out.push(`  - **${it.role}** -> ${it.itemName} (${it.tech || it.tag}): ${it.description}`);
      }
      out.push("- **Protocol Flows:**");
      for (const l of r.links || []) {
        out.push(`  - ${l.fromRole} ${l.bidirectional ? "↔" : "→"} ${l.toRole} [${l.flowType} · ${l.protocol}] — In: ${l.inPayload} | Out: ${l.outPayload}`);
      }
      out.push("");
    }
    return out.join("\n");
  }

  function pdfEscape(str) {
    return String(str || "")
      .replace(/[^\x20-\x7E]/g, (ch) => ({ "\u2014": "-", "\u2013": "-", "\u2194": "<->", "\u2192": "->", "\u2022": "*", "\u00b7": ".", "\u2212": "-" }[ch] || " "))
      .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  }

  function wrapPdfText(text, maxChars) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    const lines = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length <= maxChars) cur = next;
      else { if (cur) lines.push(cur); cur = w.slice(0, maxChars); }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function buildSolutionsPdfBytes(records) {
    const PW = 595.28, PH = 841.89, M = 40;
    const pages = [];
    for (const rec of records) {
      let ops = [], y = PH - M;
      const startPage = () => {
        ops = [];
        y = PH - M;
        ops.push("0.78 0.64 0.32 RG 0.8 w");
        ops.push(`${M} ${PH - 28} m ${PW - M} ${PH - 28} l S`);
        ops.push(`BT /F1 8 Tf 0.55 0.64 0.76 rg ${M} ${PH - 22} Td (Royal Software Architecture Studio - Blueprint Report) Tj ET`);
      };
      const flushPage = () => pages.push(ops.join("\n"));
      const ensure = (need) => { if (y - need < M) { flushPage(); startPage(); } };
      const drawText = (t, x, yp, f, sz, rgb) => ops.push(`BT ${f} ${sz} Tf ${rgb} rg ${x.toFixed(2)} ${yp.toFixed(2)} Td (${pdfEscape(t)}) Tj ET`);

      startPage();
      ops.push(`0.07 0.11 0.20 rg ${M} ${y - 54} ${PW - M * 2} 56 re f`);
      ops.push(`0.85 0.70 0.36 RG 1.1 w ${M} ${y - 54} ${PW - M * 2} 56 re S`);
      drawText(rec.title || "Architecture Blueprint", M + 12, y - 22, "/F2", 14, "0.97 0.88 0.65");
      drawText(`Group ${rec.group || "A"} Lv ${rec.level} | ${rec.discipline} | Nodes: ${rec.slotCount} | Score: ${rec.scoreAtSave}`, M + 12, y - 41, "/F1", 8.5, "0.75 0.82 0.92");
      y -= 72;

      drawText("MISSION BRIEF", M, y, "/F2", 10, "0.85 0.70 0.36");
      y -= 13;
      for (const line of wrapPdfText(rec.designDescription, 90)) {
        drawText(line, M + 4, y, "/F1", 9, "0.14 0.18 0.28");
        y -= 12;
      }
      y -= 8;

      const diagW = PW - M * 2, diagH = 240;
      ensure(diagH + 30);
      drawText("ARCHITECTURE DIAGRAM", M, y, "/F2", 10, "0.85 0.70 0.36");
      y -= 10;
      const diagB = y - diagH;
      ops.push(`0.05 0.08 0.14 rg 0.85 0.70 0.36 RG 1 w ${M} ${diagB} ${diagW} ${diagH} re B`);

      const cw = rec.canvasW || 820, ch = rec.canvasH || 490;
      const coords = {};
      for (const it of (rec.selectedItems || [])) {
        coords[it.slotId] = [M + (it.x / cw) * diagW, y - (it.y / ch) * diagH];
      }
      ops.push("0.29 0.87 0.50 RG 1.8 w");
      for (const lk of (rec.links || [])) {
        const a = coords[lk.fromSlot], b = coords[lk.toSlot];
        if (!a || !b) continue;
        ops.push(`${a[0].toFixed(1)} ${a[1].toFixed(1)} m ${b[0].toFixed(1)} ${b[1].toFixed(1)} l S`);
      }
      for (const it of (rec.selectedItems || [])) {
        const pt = coords[it.slotId];
        if (!pt) continue;
        const bw = 108, bh = 30;
        const bx = Math.max(M + 4, Math.min(M + diagW - bw - 4, pt[0] - bw / 2));
        const by = Math.max(diagB + 4, Math.min(y - bh - 4, pt[1] - bh / 2));
        ops.push(`0.10 0.24 0.22 rg 0.29 0.87 0.50 RG 0.8 w ${bx.toFixed(1)} ${by.toFixed(1)} ${bw} ${bh} re B`);
        drawText(`${it.seq}. ${it.role}`, bx + 4, by + 19, "/F2", 6.8, "0.97 0.88 0.65");
        drawText((it.itemName || "").slice(0, 24), bx + 4, by + 8, "/F1", 6.4, "0.95 0.97 1.0");
      }
      y = diagB - 18;

      ensure(24);
      drawText("COMPONENTS & SPECIFICATIONS", M, y, "/F2", 10, "0.85 0.70 0.36");
      y -= 15;
      for (const it of (rec.selectedItems || [])) {
        const lines = wrapPdfText(`${it.tech ? `[${it.tech}] ` : ""}${it.description}`, 88);
        ensure(16 + lines.length * 11);
        drawText(`${it.seq}. ${it.role}: ${it.itemName}`, M + 4, y, "/F2", 9, "0.10 0.16 0.28");
        y -= 11;
        for (const l of lines) { drawText(l, M + 12, y, "/F1", 8.4, "0.28 0.34 0.44"); y -= 10.5; }
        y -= 4;
      }

      ensure(24);
      drawText("VERIFIED PROTOCOL FLOWS", M, y, "/F2", 10, "0.85 0.70 0.36");
      y -= 15;
      for (const l of (rec.links || [])) {
        const lines = wrapPdfText(`In: ${l.inPayload} | Out: ${l.outPayload}`, 88);
        ensure(16 + lines.length * 11);
        drawText(`${l.fromRole} ${l.bidirectional ? "<->" : "->"} ${l.toRole} [${l.flowType} - ${l.protocol}]`, M + 4, y, "/F2", 8.8, "0.10 0.16 0.28");
        y -= 11;
        for (const il of lines) { drawText(il, M + 12, y, "/F1", 8.2, "0.14 0.36 0.56"); y -= 10.5; }
        y -= 4;
      }
      flushPage();
    }

    const objects = [];
    const addObj = (body) => { objects.push(body); return objects.length; };
    const catalogId = addObj("");
    const pagesId = addObj("");
    const f1 = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    const f2 = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
    const pageIds = pages.map((stream) => {
      const cid = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      return addObj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cid} 0 R >>`);
    });
    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
    return bytes;
  }

  function renderSavedList() {
    const el = document.getElementById("savedList");
    if (!state.savedSolutions.length) {
      el.innerHTML = `<p class="muted">No blueprints saved yet. Click <strong>Save Blueprint</strong> on any challenge to archive or export it.</p>`;
      return;
    }
    el.innerHTML = "";
    for (const r of state.savedSolutions) {
      const div = document.createElement("div");
      div.className = "saved-entry";
      const itemsHtml = (r.selectedItems || []).map((it) => `<div>• <strong>${escHtml(it.role)}:</strong> ${escHtml(it.itemName)} <em>(${escHtml(it.tech || it.tag)})</em></div>`).join("");
      const linksHtml = (r.links || []).length
        ? r.links.map((l) => `<div>• <strong>${escHtml(l.fromRole)} ${l.bidirectional ? "↔" : "→"} ${escHtml(l.toRole)}</strong> <em>(${escHtml(l.flowType)} · ${escHtml(l.protocol)})</em></div>`).join("")
        : "<div>None wired</div>";

      div.innerHTML = `
        <div class="saved-entry-head">
          <span class="saved-entry-title">${escHtml(r.title)}</span>
          <span class="saved-entry-meta">Group ${escHtml(r.group || "A")} Lv ${r.level} · ${escHtml(r.discipline)} · Score ${r.scoreAtSave}</span>
        </div>
        <div class="saved-items">${itemsHtml}</div>
        <div class="saved-items"><strong>Protocol Flows:</strong>${linksHtml}</div>
        <div class="modal-actions" style="margin-top:4px;">
          <button type="button" class="gold-soft" data-pdf-id="${r.id}">Download PDF</button>
          <button type="button" data-load-id="${r.id}">Load Into Bench</button>
          <button type="button" class="danger" data-del-id="${r.id}">Delete</button>
        </div>
      `;
      div.querySelector("[data-pdf-id]").addEventListener("click", () => {
        downloadBlob(`${slugify(r.title)}.pdf`, buildSolutionsPdfBytes([r]), "application/pdf");
      });
      div.querySelector("[data-load-id]").addEventListener("click", () => {
        const targetGroup = r.group && GROUPS.includes(r.group) ? r.group : state.group;
        if (targetGroup !== state.group) {
          state.group = targetGroup;
          streamLevelsAsync();
        }
        loadLevel(r.level, targetGroup);
        const p = state.problem;
        (r.selectedItems || []).forEach((it, idx) => {
          if (p.slots[idx]) {
            p.slots[idx].x = Math.max(88, Math.min(state.canvasW - 88, it.x));
            p.slots[idx].y = Math.max(54, Math.min(state.canvasH - 54, it.y));
            if (it.itemId) state.placed[p.slots[idx].id] = it.itemId;
          }
        });
        state.links = (r.links || []).map((l) => [l.fromSlot, l.toSlot]);
        state.assisted = Boolean(r.assisted);
        document.getElementById("savedOverlay").classList.remove("open");
        setFeedback(`Loaded saved blueprint: ${r.title}.`, "good");
        render();
      });
      div.querySelector("[data-del-id]").addEventListener("click", () => {
        state.savedSolutions = state.savedSolutions.filter((x) => x.id !== r.id);
        saveProgress();
        renderSavedList();
        render();
      });
      el.appendChild(div);
    }
  }

  // ==================== EVENT BINDINGS ====================
  document.getElementById("groupSelect").addEventListener("change", (e) => {
    state.group = e.target.value;
    streamLevelsAsync();
    loadLevel(1, state.group);
  });
  document.getElementById("levelSelect").addEventListener("change", (e) => loadLevel(Number(e.target.value), state.group));
  document.getElementById("prevLvBtn").addEventListener("click", () => loadLevel(Math.max(1, state.level - 1), state.group));
  document.getElementById("nextLvBtn").addEventListener("click", () => loadLevel(Math.min(LEVELS_PER_GROUP, state.level + 1), state.group));

  document.getElementById("modePlaceBtn").addEventListener("click", () => setMode("place"));
  document.getElementById("modeWireBtn").addEventListener("click", () => setMode("wire"));

  document.getElementById("paletteSearch").addEventListener("input", (e) => {
    state.paletteFilter = e.target.value || "";
    renderPalette();
  });

  document.getElementById("autoArrangeBtn").addEventListener("click", () => {
    const p = state.problem;
    if (!p?.slots) return;
    const pts = logicalCoordsForSlots(p.slots, state.canvasW, state.canvasH);
    p.slots.forEach((s, i) => { s.x = pts[i][0]; s.y = pts[i][1]; });
    SFX.click();
    setFeedback("Auto-arranged nodes into clean architectural planes.", "good");
    renderWiresAndSlots();
  });

  document.getElementById("resetPosBtn").addEventListener("click", () => {
    const p = state.problem;
    if (!p?.slots) return;
    const pts = scatterCoordsForCount(p.slotCount, p.level * 17 + Date.now() % 97, state.canvasW, state.canvasH);
    p.slots.forEach((s, i) => { s.x = pts[i][0]; s.y = pts[i][1]; });
    SFX.click();
    setFeedback("Nodes scattered for spatial layout practice.", "");
    renderWiresAndSlots();
  });

  document.getElementById("fitCanvasBtn").addEventListener("click", () => {
    const wrap = document.getElementById("benchWrap");
    const availW = wrap && wrap.clientWidth ? Math.floor(wrap.clientWidth - 4) : 740;
    applyCanvasSize(Math.max(560, availW), 470);
    const p = state.problem;
    if (p?.slots) {
      const pts = logicalCoordsForSlots(p.slots, state.canvasW, state.canvasH);
      p.slots.forEach((s, i) => { s.x = pts[i][0]; s.y = pts[i][1]; });
      renderWiresAndSlots();
    }
    setFeedback("Canvas fitted cleanly to viewport width.", "good");
  });
  document.getElementById("expandCanvasBtn").addEventListener("click", () => {
    applyCanvasSize(1160, 650);
    const p = state.problem;
    if (p?.slots) {
      const pts = logicalCoordsForSlots(p.slots, state.canvasW, state.canvasH);
      p.slots.forEach((s, i) => { s.x = pts[i][0]; s.y = pts[i][1]; });
      renderWiresAndSlots();
    }
  });
  document.getElementById("showNumsChk").addEventListener("change", (e) => {
    state.showSlotNumbers = Boolean(e.target.checked);
    renderWiresAndSlots();
  });
  document.getElementById("wireLabelMode").addEventListener("change", (e) => {
    state.wireLabelMode = e.target.value;
    renderWiresOnly();
  });

  document.getElementById("hintBtn").addEventListener("click", showNextHint);
  document.getElementById("resetBtn").addEventListener("click", () => loadLevel(state.level, state.group));
  document.getElementById("solutionBtn").addEventListener("click", showFinalSolution);
  document.getElementById("verifyBtn").addEventListener("click", verifyDesign);
  document.getElementById("nextBtn").addEventListener("click", () => loadLevel(Math.min(LEVELS_PER_GROUP, state.level + 1), state.group));

  document.getElementById("saveSolBtn").addEventListener("click", saveCurrentSolution);
  document.getElementById("modalSaveBtn").addEventListener("click", saveCurrentSolution);
  document.getElementById("savedListBtn").addEventListener("click", () => {
    renderSavedList();
    document.getElementById("savedOverlay").classList.add("open");
  });
  document.getElementById("closeSavedBtn").addEventListener("click", () => document.getElementById("savedOverlay").classList.remove("open"));
  document.getElementById("exportSavedBtn").addEventListener("click", () => downloadBlob("royal-arch-blueprints.json", JSON.stringify(state.savedSolutions, null, 2), "application/json"));
  document.getElementById("exportMdBtn").addEventListener("click", () => downloadBlob("royal-arch-blueprints.md", buildMarkdownExport(), "text/markdown"));
  document.getElementById("exportAllPdfBtn").addEventListener("click", () => {
    if (state.savedSolutions.length) downloadBlob("royal-arch-blueprints.pdf", buildSolutionsPdfBytes(state.savedSolutions), "application/pdf");
  });

  document.getElementById("guideBtn").addEventListener("click", () => document.getElementById("guideModal").classList.add("open"));
  document.getElementById("closeGuideModalBtn").addEventListener("click", () => document.getElementById("guideModal").classList.remove("open"));
  document.getElementById("dismissGuideBtn").addEventListener("click", () => {
    state.guideDismissed = true;
    saveProgress();
    document.getElementById("guideStrip").classList.add("hidden");
  });

  document.getElementById("audioBtn").addEventListener("click", (e) => {
    state.audioPref = !state.audioPref;
    e.currentTarget.textContent = `Audio: ${state.audioPref ? "ON" : "OFF"}`;
  });

  document.getElementById("itemModalSelectBtn").addEventListener("click", () => {
    if (state.inspectedItemId) {
      state.mode = "place";
      updateModeUI();
      state.selectedItemId = state.inspectedItemId;
      state.connectSrcSlot = null;
    }
    document.getElementById("itemModal").classList.remove("open");
    renderPalette();
  });
  document.getElementById("itemModalCloseBtn").addEventListener("click", () => document.getElementById("itemModal").classList.remove("open"));
  document.getElementById("modalNextBtn").addEventListener("click", () => {
    document.getElementById("completeOverlay").classList.remove("open");
    loadLevel(Math.min(LEVELS_PER_GROUP, state.level + 1), state.group);
  });
  document.getElementById("modalCloseBtn").addEventListener("click", () => document.getElementById("completeOverlay").classList.remove("open"));
  document.getElementById("resumeBtn").addEventListener("click", () => {
    state.paused = false;
    audioCtx?.resume?.().catch(() => {});
    document.getElementById("pauseOverlay").classList.remove("open");
  });

  ["itemModal", "guideModal", "savedOverlay", "completeOverlay"].forEach((id) => {
    document.getElementById(id).addEventListener("click", (e) => {
      if (e.target.id === id) document.getElementById(id).classList.remove("open");
    });
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "Escape") {
      state.selectedItemId = null;
      state.connectSrcSlot = null;
      state.pointerWirePos = null;
      ["itemModal", "guideModal", "savedOverlay", "completeOverlay"].forEach((id) => document.getElementById(id).classList.remove("open"));
      renderPalette();
      renderWiresAndSlots();
    } else if (e.key === "w" || e.key === "W") {
      setMode("wire");
    } else if (e.key === "m" || e.key === "M") {
      setMode("place");
    } else if (e.key === "h" || e.key === "H") {
      showNextHint();
    } else if (e.key === "v" || e.key === "V") {
      verifyDesign();
    }
  });

  // Resize corner handle
  (() => {
    const handle = document.getElementById("resizeHandle");
    let resDrag = null;
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.stopPropagation();
      resDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, sw: state.canvasW, sh: state.canvasH };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", (e) => {
      if (!resDrag || resDrag.id !== e.pointerId) return;
      applyCanvasSize(resDrag.sw + (e.clientX - resDrag.sx), resDrag.sh + (e.clientY - resDrag.sy));
    });
    const endRes = (e) => {
      if (!resDrag || resDrag.id !== e.pointerId) return;
      resDrag = null;
      if (handle.hasPointerCapture(e.pointerId)) { try { handle.releasePointerCapture(e.pointerId); } catch (_) {} }
    };
    handle.addEventListener("pointerup", endRes);
    handle.addEventListener("pointercancel", endRes);
  })();

  if (typeof ResizeObserver !== "undefined") {
    const stageEl = document.getElementById("benchStage");
    if (stageEl) new ResizeObserver(() => renderWiresOnly()).observe(stageEl);
  }
  window.addEventListener("resize", () => renderWiresOnly());

  // YouTube Playables lifecycle hooks
  YT.onPause(() => {
    state.paused = true;
    audioCtx?.suspend?.().catch(() => {});
    document.getElementById("pauseOverlay").classList.add("open");
  });
  YT.onResume(() => {
    state.paused = false;
    audioCtx?.resume?.().catch(() => {});
    document.getElementById("pauseOverlay").classList.remove("open");
  });
  YT.onAudioChange((en) => {
    document.getElementById("audioBtn").textContent = `Audio: ${state.audioPref && en ? "ON" : "OFF"}`;
  });

  // ==================== BOOTSTRAP ====================
  try {
    applySavedObject(YT.loadLocal());
    populateGroupSelect();
    streamLevelsAsync();
    loadLevel(1, "A");
    YT.loadCloud().then((cloudData) => {
      if (cloudData) {
        applySavedObject(cloudData);
        render();
      }
    });
  } catch (err) {
    setFeedback("Recovered from initialization error: " + (err?.message || String(err)), "bad");
  }

  requestAnimationFrame(() => {
    YT.firstFrameReady();
    YT.gameReady();
  });
})();
