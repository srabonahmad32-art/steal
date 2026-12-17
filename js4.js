
// ============================================================
// Update
// ============================================================
function update(dt) {
  worldTime += dt;
  // ambient animations always run
  if (tmStripe) tmStripe.offset.y -= dt * 0.9;
  if (fuseCore) { fuseCore.rotation.y += dt * 1.4; fuseCore.position.y = 6.3 + Math.sin(worldTime * 2.2) * 0.18; }
  if (fuseLight) fuseLight.intensity = 2.0 + Math.sin(worldTime * 5) * 0.6;
  if (fusePad) { fusePad.material.opacity = 0.4 + Math.sin(worldTime * 3) * 0.18; fusePad.rotation.z = worldTime * 0.4; }
  if (tmGlow) tmGlow.material.opacity = 0.3 + Math.sin(worldTime * 2.6) * 0.12;
  if (fuseBeam) fuseBeam.scale.y = 1 + Math.sin(worldTime * 3.1) * 0.08;

  for (const p of particles) {
    p.life -= dt; p.vy += p.grav * dt;
    p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt;
    p.mesh.rotation.x += p.spin * dt; p.mesh.rotation.y += p.spin * dt;
    const s = clamp(p.life / p.max, 0, 1);
    p.mesh.scale.setScalar(0.4 + s * 0.8);
    p.mesh.material.transparent = true; p.mesh.material.opacity = s;
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    if (particles[i].life <= 0) { partGroup.remove(particles[i].mesh); particles.splice(i, 1); }
  }
  for (const f of floats) {
    f.life -= dt; f.sprite.position.y += f.vy * dt;
    const s = clamp(f.life / f.max, 0, 1);
    f.sprite.material.opacity = Math.min(1, s * 1.6);
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    if (floats[i].life <= 0) { scene.remove(floats[i].sprite); floats.splice(i, 1); }
  }
  if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) shakeMag = 0; }
  if (flashT > 0) flashT -= dt * 3;

  if (state !== STATE.PLAY) return;

  runTime += dt;
  invuln = Math.max(0, invuln - dt);
  dashCd = Math.max(0, dashCd - dt);
  if (dashT > 0) dashT = Math.max(0, dashT - dt);
  if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) combo = 1; }
  dangerPulse = Math.max(0, dangerPulse - dt * 2);
  if (fuseBusy > 0) fuseBusy = Math.max(0, fuseBusy - dt);

  // ---- Fox movement (camera-relative, Roblox style) ----
  const { dx, dz } = inputVector();
  const onTread = Math.abs(fox.x - TREAD.x) < TREAD.w / 2 + 0.35 && Math.abs(fox.z - TREAD.z) < TREAD.l / 2 + 0.35;
  let speed = fox.carry.length > 0 ? FOX_CARRY_SPEED : FOX_SPEED;
  speed -= Math.min(2.2, fox.carry.length * 0.16);
  if (admin && onTread) speed *= 1.35;

  let mvx = 0, mvz = 0;
  if (dashT > 0) { mvx = dashDir.x * DASH_SPEED; mvz = dashDir.z * DASH_SPEED; }
  else if (dx || dz) { mvx = dx * speed; mvz = dz * speed; }

  const accel = 1 - Math.pow(0.0008, dt);
  fox.vx = lerp(fox.vx, mvx, accel);
  fox.vz = lerp(fox.vz, mvz, accel);
  fox.x += fox.vx * dt; fox.z += fox.vz * dt;

  const spd = Math.hypot(fox.vx, fox.vz);
  fox.walking = spd > 0.6;
  if (dx || dz) fox.face = Math.atan2(dx, dz);

  collideXZ(fox, fox.r);

  // gravity / jump
  if (jumpQueued) { jumpQueued = false; tryJump(); }
  if (dashQueued) { dashQueued = false; tryDash(); }
  fox.vy += GRAVITY * dt;
  fox.y += fox.vy * dt;
  if (fox.y <= 0) { fox.y = 0; fox.vy = 0; if (!fox.onGround) { fox.jumps = 0; } fox.onGround = true; fox.coyote = 0.1; }
  else { fox.onGround = false; fox.coyote = Math.max(0, fox.coyote - dt); }

  // ---- Treadmill ----
  if (onTread && spd > 1.0) {
    stepDist += spd * dt;
    const STEP_LEN = 2.6;
    while (stepDist >= STEP_LEN) {
      stepDist -= STEP_LEN;
      qp += QP_PER_STEP;
      floatText("+1,000,000 QP", fox.x + rand(-0.5, 0.5), 3.4, fox.z + rand(-0.5, 0.5), "#ffe08a", 0.8);
      if (Math.random() < 0.5) burst(fox.x, 1.0, fox.z, 5, 0xffd166, 3.5, 0.5, 0.14);
      SFX.snatch();
      updateHud(true);
    }
  }

  // ---- Fox animation ----
  const ud = foxObj.userData;
  foxObj.position.set(fox.x, fox.y, fox.z);
  foxObj.rotation.y = lerp(foxObj.rotation.y, fox.face, 1 - Math.pow(0.00005, dt));
  if (fox.walking && fox.onGround) {
    fox.walk += dt * (4 + spd * 1.15);
    const sw = Math.sin(fox.walk * 2.2);
    ud.legL.rotation.x = sw * 0.75; ud.legR.rotation.x = -sw * 0.75;
    ud.armL.rotation.x = -sw * 0.7; ud.armR.rotation.x = sw * 0.7;
    foxObj.position.y = fox.y - Math.abs(Math.sin(fox.walk * 2.2)) * 0.06;
  } else {
    ud.legL.rotation.x = lerp(ud.legL.rotation.x, 0, 0.3); ud.legR.rotation.x = lerp(ud.legR.rotation.x, 0, 0.3);
    ud.armL.rotation.x = lerp(ud.armL.rotation.x, 0, 0.3); ud.armR.rotation.x = lerp(ud.armR.rotation.x, 0, 0.3);
  }
  if (!fox.onGround) { ud.legL.rotation.x = -0.5; ud.legR.rotation.x = 0.4; ud.armL.rotation.x = -1.6; ud.armR.rotation.x = -1.6; }
  ud.tail.rotation.y = Math.sin(worldTime * (fox.walking ? 12 : 4)) * 0.45;
  ud.tail.rotation.x = -0.1 + Math.sin(worldTime * 2.4) * 0.08;
  const carrying = fox.carry.length > 0;
  ud.mask.visible = carrying; ud.maskEyes.forEach(e => e.visible = carrying);
  if (invuln > 0 && Math.floor(worldTime * 18) % 2 === 0) foxObj.visible = false; else foxObj.visible = true;

  // ---- Eggs ----
  for (const e of eggs) {
    if (e.state === "spawning") {
      e.t += dt;
      if (e.t >= 0) {
        e.state = "idle";
        burst(e.x, e.y + 0.4, e.z, 5, TYPES[e.type].color, 2.5, 0.45, 0.1);
      } else {
        e.mesh.visible = false;
      }
    }
    if (e.state === "idle") {
      e.mesh.visible = true;
      e.bob += dt * 3;
      e.mesh.position.set(e.x, e.y + 0.35 + Math.sin(e.bob) * 0.07, e.z);
      e.mesh.rotation.y += dt * (e.type >= 3 ? 2.2 : 0.6);
      if (e.sparkle) { e.sparkle.material.opacity = 0.5 + Math.sin(e.bob * 2.4) * 0.4; e.sparkle.scale.setScalar(0.45 + Math.sin(e.bob * 3) * 0.15); }
    }
  }

  // ---- Pick up eggs ----
  if (dashT <= 0 && fox.carry.length < MAX_CARRY) {
    for (const e of eggs) {
      if (e.state !== "idle") continue;
      if (d2(fox.x, fox.z, e.x, e.z) < fox.r + 1.15) {
        e.state = "carried";
        e.mesh.visible = false;
        if (e.sparkle) e.sparkle.visible = false;
        fox.carry.push(e.type);
        refreshCarryVisual();
        SFX.snatch();
        addShake(0.12, 0.12);
        burst(e.x, e.y + 0.5, e.z, 7, TYPES[e.type].color, 3, 0.35, 0.11);
        floatText("+" + typeName(e.type) + " EGG", e.x, e.y + 1.5, e.z, typeColorHex(e.type), 0.72);
        removeEgg(e);
        const g = nearestGuard();
        if (g && !admin) { g.check = 0.6; g.alert = 1; SFX.guardAlert(); }
        setTimeout(() => { if (state === STATE.PLAY && eggs.length < SPAWN_EGGS + 2) spawnEgg(-1, 0.2); }, 900);
        if (fox.carry.length >= MAX_CARRY) { toast("CLAWS FULL! RUN HOME!", "good"); break; }
      }
    }
  }

  // ---- Deliver to nest ----
  if (fox.carry.length > 0 && d2(fox.x, fox.z, NEST.x, NEST.z) < NEST.r + 0.9) {
    let pts = 0;
    const names = [];
    for (const t of fox.carry) { pts += typeValue(t); names.push(t); }
    pts = Math.round(pts * combo);
    harvested += fox.carry.length;
    score += pts;
    combo = Math.min(5, combo + 1);
    comboTimer = 5;
    fox.carry = [];
    refreshCarryVisual();
    SFX.deliver();
    addShake(0.3, 0.3);
    floatText(`+${pts}`, NEST.x, 3.2, NEST.z, "#ffe08a", 1.15);
    if (combo > 1) floatText(`COMBO x${combo}`, NEST.x, 4.3, NEST.z, "#9fe8ff", 0.8);
    toast("DELIVERED! +" + pts, "good");
    burst(NEST.x, 1.4, NEST.z, 20, 0xffd166, 5, 0.8, 0.2);
    burst(NEST.x, 1.4, NEST.z, 10, 0x9fe8ff, 4, 0.9, 0.16);
    if (admin) { eggsBanked += names.length; }
    while (eggs.length < SPAWN_EGGS) spawnEgg(-1, rand(0.1, 0.8));
    refreshGuardSpeed();
    updateHud(true);
  }

  // ---- Fuse machine proximity ----
  const nearFuse = d2(fox.x, fox.z, FUSE.x, FUSE.z) < FUSE.r + 0.8 && fox.onGround;
  if (nearFuse) {
    if (!ui.fusePanel.classList.contains("on")) { showFusePanel(); updateFusePreview(); }
    else if (fuseBusy <= 0 && ui.fuseA.options.length !== new Set(fox.carry).size) { rebuildFuseOptions(); updateFusePreview(); }
  } else if (ui.fusePanel.classList.contains("on")) {
    hideFusePanel();
  }

  // ---- Guards ----
  let nearest = 1e9;
  for (const g of guards) {
    g.bob += dt * 7;
    g.stun = Math.max(0, g.stun - dt);
    if (g.check > 0) g.check -= dt;

    const dFox = d2(g.x, g.z, fox.x, fox.z);
    nearest = Math.min(nearest, dFox);

    const sight = fox.carry.length > 0 ? 9.5 : 7.5;
    let sees = false;
    if (g.stun <= 0 && !admin) {
      if (dFox < sight && losClear(g.x, g.z, fox.x, fox.z)) sees = true;
      const hear = fox.carry.length > 0 ? 6.5 : 3.4;
      if (dFox < hear) sees = true;
    }
    if (sees) {
      g.alert = Math.min(1, g.alert + dt * 5);
      g.suspicion = 0;
      g.lastSeen.x = fox.x; g.lastSeen.z = fox.z;
      g.mode = "chase";
    } else {
      g.alert = Math.max(0, g.alert - dt * 0.6);
      if (g.mode === "chase") {
        g.suspicion += dt;
        if (g.suspicion > 0.85) { g.mode = "patrol"; g.wait = 0; g.suspicion = 0; }
        else g.mode = "search";
      } else if (g.mode === "search") {
        g.suspicion += dt;
        if (d2(g.x, g.z, g.lastSeen.x, g.lastSeen.z) < 1.4) {
          g.suspicion += dt * 2;
          if (g.suspicion > 1.4) { g.mode = "patrol"; g.wait = 0.4; g.suspicion = 0; }
        } else if (g.suspicion > 2.6) { g.mode = "patrol"; g.wait = 0; g.suspicion = 0; }
      }
    }

    let tx, tz, sp;
    if (g.stun > 0) { tx = g.x; tz = g.z; sp = 0; }
    else if (g.mode === "chase") {
      tx = g.lastSeen.x; tz = g.lastSeen.z;
      sp = g.speed * (fox.carry.length > 0 ? 1.06 : 0.92) * (g.check > 0 ? 1.25 : 1);
    } else if (g.mode === "search") {
      tx = g.lastSeen.x; tz = g.lastSeen.z; sp = g.speed * 0.7;
    } else {
      if (g.wait > 0) { g.wait -= dt; tx = g.x; tz = g.z; sp = 0; }
      else {
        const reach = d2(g.x, g.z, g.tx, g.tz) < 0.9;
        if (reach) {
          g.tx = clamp(g.x + rand(-5, 5), PEN.minX + 1.8, PEN.maxX - 1.8);
          g.tz = clamp(g.z + rand(-5, 5), PEN.minZ + 1.8, PEN.maxZ - 1.8);
          g.wait = rand(0.15, 0.7);
        }
        tx = g.tx; tz = g.tz; sp = g.speed * 0.42;
      }
    }

    let dirx = tx - g.x, dirz = tz - g.z;
    const dm = Math.hypot(dirx, dirz);
    const inPen = pointInPen(g.x, g.z);
    const targetInPen = pointInPen(tx, tz);
    if (dm > 0.05) { dirx /= dm; dirz /= dm; }
    if (g.mode !== "patrol" && g.stun <= 0) {
      const doorX = PEN.minX;
      const nearDoorZ = Math.abs(g.z) < (DOOR.z1 - DOOR.z0) / 2 - 0.5;
      if (!inPen && targetInPen && (Math.abs(g.z) > (DOOR.z1 - DOOR.z0) / 2 - 0.5 || g.x < doorX - 0.5)) {
        const ddx = (doorX - 1.1) - g.x, ddz = 0 - g.z;
        const m2 = Math.hypot(ddx, ddz) || 1;
        dirx = ddx / m2; dirz = ddz / m2;
      } else if (inPen && !targetInPen) {
        if (!nearDoorZ || g.x > doorX + 0.3) {
          const ddx = (doorX + 0.3) - g.x, ddz = 0 - g.z;
          const m2 = Math.hypot(ddx, ddz) || 1;
          dirx = ddx / m2; dirz = ddz / m2;
        }
      }
    }
    const k = 1 - Math.pow(0.0008, dt);
    g.vx = lerp(g.vx, dirx * sp, k); g.vz = lerp(g.vz, dirz * sp, k);
    g.x += g.vx * dt; g.z += g.vz * dt;
    collideXZ(g, g.r);
    if (g.mode === "patrol") {
      g.x = clamp(g.x, PEN.minX + 1.4, PEN.maxX - 1.4);
      g.z = clamp(g.z, PEN.minZ + 1.4, PEN.maxZ - 1.4);
    }
    const gs = Math.hypot(g.vx, g.vz);
    if (gs > 0.4) { g.face = Math.atan2(g.vx, g.vz); g.walk += dt * (4 + gs * 2.2); }

    const gm = g.mesh;
    gm.position.set(g.x, 0, g.z);
    gm.rotation.y = lerp(gm.rotation.y, g.face, 1 - Math.pow(0.00005, dt));
    const gd = gm.userData;
    const chasing = g.mode === "chase", searching = g.mode === "search";
    gm.position.y = Math.abs(Math.sin(g.walk)) * (gs > 0.4 ? 0.1 : 0) + Math.sin(g.bob) * 0.03;
    gd.head.rotation.z = Math.sin(g.bob * 0.9) * 0.06;
    gm.scale.y = 1 + Math.sin(g.bob) * 0.025;
    gd.browL.visible = chasing; gd.browR.visible = chasing;
    gd.alert.visible = chasing && g.stun <= 0;
    gd.qMark.visible = searching && g.stun <= 0;
    gd.cone.visible = state === STATE.PLAY && g.stun <= 0 && !admin;
    if (gd.cone.visible) {
      gd.cone.scale.set(sight, 1, sight);
      gd.cone.material.color.setHex(chasing ? 0xff5a5a : searching ? 0xffbe5a : 0xffffff);
      gd.cone.material.opacity = chasing ? 0.24 : searching ? 0.18 : 0.13;
    }

    if (!admin && invuln <= 0 && dashT <= 0 && dFox < g.r + fox.r + 0.2) {
      catchFox(g);
    }
  }
  if (nearest < 4.5) dangerPulse = 1;

  if (eggs.length < SPAWN_EGGS - 1) spawnEgg(-1, 0.4);

  updateHud();
}

