// When something washes in, what it is, and what the letters say. How it floats: flotsam.js.
// Nothing comes unless the sea gate is open. The first thing is there within minutes, the next the same day, and after that one every one to three days of yours, page open or not:
// it waits outside until you look in. A barrel and the ducks are yours to keep, and go with the toys. A bottle has a letter in it: from a shark of yours that went to sea, from
// one of the pups that left, from whoever had the tank before you, or from somebody else. Where the sharks say they are is where white sharks of their size are at that time of the year.
import { GATE } from './guests.js';
import { CLOCK } from './pet.js';
import { DUCKS } from './flotsam.js';
import { OUT } from './outlines.js';
const DAY = 86400, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[Math.random() * L.length | 0], NAME = { barrel: 'barrel', crate: 'crate', bottle: 'bottle' };
// how long after the last one the next is due, in seconds
const GAP = n => n < 1 ? 150 : n < 2 ? 1500 : n < 3 ? 3 * 3600 : DAY * (1 + 1.9 * Math.random());

// ---------------- letters ----------------
// L: how long a shark that goes there is. m: the months, January is 0
export const PLACES = [
  { id: 'carp', at: 'Off Carpinteria, California', L: [0, 2.7], m: [3, 4, 5, 6, 7, 8, 9], t: 'The water is warm here, and so shallow that people stand up in it. Most days there are some close by. None of them look down.' },
  { id: 'palo', at: 'Monterey Bay, California', L: [0, 2.9], m: [6, 7, 8, 9, 10], t: 'There is a ship here made of concrete. It is broken, and cormorants live on it. I go round it in the mornings.' },
  { id: 'baja', at: 'Sebastián Vizcaíno Bay, Mexico', L: [0, 2.7], m: [10, 11, 0, 1, 2, 3], t: 'I went south for the winter, to a big flat bay. Stingrays lie about on the bottom like plates. Nobody puts them out for you. They are just there.' },
  { id: 'ano', at: 'Año Nuevo Island, California', L: [2.7, 9], m: [8, 9, 10, 11, 0, 1], t: 'There is an island here covered in seals the size of cars. I tried one. You have to come from a long way down, and even then it is mostly no.' },
  { id: 'fara', at: 'The Farallon Islands, California', L: [3.1, 9], m: [8, 9, 10, 11], t: 'Grey rock, grey water, gulls. The big ones have the good side and I take what is left. It is the best food I have ever had.' },
  { id: 'guad', at: 'Guadalupe Island, Mexico', L: [2.9, 9], m: [7, 8, 9, 10, 11, 0], t: 'The water is so clear that the seals see me coming from thirty meters away. There used to be boats here, with people in cages under them. Now there are only seals, and they are less curious.' },
  { id: 'cafe', at: 'Halfway to Hawaii', L: [3.1, 9], m: [0, 1, 2, 3, 4, 5, 6], t: 'There is nothing here, and everybody comes. We dive all day, down to where it is dark and there is hardly any air in the water, and come up, and dive again. I could not tell you why.' },
  { id: 'maui', at: 'Off Maui, Hawaii', L: [3.4, 9], m: [0, 1, 2, 3], t: 'It is 24 degrees and I am wearing all my fat. There are humpbacks, singing. You can hear them from everywhere.' },
  { id: 'open', at: 'At sea', L: [0, 9], m: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], t: 'I have been going one way for three weeks and nothing has been in it. The water is blue all the way down.' }];
// what one of yours has kept from the time with you. p: the shark as it is by now
const KEPT = [
  { id: 'bell', ok: p => p.s.come > 0.35, t: () => 'A boat had a bell on it. I was there before I had thought about it. No fish.' },
  { id: 'hoop', ok: p => p.s.hoop > 0.4, t: () => 'I swam through a tire yesterday. There was nobody to see it.' },
  { id: 'hand', ok: p => p.s.tame > 0.4, t: () => 'Nothing strokes you out here. A remora comes close.' },
  { id: 'shape', ok: p => p.s.learn?.L?.shape?.done, t: () => 'Somebody had painted a triangle on a hull. I touched it and waited. Nothing came.' },
  { id: 'fed', ok: p => p.s.fed > 60, t: p => `You gave me ${Math.floor(p.s.fed / 10) * 10} fish, more or less. They are faster out here, and none of them fall from above.` },
  { id: 'leap', ok: (p, c) => c.games.best.leap?.name === p.s.name, t: (p, c) => `I have not been as high as ${c.games.best.leap.nose.toFixed(1)} m again. I have tried.` },
  { id: 'glass', ok: () => true, t: () => 'I still turn where the glass would be.' },
  { id: 'splash', ok: () => true, t: () => 'When something splashes I look up. It is a habit.' }];
