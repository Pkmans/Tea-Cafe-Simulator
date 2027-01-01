/* ============================================================
   MAIN — renderer, thumbnails, loop, boot
   ============================================================ */
let renderer, composer, bloom, outl = null;
function applyQuality() {
  const q = G.q = S.opt.quality === 'auto' ? G.q || 'medium' : S.opt.quality; G.qT = 0; G.qN = 0; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q === 'high' ? 1.75 : q === 'medium' ? 1.35 : .8) * (G.dyn || 1)); renderer.shadowMap.enabled = q !== 'low'; renderer.toneMappingExposure = q === 'low' ? .84 : 1; SHOP.sun.castShadow = SHOP.key.castShadow = q !== 'low'; for (const l of [SHOP.sun, SHOP.key]) { const s = q === 'high' ? 2048 : 1024; if (l.shadow.mapSize.x !== s) { l.shadow.mapSize.set(s, s); l.shadow.map?.dispose(); l.shadow.map = null; } }
  SHOP.walkers.forEach((w, i) => { w.p.group.visible = q !== 'low' || i < 2; }); for (const c of SHOP.canopies) if (c.isInstancedMesh && c.count) c.count = q === 'low' ? 220 : 640;
  G.scene.traverse(o => { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; }); composer = null; if (q === 'high') { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(G.scene, G.camera)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .1, .5, 1.8); composer.addPass(bloom); composer.addPass(new OutputPass()); } resize();
}
function applyAccess() { document.documentElement.style.setProperty('--ui', S.opt.text); document.body.classList.toggle('safe', !!S.opt.safe); }
// metals and glass mirror the actual shop, photographed once from behind the bar
function reflectRoom() {
  if (G.q === 'low') return;
  const rt = reflectRoom.rt ||= new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), cc = reflectRoom.cc ||= new THREE.CubeCamera(.1, 60, rt); cc.position.set(-.4, 1.75, 1.1); const hid = [HAND.g, ...G.guests.map(g => g.p.group)].filter(o => o?.visible); hid.forEach(o => o.visible = false); const sh = renderer.shadowMap.autoUpdate; setTime(.35); renderer.shadowMap.autoUpdate = false; cc.update(renderer, G.scene); renderer.shadowMap.autoUpdate = sh; hid.forEach(o => o.visible = true);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromCubemap(rt.texture).texture; reflectRoom.tex?.dispose(); reflectRoom.tex = tex; pm.dispose(); for (const [m, k] of [[MAT.metal, .85], [MAT.gloss, .5], [MAT.glass, .8], [cupMat, .9], [lidMat, 1]]) { m.envMap = tex; m.envMapIntensity = k; m.needsUpdate = true; } G.scene.traverse(o => { if (o.isMesh && o.material.transparent && !o.material.map && o.material.isMeshStandardMaterial && o.material.opacity < .3 && !o.material.envMap) { o.material.envMap = tex; o.material.envMapIntensity = o.material.opacity < .12 ? .16 : .8; o.material.needsUpdate = true; } });
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); }
function makeThumbs() { // photograph each finished drink for menus, tickets and kiosks
  const s = new THREE.Scene(), W = 256, cam = new THREE.PerspectiveCamera(24, 1, .01, 5); s.environment = G.scene.environment; s.environmentIntensity = .75; s.add(new THREE.HemisphereLight('#ffffff', '#e8cfae', 1.5)); const l = new THREE.DirectionalLight('#fff4e0', 2.4); l.position.set(1, 2, 2); s.add(l); SHOP.urls = {}; renderer.setPixelRatio(1); renderer.setSize(W, W, false); renderer.setClearColor(0, 0);
  thumbFor.st = { s, cam, W }; for (const r of RECIPES) thumbFor(r);
}
function thumbFor(r) {
  const { s, cam, W } = thumbFor.st, spr = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(W, W, false); renderer.setClearColor(0, 0); RMAP[r.id] = r;
  { const c = Cup.finished({ r: r.id }); c.group.rotation.y = .5; s.add(c.group); const H = r.cream ? .24 : .18; cam.position.set(0, H * .5 + .17, r.cream ? .6 : .47); cam.lookAt(0, H * .5 - .004, 0); renderer.render(s, cam); const cv = document.createElement('canvas'); cv.width = cv.height = W; cv.getContext('2d').drawImage(renderer.domElement, 0, 0); SHOP.thumbs[r.id] = cv; SHOP.urls[r.id] = cv.toDataURL('image/png'); c.dispose(); }
  if (G.booted) { renderer.setPixelRatio(spr); resize(); }
}
function photoCup(c, bg = '#a9cdb8') { // snapshot of a real cup you made, as a small JPEG
  const st = photoCup.st ||= (() => { const s = new THREE.Scene(); s.environment = G.scene.environment; s.environmentIntensity = .75; s.add(new THREE.HemisphereLight('#ffffff', '#e8cfae', 1.5)); const l = new THREE.DirectionalLight('#fff4e0', 2.4); l.position.set(1, 2, 2); s.add(l); return { s, cam: new THREE.PerspectiveCamera(24, 1, .01, 5) }; })(), { s, cam } = st, W = 320;
  const g = c.group, par = g.parent, pos = g.position.clone(), rot = g.rotation.y, sc = g.scale.x, spr = renderer.getPixelRatio(); g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.y = .35; s.add(g); const H = (c.cream ? .24 : .18) + (c.lid ? .1 : 0) + (c.size === 'L' ? .03 : 0); cam.position.set(0, H * .5 + .17, .34 + H * 1.28); cam.lookAt(0, H * .5 + .002, 0);
  renderer.setPixelRatio(1); renderer.setSize(W, W, false); renderer.setClearColor(0, 0); renderer.render(s, cam); const cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, W, W); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(W / 2, W * .5, W * .4, 0, TAU); x.fill(); x.fillStyle = 'rgba(60,40,20,.16)'; x.beginPath(); x.ellipse(W / 2, W * .865, W * .19, W * .03, 0, 0, TAU); x.fill(); x.drawImage(renderer.domElement, 0, 0);
  s.remove(g); g.position.copy(pos); g.rotation.y = rot; g.scale.setScalar(sc); par?.add(g); renderer.setPixelRatio(spr); resize(); return cv.toDataURL('image/jpeg', .82);
}
function menuAmbience(dt) { // a few guests wander through behind the menu
  G.ambT -= dt; if (G.ambT <= 0 && G.guests.length < 5) { G.ambT = 5; const g = new Guest({ type: 'counter' }); g.state = 'amb'; g.path = []; const w = pick(WAIT); if (Math.random() < .55 && g.toSeat()) { g.path.unshift({ x: P.hub[0], z: P.hub[1] }); const c = Cup.finished({ r: pick(openRecipes()).id, size: 'M' }); c.addLid(); c.carried = true; G.scene.add(c.group); G.cups.push(c); g.p.carry = c; } else g.go([P.inn, P.hub, w], () => { g.look(rand(-3, 3), 1); after(rand(5, 14), () => { if (!g.gone) g.leave(); }); }); g.p.group.position.set(P.inn[0], 0, P.inn[1]); }
}
function step(dt) {
  NET.live = NET.on && INPLAY.includes(G.mode); G.t += dt; const run = NET.live ? !NET.frozen : !G.paused; if (run) {
    runTimers(dt); if (INPLAY.includes(G.mode) && ME.p) ME.p.group.visible = false;
    if (G.mode === 'play' || uiMode()) { if (G.mode !== 'talk' || NET.on) updateDay(dt * easeT()); updateGuests(dt); Helper.update(dt); checkWish(); updateStations(dt); if (G.mode === 'shake') updateShake(dt); if (G.mode === 'top') updateTop(dt);  updatePlayer(dt); updatePour(dt); HAND.update(dt); if (G.mode === 'pipe') updatePipe(dt); if (G.mode === 'work') updateWork(dt); updateCups(dt); PL.hover = findHover(); }
    else { if (G.mode === 'menu') { menuAmbience(dt); G.menuT += dt; // three slow shots: finished drinks, the room, the bar
      const L = 13, n = Math.floor(G.menuT / L) % 3, f = (G.menuT % L) / L - .5, tall = innerWidth < innerHeight; $('#fade').style.opacity = clamp((Math.abs(f) - .46) / .04) * (G.menuT < 1 ? 0 : 1);
      const sh = [[[1.62 + f * .3, 1.3, -.92], [tall ? 1.44 : 1.7 + f * .08, 1.17, .1]], [[2.9 + f * .9, 1.75, .3], [-.7 + f * .8, 1.25, -6.2]], [[-2.2 + f * 1.2, 1.9, -5.4], [.2 + f * .6, 1.35, .8]]][n]; G.cine = { p: new V3(...sh[0]), l: new V3(...sh[1]), w: 1 }; } Helper.update(dt); ME.update(dt); if (G.mode === 'me') { MEUI.cam(); MEUI.update(); } for (const g of G.guests) g.update(dt); for (let i = G.guests.length - 1; i >= 0; i--) if (G.guests[i].gone) { G.guests[i].dispose(); G.guests.splice(i, 1); } updateStations(dt); HAND.g.visible = false; updateCups(dt); if (G.cine) { G.camera.position.lerp(G.cine.p, G.mode === 'menu' ? 1 : 1 - Math.exp(-3 * dt)); _m.lookAt(G.camera.position, G.cine.l, _up); _q2.setFromRotationMatrix(_m); G.camera.quaternion.slerp(_q2, G.mode === 'menu' ? 1 : 1 - Math.exp(-4 * dt)); if (Math.abs(G.camera.fov - 52) > .1) { G.camera.fov = damp(G.camera.fov, 52, 4, dt); G.camera.updateProjectionMatrix(); } } PL.hover = null; }
    if (['menu', 'card', 'summary', 'store'].includes(G.mode) && (G.warmT = (G.warmT || 0) + dt) > .3) { G.warmT = 0; warmSculpts(); }
    updateShop(dt); if (INPLAY.includes(G.mode)) updateFun(dt); FX.update(dt);
  }
  const h = PL.hover && !PL.hover.far && G.mode === 'play' && !G.pour ? PL.hover : null; if (h !== outl) { outl?.outl.forEach(m => m.visible = false); outl = h; h?.outl.forEach(m => m.visible = true); }
  UI.hud(dt); if (run) { Coach.update(dt); } AU.ambience(dt); NET.tick(dt); updateLabels(dt);
}
function draw() { // shadows refresh every second frame, which halves their cost
  const sm = renderer.shadowMap; sm.autoUpdate = false; draw.n = (draw.n || 0) + 1; if (G.manual || draw.n % (G.q === 'high' ? 2 : 3) === 0) sm.needsUpdate = true; composer ? composer.render() : renderer.render(G.scene, G.camera); }
