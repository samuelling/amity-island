// The one that got away. After she has missed a few, one of the seals off the island goes home with a scar on its side, and from then on it is always among them, whoever else comes and goes.
// It has seen how she hunts, and looks where she likes to come from; it is out of her teeth when she thinks she has it; and it lies on its rock and watches her go by. The keepers call it Gerald.
// Weeks later, when she does have it, she holds still, and it is up to you.
// And the others learn as well: the more often she comes, the better they keep watch. One on the rock barks, and nobody is in the water any more; and when there are enough of them they go after her
// together, as fur seals do with white sharks that have missed (Stewardson & Brett 2000, and others who have watched it).
import { hyp } from './len.js';
const DAY = 864e5, RIPE = 14 * DAY, TRIES = 6, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[Math.random() * L.length | 0];
// how wary the seals are by now, 0 to 1: half of it is forgotten in a day and a half of yours
export const wary = (E, now = Date.now()) => { const w = E?.s.wary; return w ? clamp(w.v * 0.5 ** ((now - w.t) / (1.5 * DAY)), 0, 1) : 0; };
export const alert = (E, by, now = Date.now()) => { E.s.wary = { v: clamp(wary(E, now) + by, 0, 1), t: now }; };
export class Rival {
  constructor(care) { this.c = care; this.t = 0; this.hush = 40; this.due = []; }
  get s() { return this.c.eco?.s.rival ?? null; } get on() { return !!this.s && !this.s.over; }
  get him() { return this.c.sim.hunt.wild?.mine?.find(s => s.scar && s.st !== 'gone') ?? null; }
  // is it time for it to be caught
  get ripe() { const q = this.s; return !!q && Date.now() - q.t > RIPE && q.tries >= TRIES; }
  later(t, f) { this.due.push({ t, f }); }
  step(dt) {
    const c = this.c, h = c.sim.hunt, K = h.wild; for (let i = this.due.length - 1; i >= 0; i--) if ((this.due[i].t -= dt) < 0) this.due.splice(i, 1)[0].f(); if (!c.on || !c.pet || !c.eco) return; if (h.told_ !== this) { h.told_ = this; h.slips = s => this.slips(s); h.after = (hit, s, d) => this.after(hit, s, d); } if ((this.t -= dt) > 0) return; this.t = 0.8; const q = this.s, W = c.eco.web; if (K) K.alert = wary(c.eco); if (!this.on || !K?.on) return;
    // there is always room for it, and it comes back by itself
    if (W.n.seal < 1 && W.gate && Date.now() > (q.back ?? 0)) { W.n.seal = 1; W.s.web.stay.seal = Math.max(W.s.web.stay.seal ?? 0, W.s.web.day + 9); } const g = this.him ?? K.mine.find(s => !s.off && s.st !== 'gone' && s.st !== 'held'); if (!g) { q.back = Date.now() + 0.4 * DAY; return; } g.scar = Math.min(3, 1 + (q.scars ?? 0)); g.L = Math.max(g.L, 1.52); g.keen = 1.3 + 0.35 * Math.min(6, (q.n?.[c.pet.s.way] ?? 0) + 0.5 * q.tries); if (g.off) g.off = false;
    // from its rock it has a good look at her, and says something
    const p = c.sim.st.p; if (g.st === 'deck' && K.big && hyp(p[0] - g.p[0], p[2] - g.p[2]) < 26 && p[1] > -13 && (this.hush -= 0.8) < 0 && c.firsts.free) { this.hush = 160 + 200 * Math.random(); if (g.rig) g.rig.bark = Math.PI / 17 * 10; g.next = Math.max(g.next ?? 0, 20); c.note(any(q.tries < 3 ? ['The one with the scar has seen her.', 'The one with the scar is back on its rock.'] : ['Gerald has seen her. He stays where he is.', 'Gerald is on his rock. He looks well.', 'Gerald is telling the others about it.']).replace(/\bher\b/, c.w.o), 4); }
  }
  // her teeth had it, and then they did not
  slips(s) { if (!s.scar || !this.on) return false; return !this.ripe || Math.random() < 0.3; }
  // what came of a strike at a seal. s: which. d: how near it was
  after(hit, s, d) {
    const c = this.c, E = c.eco; if (!E || !c.pet || !s) return; if (s.wild || !hit) alert(E, hit ? 0.17 : 0.10); if (!s.wild) return; if (hit) { if (s.scar && this.on) s.ask = true; return; }
    const m = E.s.misses = (E.s.misses ?? 0) + 1, bleed = kg => c.sim.events.push({ k: 'gash', p: [...s.p], kg, v: [...s.v], who: () => s.st === 'swim' && s.p[1] < 0.2 ? [s.p, s.v] : null, T: 12 });
    if (!E.s.rival && m >= 3 && c.pet.s.L > 2.9 && !c.dead) { E.s.rival = { v: 1, t: Date.now(), tries: 0, scars: 0, n: {}, over: null }; s.scar = 1; bleed(1.4); E.web.say('scar'); this.later(3.5, () => c.note('That one got away, with a scar to remember her by. It looks back.'.replace(/\bher\b/, c.w.o), 6)); c.save(); return; }
    if (s.scar && this.on) { const q = this.s, k = c.sim.hunt.how?.k; q.tries++; if (k) q.n[k] = (q.n[k] ?? 0) + 1; if (d < 1.1 && q.scars < 2 && Math.random() < 0.4) { q.scars++; bleed(0.9); } this.later(3, () => c.note(q.tries === 1 ? 'The one with the scar, again.' : q.tries === 2 ? 'The one with the scar got away again. The keepers call him Gerald.' : any([`Gerald: ${q.tries}. ${c.name}: nothing.`, 'Gerald knows that one by now.', 'Gerald was not even in a hurry.']), 5)); c.save(); }
    this.mob(s);
  }
  // enough of them, and angry enough: round and round her, until she goes
  mob(s) { const c = this.c, K = c.sim.hunt.wild, S = c.sim, a = wary(c.eco); if (!K || a < 0.28 || Math.random() > 0.35 + a) return; const L = K.mine.filter(q => q.st === 'swim' && !q.hop && !q.off); if (L.length < 2) for (const q of K.mine) if (q.st === 'deck' && L.length < 3) { q.next = 0.2 + Math.random(); L.push(q); } if (L.length < 2) return; for (const q of L) { q.mob = 18 + 6 * Math.random(); if (q.st === 'swim') { q.alarm = 0; q.jink = null; q.trip = [{ k: 'tease', t: 13 + 5 * Math.random(), mob: true }, { k: 'home' }]; } } this.nip = 2.5; this.mobbed = 20; void s; }
  // the ones that go after her: one of them gets hold of her tail
  fend(dt) {
    if (!(this.mobbed > 0)) return; this.mobbed -= dt; const c = this.c, S = c.sim, K = S.hunt.wild, t = S.sp.p, tail = [t[132], t[133], t[134]]; if (S.hunt.busy && !['air', 'carry'].includes(S.hunt.state)) S.hunt.quit(50); if ((this.nip -= dt) > 0) return; const q = K?.mine.find(o => o.st === 'swim' && hyp(o.p[0] - tail[0], o.p[1] - tail[1], o.p[2] - tail[2]) < 1.5); if (!q) return; this.nip = 9; this.mobbed = Math.min(this.mobbed, 7); S.events.push({ k: 'snap', p: [...tail], v: 1 }, { k: 'gash', p: [...tail], kg: 0.15, v: [...S.st.v] }); S.scare = 1.5; const f = S.st.f, l = hyp(f[0], f[2]) || 1; S.way = [clamp(S.st.p[0] + f[0] / l * 14, -74, 74), Math.max(-30, S.st.p[1] - 8), clamp(S.st.p[2] + f[2] / l * 14, -74, 74)]; S.wayT = 6; S.pace = 0.4; c.note(any(['One of them bit her in the tail.', 'They are chasing her. The seals.']).replace(/\bher\b/, c.w.o), 4); c.pet.bend?.('bold', -0.01);
  }
  // she has it, this time
  held(s) {
    const c = this.c, q = this.s, days = Math.round((Date.now() - q.t) / DAY); if (s.asked) return; s.asked = true; c.near?.(); const end = (mercy) => { if (!this.on) return; q.over = mercy ? 'free' : 'had'; s.fate = mercy ? 'free' : 'had'; if (mercy) { s.scar = 0; c.eco.web.say('mercy'); c.firsts.did('rival'); this.later(4, () => c.note('It swims a little way off, turns round, and looks at her.'.replace(/\bher\b/, c.w.o), 5.5)); } else { c.eco.web.say('rival'); c.firsts.did('gotone'); } c.save(); };
    c.ask.put(`${c.w.S} has the one with the scar. ${days} days, ${q.tries} tries. ${c.w.S} is holding still, and it is looking at you.`, [['Let it go', () => end(true)], [`Let ${c.w.o} have it`, () => end(false), true]], { T: 18, none: () => end(true), head: 'Gerald' });
  }
}
