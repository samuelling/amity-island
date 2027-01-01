// The same tank on your iPhone, your iPad, your Mac and in a browser, if you ask for it. Her books travel as one letter, and there are two ways for it: through your own
// iCloud, between the devices with the app (ios/Jawz/Cloud.swift), and through a locked mailbox, which a browser can reach as well (src/box.js).
// No clock decides which device is right. Every tank keeps count of the seconds somebody has spent with it, and the books with more of them are the ones that hold. A device
// that nobody touches only shows her, and never overwrites what you did on another.
import { app, get, keep, seal, post, link } from './host.js';
import { Pet } from './pet.js';
import { box, good, mint as cut, show, read, answer, opened } from './box.js';
import { picture } from './qr.js';

const KEY = 'jawz.tank', THEN = 'jawz.then', WAS = 'jawz.before', PET = 'jawz.pet', KIN = 'jawz.kin', PAST = 'jawz.past', BOOKS = [PET, 'jawz.reef', PAST, KIN, 'jawz.best', 'jawz.card', 'jawz.film', 'jawz.me', 'jawz.next'], ON = 6e4, EVERY = 90, AT_SEA = 12, FORTNIGHT = 12096e5, HOME = 'https://linglab.org/amity-island/', APP = 'amityisland://pair/';
const parse = t => { try { return JSON.parse(t); } catch { return null; } }, mint = () => Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join(''), names = L => Array.isArray(L) ? L.filter(v => typeof v === 'string').slice(-20) : [];
// which devices have the tank, what they are called, and when each last had company
const people = w => Object.fromEntries(Object.entries(w && typeof w === 'object' ? w : {}).filter(([, v]) => Array.isArray(v) && typeof v[0] === 'string' && v[1] > 0).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8)), both = (a, b) => { const o = { ...a }; for (const k in b) if (!(o[k]?.[1] >= b[k][1])) o[k] = b[k]; return people(o); };
const times = h => Object.fromEntries(Object.entries(h && typeof h === 'object' ? h : {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 8));
// a device in a sentence: "on your iPad", but "in Chrome on your Mac"
const WEB = / on (a|an) /, yours = n => WEB.test(n) ? n.replace(WEB, ' on your ') : `your ${n}`, where = n => `${WEB.test(n) ? 'in' : 'on'} ${yours(n)}`, cap = t => t[0].toUpperCase() + t.slice(1);
// what this tank knows of itself: a name nobody sees, the seconds of company it has had, how many of them have gone out in a letter, the tanks that went into it, and has: the
// last letter of each device that is in these books
const own = () => { const s = parse(get(KEY)); return s?.v === 1 && typeof s.id === 'string' ? { v: 1, id: s.id, use: s.use >= 0 ? s.use : 0, out: s.out >= 0 ? s.out : 0, was: names(s.was), who: people(s.who), has: times(s.has) } : { v: 1, id: mint(), use: 0, out: 0, was: [], who: {}, has: {} }; };
// nobody has ever lived here
export const bare = (g = get) => !g(PET) && !g(PAST) && !(parse(g(KIN))?.line?.length > 0);
// a letter is opened with care: it may be damaged, or from a later version than this one. off: it is over by this way. moved: everybody has gone to another box
export function open(text) {
  const l = parse(text); if (!l || typeof l !== 'object') return null; if (l.v !== 1) return l.v > 1 ? { later: true } : null; if (l.off) return { off: true, t: +l.t || 0 }; if (l.moved) return good(l.moved) ? { moved: l.moved } : null; if (typeof l.id !== 'string' || !(l.use >= 0) || !l.kept || typeof l.kept !== 'object') return null;
  const kept = {}; for (const k of BOOKS) if (typeof l.kept[k] === 'string') kept[k] = l.kept[k]; const pet = kept[PET] ? Pet.load(kept[PET]) : null; if (kept[PET] && !pet) return null; const b = l.box, key = b && b.t > 0 && (b.k === null || good(b.k)) ? { k: b.k, t: b.t } : null;
  return { id: l.id, use: l.use, was: names(l.was), who: people(l.who), has: times(l.has), by: String(l.by ?? ''), done: !!l.done, at: +l.at || 0, box: key, kept, pet };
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
  constructor() {
    this.me = own(); this.c = null; this.seen = -1e9; this.near = performance.now(); this.last = this.hush = this.fresh = this.lull = 0; this.fore = -1e9; this.wait = this.shown = this.q = null; this.at = { cloud: null, box: null }; this.old = { cloud: false, box: false }; this.big = this.over = false; this.mark = this.sent = this.me.use; this.done = true; if (!post) return;
    if (app) { app.came = t => this.came(t, 'cloud'); app.big = () => { this.big = true; this.redraw(); }; app.opened = o => this.came_in(o); } const first = box.first; box.first = ''; box.came = t => this.came(t, 'box');
    for (const [w, l] of [['cloud', open(post.letter)], ['box', open(first)]]) if (l) this.lies(w, l); const l = this.ahead; if (l) this.write(l); this.mark = this.sent = this.me.use;
  }
  // which ways are open, what a letter that lies there says about ours, a tank that only you can decide about, and books that hold over ours
  get ways() { return post ? ['cloud', 'box'].filter(w => w === 'box' ? box.on : post.on) : []; } get on() { return this.ways.length > 0; }
  says(w) { const l = this.at[w]; return l ? weigh(this.me, l, bare()) : ''; }
  get asks() { const w = this.ways.find(w => this.says(w) === 'ask'); return w ? this.at[w] : null; }
  get ahead() { const L = this.ways.filter(w => this.says(w) === 'take').map(w => this.at[w]); return L.length > 1 && weigh(L[0], L[1]) === 'take' ? L[1] : L[0] ?? null; }
  // a letter lies there. False if it is only a note. The key to the box travels in the letters through iCloud, so that one code is enough for all your devices with the app
  lies(w, l) {
    if (l.later) { this.old[w] = true; return false; } if (l.moved) { if (w === 'box' && l.moved !== box.key) this.key(l.moved, Date.now(), box.lent, false); return false; }
    if (l.off) { this.at[w] = null; if (w === 'box') box.leave(l.t); else if (post.on) { post.on = false; post.set(false); } return false; }
    if (w === 'cloud' && post.on && l.box && l.box.t > box.t) { if (l.box.k) this.key(l.box.k, l.box.t, true); else { this.at.box = null; box.leave(l.box.t); } } this.at[w] = l; return true;
  }
  key(k, t = Date.now(), lent = false, tell = true) { if (k !== box.key) this.at.box = null; box.join(k, t, lent, tell); }
  // the tank is running
  begin(care) {
    this.c = care; if (!post) return; const then = parse(get(THEN)), old = parse(get(WAS)), now = () => { const t = performance.now(); if (this.wait) this.look(true); if (box.on && t - this.seen > 3e4 && t - box.seen > 2e4) box.look(); this.seen = t; }; keep(THEN, null); if (old && !(Date.now() - old.at < FORTNIGHT)) keep(WAS, null); for (const k of ['pointerdown', 'keydown']) addEventListener(k, now, true); setInterval(() => this.tick(), 1000);
    for (const [o, k] of [[document, 'visibilitychange'], [window, 'focus'], [window, 'online']]) o.addEventListener(k, () => this.back()); addEventListener('pagehide', () => { if (!this.over) box.last(); }); const read = () => { const m = /[#&]pair=([\w-]{22})(?![\w-])/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); this.read(m[1]); }; if (app) opened().then(o => setTimeout(() => this.came_in(o), 900)); else { read(); addEventListener('hashchange', read); }
    if (then?.tour) care.show?.(); else if (then?.from && care.pet) care.note(`${care.name}, as you left ${care.w.o} ${where(then.from)}.`, 5); if (this.behind) setTimeout(() => this.send(true), 2500);          // after a choice between two tanks, or if the last letter never left: the others may follow at once
  }
  // a way by which the others do not have our books yet
  get behind() { return this.ways.some(w => this.says(w) === 'send' || w === 'box' && box.empty); }
  // in front again: has anything come in the meantime?
  back() { const now = performance.now(); if (document.hidden || this.over) return; this.fore = now; if (this.wait) this.look(); if (box.on && now - box.seen > 4e3) box.look(); }
  came_in(o) { if (o?.pair) this.read(o.pair); if (o?.next) this.c.visits?.asked(o.next); if (o?.shark) app.visit?.(o.shark); }
  tick() {
    if (document.hidden || this.over) return; const now = performance.now(), idle = now - this.seen, K = this.c.keeper; if (idle < ON && this.c.on) this.me.use += 1; if ((this.shown || this.q) && !(K.page === 'far' && K.box?.classList.contains('open'))) { this.shown?.stop(); this.shown = this.q = null; }
    if (!this.on) return; box.tick(now < this.fresh ? 3 : now - this.near < 3e5 ? 20 : Math.min(idle, now - this.near) > 6e5 ? 300 : 60); if (this.wait) this.look(); if (this.over) return; const more = this.me.use - this.sent, lull = idle > ON ? 2 : idle > 2e4 && box.on ? 1 : 0, now_ = lull > this.lull && (lull > 1 ? more > 0 || !this.done : more > 5); this.lull = lull;
    if (more >= EVERY || now_) { this.c.save(); this.send(lull > 1); }          // every minute and a half, and when you have let go of her: a page in a browser often stays open while you pick up the phone
  }
  // with every closing of the books. away: she is being put down. A browser that is being closed has no time for a letter, so there one always lies ready
  save(away) { if (!post || this.over) return; keep(KEY, JSON.stringify(this.me)); if (!this.on) return; if (away) { if (this.me.use > this.sent || !this.done) this.send(true); } else if (!app && box.on && this.me.use > this.sent && !bare() && !this.ahead && this.may('box', true)) box.ready(JSON.stringify(this.letter(true))); }
  // our books, as one letter
  letter(done) { const kept = {}, me = this.me, at = Date.now(); for (const k of BOOKS) { const v = get(k); if (v) kept[k] = v; } return { v: 1, id: me.id, use: Math.round(me.use), was: me.was, who: both(me.who, { [post.id]: [post.device, at] }), has: times({ ...me.has, [post.id]: at }), by: post.id, at, done, kept }; }
  may(w, done) { if (this.old[w] || w === 'cloud' && !done && performance.now() < this.hush) return false; const l = this.at[w], q = this.says(w); return !q || q === 'send' || q === 'same' && (done && !l.done || w === 'cloud' && (l.box?.t ?? 0) !== box.t); }
  send(done) {
    if (this.over || !this.on || bare() || this.ahead) return; const W = this.ways.filter(w => this.may(w, done)), me = this.me; if (!W.length) return; const l = this.letter(done), key = box.t ? { k: box.key, t: box.t } : null; me.who = l.who; me.has = l.has; me.out = me.use; keep(KEY, JSON.stringify(me)); this.big = false; this.sent = me.use; this.done = done;
    for (const w of W) { this.at[w] = { ...l, box: key, kept: {}, pet: null }; if (w === 'box') box.put(JSON.stringify(l)); else post.put(JSON.stringify(key ? { ...l, box: key } : l)); }
  }
  // a letter has come. True if ours holds all the same
  came(text, w = 'cloud') {
    const l = open(text), me = this.me, now = performance.now(), key = box.key; if (!l || this.over) return false; if (!this.lies(w, l)) { this.wait = this.ahead; if (box.on && box.key !== key) box.look(); this.redraw(); return false; }
    if (l.by === post.id && l.id === me.id && l.use <= me.use) return true; me.who = both(me.who, l.who); if (!this.ways.includes(w)) { this.redraw(); return false; } const q = this.says(w); if (l.by !== post.id) this.near = now;
    if (q === 'take') { this.wait = this.ahead; this.look(); } else if (q === 'send') { if (me.use > l.use + 5 && now - (this.told ?? -1e9) > 2e4) { this.told = now; this.c?.save(); this.send(document.hidden || now - this.seen > ON); } } else if (q === 'ask' && !this.asked) { this.asked = true; this.c?.note?.(`There is another tank ${where(this.device(l))}. See My devices, at the top right.`, 7); } this.redraw(); return q === 'send' || q === 'same';
  }
  device(l) { return l.who[l.by]?.[0] ?? 'other device'; }
  // is this a good moment to go over to the other books? Not in the middle of something, and not for every spoonful while she is only being looked at here
  look(touched) {
    const l = this.wait, c = this.c, now = performance.now(), idle = now - this.seen, used = this.me.use - this.mark; if (!l) return; if (weigh(this.me, l, bare()) !== 'take') { this.wait = null; return; } if (!c || c.games.on || c.tour.on || c.tour.root || c.lapse || c.leaving || c.parting || document.activeElement?.matches?.('input[type=text]')) return;
    if (!c.on || used >= 60 && idle < 45e3) return; if (!touched && idle > ON && !l.done && now - this.fore > 8e3 && now > 3e4 && now - this.last < 6e5) return; this.take(l);
  }
  // their books, in place of ours. What a letter does not mention stays as it is, but for the shark herself: a tank may have lost her
  write(l, kept = l.kept, use = l.use) { const me = this.me, last = me.has[post.id]; if (me.use > me.out + 1 || last && l.has[post.id] !== last) this.lay(); for (const k of BOOKS) if (kept[k] !== undefined || k === PET) keep(k, kept[k] ?? null); this.me = { v: 1, id: l.id, use, out: use, has: { ...l.has }, was: names([...new Set([...me.was, ...l.was, ...(l.id === me.id ? [] : [me.id])])].filter(v => v !== l.id)), who: both(me.who, l.who) }; keep(KEY, JSON.stringify(this.me)); }
  // ours are laid aside when they hold something the others do not know of: company that never went out in a letter, or the tank you decided against
  lay() { const kept = {}; for (const k of BOOKS) { const v = get(k); if (v) kept[k] = v; } if (kept[PET]) keep(WAS, JSON.stringify({ at: Date.now(), id: this.me.id, kept })); }
  get before() { const b = parse(get(WAS)); return b?.kept?.[PET] && Date.now() - b.at < FORTNIGHT && Pet.load(b.kept[PET]) ? b : null; }
  get most() { return Math.max(this.me.use, this.at.cloud?.use ?? 0, this.at.box?.use ?? 0) + 1; }
  // back to them, here and on the others
  undo() { const b = this.before, me = this.me; if (!b) return; this.c.save(); const use = this.most; this.lay(); for (const k of BOOKS) if (b.kept[k] !== undefined) keep(k, b.kept[k]); Object.assign(me, { use, has: {} }); keep(KEY, JSON.stringify(me)); this.anew(''); }
  take(l) { this.wait = null; this.write(l); this.anew(this.device(l)); }
  // the page starts again, with the books as they are now, and this one writes nothing more, neither into them nor to anybody
  anew(from) { keep(THEN, JSON.stringify({ from, tour: !!this.c?.sights?.on })); seal(); this.over = true; box.sure = box.next = null; post.anew(); }
  // ---------------- what you decide ----------------
  // iCloud, on this device. The first time, a letter from another one gets a moment to arrive. A key that came that way goes with it
  set(on) { if (!post) return; post.on = on; post.set(on); this.asked = true; if (on) { const l = this.at.cloud, w = this.says('cloud'); this.c.save(); if (w === 'take') this.take(l); else if (w === 'send') this.send(false); else if (!w) { this.hush = performance.now() + 9000; setTimeout(() => { if (!this.at.cloud) this.send(document.hidden); }, 9100); } } else if (box.lent) { this.at.box = null; box.leave(); } this.redraw(); }
  // two tanks: whose is it to be? The sharks of the other go to sea, and nobody is lost
  settle(theirs) {
    const l = this.asks, me = this.me; if (!l) return; this.c.save(); const kept = {}; for (const k of BOOKS) { const v = get(k); if (v) kept[k] = v; } const use = this.most;
    if (theirs) { this.lay(); Object.assign(me, { out: me.use, has: {} }); this.write(l, { ...kept, ...l.kept, [PET]: l.kept[PET], [KIN]: sea(l.kept[KIN], living(kept)), [PAST]: past(l.kept[PAST], kept[PAST]) }, use); } else { if (l.pet) keep(WAS, JSON.stringify({ at: Date.now(), id: l.id, kept: l.kept })); keep(KIN, sea(kept[KIN], living(l.kept))); keep(PAST, past(kept[PAST], l.kept[PAST])); Object.assign(me, { use, has: { ...l.has }, was: names([...new Set([...me.was, ...l.was, l.id])]), who: both(me.who, l.who) }); keep(KEY, JSON.stringify(me)); } this.anew('');
  }
  // on the page where a pup gets its name: the one you have already
  get offered() { const l = this.at.cloud; return app && post && !post.on && l?.pet && !l.pet.s.dead && bare() ? { name: l.pet.s.name, sex: l.pet.s.sex, on: this.device(l), take: () => { post.on = true; post.set(true); this.take(l); } } : null; }
  // out of iCloud again, and off on the others as well, or they would put it back
  forget() { post.put(JSON.stringify({ v: 1, off: true })); this.at.cloud = null; this.wait = this.ahead; this.set(false); }
  // ---------------- a browser and the app ----------------
  get web() { return !!post && !app; }
  get shark() { const c = this.c, s = c.pet && !c.dead ? c.pet.s : null; return s ? { name: s.name, L: +s.L.toFixed(1) } : null; }
  // this browser shows a code
  code() { this.shown?.stop(); const s = this.shown = show(post.device, this.shark, box.key, a => this.got(s, a)); s.ready.then(() => { if (this.shown === s) this.redraw(); }); this.c.keeper.log(true, 'far'); }
  // and somebody has answered. From now on both have the same box. Usually their tank lies in it already
  async got(s, a) { if (this.shown !== s) return; if (!a) { this.redraw(); return; } this.shown = null; this.asked = true; this.soon(); this.key(a.key); await box.look(); if (this.over) return; if (this.wait) { this.c.save(); if (this.ahead) this.take(this.ahead); return; } if (this.behind) { this.c.save(); this.send(true); } this.redraw(); }
  soon() { this.fresh = performance.now() + 12e4; }
  // this device has read one, with its camera or from a link
  async read(t) { if (this.q?.t === t) return; const q = this.q = { t, st: 'reading' }; this.shown?.stop(); this.shown = null; this.c.keeper.log(true, 'far'); const r = await read(t); if (this.q !== q) return; Object.assign(q, r.why ? { st: r.why } : { st: 'ask', ...r }); this.redraw(); }
  // yes: our key, or theirs if we have none. Our tank lies in the box before they hear of it
  async yes() {
    const q = this.q, had = box.key; if (q?.st !== 'ask') return; q.st = 'busy'; this.redraw(); let ok = false; try { this.c.save(); if (!had) this.key(q.key ?? cut()); await box.look(); if (this.behind) this.send(true); await box.go(); if (box.lost || box.next !== null) throw new Error('mailbox'); ok = await answer(q, { key: box.key, by: post.device }); if (!ok) q.st = 'old'; } catch { q.st = 'lost'; }
    if (ok) { q.st = 'done'; this.asked = true; this.soon(); this.c.save(); this.send(true); } else if (!had) { this.at.box = null; box.leave(); } this.redraw();
  }
  no() { const q = this.q; this.q = null; if (q?.st === 'ask') answer(q, { no: true }).catch(() => {}); this.redraw(); }
  // this browser goes its own way again. The app can send all browsers away, and tells the other devices with the app
  part() { const k = box.key, t = app ? Date.now() : 0; if (!k) return; this.at.box = null; this.wait = this.ahead; box.leave(t); if (app) { box.bye(k, { v: 1, off: true, t }); this.c.save(); this.send(true); } this.redraw(); }
  redraw() { const c = this.c; if (!c) return; if (c.keeper.page === 'far') c.keeper.fill(); else if (!c.pet && c.on) c.redo?.(); }
  // ---------------- on the page ----------------
  page(B, P, H2) {
    const { el, press, w } = this.c, c = this.c, me = this.me, s = this.shark, n = c.name, on = this.on, l = this.asks, row = (...k) => el('div', { className: 'row' }, ...k), H = t => el('h3', { textContent: t }), quiet = (t, f) => press(t, f, { quiet: true }); B.append(H2('My devices'));
    if (this.q) { this.question(B, P, H, row, this.q); return; }
    if (l) { const o = this.device(l), q = l.pet && !l.pet.s.dead ? l.pet.s : null, twin = q && s && q.name === n; B.append(H('Two tanks'), P(`${q ? `${q.name}, ${q.L.toFixed(1)} m, lives ${where(o)}.` : `There is a tank ${where(o)}, too.`} ${s ? `${n}, ${s.L.toFixed(1)} m, lives here.` : ''} Which tank do you want to have in both? The reef of the other one is gone then. Its sharks go out to sea, and you can call them back in. For two weeks you can also change your mind, here.`), row(press(q && !twin ? `${q.name}’s tank` : `The one ${where(o)}`, () => this.settle(true)), press(s && !twin ? `${n}’s tank` : 'The one here', () => this.settle(false)))); return; }
    if (app) { const all = post.on, tick = el('button', { className: 'tick', textContent: 'One tank everywhere', onclick: () => this.set(!all) }); tick.setAttribute('role', 'switch'); tick.setAttribute('aria-checked', all); B.append(P(s ? `Switch this on, on each of them, and ${n} is the same shark on your iPhone, your iPad and your Mac. Feed ${w.o} on one, and ${w.s} has eaten on the others.` : 'Switch this on, on each of them, and it is the same tank on your iPhone, your iPad and your Mac.'), el('div', { className: 'main' }, tick)); } else if (this.shown) { this.showing(B, P, row, this.shown); return; }
    if (this.old.cloud) B.append(P('Another device of yours has a later version of Amity Island. Update it here, and they can talk to each other.')); if (this.old.box) B.append(P(app ? 'The browser has a later version of Amity Island. Update it here, and they can talk to each other.' : 'Another device of yours has a later version of Amity Island. Load this page again, and they can talk to each other.')); if (this.big) B.append(P('The tank did not fit into your iCloud.'));
    if (!app) { if (box.on) B.append(P(s ? `${n} lives in the app and in this browser. Feed ${w.o} there, and ${w.s} has eaten here.` : 'The app and this browser have the same tank.')); else B.append(P(s ? `${n} can live in the app as well: feed ${w.o} on your phone, and ${w.s} has eaten here. If a shark of yours lives there already, you choose which tank to keep.` : 'Does a shark of yours live in the app? It can live in this browser as well: feed it on your phone, and it has eaten here.'), row(press('Show the code', () => this.code()))); }
    if (box.on && box.lost) B.append(P('The mailbox is out of reach just now. What you do here goes out as soon as it is back.'));
    if (on) { const L = Object.entries(both(me.who, { [post.id]: [post.device, Date.now()] })), u = el('ul', { className: 'diary' }); for (const [id, [k, t]] of L) u.append(el('li', {}, el('span', { textContent: id === post.id ? app ? `This ${k}` : 'This browser' : cap(yours(k)) }), id === post.id ? `has ${w.o} now.` : `last used ${ago(t)}.`)); if (L.length > 1) B.append(H('Who has the tank'), u); else if (app && !box.on) B.append(P('Nothing has come from another device yet. Open Amity Island there, and switch it on in the same place.')); }
    const LOCK = 'through a small mailbox on the internet, locked with a key that only your own devices have. Nobody else can read it there, and that includes us.';
    if (app) { B.append(P('It goes through your own iCloud. Nobody else can read it there, and that includes us. On a Mac with an Apple chip, Amity Island is in the App Store as well. In full screen, with the tour running, it makes a good screen saver.', 'fine')); if (post.on) B.append(row(quiet('Take it out of iCloud', () => this.forget())));
      B.append(H('In a browser'), P(`${box.on ? `${s ? n : 'The tank'} lives in a browser too. For one more, open` : `${s ? n : 'The tank'} can live in a browser too, on any computer. Open`} linglab.org/amity-island there and choose My devices at the top right. ${post.device === 'Mac' ? 'Then show the code, and press the button for this Mac under it.' : `Then point the camera of this ${post.device} at the code.`}`), P(`A browser cannot reach your iCloud, so the tank goes there ${LOCK}`, 'fine')); if (box.on) B.append(row(quiet('Disconnect the browsers', () => this.part()))); }
    else { B.append(P(`It goes ${LOCK}`, 'fine')); if (box.on) B.append(row(quiet('Add another device', () => this.code()), quiet('Disconnect this browser', () => this.part()))); }
    const b = this.before; if (b) { const q = parse(b.kept[PET]); B.append(P(`A copy of the tank that gave way is still here: ${q.name}, ${q.L.toFixed(1)} m, as it was ${ago(b.at)}.`, 'fine'), row(quiet('Go back to that one', () => this.undo()))); }
  }
  // the code, and what to do with it
  showing(B, P, row, s) {
    const { el, press } = this.c, st = s.state, left = Math.max(1, Math.ceil((s.until - Date.now()) / 6e4)), again = t => row(press(t, () => this.code())), ios = /Mac|iPhone|iPad/.exec(post.device)?.[0]; if (st === 'lost') { B.append(P('The mailbox is out of reach just now.'), again('Try again')); return; } if (st === 'old' || st === 'no') { B.append(P(st === 'no' ? 'The other side said no.' : 'This code is no longer good.'), again('Show a new one')); return; }
    const f = el('div', { className: 'code' }); if (st === 'open') f.innerHTML = s.pic ??= picture(APP + s.code); B.append(f, el('ol', { className: 'steps' }, el('li', { textContent: 'Point the camera of your iPhone or iPad at this code.' }), el('li', { textContent: 'Tap the yellow label. Amity Island opens, in its newest version.' }), el('li', { textContent: 'Say yes there.' })), el('div', { className: 'gap wait' }, el('i')), P(st === 'open' ? `Waiting for the other side. The code works once, and for ${left} more minute${left > 1 ? 's' : ''}.` : 'Making a code.', 'fine'));
    if (st === 'open') B.append(row(...(ios ? [press(`The app is on this ${ios}`, () => { location.href = APP + s.code; }, { quiet: true })] : []), press('Copy a link', async () => { const how = await link(`${HOME}#pair=${s.code}`, ''); if (how === 'copied') this.c.note('The link is copied. Open it in the other browser within ten minutes.', 5); }, { quiet: true })), P('The link does the same in another browser: on a second computer, say, or on an Android phone. Send it to nobody else.', 'fine'));
  }
  // somebody shows a code, and this device has read it: is that you?
  question(B, P, H, row, q) {
    const { press } = this.c, s = this.shark, o = q.have, bye = t => row(press(t, () => { this.q = null; this.redraw(); })); if (q.st === 'reading') { B.append(P('One moment.')); return; } if (q.st === 'old') { B.append(P('That code is no longer good. Show a new one, and try again.'), bye('All right')); return; } if (q.st === 'lost') { B.append(P('The mailbox is out of reach just now. Check the connection, and try the code again.'), bye('All right')); return; }
    if (q.st === 'done') { B.append(H('Done'), P(o && s ? `Now ${q.by} asks which of the two tanks you want to keep.` : s ? `${s.name} lives in ${q.by} too now.` : o ? `${o.name} is on the way over.` : `${q.by} has the same tank now.`), bye('All right')); return; }
    B.append(H(o && !s ? `Bring ${o.name} over?` : s ? `Share ${s.name}’s tank?` : 'Share one tank?'), P(`${q.by} is showing the code. Say yes only if that is yours, and in front of you.`), ...(o ? [P(`${o.name}, ${o.L.toFixed(1)} m, lives there.${s ? ' Next, you choose there which of the two tanks to keep.' : ''}`)] : [])); if (q.st === 'busy') { B.append(P('One moment.')); return; } B.append(row(press('Yes', () => this.yes()), press('No', () => this.no(), { quiet: true })));
  }
}
