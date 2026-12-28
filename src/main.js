/**
 * BGP – The Autonomous Network (v3.0 Action-Sci-Fi Edition)
 * Full-Screen 3D Action-Puzzle Game + Tactical BGP Action Cards + 4-Vendor Pro CLI (+50% Mastery Bonus)
 * + Combo Multiplier + Internet Integrity + Arcade Survival Wave Mode + Real Auth & Global Leaderboard
 */
import { NetworkSim, execRouterCli, genPlatformConfig, simFlowSpec, MISSIONS, CERTS } from './bgp-sim.js';
import { SciFiWorld } from './scifi-world.js';

// ============================================================================
// SCI-FI ACTION WEB AUDIO SYNTHESIZER
// ============================================================================

class SciFiAudio {
  constructor() { this.enabled = true; this.ctx = null; }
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
  click() { this.tone(720, 0.05, 'triangle', 0.05, 980); }
  blaster() { this.tone(940, 0.11, 'sawtooth', 0.065, 240); }
  explode() {
    this.tone(160, 0.22, 'sawtooth', 0.09, 48);
    setTimeout(() => this.tone(320, 0.14, 'triangle', 0.05, 90), 40);
  }
  jump() { this.tone(220, 0.2, 'sawtooth', 0.05, 620); }
  launch() { this.tone(180, 0.34, 'sawtooth', 0.075, 1120); }
  tether() {
    this.tone(420, 0.25, 'sawtooth', 0.07, 1180);
    setTimeout(() => this.tone(880, 0.22, 'sine', 0.08, 1360), 85);
  }
  core() {
    this.tone(740, 0.1, 'sine', 0.08, 987);
    setTimeout(() => this.tone(1174, 0.16, 'triangle', 0.08, 1520), 80);
  }
  shield() {
    this.tone(180, 0.38, 'sawtooth', 0.07, 680);
    setTimeout(() => this.tone(540, 0.32, 'sine', 0.08, 940), 110);
  }
  purge() {
    [330, 440, 659, 880, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.085), i * 55));
  }
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.tone(f, 0.26, 'triangle', 0.09), i * 105));
  }
  error() { this.tone(210, 0.16, 'sawtooth', 0.07, 120); }
}
const sfx = new SciFiAudio();

// ============================================================================
// TACTICAL BGP ACTION CARDS (Interactive Sci-Fi Modules + Real CLI Syntax!)
// ============================================================================

const DECOY_MODULES = [
  { icon: '⚠️', title: 'Set Wrong Local-Pref 50', desc: 'De-prefers the link instead of boosting it!', cmd: 'neighbor 10.0.12.2 local-pref 50', tag: 'DECOY' },
  { icon: '⚠️', title: 'Disable ECMP (maximum-paths 1)', desc: 'Restricts router to single-path forwarding.', cmd: 'maximum-paths 1', tag: 'DECOY' },
  { icon: '⚠️', title: 'Enable Graceful Shutdown', desc: 'Signals peer to drain traffic away (LP=0).', cmd: 'neighbor 10.0.12.2 graceful-shutdown', tag: 'DECOY' },
];

function buildTacticalCardsForMission(m, sim, diff) {
  const cards = [];
  if (m.guided?.length) {
    m.guided.forEach((g, idx) => {
      if (g.cableIdx !== undefined) {
        const lk = sim.links[g.cableIdx];
        const done = lk && lk.plugged !== false;
        cards.push({
          id: `g-cable-${idx}`,
          icon: '🔗',
          title: g.label.replace(/^\d+\.\s*/, ''),
          cmd: `TETHER FIBER [F] · ${lk?.label || 'OPTICAL'}`,
          rid: null,
          cableIdx: g.cableIdx,
          done,
          kind: 'tether',
        });
      } else if (g.cmd) {
        cards.push({
          id: `g-cmd-${idx}`,
          icon: g.cmd.includes('rpki') ? '🛡️' : g.cmd.includes('local-pref') ? '⚖️' : g.cmd.includes('route-reflector') ? '🔄' : g.cmd.includes('filter-list') || g.cmd.includes('as-path') ? '🧱' : '⚡',
          title: g.label.replace(/^\d+\.\s*/, ''),
          cmd: g.cmd,
          rid: g.rid || m.defaultRouter,
          done: false,
          kind: 'bgp',
        });
      }
    });
  }
  if (m.flowSpec) {
    cards.push({
      id: 'g-flowspec',
      icon: '🛡️',
      title: 'Raise 3D Geodesic FlowSpec Plasma Shield',
      cmd: `RFC 8955 SAFI 133 · Discard ${m.flowSpec.preset.match.dstPrefix} Proto ${m.flowSpec.preset.match.ipProto}`,
      rid: m.defaultRouter,
      openFlowSpec: true,
      done: isFlowSpecShieldUp(),
      kind: 'shield',
    });
  }
  // In Professional mode, mix in 1 tactical decoy so players verify the real BGP logic!
  if (diff === 'professional' && cards.length > 0) {
    const decoy = DECOY_MODULES[m.num % DECOY_MODULES.length];
    cards.push({
      id: 'decoy-0',
      icon: decoy.icon,
      title: decoy.title,
      cmd: decoy.cmd,
      rid: m.defaultRouter,
      isDecoy: true,
      kind: 'decoy',
    });
  }
  return cards;
}

// ============================================================================
// ARCADE SURVIVAL WAVE TEMPLATES (Endless High-Score BGP Invasion Arena!)
// ============================================================================

