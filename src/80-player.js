/* ============================================================
   PLAYER — movement, looking, hands, using things
   Works with pointer lock, plain mouse dragging, or touch
   ============================================================ */
const PL = { x: 2.6, z: 1.35, yaw: 0, pitch: -.12, vx: 0, vz: 0, bob: 0, keys: {}, ax: 0, ay: 0, btn: false, key: false, joy: { x: 0, y: 0 }, locked: false, touch: false, mx: .5, my: .5, cine: null, cw: 0, hover: null, stepT: 0, goX: null };
const EYE = 1.62, _ray = new THREE.Raycaster(), _nd = new THREE.Vector2();
const WALLS = [[-4.25, 4.7, -.42, .42], [-6, 6, 2.28, 3.1], [4.62, 6, -.3, 3.1], ...[[-4.55, -6.7], [-2.6, -6.55], [-4.4, -4.3], [-2.3, -4.35]].map(([x, z]) => [x - .45, x + .45, z - .45, z + .45]), [5.2, 6, -4.9, -2.6], [-6, -5.1, -6.8, -5.9], [-5.78, -5.15, .9, 2.1]];
const HAND = {
  init(cam) {
    const g = this.g = new THREE.Group(); cam.add(g); this.skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }); this.nail = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22 }); this.poses = {};
    const mk = this.mk = p => { if (this.poses[p]) return this.poses[p]; const h = buildHand(p), o = new THREE.Group(), m = new THREE.Mesh(h.geo, this.skin); o.add(m); const n = h.nails.build(false); n.traverse(q => { if (q.isMesh) q.material = this.nail; }); o.add(n); o.add(this.sleeve(h.W)); o.traverse(q => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; q.frustumCulled = false; } }); return this.poses[p] = o; }; mk('grip'); mk('hold');
    g.add(this.poses.grip, this.poses.hold); g.position.set(.25, -.25, -.5); this.poses.hold.visible = false;
    // brass scoop with leaves, held by its wooden handle
    const s = this.sc = new THREE.Group(), q = new Kit(); q.cap('wood', '#c98f58', .0088, .105, 0, 0, .005, Math.PI / 2); q.sph('metal', '#e3b053', .0102, 0, 0, .064); q.cyl('metal', '#e3b053', .0065, .009, .03, 0, 0, -.062, 14, Math.PI / 2); q.lat('metal', '#e3b053', [[0, -.032], [.022, -.03], [.038, -.02], [.046, -.004], [.0475, .004], [.045, .004], [.043, -.003], [.035, -.018], [.02, -.026], [0, -.028]], 0, .008, -.118, 30); s.add(q.build(false)); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(HAND.lg ||= leafGeo(.0135, .0042, .4), this.lm ||= new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide })); const a = i * 2.4, r = Math.sqrt(i / 34) * .037; m.position.set(Math.cos(a) * r, .006 + (1 - r / .04) * .013 + rand(.004), -.118 + Math.sin(a) * r); m.rotation.set(rand(-.6, .6), rand(6), rand(-.5, .5)); s.add(m); } this.poses.hold.add(s); this.w = 0; this.tone();
  },
  sleeve(W) { // rolled cotton cuff and forearm
    const a = new V3(...W[1]), b = new V3(...W[0]), d = b.clone().sub(a).normalize(), c0 = b.clone().addScaledVector(d, .004), len = .26, L = .001; const k = new Kit(), m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d), e = new THREE.Euler().setFromQuaternion(q);
    const cuff = [[.0225, .0], [.0265, -.0035], [.0315, -.002], [.0335, .006], [.0338, .022], [.0322, .027], [.0318, .0285], [.0338, .031], [.0342, .042], [.0325, .047], [.030, .047], [.0325, .06], [.0335, .075], [.0322, .09], [.035, .115], [.0345, .14], [.0385, .18], [.042, .26]]; const pl = cuff.map(p => new THREE.Vector2(p[0], p[1])), g = new THREE.LatheGeometry(pl, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > .05) { const an = Math.atan2(p.getZ(i), p.getX(i)), w = 1 + .035 * Math.sin(an * 3 + y * 90) * Math.min(1, (y - .05) * 22); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); } } g.computeVertexNormals();
    const o = new THREE.Mesh(g, this.cloth ||= new THREE.MeshStandardMaterial({ color: '#fff3df', roughness: .92, side: THREE.DoubleSide })); o.position.copy(c0); o.quaternion.copy(q); const out = new THREE.Group(); out.add(o); const beads = new Kit(); const wb = a.clone().lerp(b, .72); for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, v = new V3(Math.cos(t) * .0236, 0, Math.sin(t) * .0236).applyQuaternion(q).add(wb); beads.sph(i % 4 === 0 ? 'metal' : 'satin', i % 4 === 0 ? '#ffcf5c' : ['#ff7f60', '#ff7f60', '#4f9c86', '#fff3df'][i % 4], .0044, v.x, v.y, v.z, 1, 1, 1, 16); } out.add(beads.build(false)); return out;
  },
  tone() { const L = myLook(), o = OUT[L.wear]; this.skin.color.set(L.skin); this.cloth?.color.set(o?.top || (L.wear === 'overalls' ? '#fff6ea' : L.top)); const n = NAILS[S.nail] || NAILS.bare; this.nail.color.copy(n[1] ? _c.set(n[1]) : _c.copy(this.skin.color).lerp(_cc.set('#ffd9d2'), .55)); },
  leaves(id) { this.lm.color.set(TEAS[id].leaf); },
  pinch(dt) { // the pinching hand that hovers over the cream
    const tp = G.tp; if (!tp && !this.poses.pinch) return; const p = this.mk('pinch'); if (p.parent !== G.scene) G.scene.add(p); const on = G.mode === 'top' && tp && heldCup()?.blend > .85 && !tp.end; this.pw = damp(this.pw || 0, on ? 1 : 0, 12, dt); p.visible = this.pw > .03; if (!p.visible || !heldCup()) return; const c = heldCup(), b = c.group.position, y = b.y + c.topG.position.y; const place = TOPS[tp?.id || this.pid]?.mode === 'place'; if (tp) { this.pid = tp.id; const l = Math.hypot(tp.x, tp.z), k = l > .075 ? .075 / l : 1; _s.set(b.x + tp.x * k, y + (place ? .066 + c.topPos(tp.x * k, tp.z * k) * .9 : .125) + (tp.down ? -.012 : 0) + Math.sin(G.t * 4) * .0015, b.z + tp.z * k); (this.pp ||= _s.clone()).lerp(_s, 1 - Math.exp(-22 * dt)); } p.position.copy(this.pp); p.position.x += (1 - this.pw) * .16; p.position.z += (1 - this.pw) * .2; p.scale.setScalar(.58); p.rotation.set(place ? -.05 : -.12, .62, tp?.down && !place ? Math.sin(G.t * 34) * .12 : 0);
  },
  anchor(out) { return out.set(0, -.085, 0).applyMatrix4(this.g.matrixWorld); },
  update(dt) {
    const cup = heldCup(), away = cup && (cup.blend > .15), on = G.held && G.held.type !== 'item' && !away && G.mode !== 'pos' && !(G.wk && !cup) ? 1 : 0; this.w = damp(this.w, on, 14, dt); const lf = G.held?.type === 'leaves' || (!G.held && this.last === 'leaves'); if (G.held) this.last = G.held.type; this.poses.hold.visible = lf; this.poses.grip.visible = !lf; this.pinch(dt); const b = S.opt.bob ? Math.sin(PL.bob) * .008 : 0, asp = innerWidth / innerHeight;
    this.g.position.set(Math.min(.25, .13 + asp * .07) + (S.opt.bob ? Math.cos(PL.bob * .5) * .006 : 0), -.215 - (1 - this.w) * .35 + b, -.5); this.g.rotation.set(.06, .1, 0); this.g.visible = this.w > .02; this.g.updateWorldMatrix(true, false);
  },
};

