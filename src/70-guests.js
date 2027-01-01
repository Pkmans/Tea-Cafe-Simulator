/* ============================================================
   GUESTS — arriving, queueing, ordering, waiting, sitting
   ============================================================ */
const P = { out: [.5, -9.5], door: [.5, -8], inn: [.5, -7.1], hub: [1.3, -5.7], reg: [3.24, -.98], pick: [1.42, -.92] };
const WAIT = [[.75, -2.1], [-.05, -1.75], [-.9, -2.15], [-1.75, -1.75], [-2.6, -2.15], [.25, -3.0], [-.6, -3.1], [-1.45, -3.0], [-2.35, -3.1], [1.35, -3.1], [-3.3, -1.7], [-3.4, -2.9]];
const waitUse = WAIT.map(() => null);
const qSlot = i => [P.reg[0] + (i > 4 ? (i - 4) * -.1 : 0), P.reg[1] - i * .82];

// things worth a look while you wait: where to stand, what to face, and the decor it needs
const SIGHTS = [{ up: 'bear', at: [-4.35, -2.75], see: [-5.35, -2.45], n: 0 }, { up: 'tank', at: [4.62, -6.25], see: [5.45, -6.35], n: 0 }, { up: 'claw', at: [3.55, -6.5], see: [3.62, -7.42], n: 0 }];
function rollSpec(persona) {
  const list = openRecipes(), rain = G.day.ev === 'rain'; let r; if (persona && hearts(persona.name) && list.some(x => x.id === persona.fav) && Math.random() < .82) return usualSpec(persona);
  if (persona && list.some(x => x.id === persona.fav) && Math.random() < .8) r = RMAP[persona.fav];
  else if (list.some(x => x.sig) && Math.random() < .1 + sigAppeal(S.sig).v * .045) r = RMAP.sig; else if (list.some(x => x.season) && Math.random() < .13) r = list.find(x => x.season); else if (G.day.feat && Math.random() < .28) r = RMAP[G.day.feat]; else { const newest = list.filter(x => x.day === G.day.n); r = newest.length && Math.random() < .42 ? pick(newest) : pick(list); }
  const n = G.day.n, str = n >= 4 && Math.random() < .2 ? pick(['light', 'strong']) : undefined, art = n >= 4 && r.cream && Math.random() < .16 ? 'heart' : undefined; return { r: r.id, str, art, size: Math.random() < (G.day.n < 2 ? .25 : .4) ? 'L' : 'M', sweet: persona ? persona.sweet : pick([0, 1, 1, 2, 2, 2, 3, 3]), ice: rain ? pick([0, 0, 0, 1, 1, 2]) : pick([0, 1, 1, 2, 2, 2]), extra: !!r.top && G.day.n > 1 && Math.random() < .16 };
}

