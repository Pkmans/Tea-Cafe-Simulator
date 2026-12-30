/* ============================================================
   CRAFT — the hands-on parts of a drink:
   water temperature, the shaking groove, and cream piped by hand
   ============================================================ */
const INPLAY = ['play', 'pos', 'top', 'shake', 'pipe', 'kettle', 'talk'];
const craftOn = () => S.opt.craft !== 'simple';
const easeT = () => NET.on ? .85 : ['pipe', 'shake', 'kettle', 'top'].includes(G.mode) ? .4 : G.mode === 'pos' ? .5 : 1; // the shop waits a little while your hands are busy
const tolNow = () => DIFF[S.opt.diff].tol;

/* ---------- Water: heat the kettle, let go at the right temperature ---------- */
const WATER = { jasmine: [80, 'Green tea scalds easily'], oolong: [89, 'Hot, not boiling'], black: [96, 'Black tea loves near boiling'], hojicha: [92, 'Roasted leaves like it hot'] };
let kettleM;
function buildKettle() {
  const k = new Kit(); k.lat('gloss', '#2c6f5e', spl([[0, 0], [.085, 0], [.098, .02], [.09, .07], [.06, .115], [.05, .125]], 26).concat([[0, .125]]), 0, 0, 0, 38); k.lat('metal', '#e3b053', [[0, 0], [.054, 0], [.05, .012], [0, .016]], 0, .124, 0, 30); k.sph('satin', '#3b2b26', .015, 0, .15, 0, 1, 1, 1, 14);
  k.add(tube([[-.08, .03, 0], [-.13, .05, 0], [-.14, .1, 0], [-.155, .145, 0], [-.185, .155, 0]], .0095, 26, 12), 'metal', '#e3b053'); k.add(tube([[.05, .12, 0], [.1, .165, 0], [.15, .14, 0], [.145, .07, 0]], .0115, 22, 12), 'satin', '#3b2b26'); kettleM = k.build(); G.scene.add(kettleM); kettleM.visible = false;
}
function startKettle(b, kind) {
  if (!kettleM) buildKettle(); G.mode = 'kettle'; G.kt = { b, kind, v: 24, vel: 0, down: false, done: 0 }; b.st.outl.forEach(m => m.visible = false);
  G.cine = { p: new V3(b.x + .16, CT + .92, 1.72), l: new V3(b.x + .1, CT + .8, 2.6), w: 1 }; UI.kettle(true);
}
function kettleDown() { const k = G.kt; if (!k || k.done) return; if (S.opt.toggle && k.down) return kettleUp(true); k.down = true; }
function kettleUp(force) {
  const k = G.kt; if (!k || k.done || !k.down || (S.opt.toggle && !force)) return; k.down = false; if (k.v < 55) return; // a slip of the finger, keep heating
  const e = k.v - WATER[k.kind][0], a = Math.abs(e) / tolNow(); k.q = a <= 3.5 ? 1 : a <= 8 ? .95 : .86; k.note = k.q === 1 ? '' : e > 0 ? 'Water was too hot' : 'Water was too cool'; k.done = 1.05;
  UI.kettleEnd(k.q === 1 ? `${Math.round(k.v)}°, spot on` : `${Math.round(k.v)}°, ${e > 0 ? 'a bit hot' : 'a bit cool'}`, k.q); if (k.q === 1) { AU.ready(); bump('water'); } else AU.tone(330, .2, { v: .1, type: 'triangle', to: 260 }); AU.loop('kettle', false); AU.hiss(1, { v: .16, f: 900, to: 1700 });
}
function beginBrew(b, kind, k) { b.kind = kind; b.state = 'brew'; b.t = 0; b.amt = 0; b.dinged = b.warned = false; b.str = 'mid'; b.wq = k ? k.q : 1; b.wnote = k ? k.note : ''; b.win = BREW_WINDOW * (k?.q === 1 ? 1.3 : 1); dropHeld(); AU.scoop(); G.stats.brews++; }
function updateKettle(dt) {
  const k = G.kt; if (!k) return; const x = k.b.x + .235, y = CT + .775;
  if (k.done) { k.done -= dt; const f = smooth(clamp((1.05 - k.done) / .3)); kettleM.rotation.z = f * .62; if (k.done < .75 && k.done > .12) FX.emit('dot', _p.set(k.b.x + .02, CT + .8, 2.67), { size: .02, color: '#dff3f2', vy: -.5, g: 1.4, life: .16 }); if (Math.random() < dt * 24) FX.emit('puff', _p.set(k.b.x + rand(-.07, .07), CT + .86, 2.64), { size: .09, grow: .15, a: .3, vy: .28, life: 1.1 }); if (k.done <= 0) { beginBrew(k.b, k.kind, k); endKettle(); return; } }
  else {
    if (k.down) { k.vel = Math.min(62, k.vel + dt * 105); k.v += k.vel * dt / Math.sqrt(tolNow()); AU.loop('kettle', true, { f: 500 + k.v * 26, q: 1.4, v: .03 + k.v * .0006 }); if (Math.random() < dt * k.v * .35) FX.emit('puff', _p.set(x - .18, y + .17, 2.67), { size: .05, grow: .12, a: .3, vy: .3, life: .8 }); }
    else { k.vel = 0; k.v = Math.max(24, k.v - dt * (k.v > 55 ? 3 : 14)); AU.loop('kettle', false); }
    if (k.v >= 103) { k.v = 103; k.down = true; kettleUp(true); }
  }
  kettleM.visible = true; kettleM.position.set(x, y + Math.sin(G.t * 40) * (k.down ? .0016 : 0), 2.67); if (!k.done) kettleM.rotation.z = damp(kettleM.rotation.z, 0, 10, dt); UI.kettleDraw();
}
function endKettle() { G.kt = null; if (kettleM) kettleM.visible = false; AU.loop('kettle', false); if (G.mode === 'kettle') { G.mode = 'play'; G.cine = null; } UI.kettle(false); G.lock = .15; UI.dirty = true; }
const STRENGTH = { light: 'Light', mid: 'Balanced', strong: 'Strong' };
const strengthAt = b => { const f = (b.t - TEAS[b.kind].brew) / b.win; return f < .34 ? 'light' : f < .67 ? 'mid' : 'strong'; };

