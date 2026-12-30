/* ============================================================
   GAMEPAD — sticks to walk and look, A to use, a cursor in menus
   ============================================================ */
const PAD = {
  was: [], on: false,
  update(dt) {
    let g = null; try { g = [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.axes.length >= 2); } catch { return; } if (!g) { if (this.on) { this.on = false; document.body.classList.remove('pad'); PL.joy.x = PL.joy.y = 0; } return; }
    const ax = i => { const v = g.axes[i] || 0; return Math.abs(v) < .16 ? 0 : v; }, dn = i => !!g.buttons[i]?.pressed, hit = i => dn(i) && !this.was[i], up = i => !dn(i) && this.was[i]; const any = g.buttons.some(b => b.pressed) || [0, 1, 2, 3].some(ax);
    if (!this.on && any) { this.on = true; document.body.classList.add('pad'); AU.init(); CUR.x = innerWidth / 2; CUR.y = innerHeight / 2; } if (!this.on) return;
    const panel = G.paused || !['play', 'pos', 'top', 'shake'].includes(G.mode) || $('#modal').classList.contains('on'), cursor = panel || G.mode === 'pos' || G.mode === 'top'; document.body.classList.toggle('padcur', cursor && G.mode !== 'top' || panel);
    if (cursor) { PL.joy.x = PL.joy.y = 0; if (ax(0) || ax(1)) moveCursor(ax(0) * dt * 900, ax(1) * dt * 900); if (ax(3)) document.elementFromPoint(CUR.x, CUR.y)?.closest('.panel,.list,.side')?.scrollBy(0, ax(3) * dt * 900); if (hit(0)) { const b = document.elementFromPoint(CUR.x, CUR.y)?.closest('button,input'); if (b) b.click(); else if (G.mode === 'top' && !panel) topDown(); } if (up(0)) topUp(); }
    else { PL.joy.x = ax(0); PL.joy.y = ax(1); if (G.mode === 'play' && !G.pour) { PL.yaw -= ax(2) * dt * 2.7 * S.opt.sens; PL.pitch = clamp(PL.pitch - ax(3) * dt * 1.9 * S.opt.sens * (S.opt.invert ? -1 : 1), -1.3, 1.25); } if (hit(0)) G.mode === 'shake' ? shakeBeat() : press(); if (up(0)) release(); if (hit(2) || hit(5)) cycleTicket(1); if (hit(4)) cycleTicket(-1); if (hit(3)) UI.openBook(true); PL.keys.shift = dn(10) || dn(7); }
    if (hit(1)) { if (UI.closeTop()) { /* closed a panel */ } else if (G.paused) resume(); else if (G.mode === 'pos') endPOS(); else if (G.mode === 'top') endTop(); } if (hit(9) && ['play', 'pos', 'top', 'shake'].includes(G.mode)) G.paused ? resume() : pause(); this.was = g.buttons.map(b => b.pressed);
  },
};
