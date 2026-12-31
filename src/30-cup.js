/* ============================================================
   CUP — the drink itself: liquid layers, ice, cream, toppings
   ============================================================ */
const CUPDIM = { M: { h: .165, r0: .040, r1: .055 }, L: { h: .205, r0: .041, r1: .058 } };
const CREAM_R = .053;
const swirlGeo = (() => { // piped spiral, drawn progressively with drawRange
  const turns = 3.35, S = 190, N = 14, pos = [], idx = [], ends = [];
  for (let i = 0; i <= S; i++) {
    const t = i / S, a = t * turns * TAU, r = .64 * (1 - Math.pow(t, .92)), y = .16 + t * 1.12, tr = lerp(.37, .13, t) * (.12 + .88 * Math.sin(Math.min(1, i / 12) * Math.PI / 2));
    const cx = Math.cos(a) * r, cz = Math.sin(a) * r; ends.push([cx, y, cz, tr]);
    for (let j = 0; j < N; j++) {
      const b = j / N * TAU, k = tr * (1 + .13 * Math.cos(b * 7 + t * 30)), o = Math.cos(b) * k, u = Math.sin(b) * k * .92;
      pos.push(cx + Math.cos(a) * o, y + u, cz + Math.sin(a) * o);
      if (i < S) { const p = i * N + j, q = i * N + (j + 1) % N; idx.push(p, q, p + N, q, q + N, p + N); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.userData = { S, N, ends }; return g;
})();
const creamHeight = (rho, amt) => { const t = clamp(amt / 1.25), top = .16 + t * 1.12 + lerp(.3, .1, t), s = .52 + Math.pow(1 - clamp(rho), 1.05) * .92; return Math.min(top, s); };

const pecanGeo = (() => {
  const g = new THREE.SphereGeometry(1, 22, 16), p = g.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const top = Math.max(0, y);
    const groove = Math.exp(-(z * z) / .02) * .42, ridge = .09 * Math.cos(Math.abs(z) * 16 + x * 2.2);
    y = y > 0 ? y * .72 - groove * top + ridge * top : y * .3; p.setXYZ(i, x * (1 - .12 * z * z), y, z * .62);
    const d = clamp(.62 + top * .5 - groove * .7 + ridge * 2, .3, 1.1); _c.set('#a5642f').multiplyScalar(d); c.push(_c.r, _c.g, _c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
})();
const pecanMat = std({ roughness: .42 });
const TOPGEO = {
  osmanthus: () => { const k = new Kit(); for (let i = 0; i < 4; i++) k.sph('matte', '#fff', .5, Math.cos(i * TAU / 4) * .5, 0, Math.sin(i * TAU / 4) * .5, 1, .35, 1, 6); return k.build().children[0].geometry; },
  rose: () => { const g = new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI * .42); g.scale(1, .5, 1.25); g.rotateX(.3); return g; },
  berry: () => { const g = new THREE.DodecahedronGeometry(.7, 0); g.scale(1, .7, .8); return g; }, star: () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .45 : 1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; }, crumb: () => new THREE.DodecahedronGeometry(.62, 0), dust: () => new THREE.TetrahedronGeometry(.42, 0),
};
const TOPSIZE = { berry: .0068, star: .0066, osmanthus: .0052, rose: .0086, crumb: .0062, dust: .0044 };
const _tg = {};
const cupPrint = () => cupPrint.t ||= canvasTex(1024, 512, (g, w, h) => drawPrint(g, w, h));
function fitText(g, t, max, size, f, wt = 400) { g.font = `${wt} ${size}px ${f}`; const m = g.measureText(t).width; if (m > max) g.font = `${wt} ${size * max / m}px ${f}`; }
function drawPrint(g, w, h) {
  g.clearRect(0, 0, w, h); const kind = S.print || 'petals'; g.strokeStyle = g.fillStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    g.save(); g.translate(k * 512, 0);
    if (kind === 'stripes') { g.globalAlpha = .34; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 32, h); g.globalAlpha = 1; } g.textAlign = 'center'; fitText(g, shopName(), 330, 64, FONT_D); g.fillText(shopName(), 256, 250); g.font = `900 46px ${FONT}`; g.fillText('花 雲 茶', 256, 312);
    g.beginPath(); for (let x = 0; x <= 512; x += 4) g.lineTo(x, 400 + Math.sin(x / 512 * TAU * 4) * 14); g.stroke(); g.beginPath(); for (let x = 0; x <= 512; x += 4) g.lineTo(x, 432 + Math.sin(x / 512 * TAU * 4 + 1) * 12); g.stroke();
    const spots = [[70, 110, 34], [180, 80, 22], [330, 100, 30], [450, 130, 24]]; if (kind === 'clouds') for (const [x, y, s] of spots) { g.beginPath(); g.arc(x - s * .7, y, s * .5, 0, TAU); g.arc(x, y - s * .3, s * .7, 0, TAU); g.arc(x + s * .75, y, s * .48, 0, TAU); g.rect(x - s * .8, y, s * 1.6, s * .46); g.fill(); }
    if (kind === 'paws') for (const [x, y, s] of spots) { g.beginPath(); g.ellipse(x, y + s * .25, s * .5, s * .4, 0, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) { const a = -Math.PI * (.16 + i * .226); g.beginPath(); g.arc(x + Math.cos(a) * s * .75, y + .1 * s + Math.sin(a) * s * .68, s * .19, 0, TAU); g.fill(); } }
    if (kind === 'stars') for (const [x, y, s] of [...spots, [120, 40, 14], [400, 50, 14], [256, 150, 16]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? s * .4 : s * .85; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
    if (kind === 'petals') for (const [x, y, s] of spots) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * s * .6, y + Math.sin(a) * s * .6, s * .5, s * .28, a, 0, TAU); g.stroke(); }
    g.restore();
  }
}
let _printMat, _iceMat, _cupGeo = {}, _pearlGeo;
const cupMat = new THREE.MeshStandardMaterial({ color: '#eaf6f2', roughness: .08, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.8 });
const lidMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .04, transparent: true, opacity: .27, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.2 });

