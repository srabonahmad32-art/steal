
// ============================================================
// Characters
// ============================================================
function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...opts });
}

// ---- Fox (Roblox-style blocky avatar) ----
function buildFox() {
  const g = new THREE.Group();
  const orange = mat(0xf2841d), dark = mat(0xd96a15), cream = mat(0xfff3dc), black = mat(0x1d1a18), white = mat(0xffffff);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.62), orange);
  torso.position.y = 1.25; torso.castShadow = true; g.add(torso);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.05), cream);
  belly.position.set(0, 1.2, 0.33); g.add(belly);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.82), orange);
  head.position.y = 2.28; head.castShadow = true; g.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.3), cream);
  snout.position.set(0, 2.1, 0.52); g.add(snout);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.12), black);
  nose.position.set(0, 2.2, 0.69); g.add(nose);

  // ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.28), dark);
    ear.position.set(s * 0.32, 2.88, 0.0); ear.rotation.z = -s * 0.14; ear.castShadow = true; g.add(ear);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.05), mat(0xffb3a0));
    inner.position.set(s * 0.32, 2.86, 0.15); inner.rotation.z = -s * 0.14; g.add(inner);
  }

  // eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.08), black);
  eyeL.position.set(-0.24, 2.38, 0.42); g.add(eyeL);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.24; g.add(eyeR);
  const sparkL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), white);
  sparkL.position.set(-0.2, 2.44, 0.47); g.add(sparkL);
  const sparkR = sparkL.clone(); sparkR.position.x = 0.28; g.add(sparkR);
  // eyebrow when carrying (bandit mask)
  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.26, 0.06), mat(0x161616));
  mask.position.set(0, 2.38, 0.445); mask.visible = false; g.add(mask);
  const maskEyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.03), white);
    e.position.set(s * 0.24, 2.39, 0.485); e.visible = false; g.add(e); maskEyes.push(e);
  }

  // arms
  const armL = new THREE.Group();
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.32), orange);
  armLMesh.position.y = -0.4; armLMesh.castShadow = true; armL.add(armLMesh);
  armL.position.set(-0.66, 1.68, 0); g.add(armL);
  const armR = armL.clone(); armR.position.x = 0.66; g.add(armR);

  // legs
  const legL = new THREE.Group();
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.86, 0.38), dark);
  legLMesh.position.y = -0.4; legLMesh.castShadow = true; legL.add(legLMesh);
  legL.position.set(-0.26, 0.82, 0); g.add(legL);
  const legR = legL.clone(); legR.position.x = 0.26; g.add(legR);

  // tail (3 blocks, attached to torso)
  const tail = new THREE.Group();
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.5), orange); t1.position.set(0, 0, -0.25); tail.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.5), dark); t2.position.set(0, 0.16, -0.65); t2.rotation.x = -0.35; tail.add(t2);
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.34), cream); t3.position.set(0, 0.42, -0.95); t3.rotation.x = -0.6; tail.add(t3);
  tail.position.set(0, 1.15, -0.34);
  tail.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.add(tail);

  // carried egg stack anchor (children added dynamically)
  const carryAnchor = new THREE.Group();
  carryAnchor.position.set(0, 0.35, 0.1);
  g.add(carryAnchor);

  g.userData = { armL, armR, legL, legR, tail, head, mask, maskEyes, carryAnchor, torso, belly };
  return g;
}

