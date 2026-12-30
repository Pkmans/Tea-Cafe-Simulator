/* ============================================================
   STORY — five short chapters for each regular
   A chapter opens with each heart. They ask for a minute after a good cup.
   ============================================================ */
const STORY = {
  'Auntie Lin': { perk: ["Lin's lid", 'Brewed tea stays fresh twice as long'], ch: [
    { t: 'The blue awning', l: ['Do you know what stood here before your shop? A tea stall. Blue awning, four stools.', 'Mine, dear. Forty years ago I sold jasmine tea right where your front door is.'],
      q: [['What did it taste like?', 'Like my mother. Strong first, then sweet once you had earned it.'], ['Why did you close?', 'My knees. And the landlord. Mostly the landlord.']] },
    { t: 'The tin with no label', l: ['I found my mother\'s tea tin behind the rice cooker. The label is worn right off.', 'I have tried for years to make her jasmine. Same leaves, same pot. It always comes out bitter.'],
      q: [['Maybe it was the water', 'The water! She never let it boil. She used to take it off when it whispered. How did I forget that?'], ['Maybe it was the company', 'Oh, you flatterer. She did talk the whole time she poured. Perhaps you are right.']] },
    { t: 'Something heavy', l: ['I brought you something. Mind your toes, it is heavier than it looks.', 'My mother\'s teapot. It poured for forty years and it has been sulking in a cupboard ever since.'],
      q: [['I will use it every day', 'Good. A pot that never pours is only a vase.'], ['I will keep it safe on the shelf', 'Then put it where it can see the customers. It was always nosy.']] },
    { t: 'The granddaughter', l: ['My granddaughter wants to open a stall under the old name. A blue awning and everything.', 'She is twenty-two and has never burned a pot of tea in her life. What would you tell her?'],
      q: [['Tell her to start now', 'Hm. My mother gave me the keys at nineteen and hid in the kitchen to watch. All right. I will hide.'], ['Tell her to burn a few pots first', 'Ha! I will send her to you on her days off. Do not be kind to her.']] },
    { t: 'Four stools', l: a => [a[3] === 0 ? 'She opened on Sunday. She burned the first pot, cried, and sold out by noon.' : 'She worked it out in a week. She opened on Sunday, and only burned the pot once.', 'I sat on one of the four stools. The jasmine tasted right. ' + (a[1] === 0 ? 'She takes the water off when it whispers.' : 'She talks the whole time she pours.'), 'Here, the lid from my old urn. It keeps tea fresh far longer than it should. Do not ask me why.'],
      q: [['Your mother would be proud', 'She would say the awning is crooked. Then she would cry in the kitchen. Thank you, dear.'], ['Save me a stool', 'The one on the left. It wobbles, but it is yours.']] } ] },
  'Theo': { perk: ["Theo's flyers", 'More guests walk in every day'], ch: [
    { t: 'Three alarms', l: ['Sorry, I am half asleep. I set three alarms and argued with all of them.', 'Engineering finals. If I fail structures again I have to repeat the year.'],
      q: [['What is the hard part?', 'Bridges. They look calm, but every bit of them is pushing on something. Relatable, honestly.'], ['When did you last sleep?', 'Define sleep. No, do not. It will be on the exam.']] },
    { t: 'The straw bridge', l: ['Can I have forty straws? It is for science. I will pay for them.', 'If I can build a bridge that holds one of your large cups, maybe I finally understand this.'],
      q: [['Use triangles', 'Triangles! It is always triangles. I drew squares for a week and wondered why it folded.'], ['Take fifty, bridges fail', 'You have more faith in physics than in me. Fair. I will take fifty.']] },
    { t: 'The hat', l: ['I passed. I PASSED. Look, they gave me the silly hat and everything.', 'The bridge held a large cup for nine minutes. My professor asked where I got the straws.'],
      q: [['You did that, not the tea', 'It was sixty percent me. The rest was sugar. Keep the hat, it belongs here.'], ['I expect a bridge named after me', 'Done. It will be very small, and over a puddle.']] },
    { t: 'Two offers', l: ['I got two job offers in one day. One is a huge firm, in a city five hours away.', 'The other is here. Small office. They fix the old footbridges by the river.'],
      q: [['Go and see the big city', 'I keep thinking I would regret not knowing. Okay. Okay! I am going to say yes.'], ['Fix the bridges you walk on', 'My gran crosses one of those every day. Yeah. I think I knew already.']] },
    { t: 'Load bearing', l: a => [a[3] === 0 ? 'I am back for the weekend. The city is loud and brilliant, and nobody there can make this.' : 'We reopened the first footbridge today. My gran crossed it and complained about the colour.', (a[1] === 0 ? 'There is a tiny row of triangles on the railing. ' : 'I still have three straws left from the fifty. ') + 'You kept me upright, you know. I looked it up. The word is load bearing.', 'I made you flyers. Properly drawn, with dimensions. They are all over campus already.'],
      q: [['These have dimensions on them', 'The cup is to scale. I was very careful about the cup.'], ['I am proud of you', 'Do not, I have to go back out there with a face. Thank you. Really.']] } ] },
  'Mr. Abara': { perk: ['Clause nine', 'Rent is 15% lower'], ch: [
    { t: 'Eleven minutes', l: ['I have eleven minutes between meetings. Nine now. This is the part of the day I like.', 'I read contracts. Someone has to, and it turns out it is always me.'],
      q: [['What would you do with an hour?', 'An hour. I honestly do not know. That is a slightly alarming answer, is it not?'], ['Then I will be quick', 'Please, do not rush on my account. It is everyone else who should slow down.']] },
    { t: 'The stopped clock', l: ['My father left me a brass clock. It stopped at ten past four and I have never had it seen to.', 'He repaired clocks for a living. I used to hold the screws for him, in the right order.'],
      q: [['Try opening it yourself', 'I have a contract at five, and I am thinking about a mainspring. Perhaps I will.'], ['Do you still remember the order?', 'Largest to smallest, left to right, never on the carpet. Yes. I remember.']] },
    { t: 'Ten past four', l: ['It works. It took me four evenings and one very small screw that went under the fridge.', 'I would like you to have it. I hear it best in here, and I am told neither of us is good with time.'],
      q: [['It should stay with you', 'I have the one I am repairing now. And the one after that. I may have a problem.'], ['I will wind it every morning', 'Eight turns. Never nine. He was very firm about nine.']] },
    { t: 'The letter', l: ['I have a letter in this pocket. It says I am leaving the firm to repair clocks.', 'It has been in this pocket for three weeks. It is getting rather soft.'],
      q: [['Post it today', 'Today. There is a postbox on your corner. I have walked past it on purpose. Right.'], ['Ask them for Fridays first', 'Fridays. Do you know, in twenty years I never thought to ask for less of it.']] },
    { t: 'An hour', l: a => [a[3] === 0 ? 'I have a workbench now, and a window, and eleven clocks that all disagree with each other.' : 'I have Fridays now. I spend them at a workbench with eleven clocks that all disagree.', a[0] === 0 ? 'You asked me once what I would do with an hour. This. I would do this.' : 'I had an hour free today. I walked here slowly. I can recommend it.', 'One last contract. I read your lease. Clause nine means they have been overcharging you since you opened.'],
      q: [['You read my lease for fun?', 'It was a pleasure. The font was dreadful, but the ending was marvellous.'], ['What do I owe you?', 'One osmanthus tea. No sugar. And no hurry at all.']] } ] },
  'Juno': { perk: ["Juno's push", 'You walk 12% faster'], ch: [
    { t: 'The kerb outside', l: ['Your kerb is the best one on the street. Do not tell anybody.', 'I am learning a trick called a tre flip. So far it is mostly falling.'],
      q: [['How many tries today?', 'Two hundred and six. Two hundred and seven is the one, I can feel it.'], ['Mind my window', 'I would never! It has my reflection in it.']] },
    { t: 'The cast', l: ['So. The wrist is broken. Priya wrapped it. She was very nice, and also very disappointed.', 'It has been two weeks. The cast is not the problem. I stood on the board and my legs said no.'],
      q: [['Just roll, no tricks', 'Just roll. Like when I was nine. Huh. Nobody has told me to do less before.'], ['Being scared is sensible', 'Right? My legs are smart! Okay. Me and my legs are going to have a talk.']] },
    { t: 'Two hundred and seven', l: ['I LANDED IT. Outside your door! You were pouring something, but the cat saw it.', 'This is the board. It is cracked right through, so it is retired. I want it to live here.'],
      q: [['Sign it for me', 'With my good hand or my famous hand? Okay. Both.'], ['Mochi will confirm the story', 'He blinked at me. Slowly. That is basically a trophy.']] },
    { t: 'The empty lot', l: ['They are going to turn the empty lot into parking. It is the only place little kids can skate.', 'There is a meeting on Thursday. I am good at falling off things. I am not good at talking.'],
      q: [['Bring the little kids with you', 'All of them? In helmets? Oh, that is evil. That is so good.'], ['Put a petition on my counter', 'You would do that? I will bring a pen. I will bring a pen on a string, so it is official.']] },
    { t: 'Fresh concrete', l: a => [a[3] === 0 ? 'Fourteen kids in helmets walked into that meeting. One of them cried on purpose. She is six and a genius.' : 'Six hundred and twelve names, and tea stains on every page. They had to read all of it out.', 'We got the lot. Real concrete, real ramps. ' + (a[1] === 0 ? 'There is a flat bit for anybody who just wants to roll.' : 'There is a bench for people who are being sensible.'), 'Now stand sideways. I am going to teach you to push off, because you walk like you are carrying soup.'],
      q: [['I am usually carrying soup', 'Tea is not soup! Bend your knees. There you go. Look at you!'], ['You were good at talking', 'I only told them what it was for. Huh. Maybe that is all talking is.']] } ] },
  'Priya': { perk: ['Night ward order', 'The ward buys $12 of tea every day'], ch: [
    { t: 'Breakfast at six pm', l: ['Good morning. Or evening. I have just got up, so for me it is breakfast.', 'I am on nights, on the fourth floor. It is mostly quiet. Quiet is good.'],
      q: [['What do you do when it is quiet?', 'I water the plants. People leave them behind, so now I have twenty-three.'], ['How do you stay awake?', 'Spite, and rose petals. In that order.']] },
    { t: 'Bed nine', l: ['There is a man in bed nine who will not eat, and will not talk. He used to grow roses.', 'I described your rose tea to him last night. He opened one eye.'],
      q: [['Take him a cup, on me', 'He is allowed tea. I checked twice. You did not even hesitate, did you?'], ['Take him the petals', 'Just the petals. In a little dish by the window. Oh, that is exactly right.']] },
    { t: 'From the fourth floor', l: a => [a[1] === 0 ? 'He drank all of it. Then he told me I had been pruning my roses wrong for years.' : 'He sat up to smell them. Then he told me I had been pruning my roses wrong for years.', 'He went home on Tuesday. The ward dried these for you. Everyone signed the ribbon.'],
      q: [['Tell him he is welcome here', 'He asked if you do refills. I think that means yes.'], ['You did the hard part', 'I sat with him, that is all. Some nights that is the whole job.']] },
    { t: 'The day job', l: ['They offered me a day post. Normal hours. I could eat breakfast in the morning like a person.', 'I would miss it, though. At four in the morning people tell you the truth.'],
      q: [['You are allowed to rest', 'I say that to everyone else ten times a night. It sounds different from this side of the counter.'], ['Go where you are most yourself', 'Then it is nights. But fewer of them. I am going to ask for fewer.']] },
    { t: 'Sunrise', l: a => [a[3] === 0 ? 'I saw the sun come up today, and I had slept first. It is a completely different sunrise.' : 'Three nights a week now. On the other days I sleep, and I water twenty-three plants.', (a[0] === 0 ? 'Twenty-four, in fact. Bed nine sent me a rose. ' : 'Less spite these days. The same amount of rose. ') + 'And Juno came in to show me a wrist with nothing wrong with it. First time ever.', 'The ward wants a standing order. Every day, two big flasks. I told them there is only one place to ask.'],
      q: [['I will put petals in both', 'And I will tell everybody it is medicine. It is not. But it is close.'], ['How are the plants?', 'Thriving. Bossy. I named one after you, and it leans towards the light.']] } ] },
  'Mei': { perk: ['An honest review', 'Tips are 6% higher'], ch: [
    { t: 'The good side', l: ['Can you turn the cup a little? No, back. There. That is its good side.', 'I film drinks. People watch it to fall asleep, which I have decided is a compliment.'],
      q: [['Do you ever just drink one?', 'Without filming? I do not know. The ice melts while I fix the light.'], ['What makes a good shot?', 'The second the cream starts to slide. You cannot plan it. You can only be ready.']] },
    { t: 'The comments', l: ['I read the comments last night. You are never supposed to read the comments.', 'Four hundred nice ones. I can only remember the one that said my voice is annoying.'],
      q: [['Your voice is why I watch', 'You watch? Do you fall asleep? You do! That is the nicest thing anyone has said all week.'], ['Read me a nice one', 'Okay. "I had a bad day and this helped." Oh. I scrolled straight past that one.']] },
    { t: 'Ten thousand', l: ['Your cup got ten thousand likes. Nobody talked. It was just you, pouring, for one whole minute.', 'I printed a frame of it. It is a bit blurry. I think that is the good part.'],
      q: [['It should hang where people can see', 'By the register, please, so everyone can tell you it is blurry.'], ['You caught me concentrating', 'You stick your tongue out! Only a tiny bit. I left it in.']] },
    { t: 'The big chain', l: ['A big tea chain wants to pay me. A lot. I would only have to say that theirs is my favourite.', 'It is rent for half a year. And theirs is fine. It is completely fine.'],
      q: [['Take it, rent is real', 'You would not be cross? No. You would not. That makes it harder, you know.'], ['Would you believe yourself?', 'No. And I am the one who has to listen to my voice when I edit.']] },
    { t: 'One take', l: a => [a[3] === 0 ? 'I took the job. I said theirs was fine. I said yours was my favourite. They still paid me, by accident, I think.' : 'I said no to them. Then I made a video about saying no, and it paid better than they would have.', a[0] === 0 ? 'And I drank one here with the camera off. The ice was still ice. It was amazing.' : 'I got the slide, by the way. Cream, sunlight, one second. I was ready.', 'I posted an honest review of this place. One take, annoying voice and all. People are being very generous.'],
      q: [['I liked the voice', 'I know. You are in the comments. You are not very good at being anonymous.'], ['Camera off for this one?', 'Camera off. Cheers. Oh, wow, it is cold. It is so good when it is cold.']] } ] },
};
const storyAt = n => S.story?.[n]?.c || 0, perk = n => !G.rush && storyAt(n) >= 5;
const Story = {
  cur: null,
  ready: g => g.persona && !G.rush && !G.chat && storyAt(g.name) < Math.min(5, hearts(g.name)),
  invite(g) { G.chat = g; g.state = 'chat'; g.chatT = 30; g.spot = false; g.p.sipping = false; g.p.mood = 'happy'; g.go([[2.34, -1.0]], () => { g.spot = true; g.look(2.34, 1); g.bubble(icon('talk') + ' Got a minute?', 28, 'good'); AU.talk(g.voice, 4); }); },
  wait(g, dt) { g.chatT -= dt; g.p.sipping = g.spot && Math.sin(g.chatT * .8) > .7; if (g.chatT <= 0 || G.chat !== g) { if (G.chat === g) G.chat = null; g.bub?.remove(); g.p.sipping = false; g.leave('happy'); } },
  start() {
    const g = G.chat; if (!g?.spot) return; const n = g.name, i = storyAt(n), ch = STORY[n].ch[i], a = S.story?.[n]?.a || []; this.cur = { g, n, i, ch, lines: typeof ch.l === 'function' ? ch.l(a) : ch.l, k: 0, phase: 'lines' }; g.bub?.remove(); g.p.sipping = false; g.p.act = null; G.mode = 'talk'; PL.goX = null;
    const p = g.p.group.position, h = 1.52 * (g.p.look.h || 1); G.cine = innerWidth < innerHeight ? { p: new V3(p.x + .1, 1.62, .62), l: new V3(p.x, h - .5, p.z), w: 1 } : { p: new V3(p.x - .12, 1.6, .52), l: new V3(p.x + .02, h - (innerHeight < 520 ? .46 : .34), p.z), w: 1 }; UI.talk(true); this.speak();
  },
  speak() { const c = this.cur; c.g.p.talkT = 1.5; AU.talk(c.g.voice, 7); UI.talkDraw(); },
  next() { const c = this.cur; if (!c || c.phase === 'ask' || (c.at && G.t - c.at < .25)) return; c.at = G.t; if (c.phase === 'reply') return this.end(); if (c.k < c.lines.length - 1) { c.k++; this.speak(); } else { c.phase = 'ask'; AU.click(); UI.talkDraw(); } },
  choose(j) { const c = this.cur; if (!c || c.phase !== 'ask' || !c.ch.q[j]) return; c.pick = j; c.phase = 'reply'; c.at = G.t; AU.click(); const s = (S.story ||= {})[c.n] ||= { c: 0, a: [] }; s.c = c.i + 1; s.a[c.i] = j; c.g.p.mood = 'happy'; this.speak(); NET.op('story', c.n, c.i, j); if (s.c >= 5 && !NET.guest) bump('stories'); checkStickers(); },
  end() {
    const c = this.cur, g = c.g; this.cur = null; UI.talk(false); G.mode = 'play'; G.cine = null; G.lock = .2; if (NET.guest) { NET.op('storyEnd', c.n, c.i); G.chat = null; return; } this.part(g, c.n, c.i);
  },
  part(g, n, i) { // saying goodbye
    if (g.state !== 'chat') { G.chat = null; return; }
    G.chat = null; g.bubble(pick(['See you soon!', 'Thank you for listening.', 'Until next time.']), 2.4, 'good'); FX.burst('heart', g.p.group.position.clone().add(new V3(0, 1.7, 0)), 7, { size: .08, speed: .4, up: .8, g: .8, color: ['#ff8a6b', '#ffb0b8'], life: 1.3 }); G.day.talks = (G.day.talks || 0) + 1;
    if (i === 4) { const p = STORY[n].perk; AU.fanfare(); UI.banner(p[0]); after(.6, () => toast(p[1], 'good')); } else AU.good(); if (g.p.carry2 || !g.toSeat()) g.leave('happy'); UI.dirty = true; Store.save();
  },
};
/* "The usual, please": a regular you know trusts you to remember */
const USUAL = { 'Auntie Lin': ['M', 1], 'Theo': ['L', 2, 'strong'], 'Mr. Abara': ['M', 0], 'Juno': ['L', 2], 'Priya': ['M', 1, 'strong'], 'Mei': ['M', 2, 'light'] };
const usualSpec = p => { const u = USUAL[p.name]; return { r: p.fav, size: u[0], sweet: p.sweet, ice: u[1], extra: false, str: u[2], usual: true, art: RMAP[p.fav].cream && hearts(p.name) >= 2 ? 'heart' : undefined }; };
