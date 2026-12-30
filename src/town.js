// What the town makes of it. Once she has had hold of somebody there is a town next to the tank, with a harbormaster, a beach committee and folding chairs; after the town comes the state, after the state the
// Coast Guard, and at the end somebody who does this for a living. Five steps, and none of them comes without Miss Herring, who says plainly what has changed, and gives you one way to calm it and one to
// brace for it. Quiet days bring it down again, a step at a time, the slower the higher it was, and people remember: a second round begins one step up.
// Everything that counts is worked out here, in the books and without a picture, so that test/town.mjs can run whole careers through it. What comes on the water is in boats.js.
// The law in it is real: white sharks have been protected in Massachusetts since 2005, and attracting or catching one has taken a special permit there since 2015 (Division of Marine Fisheries).
import { OUT } from './outlines.js';
import { fresh } from './taste.js';
const DAY = 864e5, clamp = (x, a, b) => x < a ? a : x > b ? b : x, { min, max, random, floor, round } = Math, any = L => L[random() * L.length | 0];
// at: how much ill feeling it takes. eases: how much of it a quiet day of yours takes away at that step
export const STEPS = [
  { at: 0, name: '', eases: 3 }, { at: 1, name: 'An accident', eases: 4, who: 'One offended surfer. Nobody else has heard about it yet.' }, { at: 20, name: 'The town', eases: 8, who: 'The harbormaster, the beach committee, and anybody with a small boat.' },
  { at: 42, name: 'The state', eases: 6.5, who: 'Officials from Massachusetts, with clipboards.' }, { at: 64, name: 'The Coast Guard', eases: 5.5, who: 'A gray boat with a lamp on its roof, by a timetable.' }, { at: 85, name: 'The hunt', eases: 5, who: 'Everybody, and one professional.' }];
export const MOODS = ['', 'talking about it', 'up in arms', 'filling in forms', 'on patrol', 'after her'], TOP = 99;
export const blank = () => ({ v: 1, heat: 0, step: 0, t: 0, top: 0, rounds: 0, n: 0, last: 0, did: {}, seen: [], owed: [], tag: 0, law: 0, danger: 0, way: null, hunt: null, legend: 0, name: '', slip: 0, statue: 0, broke: 0, price: 0 });
// what can be said to a room full of people. k: how much it helps, the first time and after that
export const WORDS = [
  { id: 'sorry', t: '“She is sorry.”', k: [4, 1], r: ['Somebody laughed. Then everybody did. It helped, a little.', 'Nobody laughed this time.'] }, { id: 'again', t: '“It will not happen again.”', k: [6, -4], r: ['They wrote it down.', 'They had written it down the last time.'] }, { id: 'seal', t: '“He looked like a seal.”', k: [-3, -3], r: ['He was in the room.', 'He was in the room again.'] },
  { id: 'vend', t: '“Vending machines are worse.”', k: [2, -1], r: ['A man from the vending machine company stood up.', 'He had brought figures.'] }, { id: 'cake', t: '“I brought cake.”', k: [8, 1], r: ['The first motion of the evening was carried. It was about the cake.', 'It was the same cake.'] }, { id: 'none', t: '“No comment.”', k: [-2, -2], r: ['It was the only thing they printed.', 'They printed it larger.'] }, { id: 'vet', t: '“She has seen a doctor.”', k: [5, 1], r: ['They asked after the doctor.', 'They asked which part of him.'] }];
// how likely the engine is to send her down, and what else protects her, as a share of the danger that is left. kelp: 0 to 1, dive: 0 to 1, might: 0 to 1
export const cover = ({ kelp = 0, dive = 0, might = 0, shut = false, law = false }) => (1 - 0.42 * clamp(kelp * 1.6, 0, 1)) * (1 - 0.32 * dive) * (1 - 0.14 * might) * (shut ? 0.8 : 1) * (law ? 0.75 : 1);