const ARCADE_WAVES = [
  {
    name: 'WAVE 1 · SUBSEA FIBER SABOTAGE',
    story: 'Rogue saboteurs severed the primary TRANSIT-01 fiber AND launched 3 Hijack Drones! Blast the drones ([Q] or Click) & slam-plug the fiber ([F])!',
    drones: 3,
    missionRef: MISSIONS[0],
  },
  {
    name: 'WAVE 2 · ROGUE AS 666 HIJACK & 85G DDOS',
    story: 'CODE RED! Rogue AS 666 is hijacking Bank /22 and flooding UDP/123! Blast the DDoS drones, deploy RPKI ROV, and raise the 3D FlowSpec Shield!',
    drones: 5,
    missionRef: MISSIONS[11],
  },
  {
    name: 'WAVE 3 · IXP TRAFFIC HIJACK EMERGENCY',
    story: 'Paid-Transit is congested! Tether the 100G IXP optical link ([F]) and boost IXP Route Server LOCAL_PREF to 200 before Integrity drops!',
    drones: 4,
    missionRef: MISSIONS[8],
  },
  {
    name: 'WAVE 4 · ACCIDENTAL TRANSIT LEAK STORM',
    story: 'Route Leak Storm! Lock down outbound advertisements using AS-Path regex `^$` on R1 while blasting Leak Drones!',
    drones: 5,
    missionRef: MISSIONS[7],
  },
  {
    name: 'WAVE 5 · PLANETARY INTERNET CRISIS',
    story: 'ALL SYSTEMS RED! Severed Subsea Core + Broken Route Reflector + AS 666 Hijack + 140G Memcached DDoS Swarm! Save the Global Internet!',
    drones: 6,
    missionRef: MISSIONS[14],
  },
];

// ============================================================================
// APPLICATION STATE & REAL AUTH / PROGRESS SYNC
// ============================================================================

const STORAGE_KEY = 'bgp_scifi_guest_v3';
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
  mode: 'campaign', // 'campaign' | 'arcade'
  arcadeWave: 0,
  arcadeWaveCleared: 0,
  integrity: 100,
  combo: 1,
  comboTimer: 0,
  mission: MISSIONS[0],
  sim: null,
  selectedRid: 'R1',
  vendor: 'cisco',
  drawerOpen: false,
  drawerTab: 'tactical', // 'tactical' | 'cli' | 'rib' | 'cfg' | 'flowspec'
  cliHistory: [],
  cliHistIdx: -1,
  cliLogs: {},
  executedCmds: new Set(),
  fsRules: [],
  fsStats: null,
  missionClearedBannerShown: false,
  missionStartTime: Date.now(),
  missionMistakes: 0,
  timerSec: 240,
  timerHandle: null,
  proxRouter: null,
  proxBrokenCable: null,
  carryingCable: false,
  droneCount: 0,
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
        if (data.user) { state.user = data.user; renderTopBar(); }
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

function addXp(baseXp, label = null, worldPos = null, tone = 'cyan') {
  const earned = Math.round(baseXp * state.combo);
  state.save.score += earned;
  state.combo = Math.min(10, state.combo + 1);
  state.comboTimer = 9.0;
  scheduleCloudSync();
  renderTopBar();
  renderActionMeter();
  if (worldPos && world) {
    world.spawnFloatingText(worldPos, `+${earned} XP${state.combo > 2 ? ` (x${state.combo})` : ''}`, tone === 'gold' ? '#fbbf24' : '#00f0ff');
  }
  if (label) showToast(`${label} · +${earned} XP${state.combo > 2 ? ` [COMBO x${state.combo}]` : ''}`, tone);
}