const YOUNG = [
  { id: 'name', ok: () => true, t: () => 'You let me out before I had a name. Out here nobody asks.' },
  { id: 'rest', ok: () => true, t: () => 'There were more of us. I have not seen the others.' },
  { id: 'wall', ok: () => true, t: () => 'I remember a wall you could see through, and a face.' },
  { id: 'first', ok: () => true, t: () => 'The first thing I caught by myself was a skate. I did not know it could stay down.' }];
const LAST = [
  { id: 'eat', ok: (p, c) => !!c.pet && !c.dead, t: (p, c) => `Is ${c.name} eating?` }, { id: 'gate', ok: () => true, t: () => 'I may come by. Leave the gate open.' }, { id: 'back', ok: () => true, t: () => 'You could write back. I would not know how to open it.' }, { id: 'scar', ok: p => p.s.L > 3, t: () => 'Do not worry about the scars.' }, { id: 'well', ok: () => true, t: () => 'I am well.' }];
// whoever had the tank before you
export const BEFORE = [
  // some of it was left out of the papers, and only comes when there is something to it
  { id: 'b-more', ok: c => c.hatch.s?.dug > 0.05, t: ['There is more of this tank than you can see from where you are.', 'I left that out of the papers.'] },
  { id: 'b-rays', ok: c => c.hatch.s?.dug > 0.22, t: ['If the rays keep going back to the same place, leave them to it.', 'I would not go and look. That is not advice. I just would not.'] },
  { id: 'b-boxes', ok: c => c.hatch.s?.dug > 0.55, t: ['They said she had outgrown the tank. There were two boxes on the form. One said Sea. I did not like the other one.', 'I ticked Sea.'] },
  { id: 'b-asked', ok: c => c.hatch.s?.dug > 0.985, t: ['People from the office kept asking what she was like. I told them sharks have no personality.', 'It was the only way to make them stop asking.'] },
  { id: 'b-wheel', ok: c => c.hatch.s?.dug > 0.985 && !c.hatch.open, t: ['The wheel is stiff. I saw to that. It takes somebody strong who does as she is asked.', 'I only ever knew one.'] },
  { id: 'b-found', ok: c => c.hatch?.s?.old?.fed > 2 && c.hatch.s.old.days.length > 1, t: ['So you have found her. She does not care for the light. She likes mackerel, and being talked to. Her name is Marjorie. It is not on any form.', 'The key is for the grille. The sea is at the other end of it. I never had the heart, and then I never had the time.', 'I still look in when I can. Do not tell anyone I said so.'] },
  { id: 'b-gone', ok: c => c.hatch.s?.old?.back > 0, t: ['She went by the glass this morning. She was in no hurry.', 'I have run out of things to warn you about.'] },
  { id: 'b-night', t: ['Put the lights out one evening and swim her through the hoops. Everything that moves in that water lights up.', 'I had her for two years before I tried it.'] },
  { id: 'b-board', t: ['Hold on to the board for longer than feels right. She goes deeper all the time, and the deeper she is, the higher she comes.', 'Somewhere past fourteen seconds she sees that it is a board.'] },
  { id: 'b-race', t: ['Do not sprint into a bend. Point her at the next hoop first, then let her go.', 'Every hoop gives her some of her wind back.'] },
  { id: 'b-kelp', t: ['Take out urchins before you plant kelp.', 'I planted it four times before I understood that.'] },
  { id: 'b-bell', t: ['The bell works. Ring it, feed her. Ring it, feed her. After a week I could ring it with nothing in my hand, and she came anyway.', 'I felt bad and fed her.'] },
  { id: 'b-whale', t: ['A whale feeds everything in there, and then it uses up the air in the water for days.', 'It is worth it. Open the gate first.'] },
  { id: 'b-bare', t: ['If the rock goes bare, it is not the fault of the urchins. Something that eats them has gone.', 'Find out what you did.'] },
  { id: 'b-pup', t: ['She will not live for as long as you would like.', 'Let one of the pups stay.'] }];