// ---- Guard: Roblox-style "Steel Guard" avatar ----
// Blocky R6-ish humanoid: visor helmet, security uniform, baton. Not a chicken.
function buildGuard() {
  const g = new THREE.Group();
  const navy = mat(0x2c3e66), darkNavy = mat(0x1e2b49), skin = mat(0xe0b48a), visorMat = mat(0x101418, { roughness: 0.25, metalness: 0.5 });
  const glowMat = mat(0x59d7ff, { emissive: 0x2fb6ff, emissiveIntensity: 1.1, roughness: 0.4 });
  const gold = mat(0xffc93c, { metalness: 0.5, roughness: 0.4 });
  const bootMat = mat(0x171a21);

  // torso (blocky shirt)
  const torso = new THREE.Group();
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.08, 0.56), navy);
  shirt.castShadow = true; torso.add(shirt);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 0.6), darkNavy);
  belt.position.y = -0.46; torso.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.05), gold);
  buckle.position.set(0, -0.46, 0.32); torso.add(buckle);
  // chest badge + trim
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.05), gold);
  badge.position.set(-0.26, 0.16, 0.30); torso.add(badge);
  const patche = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), mat(0xff5a5a));
  patche.position.set(0.24, 0.2, 0.30); torso.add(patche);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.6), darkNavy);
  collar.position.y = 0.56; torso.add(collar);
  torso.position.y = 1.55;
  torso.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.add(torso);

  // head (blocky Roblox head) + helmet visor
  const head = new THREE.Group();
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.8, 0.8), skin);
  skull.castShadow = true; head.add(skull);
  // helmet cap
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.28, 0.9), darkNavy);
  cap.position.y = 0.36; head.add(cap);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.36), darkNavy);
  brim.position.set(0, 0.22, 0.44); head.add(brim);
  // visor (glowing eye bar)
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.2, 0.06), visorMat);
  visor.position.set(0, 0.08, 0.41); head.add(visor);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.03), glowMat);
  eyeL.position.set(-0.2, 0.08, 0.445); head.add(eyeL);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.2; head.add(eyeR);
  // angry brows (show when chasing)
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.05), mat(0xff4a4a, { emissive: 0xff2222, emissiveIntensity: 0.8 }));
  browL.position.set(-0.2, 0.22, 0.46); browL.rotation.z = -0.4; browL.visible = false; head.add(browL);
  const browR = browL.clone(); browR.position.x = 0.2; browR.rotation.z = 0.4; head.add(browR);
  // jaw guard
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.2), visorMat);
  jaw.position.set(0, -0.26, 0.36); head.add(jaw);
  head.position.y = 2.44;
  g.add(head);

  // arms (blocky sleeves + gloves)
  const armL = new THREE.Group();
  const sleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.36), navy);
  sleeveL.position.y = -0.4; sleeveL.castShadow = true; armL.add(sleeveL);
  const gloveL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.38), bootMat);
  gloveL.position.y = -0.92; armL.add(gloveL);
  armL.position.set(-0.68, 1.98, 0); g.add(armL);
  const armR = armL.clone(); armR.position.x = 0.68; g.add(armR);

  // baton in the right hand
  const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 6), mat(0x2b2f36, { metalness: 0.6, roughness: 0.35 }));
  baton.position.set(0, -1.2, 0.14); baton.rotation.x = 0.5; baton.castShadow = true;
  armR.add(baton);
  const batonTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mat(0xffc93c, { metalness: 0.5 }));
  batonTip.position.set(0, -1.62, 0.36); armR.add(batonTip);

  // legs (blocky trousers + boots)
  const legL = new THREE.Group();
  const pantL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.82, 0.44), darkNavy);
  pantL.position.y = -0.38; pantL.castShadow = true; legL.add(pantL);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.5), bootMat);
  bootL.position.set(0, -0.88, 0.04); legL.add(bootL);
  legL.position.set(-0.26, 1.02, 0); g.add(legL);
  const legR = legL.clone(); legR.position.x = 0.26; g.add(legR);

  // radio / shoulder piece
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.14), bootMat);
  radio.position.set(-0.68, 2.12, 0.18); g.add(radio);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 5), bootMat);
  antenna.position.set(-0.7, 2.4, 0.18); g.add(antenna);

  // alert mark sprite
  const alertC = document.createElement("canvas"); alertC.width = 128; alertC.height = 128;
  const ag = alertC.getContext("2d");
  ag.fillStyle = "#ff3b3b"; ag.beginPath(); ag.roundRect(18, 10, 92, 100, 22); ag.fill();
  ag.fillStyle = "#fff"; ag.font = "900 78px 'Trebuchet MS', sans-serif"; ag.textAlign = "center"; ag.textBaseline = "middle";
  ag.fillText("!", 64, 64);
  const alertTex = new THREE.CanvasTexture(alertC); alertTex.colorSpace = THREE.SRGBColorSpace;
  const alert = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthWrite: false }));
  alert.scale.set(0.9, 0.9, 1); alert.position.set(0, 3.6, 0); alert.visible = false;
  g.add(alert);

  // question mark sprite
  const qC = document.createElement("canvas"); qC.width = 128; qC.height = 128;
  const qg = qC.getContext("2d");
  qg.fillStyle = "#ffb703"; qg.beginPath(); qg.roundRect(18, 10, 92, 100, 22); qg.fill();
  qg.fillStyle = "#3d2600"; qg.font = "900 78px 'Trebuchet MS', sans-serif"; qg.textAlign = "center"; qg.textBaseline = "middle";
  qg.fillText("?", 64, 64);
  const qTex = new THREE.CanvasTexture(qC); qTex.colorSpace = THREE.SRGBColorSpace;
  const qMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, transparent: true, depthWrite: false }));
  qMark.scale.set(0.85, 0.85, 1); qMark.position.set(0, 3.55, 0); qMark.visible = false;
  g.add(qMark);

  // vision cone
  const coneGeo = new THREE.CircleGeometry(1, 22, -0.55, 1.1);
  coneGeo.rotateX(-Math.PI / 2);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  cone.position.y = 0.06;
  cone.visible = false;
  g.add(cone);

  g.userData = { browL, browR, alert, qMark, cone, head, torso, armL, armR, legL, legR, visor };
  return g;
}

