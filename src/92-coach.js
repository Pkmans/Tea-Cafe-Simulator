/* ============================================================
   COACH — each tip shows once, the first time it is useful
   ============================================================ */
const K = (...k) => k.map(x => `<kbd>${x}</kbd>`).join(' ');
const useKey = () => PL.touch ? K('Tap') : K('Click'), holdKey = () => PL.touch ? K('Press and hold') : S.opt.toggle ? K('Click') : K('Hold click');
const TIPS = [
  { id: 'look', ic: 'leaf', when: () => G.day.phase === 'prep' && G.mode === 'play' && !G.held, done: () => !!G.held, t: 'Follow the orange marker', d: () => PL.touch ? 'Drag to look, use the stick to walk. Tap a station to use it.' : `${K('W', 'A', 'S', 'D')} to walk, mouse to look, ${K('Click')} to use what you aim at.` },
  { id: 'leaves', ic: 'leaf', when: () => G.held?.type === 'leaves', done: () => !G.held, t: 'Leaves in hand', d: () => `Aim at an empty brewer below the shelf and ${useKey()} to start it.` },
  { id: 'brew', ic: 'clock', when: () => G.brewers.some(b => b.state === 'brew'), done: () => !G.brewers.some(b => b.state === 'brew'), t: 'Watch the ring', d: () => `${useKey()} when it turns green. Early is weak, late is bitter.` },
  { id: 'reg', ic: 'bell', when: () => G.regQ[0]?.atSpot && G.mode === 'play', done: () => G.mode === 'pos', t: 'Someone is at the register', d: () => 'Go to the register to take the order. Kiosk guests order on their own.' },
  { id: 'pos', ic: 'kiosk', when: () => G.mode === 'pos', done: () => G.mode !== 'pos', t: 'Key in what they said', d: () => 'Getting it right the first time earns a small tip.' },
  { id: 'cup', ic: 'cup', when: () => G.tickets.length && !G.held && G.mode === 'play' && G.brewers.some(b => b.state === 'ready'), done: () => !!heldCup(), t: 'Start the drink', d: () => 'Take the cup size on the ticket. The list on the right ticks off as you go.' },
  { id: 'pour', ic: 'drop', when: () => heldCup() && PL.hover?.hold && G.mode === 'play', done: () => heldCup()?.teaAmt > .3, t: 'Pour to the line', d: () => `${holdKey()} and let go when the bar reaches green. A ring on the cup shows the same line.` },
  { id: 'shake', ic: 'shake', when: () => G.mode === 'shake', done: () => G.mode !== 'shake', t: 'Shake in time', d: () => `${useKey()} each time the orange ring meets the white one.` },
  { id: 'cream', ic: 'cream', when: () => heldCup()?.shaken && spec(heldCup()) && RMAP[spec(heldCup()).r].cream && !heldCup().cream, done: () => !!heldCup()?.cream, t: 'Turn around for the fun part', d: () => 'Cream, toppings and lids are on the front counter, facing your guests.' },
  { id: 'pecan', ic: 'top', when: () => G.mode === 'top' && G.tp?.id === 'pecan', done: () => G.mode !== 'top', t: 'Make it pretty', d: () => 'Space the pecans evenly around the peak for a presentation bonus.' },
  { id: 'sprinkle', ic: 'top', when: () => G.mode === 'top' && G.tp && G.tp.id !== 'pecan', done: () => G.mode !== 'top', t: 'Sprinkle all the way round', d: () => `${holdKey()} and circle the cream. Even coverage earns a presentation bonus.` },
  { id: 'two', ic: 'again', when: () => G.tickets.length > 1 && G.mode === 'play' && G.day.served > 1, done: () => false, t: 'Two orders at once', d: () => PL.touch ? 'Tap a ticket to switch. Wooden coasters hold cups while you brew.' : `${K('Q')} switches orders. Wooden coasters hold cups while you brew.` },
  { id: 'table', ic: 'heart', when: () => SHOP.tables.some(t => t.trash) && G.mode === 'play', done: () => !SHOP.tables.some(t => t.trash), t: 'Clear the tables', d: () => 'Guests leave cups behind. Walk round the left end of the bar to tidy up.' },
];
const Coach = {
  cur: null, t: 0, gap: 0,
  update(dt) {
    const el = $('#tip'); if (!S.opt.tips || G.rush || !['play', 'pos', 'top', 'shake'].includes(G.mode)) { if (this.cur) this.hide(); return; } this.gap -= dt;
    if (this.cur) { this.t += dt; if ((this.t > .5 && this.cur.done()) || this.t > 14) { this.hide(); this.gap = .5; } return; }
    if (this.gap > 0) return; const n = TIPS.find(t => !S.tips[t.id] && t.when()); if (!n) return; this.cur = n; this.t = 0; S.tips[n.id] = 1; el.innerHTML = `${icon(n.ic)}<div><b>${n.t}</b><p>${n.d()}</p></div>`; el.classList.add('on'); AU.tone(880, .12, { v: .05, type: 'triangle' });
  },
  hide() { this.cur = null; $('#tip').classList.remove('on'); },
};
