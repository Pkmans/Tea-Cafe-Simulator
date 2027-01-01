/* ============================================================
   HANDS — hands-on close-ups for every station.
   Each verb in WORK opens a close-up where the mouse, finger or stick
   moves the real thing: a tap, a bottle, a pump, a scoop, a lever.
   Settings > Drink making > Simple skips all of these.
   ============================================================ */
const handsOn = craftOn, WORK = {}, WP = {}; // WP: props, built the first time they are needed
const pullPx = () => Math.min(innerHeight, 760) * .27; // how far a full pull is, in pixels
const FINE = .02; // how close to the line counts as spot on

/* ---------- props ---------- */
function scoopModel(kind) { // bowl at the origin, handle toward +z
  const k = new Kit(), brass = '#e3b053', steel = '#cfd6d8';
  if (kind === 'ice') { k.box('metal', steel, .084, .004, .1, 0, -.018, 0, .0015); for (const a of [-1, 1]) k.box('metal', steel, .004, .04, .1, a * .041, 0, 0, .0015); k.box('metal', steel, .084, .042, .004, 0, .001, .049, .0015); k.cyl('metal', steel, .012, .014, .02, 0, .004, .058, 18, Math.PI / 2); k.add(tube([[0, .004, .06], [0, .012, .085], [0, .018, .16]], .0105, 14, 14), 'satin', '#ff8a6b'); k.sph('satin', '#ff8a6b', .0135, 0, .018, .162, 1, 1, 1, 16); }
  else { k.lat('metal', brass, spl([[0, -.026], [.022, -.023], [.036, -.008], [.04, .008]], 14).concat(spl([[.0375, .008], [.034, -.006], [.021, -.02], [0, -.0225]], 14)), 0, 0, 0, 30); k.tor('metal', brass, .0388, .0018, 0, .008, 0, Math.PI / 2, 0, 0, 30); k.add(tube([[0, .006, .038], [0, .016, .06], [0, .03, .11], [0, .042, .17]], .0055, 18, 12), 'metal', brass); k.add(tube([[0, .031, .115], [0, .046, .185]], .0095, 6, 14), 'wood', '#b9814e'); }
  return k.build();
}
function bottleModel(c, milk = '#fffdf6') { // a glass milk bottle standing on its base
  const k = new Kit(); k.lat('gloss', milk === '#f1e2c6' ? '#f6ead2' : milk, spl([[0, .005], [.064, .005], [.076, .026], [.077, .13], [.064, .172], [.038, .205], [.034, .212]], 28).concat([[0, .212]]), 0, 0, 0, 38); k.cyl('gloss', c, .0785, .0785, .04, 0, .075, 0, 38); const g = k.build(), m = new THREE.Mesh(new THREE.LatheGeometry(spl([[.068, 0], [.082, .024], [.083, .132], [.069, .177], [.043, .212], [.039, .236], [.0425, .25]], 26).map(p => new THREE.Vector2(...p)), 40), MAT.glass.clone()); m.material.vertexColors = false; m.material.opacity = .16; m.renderOrder = 5; g.add(m);
  const r = new THREE.Mesh(new THREE.TorusGeometry(.0415, .0032, 10, 36), new THREE.MeshStandardMaterial({ color: c, roughness: .3 })); r.rotation.x = Math.PI / 2; r.position.y = .25; g.add(r); g.userData.h = .252; return g;
}
function workHand(pose) { // a second pair of hands for the close-ups
  const id = 'h_' + pose; if (WP[id]) return WP[id]; const src = HAND.mk(pose), o = new THREE.Group(); src.children.filter(c => c !== HAND.sc).forEach(c => o.add(c.clone())); o.traverse(q => { q.frustumCulled = false; }); G.scene.add(o); o.visible = false; return WP[id] = o;
}
function showHand(w, pose, x, y, z, s, rx, ry, rz) { const h = workHand(pose); w.hv = damp(w.hv ?? 0, w.fin ? 0 : 1, 14, w.dt); h.visible = w.hv > .04; const sg = w.back ? -1 : 1, o = 1 - w.hv; h.position.set(x + sg * o * .2, y - o * .1, z + sg * o * .2); h.scale.setScalar(s); h.rotation.set(rx, ry + (w.back ? Math.PI : 0), rz, 'YXZ'); return h; }
function brewKit() { // burner, dial, kettle and a basket of leaves
  if (WP.brew) return WP.brew; const g = new THREE.Group(), brass = '#e3b053', steel = '#cfd6d8'; G.scene.add(g);
  { const k = new Kit(); k.cyl('metal', '#3b3f42', .083, .088, .018, 0, .013, 0, 40); k.cyl('metal', brass, .036, .04, .012, 0, .027, 0, 28); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; k.box('metal', '#2b2b30', .05, .007, .007, Math.cos(a) * .052, .043, Math.sin(a) * .052, .002, 0, -a); k.box('metal', '#2b2b30', .007, .024, .007, Math.cos(a) * .074, .032, Math.sin(a) * .074, .002, 0, -a); } g.add(WP.burner = k.build()); }
  const fl = WP.flames = new THREE.Group(); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(WP.fg ||= new THREE.ConeGeometry(.0068, .028, 8), WP.fm ||= new THREE.MeshBasicMaterial({ color: '#58b6ff', transparent: true, opacity: .85, toneMapped: false })), a = i / 12 * TAU; m.position.set(Math.cos(a) * .041, .038, Math.sin(a) * .041); m.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); fl.add(m); } WP.burner.add(fl);
  { const k = new Kit(); k.cyl('metal', brass, .034, .04, .01, 0, .005, 0, 28); k.cyl('metal', brass, .006, .007, .05, 0, .03, 0, 14); k.cyl('metal', brass, .068, .068, .022, 0, .115, 0, 44, Math.PI / 2); k.tor('metal', brass, .0665, .0045, 0, .115, -.011, 0, 0, 0, 44); const d = WP.dial = k.build(); g.add(d);
    WP.face = canvasTex(256, 256, () => {}); const f = new THREE.Mesh(new THREE.CircleGeometry(.0625, 44), new THREE.MeshBasicMaterial({ map: WP.face, toneMapped: false })); f.position.set(0, .115, -.0117); f.rotation.y = Math.PI; d.add(f); const n = new THREE.Group(), q = new THREE.Mesh(new THREE.BoxGeometry(.0042, .046, .002), new THREE.MeshBasicMaterial({ color: '#e0452f', toneMapped: false })); q.position.y = .019; n.add(q); const cp = new THREE.Mesh(new THREE.CircleGeometry(.0065, 18), new THREE.MeshBasicMaterial({ color: '#3b2b26' })); cp.rotation.y = Math.PI; cp.position.z = -.0014; n.add(cp); n.position.set(0, .115, -.0135); d.add(n); WP.needle = n; }
  { const k = new Kit(); k.lat('gloss', '#2c6f5e', spl([[0, 0], [.066, 0], [.078, .016], [.072, .058], [.048, .094], [.04, .102]], 26).concat([[0, .102]]), 0, 0, 0, 38); k.lat('metal', brass, [[0, 0], [.044, 0], [.04, .01], [0, .013]], 0, .101, 0, 30); k.sph('satin', '#3b2b26', .012, 0, .122, 0, 1, 1, 1, 14); k.add(tube([[-.066, .024, 0], [-.104, .04, 0], [-.112, .08, 0], [-.124, .114, 0], [-.148, .122, 0]], .0072, 26, 12), 'metal', brass); k.add(tube([[.04, .098, 0], [.08, .136, 0], [.12, .114, 0], [.114, .055, 0]], .0092, 22, 12), 'satin', '#3b2b26'); g.add(WP.kettle = k.build()); }
  const b = WP.basket = new THREE.Group(); { const k = new Kit(); k.cyl('metal', steel, .066, .058, .004, 0, .004, 0, 36); for (let j = 0; j < 7; j++) k.tor('metal', steel, .06 + j * .0022, .0014, 0, .004 + j * .0072, 0, Math.PI / 2, 0, 0, 40); for (let j = 0; j < 26; j++) { const a = j / 26 * TAU; k.add(tube([[Math.cos(a) * .059, .002, Math.sin(a) * .059], [Math.cos(a) * .073, .05, Math.sin(a) * .073]], .001, 1, 5), 'metal', steel); } k.tor('metal', '#eef2f2', .0745, .0036, 0, .051, 0, Math.PI / 2, 0, 0, 44); k.add(tube([[.07, .05, 0], [.1, .056, 0], [.125, .05, 0]], .0055, 8, 10), 'wood', '#b9814e'); b.add(k.build()); }
  const n = 96, im = WP.lv = new THREE.InstancedMesh(leafGeo(.03, .0085, .5), new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), n); im.frustumCulled = false; WP.lp = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / n) * .057; WP.lp.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: .024 + (1 - r / .06) * .007 + rand(.005), r: rand(TAU), a: rand(-.5, .5), b: rand(-.5, .5), w: 0 }); im.setColorAt(i, _c.set('#ffffff')); } b.add(im); g.add(b); g.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.visible = false; return WP.brew = g;
}
function drawDial(kind) {
  const [t] = WATER[kind], A = v => (1 - clamp((v - 20) / 85)) * Math.PI * 1.5 - Math.PI * .25, k = tolNow() * (S.up.kettle2 ? 1.6 : 1), G1 = S.opt.safe ? '#3d8bff' : '#35b27a';
  WP.face.redraw((g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.lineWidth = 34; const arc = (a, b, c) => { g.strokeStyle = c; g.beginPath(); g.arc(128, 128, 92, -A(a), -A(b)); g.stroke(); }; arc(20, 105, '#eadfca'); arc(t - 8 * k, Math.min(105, t + 8 * k), '#f3cf7a'); arc(t - 3.5 * k, Math.min(105, t + 3.5 * k), G1);  });
  WP.dialA = v => A(v) - Math.PI / 2;
}