let last = 0;
// Automatic graphics: start in the middle, step up only when frames are fast, step down within seconds when they are not
function tuneQuality(raw) {
  if (!document.hasFocus() || raw > .6) { G.qT = G.qN = 0; G.qW = false; return; } // a covered window crawls on any computer, so learn nothing from it
  G.qT += raw; G.qN++; if (G.qT < (G.qW ? 1.6 : 2.6) || G.qN < 4) return; const avg = G.qT / G.qN, warm = G.qW; G.qT = 0; G.qN = 0; G.qW = true; if (!warm || !['play', 'menu'].includes(G.mode)) return; // the first window includes shader set-up
  const auto = S.opt.quality === 'auto', to = q => { G.q = q; G.qW = false; S.opt.qstart = q; applyQuality(); Store.save(); };
  if (avg > 1 / 30) { if (auto && G.q !== 'low') { G.qmax = G.q === 'high' ? 'medium' : 'low'; if (G.qmax === 'low') S.opt.qdrop = (S.opt.qdrop || 0) + 1; to(G.qmax); } else if ((G.dyn || 1) > .7) { G.dyn = (G.dyn || 1) * .8; applyQuality(); G.qW = false; } }
  else if (auto && avg < 1 / 54 && G.mode === 'menu' && !G.qmax && !PL.touch) { if (G.q === 'medium') to('high'); else if (G.q === 'low' && (S.opt.qdrop || 0) < 3) to('medium'); }
}
const GUARD = 'petal-and-cloud-boot';
function crashGuard() { // if the last visit never got past its first seconds, start light
  try { if (localStorage.getItem(GUARD)) { G.qmax = 'low'; S.opt.qstart = 'low'; if (S.opt.quality === 'high') S.opt.quality = 'auto'; } localStorage.setItem(GUARD, '1'); setTimeout(() => localStorage.removeItem(GUARD), 12000); addEventListener('pagehide', () => localStorage.removeItem(GUARD)); } catch { /* storage unavailable */ }
  G.q = PL.touch && S.opt.qstart === 'high' ? 'medium' : S.opt.qstart || 'medium'; if (G.q === 'high') G.q = 'medium';
}
function loop(now) { requestAnimationFrame(loop); if (G.manual) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw || .016); if (document.hidden) return; PAD.update(dt); step(dt); draw(); tuneQuality(raw); }
const nextFrame = () => new Promise(r => setTimeout(r, 0));
async function boot() {
  const bar = $('#loading .bar i'), msg = $('#loadmsg'), prog = async (p, t) => { bar.style.width = p + '%'; if (t) msg.textContent = t; await nextFrame(); };
  Store.load(); Object.assign(AU.vol, { master: S.opt.master, music: S.opt.music, sfx: S.opt.sfx }); if (matchMedia('(prefers-reduced-motion: reduce)').matches && !S.started) S.opt.bob = false; if (matchMedia('(pointer: coarse)').matches) { PL.touch = true; document.body.classList.add('touch'); } crashGuard();
  applyAccess(); await prog(15); try { await Promise.race([Promise.all([document.fonts.load(`400 40px "Cherry Bomb One"`), document.fonts.load(`900 40px "Zen Maru Gothic"`, 'Petal花雲茶'), document.fonts.load(`700 40px "Zen Maru Gothic"`)]), new Promise(r => setTimeout(r, 3500))]); } catch { /* fallback fonts */ }
  await prog(30, 'Polishing the counter'); const cv = G.canvas = $('#c'); renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', alpha: true, preserveDrawingBuffer: false }); { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), n = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|basic render|software/i.test(n)) { G.q = 'low'; G.qmax = 'low'; } } renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = G.scene = new THREE.Scene(); G.camera = new THREE.PerspectiveCamera(S.opt.fov, 1, .03, 120); scene.add(G.camera); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42; scene.fog = new THREE.Fog('#ffeeda', 22, 75);
  makeThumbs(); await prog(50, 'Hanging the lanterns'); buildShop(scene); await prog(70, 'Filling the ice bin'); buildStations(scene); HAND.init(G.camera); FX.init(scene); applyQuality(); addEventListener('resize', resize); initInput(); NET.install(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); S.opt.quality = 'auto'; S.opt.qstart = 'low'; Store.save(); if (G.mode === 'play') pause(); $('#loadmsg').textContent = 'The graphics card stopped. Reload the page to continue on light graphics.'; const l = $('#loading'); l.style.opacity = 1; l.classList.add('on'); });
  reflectRoom(); $('#pausebtn').innerHTML = icon('pause'); $('#pausebtn').onclick = pause; $('#dancebtn').innerHTML = icon('note'); $('#dancebtn').onclick = startDance; $('#snapbtn').innerHTML = icon('cam'); $('#snapbtn').onclick = snapPhoto; $('#tb-next').onclick = () => cycleTicket(1); $('#tb-book').onclick = () => UI.openBook(true); document.addEventListener('visibilitychange', () => { G.qT = 0; G.qN = 0; if (document.hidden && INPLAY.includes(G.mode) && !G.paused) pause(); });
  await prog(88, 'Steeping the first pot'); G.booted = true; syncSig(); syncSeason(); applyStyle(); goMenu(); step(.016); renderer.compile(scene, G.camera); draw(); await prog(100); $('#loading').style.opacity = 0; setTimeout(() => $('#loading').classList.remove('on'), 600); NET.fromLink(); setTimeout(() => { if (G.mode === 'menu') UI.fresh(); }, 700); requestAnimationFrame(t => { last = t; loop(t); });
}
window.PetalCloud = { warmSculpts, NET, tuneQuality, applyQuality, Helper, WISHES, syncSeason, HAND, sculpt, Person, FX, PAD, Scrap, checkStickers, startEvent, stopEvent, spillAt, clean, Coach, syncSig, thumbFor, get renderer() { return renderer; }, ARTS, artScore, Pile, idealPile, WATER, Story, STORY, startDance, snapPhoto, startFlow, EVENTS, ME, MEUI, myLook, cleanLook, randomLook, PARTS, COLS, PRESETS, dressed, lookPic, DECOR: () => SHOP.decor, Robo, toggleUp, applyDecor, WORK, SUP, Jobs, Pals, PALS, Claw, heldItem, guide, startWork, endWork, backWork, dev: { handDown, handUp, endPipe, usualSpec, press, release, guide, submitPOS, shakeBeat, topDown, topUp, startCareer, setupDay, beginPlay, openShop, setTime, spec, Cup, Guest, topTarget, endDay, goMenu, applyDecor, takeCup, bindCup, newTicket, V3 }, G, S, PL, ST, UI, AU, SHOP, step, draw }; // handy in the console
boot().catch(e => { console.error(e); $('#loadmsg').textContent = 'The shop could not open: this browser may not support WebGL. ' + e.message; });
