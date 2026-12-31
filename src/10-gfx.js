/* ============================================================
   GFX — shared materials, mesh kit, textures, particles
   ============================================================ */
const V3 = THREE.Vector3, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
// timers that follow game time, so they pause with the game
const TM = []; const after = (s, f) => TM.push({ s, f, sc: NET.scope, fr: NET.from });
function runTimers(dt) { for (const t of [...TM]) if ((t.s -= dt) <= 0) { TM.splice(TM.indexOf(t), 1); const sc = NET.scope, fr = NET.from; NET.scope = t.sc; NET.from = t.fr; try { t.f(); } finally { NET.scope = sc; NET.from = fr; } } }
const smooth = t => t * t * (3 - 2 * t);
const FONT = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Nunito", sans-serif';
const FONT_D = '"Cherry Bomb One", "Zen Maru Gothic", cursive';

const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
const MAT = {
  matte: std({ roughness: .88 }),
  satin: std({ roughness: .5 }),
  gloss: std({ roughness: .16 }),
  metal: std({ roughness: .26, metalness: .92 }),
  leaf:  std({ roughness: .8, side: THREE.DoubleSide }),
  glow:  new THREE.MeshBasicMaterial({ vertexColors: true }),
  glass: std({ roughness: .06, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }),
  // theme materials are recoloured by paint upgrades
  wall:  std({ roughness: .92 }), tile: std({ roughness: .32 }), front: std({ roughness: .5 }), trim: std({ roughness: .5 }),
};
// wood and stone get world-scale texture coordinates, with grain along the longest side
function grainTex() { return canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f3efe9'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const y = Math.random() * h, a = rand(2, 9), f = rand(1, 2.2), ph = rand(6); g.strokeStyle = `rgba(${pick(['96,52,20', '130,78,36', '255,250,240'])},${rand(.05, .17)})`; g.lineWidth = rand(1, 5); for (const o of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + o + Math.sin(x / w * TAU * Math.round(f) + ph) * a); g.stroke(); } }
  for (let i = 0; i < 3; i++) { const x = rand(60, 450), y = rand(60, 450); for (let r = 4; r < 26; r += 5) { g.strokeStyle = 'rgba(90,48,18,.13)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 2.1, r * .7, 0, 0, TAU); g.stroke(); } }
}, [1, 1]); }
function stoneTex() { return canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const cs = ['#d9b48c', '#b9d6c8', '#e9a58c', '#c9b79c', '#ffffff', '#efe0c8', '#8fb8a6'];
  for (let i = 0; i < 1500; i++) { g.fillStyle = cs[i % 7]; g.globalAlpha = rand(.25, .6); const x = rand(8, w - 8), y = rand(8, h - 8), s = rand(1.5, 7); g.beginPath(); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + rand(.6); g.lineTo(x + Math.cos(a) * s * rand(.6, 1), y + Math.sin(a) * s * rand(.5, 1)); } g.fill(); } g.globalAlpha = 1;
}, [1, 1]); }
MAT.wood = std({ roughness: .55 }); MAT.wood.userData.planar = 1.15; MAT.stone = std({ roughness: .24 }); MAT.stone.userData.planar = .95;
MAT.wood.map = grainTex(); MAT.stone.map = stoneTex();
function planarUV(g, scale) {
  g.computeBoundingBox(); const b = g.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], L = d.indexOf(Math.max(...d)), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), off = rand(1), v = [0, 0, 0];
  for (let t = 0; t < p.count; t += 3) { const q = [0, 1, 2].map(a => { let s = 0; for (let j = 0; j < 3; j++) s += [n.getX(t + j), n.getY(t + j), n.getZ(t + j)][a]; return Math.abs(s); }), A = q.indexOf(Math.max(...q)); let U = [0, 1, 2].filter(a => a !== A); if (U[1] === L) U.reverse(); for (let j = 0; j < 3; j++) { v[0] = p.getX(t + j); v[1] = p.getY(t + j); v[2] = p.getZ(t + j); uv[(t + j) * 2] = v[U[0]] * scale + off; uv[(t + j) * 2 + 1] = v[U[1]] * scale * (A === L ? 1 : 2.2) + off * 3; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
function setTheme(id) {
  const t = THEMES[id] || THEMES.jade;
  for (const k of ['wall', 'tile', 'front', 'trim']) MAT[k].color.set(t[k]); for (const k of ['wall', 'tile']) { MAT[k].emissive.set(t[k]); MAT[k].emissiveIntensity = t.glow || 0; }
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();
/* Kit gathers primitives, then merges them into one mesh per material. */
// a gently folded leaf or petal: length, width, bend
function leafGeo(L, W, bend = .3, pts = 5) {
  const pos = [], idx = []; for (let i = 0; i <= pts; i++) { const t = i / pts, w = Math.sin(Math.pow(t, .8) * Math.PI) * W, z = -L / 2 + L * t, y = -bend * L * Math.pow(t - .35, 2) * 1.6; pos.push(-w, y + w * .35, z, 0, y, z, w, y + w * .35, z); if (i < pts) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
class Kit {
  constructor() { this.parts = new Map(); }
  add(geo, mat, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const vc = geo.userData.vc ? g.attributes.color : null; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups();
    g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
    const n = g.attributes.position.count, col = new Float32Array(n * 3); _c.set(color);
    for (let i = 0; i < n; i++) { col[i * 3] = _c.r * (vc ? vc.getX(i) : 1); col[i * 3 + 1] = _c.g * (vc ? vc.getY(i) : 1); col[i * 3 + 2] = _c.b * (vc ? vc.getZ(i) : 1); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = typeof mat === 'string' ? MAT[mat] : mat; if (m.userData.planar) planarUV(g, m.userData.planar);
    if (!this.parts.has(m)) this.parts.set(m, []);
    this.parts.get(m).push(g); return this;
  }
  box(mat, c, w, h, d, x, y, z, r = .015, rx = 0, ry = 0, rz = 0) {
    const rr = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    return this.add(rr > .002 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d), mat, c, x, y, z, rx, ry, rz);
  }
  cyl(mat, c, r1, r2, h, x, y, z, seg = 20, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), mat, c, x, y, z, rx, ry, rz); }
  sph(mat, c, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 16) { return this.add(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), mat, c, x, y, z, 0, 0, 0, sx, sy, sz); }
  tor(mat, c, r, t, x, y, z, rx = 0, ry = 0, rz = 0, seg = 32, arc = TAU) { return this.add(new THREE.TorusGeometry(r, t, 10, seg, arc), mat, c, x, y, z, rx, ry, rz); }
  cap(mat, c, r, len, x, y, z, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CapsuleGeometry(r, len, 5, 12), mat, c, x, y, z, rx, ry, rz); }
  lat(mat, c, pts, x, y, z, seg = 24, from = 0, arc = TAU) { // profile is auto-ordered so faces always point outward
    let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); if (a < 0) pts = [...pts].reverse();
    return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg, from, arc), mat, c, x, y, z); }
  build(cast = true, receive = true) {
    const g = new THREE.Group();
    for (const [m, list] of this.parts) {
      const mesh = new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], m);
      const see = m === MAT.glass || m === MAT.glow || m.transparent;
      mesh.castShadow = cast && !see; mesh.receiveShadow = receive && m !== MAT.glow;
      if (m === MAT.glass) mesh.renderOrder = 5;
      g.add(mesh);
    }
    this.parts.clear(); return g;
  }
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.redraw = fn => { (fn || draw)(g, w, h); t.needsUpdate = true; };
  return t;
}
const texMat = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: .7, ...o });
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