// ---- Egg mesh ----
function eggGeometry(r = 0.34) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const a = Math.PI * (1 - t);              // top to bottom
    const shrink = 1 - 0.22 * Math.sin(a);    // narrower bottom
    pts.push(new THREE.Vector2(Math.sin(a) * r * shrink, Math.cos(a) * r * 1.28));
  }
  return new THREE.LatheGeometry(pts, 14);
}
const EGG_GEO = eggGeometry();

function makeEggMesh(typeId) {
  const t = TYPES[typeId];
  let material;
  if (t.id === 4) {
    material = new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xffa000, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.25 });
  } else {
    material = new THREE.MeshStandardMaterial({ color: t.color, emissive: t.color, emissiveIntensity: t.id === 0 ? 0.0 : 0.3, roughness: 0.5, metalness: t.id === 3 ? 0.4 : 0.0 });
  }
  const m = new THREE.Mesh(EGG_GEO, material);
  m.scale.setScalar(0.92 + t.id * 0.05);
  m.castShadow = true;
  m.userData = { type: t.id, baseScale: m.scale.x };
  return m;
}

function makeSparkle(color = 0xffe9a8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(0.55);
  return s;
}

// ============================================================
// Game state
// ============================================================
const foxObj = buildFox();
scene.add(foxObj);
const fox = {
  x: NEST.x + 3.4, z: 0, y: 0, vx: 0, vz: 0, vy: 0, r: 0.55,
  onGround: true, face: Math.PI / 2, walk: 0, walking: false, carry: [],
  jumps: 0, coyote: 0, jumpBuffer: 0,
};
let guards = [];
let eggs = [];             // { x, z, y, type, mesh, state, ... }
let particles = [], floats = [];
let shakeT = 0, shakeMag = 0;
let invuln = 0, dashCd = 0, dashT = 0, dashDir = { x: 1, z: 0 };
let score = 0, lives = 3, combo = 1, comboTimer = 0, harvested = 0, runTime = 0;
let dangerPulse = 0, flashT = 0;
let nearFuse = false, nearTread = false;
let fuseBusy = 0;
let fuseLevel = 0;         // successful fuses this run
let worldTime = 0;

