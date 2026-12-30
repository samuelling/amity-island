// The one with eight arms. It comes up out of the hatch when enough else has: a giant Pacific octopus, and a large one, some seven meters from tip to tip. It feels its way over the edge an arm at a time,
// takes one of the holes near the hollow for its own, looks about for two days, and goes back down. She means to have it. What she gets is a mouth full of ink.
// The biggest on record were much bigger than most that are ever seen; this one is within reason.
import { DOOR } from './runs.js';
const DAY = 864e5, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export class Kraken {
  constructor(care) { this.c = care; this.t = 0; this.bold = 0; }
  get s() { return this.c.eco?.s.big ?? null; } get G() { return this.c.life()?.guests; } get o() { return this.G?.octo.find(o => o.big) ?? null; }
  // is it its turn. The first time after a few other things have come, later once in a long while
  get due() { const h = this.c.hatch.s, s = this.s; return !!this.G && !!h?.open && (s ? !s.on && Date.now() - s.last > 14 * DAY && Math.random() < 0.15 : h.runs >= 4) && (this.c.pet?.s.L ?? 0) > 2; }
  surge() {
    const c = this.c, E = c.eco, now = Date.now(); E.s.big = { v: 1, on: true, t: now, last: now, until: now + DAY * (1.7 + 0.8 * Math.random()), bites: 0 }; this.G.giant(true); c.hatch.s.next = now + DAY * (1 + Math.random()); E.web.say('kraken'); c.sim.events.push({ k: 'bonk', v: 1.2, p: [...c.hatch.at] }); c.snd.happen({ k: 'groan', p: c.hatch.at, v: 0.9 }, c.sim); c.note('Something is feeling its way out of the hatch.', 6); this.look = 1.5; c.redo(); c.save();
  }
  step(dt) {
    const c = this.c, s = this.s, now = Date.now(); if (this.look > 0 && (this.look -= dt) <= 0 && c.firsts.free && !c.touching?.()) c.shadowOf(this.o); if ((this.t -= dt) > 0) return; this.t = 1; if (!s?.on || !this.G) return; let o = this.o; if (!o) { if (now < s.until) this.G.giant(false); else { s.on = false; s.last = now; } return; }
    if (now > s.until && o.st !== 'down' && o.st !== 'home') { o.st = 'home'; o.t = 90; } if (o.gone) { this.G.octo.splice(this.G.octo.indexOf(o), 1); s.on = false; s.last = now; c.save(); return; }
    // she goes for it, now and then. It has seen her coming
    const m = c.mind, p = c.pet; if ((this.bold -= 1) > 0 || !c.on || !p || c.dead || !c.firsts.free || m.busy || c.sim.hunt.busy || p.s.L < 2.6 || p.appetite < 0.3 || !['sit', 'walk'].includes(o.st) || Math.random() > 0.05) return; this.bold = 400; m.go('cloud', o); c.near?.();
  }
}
// straight at it, and through a cloud of ink with nothing in it. m.o: the octopus
export function cloud(m, dt) {
  const S = m.sim, o = m.o, p = S.st.p, f = S.st.f, TL = m.TL, out = m.out, M = S.hunt.mouth(), d = hyp(o.p[0] - M[0], o.p[1] + 0.3 - M[1], o.p[2] - M[2]); if (!m.ph) { m.ph = 'at'; m.g = 0; m.goal_ = [o.p[0], o.p[1] + 0.5, o.p[2]]; } m.g += dt; if (m.t > 45) { m.idle(); return out; }
  if (m.ph === 'at') { if (o.st !== 'jet') m.goal_ = [o.p[0], o.p[1] + 0.45, o.p[2]]; const g = m.goal_, far = hyp(g[0] - p[0], g[2] - p[2]) > 3 * TL; m.make(far ? [g[0], g[1] + 0.8 * TL, g[2]] : g, far ? 0.45 : 0.62, { steep: 1.1, tight: 1, free: !far, reach: 3 }); const e = hyp(g[0] - M[0], g[1] - M[1], g[2] - M[2]); if (e < 0.5 * TL + 0.4 && !S.biteT) S.biteT = 1e-6; if (e < 0.25 * TL + 0.4) { m.ph = 'off'; m.g = 0; S.events.push({ k: 'cloudy', o }); m.pet.bend?.('bold', -0.01); } return out; }
  const h = hyp(f[0], f[2]) || 1; out.to = [p[0] + f[0] / h * 9, p[1] + 5, p[2] + f[2] / h * 9]; out.e = 0.35; out.steep = 1; if (m.g > 0.9 && m.g < 0.95 + dt) S.biteT = S.biteT || 0.02; if (m.g > 4) m.idle(); return out;
}
void clamp; void DOOR;
