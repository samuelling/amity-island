// What a tank in good shape does by itself. When kelp stands, the gate is open, seals have settled and mackerel are plenty, things happen in it that nobody put there: the school balls up
// under the surface, a mat of kelp drifts through, weather comes over the island. She is fed and kept busy by it, watched or not, and needs you that much less.
import { living } from './firsts.js';
import { DIM } from './dim.js';
const { A } = DIM, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export class Alive {
  constructor(care) { this.c = care; this.t = 0; this.next = 70 + 60 * Math.random(); this.v = 0; this.on = null; this.gale = null; this.told = new Set(); }
  get free() { const c = this.c, S = c.sim; return c.on && !!c.pet && !c.dead && !c.journey.away && !c.lapse && !c.sinking && !c.games.on && !c.tour.on && !c.below.on && !c.hatch.act && !c.family.scene && !S.whale && !S.led && !c.board?.up && !c.seals && !c.firsts.act; }
  say(k, t, n = 4) { if (this.told.has(k)) return; this.told.add(k); this.c.note(t, n); }
  step(dt) {
    const c = this.c; if (!c.on || !c.eco || !c.life()) { this.clear(); return; } const S = c.sim, L = c.life(); S.shoals = L.runs ? [L.shoal, ...L.runs.list] : [L.shoal]; S.game = L.prey; if ((this.t -= dt) < 0) { this.t = 2; const q = living(c.eco); this.v = q.v; this.L = q.L; } this.wind(dt); if (this.on) { this.go(dt); return; } if (!this.free) return;
    if ((this.next -= dt) > 0) return; this.next = 150 + 260 * Math.random() * (1.4 - this.v); const k = Math.random(), fish = c.eco.web.s.web.school; if (this.v > 0.12 && fish > 0.35 && k < 0.62) this.begin('ball'); else if (c.eco.s.kelp > 0.2 && k < 0.9 && !c.mind.toys.kelp) this.begin('raft'); else this.next = 60;
  }
  begin(k) {
    const c = this.c, S = c.sim, sch = c.life().shoal, she = S.st.p; this.on = { k, t: 0 };
    if (k === 'ball') { const h = sch.c, d = hyp(h[0] - she[0], h[2] - she[2]) || 1, q = Math.min(1, 26 / d); let g = [clamp(she[0] + (h[0] - she[0]) * q, -A + 12, A - 12), -6, clamp(she[2] + (h[2] - she[2]) * q, -A + 12, A - 12)], bs = 1e9; if (S.rock) for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, w = 10 + 24 * Math.random(), x = she[0] + Math.cos(a) * w, z = she[2] + Math.sin(a) * w; if (Math.max(Math.abs(x), Math.abs(z)) > A - 12 || S.rock.d(x, -7, z) < 11) continue; const v = w + 0.6 * hyp(x - h[0], z - h[2]); if (v < bs) { bs = v; g = [x, -6, z]; } }          // in open water, where she can get a run at them
      S.clear(g, 5); sch.gather(g, 95); this.on.T = 95; }
    if (k === 'raft') { const T = c.mind.toys, a = Math.random() * 6.283, h = c.mind.home, K = T.grow(h[0] + Math.cos(a) * 26, h[1] + Math.sin(a) * 26); K.free = [-Math.cos(a) * 0.22, -Math.sin(a) * 0.22]; c.pet.tank_ = new Set(['kelp']); this.on.T = 240; this.say('raft', 'A mat of kelp has torn loose, and drifts through.'); }
  }
  go(dt) {
    const o = this.on, c = this.c, S = c.sim, p = c.pet, m = c.mind; o.t += dt; if (o.t > o.T || c.lapse || c.games.on || !p || c.dead) { this.end(); return; }
    if (o.k === 'ball') { const s = c.life().shoal; if (s.mode !== 'ball') { this.end(); return; } const d = hyp(s.c[0] - S.st.p[0], s.c[1] - S.st.p[1], s.c[2] - S.st.p[2]); if (o.t > 6) this.say('ball', `The mackerel have balled up. ${c.w.S} knows what that means.`); if (d < 25) p.amuse(dt, 0.9); if (o.t > 7 && this.free && ['idle', 'ball', 'kelp', 'hoop', 'barrel', 'crate', 'ducks', 'school'].includes(m.st) && !m.mouthful && (o.runs ?? 0) < 3 && S.P.TL < 3.9) { o.runs = (o.runs ?? 0) + 1; m.long = 60; m.go('fish', s); } }
    if (o.k === 'raft') { const K = m.toys.kelp; if (!K?.free) { this.on = null; return; } K.at[0] += K.free[0] * dt; K.at[1] += K.free[1] * dt; if (Math.max(Math.abs(K.at[0]), Math.abs(K.at[1])) > A - 7) this.end(); }
  }
  end() { const o = this.on; if (!o) return; this.on = null; const T = this.c.mind?.toys; if (o.k === 'raft' && T?.kelp?.free) T.kelp = null; if (this.c.pet) this.c.pet.tank_ = null; if (o.k === 'ball') this.c.life()?.shoal.gather(null); }
  clear() { if (this.on) this.end(); if (this.gale) { this.gale = null; this.c.dayTo?.(this.c.dark ? 0 : 1); } }
  // ---------------- weather ----------------
  // a storm that is in the tank's diary comes over while you look on: the light goes, the water gets up, and now and then there is a flash
  storm(T = 170) { if (this.gale || this.c.lapse || this.c.dark || this.c.lit) return; this.gale = { t: 0, T, hit: 9, wave: 1, clap: [] }; this.c.dayTo?.(0.34); this.c.sim.sl.calm = 0; this.say('storm', 'Weather is coming over the island.'); }
  wind(dt) {
    const g = this.gale, c = this.c; if (!g) return; g.t += dt; const S = c.sim, k = clamp(Math.min(g.t / 25, (g.T - g.t) / 25), 0, 1); if (g.t > g.T || c.lapse) { this.gale = null; c.dayTo?.(c.dark ? 0 : 1); S.sl.calm = 1; return; } S.sl.calm = clamp((S.sl.amp - 2.2) / 2, 0, 1); if (c.pet) c.pet.amuse(dt, 0.25 * k);
    if ((g.wave -= dt) < 0 && k > 0.2) { g.wave = 5 + 5 * Math.random(); if (S.sl.amp < 2.4) c.heave(0.13 * k, 0.010 * k); } if ((g.hit -= dt) < 0 && k > 0.5) { g.hit = 11 + 22 * Math.random(); c.look.day = 1.35; g.clap.push(1 + 3 * Math.random()); } for (let i = g.clap.length - 1; i >= 0; i--) if ((g.clap[i] -= dt) < 0) { g.clap.splice(i, 1); c.snd.shot?.('boom', { v: 0.75, rate: 0.42 + 0.12 * Math.random() }); }
    if (c.life()?.throw && k > 0.3) { const e = c.cam.pos, T = S.tank; for (let i = 0; i < 2; i++) { const x = e[0] - T.p[0] + (Math.random() - 0.5) * 26, z = e[2] - T.p[2] + (Math.random() - 0.5) * 26; if (Math.max(Math.abs(x), Math.abs(z)) < A) c.life().throw([x, S.sl.height(x, z, 24) + 0.03, z], [0, 1.1, 0], 3, 0.3, 0.007, 0.05); } }
  }
}
