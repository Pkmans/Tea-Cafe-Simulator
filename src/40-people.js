/* ============================================================
   PEOPLE — stylised guests, faces drawn on canvas
   ============================================================ */
const FACE = {};
function faceMat(kind) {
  return FACE[kind] ||= new THREE.MeshStandardMaterial({ roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(256, 256, (g) => {
    g.lineCap = 'round'; const ink = '#33201a';
    g.fillStyle = 'rgba(240,110,95,.38)'; for (const x of [58, 198]) { g.beginPath(); g.ellipse(x, 158, 23, 14, 0, 0, TAU); g.fill(); }
    g.fillStyle = g.strokeStyle = ink; g.lineWidth = 8; const eyes = (dy = 0) => { for (const x of [82, 174]) { g.fillStyle = ink; g.beginPath(); g.ellipse(x, 122 + dy, 12, 17, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 115 + dy, 5, 0, TAU); g.fill(); } g.fillStyle = ink; };
    const arc = (x, y, r, a, b) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); }, brow = (a, b, c, d) => { g.lineWidth = 7; g.beginPath(); g.moveTo(66, a); g.lineTo(98, b); g.moveTo(158, c); g.lineTo(190, d); g.stroke(); g.lineWidth = 8; };
    if (kind === 'happy') { arc(82, 126, 14, Math.PI, 0); arc(174, 126, 14, Math.PI, 0); g.fillStyle = '#8e2f2c'; g.beginPath(); g.arc(128, 158, 22, 0, Math.PI); g.fill(); g.fillStyle = '#ff9b8f'; g.beginPath(); g.ellipse(128, 174, 12, 6, 0, 0, TAU); g.fill(); }
    else if (kind === 'blink') { g.beginPath(); g.moveTo(68, 126); g.lineTo(96, 126); g.moveTo(160, 126); g.lineTo(188, 126); g.stroke(); arc(128, 154, 14, .25, Math.PI - .25); }
    else if (kind === 'talk') { eyes(); g.fillStyle = '#8e2f2c'; g.beginPath(); g.ellipse(128, 168, 13, 15, 0, 0, TAU); g.fill(); }
    else if (kind === 'meh') { eyes(4); brow(96, 92, 92, 96); g.beginPath(); g.moveTo(112, 170); g.lineTo(146, 166); g.stroke(); }
    else if (kind === 'angry') { eyes(5); brow(86, 102, 102, 86); arc(128, 184, 16, Math.PI + .3, -.3); }
    else { eyes(); arc(128, 154, 16, .25, Math.PI - .25); }
  }) });
}
const faceGeo = new THREE.SphereGeometry(.2425, 20, 16, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .78, 1.5); // front patch of the head
const SKINS = ['#f6d3b3', '#f1c9a5', '#e8b48c', '#d79a6b', '#c98e62', '#a8693f', '#7a4a2c', '#5c3722'];
const HAIRS = ['#1d1412', '#2c1c16', '#4b2e1f', '#7a4a2a', '#b06a34', '#d9a85c', '#b9b4ae', '#7c3f8c', '#d86b5c'];
const TOPS_C = ['#ff8a6b', '#4f9c86', '#ffd15c', '#f7b6c2', '#3d6fa5', '#fff1e0', '#8f6bb0', '#c24b3a', '#7fb2c9', '#a7c46a', '#e9e4da', '#d98b4a'];
const BOTS = ['#39404f', '#5b4636', '#2f4a45', '#7a6a58', '#4a3b46', '#8a97a8', '#e8dcc6'];
const lum = h => { const c = new THREE.Color(h); return c.r * .3 + c.g * .6 + c.b * .1; };
function randLook() { const l = rawLook(); for (let i = 0; i < 20 && Math.abs(lum(l.skin) - lum(l.hairC)) < .09; i++) l.hairC = pick(HAIRS); if (l.bottom === l.top) l.bottom = BOTS[0]; return l; }
const rawLook = () => ({ skin: pick(SKINS), hair: pick(['bun', 'messy', 'short', 'bob', 'long', 'pony', 'cap', 'beanie', 'curly', 'twin']), hairC: pick(HAIRS), capC: pick(TOPS_C), top: pick(TOPS_C), bottom: pick(BOTS), skirt: Math.random() < .28, glasses: Math.random() < .2, phones: Math.random() < .1, bag: Math.random() < .4, bagC: pick(TOPS_C), stripe: Math.random() < .3, scarf: Math.random() < .15, h: rand(.94, 1.05) });