export const OTHERS = [
  { id: 'o-ines', from: 'Ines', at: 'Pismo Beach', t: ['My name is Ines and I am eight. I threw this in on the third of August. Please write and say how far it got.', 'Dad says I can’t put our address.'] },
  { id: 'o-calm', from: '', at: '36° 47′ N, 124° 10′ W', t: ['No wind since Tuesday. We have eaten the good biscuits.'] },
  { id: 'o-shoe', from: '', at: 'Overboard', t: ['Lost: one sandal, left, size 43.', 'The right one is for sale.'] },
  { id: 'o-tide', from: 'The Institute', at: 'Drift bottle no. 1,184', t: ['This bottle was let go to find out where the current runs. If you find it, please send the place and the date to the Institute.', 'Underneath, in pencil: the Institute closed in 1974.'] },
  { id: 'o-tom', from: '', at: 'No place given', t: ['Happy birthday, Tom. I know you never check the sea.'] }];
// while one of yours is out at sea by itself: somebody has seen it. L, m: as with the places above
const SEEN = [
  { id: 's-boat', from: 'The Lucky Penny', t: (n, w) => [`A shark went round our boat twice this morning, and then it looked at the ship’s bell.`, `We rang it, for a joke. ${w.S} waited. Is that one yours?`] },
  { id: 's-fin', from: 'Nils, 9', t: () => ['I saw a fin. My sister says it was a wave. It was a fin.', 'It looked at me, and then it went on. I have told everybody.'] },
  { id: 's-buoy', from: 'Buoy tender no. 6', t: () => ['Found a tooth in the paint of the buoy. It was not there on Monday.', 'We have painted over it.'] },
  { id: 's-glass', from: 'A diver', t: (n, w) => [`${w.S} came right up to my mask and stayed there, as if there ought to be something for it.`, `There was not. I gave ${w.o} my sandwich. ${w.S} let it go again.`] },
  { id: 's-self', self: true, t: (n, w, at) => [at, `I am coming back. I have not decided when.`] }];
