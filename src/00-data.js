/* ============================================================
   DATA — teas, recipes, customers, days, upgrades
   Edit this section to re-balance the game or add drinks.
   ============================================================ */
const SHOP_NAME = 'Petal & Cloud', SHOP_ZH = '花雲茶';

// brew = seconds until the perfect window opens (window lasts BREW_WINDOW)
const BREW_WINDOW = 3.5, POT_CUPS = 4;
const TEAS = {
  jasmine:  { name: 'Jasmine green',    short: 'Jasmine',  color: '#d8c462', milk: '#f0e4b6', leaf: '#6f8a4a', brew: 7,  day: 1 },
  black:    { name: 'Ruby black',       short: 'Ruby',     color: '#a3401d', milk: '#cf9364', leaf: '#3d2018', brew: 9,  day: 2 },
  oolong:   { name: 'Osmanthus oolong', short: 'Oolong',   color: '#d8892f', milk: '#e6b77e', leaf: '#5d5a34', brew: 8,  day: 3 },
  hojicha:  { name: 'Roasted hojicha',  short: 'Hojicha',  color: '#7d4324', milk: '#b98660', leaf: '#5b3320', brew: 10, day: 8 },
};
const MILKS = {
  fresh: { name: 'Fresh milk', color: '#fffaf0', day: 1 },
  oat:   { name: 'Oat milk',   color: '#f1e2c6', day: 6 },
};
const SYRUPS = {
  cane:  { name: 'Cane syrup',  color: '#f0b445', day: 1 },
  brown: { name: 'Brown sugar', color: '#5a2c14', day: 4 },
};
const ADDINS = {
  pearls: { name: 'Tapioca pearls',  color: '#2a1510', day: 4 },
  jelly:  { name: 'Osmanthus jelly', color: '#f2b63a', day: 9 },
};
const CREAMS = {
  cloud:     { name: 'Cloud cream',     color: '#fffaf0', day: 1 },
  pistachio: { name: 'Pistachio cream', color: '#cfe0a4', day: 6 },
  sesame:    { name: 'Sesame cream',    color: '#a9a3a3', day: 10 },
};
// place = dropped one by one; sprinkle = held and scattered
const TOPS = {
  pecan:     { name: 'Pecans',         one: 'pecan', mode: 'place',    n: 3,  color: '#9a5a2e', day: 1 },
  osmanthus: { name: 'Osmanthus',      one: 'osmanthus', mode: 'sprinkle', n: 26, color: '#ffb52e', day: 3 },
  rose:      { name: 'Rose petals',    one: 'rose', mode: 'sprinkle', n: 18, color: '#ef6f86', day: 5 },
  crumb:     { name: 'Pistachio crumb',one: 'crumb', mode: 'sprinkle', n: 30, color: '#86a845', day: 6 },
  dust:      { name: 'Hojicha dust',   one: 'dust', mode: 'sprinkle', n: 34, color: '#8d5230', day: 8 },
};
const SWEET = ['No sugar', 'Light sweet', 'Half sweet', 'Full sweet'];
const ICE = ['No ice', 'Less ice', 'Regular ice'];
const SIZES = { M: { name: 'Medium', add: 0 }, L: { name: 'Large', add: 1.5 } };