function nearestGuard() {
  let best = null, bd = 1e9;
  for (const g of guards) { const d = d2(g.x, g.z, fox.x, fox.z); if (d < bd) { bd = d; best = g; } }
  return best;
}

function catchFox(g) {
  if (admin) return;
  const lost = fox.carry.length;
  fox.carry = [];
  refreshCarryVisual();
  combo = 1; comboTimer = 0;
  lives--;
  invuln = 2.0;
  flashT = 1;
  addShake(0.7, 0.5);
  SFX.hurt();
  toast(lost > 0 ? `CAUGHT! -1 LIFE, ${lost} EGG${lost > 1 ? "S" : ""} LOST` : "CAUGHT! -1 LIFE", "bad");
  floatText("-1 ♥", fox.x, 3.2, fox.z, "#ff8f8f", 0.9);
  burst(fox.x, 1.4, fox.z, 18, 0xff8f8f, 6, 0.7, 0.2);
  const a = Math.atan2(fox.x - g.x, fox.z - g.z);
  fox.vx = Math.sin(a) * 14; fox.vz = Math.cos(a) * 14;
  fox.x += Math.sin(a) * 1.4; fox.z += Math.cos(a) * 1.4;
  collideXZ(fox, fox.r);
  for (const gg of guards) { gg.stun = 0.55; gg.mode = "patrol"; gg.vx = gg.vz = 0; gg.alert = 0; gg.suspicion = 0; gg.wait = 0.4; }
  g.mode = "patrol"; g.wait = 1.0;
  while (eggs.length < SPAWN_EGGS) spawnEgg(-1, rand(0.1, 0.6));
  if (lives <= 0) endGame();
}