export class Books {
  // s: the page about it in the tank's books
  constructor(s) { this.s = s; }
  get on() { return this.s.step > 0; }
  // the step that the feeling in town would justify
  get due() { let k = 0; for (let i = 1; i < STEPS.length; i++) if (this.s.heat >= STEPS[i].at) k = i; return k; }
  // somebody has been bitten. n: how many it makes for this shark. Says what step that would come to
  bitten(name, n, now = Date.now(), you = false) {
    const s = this.s; this.age(now); if (s.step === 0 && s.rounds) s.heat = max(s.heat, STEPS[min(4, 1 + s.rounds)].at + 1); s.n++; s.last = now; s.heat = clamp(s.heat + (s.n === 1 && !s.rounds ? 8 : 11 + 2.2 * min(n, 5)) + (you ? 2 : 0), 0, 100); if (s.owed.length < 6) s.owed.push(name); if (s.step === 5) s.danger = min(TOP, s.danger + 15); return this.due;
  }
  // some other trouble
  stir(d, now = Date.now()) { const s = this.s; if (!s.step) return; this.age(now); s.heat = clamp(s.heat + d, 0, 100); if (d > 0) s.last = max(s.last, now - 0.2 * DAY); }
  calm(d) { const s = this.s; s.heat = max(0, s.heat - d); }
  // time goes by. o: { shut, kelp, dive, might } as in cover(). Returns 'fell' when it has come down a step
  age(now = Date.now(), o = {}) {
    const s = this.s, d = clamp((now - (s.t || now)) / DAY, 0, 60); s.t = now; if (d <= 0 || !s.step) return ''; const quiet = clamp((now - s.last) / DAY - 0.25, 0, d), law = s.law > now; if (s.step === 5 && !s.hunt) s.danger = min(TOP, s.danger + 22 * d * cover({ ...o, law })); else if (s.step < 5) s.danger = max(0, s.danger - 25 * d);
    // step by step, each at its own pace. Nobody forgets everything in one go while they still sit in a meeting: at most two steps come off at once
    let left = quiet * (o.shut ? 1.3 : 1) * (law ? 1.2 : 1) * (s.tag ? 0.85 : 1), k = s.step, fell = ''; while (left > 1e-6 && k > 0) { const floor_ = k > 1 ? STEPS[k].at - 5 : 0, need = max(0, s.heat - floor_) / STEPS[k].eases; if (need > left) { s.heat -= left * STEPS[k].eases; break; } s.heat = floor_; left -= need; k--; fell = 'fell'; if (s.step - k >= 2) break; } if (fell) { s.step = k; if (k < 5) s.way = null; if (!k) { s.rounds++; s.heat = 0; s.n = 0; s.tag = 0; s.danger = 0; s.price = 0; s.owed.length = 0; } } return fell;
  }
  // one more step, now that everybody has been told
  rise() { const s = this.s; if (s.step < this.due) { s.step++; s.top = max(s.top, s.step); if (s.step === 5) s.danger = max(s.danger, 20); if (s.step >= 4) s.price = max(s.price, s.step === 5 ? 12000 : 2500); } return s.step; }
  // what is said at the meeting
  say(id) { const s = this.s, w = WORDS.find(q => q.id === id), again = s.did['w_' + id] ? 1 : 0; s.did['w_' + id] = (s.did['w_' + id] ?? 0) + 1; const k = w.k[again]; k > 0 ? this.calm(k) : this.stir(-k); return { k, r: w.r[again] }; }
  // days until it is down a step, if nothing else happens
  get left() { const s = this.s; return s.step ? max(0, s.heat - (s.step > 1 ? STEPS[s.step].at - 5 : 0)) / STEPS[s.step].eases : 0; }
  // how a trial would go, 0 to 1. fish: how often she took the person in her last round at the panels, out of ten, or nothing if she has had none
  court(fish, now = Date.now()) { const s = this.s, d = (now - s.last) / DAY; return clamp(0.12 + (fish === null ? 0 : fish <= 1 ? 0.30 : fish <= 3 ? 0.15 : -0.10) + (s.law > now || s.did.law ? 0.16 : 0) + 0.09 * min(3, d) + 0.04 * min(3, s.did.sorry ?? 0) + (s.owed.length ? 0 : 0.08) - 0.03 * max(0, s.n - 6), 0.04, 0.9); }
}