const RECIPES = [
  { id: 'snow',     name: 'First Snow',        zh: '初雪茉莉', day: 1, price: 5.0, tea: 'jasmine', teaAmt: .55, milk: 'fresh', milkAmt: .30, syrup: 'cane', cream: null, top: null, bg: '#bcd8c4', desc: 'Jasmine green tea with cold fresh milk. Clean and simple.' },
  { id: 'cloud',    name: 'Jasmine Cloud',     zh: '雲上茉莉', day: 1, price: 6.5, tea: 'jasmine', teaAmt: .52, milk: 'fresh', milkAmt: .28, syrup: 'cane', cream: 'cloud', top: 'pecan', bg: '#a9cdb8', desc: 'The house signature. Jasmine milk tea, piped cream, toasted pecans.' },
  { id: 'ruby',     name: 'Ruby Pecan',        zh: '紅玉胡桃', day: 2, price: 6.75, tea: 'black', teaAmt: .55, milk: 'fresh', milkAmt: .25, syrup: 'cane', cream: 'cloud', top: 'pecan', bg: '#f0b9a0', desc: 'Malty black milk tea under cream and pecans.' },
  { id: 'osman',    name: 'Osmanthus Drift',   zh: '桂花烏龍', day: 3, price: 7.0, tea: 'oolong', teaAmt: .55, milk: 'fresh', milkAmt: .25, syrup: 'cane', cream: 'cloud', top: 'osmanthus', bg: '#ffd98a', desc: 'Floral oolong milk tea with a golden osmanthus shower.' },
  { id: 'moon',     name: 'Brown Sugar Moon',  zh: '黑糖月珠', day: 4, price: 6.5, tea: 'black', teaAmt: .35, milk: 'fresh', milkAmt: .48, syrup: 'brown', addin: 'pearls', cream: null, top: null, bg: '#d9b38c', desc: 'Milk-heavy black tea, brown sugar and warm pearls.' },
  { id: 'rose',     name: 'Rose Lantern',      zh: '玫瑰燈影', day: 5, price: 7.25, tea: 'black', teaAmt: .50, milk: 'fresh', milkAmt: .30, syrup: 'cane', cream: 'cloud', top: 'rose', bg: '#f8b8c0', desc: 'Black milk tea with cream and a scatter of rose petals.' },
  { id: 'garden',   name: 'Pistachio Garden',  zh: '開心花園', day: 6, price: 7.75, tea: 'jasmine', teaAmt: .48, milk: 'oat', milkAmt: .32, syrup: 'cane', cream: 'pistachio', top: 'crumb', bg: '#cfe0a4', desc: 'Jasmine and oat milk under pistachio cream and crumb.' },
  { id: 'ember',    name: 'Hojicha Ember',     zh: '焙茶餘燼', day: 8, price: 7.5, tea: 'hojicha', teaAmt: .52, milk: 'oat', milkAmt: .28, syrup: 'cane', cream: 'cloud', top: 'dust', bg: '#dcb596', desc: 'Smoky roasted tea with oat milk, cream and hojicha dust.' },
  { id: 'pond',     name: 'Golden Pond',       zh: '金塘烏龍', day: 9, price: 5.75, tea: 'oolong', teaAmt: .84, milk: null, milkAmt: 0, syrup: 'cane', addin: 'jelly', cream: null, top: null, bg: '#ffcf70', desc: 'Clear osmanthus oolong over soft golden jelly. No milk.' },
  { id: 'midnight', name: 'Midnight Sesame',   zh: '子夜芝麻', day: 10, price: 8.0, tea: 'black', teaAmt: .50, milk: 'fresh', milkAmt: .30, syrup: 'brown', cream: 'sesame', top: 'pecan', bg: '#bdb7c4', desc: 'Black milk tea, brown sugar, sesame cream, pecans.' },
];
const RMAP = Object.fromEntries(RECIPES.map(r => [r.id, r]));
const topTarget = s => { const r = RMAP[s.r]; if (!r.top) return 0; const n = TOPS[r.top].n; return s.extra ? (TOPS[r.top].mode === 'place' ? 5 : Math.round(n * 1.7)) : n; };
const specPrice = s => RMAP[s.r].price + (G.day.feat === s.r ? 1 : 0) + SIZES[s.size].add + (s.extra ? .75 : 0);