// ============================================================
// HUD
// ============================================================
let hudCache = "";
function updateHud(force) {
  const dashReady = dashCd <= 0;
  const carried = fox.carry.length;
  const key = `${harvested}|${score}|${best}|${lives}|${dashReady}|${carried}|${admin}|${qp}|${eggsBanked}|${dangerPulse > 0.5}`;
  if (!force && key === hudCache) return;
  hudCache = key;
  ui.eggs.textContent = harvested + (admin ? ` · ⚡${qp.toLocaleString()} QP · 🐾${eggsBanked}` : "");
  ui.score.textContent = score.toLocaleString();
  ui.best.textContent = best.toLocaleString();
  ui.lives.textContent = "♥".repeat(Math.max(0, lives)) + "♡".repeat(Math.max(0, 3 - lives));
  ui.dashChip.classList.toggle("ready", dashReady);
  ui.dashTxt.textContent = dashReady ? "READY" : `${Math.max(0, dashCd).toFixed(1)}s`;
  ui.carry.classList.toggle("on", carried > 0);
  if (carried > 0) {
    const names = {};
    for (const t of fox.carry) names[typeName(t)] = (names[typeName(t)] || 0) + 1;
    ui.carry.textContent = `🥚 ${carried} EGG${carried > 1 ? "S" : ""} (${Object.entries(names).map(([k, v]) => k + "×" + v).join(", ")}) — RUN HOME!`;
  }
  const panicking = guards.some(g => g.mode === "chase" && carried > 0);
  ui.carry.classList.toggle("panic", panicking);
}

