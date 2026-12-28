/**
 * BGP – The Autonomous Network (v3.0 Action-Sci-Fi Edition)
 * Three.js + UnrealBloomPass + RoomEnvironment PBR
 * Playable Exo-Suit ARIA-7 with Double-Jump Jetpack, Plasma Pulse Blaster [Q],
 * Hostile 3D BGP Anomaly Drones, Live Cable-Carry Tether [F], Gravity Jump Pads,
 * Camera Shake, Arena Purge Shockwaves, & Tactical Minimap Telemetry!
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const VENDOR_COLORS = {
  cisco: 0x00e5ff,
  junos: 0x10b981,
  huawei: 0xf59e0b,
  mikrotik: 0x38bdf8,
};

// ============================================================================
// PROCEDURAL HIGH-RES PBR TEXTURES
// ============================================================================

function makeHexDeckTextures() {
  const size = 1024;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  ctx.fillStyle = '#08101d';
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#707070';
  rctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const y = Math.random() * size;
    ctx.fillStyle = `rgba(148, 185, 225, ${0.015 + Math.random() * 0.025})`;
    ctx.fillRect(0, y, size, 1);
  }

  const r = 48;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < size / dy + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 ? dy * 0.5 : 0);
      const drawHex = (c, rad) => {
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k;
          const x = cx + Math.cos(ang) * rad;
          const y = cy + Math.sin(ang) * rad;
          if (k === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.closePath();
      };

      drawHex(ctx, r - 3);
      const shade = ((row * 7 + col * 13) & 3) * 3;
      ctx.fillStyle = `rgb(${10 + shade}, ${19 + shade}, ${34 + shade})`;
      ctx.fill();

      drawHex(ctx, r - 1);
      ctx.strokeStyle = '#03060c';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      drawHex(ctx, r - 5);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if ((row + col * 3) % 5 === 0) {
        drawHex(ctx, r - 14);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = 'rgba(0, 229, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      drawHex(rctx, r - 3);
      rctx.fillStyle = '#686868';
      rctx.fill();
      drawHex(rctx, r - 1);
      rctx.strokeStyle = '#d4d4d4';
      rctx.lineWidth = 3;
      rctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 5);
  return { map, roughnessMap };
}

function makeServerBladeTexture(accentHex = 0x00e5ff, isAttacker = false) {
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const accent = '#' + accentHex.toString(16).padStart(6, '0');

  ctx.fillStyle = '#070c16';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1b2b44';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  for (let i = 0; i < 10; i++) {
    const y = 18 + i * 48;
    ctx.fillStyle = '#0e1728';
    ctx.fillRect(16, y, w - 32, 40);
    ctx.strokeStyle = '#1e304d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, y, w - 32, 40);

    ctx.fillStyle = '#04080f';
    for (let vx = 26; vx < 126; vx += 8) ctx.fillRect(vx, y + 8, 4, 24);
    for (let px = 136; px < 196; px += 14) {
      ctx.fillStyle = '#03060c';
      ctx.fillRect(px, y + 11, 10, 18);
      ctx.fillStyle = isAttacker ? '#ff2e4c' : (i % 3 === 0 ? accent : '#10b981');
      ctx.fillRect(px + 2, y + 7, 6, 3);
    }
    ctx.fillStyle = isAttacker ? '#ff2e4c' : accent;
    ctx.fillRect(212, y + 10, 14, 6);
    ctx.fillStyle = isAttacker ? '#f59e0b' : (i % 2 === 0 ? '#10b981' : '#00e5ff');
    ctx.fillRect(212, y + 22, 14, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlanetTexture() {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#040b18');
  grad.addColorStop(0.5, '#07172e');
  grad.addColorStop(1, '#040b18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

  const blobs = [
    [180, 160, 110, 65], [270, 210, 75, 55], [295, 330, 65, 90],
    [510, 155, 95, 55], [530, 285, 78, 92], [690, 180, 145, 72],
    [775, 290, 82, 55], [840, 365, 62, 42],
  ];
  for (const [bx, by, rx, ry] of blobs) {
    const g = ctx.createRadialGradient(bx, by, 10, bx, by, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(14, 165, 233, 0.42)');
    g.addColorStop(0.7, 'rgba(0, 229, 255, 0.18)');
    g.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  const arcs = [
    [220, 175, 490, 155], [295, 290, 520, 275], [560, 165, 730, 185], [760, 240, 845, 355],
  ];
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.65)';
  ctx.lineWidth = 2;
  for (const [x1, y1, x2, y2] of arcs) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, Math.min(y1, y2) - 42, x2, y2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowSpriteTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

// ============================================================================
// SCI-FI 3D ACTION WORLD ENGINE
// ============================================================================

export class SciFiWorld {
  constructor(canvas, labelLayer, radarCanvas, callbacks = {}) {
    this.canvas = canvas;
    this.labelLayer = labelLayer;
    this.radarCanvas = radarCanvas;
    this.radarCtx = radarCanvas ? radarCanvas.getContext('2d') : null;
    this.cb = callbacks;

    this.sim = null;
    this.mission = null;
    this.selectedRid = null;
    this.flowSpecActive = false;
    this.bloomStrength = 0.42;
    this.camMode = '3rd';
    this.orbitYaw = 0.24;
    this.orbitPitch = 0.31;
    this.orbitDist = 14.2;
    this.orbitalZoom = 29;
    this.dragging = false;
    this.dragMoved = false;
    this.lastMouse = { x: 0, y: 0 };
    this.keys = new Set();
    this.shakeTime = 0;
    this.shakeAmp = 0;

    // Player ARIA-7 Action State
    this.player = {
      pos: new THREE.Vector3(0, 0, 10.6),
      vel: new THREE.Vector3(),
      yaw: Math.PI,
      vy: 0,
      onGround: true,
      jumpsLeft: 2,
      target: null,
      stride: 0,
      boosting: false,
      tetherTimer: 0,
      tetherEnd: new THREE.Vector3(),
      carryingCable: null, // { cableIdx, fromRid, toRid, anchorPos }
      blasterCooldown: 0,
      empCooldown: 0,
    };

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.routerNodes = new Map();
    this.linkMeshes = [];
    this.packets = [];
    this.dataCores = [];
    this.drones = []; // Hostile 3D BGP Anomaly / DDoS Drones!
    this.bolts = []; // ARIA-7 Plasma Blaster Bolts!
    this.jumpPads = [];
    this.particles = [];
    this.shockwaves = [];
    this.labelEls = new Map();
    this.cableLabelEls = new Map();
    this.nearestRouter = null;
    this.nearestBrokenCable = null;
    this.collectedCoreIds = new Set();
    this.droneRespawnTimer = 2.5;

    this.initRenderer();
    this.initEnvironment();
    this.initJumpPads();
    this.initPlayer();
    this.initWaypointAndTether();
    this.initEvents();
    this.animate();
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x02060f);
    this.scene.fog = new THREE.FogExp2(0x030814, 0.0085);

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(52, w / h, 0.15, 280);
    this.camera.position.set(0, 10, 22);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = envTex;
      this.scene.environmentIntensity = 0.32;
      pmrem.dispose();
    } catch {}

    try {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), this.bloomStrength, 0.42, 0.88);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
      this.bloomPass = null;
    }

    this.glowTex = makeGlowSpriteTexture();
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
  }

  initEnvironment() {
    const hemi = new THREE.HemisphereLight(0x52a8e8, 0x07101f, 0.65);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xcbe8ff, 1.15);
    sun.position.set(18, 28, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -26;
    sun.shadow.camera.right = 26;
    sun.shadow.camera.top = 26;
    sun.shadow.camera.bottom = -26;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x0ea5e9, 0.72);
    rim.position.set(-22, 12, -18);
    this.scene.add(rim);

    // 2,200 deep-space stars
    const starCount = 2200;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0x9be8ff),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xfde68a),
    ];
    for (let i = 0; i < starCount; i++) {
      const dist = 75 + Math.random() * 140;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = dist * Math.cos(phi);
      starPos[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);
      const col = palette[i % palette.length];
      starCol[i * 3] = col.r;
      starCol[i * 3 + 1] = col.g;
      starCol[i * 3 + 2] = col.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.75,
        map: this.glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.stars);

    // Giant rotating Holographic Planet below orbital platform
    this.planetGroup = new THREE.Group();
    this.planetGroup.position.set(0, -25.5, -4);
    const planetTex = makePlanetTexture();
    const planetSphere = new THREE.Mesh(
      new THREE.SphereGeometry(18.5, 48, 36),
      new THREE.MeshStandardMaterial({
        map: planetTex,
        emissiveMap: planetTex,
        emissive: new THREE.Color(0x1680b8),
        emissiveIntensity: 0.75,
        roughness: 0.65,
        metalness: 0.2,
      })
    );
    this.planetGroup.add(planetSphere);
    this.planetCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(19.3, 2),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.14 })
    );
    this.planetGroup.add(this.planetCage);
    const eqRing = new THREE.Mesh(
      new THREE.TorusGeometry(23.2, 0.08, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45 })
    );
    eqRing.rotation.x = Math.PI * 0.48;
    eqRing.rotation.y = 0.15;
    this.planetGroup.add(eqRing);
    this.scene.add(this.planetGroup);

    // Floating Octagonal Orbital Command Deck
    const { map: deckMap, roughnessMap: deckRough } = makeHexDeckTextures();
    this.deckGroup = new THREE.Group();
    const deckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(20.5, 21.8, 0.9, 8),
      new THREE.MeshStandardMaterial({
        map: deckMap,
        roughnessMap: deckRough,
        roughness: 0.62,
        metalness: 0.62,
      })
    );
    deckMesh.position.y = -0.45;
    deckMesh.receiveShadow = true;
    this.deckMesh = deckMesh;
    this.deckGroup.add(deckMesh);

    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(20.5, 0.11, 12, 8),
      new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        emissive: 0x00e5ff,
        emissiveIntensity: 1.45,
        roughness: 0.25,
        metalness: 0.8,
      })
    );
    rimRing.rotation.x = Math.PI / 2;
    rimRing.rotation.z = Math.PI / 8;
    rimRing.position.y = 0.03;
    this.deckGroup.add(rimRing);

    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(18.5, 9.5, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x0b1424, roughness: 0.55, metalness: 0.85 })
    );
    hull.position.y = -2.5;
    this.deckGroup.add(hull);

    // 4 Corner Orbital Telemetry Pylons
    this.pylonRings = [];
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x16243a, metalness: 0.85, roughness: 0.35 });
    const pylonGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.4,
    });
    for (let i = 0; i < 4; i++) {
      const ang = (Math.PI / 2) * i + Math.PI / 4;
      const pGroup = new THREE.Group();
      pGroup.position.set(Math.cos(ang) * 18.2, 0, Math.sin(ang) * 18.2);
      pGroup.lookAt(0, 0, 0);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 0.9), pylonMat);
      pillar.position.y = 3.1;
      pillar.castShadow = true;
      pGroup.add(pillar);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.4, 0.96), pylonGlowMat);
      strip.position.y = 3.1;
      pGroup.add(strip);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.055, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.72 })
      );
      ring.position.y = 6.7;
      pGroup.add(ring);
      this.pylonRings.push(ring);
      this.deckGroup.add(pGroup);
    }

    // Floating orbital motes
    const moteCount = 180;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = 2 + Math.random() * 18;
      motePos[i * 3] = Math.cos(a) * rad;
      motePos[i * 3 + 1] = 0.5 + Math.random() * 7.5;
      motePos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        size: 0.22,
        map: this.glowTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.motes);
    this.scene.add(this.deckGroup);

    this.topoGroup = new THREE.Group();
    this.scene.add(this.topoGroup);
    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);
  }

  initJumpPads() {
    // 4 Glowing Gravity Jump Pads around the deck for exhilarating vertical aerial mobility!
    const coords = [
      new THREE.Vector3(-13.8, 0.06, 0),
      new THREE.Vector3(13.8, 0.06, 0),
      new THREE.Vector3(0, 0.06, 14.2),
      new THREE.Vector3(0, 0.06, -13.6),
    ];
    for (const pos of coords) {
      const g = new THREE.Group();
      g.position.copy(pos);
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.3, 0.14, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f1f36, metalness: 0.85, roughness: 0.3 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.07, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00e5ff, emissiveIntensity: 2.0 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.09;
      const inner = new THREE.Mesh(
        new THREE.RingGeometry(0.35, 0.55, 18),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.25;
      g.add(base, ring, inner);
      this.deckGroup.add(g);
      this.jumpPads.push({ pos, inner, cooldown: 0 });
    }
  }

  initPlayer() {
    const g = new THREE.Group();
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x6b93bd, metalness: 0.65, roughness: 0.36 });
    const darkJointMat = new THREE.MeshStandardMaterial({ color: 0x0e1829, metalness: 0.8, roughness: 0.42 });
    const cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.75,
      roughness: 0.15,
    });

    const makeLeg = (sx) => {
      const hip = new THREE.Group();
      hip.position.set(sx, 0.92, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.32, 6, 12), darkJointMat);
      thigh.position.y = -0.22;
      thigh.castShadow = true;
      hip.add(thigh);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.26), armorMat);
      shin.position.y = -0.6;
      shin.castShadow = true;
      hip.add(shin);
      const bootGlow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.34), cyanGlowMat);
      bootGlow.position.set(0, -0.84, 0.04);
      hip.add(bootGlow);
      return hip;
    };
    this.legL = makeLeg(-0.2);
    this.legR = makeLeg(0.2);
    g.add(this.legL, this.legR);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.25, 0.76, 8), armorMat);
    torso.position.y = 1.32;
    torso.castShadow = true;
    g.add(torso);

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.34), darkJointMat);
    chestPlate.position.set(0, 1.4, 0.07);
    g.add(chestPlate);

    const arcCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), cyanGlowMat);
    arcCore.position.set(0, 1.42, 0.25);
    g.add(arcCore);

    // Dorsal Twin-Thruster Plasma Jetpack
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.26), darkJointMat);
    pack.position.set(0, 1.4, -0.28);
    pack.castShadow = true;
    g.add(pack);
    this.thrusterFlames = [];
    for (const sx of [-0.14, 0.14]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.2, 8), darkJointMat);
      nozzle.position.set(sx, 1.08, -0.3);
      g.add(nozzle);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.085, 0.52, 8),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.85 })
      );
      flame.rotation.x = Math.PI;
      flame.position.set(sx, 0.82, -0.3);
      g.add(flame);
      this.thrusterFlames.push(flame);
    }

    const makeArm = (sx, hasGauntlet) => {
      const sh = new THREE.Group();
      sh.position.set(sx, 1.62, 0);
      sh.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), armorMat));
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.44, 6, 10), darkJointMat);
      arm.position.y = -0.32;
      arm.castShadow = true;
      sh.add(arm);
      if (hasGauntlet) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 18), cyanGlowMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.54;
        sh.add(ring);
      }
      return sh;
    };
    this.armL = makeArm(-0.46, false);
    this.armR = makeArm(0.46, true);
    g.add(this.armL, this.armR);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 14), armorMat);
    helmet.position.y = 1.96;
    helmet.scale.set(0.96, 1.04, 1.05);
    helmet.castShadow = true;
    g.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.18), cyanGlowMat);
    visor.position.set(0, 1.97, 0.18);
    g.add(visor);

    const footHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 24),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    footHalo.rotation.x = -Math.PI / 2;
    footHalo.position.y = 0.04;
    g.add(footHalo);

    this.playerLight = new THREE.PointLight(0x00e5ff, 1.6, 8);
    this.playerLight.position.set(0, 1.7, 0.4);
    g.add(this.playerLight);

    g.position.copy(this.player.pos);
    this.playerGroup = g;
    this.scene.add(g);
  }

  initWaypointAndTether() {
    this.waypoint = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    this.waypoint.rotation.x = -Math.PI / 2;
    this.waypoint.position.y = 0.06;
    this.scene.add(this.waypoint);

    const beamGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 8, 1, true);
    beamGeo.translate(0, 0.5, 0);
    beamGeo.rotateX(Math.PI / 2);
    this.tetherBeam = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
    this.tetherBeam.visible = false;
    this.scene.add(this.tetherBeam);

    // Dynamic carried live fiber rope mesh (visible when ARIA-7 is physically carrying a fiber!)
    this.carryLineGeo = new THREE.BufferGeometry();
    this.carryLine = new THREE.Line(
      this.carryLineGeo,
      new THREE.LineBasicMaterial({ color: 0xfbbf24, linewidth: 2 })
    );
    this.carryLine.visible = false;
    this.scene.add(this.carryLine);
  }

  initEvents() {
    window.addEventListener('resize', () => this.onResize());

    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ' && this.player.jumpsLeft > 0) {
        e.preventDefault();
        this.player.vy = this.player.onGround ? 8.8 : 9.4;
        this.player.onGround = false;
        this.player.jumpsLeft -= 1;
        this.cb.onJetJump?.();
        this.spawnBurst(this.player.pos.clone().add(new THREE.Vector3(0, 0.4, 0)), 0x00f0ff, 14);
      }
      if (k === 'c') this.cycleCamera();
      if (k === 'q') this.firePlasmaPulse();
      if (k === 'e' && this.nearestRouter) this.cb.onInteractRouter?.(this.nearestRouter.id);
      if (k === 'f') this.handleFiberActionKey();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.dragMoved = false;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
      this.orbitYaw -= dx * 0.0055;
      this.orbitPitch = Math.max(0.14, Math.min(1.22, this.orbitPitch + dy * 0.0045));
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointerup', (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      if (!this.dragMoved && e.target === this.canvas) this.handleClick(e);
    });
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.camMode === 'orbital') {
        this.orbitalZoom = Math.max(18, Math.min(44, this.orbitalZoom + e.deltaY * 0.02));
      } else {
        this.orbitDist = Math.max(6.5, Math.min(24, this.orbitDist + e.deltaY * 0.012));
      }
    }, { passive: false });
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.setSize(w, h);
  }

  setBloomStrength(val) {
    this.bloomStrength = val;
    if (this.bloomPass) this.bloomPass.strength = val;
  }

  cycleCamera(forced = null) {
    const order = ['3rd', '1st', 'orbital'];
    this.camMode = forced || order[(order.indexOf(this.camMode) + 1) % order.length];
    this.playerGroup.visible = this.camMode !== '1st';
    this.cb.onCameraChange?.(this.camMode);
  }

  addShake(amp = 0.25, dur = 0.22) {
    this.shakeAmp = Math.max(this.shakeAmp, amp);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  mapCoord(x2d, y2d) {
    return new THREE.Vector3(((x2d - 400) / 290) * 11.5, 0, ((y2d - 210) / 140) * 6.8);
  }

  // ==========================================================================
  // PROJECTED 3D FLOATING SCORE / ACTION POPUPS
  // ==========================================================================

  spawnFloatingText(worldPos, text, color = '#00f0ff') {
    const proj = worldPos.clone().project(this.camera);
    if (proj.z > 1) return;
    const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
    const el = document.createElement('div');
    el.className = 'float-pop';
    el.textContent = text;
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    el.style.color = color;
    this.labelLayer.appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }

  // ==========================================================================
  // HOSTILE 3D BGP ANOMALY / DDOS DRONES + PLASMA PULSE BLASTER [Q]
  // ==========================================================================

  clearDrones() {
    for (const d of this.drones) this.fxGroup.remove(d.group);
    this.drones = [];
  }

  spawnAnomalyDrone(targetRid, kind = 'hijack') {
    const node = this.routerNodes.get(targetRid);
    if (!node) return;
    const g = new THREE.Group();
    const isDdos = kind === 'ddos';
    const col = isDdos ? 0xff2e4c : 0xf97316;

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 2.3,
        metalness: 0.4,
        roughness: 0.2,
      })
    );
    const blade = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.055, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: col, emissiveIntensity: 1.2 })
    );
    blade.rotation.x = Math.PI / 2;
    g.add(core, blade);

    const angle = Math.random() * Math.PI * 2;
    const radius = 2.8 + Math.random() * 2.2;
    g.position.set(
      node.pos.x + Math.cos(angle) * radius,
      2.6 + Math.random() * 1.4,
      node.pos.z + Math.sin(angle) * radius
    );
    g.userData = { droneRef: true };
    this.fxGroup.add(g);

    const drone = {
      group: g,
      core,
      blade,
      targetRid,
      center: node.pos.clone(),
      angle,
      radius,
      speed: 1.3 + Math.random() * 0.9,
      hp: isDdos ? 2 : 1,
      kind,
      attackTimer: 1.5 + Math.random() * 1.5,
    };
    g.userData.drone = drone;
    core.userData.drone = drone;
    blade.userData.drone = drone;
    this.drones.push(drone);
  }

  syncThreatDrones(desiredCount = 0) {
    if (!this.sim || desiredCount <= 0) {
      if (this.drones.length) this.purgeAllDrones();
      return;
    }
    const targets = Object.values(this.sim.routers).filter((r) => r.role !== 'attacker');
    if (!targets.length) return;
    while (this.drones.length < desiredCount) {
      const t = targets[Math.floor(Math.random() * targets.length)];
      this.spawnAnomalyDrone(t.id, this.mission?.ddosAlert ? 'ddos' : 'hijack');
    }
  }

  purgeAllDrones(showLabel = true) {
    if (!this.drones.length) return;
    let count = 0;
    for (const d of this.drones) {
      this.spawnBurst(d.group.position, 0x10b981, 18);
      this.spawnShockwave(d.group.position.clone().setY(0.25), 0x00f0ff, 5.2);
      if (showLabel && count < 3) {
        this.spawnFloatingText(d.group.position, 'PURGED!', '#10b981');
      }
      this.fxGroup.remove(d.group);
      count++;
    }
    this.drones = [];
    this.addShake(0.38, 0.35);
    this.cb.onArenaPurge?.(count);
  }

  firePlasmaPulse(specificDrone = null) {
    if (this.player.blasterCooldown > 0) return;
    this.player.blasterCooldown = 0.22;

    const start = this.player.pos.clone().add(new THREE.Vector3(0, 1.5, 0));
    let targetDrone = specificDrone;
    if (!targetDrone && this.drones.length) {
      let bestD = 26;
      for (const d of this.drones) {
        const dist = d.group.position.distanceTo(start);
        if (dist < bestD) { bestD = dist; targetDrone = d; }
      }
    }

    // Face target & fire high-speed cyan plasma bolt (or EMP Nova ring if no drones!)
    if (targetDrone) {
      const dir = targetDrone.group.position.clone().sub(start).normalize();
      this.player.yaw = Math.atan2(dir.x, dir.z);
      this.player.tetherTimer = 0.16;
      this.player.tetherEnd.copy(targetDrone.group.position);

      const bolt = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff })
      );
      bolt.position.copy(start);
      this.fxGroup.add(bolt);
      this.bolts.push({ mesh: bolt, target: targetDrone, vel: dir.multiplyScalar(32), life: 1.2 });
      this.cb.onFireBlaster?.();
    } else {
      // Cool EMP Pulse Nova around ARIA-7 even when no drones are active!
      this.spawnShockwave(this.player.pos.clone().setY(0.15), 0x00f0ff, 5.2);
      this.spawnBurst(start, 0x00e5ff, 14);
      this.addShake(0.15, 0.14);
      this.cb.onFireBlaster?.();
    }
  }

  // ==========================================================================
  // LIVE PHYSICAL CABLE-CARRY & SLAM-PLUG [F]
  // ==========================================================================

  handleFiberActionKey() {
    if (!this.sim) return;
    // If carrying a cable already, slam-plug it now!
    if (this.player.carryingCable) {
      this.triggerTetherRepair(this.player.carryingCable.cableIdx);
      this.player.carryingCable = null;
      this.carryLine.visible = false;
      return;
    }

    const brokenIdx = this.nearestBrokenCable ?? this.sim.links.findIndex((l) => l.plugged === false);
    if (brokenIdx === null || brokenIdx === -1) return;

    const lk = this.sim.links[brokenIdx];
    const nA = this.routerNodes.get(lk.from);
    const nB = this.routerNodes.get(lk.to);
    if (nA && nB) {
      const dA = this.player.pos.distanceTo(nA.pos);
      const dB = this.player.pos.distanceTo(nB.pos);
      // If standing close to one end, attach live cable to ARIA-7 to physically run to the other end!
      if (dA < 4.8 && dB > 4.8) {
        this.player.carryingCable = { cableIdx: brokenIdx, fromRid: lk.from, toRid: lk.to, anchorPos: nA.pos.clone().add(new THREE.Vector3(0, 1.5, 0)) };
        this.spawnBurst(this.player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xfbbf24, 16);
        this.spawnFloatingText(this.player.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), `CARRYING ${lk.label || 'FIBER'} → RUN TO ${nB.router.name}!`, '#fbbf24');
        this.cb.onPickupCable?.(lk, nB.router.name);
        return;
      }
      if (dB < 4.8 && dA > 4.8) {
        this.player.carryingCable = { cableIdx: brokenIdx, fromRid: lk.to, toRid: lk.from, anchorPos: nB.pos.clone().add(new THREE.Vector3(0, 1.5, 0)) };
        this.spawnBurst(this.player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xfbbf24, 16);
        this.spawnFloatingText(this.player.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), `CARRYING ${lk.label || 'FIBER'} → RUN TO ${nA.router.name}!`, '#fbbf24');
        this.cb.onPickupCable?.(lk, nA.router.name);
        return;
      }
    }
    // Otherwise fire the long-range Cyan Optical Tether laser directly!
    this.triggerTetherRepair(brokenIdx);
  }

  // ==========================================================================
  // BUILD / SYNC LIVE MISSION 3D TOPOLOGY
  // ==========================================================================

  loadMission(mission, sim, selectedRid, flowSpecActive = false, threatDrones = 0) {
    this.mission = mission;
    this.sim = sim;
    this.selectedRid = selectedRid;
    this.flowSpecActive = flowSpecActive;
    this.collectedCoreIds.clear();
    this.player.carryingCable = null;
    this.carryLine.visible = false;
    this.clearDrones();

    this.player.pos.set(0, 0, 10.6);
    this.player.target = null;
    this.player.yaw = Math.PI;
    this.player.vy = 0;
    this.player.onGround = true;
    this.player.jumpsLeft = 2;

    this.rebuildTopology(true);
    this.syncThreatDrones(threatDrones);
  }

  syncSim(sim, selectedRid, flowSpecActive = false, threatDrones = 0) {
    this.sim = sim;
    this.selectedRid = selectedRid;
    const prevFs = this.flowSpecActive;
    this.flowSpecActive = flowSpecActive;
    this.rebuildTopology(false);
    this.syncThreatDrones(threatDrones);
    if (flowSpecActive && !prevFs) {
      this.addShake(0.32, 0.3);
      for (const node of this.routerNodes.values()) {
        if (node.router.role === 'scrubber') {
          this.spawnShockwave(node.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x10b981, 6.8);
          this.spawnBurst(node.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), 0x00f0ff, 28);
          this.spawnFloatingText(node.pos.clone().add(new THREE.Vector3(0, 3.6, 0)), 'SHIELD ONLINE!', '#10b981');
        }
      }
    }
  }

  clearGroup(group) {
    while (group.children.length) group.remove(group.children[0]);
  }

  rebuildTopology(spawnCores = false) {
    if (!this.sim) return;
    this.clearGroup(this.topoGroup);
    this.routerNodes.clear();
    this.linkMeshes = [];
    this.packets = [];

    // Preserve floating popups while rebuilding static tags
    this.labelLayer.querySelectorAll('.world-tag').forEach((n) => n.remove());
    this.labelEls.clear();
    this.cableLabelEls.clear();

    const routers = Object.values(this.sim.routers);

    // 1. Hexagonal AS Citadel Platforms
    const asGroups = {};
    for (const r of routers) (asGroups[r.asn] ||= []).push(r);
    for (const list of Object.values(asGroups)) {
      const pts = list.map((r) => this.mapCoord(r.x, r.y));
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
      const cz = pts.reduce((s, p) => s + p.z, 0) / pts.length;
      let maxR = 2.6;
      for (const p of pts) maxR = Math.max(maxR, Math.hypot(p.x - cx, p.z - cz) + 2.3);

      const isAttacker = list.some((r) => r.role === 'attacker');
      const isRs = list.some((r) => r.role === 'rs');
      const rimCol = isAttacker ? 0xff2e4c : isRs ? 0x10b981 : 0x00e5ff;

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(maxR, maxR * 1.07, 0.24, 6),
        new THREE.MeshStandardMaterial({ color: isAttacker ? 0x220912 : 0x0d1a2e, metalness: 0.8, roughness: 0.34 })
      );
      pad.position.set(cx, 0.12, cz);
      pad.receiveShadow = true;
      this.topoGroup.add(pad);

      const padRing = new THREE.Mesh(
        new THREE.TorusGeometry(maxR + 0.04, 0.06, 8, 6),
        new THREE.MeshStandardMaterial({ color: rimCol, emissive: rimCol, emissiveIntensity: 1.7 })
      );
      padRing.rotation.x = Math.PI / 2;
      padRing.position.set(cx, 0.26, cz);
      this.topoGroup.add(padRing);
    }

    // 2. Multi-Vendor Sci-Fi Router Monoliths
    for (const r of routers) {
      const pos = this.mapCoord(r.x, r.y);
      const isSelected = r.id === this.selectedRid;
      const isAttacker = r.role === 'attacker';
      const isRR = r.role === 'rr';
      const isRS = r.role === 'rs';
      const isScrubber = r.role === 'scrubber';
      const allUp = r.neighbors.length > 0 && r.neighbors.every((n) => n.fsmState === 'Established');
      const vendorCol = isAttacker ? 0xff2e4c : (VENDOR_COLORS[r.vendor] || 0x00e5ff);
      const statusCol = isAttacker ? 0xff2e4c : isSelected ? 0xf59e0b : allUp ? 0x10b981 : 0x00e5ff;

      const rGroup = new THREE.Group();
      rGroup.position.set(pos.x, 0.24, pos.z);

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.32, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0x122036, metalness: 0.82, roughness: 0.32 })
      );
      plinth.position.y = 0.15;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      plinth.userData = { routerId: r.id };
      rGroup.add(plinth);

      const baseRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.24, 0.065, 10, 32),
        new THREE.MeshStandardMaterial({ color: statusCol, emissive: statusCol, emissiveIntensity: isSelected ? 2.6 : 1.7 })
      );
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = 0.31;
      rGroup.add(baseRing);

      const bladeTex = makeServerBladeTexture(vendorCol, isAttacker);
      const sideMat = new THREE.MeshStandardMaterial({ color: isAttacker ? 0x260c14 : 0x101c30, metalness: 0.85, roughness: 0.3 });
      const faceMat = new THREE.MeshStandardMaterial({
        map: bladeTex,
        emissiveMap: bladeTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.78,
        metalness: 0.45,
        roughness: 0.38,
      });
      const height = isRR || isRS ? 3.35 : 2.85;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.36, height, 1.12),
        [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
      );
      body.position.y = 0.3 + height / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { routerId: r.id };
      rGroup.add(body);

      const stripMat = new THREE.MeshStandardMaterial({ color: vendorCol, emissive: vendorCol, emissiveIntensity: 1.9 });
      for (const sx of [-0.69, 0.69]) {
        for (const sz of [-0.57, 0.57]) {
          const corner = new THREE.Mesh(new THREE.BoxGeometry(0.06, height - 0.12, 0.06), stripMat);
          corner.position.set(sx, 0.3 + height / 2, sz);
          rGroup.add(corner);
        }
      }

      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({ color: statusCol, emissive: statusCol, emissiveIntensity: 2.3, roughness: 0.15 })
      );
      crystal.position.y = height + 0.95;
      rGroup.add(crystal);

      let spinnerA = null;
      let spinnerB = null;
      if (isRR || isRS) {
        const ringCol = isRS ? 0x10b981 : 0x00e5ff;
        const rMat = new THREE.MeshStandardMaterial({ color: ringCol, emissive: ringCol, emissiveIntensity: 1.9 });
        spinnerA = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.045, 10, 36), rMat);
        spinnerA.position.y = height + 0.95;
        rGroup.add(spinnerA);
        spinnerB = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.038, 10, 32), rMat);
        spinnerB.position.y = height + 0.95;
        spinnerB.rotation.x = Math.PI / 2;
        rGroup.add(spinnerB);
      }

      let shieldDome = null;
      if (isScrubber && this.flowSpecActive) {
        const sGroup = new THREE.Group();
        sGroup.position.y = 1.6;
        const wire = new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.65, 2),
          new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending })
        );
        const shell = new THREE.Mesh(
          new THREE.SphereGeometry(2.58, 28, 20),
          new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
        );
        sGroup.add(wire, shell);
        rGroup.add(sGroup);
        shieldDome = sGroup;
      }

      if (isSelected) {
        const selRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.62, 0.05, 8, 40),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 })
        );
        selRing.rotation.x = Math.PI / 2;
        selRing.position.y = 0.06;
        rGroup.add(selRing);
      }

      const pt = new THREE.PointLight(statusCol, isAttacker ? 2.4 : 1.3, 8.5);
      pt.position.y = height + 0.8;
      rGroup.add(pt);

      this.topoGroup.add(rGroup);
      this.routerNodes.set(r.id, { id: r.id, router: r, pos, group: rGroup, crystal, spinnerA, spinnerB, shieldDome, height });

      const el = document.createElement('div');
      el.className = `world-tag ${isSelected ? 'selected' : ''} ${isAttacker ? 'attacker' : ''} ${allUp ? 'up' : ''}`;
      el.innerHTML = `<span class="wt-dot"></span><span class="wt-name">${r.name}</span><span class="wt-meta">AS${r.asn}</span>`;
      el.onclick = () => this.cb.onInteractRouter?.(r.id);
      this.labelLayer.appendChild(el);
      this.labelEls.set(r.id, el);
    }

    // 3. Best-Path Trace Edges
    const traceEdges = new Set();
    if (this.mission?.trace) {
      const tr = this.sim.trace(this.mission.trace.from, this.mission.trace.ip);
      for (let i = 0; i < tr.hops.length - 1; i++) {
        const a = tr.hops[i].routerId;
        const b = tr.hops[i + 1].routerId;
        traceEdges.add(`${a}|${b}`);
        traceEdges.add(`${b}|${a}`);
      }
    }

    // 4. Curved 3D Fiber-Optic Energy Bridges
    this.sim.links.forEach((lk, idx) => {
      const na = this.routerNodes.get(lk.from);
      const nb = this.routerNodes.get(lk.to);
      if (!na || !nb) return;

      const pA = na.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
      const pB = nb.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
      const mid = pA.clone().lerp(pB, 0.5);
      mid.y += Math.max(1.2, pA.distanceTo(pB) * 0.22);

      const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
      const plugged = lk.plugged !== false;
      const isTrace = plugged && traceEdges.has(`${lk.from}|${lk.to}`);
      const isDdosLink = plugged && this.mission?.ddosAlert && (na.router.role === 'attacker' || nb.router.role === 'attacker');

      const nA = na.router.neighbors.find((n) => n.peerRouterId === lk.to);
      const nB = nb.router.neighbors.find((n) => n.peerRouterId === lk.from);
      const bgpUp = plugged && nA?.fsmState === 'Established' && nB?.fsmState === 'Established';

      let tubeColor = 0x00e5ff;
      let emissiveIntensity = 1.4;
      if (!plugged) { tubeColor = 0x475569; emissiveIntensity = 0.2; }
      else if (isDdosLink) { tubeColor = 0xff2e4c; emissiveIntensity = 2.1; }
      else if (isTrace) { tubeColor = 0xf59e0b; emissiveIntensity = 2.4; }
      else if (bgpUp) { tubeColor = 0x10b981; emissiveIntensity = 1.7; }
      else { tubeColor = 0xf97316; emissiveIntensity = 1.0; }

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, isTrace ? 0.11 : 0.07, 8, false),
        new THREE.MeshStandardMaterial({
          color: tubeColor,
          emissive: tubeColor,
          emissiveIntensity,
          transparent: !plugged,
          opacity: plugged ? 0.95 : 0.35,
        })
      );
      this.topoGroup.add(tube);

      let brokenBeacon = null;
      if (!plugged) {
        brokenBeacon = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.06, 10, 24),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 2.3 })
        );
        brokenBeacon.position.copy(mid);
        this.topoGroup.add(brokenBeacon);

        const cEl = document.createElement('div');
        cEl.className = 'world-tag cable-broken';
        cEl.innerHTML = `⚡ SEVERED ${lk.label || 'FIBER'} · <strong>[F] TETHER</strong>`;
        cEl.onclick = () => this.triggerTetherRepair(idx);
        this.labelLayer.appendChild(cEl);
        this.cableLabelEls.set(idx, { el: cEl, pos: mid.clone() });
      }

      this.linkMeshes.push({ idx, lk, curve, mid, plugged, isTrace, isDdosLink, bgpUp, brokenBeacon });

      if (plugged) {
        const count = isDdosLink ? 7 : isTrace ? 5 : bgpUp ? 3 : 1;
        for (let k = 0; k < count; k++) {
          const fromAttacker = isDdosLink && nb.router.role === 'attacker';
          const col = isDdosLink ? 0xff2e4c : isTrace ? 0xfbbf24 : bgpUp ? 0x00f0ff : 0xf97316;
          const orb = new THREE.Mesh(
            isDdosLink ? new THREE.OctahedronGeometry(0.22, 0) : new THREE.SphereGeometry(isTrace ? 0.2 : 0.14, 10, 10),
            new THREE.MeshBasicMaterial({ color: col })
          );
          this.topoGroup.add(orb);
          this.packets.push({
            mesh: orb,
            curve,
            t: k / count,
            speed: isDdosLink ? 0.85 : isTrace ? 0.62 : bgpUp ? 0.36 : 0.18,
            dir: isDdosLink ? (fromAttacker ? -1 : 1) : (k % 2 === 0 ? 1 : -1),
            isDdos: isDdosLink,
            shieldTargetPos: fromAttacker ? pA : pB,
          });
        }
      }
    });

    // 5. Collectible Golden 3D Data Cores (+50 XP)
    if (spawnCores) {
      this.dataCores = [];
      const spots = [
        new THREE.Vector3(-11.8, 1.35, 7.2),
        new THREE.Vector3(11.8, 1.35, 7.2),
        new THREE.Vector3(0, 1.35, -10.5),
      ];
      spots.forEach((sp, i) => {
        const cid = `${this.mission?.num || 1}-core-${i}`;
        if (this.collectedCoreIds.has(cid)) return;
        const cg = new THREE.Group();
        cg.position.copy(sp);
        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.45, 0),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 2.1, metalness: 0.6, roughness: 0.18 })
        );
        const orbit = new THREE.Mesh(
          new THREE.TorusGeometry(0.72, 0.04, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.8 })
        );
        cg.add(gem, orbit);
        this.topoGroup.add(cg);
        this.dataCores.push({ id: cid, group: cg, gem, orbit, basePos: sp.clone(), collected: false });
      });
    } else {
      for (const core of this.dataCores) {
        if (!core.collected) this.topoGroup.add(core.group);
      }
    }
  }

  // ==========================================================================
  // CLICK INTERACTION (Shoot Drone, Select/Open Router, or Walk Deck!)
  // ==========================================================================

  handleClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);

    // 1. Click a Rogue Drone directly to blast it with Plasma Pulse!
    const fxHits = this.raycaster.intersectObjects(this.fxGroup.children, true);
    for (const h of fxHits) {
      if (h.object.userData?.drone) {
        this.firePlasmaPulse(h.object.userData.drone);
        return;
      }
    }

    // 2. Click a Router Monolith to select + auto-sprint there
    const routerHits = this.raycaster.intersectObjects(this.topoGroup.children, true);
    for (const h of routerHits) {
      if (h.object.userData?.routerId) {
        const rid = h.object.userData.routerId;
        this.cb.onSelectRouter?.(rid);
        const node = this.routerNodes.get(rid);
        if (node) {
          const dir = this.player.pos.clone().sub(node.pos).setY(0).normalize();
          if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
          this.setMoveTarget(node.pos.clone().add(dir.multiplyScalar(2.6)));
        }
        return;
      }
    }

    // 3. Click Orbital Deck to auto-run ARIA-7
    const deckHits = this.raycaster.intersectObject(this.deckMesh);
    if (deckHits.length) {
      const pt = deckHits[0].point;
      if (Math.hypot(pt.x, pt.z) < 18.8) this.setMoveTarget(new THREE.Vector3(pt.x, 0, pt.z));
    }
  }

  setMoveTarget(vec3) {
    this.player.target = vec3.clone();
    this.waypoint.position.set(vec3.x, 0.06, vec3.z);
    this.waypoint.material.opacity = 0.9;
  }

  triggerTetherRepair(cableIdx) {
    const entry = this.linkMeshes.find((x) => x.idx === cableIdx);
    if (!entry) return;
    this.player.tetherTimer = 0.85;
    this.player.tetherEnd.copy(entry.mid);
    const dx = entry.mid.x - this.player.pos.x;
    const dz = entry.mid.z - this.player.pos.z;
    this.player.yaw = Math.atan2(dx, dz);
    this.spawnBurst(entry.mid, 0x00f0ff, 30);
    this.spawnShockwave(entry.mid, 0x10b981, 5.4);
    this.spawnFloatingText(entry.mid, '⚡ TETHER SLAM +150 XP!', '#10b981');
    this.addShake(0.32, 0.28);
    this.cb.onRepairCable?.(cableIdx);
  }

  spawnBurst(pos, hex, count = 14) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09 + Math.random() * 0.08, 0),
        new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1 })
      );
      m.position.copy(pos);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 7.2, 1.4 + Math.random() * 5.0, (Math.random() - 0.5) * 7.2),
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
      });
    }
  }

  spawnShockwave(pos, hex, maxScale = 5.5) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.68, 32),
      new THREE.MeshBasicMaterial({
        color: hex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      })
    );
    ring.position.copy(pos);
    ring.rotation.x = -Math.PI / 2;
    this.scene.add(ring);
    this.shockwaves.push({ mesh: ring, life: 0.72, maxLife: 0.72, maxScale });
  }

  // ==========================================================================
  // 60FPS ACTION GAME LOOP
  // ==========================================================================

  updatePlayer(dt) {
    const p = this.player;
    p.blasterCooldown = Math.max(0, p.blasterCooldown - dt);
    p.empCooldown = Math.max(0, p.empCooldown - dt);

    const forward = new THREE.Vector3(-Math.sin(this.orbitYaw), 0, -Math.cos(this.orbitYaw));
    const right = new THREE.Vector3(Math.cos(this.orbitYaw), 0, -Math.sin(this.orbitYaw));
    const move = new THREE.Vector3();

    if (this.keys.has('w') || this.keys.has('arrowup')) move.add(forward);
    if (this.keys.has('s') || this.keys.has('arrowdown')) move.sub(forward);
    if (this.keys.has('d') || this.keys.has('arrowright')) move.add(right);
    if (this.keys.has('a') || this.keys.has('arrowleft')) move.sub(right);

    const boosting = this.keys.has('shift');
    p.boosting = boosting;
    const speed = boosting ? 13.8 : 7.6;

    if (move.lengthSq() > 0.001) {
      move.normalize();
      p.target = null;
      this.waypoint.material.opacity = 0;
      p.vel.lerp(move.multiplyScalar(speed), Math.min(1, dt * 12));
    } else if (p.target) {
      const to = p.target.clone().sub(p.pos).setY(0);
      const dist = to.length();
      if (dist < 0.35) {
        p.target = null;
        this.waypoint.material.opacity = 0;
        p.vel.lerp(new THREE.Vector3(), Math.min(1, dt * 12));
      } else {
        to.normalize().multiplyScalar(speed * 0.94);
        p.vel.lerp(to, Math.min(1, dt * 10));
      }
    } else {
      p.vel.lerp(new THREE.Vector3(), Math.min(1, dt * 12));
    }

    p.pos.x += p.vel.x * dt;
    p.pos.z += p.vel.z * dt;

    const rDeck = Math.hypot(p.pos.x, p.pos.z);
    if (rDeck > 18.7) {
      p.pos.x = (p.pos.x / rDeck) * 18.7;
      p.pos.z = (p.pos.z / rDeck) * 18.7;
    }

    // Gravity Jump Pads!
    for (const jp of this.jumpPads) {
      jp.cooldown = Math.max(0, jp.cooldown - dt);
      jp.inner.position.y = 0.25 + ((this.elapsed * 1.6) % 0.65);
      jp.inner.material.opacity = 1 - ((this.elapsed * 1.6) % 0.65) / 0.65;
      if (jp.cooldown <= 0 && Math.hypot(p.pos.x - jp.pos.x, p.pos.z - jp.pos.z) < 1.3 && p.pos.y < 0.8) {
        jp.cooldown = 1.2;
        p.vy = 14.5;
        p.onGround = false;
        p.jumpsLeft = 1;
        this.spawnShockwave(jp.pos.clone().setY(0.18), 0x00f0ff, 4.5);
        this.spawnBurst(jp.pos.clone().setY(0.4), 0x00f0ff, 22);
        this.spawnFloatingText(jp.pos.clone().setY(1.8), '🚀 GRAV-LAUNCH!', '#00f0ff');
        this.addShake(0.22, 0.2);
        this.cb.onJumpPad?.();
      }
    }

    if (!p.onGround || p.vy > 0) {
      p.pos.y += p.vy * dt;
      p.vy -= 21.0 * dt;
      if (p.pos.y <= 0) {
        p.pos.y = 0;
        p.vy = 0;
        p.onGround = true;
        p.jumpsLeft = 2;
      }
    }

    const horizSpeed = Math.hypot(p.vel.x, p.vel.z);
    if (horizSpeed > 0.25) {
      const targetYaw = Math.atan2(p.vel.x, p.vel.z);
      let diff = targetYaw - p.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.yaw += diff * Math.min(1, dt * 14);
      p.stride += dt * horizSpeed * 1.45;
    }

    const swing = horizSpeed > 0.25 && p.onGround ? Math.sin(p.stride) * 0.62 : 0;
    this.legL.rotation.x = swing;
    this.legR.rotation.x = -swing;
    this.armL.rotation.x = -swing * 0.7;
    this.armR.rotation.x = p.tetherTimer > 0 || p.carryingCable ? -1.35 : swing * 0.7;

    const thrustActive = boosting || !p.onGround || horizSpeed > 5.5;
    for (const fl of this.thrusterFlames) {
      const s = thrustActive ? 0.9 + Math.random() * 0.7 : 0.25 + Math.sin(this.elapsed * 8) * 0.08;
      fl.scale.set(1, s, 1);
      fl.material.opacity = thrustActive ? 0.92 : 0.35;
    }
    if ((boosting && horizSpeed > 2) || !p.onGround) {
      if (Math.random() < 0.5) {
        const back = new THREE.Vector3(-Math.sin(p.yaw) * 0.35, 0.9, -Math.cos(p.yaw) * 0.35);
        this.spawnBurst(p.pos.clone().add(back), 0x00e5ff, 1);
      }
    }

    this.playerGroup.position.copy(p.pos);
    this.playerGroup.rotation.y = p.yaw;

    // Live carried fiber auto-slam when ARIA-7 reaches the destination router!
    if (p.carryingCable) {
      const destNode = this.routerNodes.get(p.carryingCable.toRid);
      const handPos = p.pos.clone().add(new THREE.Vector3(Math.sin(p.yaw) * 0.5, 1.45, Math.cos(p.yaw) * 0.5));
      const mid = p.carryingCable.anchorPos.clone().lerp(handPos, 0.5);
      mid.y += 1.4;
      const pts = new THREE.QuadraticBezierCurve3(p.carryingCable.anchorPos, mid, handPos).getPoints(18);
      this.carryLineGeo.setFromPoints(pts);
      this.carryLine.visible = true;
      if (destNode && Math.hypot(p.pos.x - destNode.pos.x, p.pos.z - destNode.pos.z) < 3.4) {
        const idx = p.carryingCable.cableIdx;
        p.carryingCable = null;
        this.carryLine.visible = false;
        this.triggerTetherRepair(idx);
      }
    } else {
      this.carryLine.visible = false;
    }

    // Tether / Blaster beam visual
    if (p.tetherTimer > 0) {
      p.tetherTimer -= dt;
      const start = p.pos.clone().add(new THREE.Vector3(Math.sin(p.yaw) * 0.55, 1.45, Math.cos(p.yaw) * 0.55));
      const dist = start.distanceTo(p.tetherEnd);
      this.tetherBeam.visible = true;
      this.tetherBeam.position.copy(start);
      this.tetherBeam.lookAt(p.tetherEnd);
      this.tetherBeam.scale.set(1 + Math.sin(this.elapsed * 45) * 0.3, 1, dist);
      this.tetherBeam.material.opacity = Math.min(1, p.tetherTimer * 2.2);
    } else {
      this.tetherBeam.visible = false;
    }

    // Collect Golden 3D Data Cores (+50 XP)
    for (const core of this.dataCores) {
      if (core.collected) continue;
      core.gem.rotation.y += dt * 2.4;
      core.orbit.rotation.x += dt * 1.9;
      core.orbit.rotation.z += dt * 1.4;
      core.group.position.y = core.basePos.y + Math.sin(this.elapsed * 2.8 + core.basePos.x) * 0.24;
      if (p.pos.distanceTo(core.group.position) < 2.35) {
        core.collected = true;
        this.collectedCoreIds.add(core.id);
        this.topoGroup.remove(core.group);
        this.spawnBurst(core.group.position, 0xfbbf24, 24);
        this.spawnShockwave(core.group.position.clone().setY(0.1), 0xfbbf24, 3.8);
        this.spawnFloatingText(core.group.position, '+50 DATA CORE!', '#fbbf24');
        this.cb.onCollectCore?.(50);
      }
    }

    // Proximity checks
    let bestR = null;
    let bestD = 5.4;
    for (const node of this.routerNodes.values()) {
      const d = Math.hypot(p.pos.x - node.pos.x, p.pos.z - node.pos.z);
      if (d < bestD) { bestD = d; bestR = node.router; }
    }
    this.nearestRouter = bestR;

    let brokenIdx = null;
    let bestCD = 99;
    for (const lm of this.linkMeshes) {
      if (!lm.plugged) {
        const d = Math.hypot(p.pos.x - lm.mid.x, p.pos.z - lm.mid.z);
        if (d < bestCD) { bestCD = d; brokenIdx = lm.idx; }
      }
    }
    this.nearestBrokenCable = brokenIdx;
    this.cb.onProximity?.({
      router: bestR,
      brokenCableIdx: brokenIdx,
      carryingCable: Boolean(p.carryingCable),
      droneCount: this.drones.length,
    });
  }

  updateDronesAndBolts(dt) {
    // Orbiting Hostile Drones
    for (const d of this.drones) {
      d.angle += dt * d.speed;
      d.group.position.x = d.center.x + Math.cos(d.angle) * d.radius;
      d.group.position.z = d.center.z + Math.sin(d.angle) * d.radius;
      d.group.position.y = 2.6 + Math.sin(this.elapsed * 3.4 + d.angle) * 0.45;
      d.core.rotation.y += dt * 4.0;
      d.blade.rotation.z -= dt * 6.5;

      d.attackTimer -= dt;
      if (d.attackTimer <= 0) {
        d.attackTimer = 2.2 + Math.random() * 1.4;
        this.spawnBurst(d.group.position, d.kind === 'ddos' ? 0xff2e4c : 0xf97316, 4);
        this.cb.onDroneStrike?.(d.kind);
      }
    }

    // ARIA-7 Plasma Bolts homing on drones!
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.life -= dt;
      if (b.life <= 0 || !this.drones.includes(b.target)) {
        this.fxGroup.remove(b.mesh);
        this.bolts.splice(i, 1);
        continue;
      }
      const to = b.target.group.position.clone().sub(b.mesh.position);
      const dist = to.length();
      if (dist < 0.85) {
        b.target.hp -= 1;
        this.spawnBurst(b.target.group.position, 0x00f0ff, 12);
        this.fxGroup.remove(b.mesh);
        this.bolts.splice(i, 1);
        if (b.target.hp <= 0) {
          const pos = b.target.group.position.clone();
          this.spawnBurst(pos, 0xff2e4c, 22);
          this.spawnShockwave(pos.clone().setY(0.2), 0x00f0ff, 3.8);
          this.addShake(0.24, 0.2);
          this.fxGroup.remove(b.target.group);
          this.drones = this.drones.filter((x) => x !== b.target);
          this.cb.onDroneDestroyed?.(pos);
        }
      } else {
        b.mesh.position.addScaledVector(to.normalize(), 34 * dt);
      }
    }
  }

  updateCamera(dt) {
    const p = this.player;
    const desiredPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    if (this.camMode === '1st') {
      desiredPos.set(p.pos.x, p.pos.y + 1.95, p.pos.z);
      lookTarget.set(
        p.pos.x - Math.sin(this.orbitYaw) * 8,
        p.pos.y + 1.95 - Math.sin(this.orbitPitch - 0.32) * 5,
        p.pos.z - Math.cos(this.orbitYaw) * 8
      );
      this.camera.position.lerp(desiredPos, Math.min(1, dt * 16));
    } else if (this.camMode === 'orbital') {
      desiredPos.set(
        Math.sin(this.orbitYaw) * this.orbitalZoom * Math.cos(0.72),
        this.orbitalZoom * Math.sin(0.72),
        Math.cos(this.orbitYaw) * this.orbitalZoom * Math.cos(0.72)
      );
      lookTarget.set(0, 0.5, 0);
      this.camera.position.lerp(desiredPos, Math.min(1, dt * 6));
    } else {
      const dist = this.orbitDist + (p.boosting ? 1.5 : 0);
      desiredPos.set(
        p.pos.x + Math.sin(this.orbitYaw) * dist * Math.cos(this.orbitPitch),
        p.pos.y + 2.2 + Math.sin(this.orbitPitch) * dist,
        p.pos.z + Math.cos(this.orbitYaw) * dist * Math.cos(this.orbitPitch)
      );
      lookTarget.set(p.pos.x, p.pos.y + 1.85, p.pos.z);
      this.camera.position.lerp(desiredPos, Math.min(1, dt * 7.5));
    }

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const a = this.shakeAmp * Math.min(1, this.shakeTime * 4);
      this.camera.position.x += (Math.random() - 0.5) * a;
      this.camera.position.y += (Math.random() - 0.5) * a;
    } else {
      this.shakeAmp = 0;
    }
    this.camera.lookAt(lookTarget);
  }

  updateWorldFX(dt) {
    this.stars.rotation.y += dt * 0.008;
    this.planetGroup.rotation.y += dt * 0.032;
    this.planetCage.rotation.y -= dt * 0.048;
    this.motes.rotation.y += dt * 0.02;

    for (let i = 0; i < this.pylonRings.length; i++) {
      this.pylonRings[i].rotation.y += dt * (0.9 + i * 0.12);
      this.pylonRings[i].rotation.x = Math.sin(this.elapsed + i) * 0.4;
    }

    for (const node of this.routerNodes.values()) {
      node.crystal.rotation.y += dt * 1.9;
      node.crystal.position.y = node.height + 0.95 + Math.sin(this.elapsed * 2.5 + node.pos.x) * 0.16;
      if (node.spinnerA) { node.spinnerA.rotation.y += dt * 1.6; node.spinnerA.rotation.x += dt * 0.7; }
      if (node.spinnerB) { node.spinnerB.rotation.z -= dt * 2.1; node.spinnerB.rotation.y += dt * 0.9; }
      if (node.shieldDome) {
        node.shieldDome.rotation.y += dt * 0.55;
        node.shieldDome.rotation.x += dt * 0.25;
        node.shieldDome.scale.setScalar(1 + Math.sin(this.elapsed * 4.2) * 0.028);
      }
    }

    for (const lm of this.linkMeshes) {
      if (lm.brokenBeacon) {
        lm.brokenBeacon.rotation.y += dt * 2.5;
        lm.brokenBeacon.rotation.x += dt * 1.4;
        if (Math.random() < 0.2) this.spawnBurst(lm.mid, 0xf59e0b, 1);
      }
    }

    for (const pk of this.packets) {
      pk.t += dt * pk.speed * pk.dir;
      if (pk.t > 1) pk.t -= 1;
      if (pk.t < 0) pk.t += 1;
      const pt = pk.curve.getPoint(pk.t);
      if (pk.isDdos && this.flowSpecActive && pt.distanceTo(pk.shieldTargetPos) < 2.85) {
        this.spawnBurst(pt, 0x00f0ff, 5);
        pk.t = pk.dir > 0 ? 0.02 : 0.98;
        continue;
      }
      pk.mesh.position.copy(pt);
      if (pk.isDdos) pk.mesh.rotation.x += dt * 8;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pr = this.particles[i];
      pr.life -= dt;
      if (pr.life <= 0) { this.scene.remove(pr.mesh); this.particles.splice(i, 1); }
      else {
        pr.mesh.position.addScaledVector(pr.vel, dt);
        pr.vel.y -= 7.5 * dt;
        pr.mesh.material.opacity = pr.life / pr.maxLife;
        pr.mesh.scale.setScalar(0.3 + 0.7 * (pr.life / pr.maxLife));
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) { this.scene.remove(sw.mesh); this.shockwaves.splice(i, 1); }
      else {
        const prog = 1 - sw.life / sw.maxLife;
        sw.mesh.scale.setScalar(1 + prog * sw.maxScale);
        sw.mesh.material.opacity = (1 - prog) * 0.9;
      }
    }

    if (this.waypoint.material.opacity > 0) this.waypoint.rotation.z += dt * 2.4;
  }

  updateLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const proj = new THREE.Vector3();

    for (const [rid, el] of this.labelEls.entries()) {
      const node = this.routerNodes.get(rid);
      if (!node) continue;
      proj.set(node.pos.x, node.height + 1.85, node.pos.z);
      proj.project(this.camera);
      if (proj.z > 1) el.style.display = 'none';
      else {
        el.style.display = 'flex';
        const sx = (proj.x * 0.5 + 0.5) * w;
        const sy = (-proj.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.classList.toggle('near', this.nearestRouter?.id === rid);
      }
    }

    for (const { el, pos } of this.cableLabelEls.values()) {
      proj.copy(pos).add(new THREE.Vector3(0, 1.0, 0));
      proj.project(this.camera);
      if (proj.z > 1) el.style.display = 'none';
      else {
        el.style.display = 'flex';
        const sx = (proj.x * 0.5 + 0.5) * w;
        const sy = (-proj.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }
  }

  drawRadar() {
    const ctx = this.radarCtx;
    if (!ctx || !this.radarCanvas) return;
    const s = this.radarCanvas.width;
    const mid = s / 2;
    const scale = (mid - 10) / 21;

    ctx.clearRect(0, 0, s, s);
    // Circular tactical sweep background
    ctx.fillStyle = 'rgba(4, 12, 24, 0.85)';
    ctx.beginPath(); ctx.arc(mid, mid, mid - 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Concentric rings
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
    ctx.lineWidth = 1;
    for (const r of [mid * 0.35, mid * 0.68]) {
      ctx.beginPath(); ctx.arc(mid, mid, r, 0, Math.PI * 2); ctx.stroke();
    }

    // Radar sweep line
    const sweep = this.elapsed * 2.2;
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(mid, mid);
    ctx.lineTo(mid + Math.cos(sweep) * (mid - 4), mid + Math.sin(sweep) * (mid - 4));
    ctx.stroke();

    // Links
    for (const lm of this.linkMeshes) {
      const a = this.routerNodes.get(lm.lk.from)?.pos;
      const b = this.routerNodes.get(lm.lk.to)?.pos;
      if (!a || !b) continue;
      ctx.strokeStyle = !lm.plugged ? '#f59e0b' : lm.isDdosLink ? '#ff2e4c' : lm.isTrace ? '#fbbf24' : '#10b981';
      ctx.lineWidth = lm.isTrace ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(mid + a.x * scale, mid + a.z * scale);
      ctx.lineTo(mid + b.x * scale, mid + b.z * scale);
      ctx.stroke();
    }

    // Routers
    for (const node of this.routerNodes.values()) {
      ctx.fillStyle = node.router.role === 'attacker' ? '#ff2e4c' : node.id === this.selectedRid ? '#f59e0b' : '#00e5ff';
      ctx.beginPath();
      ctx.arc(mid + node.pos.x * scale, mid + node.pos.z * scale, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Data Cores
    for (const core of this.dataCores) {
      if (core.collected) continue;
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(mid + core.basePos.x * scale - 2, mid + core.basePos.z * scale - 2, 4, 4);
    }

    // Hostile Drones (blinking crimson dots!)
    for (const d of this.drones) {
      ctx.fillStyle = '#ff2e4c';
      ctx.beginPath();
      ctx.arc(mid + d.group.position.x * scale, mid + d.group.position.z * scale, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // ARIA-7 player triangle
    const px = mid + this.player.pos.x * scale;
    const pz = mid + this.player.pos.z * scale;
    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(-this.player.yaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(4, 4);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    this.updatePlayer(dt);
    this.updateDronesAndBolts(dt);
    this.updateWorldFX(dt);
    this.updateCamera(dt);
    this.updateLabels();
    this.drawRadar();

    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }
}