// out of the local paper, for as long as there is something to write about. ok: when. t: what it says, c as above
const PAPER = 'The Amity Island Lantern', who = (c, i) => c.town?.s?.owed?.at(i) ?? 'Dale', NEWS = [
  { id: 'n-seal', at: 'Page 7', ok: c => c.town?.step_ > 0, t: c => ['LOCAL SURFER MISTAKEN FOR SEAL', `“I have been called worse,” says ${who(c, 0)}. Anybody who finds his shorts is asked to wash them first.`] },
  { id: 'n-shut', at: 'Page 3', ok: c => c.town?.step_ > 1, t: () => ['BEACHES CLOSED', '“There is nothing wrong with the water,” says the harbormaster. “It is what is in the water.”'] },
  { id: 'n-seals', at: 'Letters to the editor', ok: c => c.town?.step_ > 1, t: () => ['Sir, nobody has asked the seals what they think.', 'It has been a very quiet month for us. Name and rock known to the editor.'] },
  { id: 'n-chairs', at: 'Small ads', ok: c => c.town?.step_ > 1, t: () => ['FOR SALE: 60 folding chairs, some thrown.', 'WANTED: smaller boat. Ours attracts attention.'] },
  { id: 'n-form', at: 'Page 2', ok: c => c.town?.step_ > 2, t: () => ['STATE SENDS FORM', 'The form has been returned. It was wet, and there was a corner missing.'] },
  { id: 'n-watch', at: 'Page 1', ok: c => c.town?.step_ > 3, t: () => ['COAST GUARD ON PATROL AT ALL HOURS', 'Asked whether the shark could simply learn the timetable, a spokesman said that sharks cannot read.'] },
  { id: 'n-price', at: 'Page 1', ok: c => c.town?.step_ > 4, t: c => [`$${(c.town?.s.price || 12000).toLocaleString('en-US')} FOR ${c.name.toUpperCase()}`, 'The hardware shop is out of rope. The hardware shop is also out of town.'] },
  { id: 'n-pro', at: 'Page 5', ok: c => c.town?.step_ > 4, t: () => ['WHO IS MR. ABERNATHY?', 'He wears a gray suit in a small boat. He would not say what he charges. He asked us for hot water for his thermos.'] },
  { id: 'n-over', at: 'Page 9', ok: c => c.town?.s?.rounds > 0 && c.town?.step_ === 0 && !c.town?.s?.fame, t: () => ['CHAIRS FOLDED', 'The beach committee has met for the last time. The cake was good.'] },
  { id: 'n-bronze', at: 'Page 1', ok: c => c.town?.s?.statue > 0, t: () => ['STATUE UNVEILED', '“The teeth are too small,” said everybody, and went for a swim.'] },
  { id: 'n-after', at: 'Page 1', ok: c => !!c.town?.s?.fame?.dead, t: c => [`${c.town?.s.fame.name.toUpperCase()} WAS ${(+c.town?.s.fame.L || 4).toFixed(1)} METERS LONG`, 'Nobody cheered as much as they had planned to. The beach is open. Hardly anybody went in.'] },
  { id: 'n-legend', at: 'Page 4', ok: c => c.town?.s?.legend > 0, t: () => ['SHARK SEEN OFF PORTUGAL', 'And off Cape Cod, the same afternoon.'] }];
const TOYS = { id: 'toys', from: '', at: 'North Pacific, January 1992', t: ['Twelve containers went over the side last night. One of them had 28,800 bath toys in it.', 'If this reaches you, look out for ducks.'] };