class Guest {
  constructor(o = {}) {
    const today = REGULARS.filter(r => r.day <= G.day.n && !G.day.regs.has(r.name)), persona = !o.type && !G.rush && today.length && Math.random() < .38 ? pick(today) : null; if (persona) G.day.regs.add(persona.name); this.persona = persona;
    const kiosks = S.up.kiosk2 ? 2 : 1; this.type = o.type || (G.regQ.length >= 4 || Math.random() < (kiosks === 2 ? .58 : .42) ? 'kiosk' : 'counter'); if (persona?.name === 'Auntie Lin') this.type = 'counter';
    const look = persona ? { ...persona.look } : randLook(); if (this.type === 'rider') Object.assign(look, { hair: 'helmet', capC: '#ffd15c', top: '#ff8a6b', wear: 'jacket', under: '#fff6e8', bottom: '#39404f', skirt: false, bag: true, bagC: '#ffd15c', glasses: false, phones: false }); if (this.type === 'critic') Object.assign(look, { hair: 'fedora', top: '#3b2f45', wear: 'jacket', under: '#cbbfae', shoe: '#39302c', bottom: '#2b2630', skirt: false, scarf: true, capC: '#c24b3a', glasses: true });
    if (this.type === 'idol') { this.type = 'counter'; this.idol = true; Object.assign(look, { hair: pick(['twin', 'hime', 'wavy']), hairC: pick(['#ff9db4', '#b79be0', '#7fb2ff']), hat: 'none', me: true, glasses: 'star', eyes: 'big', eyeC: '#e0567a', mouth: 'smile', cheek: 'hearts', wear: 'dress', top: pick(['#b79be0', '#ff8fa8', '#ffd15c']), hatC: '#ffd15c', neck: 'bow', back: 'none', bag: false, shoe: '#fff6ea' }); }
    this.p = new Person(look); this.name = persona ? persona.name : this.idol ? pick(['Luna Vox', 'Mika Star', 'Coco Bell']) : this.type === 'critic' ? 'The critic' : this.type === 'rider' ? 'Rider ' + pick(NAMES) : pick(NAMES.filter(n => !G.guests.some(g => g.name === n)));
    this.voice = rand(.8, 1.7); this.spec = o.spec || twistSpec(rollSpec(persona), persona); if (this.spec.usual && G.regQ.length < 4) this.type = 'counter'; this.state = 'enter'; this.path = []; this.spd = this.type === 'rider' ? 2.3 : rand(1.35, 1.65); this.patMax = this.pat = 62 * DIFF[S.opt.diff].patience * (S.up.snacks ? 1.25 : 1) * (S.up.vinyl ? 1.1 : 1) * (this.type === 'critic' ? 1.4 : 1);
    const s = Math.random() < .5 ? -1 : 1; this.p.group.position.set(s * 11, 0, -9.6); G.scene.add(this.p.group); G.guests.push(this); this.go([P.out, P.door, P.inn], () => { AU.door(); G.day.came++; this.arrive(); });
    if (!o.spec && this.type !== 'critic' && this.type !== 'counter' && !persona && (G.day.n >= 5 || G.rush) && G.tickets.length < 4 && Math.random() < .24) this.spec2 = rollSpec(); if (this.type === 'rider') this.ticket = newTicket(this, 'rider');
  }
  go(path, done) { this.path = path.map(p => ({ x: p[0], z: p[1] })); this.done = done; this.face = null; }
  arrive() {
    if (this.type === 'rider') { return this.toWait([P.hub]); }
    if (this.type === 'kiosk') { const n = S.up.kiosk2 ? 2 : 1; const free = SHOP.kiosks.slice(0, n).find(k => !k.user); if (free) return this.toKiosk(free); if (G.regQ.length < 3) this.type = 'counter'; else { this.state = 'browse'; this.hold = 3; const w = this.takeWait(); return this.go([P.hub, w], () => { this.look(5.5, -3.7); }); } }
    this.type = this.type === 'critic' ? 'critic' : 'counter'; this.state = 'queue'; G.regQ.push(this); this.slot = -1; this.first = true;
  }
  toKiosk(k) { this.freeWait(); k.user = this; this.kiosk = k; this.state = 'toKiosk'; this.go([P.hub, [4.05, -5.85], [4.05, k.z], [k.stand.x, k.stand.z]], () => { this.look(5.6, k.z); this.state = 'kiosk'; this.t = 0; }); }
  takeWait() { let i = waitUse.findIndex(w => !w); if (i < 0) i = Math.floor(rand(WAIT.length)); waitUse[i] = this; this.wi = i; return WAIT[i]; }
  freeWait() { this.sight = null; if (this.wi !== undefined) { if (waitUse[this.wi] === this) waitUse[this.wi] = null; this.wi = undefined; } }
  toWait(via = []) {
    const v = this.type !== 'rider' && !this.sight && !via.length && Math.random() < .3 && SIGHTS.filter(q => S.up[q.up] && !G.guests.some(g => g.sight === q)); if (v && v.length) { this.freeWait(); this.sight = pick(v); this.state = 'toWait'; const q = this.sight; return this.go([...(q.at[0] < 0 ? [[-1.2, -3.0]] : [[2.9, -5.6]]), q.at], () => { this.state = 'wait'; this.look(...q.see); this.fd = 2; this.p.act = q.up === 'bear' ? 'photo' : 'look'; this.p.actT = 3; this.p.mood = 'happy'; }); } this.state = 'toWait'; const w = this.wi !== undefined ? WAIT[this.wi] : this.takeWait(); this.go([...via, w], () => { this.state = 'wait'; this.look(1.3, .5); }); }
  look(x, z) { const p = this.p.group.position; this.face = Math.atan2(x - p.x, z - p.z); }
  bubble(html, dur = 3, cls = '') { this.bub?.remove(); this.bub = worldLabel(html, 'bubble ' + cls, () => this.p.group.position, 1.98 * (this.p.look.h || 1), dur); }
  leave(mood) {
    this.freeWait(); if (this.kiosk) { this.kiosk.user = null; drawKiosk(this.kiosk, 'idle'); this.kiosk = null; } const i = G.regQ.indexOf(this); if (i >= 0) G.regQ.splice(i, 1);
    this.state = 'leave'; if (mood) this.p.mood = mood; const s = Math.random() < .5 ? -1 : 1, p = this.p.group.position; this.go([...(p.z > -3.4 ? [[1.55, -3.4]] : []), [.95, -5.7], P.inn, P.door, P.out, [s * 13, -9.7]], () => { this.gone = true; });
  }
  toSeat() { const o = []; for (const t of SHOP.tables) if (!t.trash) for (const s of t.seats) if (!s.used) o.push([t, s]); if (!o.length || this.type === 'rider') return false; const [t, s] = pick(o); s.used = this; this.seat = s; this.table = t; this.state = 'toSeat'; this.go([[.7, -3.6], [-.85, -5.45], [s.x, -5.45], [s.x, s.z + (s.z < -5.45 ? .02 : -.02)]], () => { this.state = 'sit'; this.p.sit = true; this.p.speed = 0; this.p.group.rotation.y = s.ry; this.face = s.ry; this.sitT = rand(22, 42); }); return true; }
  move(dt) {
    const p = this.p.group.position; let v = 0;
    if (this.path.length) {
      const n = this.path[0], dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz), step = this.spd * (this.hurry ? 1.5 : 1) * dt; if (p.z < -6.4 && p.z > -9.2 && Math.abs(p.x - .5) < 1) SHOP.doorOpen = .6;
      if (d <= Math.max(step, .06)) { p.x = n.x; p.z = n.z; this.path.shift(); if (!this.path.length) { const f = this.done; this.done = null; f && f(); } }
      else { let ax = dx / d, az = dz / d; if (this.state !== 'toSeat' && p.z > -8) for (const o of G.guests) if (o !== this && !o.p.sit && o.state !== 'queue') { const q = o.p.group.position, ex = p.x - q.x, ez = p.z - q.z, e = Math.hypot(ex, ez); if (e < .5 && e > .01) { const s = (.5 - e) * 1.5; ax += ex / e * s - ez / e * s * .8; az += ez / e * s + ex / e * s * .8; } } const l = Math.hypot(ax, az) || 1; p.x += ax / l * step; p.z += az / l * step; v = this.spd; this.face = null; this.turn(Math.atan2(ax, az), dt, 10); }
    } else if (this.face !== null && this.face !== undefined) this.turn(this.face, dt, 7);
    this.p.speed = v;
  }
  turn(a, dt, k) { const g = this.p.group; const d = ((a - g.rotation.y) % TAU + TAU * 1.5) % TAU - Math.PI; g.rotation.y += d * Math.min(1, dt * k); }
  update(dt) {
    const st = this.state, D = G.day;
    if (st === 'queue') {
      const i = G.regQ.indexOf(this); if (i !== this.slot) { this.slot = i; this.atSpot = false; const q = qSlot(i); this.go(this.first ? [P.hub, [3.24, -5.6], q] : [q], () => { this.atSpot = true; this.look(3.24, .6); if (this.slot === 0 && this.first !== 'spoke') { this.first = 'spoke'; this.bubble(icon('cup') + ' Ready to order', 2.4); AU.talk(this.voice, 3); } }); if (this.first === true) this.first = false; }
      if (this.atSpot && i === 0 && !atPos() && (G.mode !== 'talk' || NET.on)) { this.pat -= G.free ? 0 : dt * easeT(); const f = this.pat / this.patMax; this.p.mood = f < .25 ? 'angry' : f < .5 ? 'meh' : 'neutral'; if (this.pat <= 0) { this.bubble(pick(['I will come back later.', 'Is anyone working here?']), 3, 'bad'); lost(this); this.leave('angry'); } }
    } else if (st === 'browse') { this.hold -= dt; if (this.hold < 0 && !this.path.length) { this.hold = 1.5; const n = S.up.kiosk2 ? 2 : 1, k = SHOP.kiosks.slice(0, n).find(k => !k.user); if (k) this.toKiosk(k); else if (G.regQ.length < 3) { this.freeWait(); this.type = 'counter'; this.state = 'queue'; G.regQ.push(this); this.slot = -1; this.first = false; } } }
    else if (st === 'kiosk') { this.t += dt; const k = this.kiosk; if (Math.floor(this.t * 1.4) !== this.tk) { this.tk = Math.floor(this.t * 1.4); this.p.tapT = .3; } drawKiosk(k, this.t < 2.4 ? 'menu' : this.t < 5 ? 'pay' : 'done', this.spec); if (this.t > 5 && !this.ticket) { this.ticket = newTicket(this, 'kiosk'); } if (this.t > 6) { k.user = null; drawKiosk(k, 'idle'); this.kiosk = null; this.toWait([[4.05, k.z], [4.05, -5.6], [1.7, -5.2]]); } }
    else if (st === 'wait' || st === 'toWait') { const t = this.ticket; if (t) { const f = t.left / t.max; this.p.mood = f < .22 ? 'angry' : f < .45 ? 'meh' : 'neutral'; if (f < .3 && !this.nag) { this.nag = true; this.bubble(pick(['Is mine coming?', 'Still waiting here.', 'Almost ready?']), 2.6, 'warn'); AU.talk(this.voice, 4); } } }
    else if (st === 'collect' && this.p.group.position.z > -1.0 && !this.path.length && !this.took) { this.took = true; finishOrder(this); }
    else if (st === 'chat') Story.wait(this, inTalk() ? 0 : dt);
    else if (st === 'react') { this.t -= dt; if (this.t <= 0 && this.res.stars >= 4 && Story.ready(this)) Story.invite(this); else if (this.t <= 0) { this.p.sipping = false; this.p.mood = this.res.stars >= 3.5 ? 'happy' : this.res.stars < 2.5 ? 'angry' : 'neutral'; if (!(this.res.stars >= 3 && !this.p.carry2 && Math.random() < .5 && G.day.phase === 'open' && this.toSeat())) this.leave(); } }
    else if (st === 'sit') { this.sitT -= dt; this.p.sipping = Math.sin(this.sitT * .9) > .55; if (this.sitT <= 0 || (D.phase !== 'open' && this.sitT > 4 && (this.sitT = 4))) { if (this.sitT <= 0) { this.p.sit = false; this.p.sipping = false; this.seat.used = null; if (!this.table.trash && this.p.carry) { const c = this.p.carry; this.p.carry = null; c.group.position.set(this.table.x + rand(-.12, .12), .742, this.table.z + rand(-.1, .1)); c.group.scale.setScalar(1.1); this.table.trash = c; } this.state = 'leave'; const s = Math.random() < .5 ? -1 : 1; this.go([[this.seat.x, -5.45], [-.7, -5.6], P.inn, P.door, P.out, [s * 13, -9.7]], () => { this.gone = true; }); } } }
    this.fidget(dt); this.move(dt); this.p.update(dt);
  }
  fidget(dt) { // small habits while standing or sitting around
    const p = this.p, still = !this.path.length && ['wait', 'queue', 'sit', 'browse', 'amb'].includes(this.state) && !(this.state === 'queue' && this.slot === 0); if (p.actT > 0) { p.actT -= dt; if (p.actT <= 0) { p.act = null; p.headYaw = 0; p.lookDown = false; } } if (!still) { if (p.act && p.act !== 'photo') { p.act = null; p.actT = 0; p.headYaw = 0; p.lookDown = false; } return; } if (p.act) { p.lookDown = p.act === 'phone'; if (p.act === 'look') p.headYaw = Math.sin(G.t * .8 + p.seed) * .75; return; }
    this.fd = (this.fd ?? rand(1, 5)) - dt; if (this.fd > 0) return; this.fd = rand(2, 7); const near = G.guests.find(o => o !== this && !o.path.length && ['wait', 'sit'].includes(o.state) && o.p.group.position.distanceTo(p.group.position) < 1.5); const a = near && Math.random() < .5 ? 'chat' : pick(p.carry2 ? ['look'] : ['phone', 'phone', 'look', 'stretch', 'look']); p.act = a; p.actT = a === 'phone' ? rand(5, 10) : a === 'stretch' ? 1.6 : 3.2; p.seed = rand(6);
    if (a === 'chat') { const q = near.p.group.position, w = Math.atan2(q.x - p.group.position.x, q.z - p.group.position.z), d = ((w - p.group.rotation.y) % TAU + TAU * 1.5) % TAU - Math.PI; p.headYaw = clamp(d, -.95, .95); p.talkT = 1.1; if (Math.random() < .4) AU.talk(this.voice, 3); after(1.5, () => { if (!near.gone && near.p.act !== 'phone') near.p.talkT = .9; }); }
  }
  dispose() { this.bub?.remove(); this.p.carry?.dispose(); this.p.carry2?.dispose(); this.p.dispose(); }
}