/* ---------- held items ---------- */
function takeCup(size, ticket) { const c = new Cup(size); c.blend = 0; c.group.position.copy(ST['cup' + size].center); G.scene.add(c.group); G.cups.push(c); G.held = { type: 'cup', cup: c }; const t = ticket || (G.sel && !G.sel.cup ? G.sel : G.tickets.find(t => !t.cup && !NET.taken(t.num)) || G.tickets.find(t => !t.cup)); if (t) bindCup(c, t); AU.pick(); UI.dirty = true; return c; }
function dropHeld() { const c = heldCup(); if (G.held?.type === 'item') { const b = heldItem(); G.held = null; if (b && !NET.guest) { b.st = 3; b.own = 0; b.v.set(0, 0, 0); } UI.dirty = true; return; } if (c) { if (c.ticket) { c.ticket.cup = null; } c.dead = true; c.dispose(); G.cups.splice(G.cups.indexOf(c), 1); } G.held = null; UI.dirty = true; }
function dip(st, t = .4) { const c = heldCup(); if (c) c.visit = { p: st.slot, t }; }
function sealCup() { const c = heldCup(); c.visit = { p: ST.seal.slot, t: 1.05 }; G.lock = 1.05; after(.33, () => { ST.seal.kick = 1; }); after(.56, () => { if (!c.dead) { c.addLid(); AU.seal(); FX.burst('star', c.group.position.clone().add(new V3(0, .2, 0)), 5, { size: .03, speed: .3, color: '#fff6d8' }); UI.dirty = true; } }); }
function updateCups(dt) {
  const hc = heldCup(); if (hc && hc.blend < .3) { // liquid follows your walk and turns, on a soft spring
    const cy = Math.cos(PL.yaw), sy = Math.sin(PL.yaw), ax = (PL.vx - (PL.pvx || 0)) / dt, az = (PL.vz - (PL.pvz || 0)) / dt, tr = ((PL.yaw - (PL.pyaw ?? PL.yaw)) / dt); hc.sv ||= [0, 0]; hc.sl ||= [0, 0]; const tx = clamp((-(ax * cy - az * sy) * .02 + tr * .05), -.3, .3), tz = clamp(-(ax * sy + az * cy) * .02, -.3, .3); hc.sv[0] += ((tx - hc.sl[0]) * 110 - hc.sv[0] * 6) * dt; hc.sv[1] += ((tz - hc.sl[1]) * 110 - hc.sv[1] * 6) * dt; hc.sl[0] = clamp(hc.sl[0] + hc.sv[0] * dt, -.34, .34); hc.sl[1] = clamp(hc.sl[1] + hc.sv[1] * dt, -.34, .34); hc.slosh(); } else if (hc?.sl) { hc.sl[0] *= .8; hc.sl[1] *= .8; hc.slosh(); }
  PL.pvx = PL.vx; PL.pvz = PL.vz; PL.pyaw = PL.yaw;
  for (let i = G.cups.length - 1; i >= 0; i--) {
    const c = G.cups[i]; if (c.carried) { c.update(dt); if (!c.group.parent) G.cups.splice(i, 1); continue; }
    c.update(dt); const held = heldCup() === c, slot = held ? (G.pour?.st.slot || G.modeSlot || (c.visit?.t > 0 ? c.visit.p : null)) : c.place?.slot; if (c.visit) { c.visit.t -= dt; if (c.visit.t <= 0) c.visit = null; }
    if (slot) c.sp = slot; c.blend = held ? damp(c.blend, slot ? 1 : 0, slot ? 13 : 11, dt) : damp(c.blend, 1, 13, dt); if (c.blend > .995) c.blend = 1; if (c.blend < .005) c.blend = 0;
    const p = c.group.position; if (held) { HAND.anchor(_p); if (c.blend === 0 || !c.sp) p.copy(_p); else p.lerpVectors(_p, c.sp, c.blend); if (c.blend > 0 && c.blend < 1) p.y += Math.sin(c.blend * Math.PI) * .05; } else if (c.sp) { if (p.distanceTo(c.sp) > .002) { p.lerp(c.sp, 1 - Math.exp(-13 * dt)); } else p.copy(c.sp); }
    if (!G.pour && G.mode !== 'top' && !(G.mode === 'pipe' && G.pp?.began)) { const a = G.mode === 'pipe' ? 0 : held ? PL.yaw : c.place?.ry || 0, d = ((a - c.group.rotation.y) % TAU + TAU * 1.5) % TAU - Math.PI; c.group.rotation.y += d * (1 - Math.exp(-12 * dt)); } if (c.shakeAmp) { p.y += Math.sin(G.t * 62) * .035 * c.shakeAmp; p.x += Math.sin(G.t * 47) * .008 * c.shakeAmp; }
  }
}