let CUP_ID = 1;
class Cup {
  constructor(size = 'M') {
    this.id = CUP_ID++; this.size = size; this.d = CUPDIM[size]; this.ticket = null;
    this.layers = []; this.tea = null; this.teaAmt = 0; this.teaQ = 1; this.milk = null; this.milkAmt = 0; this.syrup = null; this.pumps = 0; this.ice = 0; this.addin = null;
    this.shaken = false; this.shakeQ = 0; this.cream = null; this.creamAmt = 0; this.tops = {}; this.lid = false; this.spill = 0; this.level = 0;
    this.build();
  }
  build() {
    const { h, r0, r1 } = this.d, g = this.group ||= new THREE.Group(); this.tl = [];
    const cg = _cupGeo[this.size] ||= { cup: new THREE.LatheGeometry([[0, .002], [r0, .002], [r1, h], [r1 + .0035, h + .001], [r1 + .0035, h + .005], [r1, h + .006]].map(p => new THREE.Vector2(...p)), 32), print: new THREE.CylinderGeometry(lerp(r0, r1, .86) + .0006, lerp(r0, r1, .12) + .0006, h * .74, 32, 1, true) };
    _printMat ||= new THREE.MeshStandardMaterial({ map: cupPrint(), transparent: true, opacity: .92, depthWrite: false, roughness: .5 });
    this.body = new THREE.Mesh(cg.cup, cupMat); this.body.renderOrder = 6; g.add(this.body);
    const pr = new THREE.Mesh(cg.print, _printMat); pr.position.y = h * .49; pr.renderOrder = 7; g.add(pr); this.print = pr;
    // liquid column with per-vertex colour
    const R = 14, SG = 24, pos = new Float32Array((R + 1) * (SG + 1) * 3 + (SG + 2) * 3), col = new Float32Array(pos.length), idx = [];
    for (let i = 0; i < R; i++) for (let j = 0; j < SG; j++) { const a = i * (SG + 1) + j, b = a + SG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const cBase = (R + 1) * (SG + 1); for (let j = 0; j < SG; j++) idx.push(cBase, cBase + 1 + j + 1, cBase + 1 + j);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('color', new THREE.BufferAttribute(col, 3)); lg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3)); lg.setIndex(idx);
    this.liq = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .18 })); this.liq.frustumCulled = false; this.liq.castShadow = true; this.liq.visible = false; g.add(this.liq); this.R = R; this.SG = SG;
    this.bits = new THREE.Group(); g.add(this.bits);
    this.topG = new THREE.Group(); g.add(this.topG);
    this.blob = null; this.refresh();
  }
  radius(y) { return lerp(this.d.r0, this.d.r1, clamp(y / this.d.h)); }
  get fill() { return this.teaAmt + this.milkAmt + this.pumps * .015 + this.ice * .05 + (this.addin ? .08 : 0); }
  surfaceY() { return .004 + clamp(this.level, 0, 1.06) * this.d.h * .9; }
  addLiquid(kind, id, amt, color) {
    const last = this.layers[this.layers.length - 1];
    if (last && last.id === id) last.amt += amt; else this.layers.push({ id, amt, color });
    if (kind === 'tea') { this.tea = id; this.teaAmt += amt; } else if (kind === 'milk') { this.milk = id; this.milkAmt += amt; }
    this.shaken = false; this.dirty = true;
  }
  mixColor() { const t = TEAS[this.tea]; if (!t) return MILKS[this.milk || 'fresh'].color; if (!this.milkAmt) return t.color; const k = clamp(this.milkAmt / (this.teaAmt + this.milkAmt) / .36); const c = new THREE.Color(t.color).lerp(new THREE.Color(t.milk), clamp(k, 0, 1)); if (k > 1) c.lerp(new THREE.Color('#fff6e8'), clamp((k - 1) * .4)); if (this.syrup === 'brown') c.lerp(new THREE.Color('#8a4a22'), .16 * this.pumps / 2); return '#' + c.getHexString(); }
  refresh() { // rebuild liquid surface
    this.level = damp(this.level, this.fill, 1e3, 1); const top = this.surfaceY(), { R, SG } = this, p = this.liq.geometry.attributes.position, c = this.liq.geometry.attributes.color, n = this.liq.geometry.attributes.normal;
    this.liq.visible = this.fill > .012;
    if (this.liq.visible) {
      const tot = this.layers.reduce((s, l) => s + l.amt, 0) || 1, mix = _c.set(this.mixColor()).clone(), cols = this.layers.map(l => new THREE.Color(l.color));
      const at = f => { if (this.shaken || !cols.length) return mix; let a = 0; for (let i = 0; i < cols.length; i++) { const b = a + this.layers[i].amt / tot; if (f <= b || i === cols.length - 1) { const nx = cols[i + 1], w = .16; if (nx && f > b - w) return cols[i].clone().lerp(nx, (f - b + w) / w * .5); const pv = cols[i - 1]; if (pv && f < a + w) return cols[i].clone().lerp(pv, (1 - (f - a) / w) * .5); return cols[i]; } a = b; } return mix; };
      for (let i = 0; i <= R; i++) { const f = i / R, y = lerp(.004, top, f), r = this.radius(y) - .0022, k = at(f); for (let j = 0; j <= SG; j++) { const a = j / SG * TAU, q = i * (SG + 1) + j; p.setXYZ(q, Math.cos(a) * r, y, Math.sin(a) * r); n.setXYZ(q, Math.cos(a), 0, Math.sin(a)); c.setXYZ(q, k.r, k.g, k.b); } }
      const b = (R + 1) * (SG + 1), k = at(1), r = this.radius(top) - .0022; p.setXYZ(b, 0, top, 0); n.setXYZ(b, 0, 1, 0); c.setXYZ(b, k.r, k.g, k.b);
      for (let j = 0; j <= SG; j++) { const a = j / SG * TAU; p.setXYZ(b + 1 + j, Math.cos(a) * r, top, Math.sin(a) * r); n.setXYZ(b + 1 + j, 0, 1, 0); c.setXYZ(b + 1 + j, k.r, k.g, k.b); }
      p.needsUpdate = c.needsUpdate = n.needsUpdate = true;
    }
    if (this.iceG) this.iceG.position.y = top - .011;
    if (this.creamM) { this.creamM.position.y = top - .004; this.topG.position.y = this.creamM.position.y; }
  }
  slosh() { // tilt only the top rings of the liquid
    if (!this.liq.visible || this.creamM || this.lid && !this.sl) return; const [sx, sz] = this.sl; if (Math.abs(sx) + Math.abs(sz) < .002 && !this.tilted) return; this.tilted = Math.abs(sx) + Math.abs(sz) > .002;
    const { R, SG } = this, p = this.liq.geometry.attributes.position, top = this.surfaceY(), k = clamp(top / .05); for (const [row, w] of [[R - 1, .55], [R, 1]]) { const y0 = lerp(.004, top, row / R); for (let j = 0; j <= SG; j++) { const q = row * (SG + 1) + j; p.setY(q, y0 + (p.getX(q) * sx + p.getZ(q) * sz) * w * k); } }
    const b = (R + 1) * (SG + 1); for (let j = 0; j <= SG; j++) { const q = b + 1 + j; p.setY(q, top + (p.getX(q) * sx + p.getZ(q) * sz) * k); } p.needsUpdate = true; if (this.iceG) { this.iceG.rotation.x = -sz * k; this.iceG.rotation.z = sx * k; }
  }
  addIce() {
    this.ice++; this.shaken = false; _iceMat ||= new THREE.MeshStandardMaterial({ color: '#f2fbff', roughness: .1, transparent: true, opacity: .55, envMapIntensity: 2 });
    if (!this.iceG) { this.iceG = new THREE.Group(); this.group.add(this.iceG); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + this.ice * .8, m = new THREE.Mesh(Cup.iceGeo ||= new RoundedBoxGeometry(.022, .022, .022, 2, .004), _iceMat); m.position.set(Math.cos(a) * .024, rand(-.004, .008) + (this.ice - 1) * -.018, Math.sin(a) * .024); m.rotation.set(rand(3), rand(3), rand(3)); m.renderOrder = 4; this.iceG.add(m); }
    this.refresh();
  }
  addAddin(kind) {
    this.addin = kind; const pearls = kind === 'pearls', round = kind !== 'jelly', n = pearls ? 34 : 22;
    const geo = kind === 'mochi' ? (Cup.mochiGeo ||= new THREE.SphereGeometry(.0082, 12, 9).scale(1, .82, 1)) : pearls ? (_pearlGeo ||= new THREE.SphereGeometry(.0068, 10, 8)) : (Cup.jellyGeo ||= new RoundedBoxGeometry(.013, .011, .013, 2, .003));
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: ADDINS[kind].color, roughness: .15, transparent: !round, opacity: round ? 1 : .9 }), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const y = .009 + Math.floor(i / 12) * .0105, a = i * 2.4, r = Math.sqrt((i % 12) / 12) * (this.d.r0 - .006) + .001; o.position.set(Math.cos(a) * (r + .002), y, Math.sin(a) * (r + .002)); o.rotation.set(rand(3), rand(3), rand(3)); o.scale.setScalar(rand(.9, 1.1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    this.bits.add(im); im.scale.set(1.075, 1, 1.075); this.refresh();
  }
  setCream(kind, amt) {
    if (!this.creamM) {
      const g = new THREE.BufferGeometry(); for (const k in swirlGeo.attributes) g.setAttribute(k, swirlGeo.attributes[k]); g.setIndex(swirlGeo.index);
      const m = new THREE.MeshStandardMaterial({ color: CREAMS[kind].color, roughness: .6, emissive: CREAMS[kind].color, emissiveIntensity: .05 });
      this.creamM = new THREE.Mesh(g, m); this.creamM.scale.setScalar(CREAM_R); this.creamM.castShadow = this.creamM.receiveShadow = true; this.group.add(this.creamM);
      this.tip = new THREE.Mesh(Cup.tipGeo ||= new THREE.SphereGeometry(1, 12, 8), m); this.creamM.add(this.tip); this.cream = kind; this.refresh();
    }
    this.creamAmt = amt; const { S, N, ends } = swirlGeo.userData, k = clamp(Math.floor(amt / 1.25 * S), 1, S); this.creamM.geometry.setDrawRange(0, k * N * 6);
    const e = ends[k]; this.tip.position.set(e[0], e[1] + (amt > .5 ? .05 : 0), e[2]); this.tip.scale.set(e[3] * .98, e[3] * (amt > .5 ? 1.5 : .95), e[3] * .98);
  }
  // local position (cup space, relative to topG) on the cream or liquid for polar (rho 0..1)
  topPos(x, z) { if (this.pipe) return Math.max(.05, this.pipe.pile.at(x / CREAM_R, z / CREAM_R) - .05) * CREAM_R; const rho = Math.hypot(x, z) / (CREAM_R * .98); return this.creamM ? creamHeight(rho, this.creamAmt) * CREAM_R : 0; }
  dropPecan(x, z, instant) {
    for (let k = 0; k < 10; k++) { const hit = this.topG.children.find(m => m.isMesh && !m.isInstancedMesh && Math.hypot(m.position.x - x, m.position.z - z) < .021); if (!hit) break; const a = Math.atan2(z - hit.position.z, x - hit.position.x) + (k ? .9 : .2); x = hit.position.x + Math.cos(a) * .0225; z = hit.position.z + Math.sin(a) * .0225; const l = Math.hypot(x, z); if (l > .041) { x *= .041 / l; z *= .041 / l; } } // nudge off a neighbour
    const m = new THREE.Mesh(pecanGeo, pecanMat); m.scale.setScalar(.0165); m.castShadow = true; const y = this.topPos(x, z) + .003;
    const a = Math.atan2(z, x), rho = Math.hypot(x, z) / CREAM_R; m.rotation.set(0, rand(TAU), 0); const tilt = new THREE.Quaternion().setFromAxisAngle(new V3(Math.sin(a), 0, -Math.cos(a)), -.62 * clamp(rho * 1.6)); m.quaternion.premultiply(tilt);
    m.position.set(x, instant ? y : y + .09, z); m.userData = { y, v: 0, falling: !instant }; this.topG.add(m); this.tl.push(['pecan', Math.round(x * 1e5), Math.round(z * 1e5)]); this.tops.pecan = (this.tops.pecan || 0) + 1; return m;
  }
  sprinkle(kind, x, z, instant) {
    let im = this['im_' + kind];
    if (!im) { im = this['im_' + kind] = new THREE.InstancedMesh(_tg[kind] ||= TOPGEO[kind](), new THREE.MeshStandardMaterial({ color: TOPS[kind].color, roughness: .7, side: THREE.DoubleSide }), 70); im.count = 0; im.frustumCulled = false; im.castShadow = false; this.topG.add(im); }
    if (im.count >= 70) return; const o = Cup._o ||= new THREE.Object3D(), s = TOPSIZE[kind]; o.position.set(x, this.topPos(x, z) + s * .4, z); o.rotation.set(rand(-.6, .6), rand(TAU), rand(-.6, .6)); o.scale.setScalar(s * rand(.75, 1.2)); o.updateMatrix(); im.setMatrixAt(im.count++, o.matrix); im.instanceMatrix.needsUpdate = true; this.tl.push([kind, Math.round(x * 1e5), Math.round(z * 1e5)]); this.tops[kind] = (this.tops[kind] || 0) + 1;
  }
  update(dt) { for (const m of this.topG.children) if (m.userData.falling) { m.userData.v -= 1.6 * dt; m.position.y += m.userData.v * dt; if (m.position.y <= m.userData.y) { m.position.y = m.userData.y; m.userData.falling = false; AU.tok(); } } if (this.dirty) { this.dirty = false; this.refresh(); } }
  makeLid() {
    const r = this.d.r1, dome = !!this.cream, g = this.lidM = new THREE.Group();
    const pts = dome ? [[r + .005, -.004], [r + .006, .004], [r + .001, .007], [r + .002, .03], [r * .93, .055], [r * .72, .074], [r * .4, .084], [.012, .086]] : [[r + .005, -.004], [r + .006, .005], [r - .002, .008], [r - .004, .003], [.008, .004]];
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 32), lidMat); m.renderOrder = 8; g.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r + .003, .0032, 8, 36), Cup.rimMat ||= new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3 })); rim.rotation.x = Math.PI / 2; g.add(rim);
    if (dome) { const t = new THREE.Mesh(Cup.ringGeo ||= new THREE.TorusGeometry(.012, .0022, 6, 20), Cup.rimMat); t.rotation.x = Math.PI / 2; t.position.y = .086; g.add(t); }
    const straw = new THREE.Mesh(Cup.strawGeo ||= new THREE.CylinderGeometry(.0055, .0055, .2, 12), Cup.strawMat ||= new THREE.MeshStandardMaterial({ color: (STRAWS[S.straw] || STRAWS.coral)[1], roughness: .4 })); this.strawM = straw; this.strawY = dome ? .072 : .02; straw.position.set(0, this.strawY, 0); straw.rotation.z = -.1; g.add(straw); g.userData.h = dome ? .086 : .008;
    this.group.add(g);
  }
  addLid() { this.lid = true; if (!this.lidM) this.makeLid(); this.lidM.position.y = this.d.h + .002; }
  dropLid() { if (this.lid || !this.lidM) return; this.group.remove(this.lidM); this.lidM = this.strawM = null; }
  sticker(num) {
    const t = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#fffdf6'; rr(g, 2, 2, w - 4, h - 4, 18); g.fill(); g.fillStyle = '#ff7f60'; g.fillRect(2, 24, w - 4, 10); g.fillStyle = '#1f3d35'; g.font = `400 92px ${FONT_D}`; g.textAlign = 'center'; g.fillText('#' + num, w / 2, 126); });
    if (this.st) { this.st.material.map.dispose(); this.st.material.map = t; return; }
    const { r0, r1, h } = this.d, m = this.st = new THREE.Mesh(new THREE.CylinderGeometry(lerp(r0, r1, .62) + .0012, lerp(r0, r1, .32) + .0012, h * .3, 12, 1, true, -.55, 1.1), new THREE.MeshStandardMaterial({ map: t, roughness: .7, alphaTest: .5 })); m.position.y = h * .47; m.renderOrder = 7; this.group.add(m);
  }
  dispose() { this.group.parent?.remove(this.group); this.liq.geometry.dispose(); this.liq.material.dispose(); if (this.st) { this.st.material.map.dispose(); this.st.material.dispose(); this.st.geometry.dispose(); } for (const o of [...this.bits.children, ...this.topG.children]) if (o.isInstancedMesh) { o.material.dispose(); o.dispose(); } this.creamM?.material.dispose(); if (this.pipe) this.creamM?.geometry.dispose(); }
  static finished(spec) { // instant perfect drink for thumbnails and props
    const r = RMAP[spec.r], c = new Cup(spec.size || 'M'); if (r.addin) c.addAddin(r.addin);
    c.addLiquid('tea', r.tea, r.teaAmt, TEAS[r.tea].color); if (r.milk) c.addLiquid('milk', r.milk, r.milkAmt, MILKS[r.milk].color); c.syrup = r.syrup; c.pumps = 2; if (spec.ice !== 0) c.addIce(); c.shaken = true; c.refresh();
    if (r.cream) c.setCream(r.cream, 1);
    if (r.top) { const n = topTarget({ r: r.id }); if (r.top === 'pecan') [[.022, .012], [-.02, .016], [.002, -.024]].forEach(p => c.dropPecan(p[0], p[1], true)); else for (let i = 0; i < n * 1.4; i++) { const a = rand(TAU), q = Math.sqrt(rand()) * .044; c.sprinkle(r.top, Math.cos(a) * q, Math.sin(a) * q, true); } }
    c.refresh(); return c;
  }
}

