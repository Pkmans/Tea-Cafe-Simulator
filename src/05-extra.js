/* ============================================================
   EXTRAS — signature drink, daily special, friendships
   ============================================================ */
/* Co-op state. 96-coop.js fills in the rest; everything here is inert when playing alone */
const NET = { on: false, host: false, guest: false, live: false, frozen: null, scope: null, peer: null, peers: [], from: null, crew: () => 1, taken: () => false, who: () => null, op() {}, use() {}, busy: () => '', freeze() {}, tick() {}, install() {} };
const atPos = () => G.mode === 'pos' || !!NET.who(p => p.m === 'pos'), inTalk = () => G.mode === 'talk' || !!NET.who(p => p.m === 'talk');
const SIG_DAY = 5; // the lab opens once this day is reached
const SIG_RATIO = { strong: ['Strong', .62, .22], even: ['Balanced', .52, .30], milky: ['Milky', .38, .46] };
const SIG_BG = ['#f0b9a0', '#ffd98a', '#a9cdb8', '#bcd3ea', '#d9c4ec', '#f8b8c0'];
const SIG_NAMES = ['Paper Moon', 'Second Spring', 'Slow Sunday', 'Velvet Lantern', 'Harbour Fog', 'Little Comet', 'Garden Letter', 'Honey Alibi'];
const PAIRS = [['jasmine', 'pistachio', 'Jasmine loves pistachio'], ['jasmine', 'rose', 'Two flowers, one cup'], ['black', 'rose', 'Rose lifts black tea'], ['black', 'brown', 'Black tea and brown sugar, a classic'], ['oolong', 'osmanthus', 'Osmanthus on osmanthus'], ['oolong', 'jelly', 'Oolong and jelly slip down easily'], ['hojicha', 'dust', 'Double roast, very cosy'], ['hojicha', 'oat', 'Oat rounds off the smoke'], ['sesame', 'pecan', 'Nutty on nutty'], ['jasmine', 'pecan', 'Pecans warm up the jasmine'], ['black', 'pearls', 'Pearls want black tea']];
function sigAppeal(o) { // 1..5, with the reasons guests would give
  const has = new Set([o.tea, o.milk, o.syrup, o.addin, o.cream, o.top].filter(Boolean)), why = []; let v = 2; PAIRS.forEach(([a, b, t]) => { if (has.has(a) && has.has(b)) { v += .9; why.push(t); } }); if (o.cream) v += .4; if (o.top) v += .3; if (o.addin) v += .3;
  if (o.cream && !o.milk) { v -= .6; why.push('Cream over clear tea divides people'); } if (o.addin && o.cream && o.top) { v -= .4; why.push('A lot going on in one cup'); } if (o.ratio === 'milky' && o.tea === 'jasmine') { v -= .4; why.push('Jasmine gets lost in that much milk'); } return { v: Math.max(1, Math.min(5, Math.round(v))), why: why.slice(0, 2) };
}
function sigRecipe(o, id = 'sig') { const r = SIG_RATIO[o.ratio] || SIG_RATIO.even; return { id, name: o.name, zh: '特調', day: o.day || SIG_DAY, price: +(4.25 + (o.milk ? (o.milk === 'oat' ? 1 : .75) : 0) + (o.addin ? .75 : 0) + (o.cream ? 1 : 0) + (o.top ? .75 : 0) + (sigAppeal(o).v >= 4 ? .75 : 0)).toFixed(2), tea: o.tea, teaAmt: o.milk ? r[1] : .84, milk: o.milk, milkAmt: o.milk ? r[2] : 0, syrup: o.syrup, addin: o.addin, cream: o.cream, top: o.cream ? o.top : null, bg: o.bg, desc: 'Your own recipe.', sig: true }; }
function syncSig() { const i = RECIPES.findIndex(r => r.sig); if (i >= 0) RECIPES.splice(i, 1); delete RMAP.sig; if (S.sig) { const r = sigRecipe(S.sig); RECIPES.push(r); RMAP.sig = r; thumbFor(r); } }
PAIRS.push(['jasmine', 'berry', 'Strawberry and jasmine are best friends'], ['matcha', 'mochi', 'Matcha and mochi, of course'], ['matcha', 'berry', 'Pink and green, always a hit'], ['pea', 'honey', 'Honey warms up the blue'], ['pea', 'star', 'A night sky in a cup']);
// a thing from a pack needs the pack, anything else needs its day
const owned = o => o.pack ? !!S.up[o.pack] || !!G.free : true;
const cleanName = s => s.replace(/[^\p{L}\p{N} '’!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18);

/* Cup prints and straws sold in the Style tab */
const PRINTS = { petals: ['Petals', 0], clouds: ['Clouds', 25], stripes: ['Awning stripe', 25], paws: ['Mochi paws', 30], stars: ['Night stars', 30] };
const STRAWS = { coral: ['Coral', '#ff8a6b', 0], mint: ['Mint', '#6fc3a8', 10], lemon: ['Lemon', '#ffd15c', 10], lilac: ['Lilac', '#b79be0', 10] };
const HANDS = { porcelain: ['Porcelain', '#f8d9c2'], honey: ['Honey', '#efc19a'], amber: ['Amber', '#d79c6c'], chestnut: ['Chestnut', '#a8703f'], umber: ['Umber', '#7a4a2c'], ebony: ['Ebony', '#54331f'] };
const NAILS = { bare: ['Bare', null], coral: ['Coral', '#ff7a5c'], jade: ['Jade', '#4f9c86'], lilac: ['Lilac', '#b79be0'], gold: ['Gold', '#f2bf4a'] };
const shopName = () => S.shop || SHOP_NAME;
function applyStyle() { cupPrint(); cupPrint.t.redraw(drawPrint); Cup.strawMat?.color.set((STRAWS[S.straw] || STRAWS.coral)[1]); SHOP.decalTex?.redraw(); if (G.booted) { RECIPES.forEach(r => thumbFor(r)); drawMenus(); } }
/* Regulars: lines by friendship level, and the gift they bring at 3 hearts */
const FRIENDS = {
  'Auntie Lin': { gift: 'Teapot', note: 'Her mother brewed in this one for forty years.', lines: ['You remembered! Not too sweet, dear.', 'I told my whole mahjong table about you.', 'Sit down for a minute, you work too hard.'] },
  'Theo': { gift: 'Graduation cap', note: 'He passed. He says the tea did it.', lines: ['Still studying. Send caffeine.', 'Two exams left. Wish me luck.', 'I passed! Same cup as always, please.'] },
  'Mr. Abara': { gift: 'Brass clock', note: 'So neither of you is ever late again.', lines: ['Ah, you know my order already.', 'My meeting can wait for this.', 'I cancelled a call to be here.'] },
  'Juno': { gift: 'Skate deck', note: 'Retired after the best trick of the summer.', lines: ['Yo! Chewy please.', 'Landed a kickflip outside your door.', 'You are basically my sponsor now.'] },
  'Priya': { gift: 'Dried bouquet', note: 'From the whole night ward, with thanks.', lines: ['Hello again. Petals, please.', 'My patients ask what smells so good.', 'This is the best part of my night shift.'] },
  'Mei': { gift: 'Framed photo', note: 'Her most liked post ever. It is your cup.', lines: ['Back for more content. And tea.', 'Your cup got ten thousand likes.', 'No camera today. Just me and the tea.'] },
};
const FR_KEYS = Object.keys(FRIENDS), hearts = n => Math.min(5, S.friends?.[n] || 0);
/* Seasons: the career opens in spring, then the street changes every week */
const SEASONS = {
  spring: { name: 'Spring', leaf: ['#ffc9bf', '#ffb3a6', '#fff0ea'], fall: ['#ffd3cc', '#ffc2b8', '#ffffff'], drink: { id: 'petalrain', name: 'Petal Rain', zh: '花雨茉莉', price: 7.5, tea: 'jasmine', teaAmt: .50, milk: 'fresh', milkAmt: .30, syrup: 'cane', cream: 'cloud', top: 'rose', bg: '#ffd3cc', desc: 'Jasmine milk tea under cream and rose, only while the trees bloom.' } },
  summer: { name: 'Summer', leaf: ['#7dbb6c', '#5fa35c', '#a5d07f'], fall: ['#8fc77a'], drink: { id: 'sunfloat', name: 'Sun Float', zh: '夏日浮光', price: 6.75, tea: 'oolong', teaAmt: .84, milk: null, milkAmt: 0, syrup: 'cane', cream: 'cloud', top: 'osmanthus', bg: '#ffe08a', desc: 'Clear iced oolong with a cloud floating on top. No milk.' } },
  autumn: { name: 'Autumn', leaf: ['#f0a043', '#e07a35', '#f7c565'], fall: ['#f0a043', '#d9622e', '#f7c565'], drink: { id: 'maple', name: 'Falling Leaf', zh: '落葉焙茶', price: 7.75, tea: 'black', teaAmt: .50, milk: 'fresh', milkAmt: .30, syrup: 'brown', cream: 'cloud', top: 'pecan', bg: '#f2c08a', desc: 'Black milk tea, brown sugar, cream and toasted pecans.' } },
  winter: { name: 'Winter', leaf: ['#ffffff', '#eaf3f8', '#ffffff'], fall: ['#ffffff'], drink: { id: 'snowlamp', name: 'Snow Lamp', zh: '雪夜暖燈', price: 7.75, tea: 'black', teaAmt: .42, milk: 'fresh', milkAmt: .38, syrup: 'brown', addin: 'pearls', cream: 'cloud', top: null, bg: '#cfe3ee', desc: 'Milky black tea, warm pearls and a snowdrift of cream.' } },
};
const SEASON_IDS = Object.keys(SEASONS), seasonNow = () => S.opt.season !== 'auto' && SEASONS[S.opt.season] ? S.opt.season : (G.day.n || 1) <= 12 ? 'spring' : SEASON_IDS[(1 + Math.floor((G.day.n - 13) / 7)) % 4];
function syncSeason() {
  const id = seasonNow(), q = SEASONS[id]; if (G.season === id) return; G.season = id; const i = RECIPES.findIndex(r => r.season); if (i >= 0) RECIPES.splice(i, 1); const r = { addin: null, ...q.drink, season: id, day: 6 }; RECIPES.push(r); thumbFor(r); applySeason(id);
}