/* ---------- using ---------- */
const canAct = () => G.mode === 'play' && !G.paused && !(G.lock > 0);
function findHover() {
  if (!canAct()) return null; if (G.pour) return G.pour.st; const free = !PL.locked; _nd.set(free ? PL.mx * 2 - 1 : 0, free ? 1 - PL.my * 2 : 0); if (free && PL.touch && !PL.press) return PL.hover && PL.hover.on() && (G.held?.type !== 'item' || PL.hover.carry) ? PL.hover : null; _ray.setFromCamera(_nd, G.camera);
  let best = null, bd = 1e9; const item = G.held?.type === 'item'; for (const s of STL) { if (item && !s.carry || !s.on()) continue; const h = _ray.ray.intersectBox(s.box, _p); if (!h && !s.box.containsPoint(G.camera.position)) continue; const d = h ? h.distanceTo(G.camera.position) : 0; const flat = Math.hypot(s.center.x - PL.x, s.center.z - PL.z); s.far = flat > s.range; if (s.far && PL.locked) continue; if (s.far && flat > 9) continue; if (d < bd) { bd = d; best = s; } } return best;
}
function press() {
  if (!canAct()) return; if (G.held?.type === 'item' && (!PL.hover || PL.hover.far && !PL.touch)) return SUP.toss(); if (!PL.hover) return; const s = PL.hover; if (s.far && /^(parcel|bench|hoop|garden|window|claw|raccoon|ducks|table)/.test(s.id)) { const dx = s.center.x - PL.x, dz = s.center.z - PL.z, d = Math.hypot(dx, dz); PL.goX = PL.x + dx * (1 - 1.1 / d); PL.goZ = PL.z + dz * (1 - 1.1 / d); return; } if (s.far) { PL.goX = clamp(s.center.x, -4, 4.3); PL.goZ = s.center.z > 1 ? 1.65 : .95; return; }
  const p = s.prompt(); if (!p) return; if (!p.ok) { AU.no(); toast(p.sub ? `${p.t}. ${p.sub}` : p.t); return; }
  if (p.hold) { if (S.opt.toggle && G.pour) return endPour(); G.pour = { st: s, t: 0 }; heldCup().visit = null; } else { s.tap(); UI.dirty = true; }
}
function endPour() { if (!G.pour) return; G.pour = null; streamM.visible = false; AU.loop('pour', false); AU.loop('cream', false); UI.dirty = true; UI.hideMeter(); }
const release = () => { if (!S.opt.toggle) endPour(); };
function updatePour(dt) {
  const c = heldCup(); markM.visible = false; streamM.visible = false; if (!G.pour) { if (c && PL.hover?.mark && c.blend < .5) return; return; }
  if (!c) return endPour(); const st = G.pour.st; G.pour.t += dt; const m = st.mark?.(c); showMark(c, m);
  if (c.blend < .97) return; if (st.hold(dt) === false) endPour();
}