// ---- particles & floats ----
const partGroup = new THREE.Group(); scene.add(partGroup);
function burst(x, y, z, n, color, speed = 4, life = 0.55, size = 0.18) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z);
    const a = Math.random() * Math.PI * 2, up = Math.random() * speed * 0.9;
    partGroup.add(m);
    particles.push({ mesh: m, vx: Math.cos(a) * speed * (0.4 + Math.random() * 0.8), vy: up + 1.5, vz: Math.sin(a) * speed * (0.4 + Math.random() * 0.8), life, max: life, spin: rand(-8, 8), grav: -14 });
  }
}
function floatText(text, x, y, z, color = "#ffe08a", size = 1) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  g.font = "900 64px 'Trebuchet MS', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 12; g.strokeStyle = "rgba(0,0,0,0.65)"; g.strokeText(text, 256, 66);
  g.fillStyle = color; g.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const w = 4.4 * size;
  sp.scale.set(w, w / 4, 1);
  sp.position.set(x, y, z);
  scene.add(sp);
  floats.push({ sprite: sp, life: 1.1, max: 1.1, vy: 1.6 });
}
function addShake(mag, t = 0.3) { shakeMag = Math.max(shakeMag, mag); shakeT = Math.max(shakeT, t); }

let toastTimer = 0;
function toast(text, cls = "") {
  ui.toast.textContent = text;
  ui.toast.className = "show " + cls;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast.className = cls; }, 1100);
}

// ============================================================
// Collision helpers
// ============================================================
function collideXZ(c, r) {
  let hit = false;
  for (const b of colliders) {
    const halfW = b.w / 2 + r, halfD = b.d / 2 + r;
    const dx = c.x - b.x, dz = c.z - b.z;
    if (Math.abs(dx) < halfW && Math.abs(dz) < halfD) {
      const ox = halfW - Math.abs(dx), oz = halfD - Math.abs(dz);
      if (ox < oz) c.x += (dx < 0 ? -1 : 1) * ox;
      else c.z += (dz < 0 ? -1 : 1) * oz;
      hit = true;
    }
  }
  c.x = clamp(c.x, FIELD.minX + 0.6, FIELD.maxX - 0.6);
  c.z = clamp(c.z, FIELD.minZ + 0.6, FIELD.maxZ - 0.6);
  return hit;
}
function pointInPen(x, z) { return x > PEN.minX && x < PEN.maxX && z > PEN.minZ && z < PEN.maxZ; }
function losClear(ax, az, bx, bz) {
  // sample along segment against fence colliders (ignore boundary)
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = lerp(ax, bx, t), z = lerp(az, bz, t);
    for (const b of colliders) {
      if (b.tag !== "fence") continue;
      if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) return false;
    }
  }
  return true;
}

// ============================================================
// Spawning / world reset
// ============================================================
function pickType() {
  const r = Math.random();
  let acc = 0;
  for (const t of TYPES) { acc += t.rarity; if (r <= acc) return t.id; }
  return 0;
}
function freeNestBox() {
  const open = nestBoxes.filter(b => !eggs.some(e => e.state !== "carried" && Math.hypot(e.x - b.x, e.z - b.z) < 2.2));
  if (!open.length) return null;
  return open[(Math.random() * open.length) | 0];
}
function spawnEgg(typeId = -1, delay = 0.35) {
  const b = freeNestBox();
  if (!b) return null;
  if (typeId < 0) typeId = pickType();
  const mesh = makeEggMesh(typeId);
  const e = {
    x: b.x, z: b.z, y: b.topY, hx: b.x, hz: b.z, hy: b.topY,
    type: typeId, mesh, state: "spawning", t: -delay, tween: 0,
    bob: Math.random() * 6,
  };
  mesh.position.set(e.x, e.y, e.z);
  mesh.visible = false;
  scene.add(mesh);
  // sparkle for rare
  if (typeId >= 2) {
    const sp = makeSparkle(typeId === 4 ? 0xffe9a8 : typeId === 3 ? 0xe0b3ff : 0xa8e0ff);
    sp.position.set(0, 0.15, 0);
    mesh.add(sp);
    e.sparkle = sp;
  }
  eggs.push(e);
  return e;
}
function removeEgg(e) {
  const i = eggs.indexOf(e); if (i >= 0) eggs.splice(i, 1);
  scene.remove(e.mesh);
}