export class Drift {
  constructor(care) { this.c = care; this.still = 0; this.quiet = 14; this.film = null; this.mind = null; this.gone = 0; }
  // kept with the reef, so that it stays when the shark changes. next: when the sea has something again. has: what is yours. here: what floats about and is not opened yet
  get s() { const E = this.c.eco; return E ? E.s.drift ??= { v: 1, n: 0, next: 0, has: [], here: null, mail: [] } : null; }
  get D() { return this.c.mind?.toys.drift; }
  has(k) { return !!this.s?.has.includes(k); }
  get mail() { return this.s?.mail ?? []; }
  save() { this.c.keepReef(); }
  // ---------------- its coming ----------------
  // the barrel first, then a letter, then the ducks it speaks of. After that mostly letters
  // whoever has found out about the one down there hears about it before long
  get owed() { const q = BEFORE.find(l => l.id === 'b-found'); return !!q && !this.mail.some(l => l.id === 'b-found') && this.s.n > 1 && !!q.ok(this.c); }
  what() { const n = this.s.n; return this.owed ? 'bottle' : n === 0 ? 'barrel' : n === 1 ? 'bottle' : n === 2 ? 'crate' : Math.random() < 0.8 ? 'bottle' : 'crate'; }
  get calm() { const c = this.c, S = c.sim; return !!c.pet && !c.dead && !c.lapse && !c.sinking && !c.leaving && !c.games.on && !c.below?.on && !c.hunted?.on && !(c.bathers?.scene && c.bathers.scene.k !== 'watch') && !c.family.scene && !S.whale && !S.led && !c.mind?.board && !document.hidden; }
  step(dt) {
    const c = this.c, s = this.s, D = this.D; if (!s || !D || !c.on) return; if (this.mind !== c.mind) { this.mind = c.mind; this.quiet = 14; this.film = null; this.gone = 1; } this.still += dt;
    if (s.here && !this.film && !D[s.here] && (this.gone = (this.gone ?? 0) + dt) > 2 && !c.lapse && c.pet && !c.dead) { this.gone = 0; this.lay(s.here); }          // the page was closed, or the tank was cleared: it still floats about somewhere
    const now = Date.now(); if (!s.here && s.next > now + 5 * 36e5 && this.owed) s.next = now + (2 + 3 * Math.random()) * 36e5; if (!s.next) { s.next = now + GAP(s.n) * 1000; this.save(); } if (!s.here && c.eco.web.gate && now >= s.next && this.calm && !this.film) { if ((this.quiet -= dt) < 0) this.come(); } if (this.film) this.show(dt);
  }
  // up out of the pipe, where the tide has pushed it in
  come(k = this.what()) {
    const c = this.c, D = this.D, s = this.s, p = GATE.at.map((v, i) => v + GATE.f[i] * 3.2 + (i === 1 ? 0.8 : 0)); if (k === 'barrel') D.roll(p); else if (k === 'crate') D.pack(p); else D.cork(p); const b = D[k]; b.v = [GATE.f[0] * 1.6, 0.3, GATE.f[2] * 1.6]; if (b.rope) { D.coil(b); } s.n++; s.here = k; s.next = Date.now() + GAP(s.n) * 1000; this.quiet = 14; this.save();
    c.sim.events.push({ k: 'bonk', v: 1.4, p: [...GATE.at] }); c.note('Something is coming up out of the gate.', 4.5); this.film = { b, k, t: 0, up: 0, eye: this.still > 7 && !c.lit && !c.mind.toys.line && !c.sights?.on }; if (this.film.eye) c.shadowOf(b); c.sights?.visit(b); c.redo();
  }
  // the camera goes up with it, if you were only looking on, and back to her once it lies on the water
  show(dt) {
    const f = this.film, c = this.c, b = f.b, D = this.D; f.t += dt; if (f.eye && c.chosen !== b) f.eye = false; if (!D.all.includes(b) || f.t > 60) { this.film = null; return; } if (!f.up && b.p[1] > -0.5) { f.up = f.t; this.landed(b, f.k); } if (f.up && f.t > f.up + 6) { this.film = null; if (f.eye && c.chosen === b) { c.chosen = null; c.beside(); } }
  }
  landed(b, k) {
    const c = this.c, s = this.s, { s: she } = c.w; if (k === 'barrel') { if (!s.has.includes('barrel')) s.has.push('barrel'); s.here = null; c.pet.s.toys.barrel = [0, 0]; } if (k === 'crate') c.pet.s.toys.crate = [0, 0]; c.eco.web.say('wash', k); this.save(); if (c.sights?.shot?.id !== 'wash') c.see(b); c.note({ barrel: `A barrel, with a rope on it. It is ${c.pet.s.sex === 'f' ? 'hers' : 'his'} now.`, crate: 'A crate. Something yellow is in it.', bottle: `A bottle. ${c.click_} it to read what is in it.` }[k], 5); c.redo(); void she;
  }
  // put something that is not opened yet back where it might be by now
  lay(k) { const D = this.D, c = this.c, a = Math.random() * 6.283, h = c.mind.home, q = [h[0] + Math.cos(a) * 7, 0.1, h[1] + Math.sin(a) * 7]; for (let i = 0; i < 24 && D.dry(q[0], q[2], 1.5); i++) { q[0] += 1.5; q[2] += 0.7; } if (k === 'crate' && !D.crate) D.pack(q); if (k === 'bottle' && !D.bottle) D.cork(q); if (k === 'barrel') { this.s.here = null; if (!this.has(k)) this.s.has.push(k); D.roll([q[0], 0.4, q[2]]); } this.c.redo(); }
  // ---------------- your hand on it ----------------
  owns(q) { const D = this.D; return !!D && !!q.k && (D.all.includes(q) || D.ducks.includes(q)); }
  touch(q, p) { const c = this.c; if (q.k === 'bottle') this.open(); else { this.D.shove(q, p?.d ?? [1, 0, 0]); if (q.k === 'barrel' || q.k === 'duck') { const t = c.pet?.s.toys[q.k === 'duck' ? 'ducks' : q.k]; if (t) t[0] *= 0.93; } } }
  who(q) { return q.k === 'barrel' ? ['barrel', q.held ? `${c_(this).s} has it by the rope` : 'with a rope on it'] : q.k === 'crate' ? ['crate', q.p[1] < -1 ? 'on its way up' : `full of something. ${this.c.click_} it, and it gives way`] : q.k === 'bottle' ? ['bottle', q.p[1] < -1 ? 'on its way up' : `with a letter in it. ${this.c.click_} it`] : ['bath duck', q.held ? 'not food, it turns out' : 'going where the water goes']; }
  // ---------------- what comes of it ----------------
  heard(e) {
    const c = this.c, s = this.s; if (!s) return; if (e.k === 'burst') { if (!s.has.includes('ducks')) s.has.push('ducks'); s.here = null; if (c.pet) c.pet.s.toys.ducks = [0, 0]; c.note(`${DUCKS} bath ducks.`, 4.5); c.eco.web.say('ducks'); this.save(); c.redo(); }
    if (e.k === 'letgo' && e.deep > 0.4 && (this.told ??= 0) < 2) { this.told++; c.note(`${c.w.S} had it ${e.deep.toFixed(1)} m under.`, 2.8); }
  }
  open() { const c = this.c, D = this.D, s = this.s; if (!D?.bottle) return; D.bottle = null; s.here = null; const l = this.letter(); if (l.id === 'b-found') c.hatch.s.old.key = Date.now(); s.mail.push(l); if (s.mail.length > 40) s.mail.shift(); c.snd.happen({ k: 'uncork' }, c.sim); c.eco.web.say('letter', l.from || undefined); this.save(); if (c.chosen?.k === 'bottle') { c.chosen = null; c.beside(); } c.redo(); c.keeper.log(true, `mail:${s.mail.length - 1}`); }
  // toys that have come this way, put in and taken out like the others
  put(k) { const c = this.c, D = this.D, q = c.ahead(3.2); if (k === 'barrel') D.roll([q[0], 1.2, q[1]]); else D.flock(DUCKS, q[0], q[1], 2 + 1.2 * c.sim.P.TL); }
  take(k) { const D = this.D; if (k === 'barrel') { D.loose(); D.barrel = null; } else D.ducks = []; }
  // ---------------- the letters ----------------
  letter(when = new Date()) {
    const c = this.c, F = c.family, had = new Set(this.mail.flatMap(m => m.ids ?? [m.id])), fresh = L => L.filter(q => !had.has(q.id)), date = when.getTime(), as = q => ({ d: date, id: q.id, from: q.from ?? '', at: q.at ?? '', t: q.t }); if (c.pet?.s.trip) { const p = c.pet, k = p.s.trips?.n ?? 1, L = SEEN.filter(q => !had.has(`${q.id}:${k}`)), q = any(L.length ? L : SEEN), P = PLACES.filter(v => v.id !== 'open' && p.s.L >= v.L[0] && p.s.L < v.L[1] && v.m.includes(when.getMonth())), at = P.length ? any(P) : PLACES.at(-1); return { d: date, id: q.id, ids: [`${q.id}:${k}`, ...(q.self ? [`${p.s.id}:${at.id}`] : [])], from: q.self ? p.s.name : q.from, at: at.at, t: q.t(p.s.name, c.w, at.t), ...(q.self ? { L: +p.s.L.toFixed(2) } : {}) }; } if (!had.has('toys')) return as(TOYS);
    { const n = fresh(NEWS.filter(q => q.ok(c))); if (n.length && Math.random() < 0.75) { const q = n[0]; return { d: date, id: q.id, from: PAPER, at: q.at, t: q.t(c) }; } }
    const sea = [...F.far.map(p => ({ p })), ...F.s.wild.slice(-5).map(q => ({ q }))], told = fresh(BEFORE.filter(q => q.ok?.(c))), tip = fresh(BEFORE.filter(q => !q.ok)), odd = fresh(OTHERS); if (told.length) return { ...as(told[0]), from: 'Whoever had the tank before you', at: '' }; if (sea.length && (Math.random() < 0.65 || !tip.length && !odd.length)) return this.write(any(sea), had, when);
    if (tip.length && (Math.random() < 0.65 || !odd.length)) { const q = tip[0]; return { ...as(q), from: 'Whoever had the tank before you', at: '' }; } if (odd.length) return as(any(odd)); const old = any([...BEFORE.filter(q => !q.ok), ...OTHERS]); return { ...as(old), from: old.from ?? 'Whoever had the tank before you' };
  }
  // from one of yours. Where it says it is, is where one of its size is at this time of the year
  write(w, had, when) {
    const c = this.c, F = c.family, young = !w.p, p = w.p ?? F.grown(w.q, '', clamp((F.s.t - w.q.t) / CLOCK, 0, 12 * 365 * DAY / CLOCK)), id = p.s.id, m = when.getMonth(), L = p.s.L, new_ = X => { const k = X.filter(q => q.ok(p, c)), n = k.filter(q => !had.has(`${id}:${q.id}`)); return any(n.length ? n : k); }, P0 = PLACES.filter(q => q.id !== 'open' && L >= q.L[0] && L < q.L[1] && q.m.includes(m)), P1 = P0.filter(q => !had.has(`${id}:${q.id}`)), at = P1.length ? any(P1) : P0.length && Math.random() < 0.3 ? any(P0) : PLACES.at(-1);
    const a = new_(young ? YOUNG : KEPT), b = new_(LAST), e = F.s.line.find(v => v.id === id), mum = e?.mum !== undefined ? F.s.line.find(v => v.id === e.mum)?.name : '', dad = e?.dad !== undefined ? F.s.line.find(v => v.id === e.dad)?.name : '', of = mum || dad; return { d: when.getTime(), id: `${id}:${at.id}`, ids: [`${id}:${at.id}`, `${id}:${a.id}`, `${id}:${b.id}`], who: id, from: young ? of ? `One of ${of}’s` : 'One of the pups' : p.s.name, L: +L.toFixed(2), at: at.at, t: [at.t, a.t(p, c), b.t(p, c)] };
  }
  // one letter, or all of them
  page(B, P, H, i) {
    const c = this.c, { el } = c, L = this.mail, day = d => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); if (i === undefined || !L[i]) { B.append(H('Letters'), P(L.length ? 'What came in bottles, the latest first.' : 'None yet.')); const u = el('ul', { className: 'letters' }); L.map((m, k) => [m, k]).reverse().forEach(([m, k]) => u.append(el('li', { className: 'go', tabIndex: 0, role: 'button', onclick: () => c.keeper.log(true, `mail:${k}`), onkeydown: e => { if (e.key === 'Enter') c.keeper.log(true, `mail:${k}`); } }, el('b', { textContent: m.from || m.at || 'No name' }), el('span', { textContent: day(m.d) }), el('small', { textContent: m.t[0].split('. ')[0].replace(/\.$/, '') + '.' })))); B.append(u); return; }
    const m = L[i], O = OUT.side, far = m.who !== undefined && c.family.far.find(p => p.s.id === m.who); B.append(el('button', { className: 'back', textContent: 'Letters', onclick: () => c.keeper.log(true, 'mail') })); const box = el('div', { className: 'letter' }); if (m.at) box.append(el('p', { className: 'at', textContent: m.at })); for (const t of m.t) box.append(P(t)); if (m.from) box.append(el('p', { className: 'from' }, m.from, ...(m.L ? [el('small', { textContent: `${m.L.toFixed(1)} m` })] : []))); if (m.L) box.append(el('i', { innerHTML: `<svg viewBox="-2 -2 ${O.w + 4} ${O.h + 4}" style="width:${clamp(m.L / 5.4 * 100, 22, 100).toFixed(0)}%" aria-hidden="true"><path d="${O.d}"/></svg>` })); B.append(box, P(`Came in a bottle on ${day(m.d)}.`, 'fine'));
    if (far && c.pet && !c.dead) B.append(el('div', { className: 'go_' }, el('button', { className: 'b', textContent: `Call ${far.s.name} back in`, onclick: () => { c.keeper.log(false); c.go('kin'); c.family.call(far.s.id); } })));
  }
}
const c_ = d => d.c.w;
void hyp; void NAME;
