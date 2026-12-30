/* ============================================================
   SHOP — the room, the street outside, light and weather
   Bar runs along x. Guests are on the -z side, you are at z 0.6..2.0
   ============================================================ */
const ROOM = { x0: -6, x1: 6, z0: -8, z1: 3.05, h: 3.5 };
const SHOP = { decor: {}, thumbs: {} };

function buildShop(scene) {
  const root = SHOP.root = new THREE.Group(); scene.add(root);
  const k = new Kit(), oak = '#c98f58', oakD = '#9c6438', cream = '#fff3df', brass = '#e3b053';
  /* ----- floors ----- */
  const terr = texMat(canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f0e2cb'; g.fillRect(0, 0, w, h);
    const cs = ['#4f9c86', '#c98f58', '#8a5333', '#ffffff', '#e6b79a', '#2c6f5e', '#d9c7a8'];
    for (let i = 0; i < 1500; i++) { g.fillStyle = cs[i % 7]; g.globalAlpha = .55; const x = Math.random() * w, y = Math.random() * h, s = rand(3, 12); g.beginPath(); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + rand(.6); g.lineTo(x + Math.cos(a) * s * rand(.6, 1), y + Math.sin(a) * s * rand(.4, 1)); } g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = '#d3a566'; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  }, [6, 4.25]), { roughness: .34 });
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(12, 8.5), terr); f1.rotation.x = -Math.PI / 2; f1.position.set(0, 0, -3.75); f1.receiveShadow = true; root.add(f1);
  const mos = texMat(canvasTex(512, 512, (g, w) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e9dcc2' : ['#3f7f6e', '#478a78', '#3a7566'][(x * 3 + y) % 3]; rr(g, x * 64 + 2, y * 64 + 2, 60, 60, 8); g.fill(); } g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#b9a887'; g.fillRect(0, 0, w, w); }, [10, 2.2]), { roughness: .4 });
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.6), mos); f2.rotation.x = -Math.PI / 2; f2.position.set(0, 0, 1.8); f2.receiveShadow = true; root.add(f2);

  /* ----- walls ----- */
  const scal = canvasTex(512, 512, (g, w) => { // fish-scale tile
    g.fillStyle = '#dfe9e4'; g.fillRect(0, 0, w, w); const r = 64;
    for (let y = -1; y < 10; y++) for (let x = -1; x < 5; x++) { const cx = x * 128 + (y % 2 ? 64 : 0) + 64, cy = y * 56; const v = 205 + ((x * 37 + y * 53) & 31); const gr = g.createRadialGradient(cx, cy - 10, 8, cx, cy, r); gr.addColorStop(0, `rgb(${v + 20},${v + 20},${v + 20})`); gr.addColorStop(1, `rgb(${v - 28},${v - 28},${v - 28})`); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r - 2, 0, Math.PI); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke(); }
  }, [1, 1]);
  scal.repeat.set(1.6, 1.6); MAT.tile.map = scal; MAT.tile.needsUpdate = true;
  const wallQ = (mat, w, h, x, y, z, ry, rep = 1) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * rep, uv.getY(i) * h * rep); k.add(g, mat, '#ffffff', x, y, z, 0, ry, 0); };
  wallQ('wall', 12, 3.5, 0, 1.75, 3.05, Math.PI); wallQ('tile', 12, 1.45, 0, 1.72, 3.04, Math.PI, 1);
  wallQ('wall', 11.05, 3.5, -6, 1.75, -2.475, Math.PI / 2); wallQ('wall', 11.05, 3.5, 6, 1.75, -2.475, -Math.PI / 2);
  for (const s of [-1, 1]) { wallQ('tile', 11.05, 1.0, s * 5.985, .5, -2.475, -s * Math.PI / 2, 1); k.box('wood', oak, .05, .06, 11.05, s * 5.97, 1.02, -2.475, .01); }
  k.box('wood', oak, 12, .05, .06, 0, 2.46, 3.01, .01); k.box('wood', oakD, 12, .1, .03, 0, .05, 3.03, .005);
  // ceiling + beams
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 11.05), new THREE.MeshStandardMaterial({ color: '#fff4e2', roughness: 1, emissive: '#ffe9cc', emissiveIntensity: .16 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.5, -2.475); root.add(ceil);
  for (let i = 0; i < 9; i++) k.box('wood', oak, 12, .12, .1, 0, 3.44, -7.4 + i * 1.12, .015);
  // roof casts the sun shadow only, never the indoor key light
  const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, .1, 11.7), new THREE.MeshStandardMaterial({ color: '#2c6f5e' })); roof.position.set(0, 3.75, -2.6); roof.castShadow = true; root.add(roof);
  roof.onBeforeShadow = (r, o, c, sc) => { if (sc !== SHOP.sun?.shadow.camera) roof.geometry.setDrawRange(0, 0); }; roof.onAfterShadow = () => roof.geometry.setDrawRange(0, Infinity);

  /* ----- storefront ----- */
  const fz = -8, glassPane = (x, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.25), new THREE.MeshStandardMaterial({ color: '#dff3ee', transparent: true, opacity: .1, roughness: .03, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, 1.66, fz); m.renderOrder = 2; root.add(m); };
  const DX = .5; // door centre
  k.box('front', '#ffffff', 5.7, .52, .16, -3.15, .26, fz, .02); k.box('front', '#ffffff', 4.7, .52, .16, 3.65, .26, fz, .02);
  for (const [a, b] of [[-6, -.3], [1.3, 6]]) k.box('wood', oak, b - a, .06, .3, (a + b) / 2, .55, fz + .03, .015);
  k.box('front', '#ffffff', 12, .72, .18, 0, 3.15, fz, .02);
  for (const x of [-5.95, -4.1, -2.2, -.3, 1.3, 2.9, 4.45, 5.95]) k.box('wood', oak, .1, 2.8, .14, x, 1.4, fz, .015);
  k.box('wood', oak, 12, .08, .14, 0, 2.8, fz, .015); k.box('wood', oak, 12, .045, .08, 0, 2.3, fz, .01);
  [[-5.02, 1.75], [-3.15, 1.8], [-1.25, 1.8], [2.1, 1.5], [3.67, 1.45], [5.2, 1.4]].forEach(a => glassPane(...a));
  // round window transoms
  for (const x of [-5.02, -3.15, -1.25, 2.1, 3.67, 5.2]) k.tor('wood', oak, .17, .016, x, 2.55, fz, 0, 0, 0, 28);
  // door swings on a pivot
  const door = SHOP.door = new THREE.Group(); { const d = new Kit(); d.box('wood', oakD, .1, 2.3, .06, .05, 1.15, 0); d.box('wood', oakD, .1, 2.3, .06, 1.43, 1.15, 0); d.box('wood', oakD, 1.4, .12, .06, .74, 2.24, 0); d.box('wood', oakD, 1.4, .4, .06, .74, .2, 0); d.cap('metal', brass, .018, .5, 1.32, 1.15, .07); d.cap('metal', brass, .018, .5, 1.32, 1.15, -.07); d.add(new THREE.PlaneGeometry(1.28, 1.8), 'glass', '#dff3ee', .74, 1.3, 0); door.add(d.build()); }
  door.position.set(DX - .74, 0, fz); root.add(door);
  const decal = SHOP.decalTex = canvasTex(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff8ea'; g.textAlign = 'center'; fitText(g, shopName(), 960, 130, FONT_D); g.fillText(shopName(), w / 2, 250); g.font = `900 76px ${FONT}`; g.fillText('花 雲 茶', w / 2, 360); });
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .85), new THREE.MeshBasicMaterial({ map: decal, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide })); dm.position.set(-3.15, 1.55, fz - .02); dm.rotation.y = Math.PI; dm.renderOrder = 3; root.add(dm);
  // open sign on the door
  SHOP.signTex = canvasTex(256, 128, () => {}); const sg = new THREE.Mesh(new THREE.BoxGeometry(.42, .21, .015), new THREE.MeshStandardMaterial({ map: SHOP.signTex })); sg.position.set(.74, 1.5, .05); door.add(sg);

  /* ----- bar counters ----- */
  const top = '#fff6e6';
  k.box('front', '#ffffff', 8.8, .94, .62, .2, .47, -.02, .02); k.box('stone', '#fff6e8', 8.96, .055, .82, .2, .975, -.03, .02);
  for (let i = 0; i < 58; i++) k.cyl('front', i % 2 ? '#ffffff' : '#e8f1ec', .062, .062, .8, -4.13 + i * .152, .5, -.335, 10); // fluted front
  k.box('wood', oak, 8.9, .1, .05, .2, .06, -.37, .01); k.box('metal', brass, 8.9, .02, .03, .2, .92, -.39, .006);
  k.box('front', '#ffffff', 8.8, .94, .66, .2, .47, 2.69, .02); k.box('stone', '#fff6e8', 8.9, .055, .76, .2, .975, 2.66, .02);
  for (let i = 0; i < 10; i++) { k.box('satin', cream, .8, .66, .025, -3.75 + i * .88, .5, 2.355, .012); k.sph('metal', brass, .016, -3.45 + i * .88, .74, 2.33); }
  for (let i = 0; i < 10; i++) { k.box('satin', cream, .8, .66, .025, -3.75 + i * .88, .5, .3, .012); k.sph('metal', brass, .016, -3.45 + i * .88, .74, .32); }
  k.box('front', '#ffffff', 1.35, .94, .5, 5.32, .47, .0, .02); k.box('stone', '#fff6e8', 1.4, .055, .56, 5.32, .975, 0, .02);
  // low gate at the left end
  k.box('wood', oak, .07, 1.0, .07, -4.32, .5, 0, .01); k.box('wood', oak, .07, 1.0, .07, -5.9, .5, 0, .01);

  /* ----- back wall shelf, tins and props ----- */
  k.box('wood', oak, 8.6, .045, .26, .2, 1.87, 2.9, .012); for (let i = 0; i < 8; i++) k.box('metal', brass, .02, .16, .2, -3.9 + i * 1.17, 1.78, 2.93, .004);
  { let x = -3.95; const cs = ['#ff8a6b', '#fff3df', '#4f9c86', '#ffd15c', '#e6b79a', '#2c6f5e']; let i = 0; while (x < 4.4) { if (x > -.15 && x < 2.15) { x = 2.2; continue; } const t = i % 7; if (t < 3) { k.cyl('satin', cs[i % 6], .062, .062, .17, x, 1.98, 2.92, 18); k.cyl('metal', brass, .064, .064, .025, x, 2.075, 2.92, 18); x += .15; } else if (t === 3) { k.lat('satin', cs[(i + 2) % 6], [[0, 0], [.06, 0], [.085, .06], [.05, .14], [.055, .17]], x + .03, 1.893, 2.92); for (let j = 0; j < 7; j++) k.sph('leaf', '#5f9e5c', .035, x + .03 + rand(-.07, .07), 2.1 + rand(.12), 2.92 + rand(-.05, .05), 1, .5, 1.2, 8); x += .24; } else if (t < 6) { for (let j = 0; j < 3; j++) k.lat('gloss', '#fffaf0', [[0, 0], [.03, 0], [.05, .045], [.047, .045], [.028, .008]], x, 1.893 + j * .022, 2.92, 16); x += .15; } else { k.box('satin', cs[i % 6], .05, .2, .15, x, 1.995, 2.92, .006); k.box('satin', cs[(i + 1) % 6], .045, .17, .15, x + .055, 1.98, 2.92, .006); x += .18; } i++; } }
  // menu boards
  SHOP.menuTex = [0, 1, 2].map(i => canvasTex(1024, 384, (g, w, h) => { g.fillStyle = '#1f5a4c'; g.fillRect(0, 0, w, h); }));
  SHOP.menuTex.forEach((t, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.56, .96), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(3.1 - i * 2.9, 2.98, 2.96); m.rotation.set(.1, Math.PI, 0, 'YXZ'); root.add(m); k.box('wood', oak, 2.66, 1.05, .04, 3.1 - i * 2.9, 2.985, 3.0, .012, .1 * -1); });

  /* ----- moon gate alcove, left wall ----- */
  const scene2 = canvasTex(1024, 1024, (g, w) => {
    const s = g.createLinearGradient(0, 0, 0, w); s.addColorStop(0, '#ffd9b0'); s.addColorStop(.5, '#ffeccf'); s.addColorStop(1, '#bfe0cd'); g.fillStyle = s; g.fillRect(0, 0, w, w);
    g.fillStyle = '#ff9f7c'; g.beginPath(); g.arc(660, 330, 105, 0, TAU); g.fill();
    [['#a9d0c0', 560, 110, 1.1], ['#7fb6a4', 650, 90, 2.3], ['#4f9c86', 750, 75, 4.1], ['#2c6f5e', 850, 55, 6.6]].forEach(([c, y, a, f]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, w); for (let x = 0; x <= w; x += 8) g.lineTo(x, y - Math.abs(Math.sin(x / w * f + f)) * a * 1.6 - Math.sin(x / w * f * 3) * a * .3); g.lineTo(w, w); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, r] of [[230, 420, 52], [290, 400, 66], [360, 425, 48], [760, 560, 44], [820, 545, 58], [880, 565, 42]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  });
  const mg = new THREE.Mesh(new THREE.CircleGeometry(1.2, 56), new THREE.MeshStandardMaterial({ map: scene2, roughness: .9, emissive: '#ffffff', emissiveMap: scene2, emissiveIntensity: .3 })); mg.position.set(-5.965, 1.72, -5.4); mg.rotation.y = Math.PI / 2; root.add(mg);
  k.tor('wood', oakD, 1.24, .085, -5.93, 1.72, -5.4, 0, Math.PI / 2, 0, 60); k.tor('metal', brass, 1.14, .014, -5.9, 1.72, -5.4, 0, Math.PI / 2, 0, 60);
  // bonsai in front of the moon gate
  k.lat('gloss', '#2c6f5e', [[0, 0], [.2, 0], [.29, .16], [.27, .34], [.24, .34], [.22, .28], [0, .27]], -5.45, 0, -6.35); k.cyl('matte', '#6b4530', .035, .06, .7, -5.45, .6, -6.35, 10, 0, 0, .15); k.cyl('matte', '#6b4530', .02, .035, .6, -5.42, 1.05, -6.15, 8, .7, 0, 0); k.cyl('matte', '#6b4530', .02, .03, .5, -5.5, 1.1, -6.5, 8, -.6, 0, .1);
  for (let i = 0; i < 42; i++) { const a = rand(TAU), r = Math.sqrt(rand()) * .55; k.sph('leaf', pick(['#6fae74', '#5a9a68', '#86bf7f']), rand(.07, .13), -5.4 + Math.cos(a) * r * .55, 1.38 + rand(-.16, .3), -6.3 + Math.sin(a) * r, 1, .7, 1, 8); if (i < 26) k.sph('matte', '#fffaf0', .03, -5.2 + rand(-.25, .2), 1.35 + rand(-.2, .42), -6.3 + Math.sin(a) * r, 1, 1, 1, 6); }

  /* ----- seating ----- */
  SHOP.tables = [];
  for (const [i, [x, z]] of [[-4.55, -6.7], [-2.6, -6.55], [-4.4, -4.3], [-2.3, -4.35]].entries()) {
    k.cyl('wood', oak, .42, .42, .04, x, .72, z, 36); k.cyl('metal', brass, .028, .028, .7, x, .36, z, 12); k.cyl('metal', brass, .22, .24, .025, x, .015, z, 28);
    const b = blob(1.3, 1.3, .3); b.position.set(x, .008, z); root.add(b); const seats = [];
    for (const s of [-1, 1]) { const sx = x + s * .68; k.cyl('front', '#ffffff', .19, .17, .09, sx, .44, z, 26); k.cyl('wood', oakD, .035, .035, .4, sx, .2, z, 10); k.cyl('wood', oakD, .15, .16, .025, sx, .013, z, 22); seats.push({ x: sx, z, ry: -s * Math.PI / 2, used: null }); }
    k.lat('gloss', '#fffaf0', [[0, 0], [.03, 0], [.045, .05], [.02, .1], [.026, .13]], x, .74, z, 16); k.cyl('leaf', '#5a9a68', .004, .004, .14, x, .92, z, 6, .1); k.sph('matte', pick(['#ffb5a0', '#fff6e0', '#ffd15c']), .04, x, 1.0, z + .015, 1, .7, 1, 10);
    SHOP.tables.push({ x, z, seats, trash: null, i });
  }
  // wall bench and frames on the left wall near the bar
  const art = [['#ffb59b', '#fff3df'], ['#4f9c86', '#ffd15c'], ['#ffd98a', '#c24b3a']];
  art.forEach(([a, b], i) => { const t = canvasTex(256, 320, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; if (i === 0) { g.beginPath(); g.arc(128, 150, 66, 0, TAU); g.fill(); } if (i === 1) for (let j = 0; j < 5; j++) { const q = j / 5 * TAU - .3; g.beginPath(); g.ellipse(128 + Math.cos(q) * 46, 150 + Math.sin(q) * 46, 44, 24, q, 0, TAU); g.fill(); } if (i === 2) for (let y = 0; y < 5; y++) { g.beginPath(); g.arc(128, 90 + y * 36, 70 - y * 8, 0, Math.PI); g.fill(); g.fillStyle = y % 2 ? b : '#fff3df'; } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .62), texMat(t)); m.position.set(-5.955, 1.8, -2.95 + i * .78); m.rotation.y = Math.PI / 2; root.add(m); k.box('wood', oakD, .03, .7, .58, -5.975, 1.8, -2.95 + i * .78, .008); });

  /* ----- pendant lamps over the bar ----- */
  SHOP.lamps = [];
  for (const x of [-3.2, -1.1, 1.0, 3.1]) { k.cyl('satin', '#3b2b26', .006, .006, .82, x, 3.05, -.05, 6); k.lat('front', '#ffffff', [[.02, .2], [.05, .2], [.09, .13], [.2, .05], [.24, -.02], [.23, -.02], [.18, .045], [.03, .15]], x, 2.52, -.05, 28); k.sph('glow', '#fff0c4', .075, x, 2.5, -.05); }
  // rug strip and queue posts
  for (const z of [-1.55, -2.75, -3.95]) { k.cyl('metal', brass, .02, .02, .85, 2.5, .42, z, 10); k.cyl('metal', brass, .14, .15, .02, 2.5, .012, z, 22); k.sph('metal', brass, .035, 2.5, .87, z); }
  for (const z of [-2.15, -3.35]) k.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(0, .8, -.6), new V3(0, .52, 0), new V3(0, .8, .6)), 14, .02, 8), 'matte', '#ff8a6b', 2.5, 0, z);
  // order status screen, hangs over the pickup area facing guests; second face toward the bar
  SHOP.boardTex = canvasTex(1024, 420, () => {}); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .615), new THREE.MeshBasicMaterial({ map: SHOP.boardTex, toneMapped: false })); m.position.set(5.9, 2.3, -3.6); m.rotation.y = -Math.PI / 2; root.add(m); k.box('satin', '#2b2b30', .05, .69, 1.58, 5.94, 2.3, -3.6, .02); }

  // chalkboard with today's special, on the wall by the register
  SHOP.chalk = canvasTex(512, 720, () => {}); { const m = new THREE.Mesh(new THREE.PlaneGeometry(.72, 1.01), new THREE.MeshStandardMaterial({ map: SHOP.chalk, roughness: .95 })); m.position.set(5.955, 1.72, -1.25); m.rotation.y = -Math.PI / 2; root.add(m); k.box('wood', oakD, .04, 1.13, .84, 5.975, 1.72, -1.25, .012); }
  // shelf for gifts from regulars, end wall of the bar
  k.box('wood', oak, .24, .04, 1.9, -5.87, 1.42, 1.62, .012); for (const z of [.9, 2.3]) k.box('metal', brass, .18, .14, .02, -5.88, 1.33, z, .004);
  /* ----- hanging greenery at the window ----- */
  for (const x of [-5.4, -1.9, 1.7, 4.7]) for (let i = 0; i < 9; i++) { const yy = 2.76 - i * .075; k.sph('leaf', pick(['#5a9a68', '#6fae74', '#7cb97a']), .05, x + Math.sin(i * 1.3) * .06, yy, fz + .14, 1.2, .5, .8, 7); }
  root.add(k.build());
  // plants on the floor
  const p = new Kit(); for (const [x, z, s] of [[5.55, -7.45, 1], [-5.55, -7.5, .9], [1.75, -7.5, .8], [-5.6, -.75, .85]]) { p.lat('gloss', '#ffb59b', [[0, 0], [.17 * s, 0], [.24 * s, .3 * s], [.2 * s, .3 * s], [0, .26 * s]], x, 0, z); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = rand(.5, .85) * s; const g = new THREE.SphereGeometry(1, 10, 6); g.scale(.09 * s, l * .5, .012); g.translate(0, l * .5, 0); p.add(g, 'leaf', pick(['#4f8f5d', '#5fa56b', '#3f7d55']), x, .26 * s, z, Math.cos(a) * rand(.25, .75), a, Math.sin(a) * rand(.25, .75)); } }
  root.add(p.build());

  buildKiosks(root); buildStreet(scene); buildDecor(root); buildGifts(root); buildLights(scene);
}

