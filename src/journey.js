// She leaves. Once she has outgrown needing you, and the gate to the sea stands open, she goes out by it one day, by herself, for some weeks of hers. When she will be back she does not say, and it is
// not always when one would think. Nothing can happen to her out there. She comes home fed, with a scar, with a taste for something, and with a fish that rides along.
import { hyp } from './len.js';
import { White } from './white.js';
import { GATE } from './guests.js';
import { whole, coat } from './genes.js';
import { KINDS_, FOODS } from './food.js';
const DAY = 86400e3, clamp = (x, a, b) => x < a ? a : x > b ? b : x, at = k => GATE.at.map((v, i) => v + GATE.f[i] * k), along = p => GATE.f.reduce((a, v, i) => a + v * (p[i] - GATE.at[i]), 0);
// what can have happened to a skin: an old cut across the face, a bite, a propeller, a tag. Kept as bits, and handed to the skin along with what she was born with (skin.js)
export const MARK = { face: 1, bite: 2, screw: 4, tag: 8 };
// what a trip leaves on her: the marks of a propeller or of somebody's teeth, first the one she has not got yet. r: 0 to 1
export const scar = (had, r) => had & MARK.screw || !(had & MARK.bite) && r > 0.55 ? MARK.bite : MARK.screw;
export const looks = p => { const c = coat(p?.s.gen), w = p?.s.wounds ?? 0; c[3] += 10 * w; return c; };