/* ---------- opening, closing, shared feel ---------- */
function startWork(k, st) {
  const w = G.wk = { k, st, t: 0, dt: .016, down: false, dx: 0, dy: 0, ax: PL.ax, ay: PL.ay, msg: '', c: heldCup(), back: st.center.z > 1.2 }; G.mode = 'work'; if (w.c) w.c.visit = null; WORK[k].begin(w); w.big = ''; UI.work(true); UI.dirty = true; AU.tone(520, .06, { v: .05, type: 'triangle', to: 700 }); if (PL.btn) workDown();
}
function workDown() { const w = G.wk; if (!w || w.fin) return; if (S.opt.toggle && w.down && !WORK[w.k].taps) return workUp(true); w.down = true; w.auto = !!PL.key; w.press = w.t; w.moved = 0; WORK[w.k].down?.(w); }
function workUp(force) { const w = G.wk; if (!w || !w.down || (S.opt.toggle && !force && !WORK[w.k].taps)) return; w.down = false; if (!w.fin) WORK[w.k].up?.(w); }
function finishWork(t = .4) { const w = G.wk; if (w && !w.fin) { w.fin = t; w.down = false; AU.loop('pour', false); } }
function endWork() {
  const w = G.wk; if (!w) return; WORK[w.k].end?.(w); G.wk = null; for (const k in WP) if (k.startsWith('h_')) WP[k].visible = false; if (WP.brew) WP.brew.visible = false; if (WP.pcs) for (const k in WP.pcs) WP.pcs[k].count = 0; streamM.visible = markM.visible = false; for (const l of ['pour', 'kettle', 'whistle', 'rub']) AU.loop(l, false);
  if (G.mode === 'work') { G.mode = 'play'; G.modeSlot = null; G.cine = null; G.lock = .12; } UI.work(false); UI.dirty = true;
}
function backWork() { const w = G.wk; if (!w || w.fin) return; WORK[w.k].back?.(w); endWork(); }
function updateWork(dt) {
  const w = G.wk; if (!w) return; w.dt = dt; w.t += dt; w.dx = PL.ax - w.ax; w.dy = PL.ay - w.ay; w.ax = PL.ax; w.ay = PL.ay; w.moved += Math.hypot(w.dx, w.dy); markM.visible = streamM.visible = false;
  if (w.c && heldCup() !== w.c) return endWork(); if (!G.power && w.k === 'lid' && w.s !== 'straw') return backWork(); if (w.c && w.c.ticket) w.had = 1; else if (w.had) w.had = 0;
  WORK[w.k].move(w, dt); if (G.wk !== w) return; UI.workDraw(w); if (w.fin) { w.fin -= dt; if (w.fin <= 0) endWork(); }
}
const wideK = () => innerWidth < innerHeight ? 1.3 : 1;
function workCam(px, py, pz, lx, ly, lz) { const k = wideK(); if (innerHeight < 520) { ly -= .045; py -= .02; } (G.cine ||= { p: new V3(), l: new V3() }).w = 1; G.cine.p.set(lerp(lx, px, k), lerp(ly, py, k), lerp(lz, pz, k)); G.cine.l.set(lx, ly, lz); }
function workAim(y) { _nd.set(PL.mx * 2 - 1, 1 - PL.my * 2); _ray.setFromCamera(_nd, G.camera); const r = _ray.ray, t = (y - r.origin.y) / (r.direction.y || -1e-6); return t > 0 && t < 4 ? [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t] : null; }
function cursorTo(x, y, z) { if (!PL.locked && !PL.key) return; _p.set(x, y, z).project(G.camera); CUR.x = clamp((_p.x + 1) / 2) * innerWidth; CUR.y = clamp((1 - _p.y) / 2) * innerHeight; const a = PL.ax, b = PL.ay; moveCursor(0, 0); PL.ax = a; PL.ay = b; }
function nice(w, msg, k = 1) { // a small flourish, worth a little on the tip
  w.msg = msg; w.good = k; if (!k) return; const c = w.c; if (c) c.fine = (c.fine || 0) + 1; bump('fine'); [988, 1318].forEach((f, i) => AU.tone(f, .22, { v: .09, at: i * .07, type: 'triangle' })); FX.burst('star', (c ? c.group.position.clone() : w.st.center.clone()).add(new V3(0, c ? c.d.h + .02 : .1, 0)), 7, { size: .032, speed: .3, up: .5, g: .8, color: ['#ffe08a', '#ffffff', '#8fd0c0'] });
}