function buildKiosks(root) {
  SHOP.kiosks = [];
  for (const [i, z] of [-3.0, -4.5].entries()) {
    const k = new Kit(); k.box('front', '#ffffff', .3, 1.0, .5, 0, .5, 0, .05); k.box('satin', '#fff3df', .09, .98, .62, -.1, 1.38, 0, .04, 0, 0, -.1); k.box('metal', '#e3b053', .4, .03, .6, 0, .02, 0, .01); k.box('satin', '#2b2b30', .06, .09, .13, -.2, .86, .1, .015);
    const g = k.build(), t = canvasTex(384, 640, () => {}), s = new THREE.Mesh(new THREE.PlaneGeometry(.53, .88), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); s.rotation.set(0, -Math.PI / 2, 0); s.position.set(-.052, 0, 0); const h = new THREE.Group(); h.position.set(-.1, 1.38, 0); h.rotation.z = -.1; h.add(s); g.add(h);
    g.position.set(5.5, 0, z); root.add(g); const b = blob(.9, 1.1, .35); b.position.set(5.5, .007, z); root.add(b);
    SHOP.kiosks.push({ g, b, z, tex: t, user: null, page: '', stand: { x: 4.72, z } });
  }
}
function drawKiosk(ki, page, spec) {
  const key = page + (spec ? spec.r : ''); if (ki.page === key) return; ki.page = key;
  ki.tex.redraw((g, w, h) => {
    g.fillStyle = '#fff6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c6f5e'; g.fillRect(0, 0, w, 92); g.fillStyle = '#fff6e6'; g.textAlign = 'center'; g.font = `400 40px ${FONT_D}`; g.fillText('Order here', w / 2, 60);
    const th = id => SHOP.thumbs[id];
    if (page === 'idle' || page === 'menu') { const list = openRecipes().slice(-6); list.forEach((r, i) => { const x = 18 + (i % 2) * 180, y = 112 + Math.floor(i / 2) * 160; g.fillStyle = r.bg; rr(g, x, y, 168, 148, 18); g.fill(); if (th(r.id)) g.drawImage(th(r.id), x + 34, y + 2, 100, 100); g.fillStyle = '#24453c'; g.font = `900 17px ${FONT}`; g.fillText(r.name, x + 84, y + 124); }); g.fillStyle = '#ff8a6b'; rr(g, 90, h - 44, w - 180, 34, 17); g.fill(); g.fillStyle = '#fff'; g.font = `900 19px ${FONT}`; g.fillText('Tap to start', w / 2, h - 20); }
    else { const r = RMAP[spec.r]; g.fillStyle = r.bg; rr(g, 24, 116, w - 48, 300, 28); g.fill(); if (th(r.id)) g.drawImage(th(r.id), w / 2 - 125, 130, 250, 250); g.fillStyle = '#24453c'; g.font = `900 34px ${FONT}`; g.fillText(r.name, w / 2, 462); g.font = `700 24px ${FONT}`; g.fillText(page === 'done' ? 'Thank you!' : `${SIZES[spec.size].name} · ${SWEET[spec.sweet]}`, w / 2, 502); g.fillStyle = page === 'done' ? '#4f9c86' : '#ff8a6b'; rr(g, 44, 540, w - 88, 66, 33); g.fill(); g.fillStyle = '#fff'; g.font = `900 30px ${FONT}`; g.fillText(page === 'done' ? 'Order sent' : 'Pay $' + specPrice(spec).toFixed(2), w / 2, 584); }
  });
}
function drawBoard() {
  if (!SHOP.boardTex) return; const prep = G.tickets.map(t => t.num), ready = G.pickup.map(p => p.cup.ticket?.num).filter(Boolean), key = prep.join() + '|' + ready.join(); if (key === SHOP.boardKey) return; SHOP.boardKey = key;
  SHOP.boardTex.redraw((g, w, h) => { g.fillStyle = '#17352d'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c6f5e'; g.fillRect(w * .58, 0, w * .42, h); g.textAlign = 'left'; g.fillStyle = '#bfe0cd'; g.font = `900 40px ${FONT}`; g.fillText('Now making', 40, 66); g.fillStyle = '#ffd874'; g.fillText('Ready', w * .58 + 40, 66); g.font = `400 84px ${FONT_D}`; g.fillStyle = '#fff6e6'; prep.filter(n => !ready.includes(n)).slice(0, 6).forEach((n, i) => g.fillText(n, 40 + (i % 3) * 180, 180 + Math.floor(i / 3) * 120)); g.fillStyle = '#ffd874'; ready.slice(0, 2).forEach((n, i) => g.fillText(n, w * .58 + 40 + i * 190, 200)); });
}
function drawMenus() {
  const list = openRecipes(), all = RECIPES; SHOP.menuTex.forEach((t, b) => t.redraw((g, w, h) => {
    g.fillStyle = '#1b4a3f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const r = all[b * 4 + i], x = 12 + i * 252; if (!r) { if (all.length === 11 && i === 3) { g.fillStyle = '#ffd874'; g.textAlign = 'center'; fitText(g, shopName(), 222, 44, FONT_D); g.fillText(shopName(), x + 120, 190); g.font = `900 34px ${FONT}`; g.fillStyle = '#fff6e6'; g.fillText('花 雲 茶', x + 120, 262); } else if (b === 2 && i === 2) { g.fillStyle = '#ffd874'; g.textAlign = 'center'; fitText(g, shopName(), 470, 62, FONT_D); g.fillText(shopName(), x + 246, 190); g.font = `900 42px ${FONT}`; g.fillStyle = '#fff6e6'; g.fillText('花 雲 茶', x + 246, 256); } continue; }
      const on = list.includes(r); g.fillStyle = on ? r.bg : '#245a4d'; rr(g, x, 14, 240, h - 28, 22); g.fill(); g.textAlign = 'center';
      if (!on) { g.fillStyle = '#7fb09e'; g.font = `900 30px ${FONT}`; g.fillText('Coming', x + 120, 180); g.fillText('day ' + r.day, x + 120, 220); continue; }
      const im = SHOP.thumbs[r.id]; if (im) g.drawImage(im, x + 26, 16, 188, 188); g.fillStyle = '#22443a'; g.font = `900 27px ${FONT}`; g.fillText(r.name, x + 120, 236); g.font = `700 21px ${FONT}`; g.fillStyle = '#3d5f54';
      g.fillText(TEAS[r.tea].short + (r.milk ? ' + ' + (r.milk === 'oat' ? 'oat' : 'milk') : ''), x + 120, 266); g.fillText([r.addin && ADDINS[r.addin].name.split(' ').pop(), r.cream && 'cream', r.top && TOPS[r.top].name.toLowerCase()].filter(Boolean).join(' + ') || 'poured clean', x + 120, 294); g.fillStyle = '#b8452c'; g.font = `400 34px ${FONT_D}`; g.fillText('$' + (r.price + (G.day.feat === r.id ? 1 : 0)).toFixed(2), x + 120, 340); if (r.sig || G.day.feat === r.id) { g.fillStyle = r.sig ? '#ff7f60' : '#ffd15c'; rr(g, x + 14, 26, r.sig ? 128 : 104, 34, 17); g.fill(); g.fillStyle = r.sig ? '#fff' : '#5a3208'; g.font = `900 20px ${FONT}`; g.fillText(r.sig ? 'Signature' : 'Special', x + (r.sig ? 78 : 66), 50); }
    }
  }));
}
function drawSign(open) { SHOP.signTex.redraw((g, w, h) => { g.fillStyle = open ? '#2c6f5e' : '#ff8a6b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff6e6'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff6e6'; g.textAlign = 'center'; g.font = `400 58px ${FONT_D}`; g.fillText(open ? 'Open' : 'Closed', w / 2, 84); }); }

function drawSpecial() {
  const r = RMAP[G.day.feat]; SHOP.chalk.redraw((g, w, h) => {
    g.fillStyle = '#26352f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${rand(.008, .03)})`; g.beginPath(); g.ellipse(rand(w), rand(h), rand(40, 150), rand(10, 40), rand(3), 0, TAU); g.fill(); } g.textAlign = 'center'; g.fillStyle = '#ffd874'; g.font = `400 54px ${FONT_D}`; g.fillText(r ? "Today's special" : 'Welcome', w / 2, 92);
    if (!r) { g.fillStyle = '#fff6e6'; g.font = `900 40px ${FONT}`; ['Fresh tea', 'Tall cream', 'Take your time'].forEach((t, i) => g.fillText(t, w / 2, 280 + i * 90)); return; }
    g.fillStyle = r.bg; g.beginPath(); g.arc(w / 2, 310, 165, 0, TAU); g.fill(); const im = SHOP.thumbs[r.id]; if (im) g.drawImage(im, w / 2 - 165, 145, 330, 330); g.fillStyle = '#fff6e6'; g.font = `400 50px ${FONT_D}`; g.fillText(r.name, w / 2, 560); g.font = `900 34px ${FONT}`; g.fillStyle = '#bfe0cd'; g.fillText('$' + (r.price + 1).toFixed(2), w / 2, 618); g.strokeStyle = '#ffd874'; g.lineWidth = 4; g.beginPath(); for (let x = 60; x <= w - 60; x += 4) g.lineTo(x, 664 + Math.sin(x / 22) * 7); g.stroke();
  });
}
function buildGifts(root) {
  const mk = { 'Auntie Lin': k => { k.lat('gloss', '#a63d48', [[0, 0], [.05, 0], [.085, .04], [.08, .09], [.045, .115], [0, .12]], 0, 0, 0); k.sph('metal', '#e3b053', .014, 0, .13, 0); k.tor('gloss', '#a63d48', .042, .01, 0, .06, -.1, 0, Math.PI / 2, 0, 20, Math.PI * 1.3); k.cap('gloss', '#a63d48', .013, .06, 0, .075, .1, .9); },
    'Theo': k => { for (let i = 0; i < 3; i++) k.box('satin', ['#3d6fa5', '#ffd15c', '#ff8a6b'][i], .15, .035, .2, 0, .018 + i * .037, 0, .004, 0, i * .25); k.cyl('satin', '#2b2b30', .055, .06, .04, 0, .13, 0, 20); k.box('satin', '#2b2b30', .17, .012, .17, 0, .155, 0, .003, 0, .6); k.cyl('satin', '#ffd15c', .003, .003, .07, .07, .12, .04, 5); },
    'Mr. Abara': k => { k.cyl('metal', '#e3b053', .085, .085, .05, 0, .1, 0, 30, 0, 0, Math.PI / 2); k.cyl('satin', '#fff8ea', .072, .072, .054, 0, .1, 0, 30, 0, 0, Math.PI / 2); k.box('satin', '#2b2b30', .006, .045, .007, .03, .118, 0, .001); k.box('satin', '#2b2b30', .006, .007, .034, .03, .1, .016, .001); for (const s of [-1, 1]) { k.sph('metal', '#e3b053', .024, 0, .19, s * .045); k.cap('metal', '#e3b053', .008, .03, 0, .012, s * .05, s * .4); } },
    'Juno': k => { k.box('satin', '#8f6bb0', .02, .5, .15, 0, .25, 0, .07, 0, 0, .12); k.box('satin', '#ffd15c', .021, .08, .151, .004, .3, 0, .01, 0, 0, .12); for (const y of [.1, .4]) for (const s of [-1, 1]) k.cyl('satin', '#fff3df', .022, .022, .022, .035 - y * .12, y, s * .05, 14, Math.PI / 2); },
    'Priya': k => { k.lat('gloss', '#5bb3a6', [[0, 0], [.04, 0], [.055, .06], [.03, .12], [.04, .14], [.03, .14], [0, .02]], 0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.cyl('leaf', '#7a8f5a', .003, .003, .16, Math.cos(a) * .03, .2, Math.sin(a) * .03, 5, Math.sin(a) * .3, 0, -Math.cos(a) * .3); k.sph('matte', pick(['#ef6f86', '#ffb5a0', '#e6b3c8']), .026, Math.cos(a) * .055, .28 + (i % 3) * .02, Math.sin(a) * .055, 1, .8, 1, 9); } },
    'Mei': k => { k.box('wood', '#c98f58', .02, .22, .18, 0, .115, 0, .006, 0, 0, .16); k.box('matte', '#f7b6c2', .021, .18, .14, .003, .115, 0, .002, 0, 0, .16); k.cyl('satin', '#fff6e6', .028, .02, .07, .014, .11, 0, 16, 0, 0, .16); k.sph('matte', '#ffffff', .03, .01, .155, 0, .5, .8, 1, 10); } };
  SHOP.gifts = {}; FR_KEYS.forEach((n, i) => { const k = new Kit(); mk[n](k); const m = k.build(); m.position.set(-5.86, 1.44, .82 + i * .32); m.scale.setScalar(1.25); m.visible = false; root.add(m); SHOP.gifts[n] = m; });
}

/* ---------- Street ---------- */
function buildStreet(scene) {
  const g = new THREE.Group(); scene.add(g); const k = new Kit(), pave = '#cfc4b2';
  k.box('matte', pave, 60, .1, 3.4, 0, -.06, -9.75, 0); k.box('matte', '#5d6066', 60, .06, 7, 0, -.1, -14.9, 0); k.box('matte', pave, 60, .1, 4, 0, -.06, -20.4, 0);
  for (let i = -14; i < 15; i++) { k.box('matte', '#f4e6c8', 1, .01, .12, i * 2.2, -.065, -14.9, 0); k.box('matte', '#bfb3a0', .03, .01, 3.4, i * 1.4, -.007, -9.75, 0); }
  k.box('matte', '#e2d8c6', 60, .14, .16, 0, -.03, -11.4, .02); k.box('matte', '#e2d8c6', 60, .14, .16, 0, -.03, -18.4, .02);
  const fronts = [['#f3b69a', 5.2, 6.4], ['#9cc7b4', 4.4, 7.6], ['#f6dba6', 5.6, 5.8], ['#e79a86', 4.8, 7.0], ['#b9c8d8', 5.0, 6.2], ['#d8c3e0', 5.4, 7.4], ['#f7e6c9', 4.8, 6.0]]; let x = -18.5; const winOn = SHOP.winMat = new THREE.MeshStandardMaterial({ color: '#7d95a3', roughness: .2, emissive: '#ffcf7d', emissiveIntensity: 0 });
  const win = []; fronts.forEach(([c, w, h], i) => {
    const cx = x + w / 2; k.box('matte', c, w, h, 3, cx, h / 2, -24, .04); k.box('matte', '#fff3df', w + .1, .22, 3.2, cx, h + .06, -24, .04);
    for (let f = 1; f < Math.floor(h / 1.9); f++) for (let j = 0; j < 3; j++) { const wx = cx - w / 2 + w * (j + .5) / 3, wy = .9 + f * 1.75; k.box('matte', '#fff3df', .98, 1.18, .08, wx, wy, -22.48, .02); win.push([wx, wy, .8, 1.0]); if ((i + j + f) % 3 === 0) { k.box('matte', '#8a5333', .9, .16, .2, wx, wy - .62, -22.36, .02); for (let q = 0; q < 5; q++) k.sph('leaf', pick(['#5fa56b', '#7cb97a', '#ff9f8a']), .09, wx - .36 + q * .18, wy - .5, -22.34, 1, .8, 1, 7); } }
    win.push([cx, 1.05, w * .74, 1.5]); const aw = ['#ff8a6b', '#2c6f5e', '#ffd15c', '#4f9c86'][i % 4]; for (let s = 0; s < 8; s++) k.box('matte', s % 2 ? '#fff6e6' : aw, w * .82 / 8, .05, .9, cx - w * .41 + (s + .5) * w * .82 / 8, 2.1, -22.1, 0, .4); x += w + .1;
  });
  { const wk = new Kit(); win.forEach(([a, b, w, h]) => wk.box(winOn, '#fff', w, h, .06, a, b, -22.44, 0)); g.add(wk.build(false, false)); }
  // trees + lamps
  SHOP.lampMat = new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd98a', emissiveIntensity: .1 });
  for (const tx of [-8.5, -4.8, 4.4, 9]) { k.cyl('matte', '#7a5238', .09, .14, 2.3, tx, 1.1, -10.9, 10); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .25 + (i % 5) * .17; k.sph('leaf', pick(['#ffd3cc', '#ffc2b8', '#fff1ec', '#ffb3a6']), rand(.35, .55), tx + Math.cos(a) * r, 2.75 + Math.sin(i * 1.7) * .4, -10.9 + Math.sin(a) * r, 1, .8, 1, 10); } }
  const lg = new Kit(); for (const tx of [-6.6, -.9, 6.8]) { k.cyl('satin', '#2a4a42', .045, .06, 2.9, tx, 1.4, -11.15, 10); k.sph('satin', '#2a4a42', .1, tx, 2.9, -11.15); lg.sph(SHOP.lampMat, '#fff', .17, tx, 3.08, -11.15); } g.add(lg.build(false, false));
  // awning outside the shop
  for (let i = 0; i < 24; i++) { const c = i % 2 ? '#fff6e6' : '#ff8a6b', ax = -5.75 + i * .5; k.box('matte', c, .5, .04, 1.3, ax, 2.98, -8.65, 0, .32); k.cyl('matte', c, .25, .25, .03, ax, 2.75, -9.27, 16, Math.PI / 2); }
  g.add(k.build());
  // parked scooter for delivery days
  { const s = new Kit(); s.box('gloss', '#ff8a6b', .3, .34, .8, 0, .5, 0, .1); s.box('satin', '#3b2b26', .26, .1, .5, 0, .74, .14, .04); s.box('gloss', '#ff8a6b', .34, .6, .1, 0, .7, -.5, .04, .2); s.box('satin', '#fff3df', .44, .42, .42, 0, 1.0, .38, .04); for (const z of [-.6, .5]) { s.tor('matte', '#2b2b30', .2, .07, 0, .22, z, 0, Math.PI / 2, 0, 22); } s.cap('satin', '#2b2b30', .02, .44, 0, 1.08, -.52, 0, 0, Math.PI / 2); const m = s.build(); m.position.set(2.9, 0, -10.6); m.rotation.y = 1.2; g.add(m); }
  // car
  SHOP.cars = ['#4f9c86', '#ffd15c'].map((c, i) => { const s = new Kit(); s.box('gloss', c, 3.4, .62, 1.6, 0, .62, 0, .22); s.box('gloss', '#fff6e6', 1.9, .62, 1.42, -.1, 1.15, 0, .22); s.box('gloss', '#3d5560', 1.75, .4, 1.46, -.1, 1.18, 0, .1); for (const [a, b] of [[-1.05, .78], [1.05, .78], [-1.05, -.78], [1.05, -.78]]) s.cyl('matte', '#2b2b30', .33, .33, .2, a, .33, b, 20, Math.PI / 2); for (const b of [-.5, .5]) s.sph('glow', '#fff0c4', .1, 1.68, .66, b); const m = s.build(); m.position.set(-30 - i * 24, -.06, i ? -16.6 : -13.2); if (i) m.rotation.y = Math.PI; g.add(m); return { m, v: i ? -5 : 6, wait: i * 6 }; });
  // walkers
  SHOP.walkers = Array.from({ length: 5 }, (_, i) => { const p = new Person(randLook()); p.group.position.set(rand(-12, 12), 0, i < 2 ? rand(-9.9, -9.3) : rand(-20, -19)); const v = (i % 2 ? 1 : -1) * rand(.8, 1.3); p.speed = Math.abs(v); p.group.rotation.y = v > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(p.group); return { p, v }; });
  // sky dome
  SHOP.skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color('#8fd0e8') }, b: { value: new THREE.Color('#fff0d6') } }, vertexShader: 'varying float h; void main(){ h=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 a,b; varying float h; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.5,h)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), SHOP.skyMat); g.add(sky);
  // rain
  { const n = 900, p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const a = rand(-14, 14), y = rand(0, 8), z = rand(-19, -8.4); p.set([a, y, z, a + .03, y + .42, z], i * 6); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(p, 3)); SHOP.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 })); SHOP.rain.visible = false; SHOP.rain.frustumCulled = false; g.add(SHOP.rain); }
  // the street gets its own copies of the shared materials so dusk can tint it without dimming the shop
  SHOP.streetMats = new Map(); g.traverse(o => { if (o.isMesh && Object.values(MAT).includes(o.material) && o.material !== MAT.glow && o.material !== MAT.glass) { if (!SHOP.streetMats.has(o.material)) SHOP.streetMats.set(o.material, o.material.clone()); o.material = SHOP.streetMats.get(o.material); } });
  SHOP.street = g;
}

