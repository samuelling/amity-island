// The tank next door. Two people can have a gate between their tanks: one sends the other a link. After that, when one of the two sharks goes out to sea, she may turn up in the other tank, a strange
// shark with a name tag. Whoever keeps that tank can feed her, take her picture, or show her out, and what they did comes home with her.
// The two tanks write to each other through the mailbox (box.js): one letter to a pair of tanks, locked with a key that only these two have. In it are the two names and the last visits, and whoever
// writes puts what is new to what is there. What comes in was written by somebody else, so every bit of it is looked at before it is used. The letters alone: test/visit.mjs.
import { wire, good, mint } from './box.js';
import { pack, open as unpack } from './meet.js';
import { app, get, keep, link } from './host.js';
import { White } from './white.js';
import { GATE } from './guests.js';
import { whole } from './genes.js';
import { MARK } from './journey.js';
import { FOODS } from './food.js';
import { OUT } from './outlines.js';
import { hyp } from './len.js';
const KEY = 'jawz.next', PICS = 'jawz.next.p', HOME = 'https://linglab.org/amity-island/', MIN = 6e4, HOUR = 36e5, MANY = 6, PIC = 1.1e5, { min, max, abs, random, floor } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const parse = t => { try { return JSON.parse(t); } catch { return null; } }, clean = t => String(t ?? '').replace(/[^\p{L}\p{N} .'’\-]/gu, '').trim().slice(0, 18), num = (x, a, b) => Number.isFinite(+x) ? clamp(+x, a, b) : a, ID = /^[a-z0-9]{6,16}$/, mintId = () => Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[floor(random() * 31)]).join('');
const list = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0] ?? '', foods = L => list([...new Set(L)].map(k => FOODS[k]?.name?.toLowerCase() ?? k)), place = q => q.who ? `${q.who}’s tank` : q.shark ? `${q.shark}’s tank` : 'the tank next door';

// ---------------- what the two write to each other ----------------
// T: the two tanks, each by a name nobody sees: whose it is, who lives there, when it last wrote. V: the last visits. i: which, by: whose shark, code: the shark (meet.js), w: the scars, at and until: when,
// seen: 1 once somebody was there, fed: what there was to eat, bit: there was a quarrel, pic: a picture, done: gone home. off: one of the two has shut the gate for good
export const blank = () => ({ v: 1, T: {}, V: [] });
export function read(text) {
  const l = parse(text); if (!l || typeof l !== 'object' || l.v !== 1) return null; const o = blank(); if (typeof l.off === 'string' && ID.test(l.off)) o.off = l.off;
  for (const [id, t] of Object.entries(l.T && typeof l.T === 'object' ? l.T : {}).slice(0, 4)) if (ID.test(id) && t && typeof t === 'object') o.T[id] = { who: clean(t.who), shark: clean(t.shark), t: num(t.t, 0, 1e15) };
  for (const q of (Array.isArray(l.V) ? l.V : []).slice(-4)) { if (!q || !ID.test(q.i) || !ID.test(q.by) || typeof q.code !== 'string' || q.code.length > 400 || unpack(q.code)?.kind !== 'shark') continue; o.V.push({ i: q.i, by: q.by, code: q.code, w: num(q.w, 0, 15) | 0, at: num(q.at, 0, 1e15), until: num(q.until, 0, 1e15), seen: q.seen ? 1 : 0, fed: (Array.isArray(q.fed) ? q.fed : []).filter(k => typeof k === 'string' && Object.hasOwn(FOODS, k)).slice(0, 12), bit: q.bit ? 1 : 0, done: q.done ? 1 : 0, pic: typeof q.pic === 'string' && q.pic.length < PIC && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(q.pic) ? q.pic : '' }); } return o;
}
// what both know, together. Only the last picture of each shark travels along, or the letter gets too heavy
export function merge(a, b) {
  if (!a || !b) return a ?? b ?? null; const o = { v: 1, T: { ...a.T }, V: [] }, M = new Map(), off = a.off || b.off; if (off) o.off = off; for (const k in b.T) if (!(o.T[k]?.t >= b.T[k].t)) o.T[k] = b.T[k];
  for (const q of [...a.V, ...b.V]) { const p = M.get(q.i); M.set(q.i, p ? { ...p, until: min(p.until, q.until), seen: p.seen | q.seen, bit: p.bit | q.bit, done: p.done | q.done, fed: q.fed.length > p.fed.length ? q.fed : p.fed, pic: q.pic || p.pic } : { ...q }); } return light({ ...o, V: [...M.values()] });
}
const light = o => { o.V = o.V.sort((p, q) => p.at - q.at).slice(-3); const had = new Set(); for (const q of o.V.toReversed()) { if (had.has(q.by)) q.pic = ''; if (q.pic) had.add(q.by); } return o; };

export class Visits {
  constructor(care) { this.c = care; this.t = 1.5; this.live = new Map(); this.guest = null; this.due = null; this.say_ = []; this.calm = 0; this.told = new Set(); this.sec = 1; this.was = 0; }
  // what is kept. id: what the others know this tank by. L: the neighbors. k: the key, who: whose tank, shark: who lives there, t: since when, last: when ours was last there. got: what came home with her
  get s() { if (!this.s_) { const s = parse(get(KEY)), A = v => Array.isArray(v) ? v : []; this.s_ = s?.v === 1 && ID.test(s.id) ? { v: 1, id: s.id, L: A(s.L).filter(q => good(q?.k)).map(q => ({ k: q.k, who: clean(q.who), shark: clean(q.shark), t: num(q.t, 0, 1e15), last: num(q.last, 0, 1e15) })).slice(0, MANY), got: A(s.got).filter(g => g && ID.test(g.i)).slice(0, 6), n: num(s.n, 0, 1e6) } : { v: 1, id: mintId(), L: [], got: [], n: 0 }; } return this.s_; }
  save() { keep(KEY, JSON.stringify(this.s)); }
  get me() { return clean(get('jawz.me')); } get near() { return this.s.L.filter(q => q.shark || q.who); } get on() { return this.s.L.length > 0; }
  // the pictures, on this device alone. The last four
  get pics() { const P = parse(get(PICS)); return P && typeof P === 'object' ? P : {}; } file(i, d) { const P = this.pics, L = this.s.got.map(g => g.i); P[i] = d; for (const k in P) if (k !== i && !L.slice(0, 4).includes(k)) delete P[k]; keep(PICS, JSON.stringify(P)); }
  place(q) { return place(q); }
  // ---------------- letters ----------------
  // fetch what is there and put to it what is new. change: does that, on what both know, and says whether it did anything. One after the other for each neighbor
  sync(q, change = null) { let P = this.live.get(q.k); if (!P) this.live.set(q.k, P = { n: 0, l: null, work: null, wait: [], news: false, read: false, fails: 0 }); if (change) P.wait.push(change); return P.work ??= this.trade(q, P).then(() => { P.fails = 0; return true; }, () => { P.fails++; return false; }).then(v => { P.work = null; return v && P.wait.length ? this.sync(q) : v; }); }
  async trade(q, P) {
    let r = await wire.look(q.k, P.n); if (!r.n && P.n) P.news = true; if (r.text) P.l = merge(read(r.text), P.l); P.n = r.n; P.l ??= blank(); P.read = true;
    for (let i = 0; i < 6; i++) { for (const f of P.wait.splice(0)) if (f(P.l)) P.news = true; if (this.sign(P.l)) P.news = true; if (!P.news) break; r = await wire.lay(q.k, JSON.stringify(light(P.l)), P.n); P.n = r.n; if (r.text || r.bad) { P.l = merge(read(r.text), P.l); continue; } if (r.n) P.news = false; } this.came(q, P.l);
  }
  // whose tank this is
  sign(l) { const t = l.T[this.s.id], m = { who: this.me, shark: clean(this.c.pet && !this.c.dead ? this.c.name : ''), t: Date.now() }; if (t && t.who === m.who && t.shark === m.shark && m.t - t.t < 20 * HOUR) return false; l.T[this.s.id] = m; return true; }
  // what stands in a letter now
  came(q, l) {
    const s = this.s, c = this.c, now = Date.now(), T = Object.entries(l.T).filter(([id]) => id !== s.id).sort((a, b) => b[1].t - a[1].t)[0]?.[1]; if (!s.L.includes(q)) return;
    if (l.off) { s.L = s.L.filter(p => p !== q); this.live.delete(q.k); this.save(); if (this.guest?.q === q) this.out(); if (l.off !== s.id) c.note(`${q.who || 'Somebody'} has shut the gate between your tanks.`, 5); this.fresh(); return; }
    if (T && (T.who !== q.who || T.shark !== q.shark)) { const first = !q.who && !q.shark; q.who = T.who; q.shark = T.shark; this.save(); if (first && (q.who || q.shark)) { c.note(`There is a gate to ${place(q)} now.`, 5); this.line('mh_near'); } this.fresh(); }
    // somebody of theirs is on the way, or was here and found nobody in
    const v = l.V.findLast(v => v.by !== s.id && !v.done && now < v.until); if (v) this.due = { q, v: { ...v } }; else if (this.due?.q === q) this.due = null; const w = l.V.findLast(v => v.by !== s.id && !v.seen && !v.done && now >= v.until && now - v.until < 48 * HOUR); if (w && !this.told.has(w.i)) { this.told.add(w.i); if (c.firsts.free) c.note(`${unpack(w.code)?.name || 'A shark'} from ${place(q)} was here. Nobody was in.`, 6); this.sync(q, l => { const x = l.V.find(x => x.i === w.i); if (!x || x.done) return false; x.done = 1; return true; }); }
    // and what they write about ours: also afterwards, if the letter took its time
    for (const v of l.V) if (v.by === s.id) { const g = s.got.find(g => g.i === v.i), t = c.journey.s?.to; if (g && (v.pic && !g.pic || v.fed.length > g.fed.length)) { g.fed = v.fed; g.seen |= v.seen; if (v.pic && !g.pic) { g.pic = 1; this.file(v.i, v.pic); } this.save(); this.fresh(); } if (t?.i === v.i && (v.seen && !t.seen || v.fed.length && !t.fed || v.pic && !t.pic)) { if (v.pic && !t.pic && c.firsts.free) c.note(`A picture has come from ${place(q)}.`, 5); t.seen = v.seen; t.fed = v.fed.length; t.pic = v.pic ? 1 : 0; c.save(); this.fresh(); } }
  }
  fresh() { const c = this.c; c.redo(); if (c.keeper.page === 'next' && c.keeper.box?.classList.contains('open')) c.keeper.fill(); }
  // ---------------- two tanks, one gate ----------------
  async invite() {
    const s = this.s, c = this.c; if (s.L.length >= MANY) { c.note('There are gates on every side already. Shut one first.', 4); return; } let q = s.L.find(q => !q.who && !q.shark && Date.now() - q.t < 10 * MIN); if (!q) { q = { k: mint(), who: '', shark: '', t: Date.now(), last: 0 }; s.L.push(q); this.save(); this.sync(q); }
    const how = await link(`${HOME}#next=${q.k}`, `${this.me ? `${this.me} has` : 'I have'} opened a gate between our shark tanks.`); if (how === 'copied') c.note('The link is copied. Paste it into a message, to one friend only.', 5); if (!how) this.shut(q, true); this.fresh();
  }
  // the page has opened: by a link? The key is behind the #, a part of the address that browsers keep to themselves
  begin() { if (app) return; const read = wait => { const m = /[#&]next=([\w-]{22})(?![\w-])/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); setTimeout(() => this.asked(m[1]), wait); }; read(900); addEventListener('hashchange', () => read(0)); }
  async asked(k, here = false) {
    const c = this.c, s = this.s; if (!good(k)) { c.note('That link does not hold a gate.', 4); return; } const q = s.L.find(q => q.k === k); if (q) { c.note(q.who || q.shark ? `The gate to ${place(q)} is open already.` : 'That is your own invitation. It is meant for a friend.', 4.5); return; }
    if (!app && !here && /iP(hone|ad)/.test(navigator.userAgent)) { c.ask.put('A friend has opened a gate to your tank. Does your shark live in the app, or here in the browser?', [['In the app', () => { location.href = `amityisland://next/${k}`; }], ['Here', () => this.asked(k, true), true]], { T: 0, head: 'A gate next door' }); return; }
    if (!c.pet || c.dead) { this.later = k; c.note('For a gate you need a shark of your own first.', 5); return; } if (s.L.length >= MANY) { c.note('There are gates on every side already. Shut one first.', 4.5); return; }
    let l; try { const r = await wire.look(k, 0); l = r.text ? read(r.text) : null; if (!l || l.off) { c.note('That gate is not there any more. Ask for a new link.', 5); return; } } catch { c.note('Nobody answers. Open the link again in a while.', 4.5); return; }
    const L = Object.entries(l.T), T = L.find(([id]) => id !== s.id)?.[1]; if (L.length > 1 && !l.T[s.id]) { c.note('Somebody else has gone through that gate already. Ask for a link of your own.', 5.5); return; } const n = T?.shark;
    c.ask.put(`When ${n || 'their shark'} goes out to sea, ${n ? `${n} may` : 'it may'} turn up in your tank, and ${c.name} in theirs. Feed whoever comes, or don’t. Each comes home with a picture.`, [['Open the gate', () => { if (s.L.some(q => q.k === k)) return; const q = { k, who: '', shark: '', t: Date.now(), last: 0 }; s.L.push(q); this.save(); this.sync(q); }], ['Leave it shut', null, true]], { T: 0, head: `A gate to ${T ? place(T) : 'another tank'}` });
  }
  // for good, on both sides
  shut(q, quiet = false) { const s = this.s, P = this.live.get(q.k); if (this.guest?.q === q) this.out(); s.L = s.L.filter(p => p !== q); this.live.delete(q.k); this.save(); (async () => { let n = P?.n ?? 0, l = P?.l ?? blank(); for (let i = 0; i < 5; i++) { l = { ...l, off: s.id, V: [] }; const r = await wire.lay(q.k, JSON.stringify(l), n); if (!r.text && !r.bad && r.n) return; n = r.n; l = merge(read(r.text), l) ?? l; } })().catch(() => {}); if (!quiet) this.c.note(`The gate to ${place(q)} is shut.`, 4); this.fresh(); }
  // ---------------- ours goes over ----------------
  // out of the gate. trip: where it is written down (journey.js). short: sent, for a few hours. wait: in hours, until she gets there
  leave(trip, short = false, wait = short ? 0.01 : 0.3 + 0.9 * random()) {
    const c = this.c, p = c.pet, N = this.near, now = Date.now(); if (!N.length || !p) return null; const q = N.reduce((a, b) => b.last < a.last ? b : a), i = mintId(); if (short) trip.until = now + HOUR * (4 + 4 * random()); const at = now + wait * HOUR, until = max(at + 0.5 * HOUR, trip.until - (short ? 0.02 : 2) * HOUR);
    const code = pack({ kind: 'shark', name: p.s.name, sex: p.s.sex, L: p.s.L, g: p.s.gen, is: p.s.learn?.is, taste: p.s.diet?.taste, from: this.me }), w = p.s.wounds ?? 0, by = this.s.id; q.last = now; trip.to = { k: q.k, i, who: q.who, shark: q.shark }; if (short) trip.short = 1; this.save(); this.sync(q, l => { if (l.V.some(v => v.i === i)) return false; l.V.push({ i, by, code, w, at, until, seen: 0, fed: [], bit: 0, done: 0, pic: '' }); return true; }); return q;
  }
  // she is shown the way
  send(q = null) {
    const c = this.c, J = c.journey, p = c.pet, w = c.w; if (!this.near.length || !p || c.dead || J.away) return; if (q) q.last = 0; const T = p.s.trips?.sent, no = c.family.s.carry?.here ? `${c.name} is carrying. Not now.` : p.s.sit?.left > 0 ? 'Miss Herring is in charge just now, and she says no.' : p.s.whale ? `Not with a whale in the water. ${w.S} would never leave.` : c.town?.step_ > 3 ? 'Not now. There are boats out there, looking.' : T && Date.now() - T < 12 * HOUR ? `${w.S} has only just been. Let them miss ${w.o}.` : c.lapse || c.games.on || c.tour.on || c.family.scene ? 'Not just now.' : ''; if (no) { c.note(no, 4); return; }
    const W = c.eco.web; if (!W.gate) { W.gate = true; W.say('open'); } if (c.board) c.desk(null); c.keeper.log(false); J.short = true; J.go(); c.note(`${c.name} is on ${w.p} way out.`, 4);
  }
  // what stands written about her over there
  word(trip) { const to = trip?.to, q = to && this.s.L.find(q => q.k === to.k), v = q && this.live.get(q.k)?.l?.V.find(v => v.i === to.i); return v ? { q, v } : null; }
  // before she comes home, the last letter from over there should be in. It is not waited for very long
  ready(trip) { const q = trip?.to && this.s.L.find(q => q.k === trip.to.k); if (!q) return true; const now = Date.now(); this.since ??= now; if (!this.asked_) { this.asked_ = true; this.sync(q); } const P = this.live.get(q.k); return !!P?.read && !P.work || now - this.since > 9000; }
  // called back before it was time
  early(trip) { const w = this.word(trip); if (w) this.sync(w.q, l => { const v = l.V.find(v => v.i === w.v.i), now = Date.now(); if (!v || v.until <= now) return false; v.until = now; return true; }); }
  // she is home. What has come with her
  home(trip) { const t = trip?.to; this.since = this.asked_ = null; if (!t) return null; const w = this.word(trip), v = w?.v, g = { i: t.i, who: clean(t.who), shark: clean(t.shark), t: Date.now(), fed: v?.fed ?? [], bit: v?.bit ?? 0, seen: v?.seen ?? 0, pic: v?.pic ? 1 : 0 }, s = this.s; s.got = [g, ...s.got.filter(o => o.i !== t.i)].slice(0, 6); s.n++; if (v?.pic) this.file(t.i, v.pic); this.save(); if (w) this.sync(w.q, l => { const x = l.V.find(x => x.i === t.i); if (!x || x.done) return false; x.done = 1; return true; }); this.line(g.fed.length ? 'mh_back_fed' : 'mh_back_not', 0); return { ...g, place: place(g), foods: foods(g.fed) }; }
  // ---------------- somebody else’s shark ----------------
  get room() { const c = this.c; return !!(c.on && c.pet && !c.dead && c.eco && !c.lapse && !c.games.on && !c.tour.on && !c.tour.root && !c.below.on && !c.hunted.on && !(c.town?.step_ > 3) && !c.family.scene && !document.hidden); }
  arrive({ q, v }) {
    const c = this.c, G = this.guest, now = Date.now(); if (G?.v.i === v.i) { const o = G.v; G.v = { ...v, seen: v.seen | o.seen, bit: v.bit | o.bit, fed: v.fed.length > o.fed.length ? v.fed : o.fed, pic: v.pic || o.pic }; G.q = q; return; } if (G || now < v.at || now >= v.until || v.done || !this.room) return; const o = unpack(v.code), S = c.sim, r = random, L = c.life(); if (!o || !L) return;
    if (!c.eco.web.gate && !v.seen) { if (!this.told.has('gate' + v.i) && c.firsts.free) { this.told.add('gate' + v.i); S.events.push({ k: 'bonk', v: 1.4, p: [...GATE.at] }); c.note('Something with a name tag is knocking at the gate. It is shut.', 6); } return; }
    const again = v.seen, b = new White(S, { L: o.L, sex: o.sex, g: whole(o.g), girth: 1, wounds: v.w | MARK.tag, p: again ? c.family.out_() : mad(GATE.at, GATE.f, -4.5), f: again ? [1, 0, 0] : [...GATE.f], u: 1, st: again ? 'cruise' : 'enter', to: again ? null : mad(GATE.at, GATE.f, 15), t2: 0, own: r() }), name = o.name || 'A shark'; (L.extra ??= []).push(b);
    b.who = () => [name, b.st === 'eat' ? 'after a fish' : b.st === 'leave' ? 'on the way home' : `from ${place(q)}`]; this.guest = { q, v: { ...v }, o, b, name, T: o.sex === 'm' ? { S: 'He', s: 'he', o: 'him', p: 'his' } : { S: 'She', s: 'she', o: 'her', p: 'her' }, t: 0, shot: 0, row: r() < 0.25 ? 50 + 70 * r() : 0, home: false };
    if (!again) { S.events.push({ k: 'bonk', v: 1.1, p: [...GATE.at] }); c.note(`${name} has come in by the gate, from ${place(q)}.`, 6.5); c.eco.web.say('guest', `${name}, from ${place(q)},`); this.line('mh_guest', 20); this.mark({ seen: 1 }); } this.fresh();
  }
  // something has happened here that they should know about at home
  mark(o) { const G = this.guest; if (!G) return; Object.assign(G.v, o); const { i } = G.v, n = { ...o }; this.sync(G.q, l => { const v = l.V.find(v => v.i === i); if (!v) return false; let d = false; for (const k in n) if (JSON.stringify(v[k]) !== JSON.stringify(n[k])) { v[k] = n[k]; d = true; } return d; }); }
  out() { const G = this.guest, b = G?.b; if (!b || b.st === 'leave') return; if (!this.c.family.gate) { if (!G.home) { G.home = true; this.c.note(`${G.name} wants to go home. The gate is shut.`, 5); } return; } b.st = 'leave'; b.ph1 = 0; b.t2 = 0; b.fish = null; this.fresh(); }
  gone() { const G = this.guest, c = this.c, L = c.life(); if (!G) return; this.guest = this.due = null; if (L) L.extra = (L.extra ?? []).filter(q => q !== G.b); if (c.chosen === G.b) c.beside(); const { i } = G.v; this.sync(G.q, l => { const v = l.V.find(v => v.i === i); if (!v || v.done) return false; v.done = 1; return true; }); if (c.pet && !c.dead) this.line('mh_guest_bye', 20); this.fresh(); }
  // a fish, right in front of that nose
  treat() { const G = this.guest, c = this.c, T = c.mind?.toys; if (!G || !T) return; const b = G.b; if (b.full_ > c.family.t) { c.note(`${G.name} has had enough.`, 3); return; } if (b.st === 'eat' || b.st === 'enter') return; const q = mad(b.p, b.f, 0.9 * b.L + 1.6), n = T.fish.length; T.feed(q[0], q[2]); const x = T.fish.length > n ? T.fish.at(-1) : null; if (!x) return; x.p = [q[0], min(-0.35, q[1] + 0.35), q[2]]; x.wet = true; x.in = T.time; x.v = [0, -0.1, 0]; if (b.st !== 'leave') { b.st = 'eat'; b.fish = x; b.hunt = 11; b.t = 0; b.J ??= b.jaws(); } }
  fed(kind) { const G = this.guest; if (!G) return; const k = Object.hasOwn(FOODS, kind) ? kind : 'mackerel', first = !G.v.fed.length; this.mark({ fed: [...G.v.fed, k].slice(-12) }); this.c.note(first ? `${G.name} took it. They will hear about that at home.` : `${G.name} took it.`, first ? 4.5 : 2.4); if (first) { this.line('mh_guest_fed', 20); this.fresh(); } }
  // a picture for the people at home: from the side with the tag on it, with the reef behind if that can be had
  async shoot(quiet = false) {
    const G = this.guest, c = this.c, S = c.sim; if (!G || G.busy) return false; const b = G.b, F = b.frame(0.36), L = b.L, R = S.rock, D = 1.02 * L + 0.9, r = F.r; let e = null, best = -1e9;
    for (const [x, y, z] of [[1, 0.05, 0.35], [1, 0.18, 0.1], [1, -0.12, 0.3], [1, 0.05, -0.15], [-1, 0.05, 0.35], [-1, 0.18, 0.1]]) { const q = [0, 1, 2].map(i => F.c[i] + (-r[i] * x + (i === 1 ? y : 0) + F.f[i] * z) * D); if (q[1] > -0.5 || max(abs(q[0]), abs(q[2])) > 84) continue; const d = [0, 1, 2].map(i => F.c[i] - q[i]), at = k => R ? R.d(q[0] + d[0] * k, q[1] + d[1] * k, q[2] + d[2] * k) : 9; if ([0, 0.3, 0.6, 0.85].some(k => at(k) < 0.45)) continue; const v = (x > 0 ? 1 : 0) + (min(at(2), at(3.2), at(5)) < 1 ? 0.8 : 0) - 0.3 * abs(y); if (v > best) { best = v; e = q; } }
    if (!e) { if (!quiet) c.note(`${G.T.S} will not hold still.`, 2.6); return false; } G.busy = true;
    try { const cv = await c.picture({ p: e, q: mad(F.c, F.f, 0.05 * L), w: 960, h: 580, half: 0.36, look: { lamp: 7 } }); let d = ''; for (const Q of [0.8, 0.7, 0.6, 0.48, 0.36]) { d = cv.toDataURL('image/jpeg', Q); if (d.length < 0.95 * PIC) break; } if (d.length >= PIC || this.guest !== G) return false; this.mark({ pic: d }); if (!quiet) { c.snd.shot?.('shutter', { v: 0.6 }); c.note(`The picture goes to ${G.q.who || 'the people next door'}.`, 3.5); } this.fresh(); return true; } catch (x) { console.warn('the picture', x); return false; } finally { G.busy = false; }
  }
  // ---------------- every frame ----------------
  // one of Miss Herring’s remarks, once it is quiet. gap: how many hours from one to the next of the same kind
  line(k, gap = 0) { const S = this.said ??= {}, now = Date.now(); if (gap && now - (S[k] ?? 0) < gap * HOUR) return; S[k] = now; if (!this.say_.includes(k)) this.say_.push(k); }
  step(dt) {
    const c = this.c; if (!c.on) { if (this.guest) this.drop(); return; } const G = this.guest; if (G) this.drive(G, min(dt, 0.25)); if ((this.sec -= dt) < 0) { this.sec = 1; if (this.later && c.pet && !c.dead && c.firsts.free) { const k = this.later; this.later = null; this.asked(k, true); } if (this.due) this.arrive(this.due); const t = c.journey.s; if (t && !t.to && t.until - Date.now() > 3 * HOUR && this.near.length && this.leave(t, false, 0.03)) c.save(); }
    this.calm = c.firsts.free && !c.corner.on && !c.journey.tell.length && !document.hidden ? this.calm + dt : 0; if (this.say_.length && this.calm > 2.5) { this.calm = 0; const k = this.say_.shift(); c.corner.say(k, k.startsWith('mh_back') && this.s.got[0]?.pic ? { stay: 14, btn: ['See the picture', () => c.keeper.log(true, 'next')] } : {}); }
    if (!this.on || document.hidden || (this.t -= dt) > 0) return; const open = c.keeper.page === 'next' && c.keeper.box?.classList.contains('open'), bad = max(0, ...this.s.L.map(q => this.live.get(q.k)?.fails ?? 0)); this.t = bad ? min(300, 8 * 2 ** bad) : open ? 8 : this.guest || this.due || c.journey.s?.to ? 40 : 150; for (const q of [...this.s.L]) this.sync(q);
  }
  drop() { const G = this.guest, L = this.c.life(); this.guest = null; if (G && L) L.extra = (L.extra ?? []).filter(q => q !== G.b); }
  drive(G, dt) {
    const c = this.c, F = c.family, b = G.b, v = G.v, n = Math.ceil(dt / 0.05), h = dt / n, now = Date.now(); G.t += dt; if (!c.pet || c.dead || !c.eco) { this.gone(); return; } if (now > v.until && b.st === 'cruise') this.out();
    for (let i = 0; i < n; i++) {
      if (b.st === 'enter') { if (b.go(b.to, 1.1, h, { raw: true, steep: 0.4 }) < 2.5) { b.st = 'cruise'; b.to = null; if (c.firsts.free) c.see(b); } continue; } if (b.st === 'leave') { F.leave(b, h); if (b.st === 'wait') b.st = 'cruise'; if (b.out) { this.gone(); return; } continue; } const f = b.fish; if (F.bite(b, h)) { if (f?.gone && f !== G.last && b.ate !== G.ate) { G.last = f; G.ate = b.ate; this.fed(f.kind); } continue; }
      // round the reef, and now and then over to whoever lives here, to have a look
      if (!b.to || (b.left -= h) < 0) { const P = F.her, see = P.on && random() < 0.35; b.to = see ? mad(P.p, P.f, 5 + P.L) : F.out_(); b.left = see ? 9 : 34; } if (b.go(b.to, 0.95, h, { off: F.shyOf(b, 1.15) }) < 3.5) b.to = null;
    }
    // somebody takes a picture, sooner or later
    if (!v.pic && !G.busy && G.t > 16 && b.st === 'cruise' && G.t - G.shot > 7) { G.shot = G.t; if (b.p[1] < -3 && (c.firsts.free || G.t > 60)) this.shoot(true); }
    if (G.row && G.t > G.row && !v.bit && b.st === 'cruise' && c.firsts.free) { G.row = 0; const P = F.her; if (P.on && abs(P.L - b.L) < 0.9) { b.wounds |= MARK.bite; this.mark({ bit: 1 }); c.sim.events.push({ k: 'snap', p: [...b.p], v: 1 }, { k: 'gash', p: [...b.p], kg: 0.3, v: b.f.map(x => x * b.u) }); c.note(`${c.name} and ${G.name} have had words. There were teeth in it.`, 5); } }
  }
  // ---------------- on the page ----------------
  get asks() { return !!this.guest && !this.guest.v.fed.length && this.guest.b.st !== 'leave'; }
  state() { return this.guest ? `${this.guest.name} is here` : ''; }
  line_() { const G = this.guest, q = G?.q; return !G ? '' : G.b.st === 'leave' ? `${G.name} is on the way home.` : `${G.name}, ${G.o.L.toFixed(1)} m, is here from ${place(q)}. ${G.v.fed.length ? `${G.T.S} has had ${foods(G.v.fed)}.` : `Nobody has offered ${G.T.o} anything.`}`; }
  acts(press, pair) { const G = this.guest, c = this.c, n = G?.name; return !G ? [] : [...(G.b.st === 'leave' ? [] : [pair(press(`Throw ${G.T.o} a fish`, () => { c.shadowOf(G.b); this.treat(); }), press(`Go to ${n}`, () => c.shadowOf(G.b), { quiet: true })), pair(press('Take a picture', () => this.shoot(), { quiet: true }), press(`Show ${G.T.o} out`, () => this.out(), { quiet: true }))])]; }
  tab(press) { return press('Next door', () => this.c.keeper.log(true, 'next'), { quiet: true }); }
  // while she is out: where that is, as far as anybody knows
  where(t) { return !t?.to || !t.short && !t.to.seen ? '' : `${t.short && !t.to.seen ? 'Gone over to' : 'In'} ${place(t.to)}.`; }
  news(t) { if (!this.where(t)) return ''; const w = this.c.w, v = this.word(t)?.v, n = t.to.who || 'They'; return `${!t.to.seen ? `Nobody over there has seen ${w.o} yet.` : v?.fed.length ? `${n} ${t.to.who ? 'has' : 'have'} given ${w.o} ${foods(v.fed)}.` : `${n} ${t.to.who ? 'has' : 'have'} seen ${w.o}. Nobody has offered ${w.o} anything.`}${t.to.pic ? ' There is a picture.' : ''} ${t.short ? `${w.S} stays a few hours. The bell calls ${w.o} back.` : ''}`.trim(); }
  page(B, P, H2) {
    const c = this.c, { el, press } = c, s = this.s, mine = c.pet && !c.dead ? c.name : '', w = c.w, pics = this.pics, h = t => el('h3', { textContent: t }), N = this.near, trip = c.journey.s, v = this.word(trip)?.v, B_ = (t, f, q) => el('button', { className: `b${q ? ' q' : ''}`, textContent: t, onclick: f }); B.append(H2('Next door'), this.plan(N[0]));
    B.append(P(`Two tanks, and a gate between them. When ${mine || 'your shark'} goes out to sea, ${mine ? w.s : 'it'} can turn up in a friend’s tank, with a name tag on. They may feed ${mine ? w.o : 'it'} or not. ${mine ? w.S : 'It'} comes home with a picture, and theirs may turn up in yours.`));
    for (const q of N) { const r = el('div', { className: 'door' }, el('strong', { textContent: place(q)[0].toUpperCase() + place(q).slice(1) }), el('span', { textContent: trip?.to?.k === q.k && trip.to.seen ? `${mine} is there now` : this.guest?.q === q ? `${this.guest.name} is over here` : q.shark && q.who ? `${q.shark} lives there` : '' }), B_('Shut', () => this.shut(q), true)); B.append(r); }
    if (mine && N.length && !c.journey.away) B.append(el('div', { className: 'go_' }, ...N.slice(0, 3).map((q, i) => B_(N.length > 1 ? `Send ${w.o} to ${place(q)}` : `Send ${mine} over`, () => this.send(q), i > 0)))); else if (trip?.to) B.append(P(this.news(trip) || `${mine} is out at sea, and may turn up there.`, 'big'));
    if (v?.pic) B.append(this.print(el, B_, v.pic, `${mine}, in ${place(trip.to)}`, 'Just now', place(trip.to)));
    const wait = s.L.length - N.length, inp = el('input', { type: 'text', maxLength: 18, placeholder: 'Your name, if you like', value: this.me, autocomplete: 'given-name', spellcheck: false }), name = () => keep('jawz.me', clean(inp.value) || null); inp.setAttribute('aria-label', 'Your name'); inp.onkeydown = e => e.stopPropagation(); inp.onchange = name; if (N.length) B.append(h('Another friend')); B.append(el('div', { className: 'mine' }, inp), el('div', { className: 'go_' }, B_('Invite a friend', () => { name(); this.invite(); }, N.length > 0))); if (wait) B.append(P(`${wait > 1 ? `${wait} invitations are` : 'One invitation is'} still out. The gate opens when your friend opens the link.`, 'fine'));
    if (s.got.length) { B.append(h(`Where ${mine || 'the shark'} has been`)); for (const g of s.got) { const t = new Date(g.t).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), say = `${g.fed.length ? `They gave ${w.o} ${foods(g.fed)}.` : g.seen ? 'Nobody offered anything.' : 'Nobody was in.'}${g.bit ? ' There was a quarrel.' : ''}`; if (pics[g.i]) B.append(this.print(el, B_, pics[g.i], place(g), `${t}. ${say}`, place(g))); else B.append(el('div', { className: 'door' }, el('strong', { textContent: place(g)[0].toUpperCase() + place(g).slice(1) }), el('span', { textContent: `${t}. ${say}` }))); } }
    B.append(P('The link is for one friend. The two tanks write to each other through a locked mailbox: your names, the sharks, and their pictures. Nobody else can read it.', 'fine')); void press;
  }
  // a picture as it came, and as a card
  print(el, B_, d, t, say, at) { const i = el('img', { alt: t }); i.src = d; return el('figure', { className: 'print' }, i, el('figcaption', {}, el('b', { textContent: t[0].toUpperCase() + t.slice(1) }), el('span', { textContent: say }), B_('As a postcard', async () => { const b = await (await fetch(d)).blob(); this.c.post(b, [this.c.name, `in ${at}`], 1, at); }, true))); }
  // the two tanks from the side, the gate between them, and somebody on the way through
  plan(q) {
    const O = OUT.white, n = this.c.pet && !this.c.dead ? this.c.name : 'Yours', k = 62 / O.w, cut = t => t.length > 15 ? t.slice(0, 14) + '…' : t, E = t => t.replace(/[&<>]/g, ''), wave = (x, y, w) => { let d = `M${x} ${y}`; for (let i = 0; i < w / 14; i++) d += `q3.5 ${i % 2 ? 3 : -3} 7 0t7 0`; return d; };
    const e = this.c.el('div', { className: 'plan', innerHTML: `<svg viewBox="0 0 340 128" role="img" aria-label="Two tanks side by side with a gate between them, and a shark on the way through"><rect class="w" x="4" y="26" width="150" height="74" rx="3"/><rect class="w" x="186" y="26" width="150" height="74" rx="3"/><path class="s" d="${wave(4, 26, 150)}M4 26V97q0 3 3 3H151q3 0 3-3V26M186 26V97q0 3 3 3H333q3 0 3-3V26${wave(186, 26, 150)}"/><path class="p" d="M40 70C78 50 118 62 142 66M198 66C226 70 258 52 292 62"/><g class="g"><rect x="150" y="52" width="40" height="28" rx="14"/><path d="M158 55v22M166 53v26M174 53v26M182 55v22"/></g><path class="f" transform="translate(${170 - 31} ${66 - O.h * k / 2}) scale(${k.toFixed(4)})" d="${O.d}"/><text x="79" y="120">${E(cut(n))}</text><text x="261" y="120">${E(cut(q ? q.shark || q.who : 'A friend’s'))}</text></svg>` }); return e;
  }
}
