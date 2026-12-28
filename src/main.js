/**
 * BGP – The Autonomous Network: Full-Screen Sci-Fi Game Controller
 * Wires Three.js 3D World + RFC BGP-4 Engine + 4-Vendor Holo-CLI + Multi-User Auth & Leaderboard
 */
import { NetworkSim, execRouterCli, genPlatformConfig, simFlowSpec, MISSIONS, CERTS } from './bgp-sim.js';
import { SciFiWorld } from './scifi-world.js';

// ============================================================================
// SCI-FI WEB AUDIO SYNTHESIZER (Zero external audio files)
// ============================================================================

class SciFiAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }
  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  tone(freq, dur = 0.12, type = 'sine', gain = 0.08, endFreq = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
  click() { this.tone(680, 0.055, 'triangle', 0.05, 920); }
  jump() { this.tone(210, 0.22, 'sawtooth', 0.05, 580); }
  tether() {
    this.tone(420, 0.28, 'sawtooth', 0.07, 1180);
    setTimeout(() => this.tone(880, 0.24, 'sine', 0.08, 1320), 90);
  }
  core() {
    this.tone(740, 0.11, 'sine', 0.08, 987);
    setTimeout(() => this.tone(1174, 0.18, 'triangle', 0.08, 1480), 85);
  }
  shield() {
    this.tone(180, 0.4, 'sawtooth', 0.07, 640);
    setTimeout(() => this.tone(520, 0.35, 'sine', 0.08, 880), 120);
  }
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.28, 'triangle', 0.09), i * 110);
    });
  }
  error() { this.tone(220, 0.16, 'sawtooth', 0.07, 130); }
}

const sfx = new SciFiAudio();

// ============================================================================
// APPLICATION STATE & REAL AUTH / PROGRESS SYNC
// ============================================================================

const STORAGE_KEY = 'bgp_scifi_guest_v2';
function loadLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      diff: raw.diff || 'beginner',
      score: Number(raw.score) || 0,
      streak: Number(raw.streak) || 0,
      curNum: Number(raw.curNum) || 1,
      done: Array.isArray(raw.done) ? raw.done : [],
      quizDone: raw.quizDone || {},
      quizAns: raw.quizAns || {},
    };
  } catch {
    return { diff: 'beginner', score: 0, streak: 0, curNum: 1, done: [], quizDone: {}, quizAns: {} };
  }
}

const state = {
  user: null,
  save: loadLocal(),
  mission: MISSIONS[0],
  sim: null,
  selectedRid: 'R1',
  vendor: 'cisco',
  drawerOpen: false,
  drawerTab: 'cli',
  cliHistory: [],
  cliHistIdx: -1,
  cliLogs: {},
  fsRules: [],
  fsStats: null,
  missionClearedBannerShown: false,
  timerSec: 240,
  timerHandle: null,
  proxRouter: null,
  proxBrokenCable: null,
};

function persistLocal() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save)); } catch {}
}

let syncTimeout = null;
function scheduleCloudSync() {
  persistLocal();
  if (!state.user) return;
  clearTimeout(syncTimeout);
  syncTimeout = setTimeout(async () => {
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diff: state.save.diff,
          score: state.save.score,
          streak: state.save.streak,
          curNum: state.save.curNum,
          done: state.save.done,
          quizDone: state.save.quizDone,
          quizAns: state.save.quizAns,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          state.user = data.user;
          renderTopBar();
        }
      }
    } catch {}
  }, 450);
}

function getRankName(doneCount) {
  if (doneCount >= 15) return 'Autonomous Grandmaster';
  if (doneCount >= 12) return 'Principal Security Architect';
  if (doneCount >= 9) return 'Senior IXP Architect';
  if (doneCount >= 6) return 'BGP Traffic Engineer';
  if (doneCount >= 3) return 'Core NOC Specialist';
  return 'Junior NOC Engineer';
}

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================

function showToast(msg, tone = 'cyan') {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast toast-${tone}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2900);
  setTimeout(() => el.remove(), 3300);
}

// ============================================================================
// INITIALIZE 3D SCI-FI WORLD
// ============================================================================

let world = null;

function initWorld() {
  const canvas = document.getElementById('game-canvas');
  const labelLayer = document.getElementById('world-labels');
  world = new SciFiWorld(canvas, labelLayer, {
    onSelectRouter: (rid) => {
      sfx.click();
      selectRouter(rid, false);
    },
    onInteractRouter: (rid) => {
      sfx.click();
      selectRouter(rid, true);
    },
    onRepairCable: (idx) => {
      repairCable(idx);
    },
    onCollectCore: (xp) => {
      sfx.core();
      state.save.score += xp;
      scheduleCloudSync();
      renderTopBar();
      showToast(`⚡ DATA CORE COLLECTED · +${xp} XP!`, 'gold');
    },
    onJetJump: () => sfx.jump(),
    onCameraChange: (mode) => {
      const btn = document.getElementById('btn-cam');
      if (btn) btn.textContent = mode === '3rd' ? '🎥 3RD PERSON' : mode === '1st' ? '🥽 1ST VISOR' : '🛰️ ORBITAL';
      showToast(`Camera: ${mode.toUpperCase()} VIEW`, 'cyan');
    },
    onProximity: ({ router, brokenCableIdx }) => {
      if (state.proxRouter?.id !== router?.id || state.proxBrokenCable !== brokenCableIdx) {
        state.proxRouter = router;
        state.proxBrokenCable = brokenCableIdx;
        renderDockPrompts();
      }
    },
  });
}

// ============================================================================
// MISSION LOADING & SIMULATION UPDATES
// ============================================================================