class Person {
  constructor(look) {
    this.look = look; const g = this.group = new THREE.Group(), L = look, k = new Kit(); this.t = rand(10); this.speed = 0; this.mood = 'neutral'; this.blink = rand(3); this.hop = 0; this.talkT = 0; this.carry = null;
    this.rig = new THREE.Group(); g.add(this.rig); g.scale.setScalar(L.h || 1);
    // torso
    const T = L.top, sk = L.skirt;
    k.lat('matte', T, [[0, .52], [.17, .52], [.205, .56], [.2, .7], [.175, .9], [.14, 1.04], [.07, 1.1], [0, 1.11]], 0, 0, 0, 22);
    if (L.stripe) for (const [y, r] of [[.66, .206], [.78, .196], [.9, .18]]) k.tor('matte', '#fff6e8', r, .011, 0, y, 0, Math.PI / 2);
    if (sk) k.lat('matte', L.bottom, [[.17, .66], [.21, .6], [.29, .36], [.285, .345], [.0, .5]], 0, 0, 0, 22); else k.lat('matte', L.bottom, [[0, .47], [.15, .48], [.197, .53], [.19, .58], [0, .6]], 0, 0, 0, 22);
    k.cyl('matte', L.skin, .06, .065, .1, 0, 1.12, 0, 12);
    if (L.tie) { k.box('matte', L.tie, .045, .2, .02, 0, .96, .165, .008, -.22); }
    if (L.scarf) k.tor('matte', L.capC, .095, .045, 0, 1.1, 0, Math.PI / 2 - .1);
    if (L.bag) { k.tor('matte', '#5b4636', .235, .012, 0, .86, 0, 0, .1, .5, 30); k.box('satin', L.bagC, .09, .16, .18, .25, .62, 0, .03); }
    if (L.apron) k.box('matte', L.apron, .3, .42, .04, 0, .74, .175, .02, -.06);
    this.torso = k.build(); this.rig.add(this.torso);
    // head
    this.head = new THREE.Group(); this.head.position.y = 1.36; this.rig.add(this.head); const H = L.hairC;
    k.sph('matte', L.skin, .24, 0, 0, 0, 1, .96, .97, 26); k.sph('matte', L.skin, .045, -.236, -.03, 0, .6, 1, .9); k.sph('matte', L.skin, .045, .236, -.03, 0, .6, 1, .9); k.sph('matte', L.skin, .022, 0, -.035, .236, 1, .8, .8, 8);
    const shell = (tilt = -.42, cut = .56, r = .262) => k.add(new THREE.SphereGeometry(r, 26, 16, 0, TAU, 0, Math.PI * cut), 'matte', H, 0, .012, -.012, tilt);
    const bangs = (n = 5, w = .06) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.7; k.sph('matte', H, w, Math.sin(a) * .215, .135 - Math.abs(a) * .035, Math.cos(a) * .205, 1.1, .85, .6, 10); } };
    switch (L.hair) {
      case 'bun': shell(); bangs(4); k.sph('matte', H, .105, 0, .27, -.06); break;
      case 'messy': shell(-.35); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .1 + (i % 3) * .05; k.add(new THREE.ConeGeometry(.06, .13, 8), 'matte', H, Math.cos(a) * r, .235 - r * .25, Math.sin(a) * r, Math.sin(a) * .9, 0, -Math.cos(a) * .9); } bangs(5, .055); break;
      case 'short': shell(-.5, .5, .256); break;
      case 'bob': shell(-.5, .57, .268); bangs(6); k.lat('matte', H, [[.262, .06], [.275, -.08], [.262, -.17], [.2, -.17], [.22, .06]], 0, 0, -.02, 24, .92, TAU - 1.84); break;
      case 'long': shell(-.5, .57, .266); bangs(4, .065); k.box('matte', H, .4, .5, .13, 0, -.14, -.17, .06); for (const s of [-1, 1]) k.cap('matte', H, .055, .24, s * .22, -.14, -.01); break;
      case 'pony': shell(); bangs(4); k.sph('matte', L.capC || '#ff8a6b', .04, 0, .15, -.26); k.cap('matte', H, .065, .22, 0, -.02, -.31, .25); break;
      case 'twin': shell(); bangs(5); for (const s of [-1, 1]) { k.sph('matte', H, .09, s * .19, .2, -.08); k.sph('matte', L.capC || '#ff8a6b', .035, s * .14, .16, -.05); } break;
      case 'curly': for (let i = 0; i < 26; i++) { const y = 1 - i / 25 * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, z = Math.sin(a) * r; if (z > .45 && y < .45) continue; k.sph('matte', H, .085, Math.cos(a) * r * .235, y * .23 + .02, z * .225 - .02, 1, 1, 1, 8); } break;
      case 'cap': shell(-.5, .5, .255); k.add(new THREE.SphereGeometry(.268, 24, 12, 0, TAU, 0, Math.PI * .42), 'matte', L.capC, 0, .025, 0, -.12); k.cyl('matte', L.capC, .14, .14, .018, 0, .105, .235, 20, .12); break;
      case 'beanie': shell(-.5, .55, .255); k.add(new THREE.SphereGeometry(.272, 24, 12, 0, TAU, 0, Math.PI * .43), 'matte', L.capC, 0, .02, 0, -.1); k.tor('matte', '#fff3df', .258, .028, 0, .075, -.005, Math.PI / 2 - .1); k.sph('matte', '#fff3df', .05, 0, .3, -.03); break;
      case 'helmet': k.add(new THREE.SphereGeometry(.285, 26, 14, 0, TAU, 0, Math.PI * .56), 'gloss', L.capC, 0, .02, -.01, -.3); k.tor('matte', '#2b2b30', .28, .014, 0, .06, 0, Math.PI / 2 - .3); break;
      case 'fedora': shell(-.5, .5, .255); k.cyl('matte', '#2b2630', .36, .36, .018, 0, .12, 0, 28, -.08); k.cyl('matte', '#2b2630', .19, .235, .17, 0, .21, -.01, 24, -.08); k.cyl('matte', '#c24b3a', .238, .242, .04, 0, .145, 0, 24, -.08); break;
    }
    if (L.glasses) { for (const s of [-1, 1]) k.tor('satin', '#3b2b26', .058, .008, s * .088, .005, .232, 0, s * .22); k.box('satin', '#3b2b26', .05, .01, .01, 0, .01, .243, .004); }
    if (L.phones) { k.tor('satin', '#ff8a6b', .275, .018, 0, .0, 0, 0, 0, 0, 24, Math.PI); for (const s of [-1, 1]) k.sph('satin', '#ff8a6b', .07, s * .262, -.03, 0, .5, 1, 1); }
    this.head.add(k.build()); this.face = new THREE.Mesh(faceGeo, faceMat('neutral')); this.face.scale.set(1.004, .97, .985); this.face.userData.noOutline = true; this.head.add(this.face);
    // limbs
    const limb = (x, y, fn) => { fn(k); const o = k.build(); o.position.set(x, y, 0); this.rig.add(o); return o; };
    const arm = () => { k.cap('matte', T, .052, .2, 0, -.13, 0); k.cap('matte', L.skin, .038, .1, 0, -.3, 0); k.sph('matte', L.skin, .052, 0, -.39, 0); };
    this.armL = limb(-.185, 1.0, arm); this.armR = limb(.185, 1.0, arm); this.armL.rotation.z = -.16; this.armR.rotation.z = .16;
    const leg = () => { k.cap('matte', sk ? L.skin : L.bottom, .062, .3, 0, -.24, 0); k.sph('satin', L.shoe || '#fff3e2', .08, 0, -.465, .025, .85, .6, 1.3, 12); k.box('matte', '#3b2b26', .12, .025, .2, 0, -.5, .025, .01); };
    this.legL = limb(-.085, .513, leg); this.legR = limb(.085, .513, leg);
    this.sh = blob(.62, .62, .34); this.sh.position.y = .006; g.add(this.sh);
  }
  setFace(k) { if (this.curFace !== k) { this.curFace = k; this.face.material = faceMat(k); } }
  update(dt) {
    this.t += dt; const w = clamp(this.speed / 1.2), ph = this.t * 8.5, s = Math.sin(ph) * w; this.wk = damp(this.wk || 0, w, 10, dt);
    if (!this.sit) { this.legL.rotation.x = s * .75; this.legR.rotation.x = -s * .75; this.legL.position.y = .513; this.legR.position.y = .513; }
    else { this.legL.rotation.x = this.legR.rotation.x = -1.45; this.legL.position.y = this.legR.position.y = .5; }
    const idle = Math.sin(this.t * 1.7) * .02, tap = this.mood === 'angry' || this.mood === 'meh' ? Math.max(0, Math.sin(this.t * 9)) * .12 * (1 - w) : 0;
    this.hop = Math.max(0, this.hop - dt); const hop = this.hop > 0 ? Math.abs(Math.sin(this.hop * 9)) * .13 : 0;
    this.rig.position.y = Math.abs(Math.cos(ph)) * .035 * w + hop + (this.sit ? -.03 : 0); this.rig.rotation.z = s * .035; this.torso.scale.y = 1 + idle * .4;
    if (tap && !this.sit) this.legR.rotation.x = -tap * 2;
    const hold = this.carry ? 1 : 0; let aL = -s * .7, aR = s * .7, zL = -.16, zR = .16;
    if (hold) { aR = -1.25 + idle; zR = -.18; } if (this.carry2) { aL = -1.25 + idle; zL = .18; } if (hop > 0) { aL = aR = -2.7; zL = -.4; zR = .4; } if (this.tapT > 0) { this.tapT -= dt; aR = -1.35 + Math.sin(this.t * 12) * .12; }
    if (this.sipping) { aR = -1.7; zR = -.35; }
    this.armL.rotation.x = damp(this.armL.rotation.x, aL, 14, dt); this.armR.rotation.x = damp(this.armR.rotation.x, aR, 14, dt); this.armL.rotation.z = damp(this.armL.rotation.z, zL, 12, dt); this.armR.rotation.z = damp(this.armR.rotation.z, zR, 12, dt);
    this.head.rotation.z = Math.sin(this.t * .9) * .035 * (1 - w); this.head.rotation.x = this.lookDown ? .28 : idle; this.head.rotation.y = damp(this.head.rotation.y, this.headYaw || 0, 6, dt); this.head.position.y = 1.36 + idle * .5;
    this.blink -= dt; if (this.blink < -.12) this.blink = rand(2, 5); this.talkT = Math.max(0, this.talkT - dt);
    this.setFace(this.talkT > 0 && Math.sin(this.t * 22) > 0 ? 'talk' : this.mood === 'neutral' && this.blink < 0 ? 'blink' : this.mood);
    if (this.carry) { this.armR.updateWorldMatrix(true, false); const p = _p.set(0, -.41, .02); this.armR.localToWorld(p); this.carry.group.position.copy(p); this.carry.group.position.y -= .05; this.carry.group.rotation.y = this.group.rotation.y; }
    if (this.carry2) { this.armL.updateWorldMatrix(true, false); const p = _p.set(0, -.41, .02); this.armL.localToWorld(p); this.carry2.group.position.copy(p); this.carry2.group.position.y -= .05; this.carry2.group.rotation.y = this.group.rotation.y; }
  }
  dispose() { this.group.parent?.remove(this.group); this.group.traverse(o => { if (o.isMesh && o.geometry !== faceGeo) o.geometry.dispose(); }); }
}
