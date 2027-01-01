/* ============================================================
   SCRAPBOOK — stickers to collect, friends, drink photos
   ============================================================ */
const st = k => S.stat?.[k] || 0, bump = (k, n = 1) => { if (NET.guest) { NET.op('bump', k, n); return; } (S.stat ||= {})[k] = st(k) + n; checkStickers(); };
const STICKERS = [
  ['first', 'First sip', 'Serve your first drink', 'cup', '#a9cdb8', () => S.served >= 1],
  ['fifty', 'Regular haunt', 'Serve 50 drinks', 'cup', '#ffd98a', () => S.served >= 50],
  ['twohun', 'Street legend', 'Serve 200 drinks', 'bag', '#ff9f84', () => S.served >= 200],
  ['perf', 'Spotless', 'Earn 10 five-star reviews', 'star', '#ffd15c', () => S.perfect >= 10],
  ['streak', 'On a roll', 'Reach 8 perfect in a row', 'star', '#ff9f84', () => S.bestCombo >= 8],
  ['pretty', 'Food stylist', 'Earn 10 presentation bonuses', 'cream', '#f8b8c0', () => st('pretty') >= 10],
  ['brew', 'Tea whisperer', 'Lift 25 brews at the perfect moment', 'leaf', '#a9cdb8', () => st('brews') >= 25],
  ['shake', 'Good rhythm', 'Land 15 perfect shakes', 'shake', '#bcd3ea', () => st('shakes') >= 15],
  ['pair', 'Table for two', 'Finish 5 orders for two', 'heart', '#f8b8c0', () => st('pairs') >= 5],
  ['tidy', 'House proud', 'Clear 15 tables or spills', 'home', '#bcd3ea', () => st('tidy') >= 15],
  ['grade', 'Grade A', 'Pass a health inspection', 'heart', '#a9cdb8', () => st('inspect') >= 1],
  ['spark', 'Lights on', 'Fix a power cut in 10 seconds', 'clock', '#ffd98a', () => st('spark') >= 1],
  ['cat', 'Lap warmer', 'Pet Mochi 10 times', 'cat', '#ffcfa3', () => st('pets') >= 10],
  ['sig', 'Mad scientist', 'Sell 10 of your signature drink', 'drop', '#d9c4ec', () => (S.made.sig || 0) >= 10],
  ['menu', 'Whole board', 'Make every drink on the menu', 'book', '#cfe0a4', () => RECIPES.filter(r => !r.sig && !r.season).every(r => S.made[r.id])],
  ['friend', 'One of the family', 'Receive a gift from a regular', 'heart', '#ff9f84', () => Object.keys(S.gifts).length >= 1],
  ['friends', 'Everyone knows you', 'Receive all six gifts', 'heart', '#ffd15c', () => Object.keys(S.gifts).length >= 6],
  ['petal', 'In full bloom', 'Earn all three petals on 6 days', 'star', '#f8b8c0', () => Object.values(S.petals).filter(p => p >= 3).length >= 6],
  ['critic', 'Tough crowd', 'Get five stars from the critic', 'q', '#cbbfe0', () => st('critic') >= 1],
  ['rush', 'Rush hour hero', 'Score 1500 in Rush hour', 'clock', '#ffb59b', () => S.rush.best >= 1500],
  ['wish', 'Wish granted', 'Complete 5 daily wishes', 'star', '#a9cdb8', () => st('wish') >= 5],
  ['four', 'All four seasons', 'Sell every seasonal drink', 'leaf', '#ffd98a', () => SEASON_IDS.every(s => S.made[SEASONS[s].drink.id])],
  ['mei', 'Good boss', 'Hire Suki for the register', 'heart', '#bcd3ea', () => S.up.helper],
  ['art', 'Cream artist', 'Pipe 10 flawless shapes', 'cream', '#fff0cf', () => st('art') >= 10],
  ['groove', 'In the pocket', 'Shake 8 perfect grooves', 'shake', '#bcd3ea', () => st('grooves') >= 8],
  ['water', 'Whispering kettle', 'Hit the right temperature 15 times', 'drop', '#a9cdb8', () => st('water') >= 15],
  ['fine', 'Steady hands', 'Land 40 spot-on pours, blooms and pops', 'drop', '#ffd98a', () => st('fine') >= 40],
  ['usual', 'You remembered', 'Get 6 usuals right from memory', 'heart', '#ffcfa3', () => st('usual') >= 6],
  ['story', 'Good listener', "Finish one regular's story", 'talk', '#f8b8c0', () => st('stories') >= 1],
  ['stories', 'Part of the street', 'Finish all six stories', 'talk', '#ffd15c', () => st('stories') >= 6],
  ['coop', 'Two aprons', 'Finish a day with a friend', 'heart', '#bcd3ea', () => st('coop') >= 1],
  ['flow', 'Unstoppable', 'Get in the flow 3 times', 'star', '#ffd15c', () => st('flow') >= 3],
  ['duck', 'Duck friend', 'Feed the ducks 12 times', 'heart', '#ffe08a', () => st('ducks') >= 12],
  ['dance', 'Dance floor', 'Get the shop dancing 5 times', 'heart', '#d9c4ec', () => st('dance') >= 5],
  ['snap', 'Say cheese', 'Take 5 photos', 'star', '#bcd3ea', () => st('snaps') >= 5],
  ['pack', 'Bigger menu', 'Own all three ingredient packs', 'book', '#f8b8c0', () => S.up.pk_berry && S.up.pk_matcha && S.up.pk_star],
  ['boxes', 'Special delivery', 'Unpack 12 boxes', 'bag', '#e6c79c', () => st('boxes') >= 12],
  ['gentle', 'Handle with care', 'Unpack 3 fragile parcels without a chip', 'heart', '#ffd0c4', () => st('gentle') >= 3],
  ['throw', 'Special throws', 'Throw 3 boxes straight onto the bench', 'star', '#ffd98a', () => st('throws') >= 3],
  ['swish', 'Nothing but net', 'Throw 3 trash bags into the recycling', 'star', '#a9cdb8', () => st('swish') >= 3],
  ['bandit', 'Caught red-handed', 'Catch the raccoon', 'bag', '#cfcbd6', () => st('raccoon') >= 1],
  ['bandit2', 'Friends with Bandit', 'Catch the raccoon 3 times', 'heart', '#d9c4ec', () => st('raccoon') >= 3],
  ['green', 'Green fingers', 'Pick the jasmine 3 times', 'leaf', '#cfe0a4', () => st('harvest') >= 3],
  ['window', 'Crystal clear', 'Wash the window 3 times', 'home', '#bcd3ea', () => st('windows') >= 3],
  ['claw', 'Steady claw', 'Win 3 bears', 'heart', '#f8b8c0', () => st('claw') >= 3],
  ['pal6', 'Shelf life', 'Collect 6 tea pals', 'star', '#ffe08a', () => Pals.got() >= 6],
  ['pal12', 'The whole gang', 'Collect all 12 tea pals', 'star', '#ffcf5c', () => Pals.got() >= 12],
  ['gold', 'Golden Leaf', 'Win the festival award', 'leaf', '#ffcf5c', () => S.golden],
];
function checkStickers() { if (NET.guest) return; S.stick ||= {}; for (const [id, name, , ic, bg, ok] of STICKERS) if (!S.stick[id] && ok()) { S.stick[id] = 1; const now = performance.now(), at = Math.max(now, checkStickers.free || 0); checkStickers.free = at + 3600; setTimeout(() => { const e = document.createElement('div'); e.className = 'newst' + (INPLAY.includes(G.mode) && !PL.touch ? '' : ' hi'); e.innerHTML = `<i style="background:${bg}">${icon(ic)}</i><span>New sticker<b>${name}</b></span>`; document.body.append(e); AU.ready(); setTimeout(() => e.classList.add('out'), 3400); setTimeout(() => e.remove(), 3900); }, at - now); } }
function friendPic(n) { // little portrait photographed from the 3D character
  SHOP.pics ||= {}; if (SHOP.pics[n]) return SHOP.pics[n]; const { s, cam } = thumbFor.st, W = 220, spr = renderer.getPixelRatio(), p = new Person({ ...REGULARS.find(r => r.name === n).look }); p.mood = 'happy'; p.update(.01); p.group.rotation.y = .22; s.add(p.group); cam.position.set(0, 1.42, 3.2); cam.lookAt(0, 1.24, 0); renderer.setPixelRatio(1); renderer.setSize(W, W, false); renderer.setClearColor(0, 0); renderer.render(s, cam);
  const cv = document.createElement('canvas'); cv.width = cv.height = W; cv.getContext('2d').drawImage(renderer.domElement, 0, 0); p.dispose(); renderer.setPixelRatio(spr); resize(); return SHOP.pics[n] = cv.toDataURL();
}
const usualText = r => { const u = USUAL[r.name]; return `${SIZES[u[0]].name.toLowerCase()} ${u[2] ? u[2] + ' ' : ''}${RMAP[r.fav].name}, ${SWEET[r.sweet].toLowerCase()}, ${ICE[u[1]].toLowerCase()}`; };
function chapters(n) { const c = storyAt(n), a = S.story?.[n]?.a || [], Q = STORY[n]; if (!c) return ''; return `<div class="chs">${Q.ch.slice(0, c).map((h, i) => `<details><summary>${i + 1}. ${h.t}</summary>${(typeof h.l === 'function' ? h.l(a) : h.l).map(l => `<p>${l}</p>`).join('')}<p class="you">${h.q[a[i]]?.[0] || ''}</p><p>${h.q[a[i]]?.[1] || ''}</p></details>`).join('')}${c < 5 ? `<small>${5 - c} more ${5 - c === 1 ? 'chapter' : 'chapters'} to hear</small>` : `<small class="pk">${Q.perk[0]}: ${Q.perk[1].toLowerCase()}</small>`}</div>`; }
const Scrap = {
  tab: 'st',
  open() {
    const got = STICKERS.filter(s => S.stick?.[s[0]]).length, tabs = [['st', `Stickers ${got}/${STICKERS.length}`], ['fr', 'Friends'], ['pa', `Tea pals ${Pals.got()}/${PALS.length}`], ['al', `Photos ${S.album.length + (S.snaps?.length || 0)}`]];
    const body = { st: () => `<div class="stks">${STICKERS.map(([id, n, d, ic, bg]) => { const on = S.stick?.[id]; return `<div class="${on ? 'on' : ''}"><i style="background:${on ? bg : '#e4d8bd'}">${icon(ic)}</i><b>${n}</b><small>${d}</small></div>`; }).join('')}</div>`,
      fr: () => `<div class="frs">${REGULARS.map(r => { const f = FRIENDS[r.name], h = hearts(r.name), g = S.gifts[r.name]; return `<div><img alt="" src="${friendPic(r.name)}"><div><b>${r.name}</b><span class="hr">${'♥'.repeat(h)}<s>${'♥'.repeat(5 - h)}</s></span><p>${h ? `The usual: ${usualText(r)}.` : 'You have not met properly yet.'}</p><p class="g">${g ? `Gave you a ${f.gift.toLowerCase()}. ${f.note}` : h ? `${Math.max(1, 3 - h)} more great ${3 - h <= 1 ? 'cup' : 'cups'} and they will bring something.` : `Drops in from day ${r.day}.`}</p>${chapters(r.name)}</div></div>`; }).join('')}</div>`,
      pa: () => Pals.html(),
      al: () => S.album.length || S.snaps?.length ? `<div class="alb">${[...(S.snaps || [])].reverse().map((a, i) => `<div class="pola sn" style="transform:rotate(${[1.5, -2, 2, -1][i % 4]}deg)"><img alt="Shop photo" src="${a.img}">${/claude/.test(location.hostname) ? '' : `<a class="btn sm" download="petal-and-cloud.jpg" href="${a.img}">Save</a>`}</div>`).join('')}${[...S.album].reverse().map((a, i) => `<div class="pola" style="transform:rotate(${[-2, 1.5, -1, 2.2][i % 4]}deg)"><img alt="" src="${a.img}"><b>${esc(a.r)}</b>Day ${a.d}, for ${esc(a.n)}</div>`).join('')}</div>` : '<p class="lead">Your best cup of each day gets its photo here. You can also take your own: press T in the shop.</p>' }[this.tab]();
    UI.modal(`<div class="panel card x"><div class="top"><h2>Scrapbook</h2><button class="btn jade" data-x>Close</button></div><div class="tabs">${tabs.map(([k, l]) => `<button data-k="${k}" class="${k === this.tab ? 'on' : ''}">${l}</button>`).join('')}</div>${body}</div>`, m => m.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { this.tab = b.dataset.k; AU.click(); this.open(); $('#modal .panel').style.animation = 'none'; }));
  },
};