function loadMission(num, openBriefing = false) {
  const m = MISSIONS.find((x) => x.num === Number(num)) || MISSIONS[0];
  state.mission = m;
  state.save.curNum = m.num;
  state.sim = new NetworkSim(m.topo);
  state.selectedRid = m.defaultRouter || Object.keys(state.sim.routers)[0];
  const r0 = state.sim.getRouter(state.selectedRid);
  state.vendor = r0?.vendor || 'cisco';
  state.cliLogs = {};
  state.fsRules = [];
  state.fsStats = m.flowSpec ? simFlowSpec([], m.flowSpec.flows) : null;
  state.missionClearedBannerShown = false;
  state.timerSec = m.timeLimit || 240;

  for (const r of Object.values(state.sim.routers)) {
    state.cliLogs[r.id] = [
      `═══ HOLO-CONSOLE LINKED: ${r.name} (AS ${r.asn} · ${r.vendor.toUpperCase()}) ═══`,
      `Mission ${m.num}: ${m.title}`,
      `Type 'help', 'show bgp summary', 'show bgp ipv4 unicast', or use Quick Commands below.`,
    ];
  }

  world?.loadMission(m, state.sim, state.selectedRid, false);
  scheduleCloudSync();
  renderAll();
  startMissionTimer();

  if (openBriefing) openBriefingModal();
}

function startMissionTimer() {
  clearInterval(state.timerHandle);
  const el = document.getElementById('hud-timer');
  if (state.save.diff !== 'expert') {
    if (el) el.style.display = 'none';
    return;
  }
  if (el) el.style.display = 'inline-flex';
  state.timerHandle = setInterval(() => {
    if (document.getElementById('main-menu')?.classList.contains('open')) return;
    state.timerSec = Math.max(0, state.timerSec - 1);
    const mm = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
    const ss = String(state.timerSec % 60).padStart(2, '0');
    if (el) el.textContent = `⏱ ${mm}:${ss}`;
  }, 1000);
}

function selectRouter(rid, openDrawer = false) {
  if (!state.sim?.getRouter(rid)) return;
  state.selectedRid = rid;
  state.vendor = state.sim.getRouter(rid).vendor || state.vendor;
  if (openDrawer) setDrawerOpen(true);
  world?.syncSim(state.sim, state.selectedRid, isFlowSpecShieldUp());
  renderDrawer();
  renderDockPrompts();
}

function setDrawerOpen(open, tab = null) {
  state.drawerOpen = open;
  if (tab) state.drawerTab = tab;
  const dr = document.getElementById('holo-drawer');
  if (dr) dr.classList.toggle('open', open);
  renderDrawer();
}

function isFlowSpecShieldUp() {
  return Boolean(state.mission?.flowSpec && state.fsStats?.atkPct === 100);
}

function repairCable(idx) {
  if (!state.sim?.links[idx]) return;
  const lk = state.sim.links[idx];
  if (lk.plugged === false) {
    state.sim.toggleCable(idx);
    sfx.tether();
    showToast(`🔗 OPTICAL TETHER LOCKED: ${lk.label || 'FIBER'} ONLINE!`, 'emerald');
    onSimMutated();
  } else {
    state.sim.toggleCable(idx);
    sfx.click();
    showToast(`🔌 Cable ${lk.label || idx} disconnected`, 'amber');
    onSimMutated();
  }
}

function runCommand(cmdStr, targetRid = null) {
  const rid = targetRid || state.selectedRid;
  const trimmed = String(cmdStr || '').trim();
  if (!trimmed || !state.sim) return;
  const r = state.sim.getRouter(rid);
  if (!r) return;

  if (rid !== state.selectedRid) {
    state.selectedRid = rid;
    state.vendor = r.vendor || state.vendor;
  }

  const res = execRouterCli(state.sim, rid, trimmed, state.vendor);
  const log = (state.cliLogs[rid] ||= []);
  log.push(`${r.name}# ${trimmed}`);
  log.push(res.out);
  if (log.length > 80) log.splice(0, log.length - 80);

  state.cliHistory.unshift(trimmed);
  if (state.cliHistory.length > 40) state.cliHistory.pop();
  state.cliHistIdx = -1;

  if (res.ok) sfx.click(); else sfx.error();
  if (res.mutated) onSimMutated();
  else renderDrawer();
}

function onSimMutated() {
  world?.syncSim(state.sim, state.selectedRid, isFlowSpecShieldUp());
  renderAll();
  checkMissionCompletion();
}

function checkMissionCompletion() {
  const m = state.mission;
  if (!m || !state.sim) return;
  const allMet = m.objs.every((o) => {
    try { return Boolean(o.fn(state.sim, state)); } catch { return false; }
  });
  if (allMet && !state.missionClearedBannerShown) {
    state.missionClearedBannerShown = true;
    sfx.victory();
    const firstTime = !state.save.done.includes(m.num);
    if (firstTime) {
      state.save.done = [...new Set([...state.save.done, m.num])].sort((a, b) => a - b);
      const mult = state.save.diff === 'expert' ? 1.5 : state.save.diff === 'professional' ? 1.25 : 1;
      const earned = Math.round(m.xp * mult);
      state.save.score += earned;
      state.save.streak += 1;
      scheduleCloudSync();
      showToast(`🏆 MISSION ${m.num} CLEARED! +${earned} XP · Unlocked: ${m.unlock}`, 'emerald');
    } else {
      showToast(`🏆 MISSION ${m.num} VERIFIED!`, 'emerald');
    }
    renderAll();
    setTimeout(() => openSolutionModal(), 550);
  }
}

// ============================================================================
// RENDER HUD, DRAWER & MODALS
// ============================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderAll() {
  renderTopBar();
  renderObjectiveHud();
  renderAlertBanner();
  renderDockPrompts();
  renderDrawer();
}