/* ---------- tea tap and milk bottle: how far you pull sets the flow ---------- */
const pourWork = o => ({
  begin(w) { const s = w.st.slot; G.modeSlot = s; w.p = w.f = 0; w.goal = w.st.goal(w.c); w.start = w.st.amt(w.c); o.begin(w, s); },
  down(w) { w.p = Math.max(w.p, .16); w.wait = 0; w.msg = ''; }, up(w) { w.wait = .16; },
  move(w, dt) {
    const c = w.c, ready = c.blend > .95; if (w.down && !w.fin) { const near = w.goal === null ? 1 : clamp((w.goal - w.st.amt(c)) / .12, .3, 1); w.p = w.auto ? damp(w.p, .72 * near, 7, dt) : clamp(w.p + o.pull(w) / pullPx(), 0, 1); } else w.p = damp(w.p, 0, 22, dt);
    w.f = damp(w.f, w.p < .06 ? 0 : Math.pow(w.p, 1.25), w.down ? 20 : 40, dt); if (w.f < .012) w.f = 0; o.pose(w, dt);
    if (w.f && ready && (!w.fin || w.msg === '')) { const a = pourRate(c) * 1.6 * w.f * dt, on = w.st.flow(c, a, .0026 + .0046 * w.f); w.any = true; if (on === false) { w.p = w.f = 0; if (!w.fin) { w.msg = S.up.spout ? 'Stopped at the line' : ''; finishWork(.3); } } } else AU.loop('pour', false);
    if (c.fill > 1.005 && !w.fin) { w.msg = 'Full to the brim'; w.p = w.f = 0; finishWork(.45); } const m = w.st.mark(c); if (m !== null && !w.fin) showMark(c, m);
    if (w.wait > 0 && !w.down && (w.wait -= dt) <= 0) { const e = w.goal === null ? null : (w.st.amt(c) - w.goal) / tolNow(); if (e === null) { if (w.any) finishWork(.15); } else if (e > -.045) { if (Math.abs(e) <= FINE && !S.up.spout && !w.done) { w.done = 1; nice(w, 'Right on the line'); } else w.msg = !w.any ? '' : e > .045 ? 'A bit over' : 'Good pour'; finishWork(w.good ? .55 : .25); } }
  },
  text(w) { const e = w.goal === null ? null : (w.st.amt(w.c) - w.goal) / tolNow(); return e === null ? 'Not on this order' : w.down && w.f ? Math.abs(e) < .035 ? 'Stop there!' : e > 0 ? 'Too much!' : e > -.13 ? 'Ease off now' : o.go : w.any && !w.fin ? 'A little more' : o.hint; },
  end(w) { o.end?.(w); AU.loop('pour', false); },
});
WORK.tea = pourWork({ hint: 'Grab the tap and pull it down', go: 'Pull further to pour faster', pull: w => w.dy, begin(w, s) { const p = innerWidth < innerHeight; workCam(s.x + (p ? .06 : .16), s.y + .37, s.z - .6, s.x - (p ? 0 : .03), s.y + .185, s.z + .02); },
  pose(w) { const b = w.st.brewer, a = .06 - w.p * 1.3; b.pull = w.p; const y = CT + .285 + Math.cos(a) * .088, z = 2.528 + Math.sin(a) * .088; showHand(w, 'grip', b.x, y, z, .4, .1 - w.p * .75, -.25, 0); }, end(w) { w.st.brewer.pull = 0; } });
WORK.milk = pourWork({ hint: 'Drag toward the cup to tip the bottle', go: 'Tip further to pour faster', pull: w => (w.dy + w.dx * -1) * .8, begin(w, s) { workCam(s.x + .02, s.y + .4, s.z - .66, s.x - .06, s.y + .165, s.z + .02); w.r = 0; },
  pose(w, dt) { // the mouth of the bottle stays over the cup while the body swings round
    const b = w.st.bottle, c = w.c, h = b.userData.h * .84, s = w.st.slot; w.in = damp(w.in || 0, w.fin && w.f < .02 ? 0 : 1, 9, dt); w.r = damp(w.r, w.fin ? .5 : .95 + w.p * 1.05, 14, dt); const a = -w.r, mx = s.x - .034, my = s.y + c.d.h + .062, x = mx + Math.sin(a) * h, y = my - Math.cos(a) * h, k = smooth(clamp(w.in)); w.rest ||= { p: b.position.clone(), g: b.parent.position };
    _s.set(x - w.rest.g.x, y - w.rest.g.y, s.z - w.rest.g.z); b.position.lerpVectors(w.rest.p, _s, k); b.position.y += Math.sin(k * Math.PI) * .09; b.rotation.z = -a * -1 * k; w.st.nozzle.set(mx + .012, my - .008, s.z);
    const g = b.position, t = b.rotation.z, q = .085; showHand(w, 'grip', w.rest.g.x + g.x - Math.sin(t) * q, w.rest.g.y + g.y + Math.cos(t) * q, w.rest.g.z + g.z, .99, 0, .55, 0); }, end(w) { const b = w.st.bottle; if (w.rest) { b.position.copy(w.rest.p); b.rotation.z = 0; } } });

