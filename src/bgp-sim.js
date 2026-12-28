/**
 * BGP – The Autonomous Network: RFC-Accurate BGP-4 / IXP / RPKI / FlowSpec Engine
 * + 4-Vendor CLI (Cisco IOS/XE, Juniper Junos, Huawei VRP, MikroTik RouterOS)
 * + All 15 Campaign Missions & 45 Knowledge Assessments
 */

export const WK_COMM = {
  '65535:65281': 'NO_EXPORT', '65535:65282': 'NO_ADVERTISE', '65535:0': 'GRACEFUL_SHUTDOWN', '65535:666': 'BLACKHOLE',
  NO_EXPORT: 'NO_EXPORT', NO_ADVERTISE: 'NO_ADVERTISE', GRACEFUL_SHUTDOWN: 'GRACEFUL_SHUTDOWN', BLACKHOLE: 'BLACKHOLE',
};
const ORIG_RANK = { i: 0, IGP: 0, e: 1, EGP: 1, '?': 2, INCOMPLETE: 2 };

export function ipToInt(ip) {
  if (!ip) return 0;
  const p = String(ip).split('/')[0].trim().split('.').map(Number);
  if (p.length !== 4 || p.some((x) => Number.isNaN(x) || x < 0 || x > 255)) return 0;
  return (((p[0] << 24) >>> 0) + ((p[1] << 16) >>> 0) + ((p[2] << 8) >>> 0) + (p[3] >>> 0)) >>> 0;
}
export function parsePfx(cidr) {
  if (!cidr) return null;
  const [ip, lenS] = String(cidr).trim().split('/');
  const len = lenS === undefined ? 32 : Number(lenS);
  if (Number.isNaN(len) || len < 0 || len > 32) return null;
  const mask = len === 0 ? 0 : ((0xffffffff << (32 - len)) >>> 0);
  return { ip, len, mask, net: (ipToInt(ip) & mask) >>> 0 };
}
export function ipInPfx(ip, cidr) { const p = parsePfx(cidr); return p ? ((ipToInt(ip) & p.mask) >>> 0) === p.net : false; }
export function pfxCovers(parent, child) { const a = parsePfx(parent), b = parsePfx(child); return a && b && b.len >= a.len && ((b.net & a.mask) >>> 0) === a.net; }
export function asStr(p) { return Array.isArray(p) ? p.join(' ') : String(p || '').trim(); }
export function matchAsRegex(path, rx) {
  try { return { ok: true, hit: new RegExp(String(rx).trim().replace(/_/g, '(?:^|$|[ ,{}()])')).test(asStr(path)) }; }
  catch (e) { return { ok: false, hit: false, err: e.message }; }
}
function asLen(c) {
  let n = 0;
  for (const s of c.asPath || []) {
    const st = String(s);
    if (st.startsWith('{')) n += 1;
    else if (st.startsWith('(')) n += 0;
    else if (st !== '') n += 1;
  }
  return n;
}
function originAsOf(c, fb = 0) {
  for (let i = (c.asPath || []).length - 1; i >= 0; i--) if (/^\d+$/.test(String(c.asPath[i]))) return Number(c.asPath[i]);
  return fb;
}
function firstAsOf(c) {
  for (const t of c.asPath || []) if (/^\d+$/.test(String(t))) return Number(t);
  return 0;
}
function evalRpki(prefix, originAs, roas = []) {
  const p = parsePfx(prefix);
  if (!p) return 'not_found';
  const cov = roas.filter((r) => pfxCovers(r.prefix, prefix));
  if (!cov.length) return 'not_found';
  return cov.some((r) => Number(r.asn) === Number(originAs) && p.len <= Number(r.maxLength)) ? 'valid' : 'invalid';
}
function isBogon(prefix) {
  return ['0.0.0.0/8', '127.0.0.0/8', '169.254.0.0/16', '224.0.0.0/4', '240.0.0.0/4'].some((b) => pfxCovers(b, prefix));
}
function normPath(raw, idx = 0) {
  const orig = raw.origin ?? 'i';
  return {
    id: raw.id || `c-${idx}`, prefix: raw.prefix || '0.0.0.0/0', nextHop: raw.nextHop || '0.0.0.0',
    nextHopReachable: raw.nextHopReachable !== false, asPathLoop: Boolean(raw.asPathLoop),
    rpkiState: raw.rpkiState || 'not_found', weight: Number(raw.weight ?? (raw.originated ? 32768 : 0)),
    localPref: Number(raw.localPref ?? 100), originated: Boolean(raw.originated || raw.nextHop === '0.0.0.0'),
    asPath: Array.isArray(raw.asPath) ? [...raw.asPath] : [], origin: orig, originRank: ORIG_RANK[orig] ?? 2,
    med: Number(raw.med ?? 0), sessionType: raw.sessionType || (raw.originated ? 'local' : 'ebgp'),
    igpMetric: Number(raw.igpMetric ?? 10), age: Number(raw.age ?? 100),
    originatorId: raw.originatorId || null, routerId: raw.routerId || raw.neighborIp || '0.0.0.0',
    clusterList: Array.isArray(raw.clusterList) ? [...raw.clusterList] : [], neighborIp: raw.neighborIp || '0.0.0.0',
    communities: Array.isArray(raw.communities) ? [...raw.communities] : [],
    learnedFromRouterId: raw.learnedFromRouterId || null, learnedFromClient: Boolean(raw.learnedFromClient),
    otc: raw.otc || null, suppressed: Boolean(raw.suppressed),
  };
}
function sRank(t) { return t === 'local' ? 3 : t === 'ebgp' ? 2 : t === 'confed-ebgp' ? 1 : 0; }
function cmpPaths(a, b, opts = {}) {
  if (a.weight !== b.weight) return { w: a.weight > b.weight ? 'a' : 'b', step: 1, name: 'WEIGHT', why: `Weight ${Math.max(a.weight, b.weight)} > ${Math.min(a.weight, b.weight)}` };
  if (a.localPref !== b.localPref) return { w: a.localPref > b.localPref ? 'a' : 'b', step: 2, name: 'LOCAL_PREF', why: `LOCAL_PREF ${Math.max(a.localPref, b.localPref)} > ${Math.min(a.localPref, b.localPref)}` };
  if (a.originated !== b.originated) return { w: a.originated ? 'a' : 'b', step: 3, name: 'Local Origination', why: 'Self-originated path preferred' };
  const la = asLen(a), lb = asLen(b);
  if (la !== lb) return { w: la < lb ? 'a' : 'b', step: 4, name: 'AS_PATH Length', why: `Shorter AS_PATH (${Math.min(la, lb)} < ${Math.max(la, lb)})` };
  if (a.originRank !== b.originRank) return { w: a.originRank < b.originRank ? 'a' : 'b', step: 5, name: 'ORIGIN', why: `Origin ${a.originRank < b.originRank ? a.origin : b.origin} preferred` };
  if ((opts.alwaysCompareMed || firstAsOf(a) === firstAsOf(b)) && a.med !== b.med) return { w: a.med < b.med ? 'a' : 'b', step: 6, name: 'MED', why: `Lower MED (${Math.min(a.med, b.med)})` };
  if (sRank(a.sessionType) !== sRank(b.sessionType)) return { w: sRank(a.sessionType) > sRank(b.sessionType) ? 'a' : 'b', step: 7, name: 'eBGP > iBGP', why: 'External beats internal' };
  if (a.igpMetric !== b.igpMetric) return { w: a.igpMetric < b.igpMetric ? 'a' : 'b', step: 8, name: 'IGP Metric', why: `Hot-Potato lower IGP (${Math.min(a.igpMetric, b.igpMetric)})` };
  if (!opts.compareRouterId && a.sessionType === 'ebgp' && b.sessionType === 'ebgp' && a.age !== b.age) return { w: a.age > b.age ? 'a' : 'b', step: 10, name: 'Oldest eBGP', why: 'Older stable route preferred' };
  const ia = ipToInt(a.originatorId || a.routerId), ib = ipToInt(b.originatorId || b.routerId);
  if (ia !== ib) return { w: ia < ib ? 'a' : 'b', step: 11, name: 'Router-ID', why: 'Lower Router/Originator-ID' };
  if (a.clusterList.length !== b.clusterList.length) return { w: a.clusterList.length < b.clusterList.length ? 'a' : 'b', step: 12, name: 'Cluster-List', why: 'Shorter CLUSTER_LIST' };
  return { w: ipToInt(a.neighborIp) <= ipToInt(b.neighborIp) ? 'a' : 'b', step: 13, name: 'Neighbor IP', why: 'Lowest Neighbor IP' };
}
export function selectBest(list, opts = {}) {
  const cands = list.map((p, i) => normPath(p, i));
  const elig = cands.filter((p) => p.nextHopReachable && !p.asPathLoop && !(opts.rpkiDropInvalid && p.rpkiState === 'invalid') && !(opts.dropBogons && isBogon(p.prefix)));
  if (!elig.length) return { best: null, ecmp: [], step: 0, name: 'Filtered', why: 'No eligible path.' };
  if (elig.length === 1) return { best: elig[0], ecmp: [elig[0]], step: cands.length > 1 ? 0 : 1, name: cands.length > 1 ? 'Filtered' : 'Single', why: 'Only eligible path.' };
  let best = elig[0];
  for (let i = 1; i < elig.length; i++) if (cmpPaths(best, elig[i], opts).w === 'b') best = elig[i];
  let dec = { step: 1, name: 'Tie', why: '' };
  for (const o of elig) { if (o.id === best.id) continue; const r = cmpPaths(best, o, opts); if (r.step >= dec.step) dec = r; }
  const mp = Number(opts.maximumPaths || 1);
  let ecmp = [best];
  if (mp > 1) {
    ecmp = elig.filter((p) => p.id === best.id || (p.weight === best.weight && p.localPref === best.localPref && asLen(p) === asLen(best) && asStr(p.asPath) === asStr(best.asPath) && p.originRank === best.originRank && p.med === best.med && p.igpMetric === best.igpMetric && p.sessionType === best.sessionType)).slice(0, mp);
  }
  return { best, ecmp, step: ecmp.length > 1 ? 9 : dec.step, name: ecmp.length > 1 ? 'Multipath ECMP' : dec.name, why: ecmp.length > 1 ? `${ecmp.length} equal-cost paths installed` : dec.why };
}

function numMatch(val, expr) {
  if (!expr || expr === '*') return true;
  const n = Number(val);
  return String(expr).split(/[|,]/).some((cl) => cl.trim().split('&').every((t) => {
    const m = t.trim().match(/^(>=|<=|>|<|!=|=)?\s*(\d+)$/);
    if (!m) return false;
    const op = m[1] || '=', v = Number(m[2]);
    return op === '=' ? n === v : op === '!=' ? n !== v : op === '>=' ? n >= v : op === '<=' ? n <= v : op === '>' ? n > v : n < v;
  }));
}
export function simFlowSpec(rules, flows) {
  let tA = 0, bA = 0, tL = 0, okL = 0;
  const rows = flows.map((f) => {
    const hit = rules.find((r) => {
      const m = r.match || {};
      if (m.dstPrefix && !ipInPfx(f.dstIp, m.dstPrefix)) return false;
      if (m.ipProto && !numMatch(f.ipProto, m.ipProto)) return false;
      if (m.srcPort && !numMatch(f.srcPort, m.srcPort)) return false;
      if (m.dstPort && !numMatch(f.dstPort, m.dstPort)) return false;
      if (m.packetLength && !numMatch(f.packetLength, m.packetLength)) return false;
      return true;
    });
    let deliv = f.gbps, verdict = 'FORWARDED';
    if (hit) {
      const t = hit.action?.type || 'discard';
      if (t === 'discard') { deliv = 0; verdict = 'VAPORIZED (rate 0)'; }
      else if (t === 'redirect') { deliv = f.isAttack ? 0 : f.gbps; verdict = 'SCRUBBED (VRF)'; }
      else { deliv = Math.min(f.gbps, 0.1); verdict = 'POLICED'; }
    }
    if (f.isAttack) { tA += f.gbps; bA += (f.gbps - deliv); } else { tL += f.gbps; okL += deliv; }
    return { ...f, delivered: Number(deliv.toFixed(1)), verdict };
  });
  return { rows, atkPct: tA ? Math.round((bA / tA) * 100) : 100, legPct: tL ? Math.round((okL / tL) * 100) : 100 };
}