/* ---------- Decor bought in the shop ---------- */
function buildDecor(root) {
  const D = SHOP.decor, lantern = (k, x, y, z, s, c) => { k.lat('satin', c, [[.05, -.19], [.13, -.16], [.2, -.06], [.21, .02], [.19, .1], [.12, .17], [.05, .19]].map(p => [p[0] * s, p[1] * s]), x, y, z, 24); for (const q of [-.1, -.03, .05, .12]) k.tor('satin', '#ffffff', (.205 - Math.abs(q) * .5) * s, .004, x, y + q * s, z, Math.PI / 2, 0, 0, 24); k.cyl('metal', '#e3b053', .055 * s, .055 * s, .03, x, y + .2 * s, z, 14); k.cyl('metal', '#e3b053', .055 * s, .055 * s, .03, x, y - .2 * s, z, 14); k.cyl('matte', '#ff8a6b', .006, .02 * s, .16 * s, x, y - .3 * s, z, 8); k.cyl('satin', '#3b2b26', .004, .004, 3.4 - y, x, (3.4 + y) / 2 + .1, z, 5); };
  { const k = new Kit(); [[-4.6, 2.72, -6.4, 1.2, '#ff8a6b'], [-3.6, 2.5, -5.6, .95, '#ffd98a'], [-2.5, 2.75, -6.5, 1.1, '#fff1d8'], [-4.5, 2.55, -4.5, 1, '#ffd98a'], [-3.3, 2.85, -4.2, 1.25, '#ff8a6b'], [-2.1, 2.55, -4.7, .9, '#ffb59b'], [-1.4, 2.8, -5.7, 1, '#fff1d8']].forEach(a => lantern(k, ...a)); const g = D.lanterns = k.build(); g.traverse(o => { if (o.material === MAT.satin) { o.material = SHOP.lanternMat = MAT.satin.clone(); o.material.emissive.set('#ff9a50'); o.material.emissiveIntensity = .35; } }); }
  { const k = new Kit(); for (const x of [-4.1, -2.2, 2.9, 4.45]) { k.cyl('satin', '#3b2b26', .005, .005, .7, x, 3.1, -7.5, 5); k.sph('matte', '#c98f58', .18, x, 2.68, -7.5, 1, .7, 1); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .1 + (i % 4) * .05; k.sph('leaf', pick(['#5fa56b', '#4f8f5d', '#7cb97a']), .07, x + Math.cos(a) * r, 2.76 - (i % 6) * .07 + (r < .16 ? .06 : 0), -7.5 + Math.sin(a) * r, 1, .6, 1, 7); if (i % 2) k.sph('matte', '#fffdf4', .028, x + Math.cos(a) * (r + .06), 2.78 - (i % 6) * .07, -7.5 + Math.sin(a) * (r + .06), 1, 1, 1, 6); } } D.plants = k.build(); }
  { const g = D.clouds = new THREE.Group(); SHOP.cloudList = []; for (const [x, y, z, s] of [[1.2, 2.85, -2.4, 1], [2.9, 3, -4.2, 1.2], [.3, 2.95, -4.7, .9], [3.7, 2.9, -1.9, .85], [-.8, 2.85, -3, 1.1]]) { const k = new Kit(); for (const [a, b, r] of [[-.2, 0, .13], [-.05, .06, .18], [.13, .03, .15], [.27, -.01, .1]]) k.sph('matte', '#ffffff', r, a, b, 0, 1, .85, .7, 14); k.cyl('satin', '#cbb', .003, .003, .7, 0, .5, 0, 4); for (let i = 0; i < 3; i++) { k.cyl('satin', '#cbb', .002, .002, .2, -.15 + i * .15, -.2, 0, 4); k.sph('matte', ['#ffd15c', '#ff8a6b', '#8fd0c0'][i], .026, -.15 + i * .15, -.32, 0); } const m = k.build(); m.position.set(x, y, z); m.scale.setScalar(s); m.userData.y = y; g.add(m); SHOP.cloudList.push(m); } }
  { const g = D.neon = new THREE.Group(), pinkM = SHOP.neonA = new THREE.MeshBasicMaterial({ color: '#ff7fa0', toneMapped: false }), yel = SHOP.neonB = new THREE.MeshBasicMaterial({ color: '#ffe08a', toneMapped: false }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, m = new THREE.Mesh(new THREE.TorusGeometry(.14, .013, 8, 26), pinkM); m.scale.set(1.35, .8, 1); m.position.set(Math.cos(a) * .2, Math.sin(a) * .2, 0); m.rotation.z = a; g.add(m); } const c = new THREE.Mesh(new THREE.TorusGeometry(.055, .013, 8, 20), yel); g.add(c); const cl = new THREE.Shape(); const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; const rr = .62 + .07 * Math.abs(Math.sin(a * 3.5)); pts.push(new V3(Math.cos(a) * rr, Math.sin(a) * rr * .72, 0)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, .013, 8, true), new THREE.MeshBasicMaterial({ color: '#bff3e6', toneMapped: false }))); const lt = new THREE.PointLight('#ff8fa8', 2.2, 4, 1.6); lt.position.set(0, 0, .5); g.add(lt); g.position.set(5.9, 2.45, -5.6); g.rotation.y = -Math.PI / 2; }
  D.cat = buildCat();
  for (const id in D) root.add(D[id]); SHOP.trophy = (() => { const k = new Kit(); k.box('satin', '#7a4a2c', .16, .05, .1, 0, .025, 0, .01); k.cyl('metal', '#ffcf5c', .01, .02, .08, 0, .08, 0, 10); const g = new THREE.SphereGeometry(1, 14, 8); g.scale(.075, .11, .015); k.add(g, 'metal', '#ffcf5c', 0, .22, 0, 0, 0, .25); const m = k.build(); m.position.set(-.35, 1.893, 2.86); m.rotation.y = Math.PI; m.scale.setScalar(1.3); m.visible = false; root.add(m); return m; })();
}
function buildCat() {
  const g = new THREE.Group(), k = new Kit(), o = '#f0a860', w = '#fff6e8';
  k.add(new THREE.CapsuleGeometry(.1, .2, 8, 16), 'matte', o, 0, .19, 0, Math.PI / 2); k.sph('matte', w, .085, 0, .15, .1, .8, .8, 1); for (const [x, z] of [[-.055, .13], [.055, .13], [-.055, -.12], [.055, -.12]]) { k.cap('matte', z > 0 ? w : o, .026, .08, x, .075, z); }
  const body = k.build(); g.add(body); const h = new THREE.Group(); k.sph('matte', o, .105, 0, 0, 0, 1.1, .95, .95, 20); k.sph('matte', w, .05, 0, -.03, .075, 1.2, .8, .7); for (const s of [-1, 1]) { k.add(new THREE.ConeGeometry(.04, .075, 4), 'matte', o, s * .065, .1, 0, 0, .78, -s * .2); k.add(new THREE.SphereGeometry(.0135, 10, 8), 'gloss', '#2a1a14', s * .042, .012, .093); } k.sph('matte', '#e87f72', .011, 0, -.012, .108); h.add(k.build()); h.position.set(0, .31, .2); g.add(h);
  const tail = new THREE.Group(); k.cap('matte', o, .022, .22, 0, .12, 0); k.sph('matte', w, .025, 0, .25, 0); tail.add(k.build()); tail.position.set(0, .22, -.19); tail.rotation.x = -.5; g.add(tail); const b = blob(.4, .5, .35); b.position.y = .006; g.add(b);
  g.userData = { h, tail, t: 0, to: null, wait: 2, happy: 0, sit: 0 }; g.position.set(-3.4, 0, -2.6); return g;
}

