/* ============================================================
   FUN — a perfect-streak bonus, surprise visitors, dancing
   and photos
   ============================================================ */

/* ---------- In the flow: every fifth perfect drink in a row ---------- */
const FLOW = 24;
function startFlow() { G.flow = FLOW; UI.banner('In the flow!'); AU.fanfare(); bump('flow'); for (const p of G.guests) if (['wait', 'queue', 'sit'].includes(p.state)) { p.p.act = 'dance'; p.p.actT = 4; } UI.dirty = true; }
function updateFun(dt) {
  if (G.flow > 0) { if (!NET.guest) G.flow = Math.max(0, G.flow - dt); if (Math.random() < dt * 16) FX.emit('heart', _p.set(rand(-4.4, 4.2), 3.1, rand(-6.5, 1.8)), { size: rand(.04, .08), color: pick(['#ffb0c4', '#ffd98a', '#ffffff', '#cfc4f2']), vy: -.55, vx: rand(-.1, .1), life: 3, spin: rand(-2, 2) }); if (G.flow <= 0) UI.dirty = true; }
  document.body.classList.toggle('flow', G.flow > 0); updateDucks(dt); updateDance(dt); SUP.update(dt); Jobs.update(dt);
}

/* ---------- Duck parade ---------- */
const DUCKPATH = [[.5, -10], [.5, -7.4], [1.3, -5.6], [.6, -3.6], [-1.1, -3.3], [-2.9, -3.2], [-3.5, -5.5], [-1.2, -5.5], [.4, -6.2], [.5, -7.6], [.5, -10.4]];
let duckCurve;
function buildDucks() {
  duckCurve = new THREE.CatmullRomCurve3(DUCKPATH.map(p => new V3(p[0], 0, p[1]))); G.ducks = Array.from({ length: 6 }, (_, i) => { const s = i ? .62 + (i % 3) * .05 : 1, c = i ? '#ffd84d' : '#fffdf4', k = new Kit(); k.sph('matte', c, .15, 0, .17, 0, .85, .82, 1.15, 22); k.sph('matte', c, .1, 0, .37, .1, 1, 1, 1, 22); k.cap('matte', c, .055, .07, 0, .28, .07, .35); k.sph('satin', '#ff9a3c', .045, 0, .355, .2, 1.1, .42, 1, 14); for (const a of [-1, 1]) { k.sph('gloss', '#201a16', .014, a * .047, .4, .18, 1, 1.2, .8, 10); k.sph('matte', i ? '#ffcb2e' : '#f3ead8', .085, a * .12, .19, -.02, .35, .7, 1.2, 14); } k.add(new THREE.ConeGeometry(.05, .11, 12), 'matte', c, 0, .24, -.17, -1.1); const g = new THREE.Group(), b = k.build(); g.add(b); g.legs = [-1, 1].map(a => { const q = new Kit(); q.cyl('satin', '#ff9a3c', .012, .012, .07, 0, -.035, 0, 8); q.sph('satin', '#ff9a3c', .035, 0, -.07, .02, 1, .25, 1.3, 10); const l = q.build(); l.position.set(a * .055, .075, .01); g.add(l); return l; }); g.b = b; g.scale.setScalar(s); g.visible = false; if (!i) { const q = new Kit(); ribbon(q, 0, .3, .15, .7, '#ff7f9c'); b.add(q.build()); } G.scene.add(g); return g; });
}
function updateDucks(dt) {
  const v = G.ev?.id === 'ducks' ? G.ev : null; if (!v) { if (G.ducks?.[0].on) for (const d of G.ducks) { d.visible = d.on = false; } return; } if (!G.ducks) buildDucks(); const T = EVENTS.ducks.dur, e = T - v.left; G.duckHop = Math.max(0, (G.duckHop || 0) - dt);
  G.ducks.forEach((d, i) => { const u = clamp((e - i * .62) / (T - 4)); d.on = d.visible = u > 0 && u < 1; if (!d.visible) return; const p = duckCurve.getPointAt(u), q = duckCurve.getPointAt(Math.min(1, u + .004)), w = G.t * 9 + i; d.position.set(p.x, G.duckHop ? Math.abs(Math.sin(G.duckHop * 8 + i)) * .12 : 0, p.z); d.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); d.b.rotation.z = Math.sin(w) * .11; d.b.position.y = Math.abs(Math.cos(w)) * .012; d.legs[0].rotation.x = Math.sin(w) * .7; d.legs[1].rotation.x = -Math.sin(w) * .7; if (i === 0 && Math.random() < dt * .5) AU.quack(); if (p.z < -6.4 && p.z > -9) SHOP.doorOpen = .6; });
  const m = G.ducks[2].on ? G.ducks[2].position : G.ducks[0].position, s = ST.ducks; s.box.set(_p.set(m.x - .7, 0, m.z - .7), _s.set(m.x + .7, .65, m.z + .7)); s.center.set(m.x, .3, m.z);
}
function duckStation() { addStation('ducks', { g: null, moving: true, hit: [0, -9, 0, .1, .1, .1], range: 3.6, on: () => G.ev?.id === 'ducks' && !!G.ducks?.[0].on, prompt: () => say('Feed the ducks', true, false, `${Math.max(0, 6 - (G.fed || 0))} crumbs left`), tap() { if ((G.fed || 0) >= 6) return; G.fed = (G.fed || 0) + 1; G.duckHop = .8; AU.quack(); earn(1, 'tip'); bump('ducks'); const p = this.center; FX.burst('heart', new V3(p.x, .6, p.z), 6, { size: .07, speed: .3, up: .6, color: ['#ffb0c4', '#ffd15c'], life: 1.2 }); floatAt(new V3(p.x, .9, p.z), '+$1.00', G.fed >= 6 ? 'all fed!' : ''); if (G.fed >= 6) { earn(4, 'tip'); toast('Happy ducks, $4 bonus', 'good'); AU.good(); } } }); }