export class NetworkSim {
  constructor(def) {
    this.links = JSON.parse(JSON.stringify(def.links || []));
    this.roas = JSON.parse(JSON.stringify(def.roas || []));
    this.routers = {};
    for (const r of def.routers || []) {
      this.routers[r.id] = {
        id: r.id, name: r.name || r.id, asn: Number(r.asn), confedId: r.confedId ? Number(r.confedId) : null,
        routerId: r.routerId || '1.1.1.1', loopback: r.loopback || r.routerId || '1.1.1.1',
        vendor: r.vendor || 'cisco', x: r.x ?? 400, y: r.y ?? 210, role: r.role || 'edge',
        clusterId: r.clusterId || null,
        staticRoutes: JSON.parse(JSON.stringify(r.staticRoutes || [])),
        networks: JSON.parse(JSON.stringify(r.networks || [])),
        aggregates: JSON.parse(JSON.stringify(r.aggregates || [])),
        neighbors: JSON.parse(JSON.stringify(r.neighbors || [])),
        policies: JSON.parse(JSON.stringify(r.policies || { prefixLists: {}, asPathLists: {}, routeMaps: {} })),
        options: { alwaysCompareMed: false, compareRouterId: false, maximumPaths: 1, rpkiDropInvalid: false, dropBogons: false, gracefulRestart: false, bfd: false, ...(r.options || {}) },
        adjRibIn: [], locRib: {}, adjRibOut: {}, fib: [],
      };
    }
    this.converge();
  }
  getRouter(id) { return this.routers[id] || null; }
  getLink(a, b) { return this.links.find((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a)); }
  toggleCable(idx) {
    if (!this.links[idx]) return null;
    this.links[idx].plugged = this.links[idx].plugged === false ? true : false;
    this.converge();
    return this.links[idx];
  }
  evalFsm(r, n) {
    if (n.shutdown) return { state: 'Idle', reason: 'Admin shutdown (Cease)' };
    const peer = this.routers[n.peerRouterId];
    if (!peer) return { state: 'Active', reason: 'Peer IP unreachable' };
    const link = this.getLink(r.id, peer.id);
    if (link && link.plugged === false) return { state: 'Idle', reason: `Fiber ${link.label || ''} SEVERED / UNPLUGGED` };
    const rev = peer.neighbors.find((x) => x.peerRouterId === r.id);
    if (!rev || rev.shutdown) return { state: 'Active', reason: `Peer ${peer.name} not listening on TCP 179` };
    if (n.useLoopback && (!n.updateSource || !rev.updateSource)) return { state: 'Active', reason: 'Loopback peering requires update-source Loopback0' };
    const isEbgp = r.asn !== peer.asn;
    const hops = n.hops ?? (n.useLoopback && isEbgp ? 2 : 1);
    if (isEbgp && hops > 1 && Number(n.ebgpMultihop || 1) < hops) return { state: 'Idle', reason: `eBGP TTL=1: requires ebgp-multihop ${hops}` };
    if ((n.password || rev.password) && n.password !== rev.password) return { state: 'Active', reason: 'TCP MD5/AO auth mismatch' };
    const expAs = peer.confedId && peer.confedId !== r.confedId ? peer.confedId : peer.asn;
    const peerExp = r.confedId && r.confedId !== peer.confedId ? r.confedId : r.asn;
    if (Number(n.remoteAs) !== expAs || Number(rev.remoteAs) !== peerExp) return { state: 'OpenSent', reason: `NOTIFICATION 2/2 Bad Peer AS (expected ${n.remoteAs}, got ${expAs})` };
    if (r.routerId === peer.routerId) return { state: 'OpenConfirm', reason: `NOTIFICATION 2/3 Duplicate Router-ID ${r.routerId}` };
    return { state: 'Established', reason: `TCP 179 Established${n.bfd ? ' · BFD Up' : ''}${r.options.gracefulRestart ? ' · GR' : ''}` };
  }
  matchPfxList(r, name, prefix) {
    const list = r.policies?.prefixLists?.[name];
    if (!list?.length) return true;
    const p = parsePfx(prefix);
    for (const e of list) {
      const rp = parsePfx(e.prefix);
      if (!rp) continue;
      const ge = e.ge ?? rp.len, le = e.le ?? (e.ge !== undefined ? 32 : rp.len);
      if (pfxCovers(e.prefix, prefix) && p.len >= ge && p.len <= le) return e.action !== 'deny';
    }
    return false;
  }
  matchAsList(r, name, path) {
    const list = r.policies?.asPathLists?.[name];
    if (!list?.length) return true;
    for (const e of list) if (matchAsRegex(path, e.regex).hit) return e.action !== 'deny';
    return false;
  }
  applyMap(r, name, route) {
    const list = r.policies?.routeMaps?.[name];
    if (!list?.length) return { ok: true, route };
    for (const e of list) {
      if (e.matchPfx && !this.matchPfxList(r, e.matchPfx, route.prefix)) continue;
      if (e.action === 'deny') return { ok: false, route };
      const cl = JSON.parse(JSON.stringify(route));
      if (e.setLocalPref !== undefined) cl.localPref = Number(e.setLocalPref);
      if (e.setMed !== undefined) cl.med = Number(e.setMed);
      if (e.prependAs) cl.asPath = [...Array(Number(e.prependCount || 1)).fill(Number(e.prependAs)), ...(cl.asPath || [])];
      if (e.addCommunity) cl.communities = [...new Set([...(cl.communities || []), e.addCommunity])];
      return { ok: true, route: cl };
    }
    return { ok: false, route };
  }
  isNhUp(r, nh) {
    if (!nh || nh === '0.0.0.0' || nh === 'Null0') return true;
    if (r.neighbors.some((n) => n.ip === nh)) return true;
    if (r.neighbors.some((n) => this.routers[n.peerRouterId]?.role === 'rs' && ipInPfx(nh, n.ip.replace(/\.\d+$/, '.0/24')))) return true;
    const own = Object.values(this.routers).find((x) => x.loopback === nh || x.routerId === nh);
    return Boolean(own && own.asn === r.asn);
  }
  converge() {
    for (const r of Object.values(this.routers)) {
      for (const n of r.neighbors) { const f = this.evalFsm(r, n); n.fsmState = f.state; n.fsmReason = f.reason; }
      r.adjRibIn = []; r.locRib = {}; r.adjRibOut = {};
      for (const net of r.networks) {
        r.adjRibIn.push(normPath({
          id: `${r.id}-loc-${net.prefix}`, prefix: net.prefix, nextHop: '0.0.0.0', originated: true,
          localPref: net.localPref ?? 100, origin: net.origin || 'i', med: net.med ?? 0,
          asPath: net.asPath ? [...net.asPath] : [], routerId: r.routerId, communities: net.communities || [],
          rpkiState: evalRpki(net.prefix, r.asn, this.roas), learnedFromRouterId: r.id,
        }));
      }
    }
    for (let it = 0; it < 10; it++) {
      let chg = false;
      for (const r of Object.values(this.routers)) {
        const byP = {};
        for (const c of r.adjRibIn) (byP[c.prefix] ||= []).push(c);
        for (const agg of r.aggregates) {
          const ms = Object.keys(byP).filter((p) => p !== agg.prefix && pfxCovers(agg.prefix, p));
          if (ms.length) {
            const asns = new Set();
            ms.forEach((p) => { const b = selectBest(byP[p], r.options).best; if (b) b.asPath.forEach((a) => typeof a === 'number' && asns.add(a)); });
            (byP[agg.prefix] ||= []).push(normPath({
              id: `${r.id}-agg-${agg.prefix}`, prefix: agg.prefix, nextHop: '0.0.0.0', originated: true,
              asPath: agg.asSet && asns.size ? [`{${[...asns].join(',')}}`] : [], routerId: r.routerId, learnedFromRouterId: r.id,
            }));
            if (agg.summaryOnly) ms.forEach((p) => byP[p].forEach((c) => { c.suppressed = true; }));
          }
        }
        r.locRib = {};
        for (const [pfx, list] of Object.entries(byP)) r.locRib[pfx] = { ...selectBest(list, r.options), candidates: list };
      }
      for (const s of Object.values(this.routers)) {
        for (const n of s.neighbors) {
          if (n.fsmState !== 'Established') continue;
          const rec = this.routers[n.peerRouterId], rev = rec?.neighbors.find((x) => x.peerRouterId === s.id);
          if (!rec || !rev) continue;
          const isIbgp = s.asn === rec.asn;
          const isConfed = !isIbgp && s.confedId && s.confedId === rec.confedId;
          const isExt = !isIbgp && !isConfed;
          s.adjRibOut[n.ip] = [];
          let sentCount = 0;
          for (const [pfx, ent] of Object.entries(s.locRib)) {
            const b = ent.best;
            if (!b || b.suppressed || b.learnedFromRouterId === rec.id) continue;
            const comms = (b.communities || []).map((c) => WK_COMM[c] || c);
            if (comms.includes('NO_ADVERTISE')) continue;
            if (isExt && comms.includes('NO_EXPORT')) continue;
            if (isIbgp && b.sessionType === 'ibgp') {
              const isRR = s.role === 'rr' || s.neighbors.some((x) => x.routeReflectorClient);
              if (!isRR || (!b.learnedFromClient && !n.routeReflectorClient)) continue;
            }
            if (isExt && b.otc && (n.bgpRole === 'provider' || n.bgpRole === 'peer')) continue;
            let adv = JSON.parse(JSON.stringify(b));
            adv.id = `${s.id}->${rec.id}:${pfx}`; adv.weight = Number(rev.weight ?? 0); adv.originated = false;
            adv.learnedFromRouterId = s.id; adv.learnedFromClient = Boolean(rev.routeReflectorClient);
            adv.neighborIp = rev.ip; adv.routerId = s.routerId; adv.age = (b.age || 100) - 1;
            if (isIbgp) {
              adv.sessionType = 'ibgp';
              if (n.nextHopSelf || b.nextHop === '0.0.0.0') adv.nextHop = s.loopback;
              if (b.sessionType === 'ibgp') { adv.originatorId = b.originatorId || b.routerId; adv.clusterList = [s.clusterId || s.routerId, ...(b.clusterList || [])]; }
            } else if (isConfed) {
              adv.sessionType = 'confed-ebgp'; adv.asPath = [`(${s.asn})`, ...(b.asPath || [])];
              if (n.nextHopSelf || b.nextHop === '0.0.0.0') adv.nextHop = rev.ip;
            } else {
              adv.sessionType = 'ebgp';
              const extAs = s.confedId || s.asn;
              const stripped = (b.asPath || []).filter((t) => !(typeof t === 'string' && t.startsWith('(')));
              adv.asPath = s.role === 'rs' ? stripped : [extAs, ...stripped];
              adv.nextHop = s.role === 'rs' && b.nextHop !== '0.0.0.0' ? b.nextHop : rev.ip;
              adv.localPref = 100; adv.originatorId = null; adv.clusterList = [];
              if (!n.sendCommunity) adv.communities = [];
              if ((n.bgpRole === 'customer' || n.bgpRole === 'peer') && !adv.otc) adv.otc = extAs;
            }
            if (n.gracefulShutdown || rev.gracefulShutdown) adv.communities = [...new Set([...(adv.communities || []), '65535:0'])];
            if (n.prefixListOut && !this.matchPfxList(s, n.prefixListOut, pfx)) continue;
            if (n.asPathListOut && !this.matchAsList(s, n.asPathListOut, b.asPath)) continue;
            if (n.routeMapOut) { const o = this.applyMap(s, n.routeMapOut, adv); if (!o.ok) continue; adv = o.route; }
            s.adjRibOut[n.ip].push(adv);

            if (isIbgp && (adv.originatorId === rec.routerId || adv.clusterList.includes(rec.clusterId || rec.routerId))) continue;
            const myAs = rec.confedId || rec.asn;
            if (isExt && adv.asPath.filter((x) => Number(x) === myAs).length > 0) adv.asPathLoop = true;
            if (isExt && rev.bgpRole === 'customer' && adv.otc) continue;
            if (rev.prefixListIn && !this.matchPfxList(rec, rev.prefixListIn, pfx)) continue;
            if (rev.asPathListIn && !this.matchAsList(rec, rev.asPathListIn, adv.asPath)) continue;
            if (rev.routeMapIn) { const i = this.applyMap(rec, rev.routeMapIn, adv); if (!i.ok) continue; adv = i.route; }
            sentCount++;
            if (rev.maxPrefix && sentCount > rev.maxPrefix) continue;
            const inC = (adv.communities || []).map((c) => WK_COMM[c] || c);
            if (inC.includes('GRACEFUL_SHUTDOWN')) adv.localPref = 0;
            if (inC.includes('BLACKHOLE')) adv.nextHop = 'Null0';
            adv.nextHopReachable = this.isNhUp(rec, adv.nextHop);
            adv.rpkiState = evalRpki(adv.prefix, originAsOf(adv, s.asn), this.roas);

            const idx = rec.adjRibIn.findIndex((x) => x.id === adv.id);
            const ser = JSON.stringify(adv);
            if (idx === -1) { rec.adjRibIn.push(adv); chg = true; }
            else if (JSON.stringify(rec.adjRibIn[idx]) !== ser) { rec.adjRibIn[idx] = adv; chg = true; }
          }
        }
      }
      if (!chg) break;
    }
    for (const r of Object.values(this.routers)) {
      const fib = [];
      for (const st of r.staticRoutes || []) {
        const linkPeer = r.neighbors.find((n) => n.ip === st.nextHop)?.peerRouterId || st.nextRouterId;
        const l = linkPeer ? this.getLink(r.id, linkPeer) : null;
        if (l && l.plugged === false) continue;
        fib.push({ proto: 'S', prefix: st.prefix, len: parsePfx(st.prefix)?.len || 0, nextHop: st.nextHop, nextRouterId: linkPeer, ad: 1 });
      }
      for (const [pfx, e] of Object.entries(r.locRib)) {
        if (!e.best) continue;
        const b = e.best;
        const rsMember = Object.values(this.routers).find((x) => x.role === 'rs')?.neighbors.find((n) => n.ip === b.nextHop)?.peerRouterId;
        const nrid = b.nextHop === '0.0.0.0' ? r.id : b.nextHop === 'Null0' ? 'Null0' : (r.neighbors.find((n) => n.ip === b.nextHop)?.peerRouterId || rsMember || Object.values(this.routers).find((x) => x.loopback === b.nextHop)?.id || b.learnedFromRouterId);
        fib.push({ proto: 'B', prefix: pfx, len: parsePfx(pfx)?.len || 0, nextHop: b.nextHop, nextRouterId: nrid, ad: b.sessionType === 'ebgp' ? 20 : 200, best: b, ecmp: e.ecmp.length });
      }
      fib.sort((a, b) => (b.len - a.len) || (a.ad - b.ad));
      r.fib = fib;
    }
  }
  trace(srcId, dstIp) {
    const hops = [], seen = new Set();
    let cur = srcId;
    for (let i = 0; i < 12; i++) {
      const r = this.routers[cur];
      if (!r) return { reached: false, status: 'UNKNOWN', hops };
      const f = r.fib.find((x) => ipInPfx(dstIp, x.prefix));
      if (!f) { hops.push({ routerId: cur, name: r.name, asn: r.asn, action: 'DROP (No Route)' }); return { reached: false, status: 'BLACKHOLE', hops }; }
      if (f.nextHop === 'Null0') { hops.push({ routerId: cur, name: r.name, asn: r.asn, prefix: f.prefix, action: 'NULL0 DISCARD' }); return { reached: false, status: 'NULL0', hops }; }
      if (f.nextHop === '0.0.0.0') { hops.push({ routerId: cur, name: r.name, asn: r.asn, prefix: f.prefix, action: 'DELIVERED' }); return { reached: true, status: 'DELIVERED', destinationRouterId: cur, hops }; }
      if (seen.has(cur)) return { reached: false, status: 'ROUTING_LOOP', hops };
      seen.add(cur);
      const nxt = f.nextRouterId;
      const link = this.getLink(cur, nxt);
      if (link && link.plugged === false) { hops.push({ routerId: cur, name: r.name, asn: r.asn, action: 'FIBER SEVERED' }); return { reached: false, status: 'LINK_DOWN', hops }; }
      hops.push({ routerId: cur, name: r.name, asn: r.asn, prefix: f.prefix, action: `-> ${this.routers[nxt]?.name || f.nextHop}` });
      cur = nxt;
    }
    return { reached: false, status: 'TTL', hops };
  }
}