/* ---------- Lights and time of day ---------- */
function buildLights(scene) {
  SHOP.hemi = new THREE.HemisphereLight('#fffaf0', '#e8cdaa', .9); scene.add(SHOP.hemi);
  const key = SHOP.key = new THREE.DirectionalLight('#fff0d8', 1.15); key.position.set(-.55, 3.38, -1.9); key.target.position.set(.35, 0, -2.6); scene.add(key, key.target); Object.assign(key.shadow.camera, { left: -6.3, right: 6.3, top: 6.2, bottom: -6.2, near: .02, far: 4.2 }); key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0012; key.shadow.normalBias = .025; key.shadow.radius = 5;
  const sun = SHOP.sun = new THREE.DirectionalLight('#ffe3b8', 3); sun.position.set(-7, 9, -18); sun.target.position.set(0, 0, -4); scene.add(sun, sun.target); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  SHOP.pts = [[-2.2, 2.35, .3], [2.1, 2.35, .3]].map(p => { const l = new THREE.PointLight('#ffd9a0', 3, 6, 1.7); l.position.set(...p); scene.add(l); return l; });
}
const SKY = [ // t, top, horizon, sunColour, sunInt, hemi, windowGlow
  [0, '#8fcfe6', '#fff0d2', '#ffe0ae', 3.4, 1.12, 0], [.45, '#6fc0e4', '#e6f6f4', '#fff2d8', 3.8, 1.2, 0], [.72, '#7aa8d8', '#ffcf98', '#ffb066', 3.6, 1.05, .15], [.88, '#5d5f9e', '#ff9f84', '#ff8f66', 1.6, .85, .8], [1, '#232a56', '#7a5a8c', '#8a8fd0', .4, .72, 1.5]];