function renderTopBar() {
  const doneCount = state.save.done.length;
  document.getElementById('hud-xp').textContent = `${state.save.score.toLocaleString()} XP`;
  document.getElementById('hud-rank').textContent = getRankName(doneCount);
  document.getElementById('hud-progress').textContent = `${doneCount}/15`;
  const acctBtn = document.getElementById('btn-account');
  if (acctBtn) {
    acctBtn.innerHTML = state.user
      ? `<span class="acct-dot online"></span> ${esc(state.user.displayName || state.user.username)}`
      : `<span class="acct-dot"></span> Sign In / Join`;
  }
}

function renderObjectiveHud() {
  const m = state.mission;
  if (!m || !state.sim) return;
  document.getElementById('obj-lvl').textContent = `SECTOR ${String(m.num).padStart(2, '0')} / 15`;
  document.getElementById('obj-env').textContent = m.env;
  document.getElementById('obj-title').textContent = m.title;

  const list = document.getElementById('obj-list');
  let allDone = true;
  list.innerHTML = m.objs
    .map((o) => {
      let ok = false;
      try { ok = Boolean(o.fn(state.sim, state)); } catch {}
      if (!ok) allDone = false;
      return `<li class="${ok ? 'done' : ''}"><span>${ok ? '✔' : '◈'}</span><span>${esc(o.t)}</span></li>`;
    })
    .join('');

  const cta = document.getElementById('obj-cta');
  if (allDone) {
    const nextNum = m.num < 15 ? m.num + 1 : 1;
    cta.innerHTML = `
      <button class="btn-sm btn-emerald" id="cta-next">${m.num < 15 ? `NEXT LEVEL ${nextNum} →` : '🏆 VICTORY BRIEF'}</button>
      <button class="btn-sm btn-gold" id="cta-quiz">QUIZ (+150 XP)</button>`;
    document.getElementById('cta-next').onclick = () => m.num < 15 ? loadMission(nextNum, true) : openSolutionModal();
    document.getElementById('cta-quiz').onclick = () => openQuizModal();
  } else if (state.save.diff === 'beginner' && m.hints?.[0]) {
    cta.innerHTML = `<div class="obj-hint">💡 ${esc(m.hints[0])}</div>`;
  } else {
    cta.innerHTML = '';
  }
}

function renderAlertBanner() {
  const pill = document.getElementById('alert-pill');
  if (!pill || !state.sim || !state.mission) return;
  const broken = state.sim.links.findIndex((l) => l.plugged === false);
  const ddosUnblocked = state.mission.ddosAlert && !isFlowSpecShieldUp();

  if (ddosUnblocked) {
    pill.className = 'alert-pill alert-red';
    pill.innerHTML = `🚨 RED ALERT: LIVE BGP HIJACK & DDOS SWARM — DEPLOY FLOWSPEC SHIELD!`;
    pill.onclick = () => setDrawerOpen(true, 'flowspec');
  } else if (broken !== -1) {
    const lk = state.sim.links[broken];
    pill.className = 'alert-pill alert-amber';
    pill.innerHTML = `⚡ OPTICAL FIBER SEVERED (${esc(lk.label || 'LINK')}) — PRESS [F] OR CLICK TO FIRE TETHER`;
    pill.onclick = () => world?.triggerTetherRepair(broken);
  } else if (state.mission.trace) {
    const tr = state.sim.trace(state.mission.trace.from, state.mission.trace.ip);
    if (tr.reached) {
      const pathStr = tr.hops.map((h) => h.name).join(' → ');
      pill.className = 'alert-pill alert-emerald';
      pill.innerHTML = `✦ LIVE PATH ACTIVE: ${esc(pathStr)}`;
      pill.onclick = null;
    } else {
      pill.className = 'alert-pill alert-cyan';
      pill.innerHTML = `◈ TARGET ${esc(state.mission.trace.ip)} UNREACHABLE — CONFIGURE BGP ON ROUTER MONOLITHS`;
      pill.onclick = () => setDrawerOpen(true, 'cli');
    }
  } else {
    pill.className = 'alert-pill alert-cyan';
    pill.innerHTML = `◈ ORBITAL NOC ONLINE · EXPLORE WITH WASD + SHIFT BOOST + SPACE JET-JUMP`;
    pill.onclick = null;
  }
}

function renderDockPrompts() {
  const btnInteract = document.getElementById('dock-interact');
  const btnTether = document.getElementById('dock-tether');
  const btnFs = document.getElementById('dock-flowspec');

  const r = state.proxRouter || state.sim?.getRouter(state.selectedRid);
  if (btnInteract && r) {
    btnInteract.innerHTML = `<kbd>E</kbd> HOLO-CLI: <strong>${esc(r.name)}</strong>`;
    btnInteract.classList.toggle('highlight', Boolean(state.proxRouter));
  }

  const broken = state.sim?.links.findIndex((l) => l.plugged === false) ?? -1;
  if (btnTether) {
    btnTether.style.display = broken !== -1 ? 'inline-flex' : 'none';
  }
  if (btnFs) {
    btnFs.style.display = state.mission?.flowSpec ? 'inline-flex' : 'none';
    btnFs.classList.toggle('alert-pulse', Boolean(state.mission?.flowSpec && !isFlowSpecShieldUp()));
  }
}