export function genPlatformConfig(r, vendor) {
  if (vendor === 'junos') {
    const o = [`set routing-options router-id ${r.routerId}`, `set routing-options autonomous-system ${r.asn}`];
    r.staticRoutes.forEach((s) => o.push(`set routing-options static route ${s.prefix} next-hop ${s.nextHop}`));
    r.neighbors.forEach((n) => {
      const g = n.remoteAs === r.asn ? 'IBGP' : `EBGP_AS${n.remoteAs}`;
      o.push(`set protocols bgp group ${g} type ${n.remoteAs === r.asn ? 'internal' : 'external'}`);
      o.push(`set protocols bgp group ${g} neighbor ${n.ip} peer-as ${n.remoteAs}`);
      if (n.nextHopSelf) o.push(`set protocols bgp group ${g} export NEXT_HOP_SELF`);
      if (n.routeReflectorClient) o.push(`set protocols bgp group ${g} cluster ${r.clusterId || r.routerId}`);
    });
    return o.join('\n');
  }
  if (vendor === 'huawei') {
    const o = [`bgp ${r.asn}`, ` router-id ${r.routerId}`];
    r.staticRoutes.forEach((s) => o.push(`ip route-static ${s.prefix} ${s.nextHop}`));
    r.networks.forEach((n) => o.push(` network ${n.prefix}`));
    r.neighbors.forEach((n) => {
      o.push(` peer ${n.ip} as-number ${n.remoteAs}`);
      if (n.nextHopSelf) o.push(` peer ${n.ip} next-hop-local`);
      if (n.routeReflectorClient) o.push(` peer ${n.ip} reflect-client`);
    });
    return o.join('\n');
  }
  if (vendor === 'mikrotik') {
    const o = [`/routing/bgp/template set default as=${r.asn} router-id=${r.routerId}`];
    r.staticRoutes.forEach((s) => o.push(`/ip/route/add dst-address=${s.prefix} gateway=${s.nextHop}`));
    r.neighbors.forEach((n) => o.push(`/routing/bgp/connection/add name=peer-${n.peerRouterId} remote.address=${n.ip} remote.as=${n.remoteAs}${n.nextHopSelf ? ' nexthop-choice=force-self' : ''}`));
    return o.join('\n');
  }
  const o = [`router bgp ${r.asn}`, ` bgp router-id ${r.routerId}`];
  if (r.confedId) o.push(` bgp confederation identifier ${r.confedId}`);
  if (r.clusterId) o.push(` bgp cluster-id ${r.clusterId}`);
  if (r.options.rpkiDropInvalid) o.push(' bgp bestpath prefix-validate disallow-invalid');
  if (r.options.dropBogons) o.push(' bgp filter-bogons enabled');
  if (r.options.gracefulRestart) o.push(' bgp graceful-restart');
  if (r.options.maximumPaths > 1) o.push(` maximum-paths ${r.options.maximumPaths}`);
  r.staticRoutes.forEach((s) => o.push(`ip route ${s.prefix} ${s.nextHop}`));
  r.networks.forEach((n) => o.push(` network ${n.prefix}`));
  r.aggregates.forEach((a) => o.push(` aggregate-address ${a.prefix}${a.summaryOnly ? ' summary-only' : ''}${a.asSet ? ' as-set' : ''}`));
  r.neighbors.forEach((n) => {
    o.push(` neighbor ${n.ip} remote-as ${n.remoteAs}`);
    if (n.updateSource) o.push(` neighbor ${n.ip} update-source ${n.updateSource}`);
    if (n.ebgpMultihop > 1) o.push(` neighbor ${n.ip} ebgp-multihop ${n.ebgpMultihop}`);
    if (n.nextHopSelf) o.push(` neighbor ${n.ip} next-hop-self`);
    if (n.routeReflectorClient) o.push(` neighbor ${n.ip} route-reflector-client`);
    if (n.sendCommunity) o.push(` neighbor ${n.ip} send-community both`);
    if (n.bfd) o.push(` neighbor ${n.ip} fall-over bfd`);
    if (n.bgpRole) o.push(` neighbor ${n.ip} role ${n.bgpRole}`);
    if (n.maxPrefix) o.push(` neighbor ${n.ip} maximum-prefix ${n.maxPrefix}`);
    if (n.gracefulShutdown) o.push(` neighbor ${n.ip} graceful-shutdown`);
    if (n.routeMapIn) o.push(` neighbor ${n.ip} route-map ${n.routeMapIn} in`);
    if (n.routeMapOut) o.push(` neighbor ${n.ip} route-map ${n.routeMapOut} out`);
    if (n.prefixListIn) o.push(` neighbor ${n.ip} prefix-list ${n.prefixListIn} in`);
    if (n.asPathListOut) o.push(` neighbor ${n.ip} filter-list ${n.asPathListOut} out`);
  });
  return o.join('\n');
}