export class Journey {
  constructor(care) { this.c = care; this.body = null; this.calm = 0; this.tell = []; this.knock = 0; }
  // at: when she left. until: when she is back, unless a bell brings her sooner. rang: when somebody last rang for her
  get s() { return this.c.pet?.s.trip ?? null; } get on() { return !!this.s; } get away() { return this.on || !!this.body; }
  // ---------------- going ----------------
  // is she the kind who would, by now
  get ready() {
    const c = this.c, p = c.pet, F = c.family; if (!p || c.dead || this.away || !c.eco?.web.gate || p.s.L < 2.5 || p.old > 0.6 || p.fat < 0.07 || p.flesh < 0.98 || p.s.sit || p.s.whale || F.s.carry?.here || F.s.mate || F.s.pups.length) return false;
    const d = (p.s.age - p.s.start) / 86400 / 7, t = p.s.trips, wild = p.lean; if (!t) return d > (wild > 0.1 ? 58 : 95) && Date.now() - (p.s.did?.last ?? 0) > 20 * 3600e3; return Date.now() - t.last > DAY * (wild > 0.1 ? 40 : 75) * (0.8 + 0.5 * ((t.last / 1e3) % 1));
  }
  step(dt) {
    const c = this.c, p = c.pet, out = !!(c.on && p && !p.s.dead && this.away); if (out !== this.was) { this.was = out; document.body.classList.toggle('away', out); c.others?.(); } if (!c.on || !p || p.s.dead) { this.drop(); return; } for (let i = this.tell.length - 1; i >= 0; i--) if ((this.tell[i][0] -= dt) < 0) { const [, t, n] = this.tell.splice(i, 1)[0]; c.note(t, n ?? 5); }
    if (this.body) { this.swim(dt); return; } const t = this.s; if (t) { if (!c.sim.parked) this.leaveIt(); this.wait(t, dt); return; }
    if (c.mind?.st === 'out') return; this.calm = c.firsts.free && !c.firsts.act && !document.hidden && !c.lapse ? this.calm + dt : 0; if (this.calm > 22) { this.calm = 0; if (this.ready) this.go(); }
  }
  // she turns toward the gate and swims there by herself. In the pipe somebody just like her takes over, and her own body stays out of the water until she is back
  go() { const c = this.c, m = c.mind; if (!m || m.st === 'out') return; c.chosen = null; c.near(); m.go('out', this); c.redo(); }
  through() {
    const c = this.c, S = c.sim, p = c.pet, L = c.life(), b = this.body = new White(S, { L: p.s.L, sex: p.s.sex, g: whole(p.s.gen), girth: p.girth, p: [...S.st.p], f: [...S.st.f], u: S.st.U, old: p.old, wounds: p.s.wounds ?? 0, t2: 0 }); b.who = () => [c.name, 'on the way out']; (L.extra ??= []).push(b); c.mind.toys.clear(); c.mind.idle(); if (c.lit) c.light(false); c.endFilm(); c.park(true); c.follow.stop(); c.shadowOf(b); c.cam.slow = 1.1;
  }
  swim(dt) { const c = this.c, b = this.body, ax = along(b.p); b.t2 += dt; b.go(at(ax - 3 - 0.8 * b.L), 1.0, dt, { raw: true, tight: 0.5 }); if (ax < -1.05 * b.L - 1 || b.t2 > 40) { this.drop(); this.begin(); } }
  drop() { const b = this.body, L = this.c.life(); if (!b) return; this.body = null; if (L) L.extra = (L.extra ?? []).filter(q => q !== b); }
  begin() {
    const c = this.c, p = c.pet, s = p.s, r = Math.random, now = Date.now(); s.trip = { at: now, until: now + DAY * (1.5 + 1.8 * r()), rang: 0 }; s.keep = true; s.spot = null; s.trips = { n: (s.trips?.n ?? 0) + 1, last: now }; const E = c.eco; E.web.say('off'); { const d = c.drift.s; if (d && !d.here && d.next > now + 9 * 3600e3) d.next = now + 3600e3 * (3 + 5 * r()); }
    c.chosen = null; c.visit(); c.note(`${c.name} has gone out by the gate, by ${c.w.self}.`, 7); c.save(); c.redo(); if (!c.firsts.has('leave')) c.firsts.did('leave');
  }
  // the page was opened, or the shark put in the tank, while she is out: there is nobody to see
  leaveIt() { const c = this.c; c.mind.toys.clear(); c.mind.idle(); c.park(true); c.follow.stop(); c.chosen = null; c.visit(); c.redo(); }
  // ---------------- gone ----------------
  wait(t, dt) {
    const c = this.c, now = Date.now(); if (now < t.until || document.hidden || c.lapse || c.tour.on || c.below.on || c.keeper.page && document.querySelector('#log.open')) { this.knock = 0; return; } if ((this.knock -= dt) > 0) return;
    if (!c.eco.web.gate) { this.knock = 24; c.sim.events.push({ k: 'bonk', v: 1.5, p: [...GATE.at] }); c.note('Something is knocking at the gate. It is shut.', 6); return; } this.knock = 5; this.home();
  }
  // a bell carries a long way under water. Whether it is heard is another matter
  ring() { const c = this.c, t = this.s, now = Date.now(); if (!t) return; c.sim.events.push({ k: 'ring', by: 'gate', v: 1.3, p: at(1) }); if (now - t.rang < 1500e3) { c.note(`Nobody yet. ${c.w.S} may not be in earshot.`, 3.5); return; } t.rang = now; const gone = now - t.at, k = c.pet.s.come; if (gone > 0.7 * DAY && Math.random() < 0.10 + 0.35 * k) { t.until = Math.min(t.until, now + 9000); c.note('Something out there has turned round.', 5); } else { t.until -= (0.05 + 0.10 * k) * (t.until - now); c.note(['The bell carries a long way out there.', 'Nobody. A sea lion had a look.', 'Nothing. Only the sea.'][Math.random() * 3 | 0], 4); } c.save(); }
  // ---------------- and back ----------------
  home() {
    const c = this.c, S = c.sim, p = c.pet, s = p.s, W = c.eco.web, r = Math.random, f = GATE.f, first = (s.trips?.n ?? 1) < 2; delete s.trip; s.keep = false; s.mind = Math.max(s.mind, 0.6); s.dull = 0; s.last = Date.now(); s.own = (s.own ?? 0) + 6; const had = s.wounds ?? 0, new_ = first || r() < 0.3 ? scar(had, r()) : 0; if (new_) s.wounds = had | new_;
    const L = KINDS_.filter(k => FOODS[k].like && k !== 'blubber' && k !== p.diet.best), k = L[r() * L.length | 0]; p.diet.s.taste[k] = Math.min(1.5, p.diet.s.taste[k] + 0.38); p.diet.s.sick[k] = 0; p.diet.s.met[k] ||= 1; W.n.remora = Math.max(W.n.remora ?? 0, 1); W.s.web.stay.remora = W.s.web.day + 45; p.bend('bold', 0.04); p.by('tank', 0.8);
    c.park(false); c.fit(true); S.place(at(1.5 + 0.6 * s.L), Math.atan2(f[2], f[0]), 1.2); S.roam(); S.way = at(22); S.wayT = 10; S.pace = 0.14; c.mind.idle(); S.way = at(22); S.wayT = 10; W.say('homeagain'); S.events.push({ k: 'bonk', v: 1.1, p: [...GATE.at] }); c.beside({ fly: 0 }); c.cam.cut({});
    const { S: She } = c.w; this.tell = [[0.4, `${c.name} is back.`, 6], ...(new_ ? [[8, new_ === MARK.screw ? 'Five cuts across the back, all the same distance apart. That was a boat.' : had & MARK.bite ? `${She} has been in another fight.` : `There is a scar that was not there before. ${She} does not say.`, 6]] : []), [15.5, `A fish has come along with ${c.w.o}, holding on by its head.`, 5.5], [22.5, `${She} seems to have got used to ${k} out there.`, 5]]; c.save(); c.redo();
  }
  // ---------------- on the page ----------------
  line() { const t = this.s; return t ? `Out at sea since ${new Date(t.at).toLocaleDateString('en-US', { weekday: 'long' })}.` : 'On the way out.'; }
  say() { const { S, s, o } = this.c.w; void o; return `${S} went out by the gate, and has not said when ${s} will be back. The gate stays open, or ${s} cannot get in.`; }
  acts() { const c = this.c; return [c.press('Ring the bell at the gate', () => this.ring())]; }
}
// to the gate from in front, and in along its middle
export function out(m, dt) {
  const S = m.sim, TL = m.TL, p = S.st.p, f = S.st.f, J = m.o, o = m.out; if (!J?.c.eco?.web.gate || m.t > 170) { m.idle(); m.t = -20; return o; } if (!m.ph) { m.ph = 'to'; m.g = 0; } m.g += dt; const ax = along(p), on = -(f[0] * GATE.f[0] + f[1] * GATE.f[1] + f[2] * GATE.f[2]), side = hyp(...p.map((v, i) => v - GATE.at[i] - GATE.f[i] * ax));
  if (m.ph === 'to') { const g = at(10 + 1.7 * TL), d = m.make(g, m.d > 22 ? 0.42 : 0.30, { steep: 1 }); if (d < 2.5 + 0.6 * TL || ax > 6 && side < 1.6 && on > 0.8) { m.ph = 'in'; m.g = 0; } return o; }
  m.make(at(clamp(ax - 2.2 * TL, 0, 30)), 0.24, { steep: 1, tight: 1 }); m.past = 0; if (ax < 3 + 0.7 * TL && on > 0.8 && side < 1.7) { J.through(); return m.out; } if (m.g > 26 || ax < 2) { m.ph = 'to'; m.g = 0; } return o;
}