/* ---------- syrup: push the pump all the way down, let it rise, again ---------- */
WORK.pump = {
  begin(w) { const s = w.st.slot; G.modeSlot = s; w.d = 0; w.arm = true; const t = spec(w.c), id = w.st.id.slice(6); w.want = t && RMAP[t.r].syrup === id ? t.sweet : 0; workCam(s.x + .05, s.y + .4, s.z - .52, s.x, s.y + .16, s.z + .04); },
  up(w) { if (w.moved < 14 && w.t - w.press < .3 && !w.auto) w.bounce = .28; },
  move(w, dt) {
    const c = w.c, st = w.st, was = w.d; if (w.down && !w.fin) { if (w.auto) { w.ph = (w.ph || 0) + dt * 3.4; w.d = .5 - .5 * Math.cos(w.ph * Math.PI); } else w.d = clamp(w.d + w.dy / pullPx() * 1.55 - dt * .5); } else if (w.bounce > 0) { w.bounce -= dt; w.d = damp(w.d, .42, 16, dt); w.msg = 'Drag it all the way down'; } else { w.d = damp(w.d, 0, 11, dt); w.ph = 0; }
    if (w.d < .32 && !w.arm) { w.arm = true; AU.hiss(.09, { v: .05, f: 420, to: 700, q: 3 }); } if (w.arm && w.d > was + .002 && Math.random() < dt * 9) AU.hiss(.05, { v: .04, f: 300 + w.d * 300, q: 4 });
    if (w.arm && w.d > .86 && c.blend > .9 && c.pumps < 4) { w.arm = false; w.msg = ''; st.squirt(c); AU.pump(); const n = _p.set(st.slot.x, CT + .3, 2.585); for (let i = 0; i < 9; i++) FX.emit('dot', _s.set(n.x + rand(-.004, .004), n.y - i * .012, n.z + rand(-.004, .004)), { size: .012, color: SYRUPS[st.id.slice(6)].color, vy: -.7, g: 2, life: .16 + i * .004 }); FX.burst('dot', _s.set(n.x, c.group.position.y + c.surfaceY() + .01, n.z), 4, { size: .008, speed: .16, up: .4, g: 3, life: .3, color: SYRUPS[st.id.slice(6)].color }); if (w.want && c.pumps >= w.want) { w.msg = 'That is the one'; finishWork(.42); } else if (c.pumps >= 4) { w.msg = 'That is plenty'; finishWork(.3); } }
    st.press = w.d; showHand(w, 'grip', st.slot.x + .008, CT + .383 - w.d * .062, 2.69, .5, .5, -.15, 0);
  },
  text: w => w.want ? 'Push the pump all the way down' : 'Not on this order', big: w => w.want ? `${w.c.pumps} / ${w.want}` : w.c.pumps, end(w) { w.st.press = 0; },
};

/* ---------- ice, pearls and jelly: dig in, carry, tip into the cup ---------- */
const SCOOPS = { ice: { n: 5, y: .155, hint: 'Hold and dig into the ice', geo: () => new RoundedBoxGeometry(.026, .026, .026, 2, .005), mat: () => new THREE.MeshStandardMaterial({ color: '#eafaff', roughness: .08, transparent: true, opacity: .8, envMapIntensity: 2 }), snd: () => { for (let i = 0; i < 2; i++) AU.tone(rand(1900, 4200), .09, { v: .06, at: i * .03, type: 'triangle' }); } },
  pearls: { n: 20, y: .18, hint: 'Hold and dig into the pearls', geo: () => new THREE.SphereGeometry(.0082, 12, 9), mat: () => new THREE.MeshStandardMaterial({ color: '#2a1510', roughness: .12 }), snd: () => AU.tone(rand(180, 340), .07, { v: .09, to: 110 }) },
  mochi: { n: 12, y: .18, hint: 'Hold and dig into the mochi', geo: () => new THREE.SphereGeometry(.0095, 12, 9), mat: () => new THREE.MeshStandardMaterial({ color: '#fbdfe6', roughness: .6 }), snd: () => AU.tone(rand(160, 260), .08, { v: .08, to: 100 }) },
  jelly: { n: 14, y: .18, hint: 'Hold and dig into the jelly', geo: () => new RoundedBoxGeometry(.016, .014, .016, 2, .003), mat: () => new THREE.MeshStandardMaterial({ color: '#f7c04a', roughness: .12, transparent: true, opacity: .92 }), snd: () => AU.tone(rand(220, 420), .08, { v: .08, to: 140 }) } };