// ============================================================
// Camera: Roblox-style orbit around the fox
// ============================================================
function updateCamera(dt) {
  if (state === STATE.START) {
    const a = worldTime * 0.12 + 1.0;
    const r = 32;
    camera.position.set(Math.sin(a) * r, 12 + Math.sin(worldTime * 0.3) * 1.2, Math.cos(a) * r - 2);
    camera.lookAt(2, 2.5, 0);
    return;
  }
  // spherical offset around the fox
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const tx = fox.x, ty = 1.7 + fox.y * 0.4, tz = fox.z;
  let px = tx + Math.sin(cam.yaw) * cam.dist * cp;
  let py = ty + sp * cam.dist + 1.2;
  let pz = tz + Math.cos(cam.yaw) * cam.dist * cp;
  // keep the camera above ground and inside a sane region
  py = Math.max(1.4, py);
  px = clamp(px, -40, 40); pz = clamp(pz, -40, 40);
  // smooth follow
  const k = 1 - Math.pow(0.0001, dt);
  camera.position.x = lerp(camera.position.x, px, k);
  camera.position.y = lerp(camera.position.y, py, k);
  camera.position.z = lerp(camera.position.z, pz, k);

  // look slightly ahead of the fox
  const lx = tx + Math.sin(fox.face) * 1.8;
  const lz = tz + Math.cos(fox.face) * 1.8;
  const sh = shakeMag * (shakeT > 0 ? 1 : 0);
  const lookX = lx + (sh ? rand(-sh, sh) : 0);
  const lookY = ty + 0.4 + (sh ? rand(-sh, sh) : 0);
  const lookZ = lz;
  camera.lookAt(lookX, lookY, lookZ);
}

// ============================================================
// Main loop
// ============================================================
let lastTs = 0, acc = 0;
const STEP = 1 / 60;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (dt > 0.1) dt = 0.1;
  if (state !== STATE.PAUSE) {
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 6) { update(STEP); acc -= STEP; steps++; }
    if (steps === 6) acc = 0;
  } else {
    worldTime += dt * 0.2;
  }
  updateCamera(dt);
  if (admin && state === STATE.PLAY) {
    if (!window.__aura) {
      window.__aura = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.3, 32), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
      window.__aura.rotation.x = -Math.PI / 2;
      scene.add(window.__aura);
    }
    window.__aura.visible = true;
    window.__aura.position.set(fox.x, 0.08, fox.z);
    window.__aura.rotation.z = worldTime * 2;
    window.__aura.scale.setScalar(1 + Math.sin(worldTime * 5) * 0.06);
  } else if (window.__aura) window.__aura.visible = false;

  renderer.render(scene, camera);
}

// ============================================================
// Boot
// ============================================================
resetWorld();
state = STATE.START;
updateHud(true);
requestAnimationFrame(frame);
