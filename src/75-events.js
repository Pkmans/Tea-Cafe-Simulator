/* ============================================================
   EVENTS — cleanliness, stock levels, and one surprise a day
   ============================================================ */
const STOCK = { ice: 16, cream: 9 };
const stockMax = k => Math.round(STOCK[k] * (S.up.bins ? 2 : 1));
const clean = () => clamp(1 - SHOP.tables.filter(t => t.trash).length * .13 - G.mess.filter(m => m.on).length * .14 - (G.win ? .1 : 0) - (SUP.trash >= 12 ? .08 : 0));
function buildMess(root) { // pooled puddles that can appear on either counter
  G.mess = Array.from({ length: 5 }, (_, i) => {
    const g = new THREE.Group(), geo = new THREE.CircleGeometry(1, 30), p = geo.attributes.position, sd = rand(9); for (let j = 1; j < p.count; j++) { const a = Math.atan2(p.getY(j), p.getX(j)), k = .8 + .2 * Math.sin(a * 3 + sd) + .1 * Math.sin(a * 5 + sd * 2); p.setXY(j, p.getX(j) * k, p.getY(j) * k); } geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: .06, transparent: true, opacity: .82, envMapIntensity: 1.6, polygonOffset: true, polygonOffsetFactor: -3 })); m.receiveShadow = true; g.add(m); root.add(g); g.visible = false; const o = { on: false, g, m };
    o.st = addStation('mess' + i, { g: null, hit: [0, 0, 0, .3, .2, .3], on: () => o.on, work: 'wipe', mess: o, prompt: () => say('Wipe up the spill'), tap() { m.material.opacity = .82; o.on = false; g.visible = false; AU.hiss(.12, { v: .12, f: 1700, q: 3 }); AU.hiss(.12, { v: .12, f: 2300, q: 3, at: .16 }); FX.burst('star', g.position.clone().add(new V3(0, .05, 0)), 6, { size: .04, speed: .3, up: .6, color: '#e8fff6' }); bump('tidy'); UI.dirty = true; } }); return o;
  });
}
function spillAt(p, color, size = .11) { const o = G.mess.find(m => !m.on); if (!o) return; const front = p.z < 1.2, x = p.x + rand(-.05, .05), z = front ? .22 : 2.44; o.on = true; o.g.visible = true; o.m.material.opacity = .82; o.g.position.set(x, CT + .004, z); o.g.rotation.y = rand(6); o.m.scale.set(size, 1, size * .8); o.m.material.color.set(color); o.st.box.set(new V3(x - .13, CT - .03, z - .11), new V3(x + .13, CT + .07, z + .11)); o.st.center.set(x, CT, z); UI.dirty = true; }