WORK.scoop = {
  begin(w) {
    const st = w.st, id = w.id = st.id, C = w.C = SCOOPS[id], [bx, bz] = st.bin; w.cup = new V3(bx - (id === 'ice' ? .03 : .02), CT + .003, 2.37); G.modeSlot = w.cup; WP.pcs ||= {}; w.im = WP.pcs[id] ||= (() => { const m = new THREE.InstancedMesh(C.geo(), C.mat(), 24); m.frustumCulled = false; m.count = 0; G.scene.add(m); return m; })(); w.load = 0; w.pc = []; const T = w.tool = st.tool; w.home = { p: T.position.clone(), q: T.quaternion.clone(), par: T.parent }; G.scene.attach(T); w.pos = T.position.clone(); const t = spec(w.c); w.want = id === 'ice' ? (t ? t.ice : 0) : t && RMAP[t.r].addin === id ? 1 : 0;
    workCam(bx - .03, CT + .63, 1.96, bx - .03, CT + .115, 2.47); w.a = [bx, bz]; w.cur0 = .22;
  },
  down(w) { w.dig = 0; }, near: (w, x, z) => Math.hypot(x - w.cup.x, z - w.cup.z), inBin: (w, x, z) => Math.abs(x - w.st.bin[0]) < w.st.bin[2] * 1.12 && Math.abs(z - w.st.bin[1]) < w.st.bin[3] * 1.12,
  up(w) { if (!w.auto) this.aim(w); if (!w.tip && w.load >= .3 && this.near(w, ...w.a) < .1) this.pour(w); },
  aim(w) { const [bx] = w.st.bin, a = w.cur0 <= 0 && workAim(CT + .2); if (!a) return; a[0] = clamp(a[0], bx - .36, bx + .36); a[1] = clamp(a[1], 2.33, 2.86); const d = this.near(w, ...a); if (w.load > .3 && d < .1) { const k = .55 * (1 - d / .1) + .3; a[0] = lerp(a[0], w.cup.x, k); a[1] = lerp(a[1], w.cup.z, k); } w.a = a; },
  pour(w) { w.tip = .62; w.off = this.near(w, ...w.a); },
  move(w, dt) {
    const T = w.tool, [bx, bz, rx, rz] = w.st.bin, c = w.c, C = w.C, full = w.load >= 1; if (w.cur0 > 0 && (w.cur0 -= dt) <= 0) cursorTo(bx, CT + .2, bz);
    if (w.auto && w.down && !w.tip) { const to = full ? [w.cup.x, w.cup.z] : [bx + Math.sin(w.t * 9) * rx * .5, bz]; w.a = [damp(w.a[0], to[0], 9, dt), damp(w.a[1], to[1], 9, dt)]; if (full && this.near(w, ...w.a) < .02) this.pour(w); } else if (!w.tip) this.aim(w);
    const over = this.inBin(w, ...w.a), dig = w.down && over && !w.tip && !w.fin && w.load < 1; const goal = _p.set(w.a[0], CT + (dig ? C.y : over && !w.load ? C.y + .06 : Math.max(C.y + .1, this.near(w, ...w.a) < .12 ? c.d.h + .075 : 0)), w.a[1]), px = w.pos.x, pz = w.pos.z; if (this.near(w, ...w.a) < .12) goal.z += .012; w.pos.lerp(goal, 1 - Math.exp(-(dig ? 20 : 17) * dt));
    if (dig) { const was = w.load; w.load = Math.min(1, w.load + dt * 1.25 + Math.hypot(w.pos.x - px, w.pos.z - pz) * 5); for (let i = Math.floor(was * C.n); i < Math.floor(w.load * C.n); i++) { w.pc.push({ s: 0, r: new THREE.Euler(rand(3), rand(3), rand(3)), l: w.id === 'ice' ? new V3((i % 2 ? .017 : -.017) + rand(-.004, .004), -.002 + (i >> 2) * .02, -.03 + ((i >> 1) % 2) * .032 + rand(-.004, .004)) : (() => { const a = i * 2.4, r = Math.sqrt(((i % 9) + .4) / 9) * .026; return new V3(Math.cos(a) * r, -.01 + Math.floor(i / 9) * .011, Math.sin(a) * r); })() }); if (i % (w.id === 'ice' ? 1 : 3) === 0) { C.snd(); FX.emit('dot', w.pos, { size: .009, color: w.id === 'ice' ? '#eafaff' : ADDINS[w.id].color, vy: .4, vx: rand(-.2, .2), vz: rand(-.2, .2), g: 3, life: .3 }); } } if (w.load >= 1) AU.pick(); }
    if (w.tip) { w.tip -= dt; const n = Math.floor((.62 - w.tip) / .26 * C.n); w.pc.filter(p => p.s === 0).forEach((p, i) => { const k = C.n - w.pc.filter(q => q.s === 0).length + i; if (k < n) { p.s = 1; p.p = p.l.clone().applyMatrix4(T.matrixWorld); const out = w.off > .06 && Math.random() < .35, a = rand(TAU), r = out ? rand(.07, .1) : Math.sqrt(rand()) * .026, fy = out ? CT : w.cup.y + c.surfaceY(), h = Math.max(.02, p.p.y - fy), tt = Math.sqrt(2 * h / 4.2); p.fy = fy; p.out = out; p.v = new V3((w.cup.x + Math.cos(a) * r - p.p.x) / tt, 0, (w.cup.z + Math.sin(a) * r - p.p.z) / tt); } }); if (w.tip <= 0) { w.tip = 0; w.load = 0; w.pc = w.pc.filter(p => p.s === 1); } }
    for (const p of w.pc) if (p.s === 1) { p.v.y -= 4.2 * dt; p.p.addScaledVector(p.v, dt); p.r.x += dt * 9; p.r.z += dt * 7; if (p.p.y <= p.fy) { if (p.out && !p.b) { p.b = 1; p.p.y = p.fy; p.v.set(p.v.x * .5, .5, p.v.z * .5); p.r.x += 1; C.snd(); } else if (p.out) { p.s = 2; } else { p.s = 2; C.snd(); FX.emit('dot', _s.set(p.p.x, p.fy + .01, p.p.z), { size: .009, color: c.fill > .1 ? c.mixColor() : '#e4f7ff', vy: .5, vx: rand(-.14, .14), vz: rand(-.14, .14), g: 3, life: .3 }); w.got = (w.got || 0) + 1; } } }
    if (w.got && !w.pc.some(p => p.s === 1) && !w.tip) { w.got = 0; w.pc = []; w.st.add(c); UI.dirty = true; w.n = (w.n || 0) + 1; const v = w.id === 'ice' ? c.ice : 1; if (w.id !== 'ice' || v >= (w.want || 1) || v >= 3 || G.ice <= 0) { w.msg = w.want ? 'In it goes' : 'There'; finishWork(.22); } }
    const tk = w.tip ? smooth(clamp(Math.min((.62 - w.tip) / .16, w.tip / .14))) : 0; w.rx = damp(w.rx || 0, dig ? -.42 : 0, 14, dt); T.position.copy(w.pos); if (w.fin) T.position.y += .02; T.rotation.set(w.rx - tk * .25, Math.PI + .62, -tk * 1.75, 'YXZ'); T.updateMatrixWorld(true); _s.set(0, w.id === 'ice' ? .016 : .04, w.id === 'ice' ? .125 : .15).applyMatrix4(T.matrixWorld); showHand(w, 'hold', _s.x, _s.y, _s.z, .8, w.rx * .8 + (w.id === 'ice' ? .1 : .25), .62, -tk * .5);
    const im = w.im, o = Cup._o ||= new THREE.Object3D(); let i = 0; for (const p of w.pc) { if (p.s === 2 || i >= 24) continue; p.s ? o.position.copy(p.p) : o.position.copy(p.l).applyMatrix4(T.matrixWorld); o.rotation.copy(p.r); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(i++, o.matrix); } im.count = i; im.instanceMatrix.needsUpdate = true;
  },
  text(w) { return w.tip || w.pc.some(p => p.s === 1) ? 'Splash!' : w.load >= 1 ? 'Carry it over the cup and let go' : w.load ? 'Dig a little deeper' : !w.want ? 'Not on this order' : w.n ? 'One more scoop' : w.C.hint; }, big: w => w.id === 'ice' && w.want ? `${w.c.ice} / ${w.want}` : '',
  end(w) { const T = w.tool, h = w.home; h.par.attach(T); T.position.copy(h.p); T.quaternion.copy(h.q); T.scale.setScalar(1); w.im.count = 0; if (w.got || w.pc.some(p => p.s === 1 && !p.out)) { if (!w.c.dead && heldCup() === w.c) w.st.add(w.c); } },
};

