/* ============================================================
   AUDIO — everything is synthesised, no sound files
   ============================================================ */
const AU = {
  ctx: null, vol: { master: .8, music: .5, sfx: .8 }, loops: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C();
    this.master = c.createGain(); this.music = c.createGain(); this.sfx = c.createGain();
    const comp = c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
    // small room reverb
    const len = c.sampleRate * 1.6, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const rv = c.createConvolver(); rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .35; rv.connect(rg); rg.connect(this.master); this.rev = rv;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; this.music.connect(lp); lp.connect(this.master); const ms = c.createGain(); ms.gain.value = .5; lp.connect(ms); ms.connect(rv);
    this.sfx.connect(this.master); const ss = c.createGain(); ss.gain.value = .18; this.sfx.connect(ss); ss.connect(rv);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.noise = nb;
    this.setVol(); this.startMusic();
  },
  setVol() { if (!this.ctx) return; const t = this.ctx.currentTime; this.master.gain.setTargetAtTime(this.vol.master, t, .03); this.music.gain.setTargetAtTime(this.vol.music * 1.5, t, .03); this.sfx.gain.setTargetAtTime(this.vol.sfx * 1.7, t, .03); },
  tone(f, d, { type = 'sine', v = .2, at = 0, to, a = .005, out } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out || this.sfx); o.start(t); o.stop(t + d + .05);
  },
  hiss(d, { v = .2, f = 2000, q = 1, type = 'bandpass', at = 0, to, a = .004, out } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(out || this.sfx); s.start(t, Math.random()); s.stop(t + d + .05);
  },
  loop(id, on, { f = 900, q = 1.2, v = .16, type = 'bandpass' } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime; let L = this.loops[id];
    if (on) {
      if (!L) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.sfx); s.start(); L = this.loops[id] = { s, b, g }; }
      L.b.frequency.setTargetAtTime(f, t, .05); L.g.gain.setTargetAtTime(v, t, .04);
    } else if (L) { L.g.gain.setTargetAtTime(0, t, .05); L.s.stop(t + .4); delete this.loops[id]; }
  },
  stopLoops() { for (const k of Object.keys(this.loops)) this.loop(k, false); },
  click() { this.tone(900, .05, { v: .08, type: 'triangle', to: 600 }); },
  hover() { this.tone(1300, .03, { v: .025, type: 'triangle' }); },
  pick() { this.tone(420, .09, { v: .12, type: 'triangle', to: 720 }); this.hiss(.05, { v: .06, f: 3000 }); },
  place() { this.tone(260, .1, { v: .16, type: 'triangle', to: 150 }); this.hiss(.04, { v: .08, f: 1400 }); },
  pump() { this.hiss(.16, { v: .16, f: 700, to: 260, q: 3 }); this.tone(180, .16, { v: .1, to: 90 }); this.tone(520, .06, { v: .05, at: .12, to: 380 }); },
  ice() { for (let i = 0; i < 7; i++) this.tone(rand(1900, 4200), .09, { v: .055, at: i * .035 + rand(.02), type: 'triangle' }); this.hiss(.2, { v: .06, f: 5000 }); },
  scoop() { this.hiss(.22, { v: .12, f: 3400, to: 1800, q: .8 }); },
  pearls() { for (let i = 0; i < 9; i++) this.tone(rand(180, 340), .07, { v: .07, at: i * .025, to: 110 }); },
  bell() { this.tone(2093, 1.2, { v: .13 }); this.tone(4186, .6, { v: .05 }); this.tone(2637, .9, { v: .05, at: .01 }); },
  door() { this.tone(1318, .8, { v: .06 }); this.tone(1046, 1, { v: .06, at: .16 }); },
  cash() { this.hiss(.06, { v: .12, f: 2600 }); this.tone(1568, .25, { v: .09, at: .06, type: 'triangle' }); this.tone(2093, .5, { v: .1, at: .14, type: 'triangle' }); },
  print() { for (let i = 0; i < 6; i++) this.hiss(.045, { v: .07, f: 2200 + (i % 2) * 700, q: 4, at: i * .06 }); },
  ready() { [784, 988, 1318].forEach((f, i) => this.tone(f, .5, { v: .09, at: i * .09 })); },
  warn() { this.tone(392, .18, { v: .1, type: 'triangle' }); this.tone(330, .25, { v: .1, at: .16, type: 'triangle' }); },
  good() { const up = Math.pow(2, Math.min(12, Math.max(0, (G.combo || 1) - 1)) / 12); [659, 784, 988, 1318].forEach((f, i) => this.tone(f * up, .4, { v: .1, at: i * .06, type: 'triangle' })); },
  bad() { this.tone(247, .25, { v: .12, type: 'triangle', to: 220 }); this.tone(196, .4, { v: .12, at: .18, type: 'triangle', to: 165 }); },
  no() { this.tone(200, .1, { v: .1, type: 'triangle' }); this.tone(160, .12, { v: .1, at: .08, type: 'triangle' }); },
  tok() { this.tone(rand(620, 760), .07, { v: .16, type: 'triangle', to: 300 }); },
  tick() { this.hiss(.03, { v: .05, f: rand(4000, 7000) }); },
  shake() { this.hiss(.08, { v: .2, f: 1500, q: .7 }); this.ice(); },
  beat(q) { this.tone(q > .9 ? 1318 : q > .6 ? 988 : 440, .16, { v: .14, type: 'triangle' }); },
  seal() { this.hiss(.18, { v: .16, f: 900, to: 3000 }); this.tone(140, .14, { v: .24, at: .16, to: 70 }); this.tone(1200, .05, { v: .08, at: .2, type: 'triangle' }); },
  step(alt) { this.hiss(.05, { v: .035, f: alt ? 420 : 520, q: 1.5 }); },
  purr() { for (let i = 0; i < 26; i++) this.hiss(.03, { v: .1, f: 130, q: 2, at: i * .042 }); this.tone(620, .28, { v: .06, to: 900, at: .1 }); },
  fire() { this.hiss(.5, { v: .09, f: 300, to: 90, q: .7, type: 'lowpass' }); for (let i = 0; i < 8; i++) this.hiss(.05, { v: .03, f: rand(3000, 6000), at: .2 + rand(.5) }); },
  talk(p = 1, n = 6, vol = 1, out) { for (let i = 0; i < n; i++) { const f = 190 * p * rand(.85, 1.25); this.tone(f, .085, { out, v: .07 * vol, type: 'triangle', at: i * .085, to: f * rand(.8, 1.2) }); this.tone(f * 3.1, .06, { out, v: .018 * vol, type: 'sine', at: i * .085 }); } },
  coin() { this.tone(1760, .08, { v: .07, type: 'triangle' }); this.tone(2637, .3, { v: .08, at: .06, type: 'triangle' }); },
  fanfare() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, .5, { v: .11, at: i * .12, type: 'triangle' })); },

  /* ----- generative café music: plucked pentatonic over soft chords ----- */
  pluck(f) {
    this.pc ||= {}; if (this.pc[f]) return this.pc[f];
    const sr = 22050, n = sr * 1.8 | 0, b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0), P = Math.round(sr / f), ring = new Float32Array(P);
    let l = 0; for (let i = 0; i < P; i++) { l = l * .5 + (Math.random() * 2 - 1) * .5; ring[i] = l; }
    for (let i = 0, k = 0; i < n; i++) { const nx = (k + 1) % P, v = (ring[k] + ring[nx]) * .4985; d[i] = ring[k] * Math.min(1, (n - i) / 3000); ring[k] = v; k = nx; }
    return this.pc[f] = b;
  },
  /* room tone: street and quiet chatter from whoever is waiting */
  ambience(dt) {
    if (!this.ctx) return; const live = ['play', 'pos', 'top', 'shake', 'pipe', 'work', 'menu'].includes(G.mode) && !G.paused, near = clamp((3 - PL.z) / 9);
    this.loop('street', live, { f: 260, q: .4, v: .035 + near * .03, type: 'lowpass' }); if (!live) return;
    this.chat = (this.chat ?? 2) - dt; if (this.chat < 0) { const w = G.guests.filter(g => ['wait', 'queue', 'sit'].includes(g.state)); this.chat = rand(1.6, 5) / Math.max(1, w.length * .5); if (w.length > 1) { const g = pick(w); let out = this.sfx; if (this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(), dx = g.p.group.position.x - PL.x, dz = g.p.group.position.z - PL.z; p.pan.value = clamp((dx * Math.cos(PL.yaw) - dz * Math.sin(PL.yaw)) / 5, -1, 1); p.connect(this.sfx); out = p; setTimeout(() => p.disconnect(), 2500); } this.talk(g.voice, 3 + Math.floor(rand(5)), .3, out); if (g.state === 'sit' || g.state === 'wait') g.p.talkT = .7; } }
  },
  style() { const s = S.opt.track; return s !== 'auto' ? s : this.mood === 'busy' ? 'bossa' : palNow() ? 'bubble' : (SHOP.dusk || 0) > .5 || SHOP.rain?.visible ? 'lantern' : 'cafe'; },
  tempo: 76, mood: 'calm',
  startMusic() {
    const c = this.ctx, N = m => 440 * Math.pow(2, (m - 69) / 12);
    const chords = [[50, 57, 61, 64, 66], [47, 54, 57, 61, 64], [43, 50, 54, 57, 62], [45, 52, 55, 59, 62], [50, 57, 61, 64, 69], [42, 49, 57, 61, 64], [43, 50, 54, 59, 62], [45, 52, 57, 61, 64]];
    const pop = [[48, 60, 64, 67, 71], [43, 59, 62, 67, 71], [45, 60, 64, 69, 72], [41, 57, 60, 65, 69], [48, 60, 64, 67, 72], [43, 59, 62, 67, 74], [41, 57, 60, 65, 72], [43, 59, 62, 65, 71]], tune = ['x..x..x.x..x....', 'x.x...x.x.x..x..', 'x..x..x.x...x.x.', 'x...x...x.xx....'], cpent = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]; let bm = 5;
    const pent = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83]; let step = 0, next = c.currentTime + .2, mel = 4;
    const play = (m, t, v) => { const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null; s.buffer = this.pluck(N(m)); g.gain.value = v; s.connect(g); if (p) { p.pan.value = rand(-.4, .4); g.connect(p); p.connect(this.music); } else g.connect(this.music); s.start(t); };
    const at = t => t - c.currentTime;
    this.timer = setInterval(() => {
      if (c.state !== 'running') { next = c.currentTime + .1; return; }
      if (next < c.currentTime - .5) next = c.currentTime + .1;
      while (next < c.currentTime + .35) {
        const ty = this.style(), drums = ty !== 'lantern', tempo = this.tempo * (ty === 'lantern' ? .82 : ty === 'bossa' ? 1.12 : ty === 'bubble' ? 1.42 : 1) * (G.flow > 0 ? 1.12 : 1), s16 = 60 / tempo / 4, bar = Math.floor(step / 16), s = step % 16, ch = (ty === 'bubble' ? pop : chords)[bar % 8], t = next + (s % 2 ? s16 * .22 : 0), busy = this.mood === 'busy' || ty === 'bossa';
        if (ty === 'bubble') { // music-box pop: arpeggio, bouncy bass and a little tune that repeats
          if (s % 2 === 0) play(ch[1 + [0, 2, 1, 3, 2, 3, 1, 2][s / 2]] + 12, t, .13); if ([0, 6, 8, 14].includes(s)) this.tone(N(ch[0] - (s === 6 || s === 14 ? 0 : 12)), .28, { v: .2, at: at(t), a: .008, type: 'triangle', out: this.music }); if (s % 8 === 0) this.tone(120, .14, { v: .2, to: 45, at: at(t), out: this.music }); if (s === 4 || s === 12) { this.hiss(.07, { v: .055, f: 2300, q: .7, at: at(t), out: this.music }); } if (s % 4 === 2) this.hiss(.03, { v: .025, f: 9000, at: at(t), out: this.music });
          if (tune[bar % 4][s] === 'x') { const r = (Math.sin((bar % 16 < 8 ? bar % 4 : bar % 4 + 4) * 91.7 + s * 37.3) * 43758.5) % 1; bm = clamp(bm + Math.round(r * 2.6), 2, 10); if (s === 0) bm = clamp(bm, 4, 7); this.tone(N(cpent[bm] + 12), .2, { v: .045, at: at(t), type: 'square', a: .006, out: this.music }); play(cpent[bm] + 12, t, .22); } next += s16; step++; continue;
        }
        if (s === 0) { ch.slice(1).forEach((m, i) => this.tone(N(m), 60 / this.tempo * 4.2, { v: .035, a: .5, at: at(t), type: i % 2 ? 'sine' : 'triangle', out: this.music })); }
        if (ty === 'bossa' ? [0, 6, 8, 14].includes(s) : s === 0 || s === 10) this.tone(N(ch[0] - 12 + (s === 10 || s === 6 || s === 14 ? 7 : 0)), .7, { v: .2, at: at(t), a: .01, out: this.music });
        if (drums && (s % 16 === 0 || s === 9 || (busy && s === 8))) this.tone(110, .16, { v: .22, to: 42, at: at(t), out: this.music });
        if (ty === 'bossa' ? [0, 3, 6, 10, 13].includes(s) : drums && (s === 4 || s === 12)) this.hiss(.09, { v: .06, f: 1900, q: .8, at: at(t), out: this.music });
        if (drums && (s % 2 === 0 || (busy && s % 4 === 3))) this.hiss(.03, { v: s % 4 === 2 ? .03 : .016, f: 8000, at: at(t), out: this.music });
        const phrase = bar % 4, dens = phrase === 3 ? .18 : busy ? .5 : .36; if (ty === 'lantern' && s === 0) ch.slice(1).forEach((m, i) => play(m + 12, t + i * .075, .17));
        if (s % 2 === 0 && Math.random() < (s % 8 === 0 ? dens + .25 : dens)) { mel = clamp(mel + Math.round(rand(-2.4, 2.4)), 0, 9); play(pent[mel], t, .3); if (Math.random() < .16) play(pent[Math.min(9, mel + 2)], t + .04, .18); }
        next += s16; step++;
      }
    }, 90);
  },
};
