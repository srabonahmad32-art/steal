
// ============================================================
// Input: keyboard + mouse look + Roblox-style pointer lock
// ============================================================
const keys = Object.create(null);
let touchState = { up: false, down: false, left: false, right: false };
let jumpQueued = false, dashQueued = false;

let pointerLocked = false;
let lockSupported = true;
const canvasEl = renderer.domElement;
try {
  if (!("requestPointerLock" in canvasEl)) lockSupported = false;
} catch (e) { lockSupported = false; }

// camera orbit state (around the fox)
const cam = { yaw: 0, pitch: 0.16, dist: 13.5, locked: false };
let lastMouseX = 0, lastMouseY = 0, mouseDragging = false;

function clampPitch(v) { return clamp(v, -0.25, 0.9); }

function tryPointerLock() {
  if (!lockSupported) return;
  try {
    const p = canvasEl.requestPointerLock && canvasEl.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}

document.addEventListener("pointerlockerror", () => {
  lockSupported = false;
});

document.addEventListener("pointerlockchange", () => {
  pointerLocked = document.pointerLockElement === canvasEl;
  cam.locked = pointerLocked;
  const el = $("lockHint");
  if (el) el.classList.toggle("on", pointerLocked);
});

// Mouse movement: rotate camera when locked (or while dragging)
window.addEventListener("mousemove", e => {
  if (state !== STATE.PLAY) return;
  if (pointerLocked) {
    const dx = e.movementX || 0, dy = e.movementY || 0;
    cam.yaw -= dx * 0.0042;
    cam.pitch = clampPitch(cam.pitch + dy * 0.0026);
  } else if (mouseDragging) {
    const dx = e.clientX - lastMouseX, dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX; lastMouseY = e.clientY;
    cam.yaw -= dx * 0.006;
    cam.pitch = clampPitch(cam.pitch + dy * 0.004);
  }
});

// drag look when pointer isn't locked (fallback / before lock)
canvasEl.addEventListener("mousedown", e => {
  if (state !== STATE.PLAY) return;
  if (e.button === 0 || e.button === 2) {
    mouseDragging = true;
    lastMouseX = e.clientX; lastMouseY = e.clientY;
  }
});
window.addEventListener("mouseup", () => { mouseDragging = false; });
canvasEl.addEventListener("contextmenu", e => e.preventDefault());
// click the canvas to lock the mouse (classic Roblox behaviour)
canvasEl.addEventListener("click", () => {
  if (state === STATE.PLAY && !pointerLocked && lockSupported) tryPointerLock();
});
canvasEl.addEventListener("wheel", e => {
  if (state !== STATE.PLAY) return;
  cam.dist = clamp(cam.dist + Math.sign(e.deltaY) * 1.2, 8, 22);
  e.preventDefault();
}, { passive: false });

window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (!keys[k]) {
    if (k === " ") { jumpQueued = true; }
    if (k === "shift") { dashQueued = true; }
  }
  keys[k] = true;
  if (k === "p" || k === "escape") {
    if (k === "escape" && pointerLocked) return; // browser releases the lock itself
    togglePause();
  }
  if (k === "m") muted = !muted;
  if (k === "enter" && state === STATE.START) startGame();
  if (k === "enter" && state === STATE.OVER) startGame();
});
window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; });

function bindTouch(id, on, off) {
  const el = $(id);
  el.addEventListener("pointerdown", e => { e.preventDefault(); el.setPointerCapture(e.pointerId); on(); });
  el.addEventListener("pointerup", e => { e.preventDefault(); off(); });
  el.addEventListener("pointercancel", () => off());
  el.addEventListener("lostpointercapture", () => off());
}
bindTouch("tUp", () => touchState.up = true, () => touchState.up = false);
bindTouch("tDown", () => touchState.down = true, () => touchState.down = false);
bindTouch("tLeft", () => touchState.left = true, () => touchState.left = false);
bindTouch("tRight", () => touchState.right = true, () => touchState.right = false);
bindTouch("tJump", () => { jumpQueued = true; }, () => {});
bindTouch("tDash", () => { dashQueued = true; }, () => {});
if (matchMedia("(pointer: coarse)").matches) document.body.classList.add("touch");

// Camera-relative movement vector (Roblox-style)
function inputVector() {
  let ix = 0, iz = 0;
  if (keys["a"] || keys["arrowleft"] || touchState.left) ix -= 1;
  if (keys["d"] || keys["arrowright"] || touchState.right) ix += 1;
  if (keys["w"] || keys["arrowup"] || touchState.up) iz -= 1;
  if (keys["s"] || keys["arrowdown"] || touchState.down) iz += 1;
  const m = Math.hypot(ix, iz);
  if (m > 1) { ix /= m; iz /= m; }
  if (m === 0) return { dx: 0, dz: 0 };
  // forward = direction camera looks (horizontal)
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  const rx = -fz, rz = fx; // right vector
  const dx = rx * ix + fx * (-iz);
  const dz = rz * ix + fz * (-iz);
  const mm = Math.hypot(dx, dz) || 1;
  return { dx: dx / mm * Math.min(1, m), dz: dz / mm * Math.min(1, m) };
}