function showToast(msg, tone = 'cyan') {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast toast-${tone}`;
  el.textContent = msg;
  stack.appendChild(el);
  while (stack.children.length > 3) stack.firstChild.remove();
  setTimeout(() => el.classList.add('out'), 2500);
  setTimeout(() => el.remove(), 2900);
}

function setComms(msg) {
  const el = document.getElementById('aria-comms-text');
  if (el) el.textContent = msg;
}

// ============================================================================
// INITIALIZE 3D SCI-FI ACTION WORLD
// ============================================================================

let world = null;

function initWorld() {
  const canvas = document.getElementById('game-canvas');
  const labelLayer = document.getElementById('world-labels');
  const radar = document.getElementById('radar-canvas');
  world = new SciFiWorld(canvas, labelLayer, radar, {
    onSelectRouter: (rid) => {
      sfx.click();
      selectRouter(rid, false);
    },
    onInteractRouter: (rid) => {
      sfx.click();
      selectRouter(rid, true);
    },
    onPickupCable: (lk, destName) => {
      sfx.tether();
      setComms(`Live fiber ${lk.label || ''} locked to gauntlet! Jet-boost over to ${destName} to slam-plug it!`);
      showToast(`⚡ CARRYING ${lk.label || 'FIBER'} — SPRINT TO ${destName}!`, 'gold');
    },
    onRepairCable: (idx) => repairCable(idx),
    onCollectCore: (xp) => {
      sfx.core();
      addXp(xp, '⚡ DATA CORE ABSORBED', null, 'gold');
      state.integrity = Math.min(100, state.integrity + 8);
      renderActionMeter();
    },
    onFireBlaster: () => sfx.blaster(),
    onJumpPad: () => {
      sfx.launch();
      setComms('Gravity Launch Pad engaged! Double-tap SPACE mid-air for jetpack boost!');
    },
    onDroneDestroyed: (pos) => {
      sfx.explode();
      state.integrity = Math.min(100, state.integrity + 4);
      addXp(45, '💥 ANOMALY DRONE VAPORIZED', pos, 'cyan');
      setComms(`Direct hit! Combo x${state.combo}! Now lock down the BGP config to stop more drones!`);
    },
    onDroneStrike: () => {
      if (document.getElementById('main-menu')?.classList.contains('open')) return;
      if (state.missionClearedBannerShown) return;
      const dmg = state.mode === 'arcade' ? 3.5 : 1.2;
      state.integrity = Math.max(state.mode === 'arcade' ? 0 : 15, state.integrity - dmg);
      renderActionMeter();
      if (state.mode === 'arcade' && state.integrity <= 0) {
        triggerArcadeGameOver();
      }
    },
    onArenaPurge: (count) => {
      sfx.purge();
      if (count > 0) addXp(count * 60, `🌟 ARENA PURGE (${count} DRONES VAPORIZED)`, null, 'emerald');
    },
    onJetJump: () => sfx.jump(),
    onCameraChange: (mode) => {
      const btn = document.getElementById('btn-cam');
      if (btn) btn.textContent = mode === '3rd' ? '🎥 3RD' : mode === '1st' ? '🥽 1ST' : '🛰️ ORBIT';
    },
    onProximity: ({ router, brokenCableIdx, carryingCable, droneCount }) => {
      if (
        state.proxRouter?.id !== router?.id ||
        state.proxBrokenCable !== brokenCableIdx ||
        state.carryingCable !== carryingCable ||
        state.droneCount !== droneCount
      ) {
        state.proxRouter = router;
        state.proxBrokenCable = brokenCableIdx;
        state.carryingCable = carryingCable;
        state.droneCount = droneCount;
        renderDockPrompts();
      }
    },
  });

  // Combo decay & drone reinforcement tick
  setInterval(() => {
    if (document.getElementById('main-menu')?.classList.contains('open')) return;
    if (state.combo > 1) {
      state.comboTimer -= 0.5;
      if (state.comboTimer <= 0) {
        state.combo = 1;
        renderActionMeter();
      }
    }
    // Keep pressure alive with 1-2 drones if mission still has active BGP fault
    if (!state.missionClearedBannerShown && state.sim && world) {
      const desired = getDesiredDroneCount();
      if (world.drones.length < desired && Math.random() < 0.28) {
        world.syncThreatDrones(world.drones.length + 1);
      }
    }
  }, 500);
}

function getDesiredDroneCount() {
  if (state.missionClearedBannerShown) return 0;
  if (state.mode === 'arcade') {
    return ARCADE_WAVES[state.arcadeWave % ARCADE_WAVES.length].drones;
  }
  if (state.mission?.ddosAlert) return 5;
  if (state.mission?.num >= 8) return 3;
  return 2;
}

// ============================================================================
// MISSION & ARCADE WAVE LOADING
// ============================================================================

function loadMission(num, openBriefing = false) {
  state.mode = 'campaign';
  const m = MISSIONS.find((x) => x.num === Number(num)) || MISSIONS[0];
  state.mission = m;
  state.save.curNum = m.num;
  state.sim = new NetworkSim(m.topo);
  state.selectedRid = m.defaultRouter || Object.keys(state.sim.routers)[0];
  state.vendor = state.sim.getRouter(state.selectedRid)?.vendor || 'cisco';
  state.cliLogs = {};
  state.executedCmds = new Set();
  state.fsRules = [];
  state.fsStats = m.flowSpec ? simFlowSpec([], m.flowSpec.flows) : null;
  state.missionClearedBannerShown = false;
  state.missionStartTime = Date.now();
  state.missionMistakes = 0;
  state.integrity = 100;
  state.timerSec = m.timeLimit || 240;
  state.drawerTab = state.save.diff === 'expert' ? 'cli' : 'tactical';

  for (const r of Object.values(state.sim.routers)) {
    state.cliLogs[r.id] = [
      `═══ HOLO-LINK: ${r.name} (AS ${r.asn} · ${r.vendor.toUpperCase()}) ═══`,
      `Sector ${m.num}: ${m.title}`,
      `TIP: Type real commands here for a +50% CLI MASTERY XP BONUS!`,
    ];
  }

  world?.loadMission(m, state.sim, state.selectedRid, false, getDesiredDroneCount());
  setComms(m.story);
  scheduleCloudSync();
  renderAll();
  startMissionTimer();
  if (openBriefing) openBriefingModal();
}

function startArcadeWave(waveIdx = 0) {
  state.mode = 'arcade';
  state.arcadeWave = waveIdx;
  if (waveIdx === 0) {
    state.arcadeWaveCleared = 0;
    state.integrity = 100;
    state.combo = 1;
  }
  const w = ARCADE_WAVES[waveIdx % ARCADE_WAVES.length];
  const m = w.missionRef;
  state.mission = { ...m, title: w.name, env: 'ENDLESS SURVIVAL', story: w.story };
  state.sim = new NetworkSim(m.topo);
  state.selectedRid = m.defaultRouter || Object.keys(state.sim.routers)[0];
  state.vendor = state.sim.getRouter(state.selectedRid)?.vendor || 'cisco';
  state.cliLogs = {};
  state.executedCmds = new Set();
  state.fsRules = [];
  state.fsStats = m.flowSpec ? simFlowSpec([], m.flowSpec.flows) : null;
  state.missionClearedBannerShown = false;
  state.missionStartTime = Date.now();
  state.drawerTab = 'tactical';

  for (const r of Object.values(state.sim.routers)) {
    state.cliLogs[r.id] = [`═══ ARCADE WAVE ${waveIdx + 1}: ${r.name} (AS ${r.asn}) ═══`, w.story];
  }

  world?.loadMission(state.mission, state.sim, state.selectedRid, false, w.drones);
  setComms(w.story);
  showToast(`⚡ ${w.name} — DEFEND GLOBAL INTEGRITY!`, 'gold');
  renderAll();
}

function triggerArcadeGameOver() {
  state.missionClearedBannerShown = true;
  sfx.error();
  world?.clearDrones();
  openModal(
    '💥 INTERNET INTEGRITY DEPLETED — ARCADE RUN COMPLETE',
    `<div class="brief-grid">
      <div class="profile-card">
        <div class="pc-name">WAVES SURVIVED: ${state.arcadeWaveCleared}</div>
        <div class="pc-sub">Total Career XP Synced: ${state.save.score.toLocaleString()} XP</div>
      </div>
      <div class="modal-actions">
        <button class="btn-lg btn-cyan" id="arc-retry">⚡ PLAY ARCADE AGAIN</button>
        <button class="btn-lg btn-gold" id="arc-lb">🏆 GLOBAL LEADERBOARD</button>
        <button class="btn-lg btn-ghost" id="arc-camp">🗺️ BACK TO CAMPAIGN</button>
      </div>
    </div>`
  );
  document.getElementById('arc-retry').onclick = () => { closeModal(); startArcadeWave(0); };
  document.getElementById('arc-lb').onclick = () => openLeaderboardModal();
  document.getElementById('arc-camp').onclick = () => { closeModal(); loadMission(state.save.curNum || 1, false); };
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
  world?.syncSim(state.sim, state.selectedRid, isFlowSpecShieldUp(), getDesiredDroneCount());
  renderDrawer();
  renderDockPrompts();
}

function setDrawerOpen(open, tab = null) {
  state.drawerOpen = open;
  if (tab) state.drawerTab = tab;
  document.getElementById('holo-drawer')?.classList.toggle('open', open);
  renderDrawer();
}

function isFlowSpecShieldUp() {
  return Boolean(state.mission?.flowSpec && state.fsStats?.atkPct === 100);
}

function repairCable(idx) {
  if (!state.sim?.links[idx]) return;
  const lk = state.sim.links[idx];
  const wasBroken = lk.plugged === false;
  state.sim.toggleCable(idx);
  if (wasBroken) {
    sfx.tether();
    state.integrity = Math.min(100, state.integrity + 12);
    addXp(150, `🔗 FIBER ${lk.label || 'OPTICAL'} LOCKED`, null, 'emerald');
    setComms(`Optical link ${lk.label || ''} restored! Layer-1 carrier detect is GREEN!`);
  } else {
    sfx.click();
    showToast(`🔌 Cable ${lk.label || idx} disconnected`, 'amber');
  }
  onSimMutated();
}

function runCommand(cmdStr, targetRid = null, isManualCli = false) {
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

  if (res.ok) {
    sfx.click();
    if (res.mutated) {
      state.executedCmds.add(`${rid}:${trimmed.toLowerCase()}`);
      const node = world?.routerNodes.get(rid);
      if (node) {
        world.spawnShockwave(node.pos.clone().setY(0.3), 0x00f0ff, 4.2);
        world.spawnBurst(node.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 0x10b981, 16);
      }
      if (isManualCli) {
        addXp(75, '⌨️ PRO CLI MASTERY BONUS', node?.pos.clone().setY(3.4), 'gold');
      } else {
        addXp(40, `⚡ DEPLOYED ON ${r.name}`, node?.pos.clone().setY(3.4), 'cyan');
      }
      setComms(`${r.name}: ${res.out}`);
      onSimMutated();
      return;
    }
  } else {
    state.missionMistakes += 1;
    sfx.error();
    showToast(res.out, 'amber');
  }
  renderDrawer();
}

function onSimMutated() {
  checkMissionCompletion();
  world?.syncSim(state.sim, state.selectedRid, isFlowSpecShieldUp(), getDesiredDroneCount());
  renderAll();
}

function checkMissionCompletion() {
  const m = state.mission;
  if (!m || !state.sim || state.missionClearedBannerShown) return;
  const allMet = m.objs.every((o) => {
    try { return Boolean(o.fn(state.sim, state)); } catch { return false; }
  });
  if (!allMet) return;

  state.missionClearedBannerShown = true;
  world?.purgeAllDrones(true);
  sfx.victory();

  if (state.mode === 'arcade') {
    state.arcadeWaveCleared += 1;
    state.integrity = Math.min(100, state.integrity + 25);
    addXp(450 + state.arcadeWaveCleared * 100, `🏆 WAVE ${state.arcadeWave + 1} CLEARED!`, null, 'emerald');
    setComms(`WAVE ${state.arcadeWave + 1} NEUTRALIZED! +25% Integrity restored — bracing for Wave ${state.arcadeWave + 2}!`);
    setDrawerOpen(false);
    setTimeout(() => startArcadeWave(state.arcadeWave + 1), 2200);
    return;
  }

  const firstTime = !state.save.done.includes(m.num);
  const elapsedSec = Math.round((Date.now() - state.missionStartTime) / 1000);
  const speedBonus = Math.max(0, Math.min(200, (120 - elapsedSec) * 2));
  if (firstTime) {
    state.save.done = [...new Set([...state.save.done, m.num])].sort((a, b) => a - b);
    const mult = state.save.diff === 'expert' ? 1.5 : state.save.diff === 'professional' ? 1.25 : 1;
    const earned = Math.round((m.xp + speedBonus) * mult);
    state.save.score += earned;
    state.save.streak += 1;
    scheduleCloudSync();
    showToast(`🏆 SECTOR ${m.num} CLEARED! +${earned} XP · Unlocked: ${m.unlock}`, 'emerald');
  } else {
    showToast(`🏆 SECTOR ${m.num} MASTERED!`, 'emerald');
  }
  setComms(`Sector ${m.num} secured! All BGP anomalies purged from the autonomous fabric!`);
  renderAll();
  setTimeout(() => openSolutionModal(elapsedSec), 750);
}

// ============================================================================
// RENDER HUD, ACTION METERS, TACTICAL DECK & MODALS
// ============================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtRich(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
}

function renderAll() {
  renderTopBar();
  renderActionMeter();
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

function renderActionMeter() {
  const fill = document.getElementById('integrity-fill');
  const val = document.getElementById('integrity-val');
  const combo = document.getElementById('combo-badge');
  const pct = Math.max(0, Math.min(100, Math.round(state.integrity)));
  if (fill) {
    fill.style.width = `${pct}%`;
    fill.className = `int-fill ${pct > 60 ? 'ok' : pct > 30 ? 'warn' : 'crit'}`;
  }
  if (val) val.textContent = `${pct}%`;
  if (combo) {
    combo.textContent = `COMBO x${state.combo}`;
    combo.classList.toggle('hot', state.combo >= 3);
  }
}

function renderObjectiveHud() {
  const m = state.mission;
  if (!m || !state.sim) return;
  document.getElementById('obj-lvl').textContent =
    state.mode === 'arcade' ? `ARCADE WAVE ${state.arcadeWave + 1}` : `SECTOR ${String(m.num).padStart(2, '0')} / 15`;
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
  if (allDone && state.mode === 'campaign') {
    const nextNum = m.num < 15 ? m.num + 1 : 1;
    cta.innerHTML = `
      <button class="btn-sm btn-emerald" id="cta-next">${m.num < 15 ? `NEXT SECTOR ${nextNum} →` : '🏆 VICTORY BRIEF'}</button>
      <button class="btn-sm btn-gold" id="cta-quiz">QUIZ (+150 XP)</button>`;
    document.getElementById('cta-next').onclick = () => (m.num < 15 ? loadMission(nextNum, false) : openSolutionModal());
    document.getElementById('cta-quiz').onclick = () => openQuizModal();
  } else {
    cta.innerHTML = '';
  }
}

function renderAlertBanner() {
  const pill = document.getElementById('alert-pill');
  if (!pill || !state.sim || !state.mission) return;
  const broken = state.sim.links.findIndex((l) => l.plugged === false);
  const ddosUnblocked = state.mission.ddosAlert && !isFlowSpecShieldUp();

  if (state.carryingCable) {
    pill.className = 'alert-pill alert-amber';
    pill.innerHTML = `⚡ LIVE FIBER ATTACHED — JET-BOOST TO THE TARGET ROUTER TO SLAM-PLUG IT!`;
    pill.onclick = () => world?.handleFiberActionKey();
  } else if (ddosUnblocked) {
    pill.className = 'alert-pill alert-red';
    pill.innerHTML = `🚨 CODE RED: BLAST DRONES [Q] & DEPLOY 3D FLOWSPEC SHIELD!`;
    pill.onclick = () => setDrawerOpen(true, 'flowspec');
  } else if (broken !== -1) {
    const lk = state.sim.links[broken];
    pill.className = 'alert-pill alert-amber';
    pill.innerHTML = `⚡ FIBER SEVERED (${esc(lk.label || 'LINK')}) — PRESS [F] TO CARRY OR TETHER!`;
    pill.onclick = () => world?.handleFiberActionKey();
  } else if (state.mission.trace) {
    const tr = state.sim.trace(state.mission.trace.from, state.mission.trace.ip);
    if (tr.reached) {
      pill.className = 'alert-pill alert-emerald';
      pill.innerHTML = `✦ LIVE ROUTE: ${esc(tr.hops.map((h) => h.name).join(' → '))}`;
      pill.onclick = null;
    } else {
      pill.className = 'alert-pill alert-cyan';
      pill.innerHTML = `◈ BLAST DRONES [Q] OR PRESS [E] TO DEPLOY TACTICAL BGP MODULES`;
      pill.onclick = () => setDrawerOpen(true, 'tactical');
    }
  } else {
    pill.className = 'alert-pill alert-cyan';
    pill.innerHTML = `◈ PRESS [Q] PLASMA BLAST · [E] TACTICAL DECK · JUMP PADS ACTIVE`;
    pill.onclick = null;
  }
}

function renderDockPrompts() {
  const btnInteract = document.getElementById('dock-interact');
  const btnPulse = document.getElementById('dock-pulse');
  const btnTether = document.getElementById('dock-tether');
  const btnFs = document.getElementById('dock-flowspec');

  const r = state.proxRouter || state.sim?.getRouter(state.selectedRid);
  if (btnInteract && r) {
    btnInteract.innerHTML = `<kbd>E</kbd> HACK: <strong>${esc(r.name)}</strong>`;
    btnInteract.classList.toggle('highlight', Boolean(state.proxRouter));
  }
  if (btnPulse) {
    btnPulse.innerHTML = state.droneCount > 0 ? `<kbd>Q</kbd> BLAST (${state.droneCount})` : `<kbd>Q</kbd> EMP PULSE`;
    btnPulse.classList.toggle('alert-pulse', state.droneCount > 0);
  }

  const broken = state.sim?.links.findIndex((l) => l.plugged === false) ?? -1;
  if (btnTether) {
    btnTether.style.display = broken !== -1 || state.carryingCable ? 'inline-flex' : 'none';
    btnTether.innerHTML = state.carryingCable ? `<kbd>F</kbd> SLAM-PLUG FIBER` : `<kbd>F</kbd> TETHER FIBER`;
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

  const vSel = document.getElementById('drawer-vendor');
  if (vSel) vSel.value = state.vendor;

  document.querySelectorAll('.dtab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === state.drawerTab);
    if (t.dataset.tab === 'flowspec') t.style.display = state.mission?.flowSpec ? 'inline-flex' : 'none';
  });

  const body = document.getElementById('drawer-body');
  if (state.drawerTab === 'tactical') {
    const cards = buildTacticalCardsForMission(state.mission, state.sim, state.save.diff);
    const cardsHtml = cards
      .map((c, idx) => {
        const isDone = c.done || (c.rid && c.cmd && state.executedCmds.has(`${c.rid}:${c.cmd.toLowerCase()}`));
        return `<button class="tac-card ${isDone ? 'deployed' : ''} ${c.kind === 'shield' ? 'shield-card' : ''}" data-tidx="${idx}">
          <div class="tc-top">
            <span class="tc-icon">${c.icon}</span>
            <span class="tc-title">${esc(c.title)}</span>
            <span class="tc-badge">${isDone ? '✔ ACTIVE' : c.rid ? `→ ${esc(c.rid)}` : '3D ACTION'}</span>
          </div>
          <code class="tc-cmd">${esc(c.cmd)}</code>
        </button>`;
      })
      .join('');

    body.innerHTML = `
      <div class="tac-intro">
        <strong>⚡ TACTICAL BGP POWER-MODULES</strong> — Deploy live protocol modules directly into the 3D router hardware, or switch to <b>Pro CLI</b> for a <b>+50% Mastery XP Bonus</b>!
      </div>
      <div class="tac-list">${cardsHtml || '<div class="muted">Use Pro CLI tab in Expert mode!</div>'}</div>
      <div class="brief-box">
        <strong>📘 WHY IT WORKS (RFC INTEL)</strong>
        <ul>${(state.mission.rfc || []).map((x) => `<li>${fmtRich(x)}</li>`).join('')}</ul>
      </div>`;

    body.querySelectorAll('.tac-card').forEach((btn) => {
      btn.onclick = () => {
        const c = cards[Number(btn.dataset.tidx)];
        if (!c) return;
        if (c.isDecoy) {
          state.missionMistakes += 1;
          sfx.error();
          showToast('⚠️ TRAP MODULE! That policy hurts routing — check RFC Intel!', 'amber');
          return;
        }
        if (c.openFlowSpec) {
          sfx.click();
          state.drawerTab = 'flowspec';
          renderDrawer();
          return;
        }
        if (c.cableIdx !== undefined) {
          world?.triggerTetherRepair(c.cableIdx);
          return;
        }
        if (c.cmd) runCommand(c.cmd, c.rid, false);
      };
    });
  } else if (state.drawerTab === 'cli') {
    const log = (state.cliLogs[r.id] || []).join('\n');
    const quickCmds = [
      'show bgp summary',
      'show bgp ipv4 unicast',
      'show ip route',
      state.mission?.trace ? `traceroute ${state.mission.trace.ip}` : 'show run',
    ];
    body.innerHTML = `
      <div class="cli-bonus-bar">🔥 PRO CLI MODE: Manual commands earn <b>+50% Mastery XP Bonus</b>!</div>
      <div class="quick-cmds">${quickCmds.map((c) => `<button class="qc-btn" data-cmd="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <pre class="cli-out" id="cli-out">${esc(log)}</pre>
      <form class="cli-form" id="cli-form">
        <span class="cli-prompt">${esc(r.name)}#</span>
        <input id="cli-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type BGP command or 'help'..." />
        <button type="submit" class="btn-run">RUN</button>
      </form>`;

    const out = document.getElementById('cli-out');
    if (out) out.scrollTop = out.scrollHeight;
    body.querySelectorAll('.qc-btn').forEach((b) => { b.onclick = () => runCommand(b.dataset.cmd, null, false); });

    const form = document.getElementById('cli-form');
    const inp = document.getElementById('cli-input');
    form.onsubmit = (e) => {
      e.preventDefault();
      if (inp.value.trim()) { runCommand(inp.value, null, true); inp.value = ''; }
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

    body.innerHTML = `<div class="sec-h">BGP PEER FSM SESSIONS</div>${peersHtml}<div class="sec-h">BGP LOC-RIB TABLE</div>${ribHtml}<div class="sec-h">OPTICAL FIBER PATCH PANEL</div>${cablesHtml}`;
    body.querySelectorAll('[data-cidx]').forEach((b) => { b.onclick = () => world?.triggerTetherRepair(Number(b.dataset.cidx)); });
  } else if (state.drawerTab === 'cfg') {
    body.innerHTML = `<div class="sec-h">${esc(state.vendor.toUpperCase())} LIVE CONFIGURATION — ${esc(r.name)}</div><pre class="cli-out cfg-view">${esc(genPlatformConfig(r, state.vendor))}</pre>`;
  } else if (state.drawerTab === 'flowspec' && state.mission?.flowSpec) {
    const fs = state.mission.flowSpec;
    const stats = state.fsStats || simFlowSpec(state.fsRules, fs.flows);
    const activeRule = state.fsRules[0]?.match || {};
    body.innerHTML = `
      <div class="fs-card">
        <div class="sec-h">🛡️ RFC 8955 BGP FLOWSPEC SHIELD (SAFI 133)</div>
        <p class="fs-desc">Deploy surgical L3/L4 FlowSpec filtering to raise the <strong>3D Geodesic Plasma Shield</strong> and vaporize DDoS traffic while keeping HTTPS 100% online!</p>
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
        ${stats.rows.map((row) => `<div class="rib-row ${row.isAttack ? 'atk-row' : 'leg-row'}"><div><strong>${esc(row.label)}</strong> · ${row.gbps} Gbps</div><div class="rib-meta">Delivered: ${row.delivered} Gbps · <strong>${esc(row.verdict)}</strong></div></div>`).join('')}
      </div>`;

    document.getElementById('fs-deploy').onclick = () => {
      state.fsRules = [{
        match: {
          dstPrefix: document.getElementById('fs-dst').value.trim(),
          ipProto: document.getElementById('fs-proto').value.trim(),
          srcPort: document.getElementById('fs-sport').value.trim(),
          packetLength: document.getElementById('fs-len').value.trim(),
        },
        action: { type: 'discard' },
      }];
      state.fsStats = simFlowSpec(state.fsRules, fs.flows);
      if (state.fsStats.atkPct === 100 && state.fsStats.legPct === 100) {
        sfx.shield();
        addXp(220, '🛡️ 3D GEODESIC FLOWSPEC SHIELD ONLINE', null, 'emerald');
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
// MODALS
// ============================================================================

function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-backdrop').classList.add('open');
}
function closeModal() { document.getElementById('modal-backdrop').classList.remove('open'); }

function openBriefingModal() {
  const m = state.mission;
  openModal(
    `SECTOR ${String(m.num).padStart(2, '0')} · ${m.title}`,
    `<div class="brief-grid">
      <p class="brief-story">${esc(m.story)}</p>
      <div class="brief-box"><strong>🎯 MISSION OBJECTIVE</strong><p>${esc(m.scenario)}</p></div>
      <div class="brief-box"><strong>📘 RFC ENGINEERING BRIEF</strong><ul>${m.rfc.map((x) => `<li>${fmtRich(x)}</li>`).join('')}</ul></div>
      <div class="brief-box"><strong>⌨️ CLI REFERENCE</strong><pre class="cli-out small">${esc(m.vendorCheat)}</pre></div>
      <div class="modal-actions">
        <button class="btn-lg btn-cyan" id="brief-go">DEPLOY ARIA-7</button>
        <button class="btn-lg btn-ghost" id="brief-cli">OPEN TACTICAL DECK</button>
      </div>
    </div>`
  );
  document.getElementById('brief-go').onclick = () => { sfx.click(); closeModal(); };
  document.getElementById('brief-cli').onclick = () => { sfx.click(); closeModal(); setDrawerOpen(true, 'tactical'); };
}

function openSolutionModal(elapsedSec = 45) {
  const m = state.mission;
  const nextNum = m.num < 15 ? m.num + 1 : 1;
  const stars = state.missionMistakes === 0 && elapsedSec < 95 ? '★★★' : state.missionMistakes <= 1 ? '★★☆' : '★☆☆';
  openModal(
    `🏆 SECTOR ${String(m.num).padStart(2, '0')} CLEARED · ${stars}`,
    `<div class="brief-grid">
      <div class="victory-banner">RATING: <strong>${stars}</strong> · TIME: <strong>${elapsedSec}s</strong> · UNLOCKED: <strong>${esc(m.unlock)}</strong></div>
      <div class="brief-box"><strong>✅ ENGINEERING BREAKDOWN</strong><p>${esc(m.explain)}</p></div>
      <div class="modal-actions">
        <button class="btn-lg btn-gold" id="sol-quiz">QUIZ CHALLENGE (+150 XP)</button>
        <button class="btn-lg btn-emerald" id="sol-next">${m.num < 15 ? `NEXT SECTOR ${nextNum} →` : '🏆 GLOBAL LEADERBOARD'}</button>
        <button class="btn-lg btn-ghost" id="sol-stay">KEEP EXPLORING</button>
      </div>
    </div>`
  );
  document.getElementById('sol-quiz').onclick = () => { sfx.click(); openQuizModal(); };
  document.getElementById('sol-next').onclick = () => {
    sfx.click();
    closeModal();
    if (m.num < 15) loadMission(nextNum, false);
    else openLeaderboardModal();
  };
  document.getElementById('sol-stay').onclick = () => { sfx.click(); closeModal(); };
}

function openMissionsModal() {
  const certsHtml = CERTS.map((c) => `<div class="cert-chip ${c.fn(state.save) ? 'unlocked' : ''}">${c.icon} ${esc(c.name)}</div>`).join('');
  const cardsHtml = MISSIONS.map((m) => {
    const cleared = state.save.done.includes(m.num);
    const active = state.mode === 'campaign' && m.num === state.mission.num;
    return `<button class="mission-card ${cleared ? 'cleared' : ''} ${active ? 'active' : ''}" data-mnum="${m.num}">
      <div class="mc-top"><span>LVL ${String(m.num).padStart(2, '0')}</span><span>${cleared ? '✔ CLEARED' : `+${m.xp} XP`}</span></div>
      <div class="mc-title">${esc(m.title)}</div>
      <div class="mc-env">${esc(m.env)}</div>
    </button>`;
  }).join('');
  openModal('CAMPAIGN SECTORS (15 LEVELS) & CERTIFICATIONS', `<div class="certs-row">${certsHtml}</div><div class="missions-grid">${cardsHtml}</div>`);
  document.querySelectorAll('.mission-card').forEach((b) => {
    b.onclick = () => {
      sfx.click();
      closeModal();
      document.getElementById('main-menu')?.classList.remove('open');
      loadMission(Number(b.dataset.mnum), false);
    };
  });
}

function openQuizModal() {
  const m = state.mission;
  const renderQ = () => {
    const html = m.quiz.map((q, qi) => {
      const key = `${m.num}-${qi}`;
      const picked = state.save.quizAns[key];
      const answered = picked !== undefined;
      return `<div class="quiz-q">
        <div class="qq-title">Q${qi + 1}. ${esc(q.q)}</div>
        <div class="qq-opts">${q.opts.map((opt, oi) => {
          let cls = 'q-opt';
          if (answered) { if (oi === q.ans) cls += ' correct'; else if (oi === picked) cls += ' wrong'; }
          return `<button class="${cls}" data-qi="${qi}" data-oi="${oi}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
        }).join('')}</div>
        ${answered ? `<div class="qq-exp">${picked === q.ans ? '✅ Correct!' : '❌ Review:'} ${esc(q.exp)}</div>` : ''}
      </div>`;
    }).join('');
    openModal(`KNOWLEDGE ASSESSMENT · LEVEL ${m.num}`, `<div class="quiz-wrap">${html}</div>`);
    document.querySelectorAll('.q-opt').forEach((btn) => {
      btn.onclick = () => {
        const qi = Number(btn.dataset.qi), oi = Number(btn.dataset.oi);
        const key = `${m.num}-${qi}`;
        state.save.quizAns[key] = oi;
        if (oi === m.quiz[qi].ans) {
          sfx.core();
          if (!state.save.quizDone[key]) { state.save.quizDone[key] = true; addXp(50, '✔ QUIZ ANSWER CORRECT', null, 'emerald'); }
        } else sfx.error();
        scheduleCloudSync();
        renderQ();
      };
    });
  };
  renderQ();
}

async function openLeaderboardModal() {
  openModal('🏆 GLOBAL AUTONOMOUS ENGINEER LEADERBOARD', '<div class="muted">Syncing live telemetry...</div>');
  try {
    const res = await fetch('/api/leaderboard');
    const data = await res.json();
    const rows = (data.entries || []).map((e, i) => `
      <tr class="${state.user && state.user.id === e.id ? 'me-row' : ''}">
        <td>#${i + 1}</td>
        <td><strong>${esc(e.name)}</strong> <small>@${esc(e.username)}</small></td>
        <td>${esc(e.cert)}</td>
        <td>${e.missions}/15</td>
        <td>${e.quizzes}/45</td>
        <td class="xp-col">${Number(e.score).toLocaleString()} XP</td>
      </tr>`).join('');
    const cta = !state.user
      ? `<div class="lb-cta">Playing as Guest — <button class="btn-sm btn-cyan" id="lb-join">Create Account / Sign In</button> to claim your rank on the live global leaderboard!</div>`
      : `<div class="lb-cta ok">Signed in as <strong>${esc(state.user.displayName)}</strong> (@${esc(state.user.username)}) — XP & progress auto-sync live!</div>`;
    openModal(`🏆 GLOBAL LEADERBOARD (${data.stats?.totalEngineers || 0} ENGINEERS)`, `${cta}<div class="lb-table-wrap"><table class="lb-table"><thead><tr><th>Rank</th><th>Engineer</th><th>Certification</th><th>Levels</th><th>Quiz</th><th>Score</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted">No engineers yet — sign up to claim #1!</td></tr>'}</tbody></table></div>`);
    const jb = document.getElementById('lb-join');
    if (jb) jb.onclick = () => openAuthModal('register');
  } catch {
    openModal('🏆 GLOBAL LEADERBOARD', '<div class="muted">Unable to reach leaderboard API right now.</div>');
  }
}

function openAuthModal(mode = 'login') {
  if (state.user) {
    openModal(
      'ENGINEER PROFILE',
      `<div class="auth-box"><div class="profile-card"><div class="pc-name">${esc(state.user.displayName)}</div><div class="pc-sub">@${esc(state.user.username)} · ${esc(state.user.cert)}</div><div class="pc-stats"><span>${state.save.score.toLocaleString()} XP</span><span>${state.save.done.length}/15 Levels</span></div></div><div class="modal-actions"><button class="btn-lg btn-cyan" id="auth-lb">LEADERBOARD</button><button class="btn-lg btn-ghost" id="auth-logout">SIGN OUT</button></div></div>`
    );
    document.getElementById('auth-lb').onclick = () => openLeaderboardModal();
    document.getElementById('auth-logout').onclick = async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      state.user = null;
      renderTopBar();
      closeModal();
      showToast('Signed out', 'cyan');
    };
    return;
  }
  const isReg = mode === 'register';
  openModal(
    isReg ? 'CREATE ENGINEER ACCOUNT' : 'ENGINEER SIGN IN',
    `<div class="auth-box">
      <div class="auth-tabs"><button class="atab ${!isReg ? 'active' : ''}" id="tab-login">Sign In</button><button class="atab ${isReg ? 'active' : ''}" id="tab-reg">Create Account</button></div>
      <form id="auth-form" class="auth-form">
        <label>Username<input id="a-user" required minlength="3" maxlength="24" placeholder="e.g. bgp_ace" /></label>
        ${isReg ? '<label>Callsign / Display Name<input id="a-name" maxlength="28" placeholder="e.g. Cmdr. ARIA" /></label>' : ''}
        <label>Password<input id="a-pass" type="password" required minlength="4" placeholder="••••••••" /></label>
        <div id="auth-err" class="auth-err"></div>
        <button type="submit" class="btn-lg btn-cyan">${isReg ? 'CREATE ACCOUNT & SYNC SCORE' : 'SIGN IN'}</button>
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
      if (!res.ok) { errEl.textContent = data.error || 'Authentication failed.'; sfx.error(); return; }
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
    } catch { errEl.textContent = 'Network error.'; }
  };
}

function openSettingsModal() {
  openModal(
    '⚙️ GRAPHICS, CAMERA & SYSTEM SETTINGS',
    `<div class="settings-box">
      <div class="set-row"><span>UnrealBloom Glow Intensity</span><input id="set-bloom" type="range" min="0" max="1.2" step="0.05" value="${world?.bloomStrength ?? 0.42}" /></div>
      <div class="set-row"><span>Camera Perspective</span><div class="seg-btns"><button class="btn-sm btn-ghost" data-cam="3rd">3rd Person</button><button class="btn-sm btn-ghost" data-cam="1st">1st Visor</button><button class="btn-sm btn-ghost" data-cam="orbital">Orbital</button></div></div>
      <div class="set-row"><span>Difficulty Mode</span><div class="seg-btns"><button class="btn-sm ${state.save.diff === 'beginner' ? 'btn-cyan' : 'btn-ghost'}" data-diff="beginner">Beginner</button><button class="btn-sm ${state.save.diff === 'professional' ? 'btn-cyan' : 'btn-ghost'}" data-diff="professional">Pro</button><button class="btn-sm ${state.save.diff === 'expert' ? 'btn-cyan' : 'btn-ghost'}" data-diff="expert">Expert</button></div></div>
      <div class="set-row"><span>Sci-Fi Audio Synthesizer</span><button class="btn-sm btn-cyan" id="set-audio">${sfx.enabled ? '🔊 ENABLED' : '🔇 MUTED'}</button></div>
      <div class="modal-actions"><button class="btn-lg btn-ghost" id="set-reset">RESET LEVEL</button><button class="btn-lg btn-cyan" id="set-menu">MAIN MENU</button></div>
    </div>`
  );
  document.getElementById('set-bloom').oninput = (e) => world?.setBloomStrength(Number(e.target.value));
  document.querySelectorAll('[data-cam]').forEach((b) => { b.onclick = () => world?.cycleCamera(b.dataset.cam); });
  document.querySelectorAll('[data-diff]').forEach((b) => {
    b.onclick = () => { state.save.diff = b.dataset.diff; scheduleCloudSync(); renderAll(); startMissionTimer(); openSettingsModal(); };
  });
  document.getElementById('set-audio').onclick = () => { sfx.enabled = !sfx.enabled; document.getElementById('btn-audio').textContent = sfx.enabled ? '🔊' : '🔇'; openSettingsModal(); };
  document.getElementById('set-reset').onclick = () => { closeModal(); if (state.mode === 'arcade') startArcadeWave(0); else loadMission(state.mission.num, false); };
  document.getElementById('set-menu').onclick = () => { closeModal(); document.getElementById('main-menu').classList.add('open'); };
}

// ============================================================================
// BOOTSTRAP
// ============================================================================

async function boot() {
  initWorld();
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
    showToast('🚀 ARIA-7 LIVE · [Q] Blast Drones · [F] Carry/Tether Fiber · [E] Tactical BGP Deck · Jump Pads Active!', 'cyan');
  };
  document.getElementById('menu-arcade').onclick = () => {
    sfx.purge();
    document.getElementById('main-menu').classList.remove('open');
    startArcadeWave(0);
  };
  document.getElementById('menu-missions').onclick = () => { sfx.click(); openMissionsModal(); };
  document.getElementById('menu-leaderboard').onclick = () => { sfx.click(); openLeaderboardModal(); };
  document.getElementById('menu-account').onclick = () => { sfx.click(); openAuthModal('login'); };

  document.getElementById('btn-cam').onclick = () => { sfx.click(); world?.cycleCamera(); };
  document.getElementById('btn-audio').onclick = (e) => { sfx.enabled = !sfx.enabled; e.currentTarget.textContent = sfx.enabled ? '🔊' : '🔇'; };
  document.getElementById('btn-account').onclick = () => { sfx.click(); openAuthModal('login'); };
  document.getElementById('btn-settings').onclick = () => { sfx.click(); openSettingsModal(); };

  document.getElementById('dock-pulse').onclick = () => world?.firePlasmaPulse();
  document.getElementById('dock-interact').onclick = () => {
    sfx.click();
    selectRouter(state.proxRouter?.id || state.selectedRid, true);
  };
  document.getElementById('dock-tether').onclick = () => world?.handleFiberActionKey();
  document.getElementById('dock-flowspec').onclick = () => { sfx.click(); setDrawerOpen(true, 'flowspec'); };
  document.getElementById('dock-arcade').onclick = () => { sfx.purge(); startArcadeWave(0); };
  document.getElementById('dock-missions').onclick = () => { sfx.click(); openMissionsModal(); };
  document.getElementById('dock-quiz').onclick = () => { sfx.click(); openQuizModal(); };
  document.getElementById('dock-lb').onclick = () => { sfx.click(); openLeaderboardModal(); };

  document.getElementById('drawer-close').onclick = () => { sfx.click(); setDrawerOpen(false); };
  document.getElementById('drawer-vendor').onchange = (e) => { state.vendor = e.target.value; sfx.click(); renderDrawer(); };
  document.querySelectorAll('.dtab').forEach((t) => {
    t.onclick = () => { sfx.click(); state.drawerTab = t.dataset.tab; renderDrawer(); };
  });

  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-backdrop').onclick = (e) => { if (e.target.id === 'modal-backdrop') closeModal(); };
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.getElementById('modal-backdrop').classList.contains('open')) closeModal();
      else if (state.drawerOpen) setDrawerOpen(false);
    }
  });
}

boot();