/* ---------- Dancing: F, or two people waving near each other ---------- */
function startDance() { if (G.mode !== 'play' || (G.danceCd || 0) > G.t) return; G.danceT = 3.2; G.danceCd = G.t + 3.4; if (!NET.guest) cheerDance(); else NET.op('dance'); AU.jingle(); }
function cheerDance() { let n = 0; for (const g of G.guests) if (['wait', 'queue', 'sit'].includes(g.state)) { g.p.act = 'dance'; g.p.actT = 3; n++; } if (n && !(G.cheerD > G.t)) { G.cheerD = G.t + 45; for (const t of G.tickets) t.left = Math.min(t.max, t.left + t.max * .06); for (const q of G.regQ) q.pat = Math.min(q.patMax, q.pat + 4); toast(n > 1 ? 'The whole shop is dancing' : 'They love your moves', 'good'); bump('dance'); } }
function updateDance(dt) { if (G.danceT > 0) { G.danceT -= dt; PL.bob += dt * 7; if (Math.random() < dt * 9) FX.emit('star', _p.set(PL.x + rand(-.7, .7) - Math.sin(PL.yaw) * 1.3, rand(1.1, 1.9), PL.z + rand(-.3, .3) - Math.cos(PL.yaw) * 1.3), { size: .05, color: pick(['#ffd15c', '#ff9db4', '#8fd0c0']), vy: .4, life: .8, spin: 3 }); } }

/* ---------- Photos: T, saved to the scrapbook ---------- */
function snapPhoto() {
  if (!['play', 'menu'].includes(G.mode) || (snapPhoto.t || 0) > performance.now()) return; snapPhoto.t = performance.now() + 1500; for (const g of G.guests) if (g.p.group.position.distanceTo(G.camera.position) < 7 && ['wait', 'sit', 'queue'].includes(g.state)) { g.p.mood = 'happy'; g.p.hop = .5; }
  after(.22, () => { const hv = HAND.g.visible, out = outl?.outl || []; HAND.g.visible = false; out.forEach(m => m.visible = false); const W = 640, H = 480, spr = renderer.getPixelRatio(), cam = G.camera, a = cam.aspect; renderer.setPixelRatio(1); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); renderer.render(G.scene, cam); const cv = document.createElement('canvas'); cv.width = 520; cv.height = 450; const g = cv.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 520, 450); g.drawImage(renderer.domElement, 20, 20, 480, 360); g.textAlign = 'center'; g.fillStyle = tc('#2c6f5e'); g.font = `400 34px ${FONT_D}`; g.fillText(NET.on ? `${NET.me().name || 'Me'} + ${NET.names()}`.slice(0, 34) : shopName(), 260, 427); cam.aspect = a; renderer.setPixelRatio(spr); resize(); HAND.g.visible = hv; const img = cv.toDataURL('image/jpeg', .8); const keep = o => { (o.snaps ||= []).push({ d: G.day.n, img }); if (o.snaps.length > 10) o.snaps.shift(); }; if (NET.guest && NET.own) { const o = JSON.parse(NET.own); keep(o); NET.own = JSON.stringify(o); NET.saveOwn(); } else { keep(S); Store.save(); } bump('snaps'); AU.shutter(); const e = document.createElement('div'); e.className = 'snap'; e.innerHTML = `<i></i><img alt="Your photo" src="${img}">`; document.body.append(e); setTimeout(() => e.remove(), 3200); });
}
Object.assign(AU, {
  quack() { for (const t of [0, .13]) { this.tone(rand(420, 520), .1, { v: .09, type: 'sawtooth', to: 300, at: t }); this.hiss(.07, { v: .05, f: 1100, q: 4, at: t }); } },
  shutter() { this.hiss(.04, { v: .2, f: 3200 }); this.hiss(.06, { v: .16, f: 1800, at: .09 }); this.tone(1568, .2, { v: .05, at: .2, type: 'triangle' }); },
  jingle() { [784, 988, 1175, 1568, 1319, 1568].forEach((f, i) => this.tone(f, .16, { v: .1, at: i * .13, type: 'square', a: .01 })); },
});