/* ---------- Shaking: every drink has its own little groove ---------- */
const GROOVES = ['x.x.x.x.', 'x.x.xxx.', 'x..x..x.x.', 'x.xx.x.x.', 'xx.xx.x.', 'x..xx.x.xx', 'x.x.xx.xx.', 'xx.x.xx.x.', 'x.xxx.xxx.', 'xx.xx.xx.x', 'x..x..xxx.', 'x.xx..xx.x'];
const grooveFor = r => craftOn() ? GROOVES[Math.max(0, RECIPES.findIndex(q => q.id === r?.id)) % GROOVES.length] : 'x..x..x.';
function startShake() {
  const c = heldCup(); if (S.up.shaker) { c.visit = { p: ST.shaker.slot, t: 1.3 }; G.lock = 1.3; after(.26, () => { c.shakeAmp = 1; AU.shake(); }); after(.56, () => AU.shake()); after(1, () => { c.shakeAmp = 0; finishShake(c, 1); }); return; }
  G.mode = 'shake'; const s = G.modeSlot = ST.shaker.slot; G.cine = { p: new V3(s.x + .12, s.y + .26, s.z - .72), l: new V3(s.x, s.y + .1, s.z), w: .95 };
  const r = c.ticket && RMAP[c.ticket.spec.r], p = grooveFor(r), beat = (craftOn() ? .272 : .34) * (S.opt.diff === 'relaxed' ? 1.18 : S.opt.diff === 'busy' ? .92 : 1), lead = 1.15;
  G.sh = { t: 0, beat, lead, step: -1, notes: [...p].map((ch, i) => ch === 'x' && { at: lead + i * beat, i }).filter(Boolean), len: p.length, amp: 0, run: 0, name: r?.name }; UI.shake(true);
}
function shakeBeat() {
  const h = G.sh; if (!h || h.done) return; const n = h.notes.filter(n => n.q === undefined).sort((a, b) => Math.abs(a.at - h.t) - Math.abs(b.at - h.t))[0]; h.amp = Math.max(h.amp, .6); if (!n || n.at - h.t > .24) { AU.shake(); return; } // a free shake between notes costs nothing
  const e = Math.abs(n.at - h.t) / tolNow(); n.q = e < .062 ? 1 : e < .125 ? .8 : .45; h.amp = 1; h.run = n.q > .7 ? h.run + 1 : 0; if (n.q < .5 && Math.random() < .3) spillAt(ST.shaker.slot, heldCup().mixColor(), .1); AU.beat(n.q); AU.shake(); if (n.q === 1) AU.tone([523, 587, 659, 784, 880, 988, 1047][Math.min(6, h.run - 1)] || 523, .18, { v: .09, type: 'triangle' }); UI.beat(n);
}
function updateShake(dt) {
  const h = G.sh; if (!h) return; const c = heldCup(); h.amp = Math.max(0, h.amp - dt * 4); if (c) c.shakeAmp = h.amp; ST.shaker.arm.position.y = damp(ST.shaker.arm.position.y, .29, 10, dt); h.t += dt;
  const s = Math.floor((h.t - h.lead) / h.beat + 1e-6); if (s !== h.step && !h.done) { h.step = s; if (((s % 4) + 4) % 4 === 0) AU.tone(96, .16, { v: .22, to: 52 }); else if (s % 2 === 0) AU.hiss(.05, { v: .05, f: 7000 }); if (s < 0 && s >= -4 && s % 2 === 0) AU.tone(1047, .06, { v: .05, type: 'triangle' }); }
  for (const n of h.notes) if (n.q === undefined && h.t > n.at + .15 * tolNow()) { n.q = .25; h.run = 0; UI.beat(n); }
  if (!h.done && h.notes.every(n => n.q !== undefined)) { h.done = true; const q = h.notes.reduce((a, n) => a + n.q, 0) / h.notes.length; h.full = h.notes.every(n => n.q === 1); if (h.full) UI.beat({ q: 2 }); after(h.full ? .75 : .45, () => { if (G.sh !== h) return; G.mode = 'play'; G.cine = null; G.modeSlot = null; G.sh = null; UI.shake(false); if (c) { c.shakeAmp = 0; c.groove = h.full; finishShake(c, q); } }); }
  UI.shakeDraw();
}
function finishShake(c, q) { c.shaken = true; c.shakeQ = q; c.refresh(); if (c.groove) { bump('grooves'); FX.burst('star', c.group.position.clone().add(new V3(0, .2, 0)), 10, { size: .05, speed: .5, color: ['#ffe08a', '#ffb0b8', '#8fd0c0'] }); } toast(c.groove ? 'Perfect groove, better tip' : q > .9 ? 'Perfectly mixed' : q > .65 ? 'Nicely mixed' : 'Mixed, a bit lumpy', q > .9 ? 'good' : ''); if (q > .9) { AU.ready(); bump('shakes'); } UI.dirty = true; }

