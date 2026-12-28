// Company, courtship, pups and those who stay. A grown shark that does well, in a tank with its gate open, gets a visitor from the sea sooner or later. If the
// two are left in peace they come to swim closer and closer, and mate. A female then carries for a year of hers, which is 52 days of yours or one year with the
// keepers; if the pet is the male, the visitor goes off with them and comes back a year later. Pups look after themselves from the first minute. They stay about
// for a few days, and one of them may stay for good: it grows up in the same tank, and takes over when the old one dies or goes back to the sea.
// The books of all this are kept here, in your seconds and the shark's own days. The bodies are in white.js, the act itself in duet.js.
import { White } from './white.js';
import { Duet } from './duet.js';
import { Pet, CLOCK } from './pet.js';
import { GATE } from './guests.js';
import { Lessons } from './lessons.js';
import { Diet } from './food.js';
import { BOWL, ISLE } from './rock.js';
import { DIM } from './dim.js';
import { OUT } from './outlines.js';
import { get, keep } from './host.js';
import * as genes from './genes.js';
const { A, H } = DIM, DAY = 86400, KEY = 'jawz.kin', TAU = Math.PI * 2, { sin, cos, abs, min, max, atan2, exp, sqrt, round } = Math, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = n => NUM[n] ?? String(n), Cap = s => s[0].toUpperCase() + s.slice(1);
const mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const FIT = { f: 4.5, m: 3.5 };                     // W  about the length at which each sex can breed
export const CARRY = 365;                                  // G  days. About a year is the usual guess, and some think longer: nobody has followed one through
const THEY = { f: { S: 'She', s: 'she', o: 'her', p: 'her', one: 'female' }, m: { S: 'He', s: 'he', o: 'him', p: 'his', one: 'male' } }, blank = () => ({ v: 1, n: 1, of: 0, line: [], mate: null, carry: null, pups: [], heir: null, rest: 0, hope: 0, want: 1 });

