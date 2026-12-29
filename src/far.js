// The same tank on your iPhone, your iPad and your Mac, if you ask for it. Her books travel as one letter through your own iCloud, and the app carries it (ios/Jawz/Cloud.swift).
// No clock decides which device is right. Every tank keeps count of the seconds somebody has spent with it, and the books with more of them are the ones that hold. A device
// that nobody touches only shows her, and never overwrites what you did on another.
import { app, get, keep, seal, post } from './host.js';
import { Pet } from './pet.js';

const KEY = 'jawz.tank', THEN = 'jawz.then', WAS = 'jawz.before', PET = 'jawz.pet', KIN = 'jawz.kin', PAST = 'jawz.past', BOOKS = [PET, 'jawz.reef', PAST, KIN, 'jawz.best', 'jawz.card', 'jawz.film', 'jawz.me'], ON = 6e4, EVERY = 90, AT_SEA = 12, FORTNIGHT = 12096e5;
const parse = t => { try { return JSON.parse(t); } catch { return null; } }, mint = () => Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join(''), names = L => Array.isArray(L) ? L.filter(v => typeof v === 'string').slice(-20) : [];
// which devices have the tank, what they are called, and when each last had company
const people = w => Object.fromEntries(Object.entries(w && typeof w === 'object' ? w : {}).filter(([, v]) => Array.isArray(v) && typeof v[0] === 'string' && v[1] > 0).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8)), both = (a, b) => { const o = { ...a }; for (const k in b) if (!(o[k]?.[1] >= b[k][1])) o[k] = b[k]; return people(o); };
const times = h => Object.fromEntries(Object.entries(h && typeof h === 'object' ? h : {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 8));
// what this tank knows of itself: a name nobody sees, the seconds of company it has had, how many of them have gone out in a letter, the tanks that went into it, and has: the
// last letter of each device that is in these books
const own = () => { const s = parse(get(KEY)); return s?.v === 1 && typeof s.id === 'string' ? { v: 1, id: s.id, use: s.use >= 0 ? s.use : 0, out: s.out >= 0 ? s.out : 0, was: names(s.was), who: people(s.who), has: times(s.has) } : { v: 1, id: mint(), use: 0, out: 0, was: [], who: {}, has: {} }; };
// nobody has ever lived here
export const bare = (g = get) => !g(PET) && !g(PAST) && !(parse(g(KIN))?.line?.length > 0);
// a letter is opened with care: it may be damaged, or from a later version than this one
export function open(text) {
  const l = parse(text); if (!l || typeof l !== 'object') return null; if (l.v !== 1) return l.v > 1 ? { later: true } : null; if (l.off) return { off: true }; if (typeof l.id !== 'string' || !(l.use >= 0) || !l.kept || typeof l.kept !== 'object') return null;
  const kept = {}; for (const k of BOOKS) if (typeof l.kept[k] === 'string') kept[k] = l.kept[k]; const pet = kept[PET] ? Pet.load(kept[PET]) : null; if (kept[PET] && !pet) return null;
  return { id: l.id, use: l.use, was: names(l.was), who: people(l.who), has: times(l.has), by: String(l.by ?? ''), done: !!l.done, at: +l.at || 0, kept, pet };
}
// me: the tank here. l: the letter. Whose books hold? 'ask': these are two different tanks, and only you can say
export function weigh(me, l, empty = false) {
  const mine = me.was.includes(l.id), theirs = l.was.includes(me.id), more = l.use > me.use + 0.5 ? 'take' : me.use > l.use + 0.5 ? 'send' : ''; if (l.id === me.id) return more || 'same';
  if (mine && theirs) return more || (l.id > me.id ? 'take' : 'send'); return mine ? 'send' : theirs || empty ? 'take' : 'ask';
}
// sharks of another tank go out to sea in this one's family book, and can be called back in
export function sea(book, L) {
  const s = { v: 1, n: 1, of: 0, t: 0, line: [], mate: null, carry: null, pups: [], with: [], sea: [], wild: [], rest: 0, hope: 0, want: 1, ...(parse(book) ?? {}) };
  for (const p of L) { const id = s.n++; s.line.push({ id, name: p.name, sex: p.sex, gen: 1, end: 'sea', L: +p.L.toFixed(2), g: p.gen, is: p.learn?.is }); s.sea.push({ ...p, id, keep: true, whale: null, sit: null, bear: 0 }); } s.sea = s.sea.slice(-AT_SEA); return JSON.stringify(s);
}
const living = kept => { const k = parse(kept[KIN]); return [parse(kept[PET]), ...(k?.with ?? []), ...(k?.sea ?? [])].filter(p => p && !p.dead && Pet.load(JSON.stringify(p))); }, past = (a, b) => JSON.stringify([...(parse(b) ?? []), ...(parse(a) ?? [])].slice(-12));
const ago = t => { const m = (Date.now() - t) / 6e4, d = new Date(t), h = d.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' }), k = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return m < 2 ? 'a moment ago' : m < 60 ? `${Math.round(m)} minutes ago` : k < 1 ? `today at ${h}` : k < 2 ? `yesterday at ${h}` : `on ${d.toLocaleDateString('en', { month: 'long', day: 'numeric' })}`; };

export class Far {
  constructor() { this.me = own(); this.c = null; this.seen = -1e9; this.last = 0; this.wait = null; this.letter = null; this.later = this.big = false; this.hush = 0; if (!post) return; app.came = t => this.came(t); app.big = () => { this.big = true; this.redraw(); };
    const l = open(post.letter); if (l?.later) this.later = true; else if (l?.off) { if (post.on) { post.on = false; post.set(false); } } else if (l) { this.letter = l; if (post.on && weigh(this.me, l, bare()) === 'take') this.write(l); } this.mark = this.sent = this.me.use; this.done = true; }
  get on() { return !!post?.on; } get asks() { const l = this.letter; return this.on && l && weigh(this.me, l, bare()) === 'ask' ? l : null; }
  // the tank is running
  begin(care) {
    this.c = care; if (!post) return; const then = parse(get(THEN)), old = parse(get(WAS)), now = () => { if (this.wait) this.look(true); this.seen = performance.now(); }; keep(THEN, null); if (old && !(Date.now() - old.at < FORTNIGHT)) keep(WAS, null); for (const k of ['pointerdown', 'keydown']) addEventListener(k, now, true); setInterval(() => this.tick(), 1000);
    if (then?.tour) care.show?.(); else if (then?.from && care.pet) care.note(`${care.name}, as you left ${care.w.o} on your ${then.from}.`, 5); if (this.on && this.letter && weigh(this.me, this.letter, bare()) === 'send') setTimeout(() => this.send(true), 2500);          // after a choice between two tanks, or if the last letter never left: the others may follow at once
  }
  tick() { if (document.hidden) return; if (performance.now() - this.seen < ON && this.c.on) this.me.use += 1; if (!this.on) return; if (this.wait) this.look(); if (this.me.use - this.sent >= EVERY) { this.c.save(); this.send(false); } }
  // with every closing of the books. away: she is being put down
  save(away) { if (!post) return; keep(KEY, JSON.stringify(this.me)); if (away && this.on && (this.me.use > this.sent || !this.done)) this.send(true); }
  send(done) {
    if (!this.on || this.later || bare() || !done && performance.now() < this.hush || this.asks || this.letter && weigh(this.me, this.letter, bare()) === 'take') return; const kept = {}, me = this.me; for (const k of BOOKS) { const v = get(k); if (v) kept[k] = v; } const at = Date.now(); me.who = both(me.who, { [post.id]: [post.device, at] }); me.has = times({ ...me.has, [post.id]: at }); me.out = me.use; keep(KEY, JSON.stringify(me)); this.big = false; this.sent = me.use; this.done = done;
    post.put(JSON.stringify({ v: 1, id: me.id, use: Math.round(me.use), was: me.was, who: me.who, has: me.has, by: post.id, at, done, kept }));
  }
  // a letter has come
  came(text) {
    const l = open(text); if (!l) return; if (l.later) { this.later = true; this.redraw(); return; } if (l.off) { this.letter = this.wait = null; if (this.on) { post.on = false; post.set(false); } this.redraw(); return; } if (l.by === post.id && l.id === this.me.id && l.use <= this.me.use) return; this.letter = l; this.me.who = both(this.me.who, l.who); if (!this.on) { this.redraw(); return; }
    const w = weigh(this.me, l, bare()); if (w === 'take') { this.wait = l; this.look(); } else if (w === 'send') { if (this.me.use > l.use + 5 && performance.now() - (this.told ?? -1e9) > 2e4) { this.told = performance.now(); this.c?.save(); this.send(document.hidden); } } else if (w === 'ask' && !this.asked) { this.asked = true; this.c?.note?.(`There is another tank on your ${this.device(l)}. See My devices, at the top right.`, 7); } this.redraw();
  }
  device(l) { return l.who[l.by]?.[0] ?? 'other device'; }
  // is this a good moment to go over to the other books? Not in the middle of something, and not for every spoonful while she is only being looked at here
  look(touched) {
    const l = this.wait, c = this.c, now = performance.now(), idle = now - this.seen, used = this.me.use - this.mark; if (!l) return; if (weigh(this.me, l, bare()) !== 'take') { this.wait = null; return; } if (!c || c.games.on || c.tour.on || c.tour.root || c.lapse || c.leaving || c.parting || document.activeElement?.matches?.('input[type=text]')) return;
    if (!c.on || used >= 60 && idle < 45e3) return; if (!touched && idle > ON && !l.done && now > 3e4 && now - this.last < 6e5) return; this.take(l);
  }
  // their books, in place of ours. What a letter does not mention stays as it is, but for the shark herself: a tank may have lost her
  write(l, kept = l.kept, use = l.use) { const me = this.me, last = me.has[post.id]; if (me.use > me.out + 1 || last && l.has[post.id] !== last) this.lay(); for (const k of BOOKS) if (kept[k] !== undefined || k === PET) keep(k, kept[k] ?? null); this.me = { v: 1, id: l.id, use, out: use, has: { ...l.has }, was: names([...new Set([...me.was, ...l.was, ...(l.id === me.id ? [] : [me.id])])].filter(v => v !== l.id)), who: both(me.who, l.who) }; keep(KEY, JSON.stringify(this.me)); }
  // ours are laid aside when they hold something the others do not know of: company that never went out in a letter, or the tank you decided against
  lay() { const kept = {}; for (const k of BOOKS) { const v = get(k); if (v) kept[k] = v; } if (kept[PET]) keep(WAS, JSON.stringify({ at: Date.now(), id: this.me.id, kept })); }
  get before() { const b = parse(get(WAS)); return b?.kept?.[PET] && Date.now() - b.at < FORTNIGHT && Pet.load(b.kept[PET]) ? b : null; }
  // back to them, here and on the others
  undo() { const b = this.before, me = this.me; if (!b) return; this.c.save(); const use = Math.max(me.use, this.letter?.use ?? 0) + 1; this.lay(); for (const k of BOOKS) if (b.kept[k] !== undefined) keep(k, b.kept[k]); Object.assign(me, { use, has: {} }); keep(KEY, JSON.stringify(me)); this.anew(''); }
  take(l) { this.wait = null; this.write(l); this.anew(this.device(l)); }
  // the page starts again, with the books as they are now, and this one writes nothing more into them
  anew(from) { keep(THEN, JSON.stringify({ from, tour: !!this.c?.sights?.on })); seal(); post.anew(); }
  // ---------------- what you decide ----------------
  set(on) { if (!post) return; post.on = on; post.set(on); this.asked = true; if (on) { const l = this.letter, w = l ? weigh(this.me, l, bare()) : ''; this.c.save(); if (w === 'take') this.take(l); else if (w === 'send') this.send(false); else if (!w) { this.hush = performance.now() + 9000; setTimeout(() => { if (!this.letter) this.send(document.hidden); }, 9100); } } this.redraw(); }          // the first time, a letter from another device gets a moment to arrive
  // two tanks: whose is it to be? The sharks of the other go to sea, and nobody is lost
  settle(theirs) {
    const l = this.asks, me = this.me; if (!l) return; this.c.save(); const kept = {}; for (const k of BOOKS) { const v = get(k); if (v) kept[k] = v; } const use = Math.max(me.use, l.use) + 1;
    if (theirs) { this.lay(); Object.assign(me, { out: me.use, has: {} }); this.write(l, { ...kept, ...l.kept, [PET]: l.kept[PET], [KIN]: sea(l.kept[KIN], living(kept)), [PAST]: past(l.kept[PAST], kept[PAST]) }, use); } else { if (l.pet) keep(WAS, JSON.stringify({ at: Date.now(), id: l.id, kept: l.kept })); keep(KIN, sea(kept[KIN], living(l.kept))); keep(PAST, past(kept[PAST], l.kept[PAST])); Object.assign(me, { use, has: { ...l.has }, was: names([...new Set([...me.was, ...l.was, l.id])]), who: both(me.who, l.who) }); keep(KEY, JSON.stringify(me)); } this.anew('');
  }
  // on the page where a pup gets its name: the one you have already
  get offered() { const l = this.letter; return post && !this.on && l?.pet && !l.pet.s.dead && bare() ? { name: l.pet.s.name, sex: l.pet.s.sex, on: this.device(l), take: () => { post.on = true; post.set(true); this.take(l); } } : null; }
  // out of iCloud again, and off on the others as well, or they would put it back
  forget() { post.put(JSON.stringify({ v: 1, off: true })); this.letter = this.wait = null; this.set(false); }
  redraw() { const c = this.c; if (!c) return; if (c.keeper.page === 'far') c.keeper.fill(); else if (!c.pet && c.on) c.redo?.(); }
  // ---------------- on the page ----------------
  page(B, P, H2) {
    const { el, press, w } = this.c, c = this.c, me = this.me, alive = c.pet && !c.dead, on = this.on, l = this.asks, tick = el('button', { className: 'tick', textContent: 'One tank everywhere', onclick: () => this.set(!on) }); tick.setAttribute('role', 'switch'); tick.setAttribute('aria-checked', on);
    B.append(H2('My devices'), P(alive ? `Switch this on, on each of them, and ${c.name} is the same shark on your iPhone, your iPad and your Mac. Feed ${w.o} on one, and ${w.s} has eaten on the others.` : 'Switch this on, on each of them, and it is the same tank on your iPhone, your iPad and your Mac.'), el('div', { className: 'main' }, tick));
    if (this.later) B.append(P('Another device of yours has a later version of Amity Island. Update it here, and they can talk to each other.')); if (this.big) B.append(P('The tank did not fit into your iCloud.'));
    if (l) { const o = this.device(l), q = l.pet && !l.pet.s.dead ? l.pet.s : null, twin = q && alive && q.name === c.name; B.append(el('h3', { textContent: 'Two tanks' }), P(`${q ? `${q.name}, ${q.L.toFixed(1)} m, lives on your ${o}.` : `There is a tank on your ${o}, too.`} ${alive ? `${c.name}, ${c.pet.s.L.toFixed(1)} m, lives here.` : ''} Which tank do you want to have on both? The reef of the other one is gone then. Its sharks go out to sea, and you can call them back in. For two weeks you can also change your mind, here.`), el('div', { className: 'row' }, press(q && !twin ? `${q.name}’s tank` : `The one on your ${o}`, () => this.settle(true)), press(alive && !twin ? `${c.name}’s tank` : 'The one here', () => this.settle(false)))); return; }
    if (on) { const L = Object.entries(both(me.who, { [post.id]: [post.device, Date.now()] })), u = el('ul', { className: 'diary' }); for (const [id, [n, t]] of L) u.append(el('li', {}, el('span', { textContent: id === post.id ? `This ${n}` : `Your ${n}` }), id === post.id ? `has ${w.o} now.` : `last used ${ago(t)}.`)); if (L.length > 1) B.append(el('h3', { textContent: 'Who has the tank' }), u); else B.append(P('Nothing has come from another device yet. Open Amity Island there, and switch it on in the same place.')); }
    B.append(P('It goes through your own iCloud. Nobody else can read it there, and that includes us. On a Mac with an Apple chip, Amity Island is in the App Store as well. In full screen, with the tour running, it makes a good screen saver.', 'fine')); const row = (...k) => el('div', { className: 'row' }, ...k); if (on) B.append(row(press('Take it out of iCloud', () => this.forget(), { quiet: true }))); const b = this.before; if (b) { const q = parse(b.kept[PET]); B.append(P(`A copy of the tank that gave way is still here: ${q.name}, ${q.L.toFixed(1)} m, as it was ${ago(b.at)}.`, 'fine'), row(press('Go back to that one', () => this.undo(), { quiet: true }))); }
  }
}
