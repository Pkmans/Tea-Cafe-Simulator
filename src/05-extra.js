/* ============================================================
   EXTRAS — signature drink, daily special, friendships
   ============================================================ */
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
const cleanName = s => s.replace(/[^\p{L}\p{N} '’!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18);

/* Cup prints and straws sold in the Style tab */
const PRINTS = { petals: ['Petals', 0], clouds: ['Clouds', 25], stripes: ['Awning stripe', 25], paws: ['Mochi paws', 30], stars: ['Night stars', 30] };
const STRAWS = { coral: ['Coral', '#ff8a6b', 0], mint: ['Mint', '#6fc3a8', 10], lemon: ['Lemon', '#ffd15c', 10], lilac: ['Lilac', '#b79be0', 10] };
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