const NAMES = ['Aiko','Ben','Carmen','Dev','Elif','Farah','Gus','Hana','Ivo','Jun','Kofi','Lena','Mateo','Nadia','Omar','Pia','Quinn','Rosa','Sami','Tess','Uma','Victor','Wren','Ximena','Yusuf','Zoe','Anya','Bao','Chloe','Diego','Emi','Felix'];
// Regulars keep the same look and favourite drink every visit
const REGULARS = [
  { name: 'Auntie Lin', day: 1, fav: 'cloud', sweet: 1, look: { hair: 'bun', hairC: '#b9b4ae', skin: '#f1c9a5', top: '#a63d48', wear: 'sweater', bottom: '#4a3b46', glasses: 1, shoe: '#6b4a35' }, hi: 'Hello dear, not too sweet for me.' },
  { name: 'Theo', day: 2, fav: 'ruby', sweet: 3, look: { hair: 'messy', hairC: '#4b2e1f', skin: '#e8b48c', top: '#3d6fa5', wear: 'hoodie', bottom: '#39404f', phones: 1 }, hi: 'Exam week. Please make it strong.' },
  { name: 'Mr. Abara', day: 3, fav: 'osman', sweet: 0, look: { hair: 'short', hairC: '#1f1814', skin: '#7a4a2c', top: '#e9e4da', wear: 'shirt', shoe: '#39302c', bottom: '#2f3a4d', glasses: 1, tie: '#c24b3a' }, hi: 'Between meetings, so quick as you can.' },
  { name: 'Juno', day: 4, fav: 'moon', sweet: 3, look: { hair: 'cap', hairC: '#7c3f8c', capC: '#ff8a6b', skin: '#c98e62', top: '#5f8f86', under: '#ffd15c', wear: 'overalls', bottom: '#3f5b57', shoe: '#e87864' }, hi: 'The usual! Extra chewy day today.' },
  { name: 'Priya', day: 5, fav: 'rose', sweet: 2, look: { hair: 'long', hairC: '#1d1412', skin: '#b87a4e', top: '#5bb3a6', wear: 'shirt', sleeve: false, bottom: '#4a9c90' }, hi: 'Just off a night shift. I need petals.' },
  { name: 'Mei', day: 6, fav: 'garden', sweet: 1, look: { hair: 'bob', hairC: '#23181a', skin: '#f6d3b3', top: '#fff1e6', under: '#f7b6c2', wear: 'jacket', bottom: '#f7b6c2', skirt: 1 }, hi: 'My followers voted for this one.' },
];
const ASK = [
  o => `Hi! Can I get a ${o.size} ${o.name}, ${o.sweet}, ${o.ice}${o.extra}?`,
  o => `One ${o.name} please. ${cap(o.size)}, ${o.sweet} and ${o.ice}${o.extra}.`,
  o => `I'd love a ${o.name}! ${cap(o.size)} size, ${o.ice}, ${o.sweet}${o.extra}.`,
  o => `Could you do a ${o.size} ${o.name} with ${o.ice}? ${cap(o.sweet)}${o.extra}. Thanks!`,
];
const cap = s => s[0].toUpperCase() + s.slice(1);
const PRAISE = ['Drank it before I reached the corner.', 'My mug at home is jealous.', 'Sweet, cold, floral. No notes.', 'I came for one and left planning tomorrow.', 'You can taste that someone cared.', 'Quiet corner, perfect cup, good day.','That first sip through the cream. Wow.', 'The tea still tastes like flowers.', 'Prettiest cup on the street.', 'I walked past two other shops for this.', 'Perfect balance. I am coming back tomorrow.', 'I did not share. Not even a sip.', 'The cream held its shape all the way home.'];
const MEH = ['Pretty good. A little off from last time.', 'Nice shop, decent cup.', 'Solid, could be neater.', 'Good tea, but not quite what I pictured.'];

/* Day plan. ev: 'rain' | 'rush' | 'critic' | 'festival' */
const DAYS = {
  1:  { title: 'Opening day',        note: 'Your first shift. Follow the marker, it always points at the next step.', n: 6,  goal: { serve: 5,  earn: 40,  stars: 3.5 } },
  2:  { title: 'Word gets around',   note: 'Ruby black tea arrived this morning. Brew a pot before you open.', n: 8,  goal: { serve: 7,  earn: 60,  stars: 3.8 } },
  3:  { title: 'Osmanthus season',   note: 'Sprinkle osmanthus by holding and moving over the cream.', n: 9,  goal: { serve: 8,  earn: 75,  stars: 4 } },
  4:  { title: 'Rain on the awning', note: 'Rainy days mean less ice and more people hiding inside.', n: 10, ev: 'rain', goal: { serve: 9,  earn: 85,  stars: 4 } },
  5:  { title: 'Delivery riders',    note: 'Riders in helmets order ahead and hate waiting. They tip well.', n: 11, goal: { serve: 10, earn: 100, stars: 4 } },
  6:  { title: 'Going green',        note: 'Oat milk, pistachio cream and crumb are ready at their stations.', n: 12, goal: { serve: 10, earn: 110, stars: 4.1 } },
  7:  { title: 'Weekend rush',       note: 'Two big waves today: lunch, and late afternoon. Keep pots full.', n: 15, ev: 'rush', goal: { serve: 10, earn: 115, stars: 4 } },
  8:  { title: 'Smoke and cream',    note: 'Hojicha takes longest to brew. Start it early.', n: 13, goal: { serve: 10, earn: 120, stars: 4.1 } },
  9:  { title: 'The critic',         note: 'A tea critic visits today in a dark hat. One great cup is worth a lot.', n: 14, ev: 'critic', goal: { serve: 10, earn: 125, stars: 4.2 } },
  10: { title: 'After dark',         note: 'Midnight Sesame joins the menu. The full board is open.', n: 14, goal: { serve: 11, earn: 130, stars: 4.2 } },
  11: { title: 'Storm warning',      note: 'Heavy rain, and everyone wants something warm-ish.', n: 15, ev: 'rain', goal: { serve: 11, earn: 135, stars: 4.2 } },
  12: { title: 'Lantern festival',   note: 'The whole street is out tonight. Keep the shop at 4 stars to earn the Golden Leaf.', n: 17, ev: 'festival', goal: { serve: 12, earn: 150, stars: 4.2 } },
};
const LAST_DAY = 12;
function dayCfg(n) {
  const base = DAYS[n] || { title: ['Busy street', 'Sunny spell', 'Neighbourhood favourite', 'Full house'][n % 4], note: 'The Golden Leaf hangs on the wall. Keep it shining.', n: Math.min(21, 16 + Math.floor((n - 12) / 2)), ev: [null, 'rain', 'rush', 'critic', null, 'festival'][n % 6], goal: { serve: Math.min(17, 11 + Math.floor((n - 12) / 2)), earn: 145 + (n - 12) * 4, stars: 4.3 } };
  return { ...base, day: n, rent: Math.round(8 + n * 3.5), length: n === 1 ? 230 : 270 };
}

