/* ============================================================
   COACH — each tip shows once, the first time it is useful
   ============================================================ */
const K = (...k) => k.map(x => `<kbd>${x}</kbd>`).join(' ');
const useKey = () => PL.touch ? K('Tap') : K('Click'), holdKey = () => PL.touch ? K('Press and hold') : S.opt.toggle ? K('Click') : K('Hold click');
const TIPS = [
  { id: 'look', ic: 'leaf', when: () => G.day.phase === 'prep' && G.mode === 'play' && !G.held, done: () => !!G.held, t: 'Follow the orange marker', d: () => PL.touch ? 'Drag to look, use the stick to walk. Tap a station to use it.' : `${K('W', 'A', 'S', 'D')} to walk, mouse to look, ${K('Click')} to use what you aim at.` },
  { id: 'leaves', ic: 'leaf', when: () => G.held?.type === 'leaves', done: () => !G.held, t: 'Leaves in hand', d: () => `Aim at an empty brewer below the shelf and ${useKey()} to start it.` },
  { id: 'lift', ic: 'drop', when: () => G.wk?.k === 'brew' && G.wk.s === 'heat', done: () => G.wk?.s !== 'heat', t: 'Watch the dial', d: () => `${useKey()} the kettle to lift it off the flame while the needle is in the green. Every tea likes its own temperature.` },
  { id: 'bloom', ic: 'leaf', when: () => G.wk?.k === 'brew' && G.wk.s === 'pour', done: () => G.wk?.s !== 'pour', t: 'Wet every leaf', d: () => `${holdKey()} and swirl over the basket. A full bloom fills an extra cup.` },
  { id: 'tap', ic: 'drop', when: () => G.wk?.k === 'tea', done: () => G.wk?.k !== 'tea', t: 'Pull the tap', d: () => `${holdKey()} and drag down. Further pours faster, so ease off near the ring on the cup.` },
  { id: 'bottle', ic: 'milk', when: () => G.wk?.k === 'milk', done: () => G.wk?.k !== 'milk', t: 'Tip the bottle', d: () => `${holdKey()} and drag toward the cup. Let go to stand it back up.` },
  { id: 'pump', ic: 'drop', when: () => G.wk?.k === 'pump', done: () => G.wk?.k !== 'pump', t: 'Work the pump', d: () => `${holdKey()} and push all the way down, then let it rise for the next one.` },
  { id: 'scoop', ic: 'ice', when: () => G.wk?.k === 'scoop', done: () => G.wk?.k !== 'scoop', t: 'Dig, carry, tip', d: () => `${holdKey()} over the bin to fill the scoop, move over the cup and let go.` },
  { id: 'lever', ic: 'lid', when: () => G.wk?.k === 'lid' && G.wk.s === 'lever', done: () => G.wk?.s !== 'lever', t: 'Pull the big lever', d: () => `${holdKey()} and drag all the way down until it clunks.` },
  { id: 'straw', ic: 'lid', when: () => G.wk?.s === 'straw', done: () => G.wk?.s !== 'straw', t: 'Now the straw', d: () => `${useKey()} as it swings over the middle. A dead centre pop is worth a little extra.` },
  { id: 'brew', ic: 'clock', when: () => G.mode === 'play' && G.brewers.some(b => b.state === 'brew'), done: () => !G.brewers.some(b => b.state === 'brew'), t: 'Watch the ring', d: () => `${useKey()} when it turns green. Early in the green is light, late in the green is strong.` },
  { id: 'reg', ic: 'bell', when: () => G.regQ[0]?.atSpot && G.mode === 'play', done: () => G.mode === 'pos', t: 'Someone is at the register', d: () => 'Go to the register to take the order. Kiosk guests order on their own.' },
  { id: 'pos', ic: 'kiosk', when: () => G.mode === 'pos', done: () => G.mode !== 'pos', t: 'Key in what they said', d: () => 'Getting it right the first time earns a small tip.' },
  { id: 'cup', ic: 'cup', when: () => G.tickets.length && !G.held && G.mode === 'play' && G.brewers.some(b => b.state === 'ready'), done: () => !!heldCup(), t: 'Start the drink', d: () => 'Take the cup size on the ticket. The list on the right ticks off as you go.' },
  { id: 'pour', ic: 'drop', when: () => !handsOn() && heldCup() && PL.hover?.hold && G.mode === 'play', done: () => heldCup()?.teaAmt > .3, t: 'Pour to the line', d: () => `${holdKey()} and let go when the bar reaches green. A ring on the cup shows the same line.` },
  { id: 'shake', ic: 'shake', when: () => G.mode === 'shake', done: () => G.mode !== 'shake', t: 'Shake in time', d: () => `${useKey()} as each dot reaches the circle. Every drink has its own beat.` },
  { id: 'cream', ic: 'cream', when: () => heldCup()?.shaken && spec(heldCup()) && RMAP[spec(heldCup()).r].cream && !heldCup().cream, done: () => !!heldCup()?.cream, t: 'Turn around for the fun part', d: () => 'Cream, toppings and lids are on the front counter, facing your guests.' },
  { id: 'pipe', ic: 'cream', when: () => G.mode === 'pipe', done: () => G.pp?.end || G.mode !== 'pipe', t: 'Pipe it by hand', d: () => `${PL.touch ? K('Press and drag') : K('Hold click')} and follow the dot around. Slow circles build a tall peak.` },
  { id: 'str', ic: 'leaf', when: () => activeTicket()?.spec.str && G.mode === 'play', done: () => false, t: 'They like it a certain way', d: () => 'Light or strong tea is a request, not a rule. Match it with the right pot for an extra $1.' },
  { id: 'usual', ic: 'heart', when: () => G.mode === 'pos' && G.pos?.usual, done: () => G.mode !== 'pos', t: 'Do you remember?', d: () => 'Key in their usual from memory for a bigger tip. You can always ask.' },
  { id: 'chat', ic: 'talk', when: () => G.chat?.spot && G.mode === 'play', done: () => G.mode === 'talk' || !G.chat, t: 'A regular wants a word', d: () => 'Aim at them and talk. The shop waits for you.' },
  { id: 'pecan', ic: 'top', when: () => G.mode === 'top' && G.tp?.id === 'pecan', done: () => G.mode !== 'top', t: 'Make it pretty', d: () => 'Space the pecans evenly around the peak for a presentation bonus.' },
  { id: 'sprinkle', ic: 'top', when: () => G.mode === 'top' && G.tp && G.tp.id !== 'pecan', done: () => G.mode !== 'top', t: 'Sprinkle all the way round', d: () => `${holdKey()} and shake it around. The more you shake, the more falls. Even coverage earns a presentation bonus.` },
  { id: 'box', ic: 'bag', when: () => SUP.box.some(b => b.on && b.st === 0) && G.mode === 'play' && !heldItem(), done: () => !!heldItem(), t: 'A delivery!', d: () => 'Walk round the left end of the bar and pick up the boxes by the door. Fresh tea is inside.' },
  { id: 'carry', ic: 'bag', when: () => heldItem() && heldItem().kind !== 'bag', done: () => !heldItem(), t: 'Carry it or throw it', d: () => `Take it to the bench behind the bar, or ${useKey()} to throw it over the counter. Go easy on the fragile ones.` },
  { id: 'cut', ic: 'bag', when: () => G.wk?.k === 'parcel', done: () => G.wk?.k !== 'parcel' || G.wk.s === 'take', t: 'Slice it open', d: () => `Follow the white arrows. Hold ${PL.touch ? 'your finger' : 'the left mouse button'} on the tape and slide right, then ${PL.touch ? 'tap' : 'click'} to open the flaps and take things out.` },
  { id: 'tin', ic: 'leaf', when: () => usesLeaf() && TEA_IDS.some(id => unlocked(TEAS[id]) && leafOf(id) < 2) && G.mode === 'play', done: () => false, t: 'Running low on tea', d: () => 'Every brew uses up leaves. New tins come with the morning van, or tap an empty tin for an express order.' },
  { id: 'cook', ic: 'pearl', when: () => G.wk?.k === 'cook', done: () => G.wk?.k !== 'cook', t: 'Keep them moving', d: () => `${holdKey()} and stir in circles. Stop too long and the pearls stick.` },
  { id: 'garden', ic: 'leaf', when: () => G.day.n >= 3 && !G.rush && G.mode === 'play' && !this_g().w && this_g().g < 3 && G.day.phase === 'prep' && !SUP.loose() && G.brewers.some(b => b.state === 'ready'), done: () => this_g().w, t: 'The window box', d: () => 'Water the jasmine by the front window once a day. When it blooms, pick it for better tips.' },
  { id: 'rac', ic: 'bag', when: () => G.ev?.id === 'raccoon' && !Jobs.rac?.gift, done: () => !Jobs.rac || Jobs.rac.s >= 2, t: 'Stop that raccoon', d: () => `Get close and ${useKey()} him. You can reach over the counter as he runs past.` },
  { id: 'trash', ic: 'bag', when: () => SUP.trash >= 10 && G.mode === 'play', done: () => SUP.trash < 10, t: 'The bin is full', d: () => 'Take the bag from the counter bin to the recycling by the door. A long throw that goes in pays extra.' },
  { id: 'fun', ic: 'heart', when: () => G.mode === 'play' && G.day.served > 2 && G.tickets.length < 2, done: () => G.danceT > 0, t: 'Have a little fun', d: () => PL.touch ? 'The note button makes you dance, the camera takes a photo.' : `${K('F')} to dance with your guests, ${K('T')} to take a photo.` },
  { id: 'ducks', ic: 'heart', when: () => G.ev?.id === 'ducks', done: () => G.fed > 0, t: 'Ducks!', d: () => 'Walk up to them and feed all six for a bonus.' },
  { id: 'two', ic: 'again', when: () => G.tickets.length > 1 && G.mode === 'play' && G.day.served > 1, done: () => false, t: 'Two orders at once', d: () => PL.touch ? 'Tap a ticket to switch. Wooden coasters hold cups while you brew.' : `${K('Q')} switches orders. Wooden coasters hold cups while you brew.` },
  { id: 'table', ic: 'heart', when: () => SHOP.tables.some(t => t.trash) && G.mode === 'play', done: () => !SHOP.tables.some(t => t.trash), t: 'Clear the tables', d: () => 'Guests leave cups behind. Walk round the left end of the bar to tidy up.' },
];
const Coach = {
  cur: null, t: 0, gap: 0,
  update(dt) {
    const el = $('#tip'); if (!S.opt.tips || G.rush || !INPLAY.includes(G.mode)) { if (this.cur) this.hide(); return; } this.gap -= dt;
    if (this.cur) { this.t += dt; if ((this.t > .5 && this.cur.done()) || this.t > 14) { this.hide(); this.gap = .5; } return; }
    if (this.gap > 0) return; const n = TIPS.find(t => !S.tips[t.id] && t.when()); if (!n) return; this.cur = n; this.t = 0; S.tips[n.id] = 1; el.innerHTML = `${icon(n.ic)}<div><b>${n.t}</b><p>${n.d()}</p></div>`; el.classList.add('on'); AU.tone(880, .12, { v: .05, type: 'triangle' });
  },
  hide() { this.cur = null; $('#tip').classList.remove('on'); },
};