const EVENTS = {
  bus: { t: 'School is out!', d: 'A wave of students is coming in', dur: 12, go() { for (let i = 0; i < 3; i++) after(i * 1.6 + .5, () => { if (G.day.phase === 'open') new Guest({}); }); } },
  golden: { t: 'Golden hour', d: 'Tips are doubled', dur: 45, go() {} },
  ducks: { t: 'Duck parade!', d: 'Feed them as they waddle through', dur: 34, go() { G.fed = 0; AU.quack(); } },
  idol: { t: 'A star is here!', d: 'Give them a perfect drink for a huge tip', dur: 14, go() { after(.6, () => new Guest({ type: 'idol' })); } },
  power: { t: 'Power cut!', d: 'Flip the breaker by the cups', dur: 1e9, go() { G.power = 0; G.powerT = 0; AU.tone(160, .5, { v: .18, to: 40, type: 'triangle' }); AU.stopLoops(); endPour(); drawBreaker(false); }, end() { G.power = 1; drawBreaker(true); } },
  inspect: { t: 'Health inspector on the way', d: 'Clear tables and wipe spills', dur: 32, go() {}, end() { const c = clean(); if (c >= .86) { earn(12, 'sale'); toast('Inspection passed, $12 grant', 'good'); AU.good(); bump('inspect'); } else { earn(-8, 'sale'); toast('Inspection failed, $8 fine', 'bad'); AU.bad(); } } },
};
function startEvent(id) { const e = EVENTS[id]; G.ev = { id, left: e.dur, ...{ t: e.t, d: e.d } }; UI.banner(e.t); AU.door(); e.go(); G.day.evDone = (G.day.evDone || 0) + 1; UI.dirty = true; }
function stopEvent(quiet) { const e = G.ev; if (!e) return; G.ev = null; if (!quiet) EVENTS[e.id].end?.(); UI.dirty = true; }
function updateEvents(dt) {
  const D = G.day; if (NET.guest) { if (G.ev) G.ev.left -= dt; } else if (G.ev) { G.ev.left -= dt; if (G.ev.id === 'power') G.powerT += dt; if (G.ev.left <= 0) stopEvent(); }
  else if (D.phase === 'open' && (D.n >= 3 || G.rush)) { D.evAt ??= G.rush ? 70 : D.length * rand(.3, .6); if (D.t >= D.evAt && (G.rush || !D.evDone) && D.length - D.t > 50 && (G.mode === 'play' || NET.on)) { D.evAt = G.rush ? D.t + rand(70, 110) : 1e12; const pool = ['bus', 'golden', 'power', 'ducks', 'ducks', 'idol']; if (G.free) pool.splice(2, 1); if (D.n >= 4 && !G.rush) pool.push('raccoon', 'raccoon', 'raccoon'); if (D.n === 4) { pool.length = 0; pool.push('raccoon'); } if (clean() < 1 && !G.rush) pool.push('inspect', 'inspect'); startEvent(pick(pool.filter(x => x !== G.lastEv))); G.lastEv = G.ev?.id; } }
  if (!NET.guest && D.phase === 'closing' && G.ev && G.ev.id !== 'power') stopEvent();
  SHOP.pw = damp(SHOP.pw ?? 1, G.power ? 1 : 0, G.power ? 14 : 9, dt); const pw = SHOP.pw, k = lerp(.4, 1, pw); SHOP.hemi.intensity *= k; SHOP.key.intensity *= lerp(.2, 1, pw); SHOP.pts.forEach(p => p.intensity *= pw); MAT.glow.color.setScalar(lerp(.25, 1, pw)); G.scene.environmentIntensity = .42 * k; if (G.ev?.id === 'golden') { SHOP.key.color.set('#ffcf85'); SHOP.key.intensity *= 1.2; }
}
function buildBreaker(root) {
  const k = new Kit(); k.box('satin', '#e9e4da', .3, .4, .07, 0, 0, 0, .02); k.box('satin', '#cfd6d8', .24, .32, .02, 0, 0, -.036, .01); for (let i = 0; i < 6; i++) k.box('satin', '#5d6066', .07, .025, .02, i % 2 ? .055 : -.055, -.02 - Math.floor(i / 2) * .05, -.05, .004); const g = k.build(); g.position.set(4.46, 1.5, 3.0); root.add(g); const p = plate('Breaker', .2, .055); p.position.set(0, .135, -.048); p.rotation.y = Math.PI; g.add(p);
  const h = new Kit(); h.box('satin', '#ff5f3d', .05, .1, .03, 0, .025, 0, .01); const lev = h.build(); lev.position.set(0, .05, -.055); g.add(lev); G.lever = lev;
  addStation('breaker', { g, range: 3, hit: [4.46, 1.5, 2.9, .36, .46, .3], work: 'flick', prompt: () => G.power ? say('Breaker box', false, false, 'Everything is running') : say('Flip the breaker'), tap() { stopEvent(); AU.tone(90, .18, { v: .3 }); AU.hiss(.08, { v: .2, f: 1200 }); after(.2, () => AU.ready()); if (G.powerT < 10) bump('spark'); if (G.powerT < 16) { earn(4, 'tip'); floatAt(new V3(4.3, 1.75, 2.8), '+$4.00', 'quick thinking'); } else toast('Lights are back'); } });
}
function drawBreaker(on) { G.lever.rotation.x = on ? 0 : Math.PI; }