/* ---------- lid: pull the lever, then stab the straw ---------- */
WORK.lid = {
  begin(w) { const c = w.c, s = w.st.slot; G.modeSlot = s; w.a = 0; w.s = 'lever'; c.makeLid(); c.strawM.visible = false; const H = c.lidM.userData.h; w.gap = .016 + H; w.travel = CT + .44 - w.gap - (s.y + c.d.h + .002); w.st.travel = w.travel; workCam(-.2, CT + .56, .98, -.335, CT + .4, 0); },
  down(w) { if (w.s === 'straw' && w.st2 > .34 && !w.jab) { w.jab = .001; w.at = w.sw; } },
  move(w, dt) {
    const c = w.c, st = w.st; if (!c.lidM) return endWork();
    if (w.s === 'lever') {
      const was = w.a; if (w.down && c.blend > .8) { if (w.auto) w.a = Math.min(1, w.a + dt * 1.7); else w.a = clamp(w.a + w.dy / pullPx() * (w.a > .74 ? .62 : 1.02)); } else w.a = damp(w.a, 0, 9, dt);
      for (let i = 1; i < 8; i++) if (was < i / 8 && w.a >= i / 8) AU.tone(260 + i * 26, .035, { v: .06, type: 'square' }); c.lidM.position.y = CT + .44 - w.a * w.travel - w.gap - c.group.position.y; const k = clamp((w.a - .74) / .26); c.group.scale.y = 1 - k * .025; G.cine.p.y = lerp(CT + .4, CT + .56, wideK()) - w.a * .03 + (k ? Math.sin(G.t * 70) * .0015 * k : 0);
      if (w.a >= .985) { w.s = 'straw'; w.st2 = 0; w.down = !!w.auto; w.hv = 0; c.group.scale.y = 1; c.addLid(); c.strawM.visible = false; AU.seal(); AU.tone(90, .16, { v: .22, to: 45 }); FX.burst('puff', c.group.position.clone().add(new V3(0, c.d.h, .04)), 5, { size: .05, speed: .35, a: .5, life: .4 }); UI.dirty = true; w.cam = 1; w.ph = rand(TAU); }
    } else {
      w.st2 += dt; w.a = damp(w.a, 0, 7, dt); G.modeSlot = w.out ||= new V3(-.4, CT + .003, .27); const s = c.group.position, top = c.d.h + .002 + c.lidM.userData.h, S0 = c.strawM; workCam(-.38, CT + top + .19, .78, -.395, CT + top - .025, .27); S0.visible = w.st2 > .2; w.sw = Math.sin(w.t * 2.7 / Math.sqrt(tolNow()) + w.ph) * .036; if (w.auto && w.down && !w.jab && Math.abs(w.sw) < .006 && w.st2 > .4) { w.jab = .001; w.at = w.sw; }
      const y0 = w.st2 < .4 ? .3 - smooth(clamp(w.st2 / .4)) * .1 : .2, Y = S0.position; if (!w.jab) { Y.set(w.sw, y0 + c.lidM.userData.h * .55, 0); S0.rotation.z = -w.sw * 2; }
      else { w.jab += dt; const hit = Math.abs(w.at) < .0155 * Math.sqrt(tolNow()), k = clamp(w.jab / .09); if (hit) { Y.x = lerp(w.at, 0, k); Y.y = lerp(y0 + c.lidM.userData.h * .55, c.strawY, k * k); S0.rotation.z = lerp(0, -.1, k); if (k >= 1 && !w.pop) { w.pop = 1; AU.tone(700, .07, { v: .2, type: 'triangle', to: 180 }); AU.hiss(.05, { v: .16, f: 1500 }); FX.burst('dot', s.clone().add(new V3(0, top, 0)), 6, { size: .008, speed: .3, up: .5, g: 3, life: .35, color: c.fill > .1 ? c.mixColor() : '#fff' }); if (Math.abs(w.at) < .0075 * Math.sqrt(tolNow()) && !w.miss) nice(w, 'Clean pop!'); else w.msg = 'Pop!'; finishWork(.42); } }
        else { Y.y = y0 + c.lidM.userData.h * .55 - Math.sin(clamp(w.jab / .24) * Math.PI) * .062; S0.rotation.z = -Math.sign(w.at) * Math.sin(clamp(w.jab / .24) * Math.PI) * .5; if (w.jab > .1 && !w.tk) { w.tk = 1; AU.tok(); w.msg = 'Off the edge, try again'; } if (w.jab > .26) { w.jab = 0; w.tk = 0; w.miss = 1; } } }
    }
    st.a = w.a; if (w.s === 'lever') { const a = w.a * 1.12, y = .102 * Math.cos(a) - .236 * Math.sin(a), z = .102 * Math.sin(a) + .236 * Math.cos(a); showHand(w, 'grip', -.4 + .172, CT + .61 + y, -.05 + z, .56, .15 + w.a * .7, -.2, 0); }
    else { const p = _s.set(c.strawM.position.x, c.strawM.position.y + .075, 0).add(c.group.position); const h = showHand(w, 'pinch', p.x, p.y + c.lidM.position.y, p.z, .56, .35, .3, 0); if (WP.h_grip) WP.h_grip.visible = false; h.visible = c.strawM.visible && w.hv > .04 && !w.pop; }
  },
  text(w) { return w.s === 'lever' ? w.a > .74 ? 'A bit more…' : 'Pull the lever down' : `${PL.touch ? 'Tap' : 'Click'} when the straw is over the middle`; },
  back(w) { if (!w.c.lid) w.c.dropLid(); }, end(w) { const c = w.c; w.st.a = 0; c.group.scale.y = 1; if (c.lid && c.strawM) { c.strawM.visible = true; c.strawM.position.set(0, c.strawY, 0); c.strawM.rotation.z = -.1; } else c.dropLid(); },
};