/* ---------- movement + camera ---------- */
function updatePlayer(dt) {
  G.lock = Math.max(0, (G.lock || 0) - dt); const k = PL.keys, free = G.mode === 'play' && !G.paused; let f = 0, r = 0;
  if (free && !(G.pour) && !(G.lock > 0)) { f = (k.w ? 1 : 0) - (k.s ? 1 : 0) - PL.joy.y; r = (k.d ? 1 : 0) - (k.a ? 1 : 0) + PL.joy.x; if (k.left) PL.yaw += dt * 2.2; if (k.right) PL.yaw -= dt * 2.2; if (k.up) PL.pitch = Math.min(1.2, PL.pitch + dt * 1.6); if (k.down) PL.pitch = Math.max(-1.25, PL.pitch - dt * 1.6); }
  const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; } const sp = 2.75 * (S.up.shoes ? 1.3 : 1) * (S.up.skates ? 1.25 : 1) * (perk('Juno') ? 1.12 : 1) * (k.shift ? 1.35 : 1) * (G.held?.type === 'item' && !S.up.gloves ? .86 : 1); let tx = (Math.cos(PL.yaw) * r - Math.sin(PL.yaw) * f) * sp, tz = (-Math.sin(PL.yaw) * r - Math.cos(PL.yaw) * f) * sp;
  if (l > .1) PL.goX = null; if (PL.goX !== null && free) { const dx = PL.goX - PL.x, dz = PL.goZ - PL.z, d = Math.hypot(dx, dz); if (d < .12) PL.goX = null; else { tx = dx / d * sp; tz = dz / d * sp; } }
  PL.vx = damp(PL.vx, tx, 13, dt); PL.vz = damp(PL.vz, tz, 13, dt); const ox = PL.x, oz = PL.z; PL.x += PL.vx * dt; PL.z += PL.vz * dt; const R = .26; PL.x = clamp(PL.x, -5.75, 5.75); PL.z = clamp(PL.z, -7.6, 2.8);
  for (const [a, b, c, d] of WALLS) { const qx = clamp(PL.x, a, b), qz = clamp(PL.z, c, d), dx = PL.x - qx, dz = PL.z - qz, e = Math.hypot(dx, dz); if (e < R) { if (e > 1e-4) { PL.x = qx + dx / e * R; PL.z = qz + dz / e * R; } else { PL.x = ox; PL.z = oz; } } }
  const moved = Math.hypot(PL.x - ox, PL.z - oz); PL.bob += moved * 5.4; PL.stepT += moved; if (PL.stepT > .72) { PL.stepT = 0; PL.alt = !PL.alt; AU.step(PL.alt); }
  // camera: base pose blended with a close-up pose when pouring or placing
  const cam = G.camera, by = S.opt.bob ? Math.sin(PL.bob) * .016 : 0; _s.set(PL.x, EYE + by, PL.z); _e.set(PL.pitch, PL.yaw, 0, 'YXZ'); _q.setFromEuler(_e);
  let cine = G.cine; const cup = heldCup(); if (!cine && G.pour) { const s = G.pour.st.slot, sg = s.z > 1.2 ? -1 : 1; cine = (PL.pc ||= { p: new V3(), l: new V3() }); cine.p.set(lerp(s.x, PL.x, .28), s.y + .3, s.z + sg * .53); cine.l.set(s.x, s.y + .12, s.z); cine.w = .92; } else if (!cine && cup?.visit && (cup.visit.p === ST.seal.slot)) { const s = ST.seal.slot; cine = (PL.pc ||= { p: new V3(), l: new V3() }); cine.p.set(lerp(s.x, PL.x, .3), s.y + .36, s.z + .72); cine.l.set(s.x, s.y + .15, s.z); cine.w = .85; }
  if (cine) { PL.lc ||= { p: new V3(), q: new THREE.Quaternion() }; _m.lookAt(cine.p, cine.l, _up); if (PL.cw < .02) { PL.lc.p.copy(cine.p); PL.lc.q.setFromRotationMatrix(_m); } else { PL.lc.p.lerp(cine.p, 1 - Math.exp(-12 * dt)); PL.lc.q.slerp(_q2.setFromRotationMatrix(_m), 1 - Math.exp(-12 * dt)); } }
  PL.cw = damp(PL.cw, cine ? cine.w ?? 1 : 0, cine ? 9 : 8, dt); if (PL.cw < .003) PL.cw = 0; cam.position.copy(_s); cam.quaternion.copy(_q); if (PL.cw && PL.lc) { const w = smooth(clamp(PL.cw)); cam.position.lerp(PL.lc.p, w); cam.quaternion.slerp(PL.lc.q, w); }
  const fov = S.opt.fov - (G.pour || G.mode === 'top' || G.mode === 'pipe' || G.mode === 'work' ? 14 : 0) + (innerWidth < innerHeight ? 12 : 0); if (Math.abs(cam.fov - fov) > .05) { cam.fov = damp(cam.fov, fov, 9, dt); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
}
const _up = new V3(0, 1, 0), _q2 = new THREE.Quaternion();
function lookBy(dx, dy, s = 1) { if (G.paused) return; const m = .0022 * S.opt.sens * s; if (G.mode === 'play' && !(G.lock > 0) && !(G.pour && PL.cw > .3)) { PL.yaw -= dx * m; PL.pitch = clamp(PL.pitch - dy * m * (S.opt.invert ? -1 : 1), -1.3, 1.25); } }