export function execRouterCli(net, rid, rawCmd, vendor = 'cisco') {
  const r = net.getRouter(rid);
  const cmd = String(rawCmd || '').trim();
  const lo = cmd.toLowerCase();
  if (!cmd) return { ok: true, out: '' };

  if (lo === 'help' || lo === '?') {
    return {
      ok: true,
      out: [
        `[${vendor.toUpperCase()} + Cross-Platform CLI]`,
        '  show bgp summary | display bgp peer | /routing/bgp/session/print',
        '  show bgp ipv4 unicast | display bgp routing-table | show ip route',
        '  show route advertising-protocol bgp <ip> | show route receive-protocol bgp <ip>',
        '  show configuration protocols bgp | ping <ip> | traceroute <ip>',
        '  ip route <pfx/len> <nh> | network <pfx/len>',
        '  neighbor <ip> remote-as <asn> | next-hop-self | route-reflector-client',
        '  neighbor <ip> update-source lo0 | ebgp-multihop <n> | local-pref <val> | prepend <as> <n>',
        '  neighbor <ip> community NO_EXPORT | role customer | maximum-prefix <n> | fall-over bfd',
        '  neighbor <ip> no shutdown | no prefix-list in | filter-list <acl> out',
        '  ip as-path access-list <acl> permit <regex> | aggregate-address <pfx> summary-only as-set',
        '  maximum-paths <n> | bgp rpki drop-invalid | bgp filter-bogons | bgp graceful-restart',
      ].join('\n'),
    };
  }
  if (/^(show\s+(ip\s+)?bgp\s+summary|display\s+bgp\s+peer|\/routing\/bgp\/session\/print)$/i.test(cmd)) {
    return { ok: true, out: `Router ${r.name} (AS ${r.asn}, RID ${r.routerId}, ${vendor.toUpperCase()})\nNeighbor         AS       State         Diagnostics\n` + r.neighbors.map((n) => `${n.ip.padEnd(16)} ${String(n.remoteAs).padEnd(8)} ${n.fsmState.padEnd(13)} ${n.fsmReason}`).join('\n') };
  }
  if (/^(show\s+(ip\s+)?bgp(\s+ipv4\s+unicast)?|display\s+bgp\s+routing-table)$/i.test(cmd)) {
    const lines = [`BGP Table on ${r.name} (* valid, > best, m ECMP, V RPKI-Valid, I RPKI-Invalid)`];
    for (const [pfx, e] of Object.entries(r.locRib)) {
      for (const c of e.candidates) {
        const st = `${c.nextHopReachable && !c.asPathLoop ? '*' : ' '}${e.best?.id === c.id ? '>' : e.ecmp.some((x) => x.id === c.id) ? 'm' : ' '}${c.rpkiState === 'valid' ? 'V' : c.rpkiState === 'invalid' ? 'I' : ' '}`;
        lines.push(`${st} ${pfx.padEnd(17)} NH:${c.nextHop.padEnd(13)} LP:${String(c.localPref).padEnd(4)} MED:${String(c.med).padEnd(4)} PATH:${asStr(c.asPath) || '(local)'} ${c.origin}`);
      }
    }
    return { ok: true, out: lines.join('\n') };
  }
  if (/^(show\s+(ip\s+)?route|display\s+ip\s+routing-table|\/ip\/route\/print)$/i.test(cmd)) {
    return { ok: true, out: `FIB on ${r.name}:\n` + (r.fib.map((f) => `[${f.proto} AD:${f.ad}] ${f.prefix.padEnd(18)} via ${f.nextHop} (${net.getRouter(f.nextRouterId)?.name || f.nextHop})`).join('\n') || '(empty)') };
  }
  let m;
  if ((m = cmd.match(/^show\s+route\s+advertising-protocol\s+bgp\s+(\S+)$/i))) {
    const sent = r.adjRibOut[m[1]] || [];
    return { ok: true, out: `Adj-RIB-Out to ${m[1]}:\n` + (sent.map((x) => `  ${x.prefix.padEnd(18)} NH:${x.nextHop} PATH:[${asStr(x.asPath)}]`).join('\n') || '  (none)') };
  }
  if ((m = cmd.match(/^show\s+route\s+receive-protocol\s+bgp\s+(\S+)$/i))) {
    const rcv = r.adjRibIn.filter((x) => x.neighborIp === m[1]);
    return { ok: true, out: `Adj-RIB-In from ${m[1]}:\n` + (rcv.map((x) => `  ${x.prefix.padEnd(18)} NH:${x.nextHop} LP:${x.localPref} PATH:[${asStr(x.asPath)}] RPKI:${x.rpkiState}`).join('\n') || '  (none)') };
  }
  if (/^(show\s+configuration\s+protocols\s+bgp|show\s+running-config|show\s+run|display\s+current-configuration|\/routing\/bgp\/connection\/print)$/i.test(cmd)) {
    return { ok: true, out: genPlatformConfig(r, vendor) };
  }
  if (/^(ping|traceroute)\s+(\S+)$/i.test(cmd)) {
    const ip = cmd.split(/\s+/)[1];
    const tr = net.trace(rid, ip);
    return { ok: true, out: `${cmd.split(/\s+/)[0].toUpperCase()} ${ip}:\n` + tr.hops.map((h, i) => `  ${i + 1}. ${h.name} (AS${h.asn}) ${h.prefix || ''} ${h.action}`).join('\n') + `\n=> ${tr.reached ? 'REACHABLE (1.2ms)' : tr.status}` };
  }

  const findN = (tok) => r.neighbors.find((n) => n.ip === tok || n.peerRouterId.toLowerCase() === tok.toLowerCase());
  if ((m = cmd.match(/^(?:ip\s+route|ip\s+route-static)\s+(\d+\.\d+\.\d+\.\d+\/\d+)\s+(\d+\.\d+\.\d+\.\d+)$/i))) {
    r.staticRoutes = r.staticRoutes.filter((s) => s.prefix !== m[1]); r.staticRoutes.push({ prefix: m[1], nextHop: m[2] });
    net.converge(); return { ok: true, mutated: true, out: `Installed static route ${m[1]} via ${m[2]}.` };
  }
  if ((m = cmd.match(/^(?:neighbor|peer)\s+(\S+)\s+(?:remote-as|as-number)\s+(\d+)$/i)) || (m = cmd.match(/^set\s+protocols\s+bgp\s+group\s+\S+\s+neighbor\s+(\S+)\s+peer-as\s+(\d+)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: `% Neighbor ${m[1]} not found.` };
    n.remoteAs = Number(m[2]); net.converge(); return { ok: true, mutated: true, out: `Set remote-as ${n.remoteAs} -> FSM: ${n.fsmState}.` };
  }
  if ((m = cmd.match(/^(?:neighbor|peer)\s+(\S+)\s+(?:next-hop-self|next-hop-local)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.nextHopSelf = true; net.converge(); return { ok: true, mutated: true, out: `Enabled next-hop-self toward ${n.ip}.` };
  }
  if ((m = cmd.match(/^(?:neighbor|peer)\s+(\S+)\s+(?:route-reflector-client|reflect-client)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.routeReflectorClient = true; r.role = 'rr'; r.clusterId ||= r.routerId; net.converge(); return { ok: true, mutated: true, out: `Added RR client ${n.ip}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+update-source\s+(\S+)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.updateSource = m[2]; net.converge(); return { ok: true, mutated: true, out: `Set update-source ${m[2]} -> ${n.fsmState}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+ebgp-multihop(?:\s+(\d+))?$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.ebgpMultihop = Number(m[2] || 255); net.converge(); return { ok: true, mutated: true, out: `Set ebgp-multihop ${n.ebgpMultihop} -> ${n.fsmState}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+local-pref\s+(\d+)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    const k = `LP_${n.ip}`; r.policies.routeMaps[k] = [{ action: 'permit', setLocalPref: Number(m[2]) }]; n.routeMapIn = k; net.converge();
    return { ok: true, mutated: true, out: `Applied inbound LOCAL_PREF ${m[2]} on ${n.ip}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+med\s+(\d+)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    const k = `MED_${n.ip}`; r.policies.routeMaps[k] = [{ action: 'permit', setMed: Number(m[2]) }]; n.routeMapOut = k; net.converge();
    return { ok: true, mutated: true, out: `Applied outbound MED ${m[2]} toward ${n.ip}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+prepend\s+(\d+)(?:\s+(\d+))?$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    const k = `PR_${n.ip}`; r.policies.routeMaps[k] = [{ action: 'permit', prependAs: Number(m[2]), prependCount: Number(m[3] || 2) }]; n.routeMapOut = k; net.converge();
    return { ok: true, mutated: true, out: `Prepended AS ${m[2]} x${m[3] || 2} outbound to ${n.ip}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+community\s+(\S+)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    const k = `CM_${n.ip}`; r.policies.routeMaps[k] = [{ action: 'permit', addCommunity: m[2].toUpperCase() }]; n.routeMapOut = k; n.sendCommunity = true; net.converge();
    return { ok: true, mutated: true, out: `Tagged outbound community ${m[2].toUpperCase()}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+send-community/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.sendCommunity = true; net.converge(); return { ok: true, mutated: true, out: 'Enabled send-community.' };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+role\s+(customer|provider|peer)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.bgpRole = m[2].toLowerCase(); net.converge(); return { ok: true, mutated: true, out: `Configured RFC 9234 role '${n.bgpRole}'.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+maximum-prefix\s+(\d+)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.maxPrefix = Number(m[2]); net.converge(); return { ok: true, mutated: true, out: `Set maximum-prefix ${n.maxPrefix}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+fall-over\s+bfd$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.bfd = true; net.converge(); return { ok: true, mutated: true, out: 'Enabled sub-second BFD.' };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+graceful-shutdown$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    n.gracefulShutdown = true; n.sendCommunity = true; net.converge(); return { ok: true, mutated: true, out: 'Enabled Graceful Shutdown (65535:0).' };
  }
  if ((m = cmd.match(/^(?:no\s+neighbor\s+(\S+)\s+shutdown|neighbor\s+(\S+)\s+no\s+shutdown)$/i))) {
    const n = findN(m[1] || m[2]); if (!n) return { ok: false, out: '% Not found.' };
    n.shutdown = false; net.converge(); return { ok: true, mutated: true, out: `Neighbor ${n.ip} UP -> ${n.fsmState}.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+no\s+prefix-list\s+(in|out)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    if (m[2].toLowerCase() === 'in') delete n.prefixListIn; else delete n.prefixListOut;
    net.converge(); return { ok: true, mutated: true, out: `Removed ${m[2]} prefix-list.` };
  }
  if ((m = cmd.match(/^neighbor\s+(\S+)\s+filter-list\s+(\S+)\s+(in|out)$/i))) {
    const n = findN(m[1]); if (!n) return { ok: false, out: '% Not found.' };
    if (m[3].toLowerCase() === 'in') n.asPathListIn = m[2]; else n.asPathListOut = m[2];
    net.converge(); return { ok: true, mutated: true, out: `Applied filter-list ${m[2]} ${m[3]}.` };
  }
  if ((m = cmd.match(/^ip\s+as-path\s+access-list\s+(\S+)\s+(permit|deny)\s+(.+)$/i))) {
    (r.policies.asPathLists[m[1]] ||= []).push({ action: m[2].toLowerCase(), regex: m[3].trim() });
    net.converge(); return { ok: true, mutated: true, out: `Added AS-path ACL ${m[1]} ${m[2]} ${m[3].trim()}.` };
  }
  if ((m = cmd.match(/^network\s+(\d+\.\d+\.\d+\.\d+\/\d+)$/i))) {
    if (!r.networks.some((x) => x.prefix === m[1])) r.networks.push({ prefix: m[1], origin: 'i' });
    net.converge(); return { ok: true, mutated: true, out: `Advertised network ${m[1]}.` };
  }
  if ((m = cmd.match(/^aggregate-address\s+(\d+\.\d+\.\d+\.\d+\/\d+)(.*)$/i))) {
    const rest = (m[2] || '').toLowerCase();
    r.aggregates.push({ prefix: m[1], summaryOnly: rest.includes('summary-only'), asSet: rest.includes('as-set') });
    net.converge(); return { ok: true, mutated: true, out: `Configured aggregate-address ${m[1]}${rest}.` };
  }
  if ((m = cmd.match(/^maximum-paths\s+(\d+)$/i))) { r.options.maximumPaths = Number(m[1]); net.converge(); return { ok: true, mutated: true, out: `Enabled maximum-paths ${m[1]}.` }; }
  if (/^(?:bgp\s+)?rpki\s+drop-invalid$/i.test(cmd)) { r.options.rpkiDropInvalid = true; net.converge(); return { ok: true, mutated: true, out: 'Enabled RPKI ROV drop-invalid!' }; }
  if (/^bgp\s+filter-bogons$/i.test(cmd)) { r.options.dropBogons = true; net.converge(); return { ok: true, mutated: true, out: 'Enabled Bogon prefix filter!' }; }
  if (/^bgp\s+graceful-restart$/i.test(cmd)) { r.options.gracefulRestart = true; net.converge(); return { ok: true, mutated: true, out: 'Enabled Graceful Restart!' }; }
  return { ok: false, out: `% Unrecognized command '${cmd}'. Type 'help'.` };
}

export const MISSIONS = [
  {
    num: 1, title: 'Networking Foundations', env: 'Orbital Sector-01 NOC', xp: 300, timeLimit: 240, defaultRouter: 'R1', trace: { from: 'R1', ip: '198.51.100.10' },
    story: 'Welcome aboard Orbital NOC Sector-01! The primary optical tether between R1-Cisco and R2-Junos is severed and sparking. Repair the physical fiber bridge ([F]) and install a static route to 198.51.100.0/24!',
    scenario: 'Walk ARIA-7 to the sparking relay or press [F] to fire the Cyan Energy Tether linking R1 ↔ R2, then open R1\'s Holo-Terminal ([E]) and run `ip route 198.51.100.0/24 10.0.12.2`.',
    rfc: ['CIDR `/24` provides 254 usable host IPs; routers always forward via **Longest Prefix Match**.', 'An **Autonomous System (AS)** is a network under one administrative policy interconnected globally via BGP.'],
    vendorCheat: 'Cisco: ip route 198.51.100.0/24 10.0.12.2\nHuawei: ip route-static 198.51.100.0/24 10.0.12.2',
    explain: 'Restoring the optical tether brings Layer-1 carrier detect online, and adding the static route (AD 1) populates R1\'s FIB so packets reach 198.51.100.10.',
    unlock: 'Optical Tether Gauntlet & Catalyst Core Monolith',
    guided: [{ label: '1. Fire Cyan Tether: Link Fiber R1 ↔ R2 [F]', cableIdx: 0 }, { label: '2. Install Static Route 198.51.100.0/24 on R1', rid: 'R1', cmd: 'ip route 198.51.100.0/24 10.0.12.2' }],
    hints: ['Press [F] to tether the sparking fiber link, then press [E] on R1 and run `ip route 198.51.100.0/24 10.0.12.2`.'],
    topo: { routers: [{ id: 'R1', name: 'R1-Cisco', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 240, y: 210, role: 'customer', networks: [], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'R2', remoteAs: 65002, shutdown: true }] }, { id: 'R2', name: 'R2-Junos', asn: 65002, vendor: 'junos', routerId: '2.2.2.2', x: 560, y: 210, role: 'provider', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'R1', remoteAs: 65001, shutdown: true }] }], links: [{ from: 'R1', to: 'R2', label: 'OPTICAL-10G', plugged: false }] },
    objs: [{ t: 'Tether physical fiber bridge R1 ↔ R2 [F]', fn: (n) => n.links[0].plugged !== false }, { t: 'Configure static route so 198.51.100.10 is reachable', fn: (n) => n.trace('R1', '198.51.100.10').reached }],
    quiz: [
      { q: 'Usable host addresses in a `/24` IPv4 subnet?', opts: ['126', '254', '510', '65534'], ans: 1, exp: '256 total addresses minus network & broadcast = 254 usable hosts.' },
      { q: 'What defines an Autonomous System (AS)?', opts: ['One Ethernet switch', 'IP prefixes under a single administrative routing policy', 'A VLAN', 'A DNS zone'], ans: 1, exp: 'Each AS operates under one administrative policy.' },
      { q: 'Which route wins in the FIB: `/22` or `/24`?', opts: ['/22', '/24 (Longest Prefix Match)', 'Lowest ASN', 'Random'], ans: 1, exp: 'Longest Prefix Match always wins in IP forwarding.' },
    ],
  },
  {
    num: 2, title: 'Introduction to BGP', env: 'Orbital Core Deck', xp: 350, timeLimit: 240, defaultRouter: 'R1', trace: { from: 'ISP1', ip: '198.51.100.5' },
    story: 'Time to ignite Border Gateway Protocol (BGP-4, RFC 4271)! Bring R1\'s TCP-179 peering with Carrier AS 64500 online and broadcast your autonomous prefix `198.51.100.0/24` across the orbital relay.',
    scenario: 'Enable R1\'s neighbor `10.0.12.2` (`no neighbor 10.0.12.2 shutdown`) and originate `198.51.100.0/24` (`network 198.51.100.0/24`).',
    rfc: ['**BGP-4 (RFC 4271)** is a Path-Vector protocol over **TCP port 179**.', 'Private ASNs: 16-bit `64512–65534`, 32-bit `4200000000–4294967294`.'],
    vendorCheat: 'no neighbor 10.0.12.2 shutdown\nnetwork 198.51.100.0/24',
    explain: 'Removing shutdown establishes TCP 179 and `network` advertises 198.51.100.0/24 with ORIGIN=IGP (`i`) and AS_PATH `[65001]`.',
    unlock: 'Juniper MX-Quantum Core Monolith',
    guided: [{ label: '1. Activate TCP 179 peer on R1', rid: 'R1', cmd: 'no neighbor 10.0.12.2 shutdown' }, { label: '2. Advertise 198.51.100.0/24 on R1', rid: 'R1', cmd: 'network 198.51.100.0/24' }],
    hints: ['Run `no neighbor 10.0.12.2 shutdown` and `network 198.51.100.0/24` on R1.'],
    topo: { routers: [{ id: 'R1', name: 'R1-HQ', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 240, y: 210, role: 'customer', networks: [], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'ISP1', remoteAs: 64500, shutdown: true }] }, { id: 'ISP1', name: 'ISP1-Carrier', asn: 64500, vendor: 'junos', routerId: '2.2.2.2', x: 560, y: 210, role: 'provider', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'R1', remoteAs: 65001 }] }], links: [{ from: 'R1', to: 'ISP1', label: 'TRANSIT-01', plugged: true }] },
    objs: [{ t: 'Establish BGP session R1 ↔ ISP1', fn: (n) => n.getRouter('R1').neighbors[0].fsmState === 'Established' }, { t: 'ISP1 learns 198.51.100.0/24', fn: (n) => Boolean(n.getRouter('ISP1').locRib['198.51.100.0/24']?.best) }],
    quiz: [
      { q: 'BGP-4 belongs to which protocol class?', opts: ['Link-State', 'Path-Vector', 'Pure Hop-Count', 'Layer-2'], ans: 1, exp: 'BGP is a Path-Vector protocol carrying traversed ASNs.' },
      { q: '16-bit Private ASN range?', opts: ['1–1024', '64512–65534', '20000–30000', '65535 only'], ans: 1, exp: '64512–65534 are 16-bit private ASNs.' },
      { q: 'Why TCP port 179?', opts: ['Multicast', 'Reliable ordered delivery of incremental UPDATEs', 'Bypasses IP', 'Zero latency'], ans: 1, exp: 'TCP handles reliability so BGP only sends deltas and Keepalives.' },
    ],
  },
  {
    num: 3, title: 'eBGP Peering & 6-State FSM', env: 'Deep-Space Telecom Array', xp: 400, timeLimit: 240, defaultRouter: 'R1', trace: { from: 'R1', ip: '203.0.113.20' },
    story: 'Two carrier sessions are failing! R1↔R2 is stuck in OpenSent (Bad Peer AS), while R2↔R3 peers via Loopback0 across 2 hops and drops due to default eBGP TTL=1!',
    scenario: 'Fix R1 `remote-as 65002`, and configure `update-source Loopback0` + `ebgp-multihop 2` on R3.',
    rfc: ['6 FSM States: `Idle → Connect → Active → OpenSent → OpenConfirm → Established`.', 'eBGP defaults to **TTL=1**; loopback multihop needs `update-source Loopback0` + `ebgp-multihop <hops>`.'],
    vendorCheat: 'R1: neighbor 10.0.12.2 remote-as 65002\nR3: neighbor 2.2.2.2 update-source Loopback0\nR3: neighbor 2.2.2.2 ebgp-multihop 2',
    explain: 'Fixing the remote-as clears NOTIFICATION 2/2, while update-source + ebgp-multihop 2 lets TCP 179 traverse two hops cleanly.',
    unlock: 'Huawei NE & MikroTik CCR Orbital Nodes',
    guided: [{ label: '1. Fix R1 remote-as -> 65002', rid: 'R1', cmd: 'neighbor 10.0.12.2 remote-as 65002' }, { label: '2. Set update-source lo0 on R3', rid: 'R3', cmd: 'neighbor 2.2.2.2 update-source Loopback0' }, { label: '3. Set ebgp-multihop 2 on R3', rid: 'R3', cmd: 'neighbor 2.2.2.2 ebgp-multihop 2' }],
    hints: ['Fix R1 remote-as 65002, then add update-source Loopback0 & ebgp-multihop 2 on R3.'],
    topo: { routers: [{ id: 'R1', name: 'R1-Cisco', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'edge', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'R2', remoteAs: 65999 }] }, { id: 'R2', name: 'R2-Huawei', asn: 65002, vendor: 'huawei', routerId: '2.2.2.2', loopback: '2.2.2.2', x: 400, y: 210, role: 'core', networks: [], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'R1', remoteAs: 65001 }, { ip: '3.3.3.3', peerRouterId: 'R3', remoteAs: 65003, useLoopback: true, updateSource: 'Loopback0', ebgpMultihop: 2, hops: 2 }] }, { id: 'R3', name: 'R3-MikroTik', asn: 65003, vendor: 'mikrotik', routerId: '3.3.3.3', loopback: '3.3.3.3', x: 640, y: 210, role: 'edge', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '2.2.2.2', peerRouterId: 'R2', remoteAs: 65002, useLoopback: true, hops: 2 }] }], links: [{ from: 'R1', to: 'R2' }, { from: 'R2', to: 'R3' }] },
    objs: [{ t: 'R1 ↔ R2 Established', fn: (n) => n.getRouter('R1').neighbors[0].fsmState === 'Established' }, { t: 'R2 ↔ R3 Multihop Established', fn: (n) => n.getRouter('R3').neighbors[0].fsmState === 'Established' }],
    quiz: [
      { q: 'What does BGP state "Active" signify?', opts: ['Passing traffic', 'Actively retrying failed TCP 179 connections', 'Flapping', 'Idle'], ans: 1, exp: 'Active is a TCP connection failure state.' },
      { q: 'Default IP TTL for eBGP?', opts: ['255', '64', '1', '32'], ans: 2, exp: 'eBGP defaults to TTL=1.' },
      { q: 'Error 2/2 NOTIFICATION means?', opts: ['Hold Expired', 'Bad Peer AS', 'AS Loop', 'Bogon'], ans: 1, exp: 'Code 2 Subcode 2 is Bad Peer AS.' },
    ],
  },
  {
    num: 4, title: 'iBGP, Split-Horizon & Route Reflectors', env: 'Citadel Core Sector', xp: 450, timeLimit: 240, defaultRouter: 'RR1', trace: { from: 'R3', ip: '203.0.113.5' },
    story: 'Internal citadel node R3 is dark! iBGP Split-Horizon blocks RR1 from forwarding routes, and R1 preserved the external ISP next-hop instead of setting `next-hop-self`!',
    scenario: 'Enable `next-hop-self` on R1 toward RR1 (`2.2.2.2`), and add R1 (`1.1.1.1`) & R3 (`3.3.3.3`) as `route-reflector-client` on RR1!',
    rfc: ['iBGP Split-Horizon forbids re-advertising iBGP→iBGP. **Route Reflectors (RFC 4456)** reflect Client routes using `ORIGINATOR_ID` & `CLUSTER_LIST`.', 'Border routers need **`next-hop-self`** toward iBGP peers.'],
    vendorCheat: 'R1: neighbor 2.2.2.2 next-hop-self\nRR1: neighbor 1.1.1.1 route-reflector-client\nRR1: neighbor 3.3.3.3 route-reflector-client',
    explain: 'Next-hop-self makes the external prefix resolvable inside AS 65001, and Route Reflector client reflection breaks iBGP split-horizon safely.',
    unlock: 'Twin-Ring Holographic Route Reflector',
    guided: [{ label: '1. Enable next-hop-self on R1 -> RR1', rid: 'R1', cmd: 'neighbor 2.2.2.2 next-hop-self' }, { label: '2. Make R1 RR client on RR1', rid: 'RR1', cmd: 'neighbor 1.1.1.1 route-reflector-client' }, { label: '3. Make R3 RR client on RR1', rid: 'RR1', cmd: 'neighbor 3.3.3.3 route-reflector-client' }],
    hints: ['Set next-hop-self on R1 and add both 1.1.1.1 & 3.3.3.3 as RR clients on RR1.'],
    topo: { routers: [{ id: 'R3', name: 'R3-Core', asn: 65001, vendor: 'cisco', routerId: '3.3.3.3', x: 150, y: 250, role: 'core', networks: [{ prefix: '10.3.0.0/24', origin: 'i' }], neighbors: [{ ip: '2.2.2.2', peerRouterId: 'RR1', remoteAs: 65001, updateSource: 'Loopback0' }] }, { id: 'RR1', name: 'RR1-Reflector', asn: 65001, vendor: 'junos', routerId: '2.2.2.2', clusterId: '2.2.2.2', x: 350, y: 120, role: 'rr', networks: [], neighbors: [{ ip: '3.3.3.3', peerRouterId: 'R3', remoteAs: 65001, updateSource: 'Loopback0' }, { ip: '1.1.1.1', peerRouterId: 'R1', remoteAs: 65001, updateSource: 'Loopback0' }] }, { id: 'R1', name: 'R1-Border', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 520, y: 240, role: 'edge', networks: [], neighbors: [{ ip: '2.2.2.2', peerRouterId: 'RR1', remoteAs: 65001, updateSource: 'Loopback0', nextHopSelf: false }, { ip: '10.0.14.2', peerRouterId: 'ISP', remoteAs: 65200 }] }, { id: 'ISP', name: 'ISP-Edge', asn: 65200, vendor: 'huawei', routerId: '4.4.4.4', x: 680, y: 180, role: 'provider', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.14.1', peerRouterId: 'R1', remoteAs: 65001 }] }], links: [{ from: 'R3', to: 'RR1' }, { from: 'RR1', to: 'R1' }, { from: 'R1', to: 'ISP' }] },
    objs: [{ t: 'Configure RR clients on RR1 & next-hop-self on R1', fn: (n) => n.getRouter('RR1').neighbors.every((x) => x.routeReflectorClient) && Boolean(n.getRouter('R1').neighbors[0].nextHopSelf) }, { t: 'R3 reaches 203.0.113.5', fn: (n) => n.trace('R3', '203.0.113.5').reached }],
    quiz: [
      { q: 'iBGP sessions required for a 10-router full mesh?', opts: ['10', '45', '90', '100'], ans: 1, exp: 'N*(N-1)/2 = 45.' },
      { q: 'Two RR loop-prevention attributes?', opts: ['MED & Weight', 'ORIGINATOR_ID & CLUSTER_LIST', 'LP & Origin', 'AS_SET'], ans: 1, exp: 'RFC 4456 uses ORIGINATOR_ID and CLUSTER_LIST.' },
      { q: 'Can an RR reflect Non-Client → Non-Client?', opts: ['Yes', 'No — Non-Clients must be full-meshed', 'IPv6 only', 'With MED=0'], ans: 1, exp: 'Non-Client to Non-Client reflection is forbidden.' },
    ],
  },
  {
    num: 5, title: 'BGP Route Advertisement', env: 'Orbital Cloud Gateway', xp: 400, timeLimit: 240, defaultRouter: 'CUST', trace: { from: 'REMOTE', ip: '198.51.100.10' },
    story: 'All BGP sessions glow green, yet Remote AS 65300 cannot reach our cloud subnet `198.51.100.0/24` because nobody originated it into BGP!',
    scenario: 'Originate `198.51.100.0/24` on `CUST`, inspect Adj-RIB-Out (`show route advertising-protocol bgp 10.0.12.2`), and verify `ping 198.51.100.10` from `REMOTE`!',
    rfc: ['Prefixes must be originated via `network`, `redistribute`, or `aggregate-address`.', 'Inspect Adj-RIB-Out with `show route advertising-protocol bgp <peer>`.'],
    vendorCheat: 'CUST: network 198.51.100.0/24\nCUST: show route advertising-protocol bgp 10.0.12.2',
    explain: 'Originating 198.51.100.0/24 propagates it through AS 65100 to Remote AS 65300 with AS_PATH `[65100 65001]`.',
    unlock: 'Junos Adj-RIB Holo-Scanner',
    guided: [{ label: '1. Originate 198.51.100.0/24 on CUST', rid: 'CUST', cmd: 'network 198.51.100.0/24' }, { label: '2. Inspect Adj-RIB-Out on CUST', rid: 'CUST', cmd: 'show route advertising-protocol bgp 10.0.12.2' }],
    hints: ['Run `network 198.51.100.0/24` on CUST.'],
    topo: { routers: [{ id: 'CUST', name: 'Cust-Edge', asn: 65001, vendor: 'junos', routerId: '1.1.1.1', x: 160, y: 210, role: 'customer', networks: [], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'ISP', remoteAs: 65100 }] }, { id: 'ISP', name: 'Transit-ISP', asn: 65100, vendor: 'cisco', routerId: '2.2.2.2', x: 400, y: 210, role: 'provider', networks: [], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'CUST', remoteAs: 65001 }, { ip: '10.0.23.2', peerRouterId: 'REMOTE', remoteAs: 65300 }] }, { id: 'REMOTE', name: 'Remote-AS', asn: 65300, vendor: 'mikrotik', routerId: '3.3.3.3', x: 640, y: 210, role: 'edge', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.23.1', peerRouterId: 'ISP', remoteAs: 65100 }] }], links: [{ from: 'CUST', to: 'ISP' }, { from: 'ISP', to: 'REMOTE' }] },
    objs: [{ t: 'REMOTE learns 198.51.100.0/24 with AS_PATH [65100 65001]', fn: (n) => n.getRouter('REMOTE').locRib['198.51.100.0/24']?.best?.asPath.join(' ') === '65100 65001' }, { t: 'REMOTE pings 198.51.100.10', fn: (n) => n.trace('REMOTE', '198.51.100.10').reached }],
    quiz: [
      { q: 'Junos command for outbound Adj-RIB-Out?', opts: ['show bgp summary', 'show route advertising-protocol bgp <peer>', 'show ip route', 'ping'], ans: 1, exp: 'Shows post-policy routes sent to that peer.' },
      { q: 'ORIGIN code set by `network` statement?', opts: ['?', 'i (IGP)', 'e', 'None'], ans: 1, exp: '`network` assigns IGP (`i`).' },
      { q: 'What happens when an eBGP session drops?', opts: ['Routes stay forever', 'Learned routes are withdrawn & purged', 'MED=0', 'Path doubles'], ans: 1, exp: 'Routes from the failed peer are withdrawn immediately.' },
    ],
  },
  {
    num: 6, title: 'BGP Path Selection (ISP-A / B / C)', env: 'Orbital Routing Nexus', xp: 500, timeLimit: 240, defaultRouter: 'ISPA', trace: { from: 'ISPA', ip: '203.0.113.10' },
    story: 'Three Autonomous Systems — ISP-A (AS65001), ISP-B (AS65002), and ISP-C (AS65003) — form a glowing triangle! Watch the golden plasma beam reroute live in 3D when you raise **LOCAL_PREF** on ISP-B!',
    scenario: 'Override ISP-C\'s shorter AS_PATH by setting inbound `LOCAL_PREF = 250` on ISP-A for ISP-B (`10.0.12.2`)!',
    rfc: ['**Step 2 (Highest LOCAL_PREF)** beats **Step 4 (Shortest AS_PATH)**.', 'Full order: Weight → LOCAL_PREF → Local → AS_PATH → Origin → MED → eBGP>iBGP → IGP → Multipath → Oldest → RID → Cluster → Peer IP.'],
    vendorCheat: 'ISPA: neighbor 10.0.12.2 local-pref 250',
    explain: 'LOCAL_PREF (Step 2) overrides shorter AS_PATH (Step 4), instantly rerouting the golden traffic beam through ISP-B.',
    unlock: 'Best-Path Vector Beam Visualizer',
    guided: [{ label: '1. Set LOCAL_PREF 250 on ISP-A -> ISP-B', rid: 'ISPA', cmd: 'neighbor 10.0.12.2 local-pref 250' }, { label: '2. Traceroute 203.0.113.10', rid: 'ISPA', cmd: 'traceroute 203.0.113.10' }],
    hints: ['Run `neighbor 10.0.12.2 local-pref 250` on ISPA and watch the 3D gold energy conduit switch to ISP-B!'],
    topo: { routers: [{ id: 'ISPA', name: 'ISP-A', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'edge', networks: [], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'ISPB', remoteAs: 65002 }, { ip: '10.0.13.2', peerRouterId: 'ISPC', remoteAs: 65003 }] }, { id: 'ISPB', name: 'ISP-B', asn: 65002, vendor: 'junos', routerId: '2.2.2.2', x: 400, y: 110, role: 'provider', networks: [], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'ISPA', remoteAs: 65001 }, { ip: '10.0.23.2', peerRouterId: 'ISPC', remoteAs: 65003 }] }, { id: 'ISPC', name: 'ISP-C', asn: 65003, vendor: 'huawei', routerId: '3.3.3.3', x: 640, y: 240, role: 'core', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.13.1', peerRouterId: 'ISPA', remoteAs: 65001 }, { ip: '10.0.23.1', peerRouterId: 'ISPB', remoteAs: 65002 }] }], links: [{ from: 'ISPA', to: 'ISPB' }, { from: 'ISPB', to: 'ISPC' }, { from: 'ISPA', to: 'ISPC' }] },
    objs: [{ t: 'Raise LOCAL_PREF > 100 on ISP-A for ISP-B', fn: (n) => (n.getRouter('ISPA').locRib['203.0.113.0/24']?.best?.localPref || 0) > 100 }, { t: 'Traffic beam flows ISP-A → ISP-B → ISP-C', fn: (n) => { const tr = n.trace('ISPA', '203.0.113.10'); return tr.reached && tr.hops.some((h) => h.routerId === 'ISPB'); } }],
    quiz: [
      { q: 'Why did ISP-B beat ISP-C\'s shorter AS_PATH?', opts: ['MED', 'Step 2 LOCAL_PREF beats Step 4 AS_PATH', 'Router-ID', 'Origin'], ans: 1, exp: 'LOCAL_PREF is evaluated before AS_PATH length.' },
      { q: 'Default MED comparison rule?', opts: ['Always', 'Only across paths from the SAME neighbor AS', 'Never', 'iBGP only'], ans: 1, exp: 'Requires `always-compare-med` to compare across different neighbor ASNs.' },
      { q: 'Step 7 prefers?', opts: ['iBGP over eBGP', 'eBGP over iBGP', 'MED over Weight', '? over i'], ans: 1, exp: 'External beats internal (Hot-Potato).' },
    ],
  },
  {
    num: 7, title: 'BGP Attributes & Communities', env: 'Orbital Financial Relay', xp: 450, timeLimit: 240, defaultRouter: 'BANK',
    story: 'Bank AS 65001 shares `198.51.100.0/24` with Partner-ISP, but MUST prevent export out to Global-Net (AS 65900)! Tag it with well-known community `NO_EXPORT`!',
    scenario: 'Tag outbound routes from `BANK` toward `Partner-ISP (10.0.12.2)` with `NO_EXPORT` (`65535:65281`).',
    rfc: ['Well-Known Mandatory: `ORIGIN`, `AS_PATH`, `NEXT_HOP`. Optional Transitive: `COMMUNITY` (32b), Extended (64b), Large (96b RFC 8092).', '`NO_EXPORT` keeps routes inside the peer AS without exporting to external eBGP.'],
    vendorCheat: 'BANK: neighbor 10.0.12.2 community NO_EXPORT',
    explain: 'Attaching NO_EXPORT allows Partner-ISP to reach Bank locally while preventing export to Global-Net.',
    unlock: 'RFC 8092 Large Community Tagger',
    guided: [{ label: 'Tag outbound NO_EXPORT toward Partner-ISP', rid: 'BANK', cmd: 'neighbor 10.0.12.2 community NO_EXPORT' }],
    hints: ['Run `neighbor 10.0.12.2 community NO_EXPORT` on BANK.'],
    topo: { routers: [{ id: 'BANK', name: 'Bank-Edge', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'customer', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'ISPA', remoteAs: 65100 }] }, { id: 'ISPA', name: 'Partner-ISP', asn: 65100, vendor: 'junos', routerId: '2.2.2.2', x: 400, y: 210, role: 'provider', networks: [], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'BANK', remoteAs: 65001, sendCommunity: true }, { ip: '10.0.23.2', peerRouterId: 'GLOB', remoteAs: 65900, sendCommunity: true }] }, { id: 'GLOB', name: 'Global-Net', asn: 65900, vendor: 'huawei', routerId: '9.9.9.9', x: 640, y: 210, role: 'core', networks: [], neighbors: [{ ip: '10.0.23.1', peerRouterId: 'ISPA', remoteAs: 65100 }] }], links: [{ from: 'BANK', to: 'ISPA' }, { from: 'ISPA', to: 'GLOB' }] },
    objs: [{ t: 'Partner-ISP keeps 198.51.100.0/24; Global-Net does NOT receive it', fn: (n) => Boolean(n.getRouter('ISPA').locRib['198.51.100.0/24']?.best) && !n.getRouter('GLOB').locRib['198.51.100.0/24']?.best }],
    quiz: [
      { q: 'Three Well-Known Mandatory attributes?', opts: ['MED, LP, Wt', 'ORIGIN, AS_PATH, NEXT_HOP', 'COMM, MED, LP', 'Cluster, RID, IP'], ans: 1, exp: 'Every UPDATE requires ORIGIN, AS_PATH, NEXT_HOP.' },
      { q: 'Why RFC 8092 Large Communities?', opts: ['Speed', '4-byte ASNs do not fit in classic 16-bit community ASN field', 'Encryption', 'Replaces MED'], ans: 1, exp: 'Provides three 32-bit fields (ASN:D1:D2).' },
      { q: 'NO_EXPORT vs NO_ADVERTISE?', opts: ['Identical', 'NO_EXPORT allows iBGP; NO_ADVERTISE forbids ALL peers', 'NO_ADVERTISE is eBGP only', 'None'], ans: 1, exp: 'NO_ADVERTISE blocks even internal iBGP propagation.' },
    ],
  },
  {
    num: 8, title: 'Routing Policy & AS-Path Filters', env: 'Policy Forge Station', xp: 450, timeLimit: 240, defaultRouter: 'R1',
    story: 'Dual-homed R1 is leaking ISP-A routes into ISP-B — acting as free accidental transit! Lock outbound advertisements down to local routes ONLY using AS-Path regex `^$`!',
    scenario: 'Create `ip as-path access-list LOCAL_ONLY permit ^$` on R1 and apply `filter-list LOCAL_ONLY out` to BOTH `10.0.1.2` and `10.0.2.2`!',
    rfc: ['`^$` matches empty pre-prepend Loc-RIB AS_PATH (your own routes only), stopping accidental transit!'],
    vendorCheat: 'ip as-path access-list LOCAL_ONLY permit ^$\nneighbor 10.0.1.2 filter-list LOCAL_ONLY out\nneighbor 10.0.2.2 filter-list LOCAL_ONLY out',
    explain: 'Applying `^$` outbound advertises only 198.51.100.0/24 while dropping all transit routes between ISP-A and ISP-B.',
    unlock: 'Regex Policy Firewall Matrix',
    guided: [{ label: '1. Create AS-Path ACL permit ^$', rid: 'R1', cmd: 'ip as-path access-list LOCAL_ONLY permit ^$' }, { label: '2. Apply filter-list out to ISP-A', rid: 'R1', cmd: 'neighbor 10.0.1.2 filter-list LOCAL_ONLY out' }, { label: '3. Apply filter-list out to ISP-B', rid: 'R1', cmd: 'neighbor 10.0.2.2 filter-list LOCAL_ONLY out' }],
    hints: ['Create LOCAL_ONLY permit ^$ and apply outbound on both peers on R1.'],
    topo: { routers: [{ id: 'R1', name: 'R1-Enterprise', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 400, y: 260, role: 'edge', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.1.2', peerRouterId: 'ISPA', remoteAs: 65100 }, { ip: '10.0.2.2', peerRouterId: 'ISPB', remoteAs: 65200 }] }, { id: 'ISPA', name: 'ISP-A', asn: 65100, vendor: 'junos', routerId: '2.2.2.2', x: 180, y: 120, role: 'provider', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.1.1', peerRouterId: 'R1', remoteAs: 65001 }] }, { id: 'ISPB', name: 'ISP-B', asn: 65200, vendor: 'huawei', routerId: '3.3.3.3', x: 620, y: 120, role: 'provider', networks: [{ prefix: '192.0.2.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.2.1', peerRouterId: 'R1', remoteAs: 65001 }] }], links: [{ from: 'R1', to: 'ISPA' }, { from: 'R1', to: 'ISPB' }] },
    objs: [{ t: 'Both ISPs see 198.51.100.0/24 with ZERO accidental transit', fn: (n) => Boolean(n.getRouter('ISPA').locRib['198.51.100.0/24']?.best) && Boolean(n.getRouter('ISPB').locRib['198.51.100.0/24']?.best) && !n.getRouter('ISPB').locRib['203.0.113.0/24']?.best && !n.getRouter('ISPA').locRib['192.0.2.0/24']?.best }],
    quiz: [
      { q: 'What does BGP regex `^$` match?', opts: ['All routes', 'Locally originated routes only (empty AS_PATH)', '1-hop', 'Private AS'], ans: 1, exp: 'Prevents accidental transit.' },
      { q: 'What does `_` match in BGP regex?', opts: ['Literal _', 'ASN boundaries (start, end, space, comma, braces, parens)', 'Digits', 'Wildcard'], ans: 1, exp: 'Cleanly isolates exact ASNs.' },
      { q: 'What does RFC 8212 enforce?', opts: ['Auto FlowSpec', 'Default-deny on eBGP until explicit policies exist', 'TTL=255', 'Full mesh'], ans: 1, exp: 'Stops accidental leaks on new eBGP sessions.' },
    ],
  },
  {
    num: 9, title: 'Internet Exchange Point (IXP)', env: 'Metro Orbital IXP Ring', xp: 500, timeLimit: 240, defaultRouter: 'R1', trace: { from: 'R1', ip: '203.0.113.50' },
    story: 'Bypass expensive Paid-Transit! Tether your 100G optical link ([F]) to the transparent **IXP Route Server** and raise `LOCAL_PREF = 200` for settlement-free peering directly with Content-CDN!',
    scenario: '1) Tether Fiber `IXP-100G` (R1 ↔ RS1), and 2) Set `neighbor 10.99.0.1 local-pref 200` on R1!',
    rfc: ['An **IXP Route Server (RFC 7947)** keeps AS_PATH transparent and preserves member third-party NEXT_HOP on the shared peering LAN!'],
    vendorCheat: '1) Tether IXP-100G [F]\n2) R1: neighbor 10.99.0.1 local-pref 200',
    explain: 'Direct IXP peering cuts latency and transit costs while traffic flows straight across the shared 10.99.0.0/24 peering fabric.',
    unlock: '100G Orbital IXP Peering Fabric',
    guided: [{ label: '1. Tether 100G Fiber into IXP Route Server [F]', cableIdx: 1 }, { label: '2. Prefer IXP Route Server (LP 200)', rid: 'R1', cmd: 'neighbor 10.99.0.1 local-pref 200' }],
    hints: ['Tether IXP-100G and run `neighbor 10.99.0.1 local-pref 200` on R1.'],
    topo: { routers: [{ id: 'R1', name: 'R1-Metro', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'edge', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.1.2', peerRouterId: 'TR', remoteAs: 65100 }, { ip: '10.99.0.1', peerRouterId: 'RS1', remoteAs: 65500 }] }, { id: 'TR', name: 'Paid-Transit', asn: 65100, vendor: 'huawei', routerId: '2.2.2.2', x: 400, y: 310, role: 'provider', networks: [], neighbors: [{ ip: '10.0.1.1', peerRouterId: 'R1', remoteAs: 65001 }, { ip: '10.0.2.2', peerRouterId: 'CDN', remoteAs: 65400 }] }, { id: 'RS1', name: 'IXP-RouteServer', asn: 65500, vendor: 'junos', routerId: '99.99.99.1', x: 400, y: 100, role: 'rs', networks: [], neighbors: [{ ip: '10.99.0.10', peerRouterId: 'R1', remoteAs: 65001 }, { ip: '10.99.0.40', peerRouterId: 'CDN', remoteAs: 65400 }] }, { id: 'CDN', name: 'Content-CDN', asn: 65400, vendor: 'mikrotik', routerId: '4.4.4.4', x: 640, y: 210, role: 'core', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.2.1', peerRouterId: 'TR', remoteAs: 65100 }, { ip: '10.99.0.1', peerRouterId: 'RS1', remoteAs: 65500 }] }], links: [{ from: 'R1', to: 'TR', label: 'PAID-TRANSIT', plugged: true }, { from: 'R1', to: 'RS1', label: 'IXP-100G', plugged: false }, { from: 'RS1', to: 'CDN', label: 'IXP-CDN', plugged: true }, { from: 'TR', to: 'CDN', label: 'TRANSIT-CDN', plugged: true }] },
    objs: [{ t: 'Connect IXP-100G fiber & establish RS1 session', fn: (n) => n.getRouter('R1').neighbors[1].fsmState === 'Established' }, { t: 'Traffic bypasses Paid-Transit over free IXP', fn: (n) => { const tr = n.trace('R1', '203.0.113.50'); return tr.reached && !tr.hops.some((h) => h.routerId === 'TR'); } }],
    quiz: [
      { q: 'How does an IXP Route Server handle AS_PATH & NEXT_HOP?', opts: ['Doubles AS_PATH', 'Omits its own ASN & preserves member NEXT_HOP', 'Uses OSPF', 'Drops /24'], ans: 1, exp: 'Control-plane only: packets flow directly member-to-member.' },
      { q: 'Why join an IXP?', opts: ['Higher latency', 'Direct peering, lower latency & transit savings', 'More hops', 'TCP req'], ans: 1, exp: 'Keeps regional traffic direct and settlement-free.' },
      { q: 'What is PNI?', opts: ['Shared IXP', 'Dedicated bilateral fiber between two networks', 'VPN', 'Static route'], ans: 1, exp: 'Private Network Interconnect.' },
    ],
  },
  {
    num: 10, title: 'ISP Engineering & Multihoming', env: 'Tier-2 Transit Hub', xp: 500, timeLimit: 240, defaultRouter: 'R1', trace: { from: 'GLOB', ip: '198.51.100.10' },
    story: 'Inbound traffic is saturating your Backup-1G link! Prepend AS `65001` x3 outbound to Backup-1G (`10.0.12.2`) and activate ECMP (`maximum-paths 2`) on R1!',
    scenario: 'Prepend AS `65001` 3 times toward Backup-1G and enable `maximum-paths 2` on R1.',
    rfc: ['**Inbound TE**: Prepend your OWN ASN on backup links.', '**Outbound ECMP**: `maximum-paths <n>` installs multiple equal-cost paths.'],
    vendorCheat: 'R1: neighbor 10.0.12.2 prepend 65001 3\nR1: maximum-paths 2',
    explain: 'Prepending lengthens the Backup path globally so inbound traffic enters via Primary-10G, while maximum-paths 2 enables ECMP.',
    unlock: 'ECMP Plasma Load-Balancer',
    guided: [{ label: '1. Prepend AS 65001 x3 toward Backup-1G', rid: 'R1', cmd: 'neighbor 10.0.12.2 prepend 65001 3' }, { label: '2. Enable maximum-paths 2 on R1', rid: 'R1', cmd: 'maximum-paths 2' }],
    hints: ['Run `neighbor 10.0.12.2 prepend 65001 3` and `maximum-paths 2` on R1.'],
    topo: { routers: [{ id: 'R1', name: 'R1-Edge', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'edge', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.11.2', peerRouterId: 'P1', remoteAs: 65100 }, { ip: '10.0.12.2', peerRouterId: 'P2', remoteAs: 65200 }] }, { id: 'P1', name: 'Primary-10G', asn: 65100, vendor: 'junos', routerId: '2.2.2.2', x: 400, y: 110, role: 'provider', networks: [], neighbors: [{ ip: '10.0.11.1', peerRouterId: 'R1', remoteAs: 65001 }, { ip: '10.0.31.2', peerRouterId: 'GLOB', remoteAs: 65900 }] }, { id: 'P2', name: 'Backup-1G', asn: 65200, vendor: 'huawei', routerId: '3.3.3.3', x: 400, y: 310, role: 'provider', networks: [], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'R1', remoteAs: 65001 }, { ip: '10.0.32.2', peerRouterId: 'GLOB', remoteAs: 65900 }] }, { id: 'GLOB', name: 'Global-Users', asn: 65900, vendor: 'cisco', routerId: '9.9.9.9', x: 640, y: 210, role: 'core', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.31.1', peerRouterId: 'P1', remoteAs: 65100 }, { ip: '10.0.32.1', peerRouterId: 'P2', remoteAs: 65200 }] }], links: [{ from: 'R1', to: 'P1' }, { from: 'R1', to: 'P2' }, { from: 'P1', to: 'GLOB' }, { from: 'P2', to: 'GLOB' }] },
    objs: [{ t: 'Global-Users route inbound via Primary-10G', fn: (n) => { const tr = n.trace('GLOB', '198.51.100.10'); return tr.reached && tr.hops.some((h) => h.routerId === 'P1'); } }, { t: 'Enable maximum-paths 2 on R1', fn: (n) => n.getRouter('R1').options.maximumPaths >= 2 }],
    quiz: [
      { q: 'Why only prepend your OWN ASN?', opts: ['Shorter', 'Prepending another AS triggers loop rejection by that AS', 'MD5', 'RAM'], ans: 1, exp: 'eBGP drops updates containing its own ASN.' },
      { q: 'Valley-Free routes advertised to a Transit Provider?', opts: ['Peer routes', 'Own + Customer routes ONLY', 'Other Providers', 'All'], ans: 1, exp: 'Prevents route leaks.' },
      { q: 'Which step enables BGP ECMP?', opts: ['Step 1', 'Step 9 (maximum-paths)', 'Step 13', 'Step 5'], ans: 1, exp: 'Step 9 installs equal-cost multipaths.' },
    ],
  },
  {
    num: 11, title: 'Advanced BGP: Aggregation, GR & BFD', env: 'Hyper-Scale Aggregation Deck', xp: 550, timeLimit: 240, defaultRouter: 'AGG',
    story: 'Optimize the carrier core! Summarize customer `/24`s into a clean `/23` with `summary-only as-set`, enable RFC 4724 **Graceful Restart**, and turn on sub-second **BFD**!',
    scenario: 'On `AGG`: run `aggregate-address 198.51.100.0/23 summary-only as-set`, `bgp graceful-restart`, and `neighbor 10.0.3.2 fall-over bfd`.',
    rfc: ['`as-set` counts as **1 hop** and keeps loop safety; `summary-only` suppresses specifics.', '**BFD** detects link failure in ~150ms; **Graceful Restart** keeps FIB forwarding while control plane restarts.'],
    vendorCheat: 'aggregate-address 198.51.100.0/23 summary-only as-set\nbgp graceful-restart\nneighbor 10.0.3.2 fall-over bfd',
    explain: 'Aggregation compresses routing tables safely while BFD and Graceful Restart deliver carrier-grade high availability.',
    unlock: 'Sub-Second BFD & Graceful Restart Core',
    guided: [{ label: '1. Aggregate /23 summary-only as-set', rid: 'AGG', cmd: 'aggregate-address 198.51.100.0/23 summary-only as-set' }, { label: '2. Enable Graceful Restart', rid: 'AGG', cmd: 'bgp graceful-restart' }, { label: '3. Enable BFD toward Tier1-ISP', rid: 'AGG', cmd: 'neighbor 10.0.3.2 fall-over bfd' }],
    hints: ['Run all three carrier-hardening commands on AGG!'],
    topo: { routers: [{ id: 'C1', name: 'Cust-1', asn: 65011, vendor: 'mikrotik', routerId: '11.1.1.1', x: 150, y: 120, role: 'customer', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.1.2', peerRouterId: 'AGG', remoteAs: 65001 }] }, { id: 'C2', name: 'Cust-2', asn: 65012, vendor: 'mikrotik', routerId: '12.1.1.1', x: 150, y: 300, role: 'customer', networks: [{ prefix: '198.51.101.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.2.2', peerRouterId: 'AGG', remoteAs: 65001 }] }, { id: 'AGG', name: 'AGG-Core', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 400, y: 210, role: 'core', networks: [], neighbors: [{ ip: '10.0.1.1', peerRouterId: 'C1', remoteAs: 65011 }, { ip: '10.0.2.1', peerRouterId: 'C2', remoteAs: 65012 }, { ip: '10.0.3.2', peerRouterId: 'ISP', remoteAs: 65300 }] }, { id: 'ISP', name: 'Tier1-ISP', asn: 65300, vendor: 'junos', routerId: '3.3.3.3', x: 640, y: 210, role: 'provider', networks: [], neighbors: [{ ip: '10.0.3.1', peerRouterId: 'AGG', remoteAs: 65001 }] }], links: [{ from: 'C1', to: 'AGG' }, { from: 'C2', to: 'AGG' }, { from: 'AGG', to: 'ISP' }] },
    objs: [{ t: 'ISP gets /23 with AS_SET & zero leaked /24s', fn: (n) => { const isp = n.getRouter('ISP'); const b = isp.locRib['198.51.100.0/23']?.best; return Boolean(b) && !isp.locRib['198.51.100.0/24']?.best && b.asPath.some((x) => String(x).startsWith('{')); } }, { t: 'Enable Graceful Restart & BFD on AGG', fn: (n) => n.getRouter('AGG').options.gracefulRestart && Boolean(n.getRouter('AGG').neighbors[2].bfd) }],
    quiz: [
      { q: 'What does Graceful Restart (RFC 4724) protect?', opts: ['Passwords', 'Data-plane FIB keeps forwarding during BGP restart', 'IPv4', 'DNS'], ans: 1, exp: 'Prevents forwarding outages during daemon restarts.' },
      { q: 'AS_CONFED_SEQUENCE hop length?', opts: ['2', '1', '0 hops', '5'], ans: 2, exp: 'Confederation segments add 0.' },
      { q: 'BFD vs Hold Timer detection?', opts: ['~150ms vs 180s', 'Same', '10 min', 'Manual'], ans: 0, exp: 'Sub-second failure detection.' },
    ],
  },
  {
    num: 12, title: 'BGP Security: RPKI, Bogons & FlowSpec Shield', env: 'Orbital Cyber Defense Citadel', xp: 600, timeLimit: 240, defaultRouter: 'ISP', hijackAlert: true, ddosAlert: true, trace: { from: 'ISP', ip: '198.51.100.50' },
    story: 'RED ALERT! Rogue AS 666 is hijacking Bank\'s `/22` with a rogue `/24`, injecting Bogon `127.0.0.0/8`, AND firing an 85 Gbps UDP/123 DDoS swarm! Raise the **3D Geodesic FlowSpec Energy Shield** and watch the crimson swarm vaporize!',
    scenario: 'On `ISP`: enable `bgp rpki drop-invalid`, `bgp filter-bogons`, `neighbor 10.0.13.2 maximum-prefix 50`, AND deploy FlowSpec blocking `198.51.100.50/32`, Proto `=17`, SrcPort `=123`, Len `>=400`!',
    rfc: ['**RPKI ROV (RFC 6811)** drops invalid origin/maxLength hijacks.', '**BGP FlowSpec (RFC 8955, SAFI 133)** surgically vaporizes L3/L4 attack flows while keeping HTTPS 100% online!'],
    vendorCheat: 'bgp rpki drop-invalid\nbgp filter-bogons\nneighbor 10.0.13.2 maximum-prefix 50\n+ FlowSpec Shield',
    explain: 'RPKI ROV kills the hijack, Bogon & max-prefix harden control-plane hygiene, and FlowSpec raises the 3D shield vaporizing the NTP amplification flood.',
    unlock: 'Geodesic 3D FlowSpec Plasma Shield',
    flowSpec: {
      target: '198.51.100.50/32',
      preset: { match: { dstPrefix: '198.51.100.50/32', ipProto: '=17', srcPort: '=123', packetLength: '>=400' }, action: { type: 'discard' } },
      flows: [
        { label: 'NTP Amp Swarm (UDP/123)', dstIp: '198.51.100.50', ipProto: 17, srcPort: 123, dstPort: 51000, packetLength: 1400, isAttack: true, gbps: 85 },
        { label: 'Bank Customer HTTPS (443)', dstIp: '198.51.100.50', ipProto: 6, srcPort: 49200, dstPort: 443, packetLength: 1200, isAttack: false, gbps: 16 },
      ],
    },
    guided: [{ label: '1. Enable RPKI ROV drop-invalid on ISP', rid: 'ISP', cmd: 'bgp rpki drop-invalid' }, { label: '2. Enable Bogon filtering on ISP', rid: 'ISP', cmd: 'bgp filter-bogons' }, { label: '3. Set maximum-prefix 50 on Rogue', rid: 'ISP', cmd: 'neighbor 10.0.13.2 maximum-prefix 50' }],
    hints: ['Enable RPKI, Bogons, max-prefix on ISP, then deploy the FlowSpec rule!'],
    topo: { roas: [{ prefix: '198.51.100.0/22', maxLength: 23, asn: 65010 }], routers: [{ id: 'ISP', name: 'ISP-Shield', asn: 65100, vendor: 'cisco', routerId: '1.1.1.1', x: 200, y: 210, role: 'scrubber', networks: [], neighbors: [{ ip: '10.0.12.2', peerRouterId: 'BANK', remoteAs: 65010 }, { ip: '10.0.13.2', peerRouterId: 'ROGUE', remoteAs: 666 }] }, { id: 'BANK', name: 'Bank-AS65010', asn: 65010, vendor: 'junos', routerId: '2.2.2.2', x: 560, y: 110, role: 'customer', networks: [{ prefix: '198.51.100.0/22', origin: 'i' }], neighbors: [{ ip: '10.0.12.1', peerRouterId: 'ISP', remoteAs: 65100 }] }, { id: 'ROGUE', name: 'Rogue-AS666', asn: 666, vendor: 'mikrotik', routerId: '6.6.6.6', x: 560, y: 310, role: 'attacker', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }, { prefix: '127.0.0.0/8', origin: 'i' }], neighbors: [{ ip: '10.0.13.1', peerRouterId: 'ISP', remoteAs: 65100 }] }], links: [{ from: 'ISP', to: 'BANK' }, { from: 'ISP', to: 'ROGUE' }] },
    objs: [{ t: 'Drop RPKI Hijack + Bogon + set max-prefix', fn: (n) => n.getRouter('ISP').options.rpkiDropInvalid && n.getRouter('ISP').options.dropBogons && Boolean(n.getRouter('ISP').neighbors[1].maxPrefix) && n.trace('ISP', '198.51.100.50').destinationRouterId === 'BANK' }, { t: 'Vaporize 100% NTP DDoS with 100% HTTPS safe via FlowSpec', fn: (_n, s) => s.fsStats?.atkPct === 100 && s.fsStats?.legPct === 100 }],
    quiz: [
      { q: 'Why does a rogue `/24` beat a legit `/22` without RPKI?', opts: ['MED', 'Longest Prefix Match chooses /24 over /22', 'RID', 'UDP'], ans: 1, exp: 'More-specific prefixes win unless dropped by ROV.' },
      { q: 'What does `maximum-prefix` prevent?', opts: ['Fiber cuts', 'Memory/CPU exhaustion from leaked full tables', 'MD5 errors', 'Hold expiry'], ans: 1, exp: 'Protects router stability.' },
      { q: 'RFC defining IPv4 BGP FlowSpec?', opts: ['RFC 4271', 'RFC 8955', 'RFC 4456', 'RFC 1918'], ans: 1, exp: 'RFC 8955 (IPv4) & RFC 8956 (IPv6).' },
    ],
  },
  {
    num: 13, title: '3AM Real-World Troubleshooting', env: 'Emergency Incident Deck', xp: 600, timeLimit: 240, defaultRouter: 'R2', trace: { from: 'R1', ip: '203.0.113.10' },
    story: 'Triple-fault outage! R2→CLOUD has a bad remote-as, R2→R1 lacks `next-hop-self`, AND R1 has a misconfigured `BLOCK_ALL` inbound prefix-list!',
    scenario: 'Fix R2 `remote-as 65300`, enable `next-hop-self` on R2→R1, and remove the broken inbound prefix-list on R1 (`neighbor 2.2.2.2 no prefix-list in`)!',
    rfc: ['Troubleshooting order: Layer-1 → FSM (ASN/MD5/TTL) → Filters → Next-Hop Reachability → Best-Path!'],
    vendorCheat: 'R2: neighbor 10.0.23.2 remote-as 65300\nR2: neighbor 1.1.1.1 next-hop-self\nR1: neighbor 2.2.2.2 no prefix-list in',
    explain: 'Resolving all three layers restores full end-to-end reachability from R1 to Cloud.',
    unlock: 'Senior Incident Commander Crest',
    guided: [{ label: '1. Fix remote-as -> 65300 on R2', rid: 'R2', cmd: 'neighbor 10.0.23.2 remote-as 65300' }, { label: '2. Enable next-hop-self on R2 -> R1', rid: 'R2', cmd: 'neighbor 1.1.1.1 next-hop-self' }, { label: '3. Remove BLOCK_ALL prefix-list on R1', rid: 'R1', cmd: 'neighbor 2.2.2.2 no prefix-list in' }],
    hints: ['Fix R2 remote-as 65300, R2 next-hop-self, and remove R1 inbound prefix-list!'],
    topo: { routers: [{ id: 'R1', name: 'R1-Access', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'core', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], policies: { prefixLists: { BLOCK_ALL: [{ action: 'deny', prefix: '0.0.0.0/0', le: 32 }] }, asPathLists: {}, routeMaps: {} }, neighbors: [{ ip: '2.2.2.2', peerRouterId: 'R2', remoteAs: 65001, updateSource: 'Loopback0', prefixListIn: 'BLOCK_ALL' }] }, { id: 'R2', name: 'R2-Border', asn: 65001, vendor: 'junos', routerId: '2.2.2.2', x: 400, y: 210, role: 'edge', networks: [], neighbors: [{ ip: '1.1.1.1', peerRouterId: 'R1', remoteAs: 65001, updateSource: 'Loopback0', nextHopSelf: false }, { ip: '10.0.23.2', peerRouterId: 'CLOUD', remoteAs: 65999 }] }, { id: 'CLOUD', name: 'Cloud-AS65300', asn: 65300, vendor: 'huawei', routerId: '3.3.3.3', x: 640, y: 210, role: 'provider', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.23.1', peerRouterId: 'R2', remoteAs: 65001 }] }], links: [{ from: 'R1', to: 'R2' }, { from: 'R2', to: 'CLOUD' }] },
    objs: [{ t: 'R2 ↔ CLOUD Established', fn: (n) => n.getRouter('R2').neighbors[1].fsmState === 'Established' }, { t: 'R1 reaches 203.0.113.10', fn: (n) => n.trace('R1', '203.0.113.10').reached }],
    quiz: [
      { q: 'Route is in Adj-RIB-In but missing from Loc-RIB — why?', opts: ['Cable cut', 'Inbound filter / RPKI / invalid Next-Hop rejected it', 'TCP 179', 'Duplicate RID'], ans: 1, exp: 'Pre-policy receipt + missing Loc-RIB indicates inbound filtering or unreachable next-hop.' },
      { q: 'What creates asymmetric routing?', opts: ['Matching policies', 'Outbound LP chooses ISP-A while remote ASes return via ISP-B', 'BFD', 'Static routes'], ans: 1, exp: 'Inbound & outbound BGP policies are independent.' },
      { q: 'Best command to verify actual hop-by-hop FIB forwarding?', opts: ['show bgp summary', 'traceroute <ip>', 'clear ip bgp', 'no shutdown'], ans: 1, exp: 'Tests real data-plane forwarding.' },
    ],
  },
  {
    num: 14, title: 'Global ISP & Undersea Cable Station', env: 'Transoceanic Orbital Landing Deck', xp: 650, timeLimit: 240, defaultRouter: 'US1', trace: { from: 'US1', ip: '203.0.113.10' },
    story: 'Commission the transatlantic submarine fiber! Tether `SUBSEA-TAT14` ([F]), prefer the direct submarine link with `LOCAL_PREF = 220`, and lock down RFC 9234 `role customer` on Global-Transit!',
    scenario: '1) Tether `SUBSEA-TAT14`, 2) Set `neighbor 10.88.0.2 local-pref 220` on US1, 3) Set `neighbor 10.0.1.1 role customer` on TR1!',
    rfc: ['Combines direct submarine peering (highest LP), hot-standby Transit, and **RFC 9234 `OTC`** leak protection.'],
    vendorCheat: '1) Tether SUBSEA-TAT14 [F]\n2) US1: neighbor 10.88.0.2 local-pref 220\n3) TR1: neighbor 10.0.1.1 role customer',
    explain: 'Transoceanic traffic shifts onto the direct low-latency fiber while Transit stands by with OTC route-leak safety.',
    unlock: 'Transoceanic Quantum Cable Array',
    guided: [{ label: '1. Tether Undersea Fiber SUBSEA-TAT14 [F]', cableIdx: 0 }, { label: '2. Prefer Direct Subsea (LP 220) on US1', rid: 'US1', cmd: 'neighbor 10.88.0.2 local-pref 220' }, { label: '3. Enable RFC 9234 role customer on TR1', rid: 'TR1', cmd: 'neighbor 10.0.1.1 role customer' }],
    hints: ['Tether SUBSEA-TAT14, raise LP 220 on US1, and set role customer on TR1.'],
    topo: { routers: [{ id: 'US1', name: 'US-Landing', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 160, y: 210, role: 'edge', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '10.88.0.2', peerRouterId: 'EU1', remoteAs: 65400 }, { ip: '10.0.1.2', peerRouterId: 'TR1', remoteAs: 65100 }] }, { id: 'TR1', name: 'Global-Transit', asn: 65100, vendor: 'junos', routerId: '2.2.2.2', x: 400, y: 310, role: 'provider', networks: [], neighbors: [{ ip: '10.0.1.1', peerRouterId: 'US1', remoteAs: 65001 }, { ip: '10.0.2.2', peerRouterId: 'EU1', remoteAs: 65400 }] }, { id: 'EU1', name: 'EU-Landing', asn: 65400, vendor: 'huawei', routerId: '4.4.4.4', x: 640, y: 170, role: 'core', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.88.0.1', peerRouterId: 'US1', remoteAs: 65001 }, { ip: '10.0.2.1', peerRouterId: 'TR1', remoteAs: 65100 }] }], links: [{ from: 'US1', to: 'EU1', label: 'SUBSEA-TAT14', plugged: false }, { from: 'US1', to: 'TR1', label: 'BACKUP-TRANSIT', plugged: true }, { from: 'TR1', to: 'EU1', label: 'TRANSIT-EU', plugged: true }] },
    objs: [{ t: 'Tether SUBSEA-TAT14 & route US1 directly to EU1', fn: (n) => { const tr = n.trace('US1', '203.0.113.10'); return n.links[0].plugged !== false && tr.reached && !tr.hops.some((h) => h.routerId === 'TR1'); } }, { t: 'Enable RFC 9234 role customer on TR1', fn: (n) => n.getRouter('TR1').neighbors[0].bgpRole === 'customer' }],
    quiz: [
      { q: 'What does RFC 9234 `OTC` prevent?', opts: ['Cable cuts', 'Valley-free route leaks between providers/peers', 'DNS spoofing', 'Static routes'], ans: 1, exp: 'Blocks leaked routes from propagating upward.' },
      { q: 'Why keep backup Transit with submarine peering?', opts: ['More hops', 'Automatic BGP failover if undersea fiber is severed', 'Higher MED', 'RFC req'], ans: 1, exp: 'Ensures global uptime on cable cuts.' },
      { q: 'Graceful Shutdown well-known community?', opts: ['65535:666', '65535:0', '65535:65282', '0:1'], ans: 1, exp: 'RFC 8326 sets peer LOCAL_PREF=0.' },
    ],
  },
  {
    num: 15, title: 'FINAL MISSION: Global Internet Crisis', env: 'Planetary Command Citadel', xp: 1200, timeLimit: 300, defaultRouter: 'B1', hijackAlert: true, ddosAlert: true, trace: { from: 'CORE', ip: '203.0.113.10' },
    story: 'PLANETARY CODE RED! Four simultaneous crises threaten the global Internet: severed `SUBSEA-CORE` fiber, missing `next-hop-self` & RR clients, live RPKI hijack by AS 666, AND a 140 Gbps UDP/11211 DDoS assault!',
    scenario: 'Tether `SUBSEA-CORE`, enable `bgp rpki drop-invalid` + `next-hop-self` on B1, add B1 & CORE as RR clients on RR1, and deploy FlowSpec blocking `198.51.100.50/32`, Proto `=17`, SrcPort `=11211`!',
    rfc: ['Full-stack Internet Defense: Layer-1 Redundancy + iBGP RR/Next-Hop-Self + RPKI ROV (RFC 6811) + BGP FlowSpec (RFC 8955)!'],
    vendorCheat: '1) Tether SUBSEA-CORE [F]\n2) B1: bgp rpki drop-invalid + neighbor 2.2.2.2 next-hop-self\n3) RR1: neighbor 1.1.1.1 & 3.3.3.3 route-reflector-client\n4) FlowSpec Shield',
    explain: 'Restoring the physical tether, dropping the hijack via RPKI, fixing iBGP reflection, and raising the FlowSpec shield saves the global Internet!',
    unlock: '👑 Grandmaster of the Autonomous Network',
    flowSpec: {
      target: '198.51.100.50/32',
      preset: { match: { dstPrefix: '198.51.100.50/32', ipProto: '=17', srcPort: '=11211' }, action: { type: 'discard' } },
      flows: [
        { label: 'Memcached Swarm (UDP/11211)', dstIp: '198.51.100.50', ipProto: 17, srcPort: 11211, dstPort: 41000, packetLength: 1400, isAttack: true, gbps: 140 },
        { label: 'Global Banking HTTPS (443)', dstIp: '198.51.100.50', ipProto: 6, srcPort: 50120, dstPort: 443, packetLength: 1320, isAttack: false, gbps: 34 },
      ],
    },
    guided: [
      { label: '1. Tether SUBSEA-CORE Fiber (B1 ↔ CLOUD) [F]', cableIdx: 2 },
      { label: '2. Drop Rogue AS666 hijack via RPKI ROV on B1', rid: 'B1', cmd: 'bgp rpki drop-invalid' },
      { label: '3. Enable next-hop-self on B1 -> RR1', rid: 'B1', cmd: 'neighbor 2.2.2.2 next-hop-self' },
      { label: '4. Make B1 RR client on RR1', rid: 'RR1', cmd: 'neighbor 1.1.1.1 route-reflector-client' },
      { label: '5. Make CORE RR client on RR1', rid: 'RR1', cmd: 'neighbor 3.3.3.3 route-reflector-client' },
    ],
    hints: ['Tether SUBSEA-CORE, apply RPKI + next-hop-self on B1, add RR clients on RR1, and deploy the FlowSpec Shield!'],
    topo: { roas: [{ prefix: '203.0.113.0/22', maxLength: 23, asn: 65100 }], routers: [{ id: 'CORE', name: 'Core-App', asn: 65001, vendor: 'cisco', routerId: '3.3.3.3', x: 140, y: 260, role: 'core', networks: [{ prefix: '198.51.100.0/24', origin: 'i' }], neighbors: [{ ip: '2.2.2.2', peerRouterId: 'RR1', remoteAs: 65001, updateSource: 'Loopback0' }] }, { id: 'RR1', name: 'RR1-Junos', asn: 65001, vendor: 'junos', routerId: '2.2.2.2', clusterId: '2.2.2.2', x: 290, y: 120, role: 'rr', networks: [], neighbors: [{ ip: '3.3.3.3', peerRouterId: 'CORE', remoteAs: 65001, updateSource: 'Loopback0' }, { ip: '1.1.1.1', peerRouterId: 'B1', remoteAs: 65001, updateSource: 'Loopback0' }] }, { id: 'B1', name: 'B1-Border', asn: 65001, vendor: 'cisco', routerId: '1.1.1.1', x: 440, y: 220, role: 'scrubber', networks: [], neighbors: [{ ip: '2.2.2.2', peerRouterId: 'RR1', remoteAs: 65001, updateSource: 'Loopback0', nextHopSelf: false }, { ip: '10.0.14.2', peerRouterId: 'CLOUD', remoteAs: 65100 }, { ip: '10.0.15.2', peerRouterId: 'ROGUE', remoteAs: 666 }] }, { id: 'CLOUD', name: 'Legit-Cloud', asn: 65100, vendor: 'huawei', routerId: '4.4.4.4', x: 660, y: 110, role: 'provider', networks: [{ prefix: '203.0.113.0/22', origin: 'i' }], neighbors: [{ ip: '10.0.14.1', peerRouterId: 'B1', remoteAs: 65001 }] }, { id: 'ROGUE', name: 'Rogue-AS666', asn: 666, vendor: 'mikrotik', routerId: '6.6.6.6', x: 660, y: 310, role: 'attacker', networks: [{ prefix: '203.0.113.0/24', origin: 'i' }], neighbors: [{ ip: '10.0.15.1', peerRouterId: 'B1', remoteAs: 65001 }] }], links: [{ from: 'CORE', to: 'RR1', label: 'IBGP-1', plugged: true }, { from: 'RR1', to: 'B1', label: 'IBGP-2', plugged: true }, { from: 'B1', to: 'CLOUD', label: 'SUBSEA-CORE', plugged: false }, { from: 'B1', to: 'ROGUE', label: 'HIJACK+DDOS', plugged: true }] },
    objs: [
      { t: 'Tether SUBSEA-CORE & drop AS666 hijack via RPKI', fn: (n) => n.links[2].plugged !== false && n.getRouter('B1').options.rpkiDropInvalid },
      { t: 'Restore Core-App → Legit-Cloud path (RR + next-hop-self)', fn: (n) => n.trace('CORE', '203.0.113.10').destinationRouterId === 'CLOUD' },
      { t: 'Vaporize 100% UDP/11211 DDoS with 100% HTTPS safe', fn: (_n, s) => s.fsStats?.atkPct === 100 && s.fsStats?.legPct === 100 },
    ],
    quiz: [
      { q: 'Which 4 layers saved the Internet?', opts: ['Layer-1 Fiber, RPKI ROV, iBGP RR/Next-Hop-Self & BGP FlowSpec', 'DNS only', 'Static only', 'MD5 only'], ans: 0, exp: 'Full-stack defense from optics to FlowSpec!' },
      { q: 'Core BGP-4 RFC?', opts: ['RFC 4271', 'RFC 8955', 'RFC 9234', 'RFC 5880'], ans: 0, exp: 'RFC 4271.' },
      { q: 'Why did HTTPS stay at 100% during the 140G DDoS?', opts: ['RTBH', 'FlowSpec surgically filtered only UDP/11211', 'Hold expiry', 'Split-horizon'], ans: 1, exp: 'Zero collateral downtime with FlowSpec!' },
    ],
  },
];

export const CERTS = [
  { id: 'c1', icon: '🔌', name: 'CCNA Foundations', fn: (s) => s.done.includes(1) && s.done.includes(2) },
  { id: 'c2', icon: '🤝', name: 'eBGP & iBGP Specialist', fn: (s) => s.done.includes(3) && s.done.includes(4) },
  { id: 'c3', icon: '⚖️', name: 'Best-Path Strategist', fn: (s) => s.done.includes(6) && s.done.includes(7) },
  { id: 'c4', icon: '🏛️', name: 'IXP Peering Architect', fn: (s) => s.done.includes(9) && s.done.includes(10) },
  { id: 'c5', icon: '🔐', name: 'RPKI & FlowSpec Defender', fn: (s) => s.done.includes(12) },
  { id: 'c6', icon: '🩺', name: '3AM NOC Troubleshooter', fn: (s) => s.done.includes(13) },
  { id: 'c7', icon: '🌊', name: 'Global Subsea Architect', fn: (s) => s.done.includes(14) },
  { id: 'c8', icon: '👑', name: 'CCIE / JNCIE Grandmaster', fn: (s) => s.done.includes(15) },
];