export class Family {
  constructor(care) { this.c = care; this.r = Math.random; this.s = blank(); try { const s = JSON.parse(get(KEY)); if (s?.v === 1 && Array.isArray(s.line)) this.s = { ...blank(), ...s }; } catch { /* begun anew */ } this.mate = null; this.mum = null; this.pups = []; this.heir = null; this.scene = null; this.hp = this.s.heir ? new Pet(this.s.heir) : null; this.lag = 0; this.sel = null; this.t = 0; if (care.pet) this.known(care.pet); }
  save() { if (this.hp) this.s.heir = JSON.parse(this.hp.save()); keep(KEY, JSON.stringify(this.s, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(6) : v)); }
  get S() { return this.c.sim; } get pet() { return this.c.pet; } get web() { return this.c.eco?.web; } get gate() { return !!this.web?.gate; }
  get bodies() { return [this.mate, this.mum, this.heir, ...this.pups].filter(b => b && !b.out); }
  has(b) { return this.bodies.includes(b); }
  // ---------------- the family book ----------------
  // the present pet has its line in the book, from the day it came or from before there was a book
  known(p) { const s = this.s, l = s.line.find(e => e.id === s.of && !e.end); if (l && l.name === p.s.name) { l.L = +p.s.L.toFixed(2); return l; } const e = { id: s.n++, name: p.s.name, sex: p.s.sex, L: +p.s.L.toFixed(2), gen: 1, end: null }; s.line.push(e); s.of = e.id; return e; }
  book(o) { const e = { id: this.s.n++, name: '', gen: 1, end: null, ...o }; this.s.line.push(e); if (this.s.line.length > 90) { const i = this.s.line.findIndex(q => q.end === 'pup' && q.id !== this.s.of); this.s.line.splice(max(0, i), 1); } return e; }
  // a new shark for a new start: visitors go, those who stayed stay
  fresh(p) { const s = this.s; s.mate = s.carry = null; s.rest = s.hope = 0; this.mate = this.mum = null; this.stop(); this.known(p); this.save(); }
  over(end) { const p = this.pet, l = p && this.known(p); if (l) { l.end = end; l.L = +p.s.L.toFixed(2); } this.stop(); this.s.mate = this.s.carry = null; if (this.mate) this.mate.st = 'leave'; this.save(); }
  stop() { if (this.scene?.duet) { this.scene.duet.end(); } this.scene = null; this.S.led = null; }
  // ---------------- what it takes ----------------
  needs() {
    const p = this.pet, s = p.s, fit = FIT[s.sex], { s: she, p: her } = this.c.w; return [
      { ok: s.L >= fit, t: 'Grown up', d: s.L >= fit ? `${s.L.toFixed(1)} m` : `${fit} m, now ${s.L.toFixed(1)}` }, { ok: p.fat > 0.10 && p.flesh > 0.97, t: 'Well fed', d: p.fat > 0.10 ? `${her} liver is fat` : 'needs more fat' },
      { ok: s.dull < 0.5, t: 'In good spirits', d: s.dull < 0.5 ? `${she} has things to do` : `${she} is bored` }, { ok: this.gate, t: 'Gate to the sea', d: this.gate ? 'open' : 'shut, see Tank' }]; }
  get resting() { return this.pet ? this.s.rest > this.pet.s.age : false; }
  get due() { const c = this.s.carry; return c && this.pet ? clamp((this.pet.s.age - c.at) / DAY / CARRY, 0, 1) : 0; }
  get courting() { const m = this.mate; return !!m && !!this.s.mate && !this.s.mate.done && ['near', 'behind', 'side'].includes(m.st); }
  get busy() { return !!this.scene; }
  // ---------------- time ----------------
  // you: seconds of yours. seen: somebody is watching. What matters most waits until somebody is
  live(you, seen) {
    const s = this.s, p = this.pet, r = this.r; if (this.hp) { this.lag += you; if (this.lag > 5 || !seen) { this.hp.s.keep = true; this.hp.live(this.lag); this.hp.passed = 0; this.lag = 0; if (this.heir) this.heir.L = this.hp.s.L; } }
    for (const q of s.pups) if (q.out > 0 && (this.gate || q.out > 60)) q.out = max(0, q.out - you); if (!seen) { const n = s.pups.length; s.pups = s.pups.filter(q => q.out > 0 || !this.gate); if (s.pups.length < n) { this.sync(); if (!s.pups.length) this.web?.say('gone'); } }
    if (!p || p.s.dead) return; this.known(p);
    const c = s.carry; if (c) { c.fat = (c.fat ?? 0) + p.fat * you; c.t = (c.t ?? 0) + you; if (c.here) p.s.bear = c.n * 0.085 * p.body ** 0.62; } else if (p.s.bear) p.s.bear = 0;
    const m = s.mate; if (m && !m.done) {
      const calm = p.s.dull > 0.75 || p.flesh < 0.93 ? 0 : 1 - 0.7 * ss(0.6, 1, p.appetite), was = m.met; m.left -= you / DAY; if (this.scene) { m.left = max(m.left, 0.6); return; } m.met = clamp(m.met + you / (seen ? 300 : 8 * 3600) * calm * (1 + 0.6 * min(1, m.fed)), 0, 1); if (!calm) m.sour = (m.sour ?? 0) + you / (seen ? 240 : 12 * 3600); if (m.sour > 1) return this.spurn(); if (was < 0.5 && m.met >= 0.5 && seen) this.c.note(`${THEY[m.sex].S} follows close behind ${this.c.name}.`, 4);
      if (m.met >= 1) m.left = max(m.left, 0.6); else if (m.left < 0) return this.off('gone'); return; }
    if (m || c || this.resting || this.scene || this.needs().some(q => !q.ok)) return; s.hope += you / (seen ? 420 : 5 * 3600); if (s.hope >= s.want) { s.hope = 0; s.want = 0.6 + 0.8 * r(); this.arrive(seen); }
  }
  // the page was closed for a while. Says what came of it
  back(you) { const s = this.s, was = { m: !!s.mate, p: s.pups.length, c: this.due }; for (let t = 0; t < you; t += 3600) this.live(min(3600, you - t), false); this.t = 0; const n = this.c.name; return !this.pet || this.pet.s.dead ? '' : s.carry && this.due >= 1 && was.c < 1 ? (s.carry.here ? `It is time: ${n} is about to have ${this.c.w.p} pups.` : 'Her time has come. The mother is on her way in.') : s.mate && !was.m ? `A ${THEY[s.mate.sex].one} has come in from the sea.` : was.p && !s.pups.length ? 'The pups have left for the open sea.' : was.p > s.pups.length ? `${Cap(num(was.p - s.pups.length))} of the pups ${was.p - s.pups.length === 1 ? 'has' : 'have'} left.` : ''; }
  // what the camera turns to when this section is opened
  look() { const c = this.c, b = this.scene ? null : this.s.mate ? this.mate : this.pups.find(q => q.id === (this.sel ?? this.s.pups[0]?.id)) ?? this.heir; if (b) c.shadowOf(b); else c.near(); }
  // somebody comes in from the sea
  arrive(seen) {
    const s = this.s, p = this.pet, r = this.r, sex = p.s.sex === 'f' ? 'm' : 'f', L = sex === 'm' ? 3.6 + 0.8 * r() : 4.55 + 0.6 * r(), g = genes.fresh(r); s.mate = { sex, L: +L.toFixed(2), girth: +(0.97 + 0.08 * r()).toFixed(3), g, is: Lessons.start(r).is, taste: Diet.mend({}, r).taste, met: 0, fed: 0, upset: 0, left: 3.5 + r() }; this.web.say('court', `A ${THEY[sex].one}`); this.sync(!seen); if (seen) { this.c.note(`A ${THEY[sex].one} has come in through the gate, ${L.toFixed(1)} m long.`, 5); this.S.events.push({ k: 'bonk', v: 1.2, p: [...GATE.at] }); } this.c.redo?.(); this.save();
  }
  spurn() { const c = this.c, m = this.s.mate; this.web.say('spurned', `the ${THEY[m.sex].one}`); c.note(`${c.name} has driven ${THEY[m.sex].o} off. ${c.w.S} is in no mood for company.`, 5); this.off(); }
  // it goes back out
  off(how) { const m = this.s.mate; if (!m) return; const T = THEY[m.sex]; if (how === 'gone') { this.c.note(`The ${T.one} has gone back to the sea.`, 4); this.web.say('left', `The ${T.one}`); } if (how === 'sent') this.web.say('sent', `the ${T.one}`); this.s.mate = null; this.s.hope = 0; if (this.mate) { this.mate.st = 'leave'; this.mate.ph1 = 0; } this.c.redo?.(); this.save(); }
  // noise, lights and toys: whoever is courting shies from them
  fuss() { const m = this.s.mate; if (!m || m.done || this.scene || !this.courting) return; if (this.t - (this.hush ?? -99) < 6) return; this.hush = this.t; m.met = max(0.05, m.met - 0.17); m.upset++; if (m.upset > 6) { this.off('gone'); return; } this.c.note(`${THEY[m.sex].S} shies off. Leave them in peace for a while.`, 4); if (this.mate) { this.mate.st = 'rounds'; this.mate.to = null; this.mate.shy = 9; } }
  // ---------------- the two of them ----------------
  wed() { const she = this.pet.s.sex === 'f', c = this.c; c.mind.idle(); c.mind.toys.dangle?.(null); this.scene = { k: 'wed', duet: new Duet(this.S, this.mate, she) }; this.mate.st = 'wed'; c.endFilm?.(); c.chosen = null; c.follow.start({ mul: 1.25, fly: 3 }); c.redo?.(); }
  wedded() {
    const s = this.s, m = s.mate, p = this.pet, r = this.r, she = p.s.sex === 'f', mum = she ? p.s.L : m.L, cond = clamp((p.fat - 0.08) / 0.09, 0, 1), n = clamp(round(2 + 2.6 * (mum - 4.4) + 3 * cond + 2 * (r() - 0.5)), 2, 10); m.done = true; s.carry = { at: p.s.age, n, here: she, by: { sex: m.sex, L: m.L, girth: m.girth, g: m.g, is: m.is, taste: m.taste }, fat: 0, t: 0 }; s.carry.id = this.book({ sex: m.sex, L: m.L, name: '', gen: this.known(p).gen, end: 'sea' }).id;
    this.web.say('mated', `a ${THEY[m.sex].one}`); s.mate = null; this.mate.st = 'leave'; this.mate.ph1 = 0; this.c.note(she ? `They have mated. ${this.c.name} is carrying now.` : `They have mated. She goes back to sea, and comes again when it is time.`, 6); this.c.redo?.(); this.save();
  }
  // it is time
  labor() {
    const s = this.s, k = s.carry, p = this.pet; this.scene = { k: 'birth', n: k.n, made: 0, t: 7, slow: 0, pups: [] }; if (!k.here) { const b = k.by, m = this.mum = new White(this.S, { L: b.L + 0.12, girth: b.girth, sex: 'f', g: b.g, p: mad(GATE.at, GATE.f, -4), f: [...GATE.f], u: 1, bear: 1, st: 'enter', who: 'mum' }); m.to = mad(GATE.at, GATE.f, 15); this.scene.t = 34; this.c.note('She has come back, heavy with pups.', 5); } else { this.c.mind.idle(); this.c.note(`It is time. ${this.c.name} is having ${this.c.w.p} pups.`, 5); }
    this.c.endFilm?.(); this.c.chosen = null; this.c.follow.start({ mul: k.here ? 0.82 : 1.1, fly: 3 }); this.c.redo?.(); void p; }
  // one more, out of whoever carries them
  pup() {
    const s = this.s, k = s.carry, p = this.pet, r = this.r, own = { g: p.s.gen ?? genes.plain(), is: p.s.learn?.is ?? k.by.is, taste: p.s.diet?.taste }, cond = clamp(((k.t ? k.fat / k.t : p.fat) - 0.07) / 0.09, 0, 1), sex = r() < 0.5 ? 'f' : 'm', g = genes.cross(own.g, k.by.g, r), L = clamp(1.22 + 0.13 * cond + 0.11 * r() + 0.5 * (g.size - 1), 1.18, 1.52), me = this.known(p), she = p.s.sex === 'f', e = this.book({ sex, L: +L.toFixed(2), gen: me.gen + 1, mum: she ? me.id : k.id, dad: she ? k.id : me.id, end: 'pup' }), q = { id: e.id, sex, L: +L.toFixed(3), g, is: genes.mind(own.is, k.by.is, r), taste: genes.taste(own.taste, k.by.taste, r), out: (2.6 + 1.6 * r()) * DAY }; s.pups.push(q); const b = this.body(q); b.st = 'born'; b.t = 0; b.film = 1; b.u = 0; this.pups.push(b); return b;
  }
  body(q, at) { const r = this.r, a = r() * TAU, p = at ?? this.nook(); return new White(this.S, { L: q.L, sex: q.sex, g: q.g, girth: 0.98 + 0.05 * r(), p, f: [cos(a), 0, sin(a)], u: 0.6, belly: 0.5, id: q.id, who: 'pup', t: 6 * r(), own: r() }); }
  born() { const s = this.s, k = s.carry, n = s.pups.length, c = this.c, me = this.pet; this.web.say('born', undefined); this.web.s.web.log.at(-1).n = this.scene.n; s.carry = null; s.rest = me.s.age + 200 * DAY; me.s.bear = 0; if (this.mum) { this.mum.st = 'leave'; this.mum.ph1 = 0; } this.scene = null; this.sel = s.pups[0]?.id ?? null; c.note(`${Cap(num(n))} pups. They look after themselves from now on.`, 6); if (c.sec?.() !== 'kin') this.calls = true; c.redo?.(); this.save(); void k; }
  // ---------------- one who stays ----------------
  stay(id, name) { const s = this.s, q = s.pups.find(v => v.id === id); if (!q) return; const p = Pet.born(name, q.sex, q.L, Date.now(), q.g); p.s.learn = Lessons.start(this.r); p.s.learn.is = q.is; p.s.diet = { taste: q.taste }; p.s.keep = true; p.s.id = id; this.hp = p; s.heir = JSON.parse(p.save()); const e = s.line.find(v => v.id === id); if (e) { e.name = name; e.end = null; } s.pups = s.pups.filter(v => v !== q); s.pups.forEach((v, i) => { v.out = min(v.out, 25 + 22 * i); }); const b = this.pups.find(v => v.id === id); if (b) { this.pups.splice(this.pups.indexOf(b), 1); b.who = 'heir'; this.heir = b; } else this.sync(true); this.c.note(`${name} stays. The others find their own way out.`, 5); this.sel = null; this.c.redo(); this.save(); }
  // the old one is gone, or goes: the one who stayed is yours now
  next() { const p = this.hp; if (!p) return null; p.s.keep = false; p.s.mind = 0.4; p.s.last = Date.now(); const id = p.s.id, at = this.heir; this.s.of = id; this.hp = this.s.heir = null; this.heir = null; const e = this.s.line.find(v => v.id === id); if (e) e.end = null; this.s.rest = this.s.hope = 0; this.s.mate = this.s.carry = null; this.save(); return { pet: p, at }; }
  // ---------------- bodies ----------------
  // somewhere low over the reef for a small one, or out in the open for a big one
  nook(up = 1.4) { const G = this.c.life().guests; return G.over(up, -30, -8); }
  out_() { const r = this.r, b = 26 + 20 * r(), a = r() * TAU; for (let i = 0; i < 12; i++) { const x = BOWL.at[0] + 8 + cos(a + i) * b, z = BOWL.at[1] + 16 + sin(a + i) * b, y = -9 - 16 * r(); if (max(abs(x), abs(z)) < A - 9 && this.S.rock.d(x, y, z) > 5) return [x, y, z]; } return [14, -16, 26]; }
  sync(all) {
    const s = this.s, S = this.S, m = s.mate; if (!this.c.eco || !this.c.life()?.guests) return; if (m && !this.mate) { const inn = !all; this.mate = new White(S, { L: m.L, sex: m.sex, g: m.g, girth: m.girth, who: 'mate', p: inn ? mad(GATE.at, GATE.f, -4.5) : this.out_(), f: inn ? [...GATE.f] : [1, 0, 0], u: 1, st: inn ? 'enter' : 'rounds', to: inn ? mad(GATE.at, GATE.f, 15) : null }); }
    for (const q of s.pups) if (!this.pups.some(b => b.id === q.id)) this.pups.push(this.body(q)); if (!this.scene) for (const b of this.pups) if (!s.pups.some(q => q.id === b.id) && b.st !== 'leave') { if (all) b.out = true; else { b.st = 'leave'; b.ph1 = 0; } } this.pups = this.pups.filter(b => !b.out); if (this.hp && !this.heir) { const p = this.hp.s; this.heir = this.body({ L: p.L, sex: p.sex, g: p.gen ?? genes.plain(), id: p.id }); this.heir.who = 'heir'; }
  }
  // the pet, for the others
  get her() { const S = this.S; return { p: S.st.p, f: S.st.f, U: S.st.U, L: S.P.TL, on: !S.parked && !!this.pet && !this.pet.s.dead }; }
  shyOf(b, near = 1) { const h = this.her, L = [], all = this.bodies; if (h.on) L.push([h.p, (0.42 * h.L + 0.5 * b.L) * 1.25 * near + 0.8]); for (const q of all) if (q !== b && q.st !== 'born') L.push([q.p, (0.40 * q.L + 0.4 * b.L) * near + 0.4]); return L; }
  // out by the gate: up to it from in front, along its middle, and through
  leave(b, dt) {
    const ax = dot(sub(b.p, GATE.at), GATE.f), G0 = mad(GATE.at, GATE.f, 12 + 1.5 * b.L), G1 = mad(GATE.at, GATE.f, 2.5 + 0.8 * b.L); b.ph1 ??= 0; if (!this.gate) { b.st = 'wait'; b.to = null; return; } const sp = b.L < 2 ? 0.95 : 1.05; if (b.ph1 === 0) { if (b.go(G0, sp, dt, { off: this.shyOf(b, 0.7), steep: 0.5 }) < 3 + 0.4 * b.L) b.ph1 = 1; } else if (b.ph1 === 1) { if (b.go(G1, sp * 0.85, dt, { raw: true, tight: 0.55, steep: 0.5 }) < 1.2 + 0.25 * b.L) { const f = b.f, on = -dot(f, GATE.f); b.ph1 = on > 0.8 ? 2 : 0; } } else { const q = mad(GATE.at, GATE.f, ax - 3 - 0.8 * b.L); b.go(q, sp, dt, { raw: true, tight: 0.5 }); if (ax < -1.05 * b.L - 1) b.out = true; }
    b.t2 = (b.t2 ?? 0) + dt; if (b.t2 > 150) b.out = true;
  }
  // ---------------- the visitor ----------------
  company(b, dt) {
    const m = this.s.mate, h = this.her, S = this.S, r = this.r, avg = (b.L + h.L) / 2; b.t -= dt; b.shy = max(0, (b.shy ?? 0) - dt); if (b.st === 'enter') { if (b.go(b.to, 1.1, dt, { raw: true, steep: 0.4 }) < 2.5) { b.st = 'rounds'; b.to = null; } return; } if (b.st === 'leave' || !m) return this.leave(b, dt);
    // a fish in the water that she is not after
    const T = this.c.mind?.toys; if (b.st !== 'eat' && T && !b.full_) for (const f of T.fish) if (f.wet && !f.held && !f.gone && this.c.mind.o !== f && dist(f.p, b.p) < 13 && (this.pet.appetite < 0.08 || f.t > 5)) { b.st = 'eat'; b.fish = f; b.t = 11; b.J ??= b.jaws(); break; }
    if (b.st === 'eat') { const f = b.fish, F = b.frame(0.03); if (b.bite > 0) { b.bite += dt / 0.45; if (b.bite >= 1) b.bite = 0; } if (!f || f.gone || f.held || !T?.fish.includes(f) || b.t < 0) { if (!(b.bite > 0)) { b.st = 'rounds'; b.to = null; b.J = null; } b.fish = null; b.go(mad(b.p, b.f, 9), 0.9, dt, { off: this.shyOf(b, 0.8) }); return; } const d = dist(f.p, F.c); b.go(mad(f.p, b.f, 0.4), clamp(0.7 + 0.35 * d, 0.8, 2.6), dt, { tight: 0.5, steep: 0.8, top: 0.12, raw: d < 2 * b.L }); if (d < 0.55 && !b.bite) b.bite = 1e-3; if (d < 0.30 + 0.03 * b.L) { f.gone = true; m.fed = (m.fed ?? 0) + 0.34; b.full_ = m.fed > 2; m.met = min(1, m.met + 0.05); if (this.s.told !== m.L) { this.s.told = m.L; this.c.note(`${THEY[m.sex].S} took that one. Fed well, ${THEY[m.sex].s} is quicker to stay.`, 4); } this.S.events.push({ k: 'ate', fish: f.name, kg: 0, other: true }); } return; }
    // closer and closer, as they get used to each other
    const k = m.met, st = b.shy > 0 || k < 0.24 || !h.on || S.parked ? 'rounds' : k < 0.50 ? 'near' : k < 0.78 ? 'behind' : 'side'; if (st !== b.st) { b.st = st; b.to = null; b.sd = ((b.p[0] - h.p[0]) * -h.f[2] + (b.p[2] - h.p[2]) * h.f[0]) > 0 ? 1 : -1; } const rt = [-h.f[2], 0, h.f[0]], hy = min(h.p[1], -0.5 * b.L);
    if (st === 'rounds') { if (!b.to || b.t < 0) { b.to = this.out_(); b.t = 40; } if (b.go(b.to, 0.95, dt, { off: this.shyOf(b, 1.5) }) < 5) b.to = null; }
    else if (st === 'near') { const R = 1.9 * avg, a = atan2(b.p[2] - h.p[2], b.p[0] - h.p[0]) + b.sd * 0.55, q = [h.p[0] + cos(a) * R, hy - 0.4, h.p[2] + sin(a) * R]; b.go(q, clamp(h.U + 0.35, 0.8, 2), dt, { off: this.shyOf(b, 0.95) }); }
    else if (st === 'behind') { const q = mad(h.p, h.f, -(0.62 * h.L + 0.42 * b.L)), D = dist(q, b.p), al = dot(sub(q, b.p), h.f); q[1] = min(q[1], -0.45 * b.L); b.go(D < 0.8 * b.L ? mad(q, h.f, 1.6 * b.L) : q, clamp(h.U + 0.42 * clamp(al, -1, 3) + (D > 2 * b.L ? 0.7 : 0), 0.35, 2.4), dt, { tight: 0.6 }); }
    else { const w = 0.50 * avg, q = mad(mad(h.p, rt, b.sd * w), h.f, -0.06 * b.L), al = dot(sub(q, b.p), h.f), D = dist(q, b.p); q[1] = min(h.p[1], -0.42 * b.L); b.go(D < 1.2 * b.L ? mad(q, h.f, 1.5 * b.L) : mad(q, h.f, 0.3 * b.L), clamp(h.U + 0.5 * clamp(al, -1, 3) + (D > 2 * b.L ? 0.6 : 0), 0.35, 2.4), dt, { tight: 0.6, off: [[h.p, 0.40 * avg]] }); b.beside = D < 0.9 * b.L ? (b.beside ?? 0) + dt : 0; }
  }
  // ---------------- pups, and one who has stayed ----------------
  small(b, dt) {
    const r = this.r, h = this.her, E = this.c.eco; b.t += dt; if (b.film > 0) b.film = b.st === 'born' ? 1 : b.film * exp(-dt / 26) - (b.film < 0.03 ? 1 : 0); if (b.film < 0) b.film = 0;
    if (b.st === 'born') return; if (b.st === 'limp') { b.u += (0.16 - b.u) * min(1, dt * 1.4); b.am += (0.16 - b.am) * min(1, dt * 4); b.pitch += (-0.35 - b.pitch) * min(1, dt * 0.8); b.along(dt); b.pose(dt); if (b.t > 1.5) { b.st = 'dash'; b.t = 0; b.to = mad(mad(b.p, b.f, -6), [r() - 0.5, -0.9, r() - 0.5], 7); b.am = 1.2; } return; }
    if (b.st === 'leave') return this.leave(b, dt); const big = [h.on ? [h.p, h.L] : null, this.mate ? [this.mate.p, this.mate.L] : null, this.mum ? [this.mum.p, this.mum.L] : null].filter(Boolean).find(q => q[1] > 1.6 * b.L && dist(q[0], b.p) < 0.8 * q[1] + 1.2); if (big && b.st !== 'dash' && b.t > 3) { b.st = 'dash'; b.t = 0; const d = sub(b.p, big[0]), l = hyp(...d) || 1; b.to = mad(b.p, d.map(v => v / l), 9); b.to[1] = min(b.to[1], b.p[1] - 1); }
    if (b.st === 'dash') { b.go(b.to, 1.9, dt, { tight: 0.45, steep: 0.7 }); if (b.t > 3.2) { b.st = 'cruise'; b.to = null; b.t = 0; } return; }
    if (b.st === 'wait' && this.gate) b.st = 'cruise'; if (!b.to || b.left < 0) { b.to = b.L > 2.4 && r() < 0.5 ? this.out_() : this.nook(0.8 + 0.5 * b.L + 1.6 * r()); b.left = 26; } b.left -= dt; if (b.go(b.to, (0.62 + 0.2 * b.own) * (b.L > 2 ? 1.25 : 1), dt, { off: this.shyOf(b, 1.1) }) < 1.6 + 0.5 * b.L) b.to = null; void E;
  }
  // ---------------- birth ----------------
  deliver(dt) {
    const s = this.scene, m = this.mum, E = this.c.eco; s.t -= dt; if (m && m.st === 'enter') { if (m.go(m.to, 1.0, dt, { raw: true }) < 2.6) { m.st = 'labor'; m.to = null; } } else if (m) { if (!m.to || m.t < 0) { m.to = this.nook(4.5); m.to[1] = max(m.to[1], -20); m.t = 25; } m.t -= dt; if (m.go(m.to, 0.7, dt, { steep: 0.3 }) < 4) m.to = null; }
    const F = m ? m.frame(0.60) : this.c.life().guests.frame(0.60), v = m ? m.f.map(x => x * m.u) : this.S.st.v, vent = mad(F.c, F.u, -0.86 * F.h); const b = s.now; if (b) {
      // tail first, sliding out as she swims on
      b.got = min(1, b.got + dt / 2.6); const x = b.L * (0.06 + 0.94 * ss(0, 1, b.got)), q = 0.50, f = [0, 1, 2].map(a => F.f[a] * cos(q) + F.u[a] * sin(q)), nose = mad(vent, f, b.L - x); b.yaw = atan2(f[2], f[0]); b.pitch = Math.asin(clamp(f[1], -1, 1)); b.hy.fill(b.yaw); b.hp.fill(b.pitch); b.rem = 0; b.p = mad(nose, f, -0.2917 * b.L); b.am = 0.12 + 0.5 * b.got * b.got; b.ph += dt * 7 * b.got; b.pose(dt); if (r_(this.r, dt * 5)) E.cloud(mad(vent, f, -0.1), v.map(x => x * 0.35), 0.08, 1.5e-6, this.r() < 0.25 ? 0 : 4);
      if (b.got >= 1) { b.st = 'limp'; b.t = 0; b.u = max(0.2, 0.5 * hyp(...v)); for (let i = 0; i < 4; i++) E.cloud(mad(vent, f, -0.3 * i), v.map(x => x * 0.25), 0.12, 2.4e-6, i === 1 ? 0 : 4); s.now = null; s.t = 5 + 4 * this.r(); s.made++; this.c.refresh?.(); }
    } else if (s.t < 0) { if (s.made < s.n) { const b = this.pup(); b.got = 0; b.p = [...vent]; s.now = b; } else if (s.t < -5) { this.born(); return; } }
    const left = 1 - (s.made + (s.now?.got ?? 0)) / s.n; if (m) m.bear = left; else s.bear = left;
  }
  // ---------------- every frame ----------------
  // in the tank's time
  step(dt, hurry = 1) {
    if (!this.c.on || !this.c.eco || dt <= 0) return; this.t += dt; const S = this.S, m = this.s.mate; if ((this.sT = (this.sT ?? 0) - dt) < 0) { this.sT = 1; this.sync(this.t < 2.5); } const n = Math.ceil(dt * min(2.5, hurry) / 0.05), h = dt * min(2.5, hurry) / n; const G = this.c.life().guests; if (G) { G.mate = this.mate ?? this.mum; G.pups = [...this.pups, this.heir].filter(Boolean); }
    if (this.scene?.duet) { const d = this.scene.duet; if (d.done) { d.end(); this.scene = null; this.wedded(); } } else if (this.mate) { for (let i = 0; i < n; i++) this.company(this.mate, h); if (this.mate.out) this.mate = null; }
    if (this.scene?.k === 'birth') { this.deliver(dt); } else if (this.mum) { this.leave(this.mum, dt); if (this.mum.out) this.mum = null; }
    for (const b of this.pups) for (let i = 0; i < n; i++) this.small(b, h); if (this.pups.some(b => b.out)) this.pups = this.pups.filter(b => !b.out); if (this.heir) for (let i = 0; i < n; i++) this.small(this.heir, h);
    if (this.s.pups.length && this.gate) { const go = this.s.pups.filter(q => q.out <= 0); if (go.length) { this.s.pups = this.s.pups.filter(q => q.out > 0); this.sync(); if (!this.s.pups.length) { this.web.say('gone'); this.c.redo?.(); } this.save(); } }
    // what waited for somebody to see it
    const M = this.c.mind, T = M?.toys; if (this.courting && T && (T.line || this.c.lit || M.board || M.chase || S.sl.calm === 0 || M.rangBy === 'you' && T.time - M.rangAt < 1.5 || T.ball && hyp(...T.ball.v) > 2.5)) this.fuss();
    const calm = !this.c.lapse && !this.scene && this.pet && !this.pet.s.dead && !S.parked && !S.whale && !M.board && !(S.scare > 0) && !S.hunt.busy && !document.hidden; if (calm && m && !m.done && m.met >= 1 && this.mate?.st === 'side' && (this.mate.beside > 4 || this.mate.beside > 0.5 && (this.late = (this.late ?? 0) + dt) > 40) && this.c.mind.st === 'idle' && S.st.p[1] < -0.8 * S.P.TL && S.rock.d(...S.st.p) > min(6, 1.4 * S.P.TL) && max(abs(S.st.p[0]), abs(S.st.p[2])) < A - 3 * S.P.TL) { this.late = 0; this.wed(); }
    if (calm && this.s.carry && this.due >= 1 && this.c.mind.st === 'idle' && !this.mate && (this.s.carry.here || this.gate)) this.labor(); else if (this.mate && this.s.carry && this.due >= 1 && this.mate.st !== 'leave') this.mate.st = 'leave';
  }
  // who else belongs in the picture while the camera is with the pet
  get partner() { const k = this.scene, h = this.her; if (k?.duet) { const d = k.duet, hd = Math.PI / 2 - d.psi, t = d.t, q = { side: [0.95, 0.10], bite: [0.80, -0.16], close: [0.42, 0.62], part: [0.9, 0.18] }[d.part]; return { p: this.mate.mid, w: 0.5, wide: 0.35 * this.mate.L, view: [hd - d.side * q[0], q[1] - (t < 3 ? 0.05 : 0)] }; } if (k) { const m = this.mum, b = k.now ?? this.pups.at(-1), f = m ? m.f : h.f, hd = atan2(f[0], f[2]), view = [hd + 1.95, -0.14]; return m ? { p: m.mid, w: 0.9, wide: m.L, view } : { p: b && b.t < 5 ? b.p : h.p, w: 0.30, view }; } const m = this.mate; return m && this.courting && dist(m.p, h.p) < 1.6 * h.L + 3 ? { p: m.mid, w: 0.42, wide: 0.3 * m.L } : null; }
  // how full of pups she looks
  get bear() { return this.scene?.k === 'birth' ? this.scene.bear ?? 1 : this.s.carry?.here ? ss(0.05, 1, this.due) : 0; }
  // the smaller of two makes way for the bigger, unless they are courting
  yield() { const b = this.mate ?? this.mum, h = this.her; if (!b || this.courting || this.scene || b.L < h.L) return null; const d = dist(b.p, h.p), avg = (b.L + h.L) / 2; if (d > 1.3 * avg + 1.5) return null; const e = sub(h.p, b.p), l = hyp(e[0], e[2]) || 1; return [h.p[0] + e[0] / l * 12, h.p[1] - 1.2, h.p[2] + e[2] / l * 12]; }
  // where she goes while there is company, or a birth: slow rounds through open water by the reef
  walk() {
    if (!(this.courting || this.scene?.k === 'birth')) return null; const r = this.r, h = this.her, L = h.L, p = h.p, m = A - 3.2 * L, y = this.scene ? -max(9, 2.2 * L) : -(1.8 + 0.9 * r()) * L, room = min(6.2, 1.9 * L), C = [BOWL.at[0] + 20, BOWL.at[1] + 20]; let best = null, bs = -1e9;
    for (let i = 0; i < 26; i++) { const a = atan2(h.f[2], h.f[0]) + (r() - 0.5) * 2.6, R = 9 + 13 * r(), q = [p[0] + cos(a) * R, y, p[2] + sin(a) * R]; if (max(abs(q[0]), abs(q[2])) > m) continue; const d = this.S.rock.d(...q), half = this.S.rock.d((p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2), s = -3 * max(0, room - d) - 2 * max(0, 0.7 * room - half) - 0.10 * hyp(q[0] - C[0], q[2] - C[1]) + r(); if (s > bs) { bs = s; best = q; } }
    return { to: best ?? [C[0], y, C[1]], pace: this.scene ? 0.02 : 0.05, T: 13 };
  }
  // ---------------- in words ----------------
  who(b) { const n = b.who === 'heir' ? this.hp?.s.name ?? 'young white shark' : b.who === 'pup' ? b.sex === 'f' ? 'white shark pup, a girl' : 'white shark pup, a boy' : b.sex === 'm' ? 'male white shark' : 'female white shark', T = THEY[b.sex], h = this.c.name; return [n, b.st === 'enter' ? 'coming in from the sea' : b.st === 'leave' ? 'on the way out to sea' : b.st === 'eat' ? 'after a fish' : b.st === 'near' ? `circling ${h}` : b.st === 'behind' ? `following ${h}` : b.st === 'side' ? `side by side with ${h}` : b.st === 'wed' ? `mating with ${h}` : b.st === 'labor' ? 'giving birth' : b.st === 'born' ? 'being born' : b.st === 'limp' ? 'just born' : b.st === 'dash' ? 'keeping out of the way' : b.who === 'mate' ? `going ${T.p} own rounds` : b.who === 'pup' ? 'nosing about the reef' : 'about the reef']; }
  state() { const s = this.s, c = this.c; if (!c.pet || c.lapse) return ''; const k = this.scene; if (k?.duet) return 'mating'; if (k) return `${num(k.made)} of ${num(k.n)} born`; if (s.pups.length) return `${num(s.pups.length)} ${s.pups.length === 1 ? 'pup' : 'pups'}`; if (s.mate) return s.mate.met < 0.24 ? 'a visitor' : 'courting'; if (s.carry) return s.carry.here ? `carrying, ${round(this.due * 12)} of 12 months` : 'pups on the way'; if (this.hp) return `${this.hp.s.name}, ${this.hp.s.L.toFixed(1)} m`; return this.needs().every(q => q.ok) && !this.resting ? 'waiting for company' : ''; }
  get asks() { return this.calls || !!this.s.pups.length && !this.hp || !!this.s.mate && this.s.mate.met < 0.05; }
  say() {
    const c = this.c, s = this.s, { S, s: she, o, p } = c.w, n = c.name, k = this.scene; if (c.lapse) return 'Time goes by.'; if (this.naming) return 'What will you call this one?'; if (c.chosen && this.has(c.chosen) && !(c.chosen.who === 'pup' && s.pups.length)) return c.told(c.chosen);
    if (k?.duet) return { side: 'They swim side by side.', bite: 'He takes her fin in his mouth and holds on. Females carry scars from it for life.', close: 'Belly to belly, turning and sinking slowly. Hardly anybody has ever seen this.', part: 'And they part.' }[k.duet.part]; if (k) return `${k.made ? `${Cap(num(k.made))} so far.` : 'Any moment now.'} Nobody has seen a white shark being born. This is how it goes in sharks like ${this.mum ? 'her' : o}.`;
    if (s.pups.length) { const q = s.pups.find(v => v.id === this.sel) ?? s.pups[0], T = THEY[q.sex], t = genes.traits(q.g, q.is); return this.hp ? `${Cap(num(s.pups.length))} more still about. ${this.gate ? `${s.pups.length === 1 ? 'It is' : 'They are'} on the way out to sea.` : 'They want out: open the gate.'}` : `A ${q.sex === 'f' ? 'girl' : 'boy'}, ${q.L.toFixed(2)} m${t.length ? `: ${t.join(', ')}` : ', like most'}. One may stay and grow up here. ${this.gate ? 'The rest leave in a few days.' : 'The rest want out: open the gate.'}`; void T; }
    if (s.mate) { const m = s.mate, T = THEY[m.sex]; return m.met < 0.24 ? `A ${T.one}, ${m.L.toFixed(1)} m, in from the sea. ${m.L > c.pet.s.L ? `${n} gives way to ${T.o}, being smaller` : `${T.S} gives way to ${n}, being smaller`}.` : m.met < 0.78 ? `They are getting used to each other. ${c.touch ? 'No' : 'No'} bell, toys or lamp now: ${T.s} is easily put off.` : 'Side by side. Leave them in peace.'; }
    if (s.carry) { const d = round((1 - this.due) * CARRY); return s.carry.here ? `${n} is carrying, with about ${d > 45 ? `${round(d / 30.4)} months` : `${d} days`} of ${p} time to go. The fatter ${p} liver, the bigger the pups.` : `The female is out at sea with their pups. She comes back in about ${round(d / CLOCK)} of your days, if the gate is open.`; }
    if (this.hp) { const q = this.hp.s, T = THEY[q.sex]; return `${q.name} was born here, and finds ${T.p} own food on the reef. When ${n} is gone, ${T.s} is yours.`; }
    if (this.resting) return `${S} needs a rest before there can be more pups.`; const L = this.needs(), ok = L.every(q => q.ok); return ok ? `${S} is ready. Sooner or later somebody comes in from the sea.` : `For ${n} to have pups, a mate has to come in from the sea and like it here.`;
  }
  // ---------------- on the page ----------------
  acts() {
    const c = this.c, s = this.s, { el, press, toggle } = c, pair = (...e) => el('div', { className: 'pair' }, ...e), along = b => { if (b) c.shadowOf(b); }, out = []; if (c.lapse || !c.pet) return []; const bar = (k, a, b) => { const e = el('div', { className: 'prog' }, el('i'), el('span', { textContent: a }), el('span', { textContent: b })); e.firstChild.style.width = `${clamp(k, 0.01, 1) * 100}%`; return e; }, tree = s.line.length > 1 ? press('Family tree', () => c.keeper.log(true, 'tree'), { quiet: true }) : null;
    if (this.naming) { const inp = el('input', { type: 'text', maxLength: 18, placeholder: 'Name', autocomplete: 'off', spellcheck: false }), done = () => { const v = inp.value.trim().replace(/\s+/g, ' '); if (!v) { inp.focus(); return; } inp.blur(); const id = this.naming; this.naming = null; this.stay(id, v); }; inp.setAttribute('aria-label', 'Name'); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); done(); } }; if (!c.touch) setTimeout(() => inp.focus({ preventScroll: true }), 60); else { const C = document.body.classList; inp.onfocus = () => C.add('typing'); inp.onblur = () => setTimeout(() => C.remove('typing'), 250); } return [el('div', { className: 'pair namer' }, inp, press('Keep', done)), press('Not this one', () => { this.naming = null; c.redo(); }, { quiet: true })]; }
    if (this.scene) return [];
    if (s.pups.length && !this.hp) { this.sel ??= s.pups[0].id; if (!s.pups.some(q => q.id === this.sel)) this.sel = s.pups[0].id; const top = max(...s.pups.map(q => q.L)); out.push(c.strip(...s.pups.map(q => { const b = toggle(`${q.sex === 'f' ? 'Girl' : 'Boy'}\n${q.L.toFixed(2)} m`, () => this.sel === q.id, () => { this.sel = q.id; along(this.pups.find(v => v.id === q.id)); c.redo(); }); b.classList.add('toy', 'pup'); b.style.setProperty('--new', (q.L / top).toFixed(3)); return b; }))); const q = s.pups.find(v => v.id === this.sel); out.push(press(`Keep ${THEY[q.sex].o}`, () => { this.naming = this.sel; c.redo(); })); if (tree) out.push(tree); return out; }
    if (s.mate) { const m = s.mate, T = THEY[m.sex]; out.push(bar(m.met, 'strangers', 'a pair'), pair(press(`Go along with ${T.o}`, () => along(this.mate)), press(`Send ${T.o} out`, () => this.off('sent'), { quiet: true }))); }
    else if (s.carry) out.push(bar(this.due, 'mated', 'birth')); else if (!this.hp && !this.resting) { const u = el('ul', { className: 'needs' }); for (const q of this.needs()) u.append(el('li', { className: q.ok ? 'ok' : '' }, el('b', { textContent: q.t }), el('span', { textContent: q.d }))); out.push(u); }
    if (this.hp) { const n = this.hp.s.name, T = THEY[this.hp.s.sex]; out.push(this.handing ? el('span', { className: 'lab', textContent: `${c.name} goes back to the sea, and ${n} is yours. Sure?` }) : press(`Go along with ${n}`, () => along(this.heir))); if (this.handing) out.push(press(`Take over with ${n}`, () => { this.handing = false; c.release(true); }), press('Not yet', () => { this.handing = false; c.redo(); }, { quiet: true })); else out.push(press(`Let ${n} take over`, () => { this.handing = true; c.redo(); }, { quiet: true })); void T; } if (tree && !this.handing) out.push(tree); return out;
  }
  // the whole line, oldest first, everybody drawn to the same scale
  tree(B, P, h) {
    const { el } = this.c, L = this.s.line, by = new Map(L.map(e => [e.id, e])), top = max(...L.map(e => e.gen)), O = OUT.side ?? OUT.white, fig = e => `<svg viewBox="-3 -3 ${O.w + 6} ${O.h + 6}" style="width:${(e.L / 5.6 * 100).toFixed(0)}%" aria-hidden="true"><path d="${O.d}"/></svg>`, word = e => e.end === 'died' ? 'died' : e.end === 'sea' ? 'back in the sea' : e.end === 'pup' ? this.s.pups.some(q => q.id === e.id) ? 'here' : 'out at sea' : e.id === this.s.of ? 'here, yours' : 'here'; B.append(h('Family tree')); let n = 0;
    for (let g = 1; g <= top; g++) { const row = L.filter(e => e.gen === g), pets = row.filter(e => e.name), others = row.filter(e => !e.name); if (!row.length) continue; n++; B.append(el('h4', { textContent: `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'][n - 1] ?? `${n}th`} generation` })); const u = el('ul', { className: 'tree' }); for (const e of pets) { const m = by.get(e.mum), d = by.get(e.dad), li = el('li', { className: e.id === this.s.of ? 'now' : '', innerHTML: fig(e) }, el('div', {}, el('b', { textContent: e.name }), el('span', { textContent: `${e.L.toFixed(1)} m, ${word(e)}` }), m || d ? el('small', { textContent: `Born to ${m?.name || 'a visitor'} and ${d?.name || 'a visitor'}` }) : '')); u.append(li); } B.append(u); const sibs = others.filter(e => e.mum), mates = others.filter(e => !e.mum); if (mates.length) B.append(P(`Mated with ${mates.map(e => `a ${THEY[e.sex].one} of ${e.L.toFixed(1)} m`).join(', ')}.`, 'fine')); if (sibs.length) { const here = sibs.filter(e => word(e) === 'here').length; B.append(P(`${Cap(num(sibs.length))} more ${sibs.length === 1 ? 'pup' : 'pups'}${here ? `, ${here === sibs.length ? 'still' : `${num(here)} of them still`} here` : ', out at sea'}.`, 'fine')); } }
  }
}
const r_ = (r, p) => r() < p; void ISLE; void sqrt;