/* ---------- Tickets ---------- */
function newTicket(g, via, sp = g.spec, mate = null) {
  const max = (S.up.vinyl ? 1.1 : 1) * (via === 'rider' ? 105 : 125) * DIFF[S.opt.diff].patience * (S.up.snacks ? 1.25 : 1) * (G.day.n === 1 && !G.rush ? 1.5 : 1) * (g.type === 'critic' ? 1.25 : 1);
  const t = { num: ++G.day.num, spec: sp, name: g.name, guest: g, via, left: max, max, cup: null, id: Math.random() }; G.tickets.push(t); if (!mate && g.spec2) { t.mate = newTicket(g, via, g.spec2, t); t.left = t.max = t.mate.left = t.mate.max = max * 1.45; } if (mate) t.mate = mate; if (!G.sel) G.sel = t; adopt(t);
  AU.print(); UI.dirty = true; if (via !== 'counter' && !mate) toast(`${via === 'rider' ? 'Delivery' : 'Kiosk'} order ${g.spec2 ? 'for two' : '#' + t.num} from ${t.name}`); return t;
}
function bindCup(c, t) { if (c.ticket) c.ticket.cup = null; if (t?.cup) t.cup.ticket = null; c.ticket = t; if (t) { t.cup = c; c.sticker(t.num); G.sel = t; } UI.dirty = true; }
// a cup whose guest left can be reused if nothing in it is wrong for the new order
function cupFits(c, s) { const r = RMAP[s.r]; if (c.lid || c.cream) { const late = c.lid ? ['seal', 'serve'] : ['cream', 'top', 'seal', 'serve']; if (stepsFor(s).some(q => !late.includes(q.id) && !q.done(c))) return false; } return c.size === s.size && (!c.tea || c.tea === r.tea) && (!c.milk || c.milk === r.milk) && (!c.pumps || (c.syrup === r.syrup && c.pumps <= s.sweet)) && c.ice <= s.ice && (!c.addin || c.addin === r.addin) && (!c.cream || c.cream === r.cream) && Object.keys(c.tops).every(k => k === r.top) && c.teaAmt < r.teaAmt + .08 && c.milkAmt < r.milkAmt + .08; }
const spareCups = () => G.cups.filter(c => !c.ticket && (!c.carried || c.peer) && (heldCup() === c || c.peer || G.coasters.some(k => k.cup === c)));
function adopt(t) { if (t.cup) return; const c = spareCups().find(c => cupFits(c, t.spec)); if (c) { const was = G.sel; bindCup(c, t); if (c !== heldCup() && was) G.sel = was; if (c.fill > .1) toast(`Spare cup now goes to #${t.num}`); } }
function dropTicket(t) { const i = G.tickets.indexOf(t); if (i >= 0) G.tickets.splice(i, 1); if (t.cup && !t.served) { t.cup.ticket = null; } if (G.sel === t) G.sel = heldCup()?.ticket || G.tickets.find(x => !x.cup) || G.tickets[0] || null; if (!t.served) for (const q of G.tickets) adopt(q); UI.dirty = true; }
function lost(g, note = 'Left without a drink') { G.day.lost++; G.combo = 0; rate(1, g, note); AU.bad(); if (G.rush) UI.strikes(); }
function rate(stars, g, text) { const w = g.type === 'critic' ? 3 : 1; for (let i = 0; i < w; i++) { G.day.stars.push(stars); if (!G.rush) { S.recent.push(stars); if (S.recent.length > 40) S.recent.shift(); } } G.day.reviews.push({ name: g.name, stars, text, look: g.type }); UI.dirty = true; }
const rating = () => S.recent.length ? S.recent.reduce((a, b) => a + b, 0) / S.recent.length : 4;