/* ---------- brewing: lift the kettle off the flame, then wet every leaf ---------- */
WORK.brew = {
  begin(w) {
    const b = w.b = w.st.brewer; w.kind = G.held.kind; const g = brewKit(), T = TEAS[w.kind]; g.visible = true; w.s = 'heat'; w.v = 38; w.vel = 0; w.water = 1; w.q = 1; w.B = new V3(b.x + .19, CT, 2.385); w.K = new V3(b.x - .06, CT + .002, 2.385); WP.burner.position.copy(w.B); WP.dial.position.set(b.x + .335, CT, 2.47); WP.dial.rotation.set(0, .3, 0); WP.dial.scale.setScalar(1.12); WP.basket.position.copy(w.K); WP.basket.scale.setScalar(1); WP.kettle.position.set(w.B.x, CT + .048, w.B.z); WP.kettle.rotation.z = 0; for (const l of WP.lp) l.w = 0; w.dry = new THREE.Color(T.leaf).multiplyScalar(1.25); w.wet = new THREE.Color(T.leaf).lerp(_c.set('#1c2a14'), .5); this.leaves(w, true); drawDial(w.kind); AU.scoop();
    workCam(b.x + .06, CT + .46, 1.9, b.x + .06, CT + .1, 2.4); w.kp = WP.kettle.position; b.st.outl.forEach(m => m.visible = false);
  },
  leaves(w, all) { const im = WP.lv, o = Cup._o ||= new THREE.Object3D(); WP.lp.forEach((l, i) => { if (!all && l.w === l.lw) return; l.lw = l.w; o.position.set(l.x, l.y + l.w * .006, l.z); o.rotation.set(l.a * (1 - l.w * .6), l.r, l.b * (1 - l.w * .6)); o.scale.setScalar(.8 + l.w * .5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, _c.copy(w.dry).lerp(w.wet, l.w)); }); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; },
  down(w) { if (w.s !== 'heat') return; if (w.auto) return; if (w.v < 58) { w.msg = 'Not hot yet'; return; } this.lift(w); },
  lift(w) { const e = w.v - WATER[w.kind][0], a = Math.abs(e) / tolNow() / (S.up.kettle2 ? 1.6 : 1); w.s = 'pour'; w.tl = 0; w.q = a <= 3.5 ? 1 : a <= 8 ? .95 : .86; w.note = w.q === 1 ? '' : e > 0 ? 'Water was too hot' : 'Water was too cool'; w.msg = ''; w.say = w.q === 1 ? `${Math.round(w.v)} degrees, spot on` : `${Math.round(w.v)} degrees, ${e > 0 ? 'a bit hot' : 'a bit cool'}`; if (w.q === 1) { AU.ready(); bump('water'); } else AU.tone(330, .2, { v: .1, type: 'triangle', to: 260 }); AU.loop('kettle', false); AU.loop('whistle', false); WP.flames.visible = false; w.aim = [w.B.x - .12, w.B.z]; const h = w.kp; cursorTo(h.x - .1, CT + .05, h.z); w.off = null; },
  move(w, dt) {
    const K = WP.kettle, kp = w.kp, b = w.b; if (G.held?.type !== 'leaves' && !w.fin) return endWork(); if (b.state === 'brew') { toast('That brewer was just started'); return endWork(); }
    if (w.s === 'heat') {
      WP.flames.visible = true; WP.flames.children.forEach((m, i) => m.scale.setScalar(.85 + .3 * Math.sin(G.t * 21 + i * 2.2))); w.vel = Math.min(46, w.vel + dt * 46); w.v += w.vel * dt / Math.sqrt(tolNow()); const f = clamp((w.v - 40) / 60); AU.loop('kettle', true, { f: 420 + f * 1500, q: 1.2, v: .02 + f * .05 }); if (f > .55) AU.loop('whistle', true, { f: 1500 + f * 1300, q: 26, v: (f - .55) * .5 }); if (Math.random() < dt * f * 34) FX.emit('puff', _p.set(kp.x - .15, kp.y + .13, kp.z), { size: .035, grow: .1, a: .35, vy: .3, vx: -.12, life: .7 }); kp.set(w.B.x + Math.sin(G.t * 47) * .0012 * f, CT + .048 + Math.abs(Math.sin(G.t * 39)) * .0022 * f * f, w.B.z); K.rotation.z = 0; if (w.v > 60) w.msg = '';
      if (w.auto && w.down && w.v >= WATER[w.kind][0] - 1) this.lift(w); else if (w.v >= 103) { w.v = 103; this.lift(w); FX.burst('puff', kp, 8, { size: .08, speed: .4, a: .5 }); }
    } else if (w.s === 'pour') {
      w.tl += dt; const a = w.auto && w.down ? (() => { const t = w.t * 5.2, r = .012 + .034 * (.5 + .5 * Math.sin(w.t * 1.7)); return [w.K.x + Math.cos(t) * r, w.K.z + Math.sin(t) * r]; })() : workAim(CT + .04); if (a) { if (!PL.locked && w.off === null && !w.auto) w.off = 0; w.aim = [clamp(a[0], w.K.x - .16, w.B.x + .12), clamp(a[1], 2.3, 2.5)]; }
      const [x, z] = w.aim, d = Math.hypot(x - w.K.x, z - w.K.z), over = d < .085, pour = w.down && over && w.water > 0 && w.tl > .22 && !w.fin; w.pt = damp(w.pt || 0, pour ? 1 : 0, 14, dt); const tilt = w.pt * .5; // the tip of the spout sits over the point you aim at
      const ca = Math.cos(tilt), sa = Math.sin(tilt), sx = -.148 * ca - .122 * sa, sy = -.148 * sa + .122 * ca; _s.set(x - sx, CT + .185 - sy + (w.fin ? .03 : 0), z); kp.lerp(_s, 1 - Math.exp(-(w.tl < .3 ? 11 : 24) * dt)); K.rotation.z = tilt; const tx = kp.x + sx, ty = kp.y + sy, tz = kp.z;
      if (pour && w.pt > .55) { w.water -= dt / 3; const y1 = CT + .034; streamM.visible = true; streamM.material.color.set('#dff3f2'); streamM.position.set(tx - .004, (ty + y1) / 2, tz); streamM.scale.set(.0042, ty - y1, .0042); AU.loop('pour', true, { f: 1500 + Math.sin(G.t * 8) * 200, v: .12 }); const lx = tx - w.K.x, lz = tz - w.K.z; let ch = 0; for (const l of WP.lp) { const q = Math.hypot(l.x - lx, l.z - lz); if (q < .025 && l.w < 1) { l.w = Math.min(1, l.w + dt * 5.2 * (1.25 - q / .025)); ch = 1; } } if (ch) this.leaves(w); if (Math.random() < dt * 30) FX.emit('puff', _p.set(tx + rand(-.03, .03), CT + .05, tz + rand(-.03, .03)), { size: .04, grow: .1, a: .28, vy: .24, life: .8 }); if (Math.random() < dt * 40) FX.emit('dot', _p.set(tx, y1, tz), { size: .006, color: '#dff3f2', vy: .3, vx: rand(-.12, .12), vz: rand(-.12, .12), g: 2.4, life: .25 }); } else AU.loop('pour', false);
      w.cov = WP.lp.reduce((s, l) => s + Math.min(1, l.w * 1.15), 0) / WP.lp.length; if (!w.fin && (w.cov > .94 || w.water <= 0)) { w.bloom = w.cov > .86; if (w.bloom) nice(w, 'Full bloom, an extra cup'); else { w.msg = 'Some leaves stayed dry'; w.q *= .97; } w.s = 'drop'; w.dt0 = 0; AU.loop('pour', false); }
    } else { w.dt0 += dt; w.pt = damp(w.pt, 0, 12, dt); K.rotation.z = w.pt * .5; kp.x = damp(kp.x, w.B.x, 7, dt); kp.y = damp(kp.y, CT + .05, 7, dt); const k = smooth(clamp((w.dt0 - .42) / .34)); WP.basket.position.set(lerp(w.K.x, b.x, k), lerp(w.K.y, CT + .5, k) + Math.sin(k * Math.PI) * .06, lerp(w.K.z, 2.67, k)); WP.basket.scale.setScalar(1 - k * .25); if (w.dt0 > .78) { beginBrew(b, w.kind, { q: w.q, note: w.note, bloom: w.bloom ? 1 : 0 }); return endWork(); } }
    WP.needle.rotation.z = WP.dialA(w.v) * -1; w.hv = w.s === 'heat' ? damp(w.hv || 0, .3, 5, dt) : w.hv; const t = K.rotation.z, hx = .118, hy = .092; const h = showHand(w, 'grip', kp.x + Math.cos(t) * hx - Math.sin(t) * hy, kp.y + Math.sin(t) * hx + Math.cos(t) * hy, kp.z, .42, 0, .2, 0); h.scale.x = -.42; if (w.s === 'heat' || w.s === 'drop') h.visible = false;
  },
  text(w) { return w.s === 'heat' ? w.v > WATER[w.kind][0] - 8 * tolNow() ? 'Now! Lift it off' : `Lift the kettle in the green` : w.s === 'pour' ? w.tl < .9 ? w.say : w.down ? 'Swirl over the dry leaves' : 'Hold and pour over the leaves' : ''; }, big: w => w.s === 'heat' ? Math.round(w.v) + '°' : w.s === 'pour' && w.tl > .9 ? Math.round(clamp(w.cov / .94) * 100) + '%' : '',
  back(w) { if (w.s === 'pour' && w.cov > .3) beginBrew(w.b, w.kind, { q: w.q * .97, note: w.note, bloom: 0 }); },
};