/* ---------- Cream piped by hand ----------
   The cursor moves the piping bag. Cream lands on whatever is already in the cup,
   tracked in a small height field, so slow circles really do build a peak. */
const PIPE_N = 15, PIPE_MAX = 420, PIPE_G = 30, PIPE_W = 1.16;
class Pile {
  constructor(r0 = .27) { this.r0 = r0; this.h = new Float32Array(PIPE_G * PIPE_G); this.pend = []; this.amt = 0; this.y = .2; this.spd = 5.6; this.last = null; }
  at(x, z) { const u = clamp((x / PIPE_W + 1) / 2) * (PIPE_G - 1), v = clamp((z / PIPE_W + 1) / 2) * (PIPE_G - 1), i = Math.min(PIPE_G - 2, Math.floor(u)), j = Math.min(PIPE_G - 2, Math.floor(v)), a = u - i, b = v - j, h = this.h, k = j * PIPE_G + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + PIPE_G] * (1 - a) + h[k + PIPE_G + 1] * a) * b; }
  settle(p) { const s = 2 * PIPE_W / (PIPE_G - 1); for (let j = 0; j < PIPE_G; j++) { const z = -PIPE_W + j * s - p.z; if (Math.abs(z) > p.r) continue; for (let i = 0; i < PIPE_G; i++) { const x = -PIPE_W + i * s - p.x, d = p.r * p.r - x * x - z * z; if (d > 0) { const k = j * PIPE_G + i, v = p.y + Math.sqrt(d) * .85; if (v > this.h[k]) this.h[k] = v; } } } }
  add(x, z, da, fresh) {
    const dl = this.last && !fresh ? Math.hypot(x - this.last.x, z - this.last.z) : 0; this.spd = lerp(this.spd, Math.min(16, dl / da), .16); this.amt += da; const r = this.r0 * clamp(Math.sqrt(5.6 / Math.max(this.spd, 1)), .8, 1.25) * (1 - .3 * clamp(this.y / 1.3));
    while (this.pend.length && (this.amt - this.pend[0].a > .085 || Math.hypot(this.pend[0].x - x, this.pend[0].z - z) > 1.2 * r)) this.settle(this.pend.shift());
    const q = r * .5, sup = (this.at(x, z) * 2 + this.at(x + q, z) + this.at(x - q, z) + this.at(x, z + q) + this.at(x, z - q)) / 6, to = Math.min(1.2, sup + r * .6); this.y = fresh ? to : lerp(this.y, to, 1 - Math.exp(-da * 45)); const p = { x, y: this.y, z, r, a: this.amt, dl }; this.pend.push(p); this.last = p; return p;
  }
  flush() { while (this.pend.length) this.settle(this.pend.shift()); }
}
/* Patterns the guide traces. t runs 0..1 as the cream comes out */
const ARTS = {
  swirl:   { name: 'Swirl', r: .27, at: t => { const a = t * TAU * 2.9, r = .62 * (1 - Math.pow(t, 1.15)); return [Math.cos(a) * r, Math.sin(a) * r]; } },
  blossom: { name: 'Blossom', r: .185, at: t => { if (t < .68) { const a = t / .68 * TAU, r = .45 + .21 * Math.cos(a * 5); return [Math.cos(a) * r, Math.sin(a) * r]; } const f = (t - .68) / .32, a = f * TAU * 1.5, r = .66 * (1 - smooth(clamp(f * 3))) + .21 * smooth(clamp(f * 3)) * (1 - f); return [Math.cos(a) * r, Math.sin(a) * r]; } },
  heart:   { name: 'Heart', r: .19, at: t => { const k = t < .55 ? 1 : lerp(1, .44, smooth(clamp((t - .55) / .12))), a = (t < .55 ? t / .55 : (t - .55) / .45) * TAU; return [Math.pow(Math.sin(a), 3) * .66 * k, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 * .64 * k - .02]; } },
};
const ART_FOR = { cloud: 'swirl', ruby: 'swirl', osman: 'blossom', rose: 'blossom', garden: 'swirl', ember: 'swirl', midnight: 'swirl', petalrain: 'blossom', sunfloat: 'blossom', maple: 'swirl', snowlamp: 'swirl', sig: 'blossom' };
const artFor = s => !s || !RMAP[s.r]?.cream ? 'swirl' : s.art || ART_FOR[s.r] || 'swirl';
const idealPile = id => (idealPile.c ||= {})[id] ||= (() => { const p = new Pile(ARTS[id].r), n = 200; for (let i = 0; i < n; i++) { const [x, z] = ARTS[id].at((i + .5) / n); p.add(x, z, 1 / n, !i); } p.flush(); return p; })();
function artScore(pile, id) { // how closely the cream matches the shape, 0..1
  const a = pile.h, b = idealPile(id).h; let d = 0, s = 0; const soft = (h, i) => { const x = i % PIPE_G, y = (i / PIPE_G) | 0; let v = 0, n = 0; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const X = x + w, Y = y + q; if (X < 0 || Y < 0 || X >= PIPE_G || Y >= PIPE_G) continue; v += h[Y * PIPE_G + X]; n++; } return v / n; };
  for (let i = 0; i < a.length; i++) { const u = soft(a, i), v = soft(b, i); d += Math.abs(u - v); s += v; } return clamp(1.28 - d / s * 1.55);
}
/* the cream mesh: rings of vertices added along the path */
function pipeBegin(c, kind, art = 'swirl') {
  if (c.pipe) return; const P = c.pipe = { pile: new Pile(ARTS[art].r), n: 0, U: new V3(1, 0, 0), pos: new Float32Array((PIPE_MAX + 4) * PIPE_N * 3), nor: new Float32Array((PIPE_MAX + 4) * PIPE_N * 3), tw: 0, gap: 0, since: 0, log: [], art }, idx = [];
  for (let i = 0; i < PIPE_MAX + 3; i++) for (let j = 0; j < PIPE_N; j++) { const p = i * PIPE_N + j, q = i * PIPE_N + (j + 1) % PIPE_N; idx.push(p, q, p + PIPE_N, q, q + PIPE_N, p + PIPE_N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(P.nor, 3)); g.setIndex(idx); g.setDrawRange(0, 0); const m = new THREE.MeshStandardMaterial({ color: CREAMS[kind].color, roughness: .6, emissive: CREAMS[kind].color, emissiveIntensity: .05, side: THREE.DoubleSide });
  c.creamM = new THREE.Mesh(g, m); c.creamM.scale.setScalar(CREAM_R); c.creamM.castShadow = c.creamM.receiveShadow = true; c.creamM.frustumCulled = false; c.group.add(c.creamM); c.cream = kind; c.refresh();
}
const _pt = new V3(), _pu = new V3(), _pv = new V3();
function pipeRing(P, i, x, y, z, r, T, tilt = 0) {
  _pu.copy(P.U).addScaledVector(T, -P.U.dot(T)); if (_pu.lengthSq() < 1e-4) _pu.set(T.y, T.z, T.x).addScaledVector(T, -T.dot(_pu)); _pu.normalize(); _pv.crossVectors(T, _pu);
  for (let j = 0; j < PIPE_N; j++) { const b = j / PIPE_N * TAU, w = Math.cos(b * 5 + P.tw), k = r * (1 + .1 * w), dk = -r * .5 * Math.sin(b * 5 + P.tw), cs = Math.cos(b), sn = Math.sin(b), q = (i * PIPE_N + j) * 3, a = cs * k, e = sn * k, na = k * cs + dk * sn, ne = k * sn - dk * cs, l0 = Math.hypot(na, ne) || 1, tl = l0 * tilt, l = Math.hypot(l0, tl); for (const [o, u, v, t, w] of [[0, _pu.x, _pv.x, x, T.x], [1, _pu.y, _pv.y, y, T.y], [2, _pu.z, _pv.z, z, T.z]]) { P.pos[q + o] = t + u * a + v * e; P.nor[q + o] = (u * na + v * ne + w * tl) / l; } }
}
function pipeAdd(c, x, z, da, fresh) { // x, z in cream units, local to the cup
  c.pipe.log.push(Math.round(x * 1e3), Math.round(z * 1e3), Math.round(da * 1e5) * (fresh ? -1 : 1));
  const P = c.pipe, l = Math.hypot(x, z), lim = .72; if (l > lim) { x *= lim / l; z *= lim / l; } const was = P.pile.last, p = P.pile.add(x, z, da, fresh); c.creamAmt = Math.min(1.25, c.creamAmt + da);
  if (fresh || !was) { if (P.n) { pipeRing(P, P.n, was.x, was.y, was.z, 1e-4, _pt.set(0, 1, 0)); P.n++; } _pt.set(0, 1, 0); pipeRing(P, P.n++, p.x, p.y - p.r * .3, p.z, 1e-4, _pt); pipeRing(P, P.n++, p.x, p.y - p.r * .2, p.z, p.r * .7, _pt); P.d = new V3(0, .3, 0); P.lr = p; }
  else { P.d.lerp(_pt.set(p.x - was.x, (p.y - was.y) + .0025, p.z - was.z).multiplyScalar(60), .35); }
  P.tw += p.dl * 2.2; P.since += p.dl; P.gap += da; const T = _pt.copy(P.d).normalize().clone(); if ((P.since > .05 || P.gap > .013) && P.n < PIPE_MAX) { P.since = 0; P.gap = 0; pipeRing(P, P.n++, p.x, p.y, p.z, p.r, T); P.U.copy(_pu); }
  pipeTip(P, p, T, 1); pipeShow(c);
}
function pipeTip(P, p, T, k) { const up = _pt.set(T.x * .35, 1, T.z * .35).normalize().clone(); pipeRing(P, P.n, p.x, p.y + p.r * .28, p.z, p.r * .84, up, .5); pipeRing(P, P.n + 1, p.x + up.x * p.r * .3, p.y + p.r * (.62 + k * .1), p.z + up.z * p.r * .3, p.r * .46, up, 1.1); pipeRing(P, P.n + 2, p.x + up.x * p.r * .7, p.y + p.r * (.95 + k * .45), p.z + up.z * p.r * .7, p.r * .04, up, 3); P.live = 3; }
function pipeShow(c) { const g = c.creamM.geometry; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.setDrawRange(0, Math.max(0, c.pipe.n + (c.pipe.live || 0) - 1) * PIPE_N * 6); }
/* close-up mode */
let bagM, guideL, guideDot, guideGo;
function buildBag() {
  bagM = {}; for (const id in CREAMS) { const k = new Kit(); k.lat('metal', '#e9eeee', [[.0045, 0], [.0055, .001], [.0115, .024], [.0125, .025]], 0, 0, 0, 12); k.lat('satin', '#fff6e8', spl([[.0118, .022], [.019, .05], [.03, .085], [.034, .11], [.022, .135], [.008, .15]], 28), 0, 0, 0, 26); k.lat('satin', CREAMS[id].color === '#fffaf0' ? '#ff8a6b' : CREAMS[id].color, [[.0325, .096], [.0352, .1], [.0355, .108], [.0335, .112]], 0, 0, 0, 26); k.tor('satin', '#ff8a6b', .009, .0032, 0, .147, 0, Math.PI / 2, 0, 0, 20); const m = k.build(); m.visible = false; m.traverse(o => o.frustumCulled = false); G.scene.add(m); bagM[id] = m; }
  guideL = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ff6a45', transparent: true, opacity: .5, depthTest: false, side: THREE.DoubleSide, toneMapped: false })); guideL.renderOrder = 12; guideDot = new THREE.Mesh(new THREE.RingGeometry(.0075, .0118, 28), new THREE.MeshBasicMaterial({ color: '#ff5f3d', depthTest: false, transparent: true, side: THREE.DoubleSide, toneMapped: false })); guideDot.renderOrder = 14; for (const m of [guideL, guideDot]) { m.rotation.x = -Math.PI / 2; m.frustumCulled = false; }
}
function guideStrip(id) { // flat ribbon along the pattern
  return (guideStrip.c ||= {})[id] ||= (() => { const n = 170, pos = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, [x, z] = ARTS[id].at(t), [u, v] = ARTS[id].at(Math.min(1, t + .004)), [p, q] = ARTS[id].at(Math.max(0, t - .004)), l = Math.hypot(u - p, v - q) || 1, nx = -(v - q) / l * .022, nz = (u - p) / l * .022; pos.push((x + nx) * CREAM_R, -(z + nz) * CREAM_R, 0, (x - nx) * CREAM_R, -(z - nz) * CREAM_R, 0); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); return g; })();
}
function startPipe(id) {
  if (!bagM) buildBag(); const c = heldCup(), s = ST['cream_' + id].slot, slot = new V3(s.x, CT + .004, .3), t = spec(c), art = t && RMAP[t.r].cream === id ? artFor(t) : 'swirl'; pipeBegin(c, id, art); G.mode = 'pipe'; G.modeSlot = slot;
  G.pp = { id, art, x: 0, z: 0, down: false, t: 0, fresh: true, want: !!(t && RMAP[t.r].cream === id) }; const y = slot.y + c.d.h; G.cine = { p: new V3(slot.x, y + (innerWidth < innerHeight ? .33 : .205), slot.z + (innerWidth < innerHeight ? .14 : .1)), l: new V3(slot.x, y + .01, slot.z - .004), w: 1 }; guideL.geometry = guideStrip(art); c.group.add(guideL, guideDot); guideL.position.y = guideDot.position.y = c.creamM.position.y + .03; CUR.x = innerWidth / 2; CUR.y = innerHeight / 2; if (PL.locked) moveCursor(0, 0); UI.pipe(true); UI.dirty = true;
}
function pipeAim() { const c = heldCup(), p = G.pp; if (!c || !p) return; _nd.set(PL.mx * 2 - 1, 1 - PL.my * 2); _ray.setFromCamera(_nd, G.camera); const y = c.group.position.y + guideL.position.y, r = _ray.ray, t = (y - r.origin.y) / r.direction.y, x = r.origin.x + r.direction.x * t - c.group.position.x, z = r.origin.z + r.direction.z * t - c.group.position.z, a = c.group.rotation.y, ca = Math.cos(a), sa = Math.sin(a); p.wx = x; p.wz = z; p.x = (x * ca - z * sa) / CREAM_R; p.z = (x * sa + z * ca) / CREAM_R; p.off = Math.hypot(p.x, p.z) > 1.28; }
function pipeDown() { const p = G.pp; if (!p || p.end) return; if (S.opt.toggle && p.down) return pipeUp(true); if (heldCup().blend < .9) return; p.down = true; p.fresh = true; p.began = true; }
function pipeUp(force) { const p = G.pp; if (!p || !p.down || (S.opt.toggle && !force)) return; p.down = false; AU.loop('cream', false); const c = heldCup(); if (c && c.creamAmt >= (p.want ? .86 : .5) && !p.end) p.end = .55; }
function updatePipe(dt) {
  const p = G.pp, c = heldCup(); if (!p || !c) return; const top = c.creamM.position.y; pipeAim();
  { // the bag has a little weight, and drifts toward the guide when it is already close
    const [gx, gz] = ARTS[p.art].at(Math.min(.999, clamp(c.creamAmt) + .01)), d = Math.hypot(p.x - gx, p.z - gz), k = d < .42 && p.began ? ({ relaxed: .6, busy: .2 }[S.opt.diff] ?? .4) * (1 - d / .42 * .5) : 0, e = 1 - Math.exp(-15 * dt), a = c.group.rotation.y, ca = Math.cos(a), sa = Math.sin(a); if (p.gx === undefined || p.fresh && !p.down) { p.gx = p.x; p.gz = p.z; } p.gx += (lerp(p.x, gx, k) - p.gx) * e; p.gz += (lerp(p.z, gz, k) - p.gz) * e; p.x = p.gx; p.z = p.gz; p.wx = (p.x * ca + p.z * sa) * CREAM_R; p.wz = (-p.x * sa + p.z * ca) * CREAM_R; }
  if (p.down && !p.end) {
    let da = dt * (PL.touch ? .27 : .31) / Math.sqrt(tolNow()); const goal = p.want ? 1 : null; if (S.up.spout && goal && c.creamAmt + da >= goal) da = Math.max(0, goal - c.creamAmt); G.cream[p.id] = Math.max(0, G.cream[p.id] - da); NET.use('c_' + p.id, da);
    if (p.off) { c.spill += dt * .05; if (Math.random() < dt * 14) FX.emit('dot', _p.set(c.group.position.x + p.wx, c.group.position.y + top, c.group.position.z + p.wz), { size: .014, color: CREAMS[p.id].color, vy: -.2, g: 2, life: .4 }); if (!p.said) { p.said = true; toast('Keep it over the cup'); } }
    else if (da > 1e-5) { const n = Math.max(1, Math.ceil(da / .006)), sx = p.lx ?? p.x, sz = p.lz ?? p.z; for (let i = 1; i <= n; i++) { const f = p.fresh ? 1 : i / n; pipeAdd(c, lerp(sx, p.x, f), lerp(sz, p.z, f), da / n, p.fresh); p.fresh = false; } }
    AU.loop('cream', true, { f: 2700 - c.creamAmt * 700, q: .7, v: .07 }); if (S.up.spout && goal && c.creamAmt >= goal - 1e-4) { clickStop(); pipeUp(true); } else if (c.creamAmt >= 1.249) { toast('That is a tall one'); pipeUp(true); } else if (G.cream[p.id] <= 0) { toast('Canister is empty'); pipeUp(true); p.end = .3; }
  }
  p.lx = p.x; p.lz = p.z; const f = clamp(c.creamAmt), [gx, gz] = ARTS[p.art].at(Math.min(.999, f + (p.down ? .012 : 0))); guideDot.position.x = gx * CREAM_R; guideDot.position.z = gz * CREAM_R; guideDot.scale.setScalar(1 + Math.sin(G.t * 9) * .1); guideL.visible = guideDot.visible = !p.end && c.creamAmt < 1 && c.blend > .9; const s0 = Math.floor(f * 170); guideL.geometry.setDrawRange(s0 * 6, 1e6); const near = Math.hypot(p.x - gx, p.z - gz) < .2; guideDot.material.color.set(near && p.down ? (S.opt.safe ? '#3d8bff' : '#1fae6b') : '#ff5f3d');
  { // bag in hand
    const m = bagM[p.id], k = p.end ? 0 : 1; p.w = damp(p.w || 0, c.blend > .9 ? k : 0, 12, dt); for (const id in bagM) bagM[id].visible = id === p.id && p.w > .03; const l = Math.hypot(p.wx, p.wz), q = l > .1 ? .1 / l : 1, h = c.pipe.pile.at(clamp(p.x, -.8, .8), clamp(p.z, -.8, .8)) * CREAM_R; _s.set(c.group.position.x + p.wx * q, c.group.position.y + top + h + .017 + (p.down ? 0 : .016), c.group.position.z + p.wz * q); (p.b ||= _s.clone()).lerp(_s, 1 - Math.exp(-26 * dt)); m.position.copy(p.b); m.position.x += (1 - p.w) * .18; m.position.z += (1 - p.w) * .16; m.rotation.set(.42, 0, -.95 + (p.down ? Math.sin(G.t * 30) * .012 : 0)); m.scale.setScalar(.62);
    const H = HAND.mk('pinch'); if (H.parent !== G.scene) G.scene.add(H); H.visible = p.w > .03; H.scale.setScalar(.46); H.position.copy(m.position); H.position.x += .056; H.position.y += .034; H.position.z += .021; H.rotation.set(.1, .8, -.35); p.hand = H;
  }
  UI.pipeDraw(); if (p.end) { p.end -= dt; if (p.end <= 0) endPipe(); }
}
function endPipe() {
  const p = G.pp, c = heldCup(); if (!p) return; if (guideL.parent) { guideL.parent.remove(guideL); guideDot.parent.remove(guideDot); } for (const id in bagM) bagM[id].visible = false; if (p.hand) p.hand.visible = false; AU.loop('cream', false); G.pp = null; if (G.mode === 'pipe') { G.mode = 'play'; G.modeSlot = null; G.cine = null; } UI.pipe(false); G.lock = .15; UI.dirty = true; if (!c?.pipe) return;
  if (c.creamAmt < .02) { c.group.remove(c.creamM); c.creamM.geometry.dispose(); c.creamM = null; c.cream = null; c.pipe = null; c.creamAmt = 0; return; } c.pipe.pile.flush(); if (c.creamAmt < .85) return;
  c.art = artScore(c.pipe.pile, p.art); c.artId = p.art; const n = ARTS[p.art].name.toLowerCase(), v = c.art; toast(v > .84 ? `Flawless ${n}` : v > .62 ? `Lovely ${n}` : v > .38 ? `A wobbly ${n}` : 'Abstract art', v > .62 ? 'good' : ''); if (v > .84 && !c.artDone) { c.artDone = true; bump('art'); AU.good(); FX.burst('star', c.group.position.clone().add(new V3(0, .24, 0)), 9, { size: .045, speed: .35, color: ['#ffe08a', '#ffb0b8', '#ffffff'] }); }
  if (!RMAP[spec(c)?.r]?.top) praise(c, v);
}
function praise(c, v) { c.pretty = v; if (v > .72 && !c.praised) { c.praised = true; bump('pretty'); toast('Beautiful finish, tip bonus', 'good'); AU.good(); FX.burst('star', c.group.position.clone().add(new V3(0, .22, 0)), 9, { size: .045, speed: .35, color: ['#ffe08a', '#ffb0b8', '#ffffff'] }); } }

/* one set of verbs for mouse, keys, touch and controller */
function handDown() { ({ top: topDown, pipe: pipeDown, kettle: kettleDown, shake: shakeBeat, talk: () => Story.next() })[G.mode]?.(); }
function handUp() { topUp(); pipeUp(); kettleUp(); }
function stepBack() { ({ pos: endPOS, top: endTop, pipe: endPipe })[G.mode]?.(); }