function makeGuard(x, z) {
  const mesh = buildGuard();
  scene.add(mesh);
  return {
    mesh, x, z, vx: 0, vz: 0, y: 0, r: 0.55, face: 0, bob: Math.random() * 6,
    mode: "patrol", tx: x, tz: z, wait: rand(0.2, 0.9), alert: 0, suspicion: 0,
    lastSeen: { x, z }, speed: GUARD_BASE, stun: 0, check: 0, walk: 0,
  };
}

function resetWorld() {
  // remove old
  for (const e of eggs) scene.remove(e.mesh);
  eggs = [];
  for (const g of guards) scene.remove(g.mesh);
  guards = [];
  for (const p of particles) partGroup.remove(p.mesh);
  particles = [];
  for (const f of floats) scene.remove(f.sprite);
  floats = [];

  fox.x = NEST.x + 3.6; fox.z = 0; fox.y = 0; fox.vx = fox.vz = fox.vy = 0;
  fox.carry = []; fox.onGround = true; fox.face = Math.PI / 2; fox.jumps = 0;
  foxObj.position.set(fox.x, 0, fox.z);
  foxObj.rotation.y = fox.face;

  for (let i = 0; i < SPAWN_EGGS; i++) spawnEgg(-1, 0);
  guards.push(makeGuard(GUARD_LAYOUT[0].x, GUARD_LAYOUT[0].z));
  guards.push(makeGuard(GUARD_LAYOUT[1].x, GUARD_LAYOUT[1].z));
  guards.push(makeGuard(GUARD_LAYOUT[2].x, GUARD_LAYOUT[2].z));
  guards[1].face = Math.PI;

  score = 0; lives = 3; combo = 1; comboTimer = 0; harvested = 0; runTime = 0;
  invuln = 0; dashCd = 0; dashT = 0; dangerPulse = 0; flashT = 0;
  eggsBanked = 0; qp = 0; stepDist = 0; fuseLevel = 0; fuseBusy = 0;
  hideFusePanel();
  refreshGuardSpeed();
  updateHud(true);
}

const GUARD_LAYOUT = [
  { x: 11.5, z: -5.5 }, { x: 11.5, z: 5.5 },
  { x: 15.5, z: 0 },
  { x: 19.5, z: -5.5 }, { x: 19.5, z: 5.5 },
  { x: 15.5, z: -7.5 }, { x: 15.5, z: 7.5 },
];
function refreshGuardSpeed() {
  const lvl = Math.min(1, harvested / 16);
  const speed = lerp(GUARD_BASE, GUARD_MAX, lvl);
  for (const g of guards) g.speed = speed;
  const want = Math.min(7, 3 + Math.floor(harvested / 3));
  while (guards.length < want) {
    const p = GUARD_LAYOUT[guards.length % layout.length];
    const g = makeGuard(p.x, p.z);
    g.speed = speed;
    guards.push(g);
    toast("NEW GUARD ON PATROL!", "bad");
    SFX.guardAlert();
  }
}

// ============================================================
// Carried eggs display
// ============================================================
function refreshCarryVisual() {
  const anchor = foxObj.userData.carryAnchor;
  // clear
  while (anchor.children.length) anchor.remove(anchor.children[0]);
  const n = fox.carry.length;
  for (let i = 0; i < n; i++) {
    const typeId = fox.carry[i];
    const m = new THREE.Mesh(EGG_GEO, makeEggMesh(typeId).material);
    const col = i % 4, row = Math.floor(i / 4);
    m.scale.setScalar(0.6);
    m.position.set((col - 1.5) * 0.36, 0.0 + row * 0.52, (i % 2 ? 0.1 : -0.1));
    m.castShadow = true;
    anchor.add(m);
  }
  updateHud(true);
}
