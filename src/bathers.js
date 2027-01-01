// People in the water. A surfer comes in by the gate with his board, sits on it and waits for a wave. A diver swims about and takes pictures. From below both look a good deal like something she eats.
// What she makes of them is worked out in taste.js, out of what her eyes are like and what she has learned; what happens then happens here, and it is slapstick: far more blood than there is in anybody,
// and a few seconds later he comes up in one piece, without his shorts, and says what he thinks.
import { hyp } from './len.js';
import { DIM, BUOY } from './dim.js';
import { GATE } from './guests.js';
import { ISLE, BOWL } from './rock.js';
import { ACTS, face } from './manrig.js';
import { Kitbag, ladder } from './kitbag.js';
import { bleed, blood } from './gore.js';
import { Taste } from './taste.js';
const { A } = DIM, TAU = Math.PI * 2, DAY = 864e5, { sin, cos, min, max, abs, atan2, exp } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[Math.random() * L.length | 0], mix = (a, b, k) => a + (b - a) * k;
const nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a person's frame: x out of his chest, y toward the top of his head, z to his right
const lying = (f, u) => { const y = nrm(f), d = dot(y, u), x = nrm([y[0] * d - u[0], y[1] * d - u[1], y[2] * d - u[2]]); return [...x, ...y, ...cross(x, y)]; }, between = (P, Q, k) => { const m = P.map((v, i) => v + (Q[i] - v) * k), x = nrm(m.slice(0, 3)), y = m.slice(3, 6), d = dot(x, y), w = nrm(mad(y, x, -d)); return [...x, ...w, ...cross(x, w)]; };
// who they are. w: how much of each of the three bodies. The rest is what they look like (men.js)
export const WHO = {
  dale: { name: 'Dale', k: 'surf', he: 'he', w: [1, 0, 0], skin: 0.12, dress: 0, a: [0.03, 0.26, 0.42], b: [0.80, 0.66, 0.28], hair: [0.20, 0.115, 0.05], beard: 0.5, tan: 0.9, seed: 0.31 },
  todd: { name: 'Todd', k: 'surf', he: 'he', w: [0, 1, 0], skin: 0.78, dress: 2, a: [0.62, 0.20, 0.03], b: [0.10, 0.30, 0.50], hair: [0.02, 0.016, 0.012], beard: 0.2, tan: 0.3, seed: 0.62 },
  joanne: { name: 'Joanne', k: 'surf', he: 'she', w: [0, 0, 1], skin: 0.25, dress: 2, a: [0.02, 0.32, 0.34], b: [0.58, 0.42, 0.06], hair: [0.10, 0.045, 0.02], beard: 0, tan: 0.4, seed: 0.87 },
  walt: { name: 'Walt', k: 'dive', he: 'he', w: [0.35, 0.65, 0], skin: 0.15, dress: 3, a: [0.05, 0.10, 0.45], b: [0.55, 0.55, 0.50], hair: [0.34, 0.32, 0.30], beard: 1, tan: 0.5, seed: 0.14 },
  gus: { name: 'Gus', k: 'dive', he: 'he', w: [0.9, 0.1, 0], skin: 0.45, dress: 3, a: [0.50, 0.05, 0.04], b: [0.05, 0.05, 0.06], hair: [0.03, 0.02, 0.015], beard: 0.2, tan: 0.2, seed: 0.48 },
};
const SURF = ['dale', 'todd', 'joanne'], DIVE = ['walt', 'gus'], HE = { it: ['it', 'it', 'its', 'It', 'Its'], he: ['he', 'him', 'his', 'He', 'His'], she: ['she', 'her', 'her', 'She', 'Her'] };
export const blank = () => ({ v: 1, next: 0, came: 0, hits: 0, last: 0, by: {}, open: 0 });