function renderDrawer() {
  if (!state.sim) return;
  const r = state.sim.getRouter(state.selectedRid) || Object.values(state.sim.routers)[0];
  if (!r) return;

  // Router pills
  const rBar = document.getElementById('drawer-routers');
  rBar.innerHTML = Object.values(state.sim.routers)
    .map((x) => {
      const up = x.neighbors.length > 0 && x.neighbors.every((n) => n.fsmState === 'Established');
      return `<button class="r-chip ${x.id === r.id ? 'active' : ''} ${x.role === 'attacker' ? 'atk' : ''}" data-rid="${x.id}">
        <span class="dot ${up ? 'up' : 'warn'}"></span>${esc(x.name)} <small>AS${x.asn}</small>
      </button>`;
    })
    .join('');
  rBar.querySelectorAll('.r-chip').forEach((b) => {
    b.onclick = () => { sfx.click(); selectRouter(b.dataset.rid, true); };
  });

  // Vendor selector
  const vSel = document.getElementById('drawer-vendor');
  if (vSel) vSel.value = state.vendor;

  // Drawer subtabs
  document.querySelectorAll('.dtab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === state.drawerTab);
    if (t.dataset.tab === 'flowspec') {
      t.style.display = state.mission?.flowSpec ? 'inline-flex' : 'none';
    }
  });

  const body = document.getElementById('drawer-body');
  if (state.drawerTab === 'cli') {
    const log = (state.cliLogs[r.id] || []).join('\n');
    const showGuided = state.save.diff !== 'expert' && state.mission?.guided?.length;
    const guidedHtml = showGuided
      ? `<div class="guided-box">
          <div class="gb-head">⚡ ${state.save.diff === 'beginner' ? 'GUIDED MISSION ACTIONS' : 'FIELD PLAYBOOK'}</div>
          <div class="gb-list">${state.mission.guided
            .map((g, i) => `<button class="gb-btn" data-gidx="${i}">${esc(g.label)}</button>`)
            .join('')}</div>
        </div>`
      : '';

    const quickCmds = [
      'show bgp summary',
      'show bgp ipv4 unicast',
      'show ip route',
      state.mission?.trace ? `traceroute ${state.mission.trace.ip}` : 'show run',
    ];

    body.innerHTML = `
      ${guidedHtml}
      <div class="quick-cmds">${quickCmds.map((c) => `<button class="qc-btn" data-cmd="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <pre class="cli-out" id="cli-out">${esc(log)}</pre>
      <form class="cli-form" id="cli-form">
        <span class="cli-prompt">${esc(r.name)}#</span>
        <input id="cli-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type BGP command or 'help'..." />
        <button type="submit" class="btn-run">RUN</button>
      </form>`;

    const out = document.getElementById('cli-out');
    if (out) out.scrollTop = out.scrollHeight;

    body.querySelectorAll('.qc-btn').forEach((b) => {
      b.onclick = () => runCommand(b.dataset.cmd);
    });
    body.querySelectorAll('.gb-btn').forEach((b) => {
      b.onclick = () => {
        const g = state.mission.guided[Number(b.dataset.gidx)];
        if (!g) return;
        if (g.cableIdx !== undefined) world?.triggerTetherRepair(g.cableIdx);
        else if (g.cmd) runCommand(g.cmd, g.rid || state.selectedRid);
      };
    });

    const form = document.getElementById('cli-form');
    const inp = document.getElementById('cli-input');
    form.onsubmit = (e) => {
      e.preventDefault();
      if (inp.value.trim()) {
        runCommand(inp.value);
        inp.value = '';
      }
    };
    inp.onkeydown = (e) => {
      if (e.key === 'ArrowUp' && state.cliHistory.length) {
        e.preventDefault();
        state.cliHistIdx = Math.min(state.cliHistory.length - 1, state.cliHistIdx + 1);
        inp.value = state.cliHistory[state.cliHistIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.cliHistIdx = Math.max(-1, state.cliHistIdx - 1);
        inp.value = state.cliHistIdx === -1 ? '' : state.cliHistory[state.cliHistIdx];
      }
    };
  } else if (state.drawerTab === 'rib') {
    const peersHtml = r.neighbors
      .map((n) => `<div class="rib-row">
        <div><strong>${esc(n.ip)}</strong> <small>AS${n.remoteAs}</small></div>
        <span class="fsm-badge fsm-${n.fsmState.toLowerCase()}">${esc(n.fsmState)}</span>
        <div class="rib-sub">${esc(n.fsmReason)}</div>
      </div>`)
      .join('') || '<div class="muted">No BGP peers configured.</div>';

    const ribEntries = Object.entries(r.locRib);
    const ribHtml = ribEntries.length
      ? ribEntries
          .map(([pfx, e]) =>
            e.candidates
              .map((c) => {
                const isBest = e.best?.id === c.id;
                return `<div class="rib-row ${isBest ? 'best' : ''}">
                  <div><strong>${isBest ? '*>' : '* '} ${esc(pfx)}</strong> <small>via ${esc(c.nextHop)}</small></div>
                  <div class="rib-meta">LP:${c.localPref} · MED:${c.med} · PATH:[${esc(c.asPath.join(' ') || 'local')}] · RPKI:${esc(c.rpkiState)}</div>
                </div>`;
              })
              .join('')
          )
          .join('')
      : '<div class="muted">Loc-RIB empty.</div>';

    const cablesHtml = state.sim.links
      .map((lk, idx) => `<div class="cable-row">
        <span>${lk.plugged !== false ? '🟢' : '⚡'} <strong>${esc(lk.label || `LINK-${idx + 1}`)}</strong> (${esc(lk.from)} ↔ ${esc(lk.to)})</span>
        <button class="btn-sm ${lk.plugged !== false ? 'btn-ghost' : 'btn-amber'}" data-cidx="${idx}">${lk.plugged !== false ? 'Unplug' : 'Tether [F]'}</button>
      </div>`)
      .join('');

    body.innerHTML = `
      <div class="sec-h">BGP PEER FSM SESSIONS</div>${peersHtml}
      <div class="sec-h">BGP LOC-RIB TABLE</div>${ribHtml}
      <div class="sec-h">OPTICAL FIBER PATCH PANEL</div>${cablesHtml}`;
    body.querySelectorAll('[data-cidx]').forEach((b) => {
      b.onclick = () => world?.triggerTetherRepair(Number(b.dataset.cidx));
    });
  } else if (state.drawerTab === 'cfg') {
    body.innerHTML = `
      <div class="sec-h">${esc(state.vendor.toUpperCase())} LIVE CONFIGURATION — ${esc(r.name)}</div>
      <pre class="cli-out cfg-view">${esc(genPlatformConfig(r, state.vendor))}</pre>`;
  } else if (state.drawerTab === 'flowspec' && state.mission?.flowSpec) {
    const fs = state.mission.flowSpec;
    const stats = state.fsStats || simFlowSpec(state.fsRules, fs.flows);
    const activeRule = state.fsRules[0]?.match || {};
    body.innerHTML = `
      <div class="fs-card">
        <div class="sec-h">🛡️ RFC 8955 BGP FLOWSPEC SHIELD (SAFI 133)</div>
        <p class="fs-desc">Deploy surgical L3/L4 FlowSpec filtering to raise the <strong>3D Geodesic Plasma Shield</strong> and vaporize DDoS traffic while keeping legitimate HTTPS 100% online!</p>
        <div class="fs-meters">
          <div class="meter"><span>DDoS Vaporized</span><strong class="${stats.atkPct === 100 ? 'ok' : 'bad'}">${stats.atkPct}%</strong></div>
          <div class="meter"><span>HTTPS Protected</span><strong class="${stats.legPct === 100 ? 'ok' : 'bad'}">${stats.legPct}%</strong></div>
        </div>
        <div class="fs-grid">
          <label>Dest Prefix<input id="fs-dst" value="${esc(activeRule.dstPrefix || fs.target)}" /></label>
          <label>IP Proto (17=UDP, 6=TCP)<input id="fs-proto" value="${esc(activeRule.ipProto || '')}" placeholder="e.g. =17" /></label>
          <label>Source Port<input id="fs-sport" value="${esc(activeRule.srcPort || '')}" placeholder="e.g. =123" /></label>
          <label>Packet Len<input id="fs-len" value="${esc(activeRule.packetLength || '')}" placeholder="e.g. >=400" /></label>
        </div>
        <div class="fs-actions">
          <button class="btn-sm btn-emerald" id="fs-deploy">⚡ RAISE 3D FLOWSPEC SHIELD</button>
          ${state.save.diff !== 'expert' ? '<button class="btn-sm btn-cyan" id="fs-preset">Auto-Fill Signature</button>' : ''}
          <button class="btn-sm btn-ghost" id="fs-clear">Clear</button>
        </div>
        <div class="sec-h">LIVE TRAFFIC TELEMETRY</div>
        ${stats.rows
          .map((row) => `<div class="rib-row ${row.isAttack ? 'atk-row' : 'leg-row'}">
            <div><strong>${esc(row.label)}</strong> · ${row.gbps} Gbps</div>
            <div class="rib-meta">Delivered: ${row.delivered} Gbps · <strong>${esc(row.verdict)}</strong></div>
          </div>`)
          .join('')}
      </div>`;

    document.getElementById('fs-deploy').onclick = () => {
      const rule = {
        match: {
          dstPrefix: document.getElementById('fs-dst').value.trim(),
          ipProto: document.getElementById('fs-proto').value.trim(),
          srcPort: document.getElementById('fs-sport').value.trim(),
          packetLength: document.getElementById('fs-len').value.trim(),
        },
        action: { type: 'discard' },
      };
      state.fsRules = [rule];
      state.fsStats = simFlowSpec(state.fsRules, fs.flows);
      if (state.fsStats.atkPct === 100 && state.fsStats.legPct === 100) {
        sfx.shield();
        showToast('🛡️ 3D GEODESIC FLOWSPEC SHIELD ACTIVE — 100% DDOS VAPORIZED!', 'emerald');
      } else {
        sfx.error();
        showToast(`Filter check: DDoS blocked ${state.fsStats.atkPct}%, HTTPS safe ${state.fsStats.legPct}%`, 'amber');
      }
      onSimMutated();
    };
    const presetBtn = document.getElementById('fs-preset');
    if (presetBtn) {
      presetBtn.onclick = () => {
        const pm = fs.preset.match;
        document.getElementById('fs-dst').value = pm.dstPrefix || '';
        document.getElementById('fs-proto').value = pm.ipProto || '';
        document.getElementById('fs-sport').value = pm.srcPort || '';
        document.getElementById('fs-len').value = pm.packetLength || '';
        sfx.click();
      };
    }
    document.getElementById('fs-clear').onclick = () => {
      state.fsRules = [];
      state.fsStats = simFlowSpec([], fs.flows);
      onSimMutated();
    };
  }
}

// ============================================================================
// MODALS: BRIEFING, MISSIONS, QUIZ, LEADERBOARD, AUTH, SETTINGS, SOLUTION
// ============================================================================

function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-backdrop').classList.add('open');
}
function closeModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
}

function openBriefingModal() {
  const m = state.mission;
  openModal(
    `SECTOR ${String(m.num).padStart(2, '0')} · ${m.title}`,
    `<div class="brief-grid">
      <p class="brief-story">${esc(m.story)}</p>
      <div class="brief-box"><strong>🎯 MISSION OBJECTIVE</strong><p>${esc(m.scenario)}</p></div>
      <div class="brief-box"><strong>📘 RFC ENGINEERING BRIEF</strong><ul>${m.rfc.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="brief-box"><strong>⌨️ QUICK COMMAND REFERENCE</strong><pre class="cli-out small">${esc(m.vendorCheat)}</pre></div>
      <div class="modal-actions">
        <button class="btn-lg btn-cyan" id="brief-go">DEPLOY ARIA-7 INTO SECTOR</button>
        <button class="btn-lg btn-ghost" id="brief-cli">OPEN HOLO-CLI</button>
      </div>
    </div>`
  );
  document.getElementById('brief-go').onclick = () => { sfx.click(); closeModal(); };
  document.getElementById('brief-cli').onclick = () => { sfx.click(); closeModal(); setDrawerOpen(true, 'cli'); };
}

function openSolutionModal() {
  const m = state.mission;
  const nextNum = m.num < 15 ? m.num + 1 : 1;
  openModal(
    `🏆 SECTOR ${String(m.num).padStart(2, '0')} CLEARED!`,
    `<div class="brief-grid">
      <div class="victory-banner">UNLOCKED: <strong>${esc(m.unlock)}</strong></div>
      <div class="brief-box"><strong>✅ ENGINEERING EXPLANATION</strong><p>${esc(m.explain)}</p></div>
      <div class="modal-actions">
        <button class="btn-lg btn-gold" id="sol-quiz">TAKE LEVEL QUIZ (+150 XP)</button>
        <button class="btn-lg btn-emerald" id="sol-next">${m.num < 15 ? `LAUNCH LEVEL ${nextNum} →` : 'VIEW GLOBAL LEADERBOARD'}</button>
        <button class="btn-lg btn-ghost" id="sol-stay">KEEP EXPLORING 3D</button>
      </div>
    </div>`
  );
  document.getElementById('sol-quiz').onclick = () => { sfx.click(); openQuizModal(); };
  document.getElementById('sol-next').onclick = () => {
    sfx.click();
    closeModal();
    if (m.num < 15) loadMission(nextNum, true);
    else openLeaderboardModal();
  };
  document.getElementById('sol-stay').onclick = () => { sfx.click(); closeModal(); };
}

function openMissionsModal() {
  const certsHtml = CERTS.map((c) => {
    const unlocked = c.fn(state.save);
    return `<div class="cert-chip ${unlocked ? 'unlocked' : ''}">${c.icon} ${esc(c.name)}</div>`;
  }).join('');

  const cardsHtml = MISSIONS.map((m) => {
    const cleared = state.save.done.includes(m.num);
    const active = m.num === state.mission.num;
    return `<button class="mission-card ${cleared ? 'cleared' : ''} ${active ? 'active' : ''}" data-mnum="${m.num}">
      <div class="mc-top"><span>LVL ${String(m.num).padStart(2, '0')}</span><span>${cleared ? '✔ CLEARED' : `+${m.xp} XP`}</span></div>
      <div class="mc-title">${esc(m.title)}</div>
      <div class="mc-env">${esc(m.env)}</div>
    </button>`;
  }).join('');

  openModal(
    'CAMPAIGN SECTORS (15 LEVELS) & CERTIFICATIONS',
    `<div class="certs-row">${certsHtml}</div><div class="missions-grid">${cardsHtml}</div>`
  );
  document.querySelectorAll('.mission-card').forEach((b) => {
    b.onclick = () => {
      sfx.click();
      closeModal();
      document.getElementById('main-menu')?.classList.remove('open');
      loadMission(Number(b.dataset.mnum), true);
    };
  });
}

function openQuizModal() {
  const m = state.mission;
  const renderQ = () => {
    const html = m.quiz
      .map((q, qi) => {
        const key = `${m.num}-${qi}`;
        const picked = state.save.quizAns[key];
        const answered = picked !== undefined;
        return `<div class="quiz-q">
          <div class="qq-title">Q${qi + 1}. ${esc(q.q)}</div>
          <div class="qq-opts">${q.opts
            .map((opt, oi) => {
              let cls = 'q-opt';
              if (answered) {
                if (oi === q.ans) cls += ' correct';
                else if (oi === picked) cls += ' wrong';
              }
              return `<button class="${cls}" data-qi="${qi}" data-oi="${oi}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
            })
            .join('')}</div>
          ${answered ? `<div class="qq-exp">${picked === q.ans ? '✅ Correct!' : '❌ Review:'} ${esc(q.exp)}</div>` : ''}
        </div>`;
      })
      .join('');
    openModal(`KNOWLEDGE ASSESSMENT · LEVEL ${m.num} (${m.title})`, `<div class="quiz-wrap">${html}</div>`);
    document.querySelectorAll('.q-opt').forEach((btn) => {
      btn.onclick = () => {
        const qi = Number(btn.dataset.qi);
        const oi = Number(btn.dataset.oi);
        const key = `${m.num}-${qi}`;
        state.save.quizAns[key] = oi;
        if (oi === m.quiz[qi].ans) {
          sfx.core();
          if (!state.save.quizDone[key]) {
            state.save.quizDone[key] = true;
            state.save.score += 50;
            showToast('✔ Correct! +50 XP', 'emerald');
          }
        } else {
          sfx.error();
        }
        scheduleCloudSync();
        renderTopBar();
        renderQ();
      };
    });
  };
  renderQ();
}

async function openLeaderboardModal() {
  openModal('🏆 GLOBAL AUTONOMOUS ENGINEER LEADERBOARD', '<div class="muted">Syncing live planetary telemetry...</div>');
  try {
    const res = await fetch('/api/leaderboard');
    const data = await res.json();
    const rows = (data.entries || [])
      .map((e, i) => {
        const isMe = state.user && state.user.id === e.id;
        return `<tr class="${isMe ? 'me-row' : ''}">
          <td>#${i + 1}</td>
          <td><strong>${esc(e.name)}</strong> <small>@${esc(e.username)}</small></td>
          <td>${esc(e.cert)}</td>
          <td>${e.missions}/15</td>
          <td>${e.quizzes}/45</td>
          <td class="xp-col">${Number(e.score).toLocaleString()} XP</td>
        </tr>`;
      })
      .join('');

    const cta = !state.user
      ? `<div class="lb-cta">Playing as Guest — <button class="btn-sm btn-cyan" id="lb-join">Create Account / Sign In</button> to claim your spot on the real global leaderboard!</div>`
      : `<div class="lb-cta ok">Signed in as <strong>${esc(state.user.displayName)}</strong> (@${esc(state.user.username)}) — your XP & cleared missions auto-sync live!</div>`;

    openModal(
      `🏆 GLOBAL LEADERBOARD (${data.stats?.totalEngineers || 0} ENGINEERS)`,
      `${cta}
      <div class="lb-table-wrap">
        <table class="lb-table">
          <thead><tr><th>Rank</th><th>Engineer</th><th>Certification</th><th>Levels</th><th>Quiz</th><th>Score</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="6" class="muted">No engineers registered yet — create an account to claim #1!</td></tr>'}</tbody>
        </table>
      </div>`
    );
    const joinBtn = document.getElementById('lb-join');
    if (joinBtn) joinBtn.onclick = () => openAuthModal('register');
  } catch {
    openModal('🏆 GLOBAL LEADERBOARD', '<div class="muted">Unable to reach leaderboard API right now.</div>');
  }
}

function openAuthModal(mode = 'login') {
  if (state.user) {
    openModal(
      'ENGINEER PROFILE',
      `<div class="auth-box">
        <div class="profile-card">
          <div class="pc-name">${esc(state.user.displayName)}</div>
          <div class="pc-sub">@${esc(state.user.username)} · ${esc(state.user.cert)}</div>
          <div class="pc-stats"><span>${state.save.score.toLocaleString()} XP</span><span>${state.save.done.length}/15 Levels</span></div>
        </div>
        <div class="modal-actions">
          <button class="btn-lg btn-cyan" id="auth-lb">VIEW LEADERBOARD</button>
          <button class="btn-lg btn-ghost" id="auth-logout">SIGN OUT</button>
        </div>
      </div>`
    );
    document.getElementById('auth-lb').onclick = () => openLeaderboardModal();
    document.getElementById('auth-logout').onclick = async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      state.user = null;
      renderTopBar();
      closeModal();
      showToast('Signed out (Guest progress preserved locally)', 'cyan');
    };
    return;
  }

  const isReg = mode === 'register';
  openModal(
    isReg ? 'CREATE ENGINEER ACCOUNT' : 'ENGINEER SIGN IN',
    `<div class="auth-box">
      <div class="auth-tabs">
        <button class="atab ${!isReg ? 'active' : ''}" id="tab-login">Sign In</button>
        <button class="atab ${isReg ? 'active' : ''}" id="tab-reg">Create Account</button>
      </div>
      <form id="auth-form" class="auth-form">
        <label>Username<input id="a-user" required minlength="3" maxlength="24" placeholder="e.g. bgp_master" /></label>
        ${isReg ? '<label>Callsign / Display Name<input id="a-name" maxlength="28" placeholder="e.g. Capt. ARIA" /></label>' : ''}
        <label>Password<input id="a-pass" type="password" required minlength="4" placeholder="••••••••" /></label>
        <div id="auth-err" class="auth-err"></div>
        <button type="submit" class="btn-lg btn-cyan">${isReg ? 'CREATE ACCOUNT & SYNC SCORE' : 'SIGN IN TO ORBITAL NOC'}</button>
      </form>
    </div>`
  );
  document.getElementById('tab-login').onclick = () => openAuthModal('login');
  document.getElementById('tab-reg').onclick = () => openAuthModal('register');
  document.getElementById('auth-form').onsubmit = async (e) => {
    e.preventDefault();
    const username = document.getElementById('a-user').value.trim();
    const password = document.getElementById('a-pass').value;
    const displayName = document.getElementById('a-name')?.value.trim() || username;
    const errEl = document.getElementById('auth-err');
    errEl.textContent = '';

    try {
      const res = await fetch(isReg ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isReg ? { username, password, displayName, initialProgress: state.save } : { username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        errEl.textContent = data.error || 'Authentication failed.';
        sfx.error();
        return;
      }
      state.user = data.user;
      state.save = {
        diff: data.user.diff || state.save.diff,
        score: Math.max(state.save.score, data.user.score || 0),
        streak: Math.max(state.save.streak, data.user.streak || 0),
        curNum: data.user.curNum || state.save.curNum,
        done: [...new Set([...state.save.done, ...(data.user.done || [])])].sort((a, b) => a - b),
        quizDone: { ...state.save.quizDone, ...(data.user.quizDone || {}) },
        quizAns: { ...state.save.quizAns, ...(data.user.quizAns || {}) },
      };
      scheduleCloudSync();
      renderTopBar();
      sfx.victory();
      closeModal();
      showToast(`Welcome aboard, ${state.user.displayName}!`, 'emerald');
    } catch {
      errEl.textContent = 'Network error reaching server.';
    }
  };
}

function openSettingsModal() {
  openModal(
    '⚙️ GRAPHICS, CAMERA & SYSTEM SETTINGS',
    `<div class="settings-box">
      <div class="set-row">
        <span>UnrealBloom Glow Intensity</span>
        <input id="set-bloom" type="range" min="0" max="1.4" step="0.05" value="${world?.bloomStrength ?? 0.72}" />
      </div>
      <div class="set-row">
        <span>Camera Perspective</span>
        <div class="seg-btns">
          <button class="btn-sm btn-ghost" data-cam="3rd">3rd Person</button>
          <button class="btn-sm btn-ghost" data-cam="1st">1st Visor</button>
          <button class="btn-sm btn-ghost" data-cam="orbital">Orbital</button>
        </div>
      </div>
      <div class="set-row">
        <span>Difficulty Mode</span>
        <div class="seg-btns">
          <button class="btn-sm ${state.save.diff === 'beginner' ? 'btn-cyan' : 'btn-ghost'}" data-diff="beginner">Beginner</button>
          <button class="btn-sm ${state.save.diff === 'professional' ? 'btn-cyan' : 'btn-ghost'}" data-diff="professional">Pro</button>
          <button class="btn-sm ${state.save.diff === 'expert' ? 'btn-cyan' : 'btn-ghost'}" data-diff="expert">Expert</button>
        </div>
      </div>
      <div class="set-row">
        <span>Sci-Fi Audio Synthesizer</span>
        <button class="btn-sm btn-cyan" id="set-audio">${sfx.enabled ? '🔊 ENABLED' : '🔇 MUTED'}</button>
      </div>
      <div class="modal-actions">
        <button class="btn-lg btn-ghost" id="set-reset">RESET CURRENT LEVEL</button>
        <button class="btn-lg btn-cyan" id="set-menu">MAIN MENU</button>
      </div>
    </div>`
  );
  document.getElementById('set-bloom').oninput = (e) => world?.setBloomStrength(Number(e.target.value));
  document.querySelectorAll('[data-cam]').forEach((b) => { b.onclick = () => world?.cycleCamera(b.dataset.cam); });
  document.querySelectorAll('[data-diff]').forEach((b) => {
    b.onclick = () => {
      state.save.diff = b.dataset.diff;
      scheduleCloudSync();
      renderAll();
      startMissionTimer();
      openSettingsModal();
    };
  });
  document.getElementById('set-audio').onclick = () => {
    sfx.enabled = !sfx.enabled;
    document.getElementById('btn-audio').textContent = sfx.enabled ? '🔊' : '🔇';
    openSettingsModal();
  };
  document.getElementById('set-reset').onclick = () => { closeModal(); loadMission(state.mission.num, false); };
  document.getElementById('set-menu').onclick = () => { closeModal(); document.getElementById('main-menu').classList.add('open'); };
}

// ============================================================================
// BOOTSTRAP & GLOBAL UI EVENT WIRING
// ============================================================================

async function boot() {
  initWorld();

  // Check active server auth session
  try {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        state.user = data.user;
        state.save = {
          diff: data.user.diff || state.save.diff,
          score: Math.max(state.save.score, data.user.score || 0),
          streak: Math.max(state.save.streak, data.user.streak || 0),
          curNum: data.user.curNum || 1,
          done: [...new Set([...state.save.done, ...(data.user.done || [])])].sort((a, b) => a - b),
          quizDone: { ...state.save.quizDone, ...(data.user.quizDone || {}) },
          quizAns: { ...state.save.quizAns, ...(data.user.quizAns || {}) },
        };
      }
    }
  } catch {}

  loadMission(state.save.curNum || 1, false);

  // Main Menu buttons
  document.querySelectorAll('.diff-pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.diff === state.save.diff);
    p.onclick = () => {
      sfx.click();
      state.save.diff = p.dataset.diff;
      document.querySelectorAll('.diff-pill').forEach((x) => x.classList.toggle('active', x === p));
      scheduleCloudSync();
    };
  });

  document.getElementById('menu-play').onclick = () => {
    sfx.victory();
    document.getElementById('main-menu').classList.remove('open');
    loadMission(state.save.curNum || 1, false);
    showToast('🚀 ARIA-7 DEPLOYED · WASD Move · Shift Boost · Space Jump · [E] Hack Router · [F] Tether Fiber', 'cyan');
  };
  document.getElementById('menu-missions').onclick = () => { sfx.click(); openMissionsModal(); };
  document.getElementById('menu-leaderboard').onclick = () => { sfx.click(); openLeaderboardModal(); };
  document.getElementById('menu-account').onclick = () => { sfx.click(); openAuthModal('login'); };

  // HUD Top Bar
  document.getElementById('btn-cam').onclick = () => { sfx.click(); world?.cycleCamera(); };
  document.getElementById('btn-audio').onclick = (e) => {
    sfx.enabled = !sfx.enabled;
    e.currentTarget.textContent = sfx.enabled ? '🔊' : '🔇';
  };
  document.getElementById('btn-account').onclick = () => { sfx.click(); openAuthModal('login'); };
  document.getElementById('btn-settings').onclick = () => { sfx.click(); openSettingsModal(); };

  // Bottom Action Dock
  document.getElementById('dock-interact').onclick = () => {
    sfx.click();
    const target = state.proxRouter?.id || state.selectedRid;
    selectRouter(target, true);
  };
  document.getElementById('dock-tether').onclick = () => {
    const idx = state.sim?.links.findIndex((l) => l.plugged === false);
    if (idx !== -1) world?.triggerTetherRepair(idx);
  };
  document.getElementById('dock-flowspec').onclick = () => { sfx.click(); setDrawerOpen(true, 'flowspec'); };
  document.getElementById('dock-brief').onclick = () => { sfx.click(); openBriefingModal(); };
  document.getElementById('dock-missions').onclick = () => { sfx.click(); openMissionsModal(); };
  document.getElementById('dock-quiz').onclick = () => { sfx.click(); openQuizModal(); };
  document.getElementById('dock-lb').onclick = () => { sfx.click(); openLeaderboardModal(); };

  // Holo-Drawer controls
  document.getElementById('drawer-close').onclick = () => { sfx.click(); setDrawerOpen(false); };
  document.getElementById('drawer-vendor').onchange = (e) => {
    state.vendor = e.target.value;
    sfx.click();
    renderDrawer();
  };
  document.querySelectorAll('.dtab').forEach((t) => {
    t.onclick = () => {
      sfx.click();
      state.drawerTab = t.dataset.tab;
      renderDrawer();
    };
  });

  // Modal close
  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  };
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.getElementById('modal-backdrop').classList.contains('open')) closeModal();
      else if (state.drawerOpen) setDrawerOpen(false);
    }
  });
}

boot();