const UPGRADES = [
  { id: 'spout',  name: 'Measured spouts',  price: 45,  tab: 'gear', icon: 'drop',  desc: 'Tea, milk and cream stop by themselves at the line.' },
  { id: 'shoes',  name: 'Comfy clogs',      price: 35,  tab: 'gear', icon: 'shoe',  desc: 'Walk 30% faster behind the bar.' },
  { id: 'brew3',  name: 'Third tea brewer', price: 60,  tab: 'gear', icon: 'pot',   desc: 'Keep one more tea ready at the same time.' },
  { id: 'pots',   name: 'Tall glass pots',  price: 70,  tab: 'gear', icon: 'pot',   desc: 'Each brew fills 7 cups instead of 4.' },
  { id: 'timer',  name: 'Smart brew timers',price: 105, tab: 'gear', icon: 'clock', desc: 'Brewers lift the leaves at the perfect moment.' },
  { id: 'brew4',  name: 'Fourth tea brewer',price: 130, tab: 'gear', icon: 'pot',   desc: 'One brewer for every tea on the menu.' },
  { id: 'shaker', name: 'Auto shaker',      price: 150, tab: 'gear', icon: 'shake', desc: 'A perfect shake every time, no timing needed.' },
  { id: 'kiosk2', name: 'Second kiosk',     price: 80,  tab: 'gear', icon: 'kiosk', desc: 'More guests order at a screen, so shorter lines.' },
  { id: 'snacks', name: 'Waiting snacks',   price: 65,  tab: 'gear', icon: 'heart', desc: 'Guests wait 25% longer before losing patience.' },
  { id: 'bins',   name: 'Deep bins',        price: 50,  tab: 'gear', icon: 'ice',   desc: 'Ice and cream last twice as long before a refill.' },
  { id: 'helper', name: 'Hire Suki',        price: 160, tab: 'gear', icon: 'heart', desc: 'She takes orders at the register. Her wage is $9 a day.' },
  { id: 'cat',    name: 'Mochi the shop cat', price: 75, tab: 'decor', charm: 2, icon: 'cat',   desc: 'Pet him to calm the whole room. Bigger tips.' },
  { id: 'lanterns', name: 'Lantern garden', price: 40,  tab: 'decor', charm: 1, icon: 'lantern', desc: 'Paper lanterns over the seating. Bigger tips.' },
  { id: 'plants', name: 'Jasmine baskets',  price: 40,  tab: 'decor', charm: 1, icon: 'leaf',  desc: 'Hanging baskets in the windows. Bigger tips.' },
  { id: 'clouds', name: 'Felt cloud mobile',price: 55,  tab: 'decor', charm: 1, icon: 'cloud', desc: 'Soft clouds drifting over the queue. Bigger tips.' },
  { id: 'neon',   name: 'Neon petal sign',  price: 110, tab: 'decor', charm: 1, icon: 'star',  desc: 'Glows over the kiosks at dusk. Bigger tips.' },
  { id: 'th_blossom', name: 'Peach blossom paint', price: 80, tab: 'theme', theme: 'blossom', icon: 'brush', desc: 'Blush walls and coral tile.' },
  { id: 'th_night',   name: 'Night market paint',  price: 80, tab: 'theme', theme: 'night', icon: 'brush', desc: 'Deep plum walls and teal tile.' },
];
const THEMES = {
  jade:    { name: 'Jade', wall: '#fff3de', tile: '#8ed0b9', front: '#3f937d', trim: '#2c6f5e' },
  blossom: { name: 'Peach blossom', wall: '#ffe9de', tile: '#ffb3a0', front: '#ec8570', trim: '#c25a4a' },
  night:   { name: 'Night market', wall: '#8877a6', tile: '#4fb0b3', front: '#574680', trim: '#3d3160' },
};
const DIFF = {
  relaxed:  { name: 'Relaxed',  patience: 1.7,  spawn: 1.3, tol: 1.5 },
  standard: { name: 'Standard', patience: 1,    spawn: 1,   tol: 1 },
  busy:     { name: 'Busy',     patience: .78,  spawn: .8,  tol: .8 },
};