/* ---------- Judging ---------- */
function judge(cup, spec, wait) { // returns {q 0..1, stars, notes[]}
  const r = RMAP[spec.r], notes = [], tol = DIFF[S.opt.diff].tol; let q = 1;
  const hit = (loss, why) => { q -= loss; notes.push(why); };
  const amount = (v, t, w, less, more) => { const d = Math.abs(v - t) / tol; if (d > .045) hit(Math.min(w, (d - .045) * w * 4 + .03), v < t ? less : more); };
  if (cup.size !== spec.size) hit(.2, 'Wrong cup size');
  if (cup.tea !== r.tea) hit(.5, `That isn't ${TEAS[r.tea].name.toLowerCase()}`); else { amount(cup.teaAmt, r.teaAmt, .2, 'Needed more tea', 'Too much tea'); if (cup.teaQ < .93) hit((1 - cup.teaQ) * .35, cup.teaState || 'Tea was a bit off'); }
  if (r.milk) { if (cup.milk !== r.milk) hit(.25, cup.milk ? 'Wrong milk' : 'No milk in it'); else amount(cup.milkAmt, r.milkAmt, .18, 'Needed more milk', 'Too milky'); } else if (cup.milkAmt > .02) hit(.25, 'I asked for no milk');
  if (spec.sweet && cup.syrup && cup.syrup !== r.syrup) hit(.12, 'Wrong syrup');
  if (cup.pumps !== spec.sweet) hit(.08 * Math.abs(cup.pumps - spec.sweet), cup.pumps > spec.sweet ? 'Too sweet for me' : 'Not sweet enough');
  if (cup.ice !== spec.ice) hit(.07 * Math.abs(cup.ice - spec.ice), cup.ice > spec.ice ? 'Too much ice' : 'Needed more ice');
  if ((r.addin || null) !== cup.addin) hit(.16, r.addin ? `Missing the ${ADDINS[r.addin].name.toLowerCase()}` : 'Something chewy I did not order');
  if (!cup.shaken) hit(.12, 'It was not mixed'); else if (cup.shakeQ < .85) hit((1 - cup.shakeQ) * .12, 'Could be mixed better');
  if (r.cream) { if (!cup.cream) hit(.28, 'Where is my cream?'); else { if (cup.cream !== r.cream) hit(.18, 'Wrong cream'); const d = Math.abs(cup.creamAmt - 1) / tol; if (d > .13) hit(Math.min(.15, (d - .13) * .3 + .02), cup.creamAmt < 1 ? 'Short on cream' : 'A mountain of cream'); } } else if (cup.cream) hit(.15, 'I did not order cream');
  if (r.top) { const n = topTarget(spec), v = cup.tops[r.top] || 0; if (!v) hit(.16, `No ${TOPS[r.top].name.toLowerCase()}`); else if (TOPS[r.top].mode === 'place' ? v !== n : v < n * .8) hit(TOPS[r.top].mode === 'place' ? Math.min(.12, .045 * Math.abs(v - n)) : .06, v < n ? `Light on the ${TOPS[r.top].name.toLowerCase()}` : 'Extra toppings, lovely'); if (Object.keys(cup.tops).some(k => k !== r.top)) hit(.08, 'Toppings I did not ask for'); }
  if (cup.spill > .02) hit(Math.min(.08, cup.spill), 'Sticky cup');
  q = clamp(q); const speed = clamp(wait === undefined ? 1 : wait); // wait = share of patience left
  const stars = clamp(1 + 4 * (q * q * .35 + q * .65) - (speed < .35 ? (.35 - speed) * 2.2 : 0), 1, 5);
  return { q, stars: Math.round(stars * 2) / 2, notes };
}