export class Bathers {
  constructor(care) { this.c = care; this.list = []; this.bits = []; this.ropes = []; this.t = 0; this.bag = null; this.scene = null; this.due = []; this.fetching = false; this.gone = 0; }
  get S() { return this.c.sim; } get s() { const E = this.c.eco; return E ? E.s.surf ??= blank() : null; }
  get taste() { const p = this.c.pet; if (!p) return null; if (this.ta?.pet !== p) this.ta = new Taste(p); return this.ta; }
  // how many she has had hold of, this one
  get n() { return this.c.pet?.s.men?.n ?? 0; }
  // how much of this is on the menu: 0 nothing yet, 1 surfers, 2 divers as well
  get known() { const n = this.s?.hits ?? 0; return n > 1 ? 2 : n; }
  // is there anybody in the water she would go for
  get bait() { return this.list.some(a => a.meal && a.q.st === 'swim' || a.st === 'held'); }
  has(a) { return this.list.includes(a); } later(t, f) { this.due.push({ t, f }); }
  // ---------------- who comes, and when ----------------
  // the first one: a shark that hunts, a gate that is open, and a day on which nothing else is new
  due_(now = Date.now()) {
    const c = this.c, s = this.s, p = c.pet, W = c.eco?.web; if (!s || !p || c.dead || !W?.gate || this.list.length || this.fetching || !c.firsts.free || document.hidden) return false; if (!s.came) return p.s.L > 2.95 && c.firsts.facts().d > 27 && now - (c.firsts.s?.last ?? 0) > 20 * 3600e3 && p.appetite > 0.3;
    return now > s.next && !c.town?.shut && p.s.L > 2.5;
  }
  // the next one, in days of yours
  rest(d = 1.4 + 2.2 * Math.random()) { const s = this.s; if (s) s.next = Date.now() + d * DAY; }
  // let somebody in. id: who. o.by: 'gate' or 'rope', o.at: where he is let down
  async bring(id, o = {}) {
    const c = this.c, L = c.life(); if (this.fetching || !L) return null; this.fetching = true; try { await L.crew(); await (this.bag ??= new Kitbag(L.G)).ready(L.base); } catch { this.fetching = false; return null; } this.fetching = false; if (!c.on || !c.eco || c.lapse || c.hunted?.on) return null;
    const w = WHO[id], s = this.s, f = GATE.f, r = Math.random, a = this.body(id, w, 'in', mad(GATE.at, f, -3.5), [f[0], f[2]]); a.goal = this.spot(); if (w.k === 'surf') a.bd = { p: [...a.p], v: [0, 0, 0], f: [0, 1, 0], u: [-f[0], 0, -f[2]], w: 0 }; void r;
    if (o.by === 'rope') { const q = o.at ?? a.goal; a.st = 'down'; a.p = [q[0], 34, q[1]]; a.goal = o.at ? a.goal : [q[0] + 4, q[1] + 3]; a.R = face([1, 0, 0]); a.h = [1, 0]; if (a.bd) this.under(a); this.rope(a, 32); }
    this.list.push(a); if (s) { s.came++; s.last = Date.now(); s.by[id] = (s.by[id] ?? 0) + 1; this.rest(); c.save(); } return a;
  }
  // one of them, to begin with. h: which way he looks
  body(id, w, st, p, h) { const L = this.c.life(), r = Math.random; this.bag.J0 = L.men.m.joints[0]; L.cast.add(this); this.S.hunt.folk = this; const a = { k: 'man', id, w, job: w.k, L: 1.8, t: 0, T: 0, sd: w.seed, st, p, v: [0, 0, 0], h, m: L.men.make({ ...w, wet: 1 }), bd: null, meal: null, ask: 6 + 5 * r(), stay: 260 + 160 * r(), seen: 0, of: this, off: false, rig: L.men.rig, R: face([h[0], 0, h[1]]) }; Object.defineProperty(a, 'f', { get: () => a.R.slice(3, 6) });      // which way he lies, for whoever wants to come at him from behind
    a.who = () => this.says(a); a.q = { man: a, p: [...p], v: [0, 0, 0], f: [1, 0, 0], u: [0, 1, 0], L: 1.7, st: 'off', sub: 1, alarm: 0, saw: 0, ph: 0, flap: 0, tuck: 0, bend: [0, 0], gait: '' }; return a; }
  // over the side of a boat (boats.js). He can swim, after a fashion
  fell(w, p, v) { if (!this.c.life().men) return; const l = hyp(v[0], v[2]) || 1, a = this.body(w.name, w, 'drop', [...p], [v[0] / l, v[2] / l]); a.v = [...v]; a.ask = 7; this.list.push(a); this.yell(a, 1); this.c.redo(); return a; }
  // shouting for the ladder
  flail(a, d) { this.float(a, d); const her = this.S.st.p; this.turn(a, her[0] - a.p[0], her[2] - a.p[2], 0.8, d); if ((a.n = (a.n ?? 0) - d) < 0) { a.n = 1.5 + Math.random(); this.yell(a, 0.9); } this.pose(a, 'shout', d, 1.6, clamp(a.n * 1.5, 0, 1)); if (Math.random() < d * 6) this.S.sl.poke(a.p[0], a.p[2], 0.6, 0.12); if (a.T > 26 && !a.meal || a.T > 75) this.home(a); }
  // which of them it is this time
  pick(k) { const L = k === 'dive' ? DIVE : SURF, s = this.s; if (k !== 'dive' && !s?.came) return 'dale'; return any(L.filter(i => i !== this.was)) ?? L[0]; }
  // where to wait for a wave: open, deep, not far from where she lives, and not over the raft or the island
  spot(R0 = 13, R1 = 42) { const S = this.S, H = S.hunt, h = this.c.mind?.home ?? [BOWL.at[0] + 6, BOWL.at[1] + 2], r = Math.random, need = 5 + S.P.lurk * Math.sqrt(S.P.TL / 4); let b = [28, 22], bs = 1e9; for (let i = 0; i < 90; i++) { const w = r() * TAU, q = R0 + (R1 - R0) * r(), x = h[0] + cos(w) * q, z = h[1] + sin(w) * q; if (max(abs(x), abs(z)) > A - 13 || H.deep(x, z) < need || H.over([x, 0, z], 9) || hyp(x - ISLE.at[0], z - ISLE.at[1]) < ISLE.R + 9 || hyp(x - BUOY.at[0], z - BUOY.at[1]) < 7) continue; const s = q + 0.25 * hyp(x - GATE.at[0], z - GATE.at[2]); if (s < bs) { bs = s; b = [x, z]; } } return b; }
  // the ones you have asked for (Feed)
  order(k) { const c = this.c; if (this.list.length > 1) { c.note('That is enough people for one tank.', 3); return; } const id = this.was = this.pick(k), gate = c.eco?.web.gate, w = WHO[id]; this.asked = true; this.bring(id, gate ? {} : { by: 'rope' }).then(a => { if (!a) return; a.ordered = true; a.stay = 420; c.pet.s.hand = Date.now(); c.note(gate ? `${w.name} is coming in by the gate.` : `The gate is shut, so ${w.name} is let down from above.`, 4); c.shadowOf(a); c.redo(); }); }
  // a surfboard with nobody on it, to see what she does about it (Learn, People)
  empty() {
    const c = this.c, L = c.life(); if (this.list.length) { c.note('There is somebody in the water already.', 3); return; } if (c.journey.away || c.dead) return; if (!this.bag?.P) { (this.bag ??= new Kitbag(L.G)).ready(L.base).then(() => { if (c.on && !this.list.length) this.empty(); }); return; } L.cast.add(this); this.S.hunt.folk = this; const g = this.spot(), y = 6, m = { gone: true, look: { blood: 0 }, now: { ja: 0 }, p: [0, 0, 0] };
    const a = { k: 'man', id: 'board', w: { name: 'The empty board', he: 'it', dress: 9 }, dummy: true, job: 'surf', L: 1.96, t: 0, T: 0, sd: 0.4, st: 'float_', p: [g[0], y, g[1]], v: [0, 0, 0], h: [1, 0], m, R: face([1, 0, 0]), bd: { p: [g[0], y, g[1]], v: [0, 0, 0], f: nrm([1, 0.3, 0.4]), u: [0, 1, 0], free: true, spin: 1 }, meal: null, ask: 7, stay: 110, seen: 0, of: this, off: false }; a.who = () => ['Surfboard', a.bitten ? 'in two pieces' : 'nobody on it']; a.q = { man: a, p: [...a.p], v: [0, 0, 0], f: [1, 0, 0], u: [0, 1, 0], L: 1.7, st: 'off', sub: 1, alarm: 0, saw: 0, ph: 0, flap: 0, tuck: 0, bend: [0, 0], gait: '' }; this.list.push(a); c.note(`An empty board. ${c.w.S} will have seen it.`, 4); c.shadowOf(a); c.redo();
  }
  float_(a, d, dt) { this.fall(a.bd, d); a.p = [...a.bd.p]; a.v = [...a.bd.v]; a.stay -= dt; if (a.stay < 0) { a.st = 'off'; this.c.note('Nobody came for the board, so the keepers took it out.', 4); } }
  // home, all of them, now
  clear() { for (const a of this.list) if (!['held', 'under', 'climb', 'off'].includes(a.st)) this.home(a); }
  strip() { const h = this.S.hunt; if (h.held?.man) { h.held = null; h.quit(4); } if (h.target?.man) h.quit(4); this.list.length = this.bits.length = this.ropes.length = this.due.length = 0; this.scene = null; this.c.life()?.cast.delete(this); }
  // ---------------- every frame ----------------
  step(dt) {
    const c = this.c, S = this.S; for (let i = this.due.length - 1; i >= 0; i--) if ((this.due[i].t -= dt) < 0) this.due.splice(i, 1)[0].f(); if (!c.on || !c.eco || c.lapse) { if (this.list.length || this.bits.length) this.strip(); return; }
    if ((this.t -= dt) < 0) { this.t = 4; if (this.due_()) { const first = !this.s.came, id = this.pick(!first && this.n && Math.random() < 0.3 ? 'dive' : 'surf'); this.was = id; this.bring(id).then(a => { if (a) c.note(first ? 'Somebody has come in by the gate. He has a board.' : a.job === 'dive' ? `A diver has come in by the gate.` : `${a.w.name} has come in by the gate, with a board.`, 5); }); } }
    if (!this.list.length && !this.bits.length && !this.ropes.length) return; const d = min(0.05, dt * S.rate); for (let i = this.list.length - 1; i >= 0; i--) { const a = this.list[i]; this.live(a, d, dt); if (a.st === 'off') { if (S.hunt.target === a.q || S.hunt.held === a.q) { S.hunt.held = null; S.hunt.quit(3); } this.list.splice(i, 1); if (c.chosen === a) c.beside(); c.redo(); } }
    for (let i = this.bits.length - 1; i >= 0; i--) if (this.drift(this.bits[i], d)) this.bits.splice(i, 1); for (let i = this.ropes.length - 1; i >= 0; i--) if (this.haul(this.ropes[i], d)) this.ropes.splice(i, 1); this.look(dt); if (!this.list.length && !this.bits.length && !this.ropes.length) c.life()?.cast.delete(this);
  }
  top(p, m = 24) { return this.S.sl.height(p[0], p[2], m); }
  // which way is up for something that lies on the water at p, and is about that big
  lie(p, s = 0.6) { const h = (x, z) => this.S.sl.height(p[0] + x, p[2] + z, 24); return nrm([h(-s, 0) - h(s, 0), 2 * s, h(0, -s) - h(0, s)]); }
  pose(a, act, d, fast = 1, ...o) { a.m.want = ACTS[act](a.t, a.sd, ...o); a.m.p = a.p; a.m.R = a.R; a.rig.step(a.m, d, fast); }
  turn(a, x, z, w, d) { const l = hyp(x, z) || 1, c = atan2(a.h[1], a.h[0]), e = atan2(z / l, x / l) - c, k = c + clamp(atan2(sin(e), cos(e)), -w * d, w * d); a.h = [cos(k), sin(k)]; }
  go(a, st) { a.st = st; a.t0 = a.t; a.T = 0; }
  // one of them, for a moment
  live(a, d, dt) {
    const S = this.S, c = this.c, q = a.q; a.t += d; a.T += d; const m = a.m; m.look.blood = max(0, m.look.blood - d * (a.st === 'held' ? 0 : 0.05));
    if (q.st === 'held' && a.st !== 'held') this.grabbed(a); this[a.st]?.(a, d, dt); if (a.st === 'off') return;
    // what the hunt sees of him: something about as long as a seal, lying at the top of the water with its flippers out
    const on = ['paddle', 'sit', 'swim', 'film', 'flee', 'ride', 'tuck', 'float_', 'flail'].includes(a.st); if (a.st !== 'held') { q.st = on && !a.bitten ? 'swim' : 'off'; q.p = a.bd && on ? [a.bd.p[0], a.bd.p[1] - 0.12, a.bd.p[2]] : [...a.p]; q.v = [...a.v]; q.f = a.bd && on ? [...a.bd.f] : a.R.slice(3, 6); q.u = a.bd && on ? [...a.bd.u] : [-a.R[0], -a.R[1], -a.R[2]]; if (q.alarm > 0) q.alarm -= d; }
    if (on && !a.bitten) this.eyed(a, dt);
  }
  // ---------------- what she makes of him ----------------
  eyed(a, dt) {
    const c = this.c, S = this.S, P = c.pet, T = this.taste, h = S.hunt; if (!P || !T || c.dead || S.mode !== 'roam') return; const M = h.mouth(), far = dist(M, a.p); if (a.meal !== null && (a.ask -= dt) > 0 || h.busy || c.mind.busy) return; if (a.meal === null && (a.ask -= dt) > 0) return;
    const ap = a.dummy ? max(0.45, P.appetite) : P.appetite; if (far > 62 || ap < 0.03) { a.ask = 3; return; } const is = P.s.learn?.is, bars = !!c.lessons?.s.L.faint.done, look = T.mistakes(Taste.sight(is), bars, c.dark ? 1 : 0) * (1 - 0.8 * T.s.p) * (1 - 0.7 * min(1, 1.25 * T.s.S)) * (P.s.L > 2.9 ? 1 : 0.25) * clamp(0.35 + 1.3 * ap, 0, 1), want = T.goes(ap, 0.55 + 0.9 * P.as('temper')) * (P.s.L > 2.4 ? 1 : 0), r = Math.random();
    a.why = r < want ? 'want' : r < want + (1 - want) * look ? 'wrong' : ''; if (this.sure) a.why = this.sure; a.meal = !!a.why; a.ask = a.meal ? 90 : 55 + 40 * Math.random(); if (a.meal) { if (a.job === 'dive') { a.ask = 12; if (c.firsts.free || this.sure) { c.mind.go('prey', a); c.near?.(); } } else { h.on = true; h.rest = 0; } if (!this.n && !this.scene) { this.scene = { k: 'watch', a, t: 0 }; } } else if (!a.told && (c.firsts.free || a.dummy) && (a.dummy || Math.random() < 0.8)) { a.told = true; c.mind.go('size', a); }
  }
  // she has had a good look, and leaves it at that (the mind says so)
  passed(a) { const c = this.c, h = HE[a.w.he]; if (a.dummy) { this.taste?.decoy(false, c.lessons?.alike ?? 0.3); a.meal = false; a.ask = 1e9; a.stay = 9; c.note(`Once round it, and on. ${c.w.S} did not want it.`, 5); c.save(); return; } c.note(this.n ? `${c.w.S} went round ${a.w.name} once, and left ${h[1]} alone.` : any([`${c.w.S} has had a look at ${a.w.name}. ${h[3]} did not notice.`, `${c.w.S} looks at ${a.w.name} from below, and swims on.`]), 5); }
  // ---------------- what a surfer does ----------------
  // in through the pipe, and then up: the board wants to, and he holds on to it
  in(a, d) {
    const f = GATE.f, D = dot(sub(a.p, GATE.at), f); if (a.job === 'dive') { a.R = between(a.R, lying(f, [0, 1, 0]), min(1, d * 4)); a.p = mad(a.p, f, 1.5 * d); a.v = f.map(x => x * 1.5); this.pose(a, 'fin', d, 1, 1.5); if (D > 7) { this.go(a, 'swim'); a.g = null; } return; }
    const k = clamp((D - 1) / 5, 0, 1), up = mix(0.2, 3.7, k * k), ah = mix(2.4, 0.5, k); a.v = a.v.map((x, i) => x + ((i === 1 ? up : f[i] * ah) - x) * min(1, d * 2)); a.p = mad(a.p, a.v, d); const l = nrm(mad([0, 1, 0], f, 1.1 * (1 - k))), ah_ = nrm(mad(f, l, -dot(f, l))); a.R = between(a.R, face(ah_, l), min(1, d * 3)); this.hold(a, l, ah_); this.pose(a, 'haul', d); if (Math.random() < d * 26) this.S.events.push({ k: 'fizz', p: mad(a.p, l, -0.7), v: [0, 0.5, 0], n: 2 });
    const top = this.top(a.bd.p); if (a.bd.p[1] + 0.95 > top) { a.bd.v = [f[0] * 1.3, 4.0, f[2] * 1.3]; a.bd.free = true; this.S.events.push({ k: 'pop', p: [a.bd.p[0], top, a.bd.p[2]], v: 2.2, size: 0.8 }); this.S.sl.poke(a.bd.p[0], a.bd.p[2], 0.8, 0.4); a.h = [f[0], f[2]]; a.m.fix = null; this.go(a, 'up'); a.v = [f[0] * 0.5, 2.6, f[2] * 0.5]; a.next = 'mount'; }
  }
  // the board straight up over his head, and his hands on its edges
  hold(a, l, ah) { const b = a.bd, z = cross(ah, l); b.f = l; b.u = [-ah[0], -ah[1], -ah[2]]; b.p = mad(mad(a.p, l, 1.42), ah, 0.30); b.v = [...a.v]; const at = s => mad(mad(b.p, l, -0.50), z, s * 0.262); a.m.fix = { H: [at(-1), at(1)] }; }
  // out of the water to the chest, a deep breath, and then he floats there. What he does next is in a.next
  up(a, d) {
    const top = this.top(a.p), want = top - 0.46, g = a.p[1] > want ? 9 : 0; a.v[1] += (g ? -g : (want - a.p[1]) * 9 - a.v[1] * 1.6) * d; for (const i of [0, 2]) a.v[i] *= 1 - min(1, d * 1.2); a.p = mad(a.p, a.v, d); const was = a.wet_; a.wet_ = a.p[1] + 0.62 < top; if (was && !a.wet_) { this.S.events.push({ k: 'plop', p: [a.p[0], top, a.p[2]], v: -2.5, kg: 30 }); this.S.sl.poke(a.p[0], a.p[2], 0.6, 0.22); }
    a.R = between(a.R, face([a.h[0], 0, a.h[1]]), min(1, d * 3)); this.pose(a, 'tread', d); a.m.now.ja = a.T > 0.3 && a.T < 1.5 ? 0.7 : a.m.now.ja * 0.9; if (a.bd) this.fall(a.bd, d); if (a.T > (a.gasp ?? 2.2)) { a.gasp = undefined; this.go(a, a.next ?? 'tread'); }
  }
  tread(a, d) { this.float(a, d); this.pose(a, 'tread', d); }
  float(a, d, deep = 0.46) { const top = this.top(a.p); a.v[1] += ((top - deep - a.p[1]) * 14 - a.v[1] * 5) * d; a.v[0] *= 1 - min(1, d * 0.8); a.v[2] *= 1 - min(1, d * 0.8); a.p = mad(a.p, a.v, d); a.R = between(a.R, face([a.h[0], 0, a.h[1]]), min(1, d * 4)); }
  // something that floats: falls through the air, and then lies on the water and goes with it
  fall(b, d, deep = 0.0, s = 0.6) {
    const top = this.top(b.p), n = this.lie(b.p, s); if (b.p[1] > top + 0.05) { b.v[1] -= 9.8 * d; b.spin = b.spin ?? 0; } else if (b.free && b.v[1] > 0.5) b.v[1] += 2 * d; else { if (b.free) { b.free = false; if (b.v[1] < -1.2) this.S.events.push({ k: 'plop', p: [b.p[0], top, b.p[2]], v: b.v[1], kg: 5 }); } b.v[1] += ((top - deep - b.p[1]) * 40 - b.v[1] * 9) * d; for (const i of [0, 2]) b.v[i] *= 1 - min(1, d * 1.1); b.spin = (b.spin ?? 0) * (1 - min(1, d * 0.7)); }
    b.p = mad(b.p, b.v, d); const k = min(1, d * (b.free ? 2.2 : 5)), u = b.free ? n : n, z = nrm(cross(b.f, b.u)), c = cos((b.spin ?? 0) * d), e = sin((b.spin ?? 0) * d), f = b.f.map((v, i) => v * c + z[i] * e); let w = nrm(b.u.map((v, i) => v + (u[i] - v) * k)); if (dot(w, u) < -0.98) w = nrm(mad(w, z, 0.3)); const q = dot(f, w); b.f = nrm(mad(f, w, -q)); b.u = w;
  }
  // from beside it onto it, on his belly
  mount(a, d) { const b = a.bd, k = clamp(a.T / 1.3, 0, 1), e = k * k * (3 - 2 * k), z = nrm(cross(b.f, b.u)); this.fall(b, d); a.from ??= [...a.p]; a.R0 ??= [...a.R]; const to = this.seat(b, 0), over = sin(e * Math.PI) * 0.22; a.p = [0, 1, 2].map(i => mix(a.from[i], to.p[i], e) + b.u[i] * over); a.R = between(a.R0, to.R, e); this.pose(a, k < 0.45 ? 'tread' : 'paddle', d); void z; if (k >= 1) { a.from = a.R0 = null; a.h = [b.f[0], b.f[2]]; b.v = [0, 0, 0]; a.sat = 0; this.go(a, 'paddle'); } }
  // where he is on it. s: 0 flat, 1 sitting up
  seat(b, s) { const f = b.f, u = b.u, L = lying(f, u), up = face(f, u), l = b.half ? -0.02 : 0; return { p: mad(mad(b.p, u, mix(0.155, 0.185, s)), f, mix(-0.24, -0.30, s) + l), R: s <= 0 ? L : s >= 1 ? up : between(L, up, s) }; }
  // the board under way: it lies on the water, its nose where he wants to go. s: how far he sits up, which puts the tail down
  sail(a, d, U, s) { const b = a.bd, top = this.top(b.p), n = this.lie(b.p, 0.75), h = [a.h[0], 0, a.h[1]], u = nrm(mad(n, h, -0.13 * s)), k = min(1, d * 6); b.u = nrm(b.u.map((v, i) => v + (u[i] - v) * k)); b.f = nrm(mad(h, b.u, -dot(h, b.u))); a.v = [h[0] * U, 0, h[2] * U]; b.p[0] += a.v[0] * d; b.p[2] += a.v[2] * d; b.p[1] += (top + 0.012 - 0.075 * s - b.p[1]) * min(1, d * 9); b.v = [...a.v]; const q = this.seat(b, s); a.p = q.p; a.R = q.R; }
  paddle(a, d) {
    a.sat = max(0, (a.sat ?? 0) - d * 1.6); const g = a.goal, x = g[0] - a.bd.p[0], z = g[1] - a.bd.p[2], D = hyp(x, z); this.turn(a, x, z, 0.7, d); this.sail(a, d, D < 2 ? 0.5 : 1.25, a.sat * a.sat * (3 - 2 * a.sat)); this.pose(a, a.sat > 0.5 ? 'sit' : 'paddle', d); if ((a.drip = (a.drip ?? 0) - d) < 0) { a.drip = 0.55; this.S.sl.poke(a.bd.p[0] + a.h[0] * 0.3, a.bd.p[2] + a.h[1] * 0.3, 0.45, -0.05); if (Math.random() < 0.4) this.S.events.push({ k: 'plip', p: [...a.bd.p], v: 1 }); } if (D < 1.2) { if (a.leave) this.home(a); else this.go(a, 'sit'); }
  }
  // the long wait
  sit(a, d, dt) {
    const S = this.S; a.sat = min(1, a.sat + d * 1.1); const w = 0.25 * sin(a.t * 0.11 + a.sd * 9); a.h = [a.h[0] * cos(w * d) - a.h[1] * sin(w * d), a.h[1] * cos(w * d) + a.h[0] * sin(w * d)]; this.sail(a, d, 0, a.sat * a.sat * (3 - 2 * a.sat)); this.pose(a, a.sat < 0.4 ? 'paddle' : 'sit', d); a.stay -= dt; const her = S.st.p, far = dist(her, a.p);
    // a fin, close by and in the open, he does see
    if (her[1] > -1.6 && far < 11 && !this.c.dead) { a.seen += dt; if (a.seen > 2.2) { this.go(a, 'tuck'); a.scared = true; return; } } else a.seen = max(0, a.seen - 0.3 * dt); if (S.sl.amp > 0.62 && a.T > 3 && !(a.rode > a.t)) { a.rode = a.t + 34; this.go(a, 'ride'); return; } if (a.stay < 0) { a.leave = true; const g = this.spot(6, 40); a.goal = [mix(a.bd.p[0], g[0], 0.3), mix(a.bd.p[2], g[1], 0.3)]; this.go(a, 'paddle'); }
  }
  // both feet up. As soon as she is further off he remembers that he has to be somewhere
  tuck(a, d, dt) { a.sat = min(1, a.sat + d); this.sail(a, d, 0, 1); this.pose(a, 'tuck', d); const her = this.S.st.p, far = dist(her, a.p); if (!a.cried && a.T > 0.8) { a.cried = true; this.yell(a, 0.8); this.c.note(`${a.w.name} has seen the fin.`, 4); } if (a.T > 4 && (far > 13 || her[1] < -4) || a.T > 16) { a.hurry = true; this.home(a); this.c.note(`${a.w.name} has remembered something ${HE[a.w.he][0]} has to do at home.`, 5); } void dt; }
  // there are waves, for once. He makes the most of it, for as long as it lasts
  ride(a, d) { const S = this.S; a.sat = 0; const n = this.lie(a.bd.p, 1.2), l = hyp(n[0], n[2]); if (l > 0.03) this.turn(a, n[0], n[2], 0.9, d); const m = A - 9; if (max(abs(a.bd.p[0] + a.h[0] * 8), abs(a.bd.p[2] + a.h[1] * 8)) > m) this.turn(a, -a.bd.p[0], -a.bd.p[2], 1.6, d); a.go_ = mix(a.go_ ?? 0, 4.2, min(1, d * 0.8)); this.sail(a, d, a.go_, 0); const b = a.bd, z = cross(b.f, b.u), h = nrm(mad(b.f, z, 1.2)), k = clamp(a.T / 0.9, 0, 1); a.p = mad(b.p, b.u, mix(0.16, 0.74, k)); a.R = between(lying(b.f, b.u), face(h, b.u), k); this.pose(a, k < 0.6 ? 'paddle' : 'ride', d, 1.4); if (!a.whoop && a.T > 1.6) { a.whoop = true; this.S.events.push({ k: 'yell', p: [...a.p], v: 0.6, rate: 1.25 }); this.c.note(`A wave! ${a.w.name} has waited all day for this.`, 4.5); } if (Math.random() < d * 14) this.c.life()?.throw?.([b.p[0] - b.f[0] * 0.8, b.p[1] + 0.05, b.p[2] - b.f[2] * 0.8], [-a.h[0], 1.4, -a.h[1]], 4, 0.6, 0.012, 0.1); if (a.T > 11 || S.sl.amp < 0.30 && a.T > 4) { a.go_ = 0; a.v = [a.h[0] * 2, 1.6, a.h[1] * 2]; a.bd.v = [a.h[0] * 3, 1.2, a.h[1] * 3]; a.bd.free = true; this.S.events.push({ k: 'plop', p: [...a.bd.p], v: -4, kg: 70 }); S.sl.poke(a.p[0], a.p[2], 0.9, -0.35); a.p[1] -= 0.5; a.next = 'back'; this.go(a, 'up'); } }
  // a few strokes back to the board
  back(a, d) { const b = a.bd; this.fall(b, d); const x = b.p[0] - a.p[0], z = b.p[2] - a.p[2], D = hyp(x, z); this.turn(a, x, z, 3, d); if (D < 0.9) { this.go(a, 'mount'); return; } this.stroke(a, d, 1.5); }
  // the crawl. U: how fast
  stroke(a, d, U) { const top = this.top(a.p), h = [a.h[0], 0, a.h[1]]; a.v = a.v.map((v, i) => v + ((i === 1 ? (top - 0.13 - a.p[1]) * 3 : h[i] * U) - v) * min(1, d * 2.5)); a.p = mad(a.p, a.v, d); a.R = between(a.R, lying(nrm([h[0], 0.10, h[2]]), [0, 1, 0]), min(1, d * 3)); this.pose(a, 'crawl', d); if ((a.drip = (a.drip ?? 0) - d) < 0) { a.drip = 0.28; const L = this.c.life(); L?.throw?.([a.p[0] - h[0] * 0.8, top + 0.03, a.p[2] - h[2] * 0.8], [-h[0] * 0.4, 1.5, -h[2] * 0.4], 5, 0.5, 0.011, 0.12); this.S.sl.poke(a.p[0], a.p[2], 0.45, -0.06); if (Math.random() < 0.35) this.S.events.push({ k: 'plip', p: [...a.p], v: 1.6 }); } }
  // ---------------- what a diver does ----------------
  // past the reef, round her at a distance, and pictures of everything
  swim(a, d, dt) {
    const S = this.S, R = S.rock, her = S.st.p; a.stay -= dt; if (!a.g || dist(a.p, a.g) < 1.8 || (a.gt = (a.gt ?? 30) - d) < 0) { a.gt = 30; for (let i = 0; i < 30; i++) { const w = Math.random() * TAU, q = 7 + 20 * Math.random(), x = clamp(BOWL.at[0] + cos(w) * q, -A + 8, A - 8), z = clamp(BOWL.at[1] + sin(w) * q, -A + 8, A - 8), y = -5 - 15 * Math.random(); if ((R?.d(x, y, z) ?? 9) > 2.6) { a.g = [x, y, z]; break; } } a.g ??= [0, -10, 0]; }
    if (a.stay < 0) { a.g = [a.p[0], 0, a.p[2]]; if (a.p[1] > -1.2) { a.gasp = 1.2; a.next = 'ashore'; a.v = [0, 1, 0]; this.go(a, 'up'); return; } }
    const to = sub(a.g, a.p), l = hyp(...to) || 1; let w = to.map(v => v / l); const e = R?.d(...a.p) ?? 9; if (e < 2.4) { const n = R.grad(...a.p); w = nrm(mad(w, n, (2.4 - e) * 1.2)); } const f0 = a.R.slice(3, 6), f = nrm(f0.map((v, i) => v + (w[i] - v) * min(1, d * 0.9))); a.v = f.map(v => v * 0.75); a.p = mad(a.p, a.v, d); a.R = between(a.R, lying(f, [0, 1, 0]), min(1, d * 3)); a.h = nrm([f[0], 0, f[2]]).filter((_, i) => i !== 1); this.wet(a, d); this.pose(a, 'fin', d); this.bubble(a, d);
    if ((a.shot = (a.shot ?? 8) - d) < 0 && dist(her, a.p) < 17 && !this.c.dead) { a.shot = 15 + 15 * Math.random(); a.at = 'her'; this.go(a, 'film'); }
  }
  // hanging there, with the camera up. The flash goes off
  film(a, d, dt) { const her = this.S.sp.p, q = [her[27], her[28], her[29]], w = nrm(sub(q, a.p)), l = nrm([w[0], w[1] * 0.6 - 0.0, w[2]]); a.v = a.v.map(v => v * (1 - min(1, d))); a.p = mad(a.p, a.v, d); this.wet(a, d); a.R = between(a.R, lying(nrm(mad(l, [0, 1, 0], 0.55)), nrm(mad([0, 1, 0], l, -0.6))), min(1, d * 2.2)); this.pose(a, 'film', d); this.bubble(a, d); a.stay -= dt; if ((a.fl = (a.fl ?? 1.4) - d) < 0) { a.fl = 1.1 + 1.6 * Math.random(); a.flash = 1; this.S.events.push({ k: 'shutter', v: 1 / (1 + dist(this.c.eco.lives?.eye ?? a.p, a.p) / 9) }); if (dist(q, a.p) < 6) this.c.pet?.amuse?.(dt, 0.2); } if (a.T > 7) { a.fl = 1.4; this.go(a, 'swim'); } }
  // under water, whatever he aims for
  wet(a, d) { const top = this.top(a.p) - 0.55; if (a.p[1] > top) a.p[1] += (top - a.p[1]) * min(1, d * 2.5); }
  bubble(a, d) { if ((a.air = (a.air ?? 2) - d) < 0) { a.air = 3.2 + 1.2 * Math.random(); const b = a.m.B; if (b) for (let i = 0; i < 5; i++) this.S.events.push({ k: 'fizz', p: mad(b.P[4], b.R[4].slice(0, 3), 0.16).map((v, j) => v + (Math.random() - 0.5) * 0.06 * (j === 1 ? 0 : 1)), v: [0, 0.4, 0], n: 3, quiet: i > 0 }); } }
  // ---------------- and what she does ----------------
  // told by the hunt that she has struck. hit or not
  struck(hit, q, d) { const a = q.man, S = this.S, c = this.c; if (hit) { this.grabbed(a); return; } a.meal = false; a.ask = 50; const top = this.top(a.p); S.sl.poke(a.p[0], a.p[2], 1.4, 0.5); if (a.bd && !a.bitten) { a.v = [S.st.v[0] * 0.3, 3.4, S.st.v[2] * 0.3]; a.bd.v = [S.st.v[0] * 0.5, 4.4, S.st.v[2] * 0.5]; a.bd.free = true; a.bd.spin = 3; a.next = 'back'; a.gasp = 3; a.p[1] = max(a.p[1], top); this.go(a, 'up'); a.scared = true; this.yell(a, 1); this.later(1.6, () => c.note(`Missed. ${a.w.name} would like to go home now.`, 4.5)); this.later(9, () => { if (this.has(a) && !a.bitten) { a.leave = true; a.goal = [a.p[0] + 3, a.p[2]]; a.hurry = true; } }); } void d; }
  // it was only a board after all
  crunch(a, v) { const S = this.S, c = this.c, b = a.bd, s = () => (Math.random() - 0.5) * 2, top = this.top(a.p); this.go(a, 'held'); a.bitten = true; for (const k of ['nose', 'tail']) { const e = k === 'nose' ? 1 : -1; this.bits.push({ k, p: mad(b.p, b.f, 0.12 * e), v: [v[0] * 0.35 + b.f[0] * 2.2 * e + s(), 3.4 + 2 * Math.random(), v[2] * 0.35 + b.f[2] * 2.2 * e + s()], f: [...b.f], u: nrm([b.u[0] + 0.6 * s(), b.u[1], b.u[2] + 0.6 * s()]), spin: 5 * s(), free: true, t: 0, T: 70, of: a }); } a.bd = null; S.events.push({ k: 'smash', p: [...b.p], v: 1.2 }, { k: 'bonk', p: [...b.p], v: 1 }); S.sl.poke(a.p[0], a.p[2], 1.6, 0.7); this.taste?.decoy(true, c.lessons?.alike ?? 0.3); if (S.hunt.held === a.q) S.hunt.held = null; a.q.st = 'off'; a.st = 'off'; this.later(2.6, () => c.note(any(['Foam. Nothing but foam.', `Foam. ${c.w.S} is spitting it out.`, 'It was a board.']), 4.5)); if (S.mode === 'roam') this.later(1.2, () => { if (!S.hunt.held) S.hunt.quit(20); }); c.save(); c.redo(); }
  // a diver, taken from behind (prey.js): there is no hunt to carry him
  taken(a) { a.solo = 2.3; this.S.biteT = max(this.S.biteT || 0, 0.24); this.grabbed(a); }
  // she has him
  grabbed(a) {
    if (a.st === 'held') return; const S = this.S, c = this.c, q = a.q, v = S.st.v, r = Math.random, M = S.hunt.mouth(), hand = S.mode === 'drive'; a.by = hand ? 'you' : a.why || 'wrong'; if (a.dummy) { this.crunch(a, v); return; } this.go(a, 'held'); a.bitten = true; c.hire?.bitten(a); a.bl = 0; a.m.fix = null; a.m.look.blood = 0.9; if (S.hunt.held !== q && S.hunt.state !== 'air') { q.st = 'held'; }
    const top = this.top(a.p); bleed(S, mad(M, v, 0.02), v, 70, { k: 1.2 }); this.jet([M[0], M[2]], 3.2, 4.2); S.events.push({ k: 'maul', p: [...M], man: a }); S.events.push({ k: 'yell', p: [...a.p], v: 1, rate: 1.12, take: 0 }); if (a.p[1] > -1.5) { S.events.push({ k: 'plop', p: [a.p[0], top, a.p[2]], v: -6, kg: 160 }); S.sl.poke(a.p[0], a.p[2], 1.9, 0.9); }
    // the board gives way in the middle
    if (a.bd) { const b = a.bd, s = () => (r() - 0.5) * 2; for (const k of ['nose', 'tail']) { const e = k === 'nose' ? 1 : -1; this.bits.push({ k, p: mad(b.p, b.f, 0.12 * e), v: [v[0] * 0.35 + b.f[0] * 2.2 * e + s(), 3.6 + 2.4 * r(), v[2] * 0.35 + b.f[2] * 2.2 * e + s()], f: [...b.f], u: nrm([b.u[0] + 0.6 * s(), b.u[1], b.u[2] + 0.6 * s()]), spin: 5 * s(), free: true, t: 0, T: 240, of: a }); } a.bd = null; S.events.push({ k: 'smash', p: [...b.p], v: 1.4 }); }
  }
  // in her mouth. The hunt carries him; here it is only seen to that he does not like it
  held(a, d) {
    const S = this.S, q = a.q, R = S.b.Rm, U = [R[1], R[4], R[7]], r_ = [R[2], R[5], R[8]], v = S.st.v; if (S.hunt.held !== q && !['air'].includes(S.hunt.state) && a.T > 0.4 && !a.solo) { this.burst(a); return; }
    if (a.solo) { const M = S.maw(); q.p = [...M]; const w = 0.35 * sin(a.t * 14); q.f = nrm(mad(r_, U, w)); q.u = U; a.solo -= d; S.prop = 20; S.n.shake = clamp(a.solo * 2, 0, 1); if (a.solo <= 0) { S.n.shake = 0; this.burst(a); return; } }
    const y = nrm(q.f), x = nrm(mad(U, y, -dot(U, y))), at = mad(q.p, y, -0.10); a.p = at; a.v = [...v]; a.R = [...x, ...y, ...cross(x, y)]; const w = a.w_ ??= [0, 0, 0], g = a.R; for (let i = 0; i < 3; i++) { const e = g[i * 3] * v[0] + g[i * 3 + 1] * v[1] + g[i * 3 + 2] * v[2]; w[i] += (e - w[i]) * min(1, d * 8); } this.pose(a, 'caught', d, 2, w);
    if ((a.bl -= d) < 0) { a.bl = 0.24; bleed(S, q.p, v.map(x => x * 0.5), 9, { k: 1.1 }); if (q.p[1] > this.top(q.p) - 1.6) this.jet([q.p[0], q.p[2]], 1.2, 2.2); if (Math.random() < 0.5) S.events.push({ k: 'squelch', p: [...q.p], v: 0.7 }); if (!a.howl || a.t > a.howl) { a.howl = a.t + 0.9; S.events.push({ k: 'yell', p: [...q.p], v: 0.8, rate: 0.95 + 0.3 * Math.random() }); } }
  }
  // the hunt asks how far she is with him. t: how long she has been shaking. True when there is nothing left to shake
  fed(q, t) { const a = q.man, S = this.S, T = 2.3; S.n.shake = clamp(t / 0.25, 0, 1) * clamp((T - t) / 0.3, 0, 1); if (t < T) return false; S.n.shake = 0; this.burst(a); return true; }
  jet(at, T, q) { const S = this.S; if (blood.level > 0) (S.jets ??= []).push({ p: at, t: 0, T, q: q * (blood.level > 1 ? 1.5 : 1) }); }
  // all of it at once; and then nothing, except what floats
  burst(a) {
    const S = this.S, c = this.c, q = a.q, p = [...q.p], v = S.st.v, r = Math.random, w = a.w, top = this.top(p), up = [p[0], min(p[1], top - 0.2), p[2]]; if (S.hunt.held === q) S.hunt.held = null; q.st = 'off'; if (S.mode === 'roam') S.hunt.quit(26); bleed(S, up, v.map(x => x * 0.3), 95, { k: 1.4 }); this.later(0.12, () => bleed(S, [up[0], top - 0.5, up[2]], [0, 0.2, 0], 60, { k: 1.2 })); this.jet([p[0], p[2]], 2.6, 4.6); S.events.push({ k: 'gulp', p }); const L = c.life(); for (let i = 0; i < 18; i++) L?.puff([p[0] + (r() - 0.5) * 1.6, top + 0.12, p[2] + (r() - 0.5) * 1.6], [(r() - 0.5) * 1.5, 0.8 + r(), (r() - 0.5) * 1.5], 0.25 + 0.3 * r(), 0.6, 1);
    const O = (only, look, sd) => { const m = L.men.make({ ...w, ...look, wet: 1, blood: 0.55 }); m.only = only; const y = nrm([r() - 0.5, 0, r() - 0.5]); this.bits.push({ k: only, m, p: [up[0] + (r() - 0.5), up[1] - 0.6, up[2] + (r() - 0.5)], v: [(r() - 0.5) * 0.6, 0.6, (r() - 0.5) * 0.6], f: y, u: [0, 1, 0], spin: 0.6 * (r() - 0.5), t: 0, T: 100, sd }); };
    if (w.dress === 0) O('shorts', {}, a.sd); else if (w.he !== 'she') O('husk', {}, a.sd); if (a.job === 'dive') for (const k of ['finL', 'finR']) this.bits.push({ k, p: [up[0] + r() - 0.5, up[1], up[2] + r() - 0.5], v: [r() - 0.5, 1.2, r() - 0.5], f: nrm([r() - 0.5, 0.2, r() - 0.5]), u: [0, 1, 0], spin: r() - 0.5, t: 0, T: 80 });
    a.m.gone = true; a.st = 'lost'; a.T = 0; a.wait = 3.4 + 0.8 * r(); const s = r() < 0.5 ? 1 : -1, z = [-v[2], v[0]], l = hyp(...z) || 1; a.p = [up[0] + z[0] / l * 1.7 * s, top - 3.4, up[2] + z[1] / l * 1.7 * s]; const f = S.st.f, e = hyp(f[0], f[2]) || 1; if (S.mode === 'roam') { S.way = [clamp(S.st.p[0] + f[0] / e * 26, -66, 66), -15, clamp(S.st.p[2] + f[2] / e * 26, -66, 66)]; S.wayT = 14; S.pace = 0.34; } this.bite(a); if (this.showing(a)) this.scene = { k: 'after', a, t: 0, at: [up[0], top, up[2]] }; else { const n = this.n; this.later(24, () => { if (!this.scene) this.word(a, n); }); }
  }
  lost(a, d) { if (a.T < a.wait) return; a.m.gone = false; a.m.look = { ...a.m.look, dress: a.w.he === 'she' ? 2 : 1, blood: 0.30, wet: 1 }; a.job_ = a.job; a.job = 'none'; a.v = [0, 3.4, 0]; a.gasp = 1.7; a.next = 'whoa'; const her = this.S.st.p, l = hyp(her[0] - a.p[0], her[2] - a.p[2]) || 1; a.h = [(her[0] - a.p[0]) / l, (her[2] - a.p[2]) / l]; if (this.scene?.a === a) { const C = this.c.cam, g = [C.pos[0] - this.S.tank.p[0] - a.p[0], C.pos[2] - this.S.tank.p[2] - a.p[2]], n = hyp(...g) || 1; a.h = nrm([a.h[0] * 0.5 + g[0] / n, 0, a.h[1] * 0.5 + g[1] / n]).filter((_, i) => i !== 1); } a.R = face([a.h[0], 0, a.h[1]]); a.t += d; this.go(a, 'up'); }
  // what has become of the shorts
  whoa(a, d) { this.float(a, d); const lady = a.w.he === 'she'; this.pose(a, lady ? 'tread' : 'modest', d); if (a.T > (lady ? 1 : 2.4)) { this.go(a, 'rage'); a.n = 0; } }
  // and now he has something to say
  rage(a, d) {
    const S = this.S, her = S.st.p; this.float(a, d, 0.40 + 0.03 * sin(a.t * 9)); this.turn(a, her[0] - a.p[0], her[2] - a.p[2], 0.5, d); if ((a.n -= d) < 0) { a.n = 0.9 + 0.6 * Math.random(); this.yell(a, 1); } const o = clamp(a.n * 2, 0, 1); this.pose(a, 'shout', d, 1.6, o); if (Math.random() < d * 5) { this.S.sl.poke(a.p[0], a.p[2], 0.5, 0.08); }
    if (a.T > 6.5) { const b = this.bits.filter(b => (b.k === 'nose' || b.k === 'tail') && b.of === a && dist(b.p, a.p) < 16).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0]; a.half = b ?? null; this.go(a, 'fetch'); }
  }
  yell(a, v = 1) { this.S.events.push({ k: 'yell', p: [...a.p], v, rate: (a.w.he === 'she' ? 1.35 : 1) * (0.94 + 0.12 * Math.random()), take: 1 + (Math.random() * 3 | 0) }); }
  // half a board is still a board
  fetch(a, d) { const b = a.half; if (!b || !this.bits.includes(b) || a.T > 14) { this.go(a, 'ashore'); return; } const x = b.p[0] - a.p[0], z = b.p[2] - a.p[2]; this.turn(a, x, z, 2.4, d); if (hyp(x, z) < 0.75) { b.T = 1e9; a.arm = b; this.go(a, 'ashore'); return; } this.stroke(a, d, 1.7); }
  // ---------------- home ----------------
  home(a) { a.leave = false; a.goal = null; this.go(a, 'ashore'); }
  // a rope ladder comes down out of the dark, and he waits for it
  ashore(a, d) {
    if (a.bd) { a.sat = min(1, (a.sat ?? 0) + d); this.sail(a, d, 0, a.sat); this.pose(a, a.scared ? 'tuck' : 'sit', d); } else { this.float(a, d); if (a.bitten) { if ((a.n = (a.n ?? 0) - d) < 0) { a.n = 1.6 + Math.random(); this.yell(a, 0.8); } this.pose(a, 'shout', d, 1.4, clamp(a.n * 1.5, 0, 1)); } else this.pose(a, 'tread', d); if (a.arm) this.tuckIn(a, d); }
    if (!a.rope) { const l = 0.95; this.rope(a, 40, [a.p[0] + a.h[0] * l, a.p[2] + a.h[1] * l]); } const L = a.rope; if (L.y < 0.0) { const x = L.p[0] - a.p[0], z = L.p[1] - a.p[2]; if (hyp(x, z) > 0.45) { this.turn(a, x, z, 3, d); a.p[0] += a.h[0] * 0.6 * d; a.p[2] += a.h[1] * 0.6 * d; if (a.bd) { a.bd.p[0] += a.h[0] * 0.6 * d; a.bd.p[2] += a.h[1] * 0.6 * d; } } if (hyp(x, z) < 0.6 || a.T > 9) { if (a.bd) { this.go(a, 'climb'); a.arm = a.bd; a.bd = null; } else this.go(a, 'climb'); a.p0 = [...a.p]; a.R0 = [...a.R]; } }
  }
  // up it goes, with him on it
  climb(a, d) {
    const L = a.rope; if (!L) { a.st = 'off'; return; } const k = clamp(a.T / 0.9, 0, 1), e = k * k * (3 - 2 * k), h = [a.h[0], 0, a.h[1]], y = max(L.y + 1.62, this.top(a.p) - 0.4), to = [L.p[0] - h[0] * 0.22, y, L.p[1] - h[2] * 0.22]; if (k >= 1) L.want = 'up'; a.p = a.p0 && k < 1 ? a.p0.map((v, i) => mix(v, to[i], e)) : to; const w = 0.35 * sin(a.t * 0.9 + a.sd), R = face([h[0] * cos(w) - h[2] * sin(w), 0, h[2] * cos(w) + h[0] * sin(w)]); a.R = a.R0 && k < 1 ? between(a.R0, R, e) : R; a.v = [0, L.v ?? 0, 0]; const mad_ = a.bitten && a.p[1] < 22; if (mad_ && (a.n = (a.n ?? 0) - d) < 0) { a.n = 1.3 + Math.random(); this.yell(a, 0.9); } if (k >= 1 || k > 0.6) this.grip(a, mad_); this.pose(a, 'hang', d, 1.2, mad_ ? clamp(a.n * 1.6, 0.05, 1) : 0); if (a.arm) this.tuckIn(a, d); if (a.p[1] > 0.4 && (a.wetT = (a.wetT ?? 8) - d) > 0 && Math.random() < d * 12) this.c.life()?.throw?.([a.p[0], a.p[1] - 0.8, a.p[2]], [0, -0.3, 0], 2, 0.15, 0.01, 0.1, a.m.look.blood > 0.2 ? 1 : 0);
    if (L.y > 46) { a.st = 'off'; L.done = true; if (a.arm) { const i = this.bits.indexOf(a.arm); if (i >= 0) this.bits.splice(i, 1); } this.off_(a); }
  }
  // hands on the ropes and feet on the rungs, as far as he has not got something better to do with them
  grip(a, free) { const L = a.rope, h = L.h, z = [-h[1], 0, h[0]], at = (s, y) => [L.p[0] + z[0] * s - h[0] * 0.015, y, L.p[1] + z[2] * s - h[1] * 0.015], n = Math.round((a.p[1] - 0.80 - L.y - 0.16) / 0.32), y = L.y + 0.16 + 0.32 * n + 0.075, step = 0.32 * clamp(sin(a.t * 0.8 + a.sd * 5) * 2, 0, 1); a.m.fix = { H: [at(-0.19, a.p[1] + 0.66), free ? null : at(0.19, a.p[1] + 0.50)], F: [mad(at(-0.10, y + step), [h[0], 0, h[1]], -0.10), mad(at(0.10, y + 0.32), [h[0], 0, h[1]], -0.10)] }; }
  off_(a) { const c = this.c; if (a.bitten && this.scene?.a === a) this.scene.t = 1e3; void c; }
  // the board, or what there is of it, under his left arm
  tuckIn(a, d) { const B = a.m.B; if (!B) return; const b = a.arm, R = a.R, x = R.slice(0, 3), y = R.slice(3, 6), z = R.slice(6, 9), to = mad(mad(mad(a.p, y, 0.12), z, -0.33), x, 0.06), k = a.st === 'down' || a.st === 'climb' ? 1 : min(1, d * 6), f = nrm(mad(y, x, 0.25)), u = z; b.held_ = true; b.p = b.p.map((v, i) => v + (to[i] - v) * k); b.f = nrm(b.f.map((v, i) => v + (f[i] - v) * k)); const w = b.u.map((v, i) => v + (u[i] - v) * k), q = dot(w, b.f); b.u = nrm(mad(w, b.f, -q)); }
  under(a) { a.arm = a.bd; a.bd = null; a.arm.p = [...a.p]; }
  // let down on the ladder: the last bit he lets go of it
  down(a, d) { const L = a.rope; L.want = 'down'; L.to = 0.5; a.p = [L.p[0] - a.h[0] * 0.22, L.y + 1.62, L.p[1] - a.h[1] * 0.22]; a.R = face([a.h[0], 0, a.h[1]]); this.grip(a, false); this.pose(a, 'hang', d); if (a.arm) this.tuckIn(a, d); if (L.y < 1.1) { L.want = 'up'; a.rope = null; a.m.fix = null; a.v = [-a.h[0] * 1.2, 0.5, -a.h[1] * 1.2]; if (a.arm) { a.bd = a.arm; a.arm = null; a.bd.v = [-a.h[1] * 1.4, 0.2, a.h[0] * 1.4]; a.bd.free = true; } this.go(a, 'drop'); } }
  drop(a, d) { a.v[1] -= 9.8 * d; a.p = mad(a.p, a.v, d); this.pose(a, 'tread', d); if (a.bd) this.fall(a.bd, d); const top = this.top(a.p); if (a.p[1] < top - 0.2) { this.S.events.push({ k: 'plop', p: [a.p[0], top, a.p[2]], v: -5, kg: 80 }); this.S.sl.poke(a.p[0], a.p[2], 1.0, -0.6); a.v[1] *= 0.4; if (a.job === 'dive') { a.g = null; a.R = between(a.R, lying([a.h[0], -0.6, a.h[1]], [0, 1, 0]), 0.6); this.go(a, 'swim'); } else { a.next = a.bd ? 'back' : 'flail'; a.gasp = 1.8; this.go(a, 'up'); } } }
  // a ladder on a rope. y: where its lower end is
  rope(a, y, p) { const L = { p: p ?? [a.p[0] + a.h[0] * 0.22, a.p[2] + a.h[1] * 0.22], y, v: 0, want: 'down', to: -0.95, h: [...a.h] }; a.rope = L; this.ropes.push(L); this.S.events.push({ k: 'winch', p: [L.p[0], 9, L.p[1]], v: 1 }); }
  haul(L, d) { const V = L.want === 'down' ? -clamp((L.y - L.to) * 1.6, 0.4, 13) : L.want === 'up' ? L.done || !this.list.some(a => a.rope === L) ? 9 : 2.6 : 0; L.v += (V - L.v) * min(1, d * 2.6); L.y += L.v * d; if (L.want === 'down' && L.y < L.to) { L.y = L.to; L.v = 0; } if (!this.list.some(a => a.rope === L)) { L.want = 'up'; L.done = true; } if (L.want === 'up' && (L.creak = (L.creak ?? 0) - d) < 0) { L.creak = 2.3; this.S.events.push({ k: 'winch', p: [L.p[0], L.y + 8, L.p[1]], v: 0.8 }); } return L.done && L.y > 60; }
  // what floats about
  drift(b, d) {
    b.t += d; if (b.held_) return false; const soft = !!b.m, S = this.S; if (soft) { const top = this.top(b.p); b.v[1] += ((top - 0.10 - b.p[1]) * (b.t > b.T ? -1 : 6) - b.v[1] * 3) * d; for (const i of [0, 2]) b.v[i] *= 1 - min(1, d * 0.6); b.p = mad(b.p, b.v, d); const n = this.lie(b.p, 0.5), a = b.spin * d, f = [b.f[0] * cos(a) - b.f[2] * sin(a), 0, b.f[2] * cos(a) + b.f[0] * sin(a)]; b.spin *= 1 - min(1, d * 0.1); b.f = nrm(f); b.m.p = b.p; b.m.R = lying(b.f, n); b.m.want = ACTS.limp(b.t, b.sd); b.m.look.blood = max(0.1, b.m.look.blood - d * 0.012); this.c.life().men.rig.step(b.m, d); return b.t > b.T + 16; }
    if (b.t > b.T) { b.v[1] -= 0.3 * d; b.p = mad(b.p, b.v, d); return b.t > b.T + 14; } this.fall(b, d, b.k === 'tail' || b.k === 'nose' ? 0.005 : 0.02, 0.4); return false;
  }
  // ---------------- what comes of it ----------------
  // it counts, whoever steered
  bite(a) {
    const c = this.c, P = c.pet, s = this.s, T = this.taste, now = Date.now(); if (!P || !s) return; T.bite(now); if (P.s.learn?.L.folk) P.s.learn.L.folk.done = 0; s.hits++; s.next = max(s.next, now + 0.5 * DAY); s.names = [...(s.names ?? []), a.w.name].slice(-20); P.eat?.(min(1.6, 0.4 + P.body * 0.002), 3.2, null); P.thrill(0.35); P.bend?.('bold', 0.015); P.bend?.('temper', 0.012); c.eco.web.say?.(s.hits === 1 ? 'surfer' : 'surfer_', a.w.name); if (!c.firsts.has('surfer')) c.firsts.did('surfer', true); c.town?.bitten?.(a, this.n); c.save(); c.redo();
  }
  // Miss Herring has something to say about it, when he is out of the way. n: how many it has been
  word(a, n = this.n, tries = 0) { const c = this.c, k = n <= 5 ? 'hit' + n : null, h = HE[a.w.he]; if (k) { if (n !== this.n || c.dead) return; if (c.tour.on || c.tour.root || c.games.on || c.hunted?.on) { if (tries < 9) this.later(7, () => this.word(a, n, tries + 1)); return; }      // somebody is talking: she waits her turn
    c.tour.grave(k, n, null, () => { if (c.town) c.town.wait = max(c.town.wait, 14); if (n === 1) this.later(1.5, () => { if (c.on && !c.dead) c.note('There is something new under Learn.', 6); }); }); return; } else c.note(any(['The Bureau has stopped counting.', `${a.w.name} says ${h[0]} will be writing to somebody.`, 'Miss Herring is looking at her shoes.', `That was ${a.w.name}. ${h[3]} is fine. ${h[3]} is not happy.`]), 5); }
  // ---------------- where to look ----------------
  // may the camera go there by itself
  showing(a) { const c = this.c; return c.on && !c.games.on && !c.tour.on && !c.below.on && !document.querySelector('#about.open,#log.open,#shop.open') && (c.film || c.dir.on || c.chosen === a || c.follow.on || this.n < 3); }
  look(dt) {
    const s = this.scene, c = this.c, C = c.cam; if (!s) return; s.t += dt; if (!this.has(s.a) && s.k !== 'after' || c.games.on) { this.scene = null; return; }
    // before the first one: him, from below. Then the hunt has its own way of showing things
    if (s.k === 'watch') { if (s.t > 60 || s.a.bitten) this.scene = s.a.bitten ? null : null; return; }
    if (s.k === 'after') {
      if (!s.on) { if (s.t < 0.5) return; s.on = true; c.endFilm(); c.dir.stop(); c.follow.stop(); c.chosen = null; this.F = [s.at[0], s.at[1] + 0.35, s.at[2]]; C.focus = this.F; C.auto = 0.03; C.slow = 1.8; const az = C.az; C.cut({ dist: C.aspect < 1 ? 8.5 : 6.4, el: 0.15, az }); s.own = C.want.az; } if (C.focus !== this.F) { this.scene = null; this.later(6, () => this.word(s.a)); return; }
      const a = s.a, live = this.has(a) && a.st !== 'lost'; if (live) { const y = a.p[1] > 1.2 ? a.p[1] : this.top(a.p) + 0.35; for (const [i, v] of [[0, a.p[0]], [1, y], [2, a.p[2]]]) this.F[i] += (v - this.F[i]) * min(1, dt * 1.7); if (!s.close && a.st === 'whoa') { s.close = true; C.go({ dist: C.aspect < 1 ? 4.6 : 3.3, el: 0.07 }); } if (!s.back && a.st === 'fetch') { s.back = true; C.go({ dist: C.aspect < 1 ? 9 : 7, el: 0.2 }); } }
      if (!s.said && (a.st === 'climb' && a.p[1] > 1.5 || s.t > 34)) { s.said = true; this.word(a); } if (a.st === 'climb' && a.p[1] > 9 || !live && s.t > 12 || s.t > 60) { this.scene = null; C.auto = 0; if (!s.said) this.word(a); c.beside({ fly: 2.6 }); }
    }
  }
  // ---------------- in words ----------------
  says(a) {
    const n = `${a.w.name}, ${{ dive: 'diver', fell: 'fisherman' }[a.job_ ?? a.job] ?? 'surfer'}`, h = HE[a.w.he], L = { in: 'on the way up', mount: 'getting on', paddle: 'paddling out', sit: a.t < 90 ? 'waiting for a wave' : a.t < 200 ? 'still waiting for a wave' : 'has not given up', tuck: 'has seen something', ride: 'has got one!', up: 'getting some air', back: 'swimming to the board', swim: 'looking at the fish', film: 'taking a picture of her', held: 'busy', lost: 'nowhere to be seen', whoa: 'has noticed something', rage: `telling ${this.c.w.o} what ${h[0]} thinks`, fetch: `getting what is left of the board`, ashore: 'waiting for the ladder', climb: a.bitten ? 'is going to write to somebody' : 'going home', down: 'on the way down', drop: 'on the way in', flail: 'has fallen out of his boat' }; return [n, L[a.st] ?? 'in the water'];
  }
  // under Feed, once it has happened: what the two buttons say
  words(k) { const c = this.c, { S, s, o } = c.w, n = this.n, on = this.list.find(a => (a.job_ ?? a.job) === k); if (on) return on.bitten ? `${on.w.name} is leaving.` : on.meal ? `${S} has seen ${on.w.name}.` : `${on.w.name} is in the water. ${S} has not decided yet.`; return k === 'dive' ? `Divers. Slow, curious, and mostly rubber. There is very little on one for a shark of ${Math.round(c.pet?.body ?? 500)} kg.` : n < 2 ? `Surfers. They are not food. ${S} got nothing out of the last one but a pair of shorts.` : n < 4 ? `Surfers. There is less to eat on one than on a tuna, and ${s} knows it. It is not about the eating any more.` : `Surfers. Miss Herring would like it noted that this was your idea.`; }
  acts(k, press) { const on = this.list.length; return [press(k === 'dive' ? 'Let a diver in' : 'Let a surfer in', () => this.order(k)), ...(on && this.list.some(a => !a.bitten && !['ashore', 'climb'].includes(a.st)) ? [press('Everybody out', () => { this.clear(); this.c.note('Out they come.', 2.5); }, { quiet: true })] : [])]; }
  // ---------------- what is seen of it ----------------
  folk(L) { for (const a of this.list) L.push(a.m); for (const b of this.bits) if (b.m) L.push(b.m); }
  solid(prop) {
    const K = this.bag; if (!K) return; const put = (k, b) => prop(K.get(k), { uPos: b.p, uFd: b.f, uUd: b.u }); for (const a of this.list) { if (a.bd) put('whole', a.bd); if (a.arm && !this.bits.includes(a.arm)) put('whole', a.arm); if (a.job === 'dive' && !a.m.gone && !a.bitten && a.m.B) { K.worn(prop, a.m, 'bottle', 2); K.worn(prop, a.m, 'mask', 4); K.worn(prop, a.m, 'finL', 18); K.worn(prop, a.m, 'finR', 21); if (a.st === 'film') this.camera(prop, a); } }
    for (const b of this.bits) if (!b.m) put(b.k, b.k === 'finL' || b.k === 'finR' ? { ...b, p: mad(b.p, b.f, -0.3) } : b); for (const L of this.ropes) for (let i = 0; i < 2; i++) prop(this.lad ??= ladder(this.c.life().G), { uPos: [L.p[0], L.y + i * 35.2, L.p[1]], uFd: [L.h[0], 0, L.h[1]], uUd: [0, 1, 0] });
  }
  camera(prop, a) { const m = a.m, P = m.B.P, c = [0, 1, 2].map(i => (P[9][i] + P[14][i]) / 2), R = a.R, x = nrm(sub(this.S.st.p, c)), u = nrm(mad([0, 1, 0], x, -x[1])); void R; prop(this.bag.get('camera'), { uPos: mad(c, u, 0.05), uFd: x, uUd: u }); }
}
// sizing somebody up: once round him, some way down, and then on
export function size(m, dt) {
  const a = m.o, S = m.sim, TL = m.TL, off = () => { m.near_ = m.w0 = m.side = undefined; m.turned = 0; m.idle(); }; if (!a || !a.of.has(a) || a.bitten || m.t > (m.near_ ? m.near_ + 60 : 80) || a.p[1] > 1) { off(); return m.out; }
  const p = S.st.p, d = hyp(p[0] - a.p[0], p[2] - a.p[2]), y = a.p[1] - (a.job === 'dive' ? 0.4 : 1.5) * TL; if (d > 3.2 * TL && !m.near_) { m.make([a.p[0], y, a.p[2]], d > 9 * TL ? 0.5 : 0.36, { steep: 1 }); return m.out; }
  m.near_ ||= max(m.t, 0.01); const w = atan2(p[2] - a.p[2], p[0] - a.p[0]); m.turned = m.w0 === undefined ? 0 : (m.turned ?? 0) + atan2(sin(w - m.w0), cos(w - m.w0)); m.w0 = w; m.round([a.p[0], a.p[2]], 1.7 * TL, y, 0.16, m.side ??= m.r() < 0.5 ? -1 : 1); if (abs(m.turned) > 5.6) { off(); a.of.passed(a); } void dt; return m.out;
}
void exp;
