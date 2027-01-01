/* ============================================================
   HELPER + WISHES — Suki at the register, and one small daily wish
   ============================================================ */
const WAGE = 9;
const Helper = {
  t: 0, idle: 6,
  on: () => !!S.up.helper && !['menu', 'boot'].includes(G.mode),
  make() { const p = this.p = new Person({ hair: 'pony', hairC: '#3a2620', capC: '#ff8a6b', skin: '#eab98f', top: '#fff3df', wear: 'shirt', bottom: '#39404f', apron: '#3f937d', shoe: '#e87864', h: .98 }); p.group.position.set(4.4, 0, .68); p.group.rotation.y = Math.PI; G.scene.add(p.group); },
  say(t, d = 2.6, c = 'good') { this.bub?.remove(); this.bub = worldLabel(t, 'bubble ' + c, () => this.p.group.position, 1.9, d); },
  update(dt) {
    const on = this.on(); if (!on) { if (this.p) this.p.group.visible = false; return; } if (!this.p) this.make(); const p = this.p, D = G.day; p.group.visible = true; if (this.day !== D) { this.day = D; this.t = 0; this.idle = 5; this.hi = false; }
    if (NET.guest) { p.group.rotation.y = damp(p.group.rotation.y, G.regQ[0]?.atSpot ? Math.PI + .5 : Math.PI, 4, dt); p.update(dt); return; }
    if (!this.hi && G.mode === 'play' && D.phase === 'prep') { this.hi = true; after(1.4, () => { this.say(pick(['Morning! I have the register.', 'Apron on, ready when you are.', 'You brew, I will take orders.'])); p.tapT = 1.2; AU.talk(1.35, 6); }); }
    const g = G.regQ[0], busy = g?.atSpot && !atPos() && D.phase !== 'prep' && G.power;
    if (busy) { this.t += dt; if (this.t > .8 && this.g !== g) { this.g = g; this.say(g.spec.usual ? `${g.name} wants the usual. Remember it?` : 'Hi! What can I get you?', g.spec.usual ? 5 : 2, ''); AU.talk(1.35, 5); p.talkT = .8; after(1.6, () => { if (G.regQ[0] === g) { g.p.talkT = 1; AU.talk(g.voice, 6); } }); } if (this.t > 3.2) p.tapT = .2; if (this.t > (g.spec.usual ? 13 : 6)) this.take(g); } else this.t = Math.max(0, this.t - dt * 2);
    const to = busy ? Math.PI + .5 : Math.PI + (Math.sin(G.t * .23) > .3 ? .95 : 0); p.group.rotation.y = damp(p.group.rotation.y, to, 4, dt); this.idle -= dt; if (this.idle < 0) { this.idle = rand(20, 34); if (!busy && D.phase === 'open' && G.mode === 'play') this.say(G.combo >= 3 ? pick(['You are on fire today!', 'They love it!']) : SHOP.tables.some(t => t.trash) ? 'A table needs clearing.' : pick(['Smells so good in here.', 'Nice pour!', 'I could drink five of these.']), 2.4, ''); }
    p.mood = G.combo >= 3 ? 'happy' : 'neutral'; const q = p.group.position, dx = PL.x - q.x, dz = PL.z - q.z, d = Math.hypot(dx, dz); if (d < .42 && G.mode === 'play') { PL.x = q.x + (dx / (d || 1)) * .42; PL.z = q.z + (dz / (d || 1)) * .42; } p.update(dt);
  },
  take(g) { this.t = 0; G.regQ.shift(); AU.cash(); g.ticket = newTicket(g, 'counter'); g.toWait([[2.05, -1.12]]); g.p.mood = 'happy'; this.say(`One ${RMAP[g.spec.r].name}!`, 2.2); AU.talk(1.35, 4); if (G.tut) G.tut.ordered = true; },
};
/* a small optional goal, different every day */
const WISHES = [
  { id: 'pretty', t: 'Finish 3 drinks beautifully', n: 3, pay: 6, from: 3 }, { id: 'shakes', t: 'Shake 5 drinks perfectly', n: 5, pay: 6, from: 2 },
  { id: 'tidy', t: 'Clean up 4 times', n: 4, pay: 6, from: 4 }, { id: 'streak', t: 'Reach a streak of 5', n: 5, pay: 8, from: 3, v: () => G.day.bestCombo },
  { id: 'special', t: "Sell 3 of today's special", n: 3, pay: 7, from: 4, v: () => G.day.fs || 0 }, { id: 'pets', t: 'Pet Mochi twice', n: 2, pay: 5, from: 4, ok: () => S.up.cat },
  { id: 'throws', t: 'Throw a box onto the bench', n: 1, pay: 6, from: 5 }, { id: 'pearls', t: 'Cook a batch of pearls', n: 1, pay: 5, from: 5 }, { id: 'garden', t: 'Water the jasmine', n: 1, pay: 5, from: 6, ok: () => (S.gard?.g || 0) < 2 },
  { id: 'large', t: 'Serve 4 large cups', n: 4, pay: 6, from: 2, v: () => G.day.large || 0 },
];
function pickWish(n) { const l = WISHES.filter(w => n >= w.from && (!w.ok || w.ok())); if (!l.length) return null; const w = l[(n * 5 + 1) % l.length]; return { w, base: st(w.id), done: false }; }
const wishN = q => NET.guest ? q.v || 0 : q.w.v ? q.w.v() : st(q.w.id) - q.base;
function checkWish() { const q = G.day.wish; if (!q || q.done || G.rush || !['open', 'closing'].includes(G.day.phase)) return; const v = wishN(q); if (v !== q.v) { q.v = v; UI.dirty = true; } if (v >= q.w.n) { q.done = true; earn(q.w.pay, 'tip'); toast(`Daily wish done, $${q.w.pay} bonus`, 'good'); AU.ready(); bump('wish'); UI.dirty = true; } }