// ---------------- when they are out there ----------------
// a timetable, because it is the Coast Guard: they come at the same minutes of every hour, and stay nine
export const WATCH = [4, 27, 48], STAY = 9;
export const watch = (now = new Date()) => { const m = now.getMinutes() + now.getSeconds() / 60; for (const a of WATCH) if (m >= a && m < a + STAY) return { on: true, left: a + STAY - m }; const n = WATCH.find(a => a > m) ?? WATCH[0] + 60; return { on: false, left: n - m }; };

export class Town {
  constructor(care) { this.c = care; this.t = 3; this.wait = 0; this.calm_ = 0; this.say_ = null; }
  get s() { const E = this.c.eco; return E ? E.s.town ??= blank() : null; }
  get b() { const s = this.s; if (!s) return null; if (this.bk?.s !== s) this.bk = new Books(s); return this.bk; }
  get step_() { return this.s?.step ?? 0; } get on() { return this.step_ > 0; }
  // the beaches are closed. Hardly anybody goes in
  get shut() { return this.step_ >= 2 && !(random() < 0.12); }
  get prep() { const c = this.c, p = c.pet; return { kelp: c.eco?.s.kelp ?? 0, dive: p?.s.dive ?? 0, might: p?.might ?? 0.3, shut: !c.eco?.web.gate }; }
  save() { this.c.save(); this.c.keepReef?.(); }
  // ---------------- what happens ----------------
  // she has had hold of somebody. What the town says to it comes after what Miss Herring says to it
  bitten(a, n) { const s = this.s, c = this.c, p = c.pet; if (!s || !p) return; this.b.bitten(a.w.name, n, Date.now(), a.by === 'you'); s.name = c.name; s.k = c.family.known(p).id; if (n > 2) s.fame = { name: c.name, id: s.k, n, L: +p.s.L.toFixed(2) }; this.wait = Math.max(this.wait, 26); if (!s.slip) s.slip = Date.now() - 5 * 3600e3; this.save(); c.redo(); }
  // somebody else is yours now. The town was after the last one; but it knows the family, and perhaps it is in the family
  heir(p) { const c = this.c, s = this.s, id = c.family.known(p).id; if (s.step && s.k !== undefined && s.k !== id) { Object.assign(s, { step: 0, heat: 0, danger: 0, n: 0, tag: 0, way: null, price: 0, hunt: null, rounds: max(1, s.rounds), owed: [] }); this.save(); c.redo(); } if (!s.fame || s.fame.id === id || p.s.men || !this.of(id, s.fame.id)) return; s.rounds = max(1, s.rounds); p.s.men = { ...fresh(), E: 0.30 }; c.save(); c.note(`The town remembers ${s.fame.name}. ${c.name} has the same smile.`, 7); }
  of(id, from) { const L = new Map(this.c.family.s.line.map(e => [e.id, e])), Q = [id], had = new Set(); while (Q.length) { const e = L.get(Q.pop()); if (!e || had.has(e.id)) continue; had.add(e.id); for (const k of [e.mum, e.dad]) { if (k === from) return true; if (k !== undefined) Q.push(k); } } return false; }
  // seconds until they have found her, if nothing is done about it
  get until() { const s = this.s; if (s?.step !== 5) return null; if (s.danger >= TOP) return 900; return (TOP - s.danger) / (22 * cover({ ...this.prep, law: s.law > Date.now() })) * 86400; }
  stir(d, text) { const s = this.s; if (!s?.step) return; this.b.stir(d); this.wait = Math.max(this.wait, 9); if (text) this.c.note(text, 5.5); this.save(); this.c.redo(); }
  get quiet() { const c = this.c, k = c.bathers.scene?.k; return c.on && !!c.pet && !c.dead && !document.hidden && !c.lapse && !c.games.on && !c.tour.on && !c.tour.root && !c.below.on && !c.ask.on && !c.journey.away && !c.family.scene && !c.board?.up && !(k && k !== 'watch') && !c.fleet?.act && !c.hunted?.on && !document.querySelector('#about.open,#log.open,#shop.open'); }
  step(dt) {
    const c = this.c, s = this.s; this.engine(dt); if (!s || !c.on || c.hunted.on) return; if (this.wait > 0) this.wait -= dt; if ((this.t -= dt) > 0) return; this.t = 1.2; const was = s.step, fell = c.dead ? '' : this.b.age(Date.now(), this.prep); if (c.pet && this.pet_ !== c.pet && !c.dead) { this.pet_ = c.pet; this.heir(c.pet); } if (fell) { c.eco.web.say(s.step ? 'eased' : 'calmed'); this.say_ = s.step ? 'calm' : 'calm0'; this.save(); c.redo(); } if (!s.step && !this.say_ && !(this.b.due > 0)) return; if (!this.quiet || this.wait > 0) return;
    if (s.step === 5 && s.danger >= TOP) { this.now(); return; } if (this.film > 0) { if ((this.film -= 1.2) <= 0) { this.film = 0; s.did.film = 1; if (!c.tour.situation()) this.film = 5; } return; }
    if (this.say_) { const k = this.say_; this.say_ = null; c.tour.grave(k, 1, [[k === 'calm0' ? 'Let’s not' : 'Peace', () => c.tour.away(), 1]]); return; }
    if (this.b.due > s.step) { this.bulletin(s.step + 1); return; } void was; this.slip();
  }
  // Miss Herring, once for every step, before anything of it is seen
  bulletin(k) {
    const c = this.c, s = this.s, T = c.tour, go = f => () => { T.away(); f?.(); }, up = () => { const n = this.b.rise(); s.seen.push([n, Date.now()]); if (s.seen.length > 12) s.seen.shift(); c.eco.web.say('town' + n); this.wait = 20; this.save(); c.redo(); if (n === 4) c.fleet?.hurry?.(); };
    if (k === 1) { T.grave('town1', 2, [['Shut the gate', go(() => { this.gate(true); }), 1], ['I’ll feed her', go(() => c.go('feed'))]]); up(); }
    else if (k === 2) { T.grave('town2', 3, [['I’ll look out for lines', go(() => c.go('town')), 1]]); up(); }
    else if (k === 3) { T.grave('town3', 4, [['Let me see the law', go(() => { c.go('town'); c.keeper.log(true, 'law'); }), 1], ['No more chum', go()]]); up(); }
    else if (k === 4) { T.grave('town4', 4, [['Give me the timetable', go(() => c.go('town')), 1]]); up(); }
    else { T.grave('town5', 5, [['Hide her', go(() => this.hide()), 1], ['Out to sea', go(() => this.flee())], ['Stand trial', go(() => this.trial())]]); up(); if (!s.did.film) this.film = 8; }
  }
  gate(shut) { const c = this.c, W = c.eco.web; if (W.gate !== !shut) { W.gate = !shut; W.say(shut ? 'shut' : 'open'); c.snd.happen({ k: 'bonk', v: 2.2, p: [-1.8, -20, -22] }, c.sim); } this.save(); c.redo(); }
  // ---------------- she gets herself into trouble ----------------
  // now and then, and the more often the better she likes it. Only if there is a way out, and never twice within ten hours
  slip() {
    const c = this.c, s = this.s, p = c.pet, now = Date.now(), T = c.bathers.taste; if (now - s.slip < 10 * 3600e3 || !c.firsts.free || !p || p.s.L < 2.4) return; s.slip = now - 9.4 * 3600e3 * random(); const like = T?.worth('open') ?? 0, k = 0.10 + 0.35 * like + 0.12 * p.as('temper') + 0.15 * p.appetite + 0.20 * min(1, p.s.dull ?? 0); if (random() > k) return; s.slip = now; const { S, s: she, o, p: her } = c.w, open = c.eco.web.gate, h = new Date().getHours(), L = [];
    if (open) L.push(['out', 5, `Somebody saw a fin off the beach last night. ${S} looks rested.`], ['buoy', 4, `${S} went out for an hour. ${S} has brought a buoy. It has a number on it.`], ['boat', 6, `${S} followed a fishing boat all the way into the harbor. It was market day.`]); if (s.tag) L.push(['tag', -3, `${S} has swallowed ${her} own tag. The state now thinks ${she} is a much larger shark.`]); if (h >= 21 || h < 6) L.push(['howl', 3, `${S} has been knocking on the glass. The night watchman has asked to be moved.`]); if (!L.length) return; const [id, d, t] = any(L); if (id === 'tag') s.tag = 0; if (id === 'buoy') c.finds?.add?.('buoy'); d > 0 ? this.b.stir(d) : this.b.calm(-d); c.eco.web.say('slip', id); c.note(t, 7); void o; this.save(); c.redo();
  }
  // ---------------- what you can do about it ----------------
  cd(k, days) { const t = this.s.did[k + '_t'] ?? 0; return max(0, t + days * DAY - Date.now()); } used(k) { const s = this.s; s.did[k] = (s.did[k] ?? 0) + 1; s.did[k + '_t'] = Date.now(); this.save(); this.c.redo(); }
  shorts() { const s = this.s, n = s.owed.pop(), c = this.c; if (!n) return; this.b.calm(4); this.used('shorts'); c.note(any([`New shorts for ${n}. Same size. Same flowers.`, `${n} says thank you. ${n} is still not going in.`, `Shorts for ${n}, with a card. The card says Sorry. It was all they had.`]), 5); }
  fish() { const c = this.c, W = c.eco.web; this.b.calm(7); this.used('fish'); W.s.web.school = max(0.05, W.s.web.school - 0.32); c.note(`Free mackerel for the whole town. ${c.w.S} watched them being carried out.`, 6); }
  // three things to say, and what came of it
  sorry() { const c = this.c, L = [...WORDS].sort(() => random() - 0.5).slice(0, 3); this.used('sorry'); c.ask.put('The town hall is full. Somebody hands you a microphone, and it whistles.', L.map(w => [w.t, () => { const o = this.b.say(w.id); c.note(o.r, 6); this.save(); c.redo(); }]), { T: 40, none: () => { this.b.stir(1); c.note('You said nothing for forty seconds. They wrote that down as well.', 5); }, head: 'A public apology' }); }
  read() { const c = this.c, s = this.s; this.b.calm(8); s.law = Date.now() + 2 * DAY; this.used('law'); c.note('You read it out twice. The second time they let you finish.', 5.5); if (c.fleet?.boats?.('state')) c.fleet.away('state'); }
  // the sound of an engine, and a fish for whoever is gone before it is loud
  drill() {
    const c = this.c, p = c.pet, m = c.mind; if (this.at_ || !p || m.busy || c.sim.hunt.busy) { c.note('Not just now.', 2); return; } this.at_ = { t: 0, ok: false }; const v = p.s.dive ?? 0, ok = random() < 0.15 + 0.85 * v; this.at_.ok = ok; m.go(ok ? 'duck' : 'come'); if (!ok) c.near(); this.used('drill');
  }
  // while it lasts
  engine(dt) { const q = this.at_, c = this.c, p = c.pet; if (!q) return; q.t += dt; const b = c.mind?.toys.bell, at = b ? [b.at[0], -0.4, b.at[1]] : [0, 0, 0]; if (q.t < 7) c.snd.hum('motor', 0.9 * min(1, q.t / 1.5) * min(1, (7 - q.t) / 0.8), { p: at, far: 40, rate: 0.8 + 0.35 * min(1, q.t / 3) }); if (q.t > 7.5 && !q.end) { q.end = true; const v = p.s.dive ?? 0; p.s.dive = v + (1 - v) * (q.ok ? 0.22 : 0.30); p.s.dived = Date.now(); if (q.ok) { const T = c.mind.toys, S = c.sim.st.p, f = T.feed(S[0] + 1.5, S[2] + 1.5); if (f) { f.p[1] = S[1] + 1.2; f.wet = true; } } c.note(q.ok ? any([`An engine, and ${c.w.s} was gone. A fish for that.`, `${c.w.S} went down before it was loud.`]) : v < 0.1 ? `${c.w.S} came up to see what it was.` : `${c.w.S} thought about it.`, 4.5); this.save(); c.redo(); } if (q.t > 9) this.at_ = null; }
  // ---------------- the end of it ----------------
  hide() { const s = this.s, c = this.c; s.way = 'hide'; this.gate(true); c.note(`${c.w.S} stays in, deep, and among the kelp. Keep it quiet, and they lose interest.`, 6); this.save(); c.go('town'); }
  // out by the gate, with everybody looking the other way
  flee() { const c = this.c, s = this.s; if (c.family.s.carry?.here) { c.note(`${c.name} is carrying. It will have to be another way.`, 5); return; } s.way = 'sea'; this.gate(false); const n = c.name; c.note(`${n} knows the way.`, 4); s.legend++; s.step = 0; s.heat = 0; s.rounds = max(1, s.rounds); s.danger = 0; s.tag = 0; s.owed.length = 0; s.n = 0; c.eco.web.say('legend', n); this.save(); c.away_('sea'); }
  trial() { const c = this.c; c.fleet?.court?.(this.b.court(this.exhibit)); }
  get exhibit() { const L = this.c.lessons?.s.L.folk?.men; return L?.length ? L.at(-1) : null; }
  // the verdict
  free_() { const c = this.c, s = this.s; s.statue = Date.now(); s.step = 0; s.heat = 0; s.rounds = max(1, s.rounds); s.danger = 0; s.way = null; s.tag = 0; s.owed.length = 0; s.n = 0; c.eco.web.say('acquitted', c.name); this.save(); c.redo(); }
  // ninety-nine percent. The last one is yours
  now() { const c = this.c, s = this.s; s.hunt ??= { t: Date.now(), ph: 0, k: c.pet.s.id }; this.save(); c.hunted.begin(); }
  // ---------------- under Trouble ----------------
  words() {
    const s = this.s, c = this.c, { S, o } = c.w, d = this.b.left, t = d < 0.8 ? 'less than a day' : d < 1.6 ? 'about a day' : `about ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][clamp(round(d), 2, 7)]} days`;
    if (s.step === 1) return `So far it was an accident. If nothing else happens, it is forgotten in ${t}. A full shark and a shut gate help.`; if (s.step === 2) return `The beaches are closed, and small boats come out to try their luck. If you see a line, cut it. ${t[0].toUpperCase() + t.slice(1)} of quiet, and they put the chairs away.`; if (s.step === 3) return `The state wants to put a tag on ${o}. By law nobody may hunt ${o}, and nobody may lure ${o} either. That includes your chum. Quiet for ${t} would send them home.`;
    if (s.step === 4) { const w = watch(); return `The Coast Guard is ${w.on ? `here for another ${Math.ceil(w.left)} ${Math.ceil(w.left) === 1 ? 'minute' : 'minutes'}` : `due in ${Math.ceil(w.left)} ${Math.ceil(w.left) === 1 ? 'minute' : 'minutes'}`}. While they are, ${S.toLowerCase()} had better stay down. It takes ${t} of quiet to call them off.`; }
    return s.way === 'hide' ? `They are looking for ${o}, and somebody has been hired. Every quiet day counts. So does every meter of kelp.` : `They are looking for ${o}, and somebody has been hired. Hide ${o}, send ${o} out, or stand up in court.`;
  }
  state() { const s = this.s; return s?.step ? s.step === 5 ? 'they are after ' + this.c.w.o : MOODS[s.step] : ''; }
  acts() {
    const c = this.c, s = this.s, { el, press, toggle } = c, P = c.pet, pair = (...e) => el('div', { className: 'pair' }, ...e), later = k => { const h = k / 3600e3; return h > 20 ? 'tomorrow' : h > 1.5 ? `in ${round(h)} hours` : 'in an hour'; }, act = (k, days, t, f, o) => { const w = this.cd(k, days), b = press(w > 0 ? `${t}, ${later(w)}` : t, w > 0 ? () => c.note(`That works again ${later(w)}.`, 3) : f, o); if (w > 0) b.classList.add('later'); return b; }, H = t => el('p', { className: 'lab', textContent: t });
    const g = el('div', { className: 'heat' }, ...STEPS.slice(1).map((q, i) => { const b = el('i'); b.className = i + 1 < s.step ? 'on' : i + 1 === s.step ? 'now' : ''; b.title = q.name; return b; }), el('span', { textContent: STEPS[s.step].name })); g.setAttribute('role', 'img'); g.setAttribute('aria-label', `Step ${s.step} of 5: ${STEPS[s.step].name}`); const out = [g];
    if (s.step === 5) out.push(H('Now'), pair(press('Hide her'.replace('her', c.w.o), () => this.hide(), s.way === 'hide' ? { quiet: true } : {}), press('Out to sea', () => this.flee())), press('Stand up in court', () => this.trial()));
    out.push(H('To calm them')); if (s.owed.length) out.push(press(`Buy ${s.owed.at(-1)} new shorts`, () => this.shorts())); out.push(pair(act('sorry', 0.8, 'Say sorry', () => this.sorry()), act('fish', 1, 'Free fish', () => this.fish()))); if (s.step >= 3) out.push(act('law', 1.6, 'Read them the law', () => this.read()));
    out.push(H(`To keep ${c.w.o} safe`), pair(toggle('Gate shut', () => !c.eco.web.gate, v => this.gate(v)), toggle('Lights out', () => !!c.dark, v => { c.dim(v); c.redo(); })), press('Engine means dive', () => this.drill())); const v = P?.s.dive ?? 0; out.push(el('div', { className: 'dial' }, el('div', {}, el('b', { textContent: 'Goes down at the sound of an engine' }), el('output', { textContent: v < 0.12 ? 'not yet' : v < 0.4 ? 'sometimes' : v < 0.7 ? 'mostly' : 'at once' }))));
    if (s.step === 4) { const w = watch(), h = new Date().getHours(), T = el('table', { className: 'watch' }), row = (a, b) => el('tr', {}, el('th', { textContent: a }), el('td', { textContent: b })); T.append(...WATCH.map(m => row(`:${String(m).padStart(2, '0')}`, `to :${String((m + STAY) % 60).padStart(2, '0')}, every hour`))); void w; void h; out.push(H('Coast Guard. You did not get this from me'), T); }
    if (s.price) out.push(this.poster()); out.push(press('What the law says', () => c.keeper.log(true, 'law'), { quiet: true })); return out;
  }
  poster() { const c = this.c, s = this.s, e = c.el('figure', { className: 'wanted' }); e.append(c.el('b', { textContent: 'Wanted' }), c.el('i', { innerHTML: `<svg viewBox="-3 -3 ${OUT.side.w + 6} ${OUT.side.h + 6}" aria-hidden="true"><path d="${OUT.side.d}"/></svg>` }), c.el('strong', { textContent: c.name }), c.el('span', { textContent: `${c.pet.s.L.toFixed(1)} meters, white underneath. No personality. $${s.price.toLocaleString('en-US')}` })); return e; }
  // the law, as it is, and what it comes to in here
  law(B, P, H) { const c = this.c; B.append(H('What the law says'), P('White sharks have been protected in Massachusetts since 2005, and in United States waters of the Atlantic since 1997. They may not be fished for, kept or killed.'), P('Since 2015 it has taken a special permit there to attract one, to catch one, or to put a tag on one. Attracting means bait, chum, and decoys.'), P(`So the town may not touch ${c.name}, the state has to fill in a form before it does, and the only clear offense so far is your bucket.`), P('From the regulations of the Massachusetts Division of Marine Fisheries. The town, the forms and the bucket are ours.', 'fine')); }
}
void floor;