function serveCup() {
  const c = heldCup(), t = c.ticket, g = t.guest; const used = G.pickup.map(p => p.i), i = [0, 1, 2, 3].find(i => !used.includes(i)) ?? 0; const res = judge(c, t.spec, t.left / t.max); t.served = true; res.left = t.left / t.max; (g.results ||= []).push({ cup: c, res, spec: t.spec }); const more = t.mate && !t.mate.served && G.tickets.includes(t.mate);
  c.place = { slot: new V3(1.12 + i * .2, CT + .055, -.17), ry: Math.PI }; G.held = null; G.pickup.push({ cup: c, i, g }); dropTicket(t); AU.place(); after(.14, () => AU.bell()); ST.pickup.ring = 1; floatAt(new V3(1.42, 1.62, -.2), `#${t.num}`, `for ${t.name}`); after(.35, () => AU.talk(1.25, 4));
  if (more) { t.mate.left = Math.min(t.mate.max, t.mate.left + t.mate.max * .25); g.ticket = t.mate; G.sel = heldCup()?.ticket || t.mate; g.bubble('One more to go!', 2.4, 'good'); AU.talk(g.voice, 4); return; }
  g.freeWait(); g.state = 'collect'; const p = g.p.group.position; g.go(p.z < -4.5 ? [[1.55, -4.6], P.pick] : [P.pick], () => g.look(1.42, .5)); g.p.mood = 'neutral';
}
function finishOrder(g) {
  G.pickup = G.pickup.filter(p => p.g !== g); const L = g.results, D = G.day, worst = L.reduce((a, b) => b.res.stars < a.res.stars ? b : a), top = L.reduce((a, b) => b.res.q + (b.cup.pretty || 0) > a.res.q + (a.cup.pretty || 0) ? b : a), stars = Math.round(L.reduce((a, b) => a + b.res.stars, 0) / L.length * 2) / 2, notes = worst.res.notes, left = Math.min(...L.map(l => l.res.left)), c = top.cup; g.res = { stars, q: top.res.q };
  L.forEach((l, k) => { l.cup.place = null; l.cup.carried = true; g.p[k ? 'carry2' : 'carry'] = l.cup; });
  const price = L.reduce((a, l) => a + specPrice(l.spec), 0), pay = stars < 2 ? price * .5 : price; G.combo = stars >= 4.5 ? G.combo + 1 : 0; D.bestCombo = Math.max(D.bestCombo, G.combo); S.bestCombo = Math.max(S.bestCombo || 0, G.combo);
  const charm = UPGRADES.reduce((s, u) => s + (S.up[u.id] && u.charm || 0), 0), strOk = L.filter(l => l.spec.str && l.cup.str === l.spec.str).length, fresh = G.day.fresh ? L.filter(l => RMAP[l.spec.r].tea === 'jasmine').length : 0, craze = L.filter(l => twistFit(l.spec)).length, tip = stars < 3 ? 0 : strOk + fresh + craze + Math.round(price * .32 * ((stars - 2.5) / 2.5) * (.6 + left * .7) * (1 + charm * .08) * (1 + Math.min(G.combo, 10) * .06) * (c.pretty > .72 ? 1.25 : 1) * (L.some(l => l.cup.groove) ? 1.1 : 1) * (1 + Math.min(4, c.fine || 0) * .04) * (perk('Mei') ? 1.06 : 1) * (S.up.cards && stars === 5 ? 1.15 : 1) * (.85 + clean() * .2) * (G.ev?.id === 'golden' ? 2 : 1) * (G.flow > 0 ? 1.5 : 1) * (g.idol ? 3 : 1) * (g.type === 'critic' ? 5 : g.type === 'rider' ? 1.6 : 1) * 4) / 4;
  { const v = g.res.q + (c.pretty || 0) * .6 + (c.cream ? .3 : 0); if (!G.rush && stars >= 4 && v > (D.best?.v || 0)) D.best = { v, cup: c, name: g.name, drink: RMAP[top.spec.r].name, stars, bg: RMAP[top.spec.r].bg }; } for (const l of L) { if (l.spec.size === 'L') D.large = (D.large || 0) + 1; if (l.spec.r === D.feat) D.fs = (D.fs || 0) + 1; } D.served += L.length; S.served += L.length; if (L.length > 1) bump('pairs'); if (g.type === 'critic' && stars === 5) bump('critic'); earn(pay, 'sale'); if (S.up.cookies && stars >= 3 && Math.random() < .35) { earn(2, 'sale'); D.cookies = (D.cookies || 0) + 1; after(.7, () => floatAt(new V3(2.8, 1.5, .1), '+$2.00', 'cookie')); } if (tip) earn(tip, 'tip'); L.forEach(l => { D.cost += costOf(l.spec); S.made[l.spec.r] = (S.made[l.spec.r] || 0) + 1; }); if (stars === 5) S.perfect = (S.perfect || 0) + 1; after(.1, checkStickers);
  const text = stars >= 4.5 ? pick(PRAISE.filter(x => !D.reviews.some(r => r.text === x))) || pick(PRAISE) : notes[0] ? notes.slice(0, 2).join('. ') + '.' : pick(MEH); rate(stars, g, text); g.p.mood = stars >= 3.5 ? 'happy' : stars < 2.5 ? 'angry' : 'meh'; if (stars >= 4.5) { g.p.hop = .9; } if (c.pretty > .72) { g.p.act = 'photo'; g.p.actT = 1.7; after(.75, () => { if (g.gone) return; AU.tick(); FX.burst('puff', g.p.group.position.clone().add(new V3(0, 1.45, .3)), 3, { size: .22, speed: .1, a: .9, life: .22, color: '#ffffff' }); }); }
  g.bubble(`<span class="st">${starRow(stars)}</span>${stars >= 4.5 ? (c.pretty > .72 ? pick(['Too pretty to drink!', 'Look at that!', 'Taking a photo first!']) : pick(['Perfect!', 'So good!', 'Lovely!', 'Wow!'])) : notes[0] || 'Thanks!'}${strOk && stars >= 3 ? `<br>${worst.spec.str === 'light' ? 'Light and lovely.' : 'Good and strong!'}` : ''}`, 3.4, stars >= 4 ? 'good' : stars < 2.5 ? 'bad' : ''); const p = g.p.group.position; floatAt(new V3(p.x, 2.35, p.z), '+$' + (pay + tip).toFixed(2), tip ? `$${tip.toFixed(2)} tip` : '');
  if (g.persona && stars >= 4) { const n = g.name, h = S.friends[n] = Math.min(5, (S.friends[n] || 0) + 1); after(1.2, () => floatAt(new V3(p.x, 2.2, p.z), '♥'.repeat(h), n)); if (h >= 3 && !S.gifts[n]) { S.gifts[n] = 1; D.gifts.push(n); applyDecor(); after(1.8, () => { toast(`${n} brought you a gift: ${FRIENDS[n].gift.toLowerCase()}`, 'good'); AU.good(); }); } }
  if (stars >= 4) { AU.good(); FX.burst(stars === 5 ? 'heart' : 'star', new V3(p.x, 1.7, p.z), 9, { size: .09, speed: .5, up: .9, g: .8, color: ['#ff8a6b', '#ffd15c', '#ffb0b8'], life: 1.3 }); } else if (stars < 2.5) AU.bad(); else AU.coin(); after(.26, () => AU.cash());
  if (G.combo >= 3) UI.combo(G.combo); if (G.combo && G.combo % 5 === 0) startFlow(); g.state = 'react'; g.t = 1.3; g.p.sipping = stars >= 2.5; if (G.tut) G.tut.served = true;
}
const costOf = s => { const r = RMAP[s.r]; return .55 + (r.milk ? .35 : 0) + (r.cream ? .4 : 0) + (r.top ? .25 : 0) + (r.addin ? .3 : 0) + (s.size === 'L' ? .25 : 0) + (s.extra ? .2 : 0); };
function earn(v, kind) { G.day[kind === 'tip' ? 'tips' : 'sales'] += v; UI.money(v); }

function updateGuests(dt) {
  for (const t of [...G.tickets]) { if (G.mode === 'talk' && !NET.on || G.free) continue; if (G.mode !== 'play') t.left -= dt * easeT(); else t.left -= dt * (G.power ? 1 : .5); if (t.left <= 0) { const g = t.guest; g.ticket = null; if (!G.tickets.includes(t)) continue; dropTicket(t); if (t.mate) { if (t.mate.served) { for (const l of g.results || []) { l.cup.dispose(); const k = G.cups.indexOf(l.cup); if (k >= 0) G.cups.splice(k, 1); } G.pickup = G.pickup.filter(p => p.g !== g); } else dropTicket(t.mate); } g.bubble(pick(['Forget it, I am leaving.', 'I have to go.', 'Cancel my order.']), 3, 'bad'); lost(g, 'Waited too long and left'); if (g.state === 'kiosk') { g.kiosk.user = null; } g.leave('angry'); toast(`Order #${t.num} walked out`, 'bad'); } }
  for (const g of G.guests) g.update(dt); for (let i = G.guests.length - 1; i >= 0; i--) if (G.guests[i].gone) { G.guests[i].dispose(); G.guests.splice(i, 1); }
}