const _ca = new THREE.Color(), _cb = new THREE.Color();
function setTime(t) {
  t = clamp(t); let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++; const A = SKY[i], B = SKY[i + 1], f = clamp((t - A[0]) / (B[0] - A[0])), rain = SHOP.rain.visible, mix = (a, b, out) => out.copy(_ca.set(a)).lerp(_cb.set(b), f), u = SHOP.skyMat.uniforms, grey = _cc.set('#aab8c2');
  mix(A[1], B[1], u.a.value); mix(A[2], B[2], u.b.value); if (rain) { const d = 1 - t * .5; grey.multiplyScalar(d); u.a.value.lerp(grey, .75); u.b.value.lerp(grey, .7); }
  mix(A[3], B[3], SHOP.sun.color); SHOP.sun.intensity = lerp(A[4], B[4], f) * (rain ? .28 : 1); SHOP.hemi.intensity = lerp(A[5], B[5], f) * (rain ? .9 : 1); const gl = lerp(A[6], B[6], f); SHOP.winMat.emissiveIntensity = gl + (rain ? .35 : 0); SHOP.lampMat.emissiveIntensity = .1 + gl * 1.6;
  SHOP.sun.position.x = lerp(-9, 6, t); SHOP.pts.forEach(p => p.intensity = 2.2 + gl * 1.6); SHOP.key.intensity = 1.55 + gl * .15; if (SHOP.lanternMat) SHOP.lanternMat.emissiveIntensity = .3 + gl * .45; SHOP.dusk = gl; const tint = _cc.set('#ffffff').lerp(_ca.set('#4c5290'), clamp(gl * .75)).multiplyScalar(rain ? .82 : 1); for (const m of SHOP.streetMats.values()) m.color.copy(tint); SHOP.key.color.set('#fff0d8').lerp(_ca.set('#ffd29a'), clamp(gl * .5));
}
const _cc = new THREE.Color();
const CATSPOT = [[-3.4, -2.6], [-1.2, -1.7], [1.7, -5.6], [-3.4, -5.4], [-.2, -6.7], [4.2, -6.4], [-5.2, -2.2]];
function updateShop(dt) {
  for (const w of SHOP.walkers) { w.p.group.position.x += w.v * dt; if (Math.abs(w.p.group.position.x) > 15) w.p.group.position.x *= -.98; w.p.update(dt); }
  for (const c of SHOP.cars) { if (c.wait > 0) { c.wait -= dt; continue; } c.m.position.x += c.v * dt; if (Math.abs(c.m.position.x) > 34) { c.m.position.x = -Math.sign(c.v) * 33; c.wait = rand(4, 14); } }
  if (!SHOP.rain.visible && Math.random() < dt * 2.2) FX.emit('petal', _p.set(rand(-9, 9), rand(2.4, 3.6), rand(-10.8, -9)), { size: rand(.05, .09), color: pick(['#ffd3cc', '#ffc2b8', '#ffffff']), vx: rand(-.5, -.1), vy: -.35, vz: rand(-.1, .1), life: 5, spin: rand(-2, 2) });
  if (SHOP.rain.visible) { const p = SHOP.rain.geometry.attributes.position, a = p.array; for (let i = 0; i < a.length; i += 6) { a[i + 1] -= 11 * dt; a[i + 4] -= 11 * dt; if (a[i + 1] < 0) { a[i + 1] += 8; a[i + 4] = a[i + 1] + .42; } } p.needsUpdate = true; }
  SHOP.doorOpen = Math.max(0, (SHOP.doorOpen || 0) - dt); SHOP.door.rotation.y = damp(SHOP.door.rotation.y, SHOP.doorOpen > 0 ? 1.35 : 0, 6, dt);
  const T = G.t; if (SHOP.decor.clouds.visible) SHOP.cloudList.forEach((c, i) => { c.rotation.y = Math.sin(T * .4 + i) * .5; c.position.y = c.userData.y + Math.sin(T * .8 + i * 2) * .025; });
  if (SHOP.decor.neon.visible) SHOP.neonA.color.setHSL(.96, 1, .74 + Math.sin(T * 3) * .02);
  const c = SHOP.decor.cat; if (c.visible) { const u = c.userData; u.t += dt; u.happy = Math.max(0, u.happy - dt); u.tail.rotation.z = Math.sin(u.t * (u.happy ? 6 : 2)) * .45; u.h.rotation.z = Math.sin(u.t * .8) * .1 + (u.happy ? Math.sin(u.t * 5) * .12 : 0); u.wait -= dt; if (!u.to && u.wait < 0) { const s = pick(CATSPOT); u.to = { x: s[0], z: s[1] }; } if (u.to && u.happy <= 0) { const dx = u.to.x - c.position.x, dz = u.to.z - c.position.z, d = Math.hypot(dx, dz); if (d < .1) { u.to = null; u.wait = rand(5, 14); } else { c.position.x += dx / d * .7 * dt; c.position.z += dz / d * .7 * dt; const a = Math.atan2(dx, dz); let df = (a - c.rotation.y + Math.PI * 3) % TAU - Math.PI; c.rotation.y += df * Math.min(1, dt * 6); c.children[0].position.y = Math.abs(Math.sin(u.t * 9)) * .012; } } }
}
function applyDecor() { const o = S.up; for (const id of ['lanterns', 'plants', 'clouds', 'neon', 'cat']) SHOP.decor[id].visible = !!o[id]; SHOP.kiosks[1].g.visible = SHOP.kiosks[1].b.visible = !!o.kiosk2; setTheme(S.theme); SHOP.trophy.visible = !!S.golden; for (const n in SHOP.gifts) SHOP.gifts[n].visible = !!S.gifts?.[n]; }