/* Small printed name plate used on stations */
function plate(text, w = .2, h = .06, bg = '#fff8ea', fg = '#1f5a4c') {
  const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = H * .62; g.font = `900 ${s}px ${FONT}`; const m = g.measureText(text).width; if (m > W * .9) { s *= W * .9 / m; g.font = `900 ${s}px ${FONT}`; }
    g.fillText(text, W / 2, H * .53);
  });
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, .008, 2, .003), [0, 1, 2, 3, 4, 5].map(() => 0));
  mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(w, h); mesh.material = texMat(t, { roughness: .6 });
  return mesh;
}

/* Soft dark blob that grounds props on counters and floors */
let _blobTex;
function blob(w, d, a = .4) {
  _blobTex ||= canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(30,16,8,1)'); r.addColorStop(.55, 'rgba(30,16,8,.55)'); r.addColorStop(1, 'rgba(30,16,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
}

/* Hover outline: inflated back faces in constant screen width */
const outlineMat = new THREE.ShaderMaterial({
  uniforms: { w: { value: .006 }, c: { value: new THREE.Color('#fff3c4') } }, side: THREE.BackSide,
  vertexShader: `uniform float w; void main(){ vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); p.xy+=normalize(n.xy+1e-5)*w*p.w*length(n.xy); gl_Position=p; }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }`,
});
function addOutline(root) {
  const out = [];
  root.traverse(o => { if (o.isMesh && !o.userData.noOutline && o.material !== MAT.glass && !o.material.transparent && !Array.isArray(o.material)) out.push(o); });
  return out.map(o => { const m = new THREE.Mesh(o.geometry, outlineMat); m.visible = false; m.userData.noOutline = true; m.castShadow = false; o.add(m); return m; });
}

/* ---------- Sprite particles ---------- */
const FX = {
  pool: [], tex: {},
  init(scene) {
    const mk = (draw) => canvasTex(64, 64, draw);
    this.tex.puff = mk(g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    this.tex.star = mk(g => { g.fillStyle = '#fff'; g.translate(32, 32); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 7 : 29; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
    this.tex.heart = mk(g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 28, 12, 2, 32, 20); g.bezierCurveTo(52, 2, 72, 28, 32, 56); g.fill(); });
    this.tex.petal = mk(g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(58, 18, 52, 50, 32, 58); g.bezierCurveTo(12, 50, 6, 18, 32, 6); g.fill(); });
    this.tex.dot = mk(g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fill(); });
    for (let i = 0; i < 150; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
      s.visible = false; s.renderOrder = 9; scene.add(s); this.pool.push({ s, life: 0 });
    }
  },
  emit(kind, pos, o = {}) {
    const p = this.pool.find(p => p.life <= 0); if (!p) return;
    p.s.material.map = this.tex[kind]; p.s.material.color.set(o.color || '#fff'); p.s.material.needsUpdate = p.k !== kind; p.k = kind;
    p.s.position.copy(pos); p.life = p.max = o.life || 1; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.g = o.g || 0;
    p.size = o.size || .05; p.grow = o.grow || 0; p.a = o.a ?? 1; p.spin = o.spin || 0; p.s.material.rotation = rand(TAU); p.s.visible = true; p.s.scale.setScalar(p.size); p.s.material.opacity = 0;
  },
  burst(kind, pos, n, o = {}) { for (let i = 0; i < n; i++) { const a = rand(TAU), v = rand(.4, 1) * (o.speed || .6); this.emit(kind, pos, { ...o, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: (o.up ?? 1) * rand(.5, 1.2), life: (o.life || .9) * rand(.7, 1.2), color: Array.isArray(o.color) ? pick(o.color) : o.color, spin: rand(-4, 4) }); } },
  update(dt) {
    for (const p of this.pool) if (p.life > 0) {
      p.life -= dt; if (p.life <= 0) { p.s.visible = false; continue; }
      p.vy -= p.g * dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
      p.size += p.grow * dt; p.s.scale.setScalar(p.size); p.s.material.rotation += p.spin * dt;
      const k = p.life / p.max; p.s.material.opacity = p.a * Math.min(1, k * 2.5, (1 - k) * 8 + .1);
    }
  },
};