/* ---------- wiping up, and the breaker ---------- */
WORK.wipe = {
  begin(w) { const o = w.st.mess, p = o.g.position; w.o = o; w.d = 0; w.p = [p.x + .1, p.z]; w.pos = new V3(p.x + .16, CT + .03, p.z); const s = w.back ? -1 : 1; workCam(p.x, CT + .44, p.z + s * .4, p.x, CT, p.z); if (!WP.cloth) { const g = new RoundedBoxGeometry(.13, .016, .1, 6, .007), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + Math.sin(q.getX(i) * 70) * .003 + Math.cos(q.getZ(i) * 60) * .003); g.computeVertexNormals(); WP.cloth = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#8fd0c0', roughness: .95 })); G.scene.add(WP.cloth); } WP.cloth.visible = true; w.cur0 = .2; },
  move(w, dt) {
    const o = w.o; if (!o.on) return endWork(); const g = o.g.position; if ((w.cur0 -= dt) < 0 && !w.cz) { w.cz = 1; cursorTo(g.x + .08, CT, g.z); } if (w.auto && w.down) w.p = [g.x + Math.sin(w.t * 13) * .07, g.z]; else if (w.cz) { const a = workAim(CT + .01); if (a) w.p = [clamp(a[0], g.x - .3, g.x + .3), clamp(a[1], g.z - .2, g.z + .2)]; } const x = w.pos.x, z = w.pos.z; w.pos.lerp(_p.set(w.p[0], CT + (w.down ? .014 : .05), w.p[1]), 1 - Math.exp(-24 * dt)); const v = Math.hypot(w.pos.x - x, w.pos.z - z), on = Math.hypot(w.pos.x - g.x, w.pos.z - g.z) < .15;
    if (w.down && on && !w.fin) { w.d += v; AU.loop('rub', v > .001, { f: 1400 + v * 40000, q: 2, v: Math.min(.12, v * 9) }); if (Math.random() < v * 26) FX.emit('puff', _p.set(w.pos.x + rand(-.05, .05), CT + .02, w.pos.z + rand(-.04, .04)), { size: .018, grow: .01, a: .8, vy: .1, life: .5, color: '#ffffff' }); } else AU.loop('rub', false);
    const k = clamp(w.d / .85); o.m.material.opacity = .82 * (1 - k * .95); if (k >= 1 && !w.fin) { w.msg = 'Spotless'; w.ok = 1; w.st.raw(); w.o = { ...o, on: true, m: { material: {} } }; finishWork(.3); } WP.cloth.position.copy(w.pos); WP.cloth.rotation.y = Math.sin(w.t * 3) * .06 + (w.pos.x - g.x) * 1.5; WP.cloth.rotation.z = clamp((x - w.pos.x) * 12, -.25, .25); showHand(w, 'hold', w.pos.x, w.pos.y + .03, w.pos.z + (w.back ? .02 : -.02), .92, .2, -.1, 0);
  },
  text: () => 'Hold and scrub', end(w) { WP.cloth.visible = false; if (!w.ok) w.st.mess.m.material.opacity = .82; },
};
WORK.flick = { begin(w) { w.a = 0; w.back = false; workCam(4.4, 1.56, 2.3, 4.46, 1.51, 3); },
  move(w, dt) { if (G.power && !w.fin) return endWork(); if (!w.fin) { w.a = w.down ? w.auto ? Math.min(1, w.a + dt * 3) : clamp(w.a - w.dy / pullPx() * 1.2) : damp(w.a, 0, 8, dt); G.lever.rotation.x = Math.PI * (1 - w.a * .8); if (w.a > .93) { w.msg = 'Let there be light'; w.st.raw(); finishWork(.45); } } }, text: () => 'Push the switch up', end(w) { if (!w.fin && !G.power) G.lever.rotation.x = Math.PI; } };