/* ---------- input ---------- */
const CUR = { x: 0, y: 0, el: null };
function moveCursor(dx, dy) { PL.ax += dx; PL.ay += dy; CUR.x = clamp(CUR.x + dx, 4, innerWidth - 4); CUR.y = clamp(CUR.y + dy, 4, innerHeight - 4); CUR.el.style.transform = `translate(${CUR.x}px,${CUR.y}px)`; const h = document.elementFromPoint(CUR.x, CUR.y)?.closest('button'); if (h !== CUR.h) { CUR.h?.classList.remove('hov'); h?.classList.add('hov'); CUR.h = h; } PL.mx = CUR.x / innerWidth; PL.my = CUR.y / innerHeight; }
function lockPointer() { if (PL.touch || !G.canvas.requestPointerLock) return; try { const p = G.canvas.requestPointerLock(); p?.catch?.(() => {}); } catch { lockFail(); } }
const lockFail = () => { PL.fails = (PL.fails || 0) + 1; if (!PL.everLocked && PL.fails >= 2) { PL.noLock = true; toast('Drag to look around, press on a station to use it'); } };
function unlockPointer() { PL.wantUnlock = true; if (document.pointerLockElement) document.exitPointerLock(); }
const uiMode = () => INPLAY.includes(G.mode) && G.mode !== 'play';
function initInput() {
  const cv = G.canvas; CUR.el = $('#cursor'); const map = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ShiftLeft: 'shift', ShiftRight: 'shift' };
  addEventListener('keydown', e => {
    if (e.target.matches?.('input,select')) return; const inGame = INPLAY.includes(G.mode); if (map[e.code]) { PL.keys[map[e.code]] = true; if (inGame && !G.paused) e.preventDefault(); } if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { if (UI.closeTop()) return; if (inGame) { G.paused ? resume() : pause(); } return; } if (!inGame || G.paused) return;
    if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); PL.btn = PL.key = true; if (G.mode === 'play') press(); else if (e.code === 'KeyE' && ['pos', 'top', 'pipe'].includes(G.mode)) stepBack(); else handDown(); } if (G.mode === 'talk' && /^Digit[1-3]$/.test(e.code)) return Story.choose(+e.code.slice(5) - 1);
    if (NET.on && 'ZXCV'.includes(e.code.slice(3)) && e.code.length === 4) NET.say('ZXCV'.indexOf(e.code[3])); if (e.code === 'KeyF') startDance(); if (e.code === 'KeyT') snapPhoto(); if (e.code === 'KeyQ') cycleTicket(e.shiftKey ? -1 : 1); if (e.code === 'KeyR' || e.code === 'KeyB') { UI.openBook(true); } if (/^Digit[1-9]$/.test(e.code)) { const t = G.tickets[+e.code.slice(5) - 1]; if (t) selectTicket(t); }
  });
  addEventListener('keyup', e => { if (map[e.code]) PL.keys[map[e.code]] = false; if (e.code === 'KeyE' || e.code === 'Space') { PL.btn = PL.key = false; release(); handUp(); } }); addEventListener('blur', () => { PL.keys = {}; PL.btn = PL.key = false; endPour(); handUp(); });
  document.addEventListener('pointerlockchange', () => { const was = PL.locked; PL.locked = !!document.pointerLockElement; if (PL.locked && (G.paused || !INPLAY.includes(G.mode))) { PL.wantUnlock = true; document.exitPointerLock(); return; } document.body.classList.toggle('locked', PL.locked); if (was && !PL.locked && !PL.wantUnlock && INPLAY.includes(G.mode) && !G.paused) pause(); PL.wantUnlock = false; if (PL.locked) { PL.everLocked = true; CUR.x = innerWidth / 2; CUR.y = innerHeight / 2; moveCursor(0, 0); } });
  document.addEventListener('pointerlockerror', lockFail);
  document.addEventListener('mousemove', e => { if (!PL.locked) { PL.mx = e.clientX / innerWidth; PL.my = e.clientY / innerHeight; return; } const mx = clamp(e.movementX, -250, 250), my = clamp(e.movementY, -250, 250); uiMode() && !G.paused ? moveCursor(mx, my) : lookBy(mx, my); });
  document.addEventListener('wheel', e => { if (G.mode === 'play' && !G.paused && !e.target.closest?.('.panel')) cycleTicket(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  // locked mode clicks land on the canvas; route them to the software cursor in close-up modes
  document.addEventListener('mousedown', e => { AU.init(); if (!PL.locked || G.paused) return; if (e.button === 2) { stepBack(); return; } if (e.button) return; PL.btn = true; if (G.mode === 'play') press(); else if (G.mode === 'shake' || G.mode === 'work') handDown(); else if (uiMode()) { const b = document.elementFromPoint(CUR.x, CUR.y)?.closest('button'); if (b) b.click(); else handDown(); } });
  document.addEventListener('mouseup', e => { if (e.button) return; PL.btn = false; if (PL.locked) { release(); handUp(); } }); document.addEventListener('contextmenu', e => e.preventDefault());
  // unlocked: drag to look, press on a station to use it (mouse without lock, or touch)
  const pts = new Map(); let look = null;
  cv.addEventListener('pointerdown', e => {
    AU.init(); PL.lx = e.clientX; PL.ly = e.clientY; if (e.pointerType === 'touch' && !PL.touch) { PL.touch = true; document.body.classList.add('touch'); } if (PL.locked || G.paused) return; if (!PL.touch && e.button === 0 && ['play'].includes(G.mode) && !PL.noLock) { lockPointer(); return; }
    PL.mx = e.clientX / innerWidth; PL.my = e.clientY / innerHeight; try { cv.setPointerCapture(e.pointerId); } catch {} if (G.mode !== 'play') return handDown();
    PL.press = true; PL.hover = findHover(); const h = PL.hover, pr = h && !h.far && h.prompt(); look = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, h, moved: false }; if (h && pr?.ok && pr.hold && e.button === 0) { look.t = setTimeout(() => { if (look && !look.moved) { look.pour = true; press(); } }, 90); }
  });
  cv.addEventListener('pointermove', e => { if (PL.locked) return; if (PL.lx !== undefined) { PL.ax += e.clientX - PL.lx; PL.ay += e.clientY - PL.ly; } PL.lx = e.clientX; PL.ly = e.clientY; PL.mx = e.clientX / innerWidth; PL.my = e.clientY / innerHeight; if (!look || look.id !== e.pointerId || look.pour) return; if (!look.moved && Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 11) { look.moved = true; clearTimeout(look.t); } if (look.moved) lookBy(-(e.clientX - look.x) * (PL.touch ? 1.7 : 1.3), -(e.clientY - look.y) * (PL.touch ? 1.7 : 1.3)); look.x = e.clientX; look.y = e.clientY; });
  const up = e => { handUp(); if (!look || look.id !== e.pointerId) return; clearTimeout(look.t); if (look.pour) release(); else if (!look.moved && e.type === 'pointerup') { PL.hover = look.h; press(); } look = null; PL.press = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const j = $('#joy'), nub = $('#joy i'); const jm = e => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } PL.joy.x = Math.abs(x) < .15 ? 0 : x; PL.joy.y = Math.abs(y) < .15 ? 0 : y; nub.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; }, je = () => { PL.joy.x = PL.joy.y = 0; nub.style.transform = ''; }; j.addEventListener('pointerdown', e => { j.setPointerCapture(e.pointerId); jm(e); }); j.addEventListener('pointermove', e => { if (j.hasPointerCapture(e.pointerId)) jm(e); }); j.addEventListener('pointerup', je); j.addEventListener('pointercancel', je);
}