// ============================================================
// Admin, fuse panel UI
// ============================================================
function unlockAdmin(silent) {
  if (admin) { if (!silent) toast("⚡ ALREADY ADMIN ⚡", "good"); return; }
  admin = true;
  addShake(0.4, 0.4);
  SFX.deliver();
  burst(fox.x, 1.5, fox.z, 22, 0xffd166, 6, 0.9, 0.22);
  toast("⚡ ADMIN MODE: GOD FOX UNLOCKED ⚡", "good");
  ui.adminTag.classList.add("on");
  updateHud(true);
}
function submitAdmin() {
  const v = (ui.adminInput.value || "").trim().toUpperCase().replace(/\s+/g, " ");
  if (!v) return;
  if (v === ADMIN_CODE) unlockAdmin();
  else {
    toast("❌ INVALID ADMIN CODE", "bad");
    SFX.bump();
    ui.adminInput.value = "";
  }
}
$("adminGo").addEventListener("click", () => { submitAdmin(); ui.adminInput.blur(); });
ui.adminInput.addEventListener("keydown", e => {
  e.stopPropagation();
  if (e.key === "Enter") { submitAdmin(); ui.adminInput.blur(); }
});

// ---- Fuse panel ----
function typeName(t) { return t === RAINBOW.id ? RAINBOW.name : TYPES[t].name; }
function typeValue(t) { return t === RAINBOW.id ? RAINBOW.value : TYPES[t].value; }
function typeColorHex(t) {
  if (t === RAINBOW.id) return "#ff9bf0";
  return "#" + TYPES[t].color.toString(16).padStart(6, "0");
}
function showFusePanel() {
  ui.fusePanel.classList.add("on");
  rebuildFuseOptions();
}
function hideFusePanel() {
  ui.fusePanel.classList.remove("on");
}
function rebuildFuseOptions() {
  const counts = new Map();
  for (const t of fox.carry) counts.set(t, (counts.get(t) || 0) + 1);
  const fill = (sel) => {
    const prev = sel.value;
    sel.innerHTML = "";
    if (counts.size === 0) {
      const o = document.createElement("option"); o.value = ""; o.textContent = "— no eggs —"; sel.appendChild(o);
      sel.disabled = true;
      return;
    }
    sel.disabled = false;
    for (const [t, c] of counts) {
      const o = document.createElement("option");
      o.value = String(t);
      o.textContent = `${typeName(t)} ×${c}`;
      sel.appendChild(o);
    }
    if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
  };
  fill(ui.fuseA); fill(ui.fuseB);
  const canFuse = fox.carry.length >= 2 && !fuseBusy;
  ui.fuseGo.disabled = !canFuse;
  ui.fuseLvl.textContent = "LV " + (fuseLevel + 1);
}
function fusePreview(a, b) {
  if (a === undefined || b === undefined) return "Pick two eggs to fuse.";
  if (a === RAINBOW.id || b === RAINBOW.id) return "🌈 <b>Rainbow egg</b> — the ultimate egg!";
  const same = a === b;
  const hi = Math.max(a, b), lo = Math.min(a, b);
  let out;
  if (same) out = Math.min(4, hi + 1) + (hi === 4 ? 1 : 0);
  else out = Math.min(4, hi) + (lo === hi ? 1 : 0);
  out = Math.min(4, out);
  const chance = same ? 0.92 : 0.9;
  return `=> <b>${TYPES[out].name}</b> egg (${Math.round(chance * 100)}% chance) · worth <b>${TYPES[out].value}</b>`;
}
function updateFusePreview() {
  const a = Number(ui.fuseA.value), b = Number(ui.fuseB.value);
  if (ui.fuseA.value === "" || ui.fuseB.value === "") { ui.fuseOut.textContent = "Bring eggs to the machine to fuse them."; return; }
  ui.fuseOut.innerHTML = fusePreview(a, b);
}
ui.fuseA.addEventListener("change", updateFusePreview);
ui.fuseB.addEventListener("change", updateFusePreview);
ui.fuseGo.addEventListener("click", () => {
  if (fuseBusy || state !== STATE.PLAY) return;
  const a = Number(ui.fuseA.value), b = Number(ui.fuseB.value);
  if (fox.carry.length < 2 || Number.isNaN(a) || Number.isNaN(b)) return;
  fuseEggs(a, b);
});

function fuseEggs(a, b) {
  const ia = fox.carry.indexOf(a);
  if (ia < 0) return;
  fox.carry.splice(ia, 1);
  const ib = fox.carry.indexOf(b);
  if (ib < 0) return;
  fox.carry.splice(ib, 1);

  fuseBusy = 0.75;
  addShake(0.35, 0.35);
  SFX.fuse();
  burst(FUSE.x, 5.2, FUSE.z, 26, 0xffd166, 7, 0.9, 0.24);
  burst(FUSE.x, 5.2, FUSE.z, 12, 0x9fe8ff, 5, 0.8, 0.2);
  floatText("⚡ FUSING... ⚡", FUSE.x, 8.4, FUSE.z, "#9fe8ff", 0.9);

  setTimeout(() => {
    if (state !== STATE.PLAY) { fuseBusy = 0; return; }
    let out;
    if (a === RAINBOW.id || b === RAINBOW.id) {
      out = RAINBOW.id;
    } else if (a === b) {
      const hi = Math.min(4, a);
      out = (hi === 4 || Math.random() < 0.1) ? RAINBOW.id : Math.min(4, hi + 1);
    } else {
      const hi = Math.max(a, b);
      out = Math.random() < 0.12 ? RAINBOW.id : hi;
    }
    if (fox.carry.length < MAX_CARRY) fox.carry.push(out);
    else { eggsBanked++; }

    if (out === RAINBOW.id) {
      toast("🌈 RAINBOW EGG!! 🌈", "special");
      addShake(0.8, 0.6);
      burst(FUSE.x, 5.6, FUSE.z, 40, 0xff9bf0, 9, 1.2, 0.26);
      burst(FUSE.x, 5.6, FUSE.z, 20, 0xffe08a, 8, 1.1, 0.22);
      SFX.deliver();
    } else {
      toast(`⚡ FUSED INTO ${TYPES[out].name.toUpperCase()} EGG! ⚡`, "good");
      burst(FUSE.x, 5.6, FUSE.z, 16, TYPES[out].color, 6, 0.8, 0.22);
      SFX.snatch();
    }
    fuseLevel++;
    refreshCarryVisual();
    rebuildFuseOptions();
    updateFusePreview();
    fuseBusy = 0;
    const g = nearestGuard();
    if (g && !admin) { g.check = 0.6; g.alert = 1; g.lastSeen.x = FUSE.x; g.lastSeen.z = FUSE.z; g.mode = "chase"; SFX.guardAlert(); }
  }, 750);
}

// ============================================================
// Player actions
// ============================================================
function tryDash() {
  if (state !== STATE.PLAY || dashCd > 0 || dashT > 0) return;
  const { dx, dz } = inputVector();
  let vx = dx, vz = dz;
  if (!vx && !vz) { vx = Math.sin(fox.face); vz = Math.cos(fox.face); }
  const m = Math.hypot(vx, vz) || 1;
  dashDir = { x: vx / m, z: vz / m };
  dashT = DASH_TIME;
  dashCd = DASH_COOLDOWN;
  invuln = Math.max(invuln, DASH_TIME + 0.06);
  SFX.dash();
  addShake(0.18, 0.18);
  burst(fox.x, 1.0, fox.z, 8, 0x9fe8ff, 4, 0.4, 0.16);
}
function tryJump() {
  if (fox.onGround || fox.coyote > 0) {
    fox.vy = JUMP_V; fox.onGround = false; fox.coyote = 0; fox.jumps = 1;
    SFX.jump();
    return true;
  }
  if (fox.jumps === 1) {
    fox.vy = JUMP_V * 0.95; fox.jumps = 2;
    SFX.jump();
    return true;
  }
  return false;
}

// ============================================================
// Game flow
// ============================================================
function startGame() {
  ensureAudio();
  resetWorld();
  state = STATE.PLAY;
  ui.start.classList.remove("show");
  ui.over.classList.remove("show");
  ui.pause.classList.remove("show");
  ui.adminInput.blur();
  ui.adminTag.classList.toggle("on", admin);
  SFX.click();
  updateHud(true);
  setTimeout(() => { if (state === STATE.PLAY && !pointerLocked) tryPointerLock(); }, 150);
}
function togglePause() {
  if (state === STATE.PLAY) {
    state = STATE.PAUSE; ui.pause.classList.add("show");
    if (pointerLocked) { try { document.exitPointerLock(); } catch (e) {} }
  } else if (state === STATE.PAUSE) {
    state = STATE.PLAY; ui.pause.classList.remove("show");
  }
}
function endGame() {
  if (state === STATE.OVER) return;
  state = STATE.OVER;
  if (pointerLocked) { try { document.exitPointerLock(); } catch (e) {} }
  SFX.gameover();
  const isBest = score > best;
  if (isBest) { best = score; localStorage.setItem("steal-egg-best", String(best)); }
  ui.finalScore.textContent = score.toLocaleString();
  ui.finalEggs.textContent = harvested;
  ui.finalBestLine.innerHTML = isBest ? "" : `All-time best: <b>${best.toLocaleString()}</b>`;
  ui.newBest.classList.toggle("hidden", !isBest);
  ui.best.textContent = best.toLocaleString();
  hideFusePanel();
  setTimeout(() => { if (state === STATE.OVER) ui.over.classList.add("show"); }, 650);
}
$("startBtn").addEventListener("click", startGame);
$("retryBtn").addEventListener("click", startGame);
$("resumeBtn").addEventListener("click", togglePause);
