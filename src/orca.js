// The black fin, and the bull. Two visitors that are nobody's food, or not at first.
//   killer whale   Comes by when there are seals on the island and the gate stands open. It is heard before it is seen, and there is time to shut the gate. If you do not, it comes in: a male, seven and a
//                  half meters long, with a fin as tall as a man. Everything in the tank is somewhere else for as long as it is there, and so is she: white sharks leave a place for weeks when these come
//                  by (Jorgensen and others 2019). It looks at the reef, at the island, at you, and goes.
//   elephant seal  A bull that hauls out on the island for some days of yours. Nobody goes near it. A very long, very strong shark may, for a bite at a time, and it bites back.
import { hyp } from './len.js';
import { DIM } from './dim.js';
import { GATE } from './guests.js';
import { ISLE, BOWL } from './rock.js';
const { A } = DIM, DAY = 864e5, TAU = Math.PI * 2, { sin, cos, min, max, abs, atan2 } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[Math.random() * L.length | 0];
const nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const LONG = 7.6;
export class BlackFin {
  constructor(care) { this.c = care; this.act = null; this.t = 5; this.a = null; }
  get s() { const E = this.c.eco; return E ? E.s.orca ??= { v: 1, last: 0, n: 0 } : null; } get on() { return !!this.a; }
  // is it due? Only while you look on, in a tank with seals in it, and not within ten days of the last time
  due(now = Date.now()) { const c = this.c, W = c.eco?.web, q = this.s; return !!q && !!c.pet && !c.dead && c.firsts.free && W.gate && W.many('seal') >= 1 && c.pet.s.L > 2 && c.firsts.facts().d > 45 && now - q.last > 10 * DAY; }
  step(dt) { if (this.act) { this.go(dt); return; } if ((this.t -= dt) > 0) return; this.t = 5; if (!document.hidden && this.due() && Math.random() < 0.03) this.begin(); }
  begin() {
    const c = this.c, q = this.s; q.last = Date.now(); q.n++; this.act = { k: 'near', t: 0, cry: 0.1 }; c.save(); c.note('Something is calling, outside the gate.', 5); const shut = () => { c.eco.web.gate = false; c.snd.happen({ k: 'bonk', v: 2.2, p: [-1.8, -20, -22] }, c.sim); c.save(); c.redo(); };
    this.later = () => { if (this.act?.k === 'near' && c.eco.web.gate) c.ask.put(`It has heard that there are seals in here. ${c.w.S} has stopped eating.`, [['Shut the gate', shut], ['Leave it open', null, true]], { T: 20, head: 'A black fin' }); }; c.life()?.deep?.();
  }
  go(dt) {
    const a = this.act, c = this.c, S = c.sim, W = c.eco?.web; a.t += dt; if (!W || !c.on || c.lapse) { this.end(); return; }
    if (a.k === 'near') { if (a.t > 4 && this.later) { this.later(); this.later = null; } if ((a.cry -= dt) < 0) { a.cry = 5 + 4 * Math.random(); c.snd.happen({ k: 'orca', p: [...GATE.at], v: 0.7, far: 90 }, S); } if (a.t < 27) return; c.ask.off(); if (!W.gate) { W.say('orca_'); c.snd.happen({ k: 'knock', p: [...GATE.at], v: 1 }, S); c.note('It stood off the gate for a while. Then it went on.', 5.5); this.act = null; c.save(); return; } this.enter(); return; }
    const L = c.life(); L.cast.add(this); this.swim(dt); if (this.a.gone) { W.say('orca'); if (!c.firsts.has('orca')) c.firsts.did('orca'); c.note('It has gone. One by one they come out again.', 6); this.end(); c.save(); }
  }
  enter() {
    const c = this.c, S = c.sim, K = S.hunt.wild, r = Math.random, f = GATE.f, D = c.eco.web, up = mad(GATE.at, f, 26), isle = [ISLE.at[0], ISLE.at[1]], ring = a => { const R = (K?.K?.ring?.(a) ?? 15) + 7; return [clamp(isle[0] + cos(a) * R, -A + 9, A - 9), -1.35, clamp(isle[1] + sin(a) * R, -A + 9, A - 9)]; }; void D; this.act = { k: 'in', t: 0, cry: 3 };
    // out of the pipe, up to the light, round the island with its fin out of the water, down over the reef, past whoever is looking, and back
    const a0 = atan2(GATE.at[2] - isle[1], GATE.at[0] - isle[0]), side = r() < 0.5 ? 1 : -1, w = [mad(GATE.at, f, 11), [clamp(up[0], -60, 60), -9, clamp(up[2], -60, 60)]]; for (let i = 0; i < 6; i++) w.push(ring(a0 + side * (0.5 + i * 0.95))); w.push([BOWL.at[0] + 16, -7, BOWL.at[1] + 14], 'you', [30, -14, 24], [26, -22, -8], mad(GATE.at, f, 14), mad(GATE.at, f, -10)); this.way = w; this.i = 0;
    this.a = { k: 'orca', p: mad(GATE.at, f, -9), f: [...f], u: 2.2, L: LONG, own: 0.31, ph: 0, am: 0.8, bend: 0, roll: 0, st: 'in', air: 30, lean: 0, look: 0, who: () => ['Killer whale', this.a?.st === 'you' ? 'looking at you' : 'having a look round'] };
    if (K) { K.fright = 280; for (const s of K.mine) { if (s.st === 'swim') { s.alarm = 40; s.trip = [{ k: 'home' }]; s.bed = null; } else s.next = max(s.next ?? 0, 170 + 60 * r()); } } c.life().shoal?.gather?.([34, -30, 34], 160); S.hunt.quit(200); c.mind.idle(); this.hide(); if (c.idleFor?.() ?? true) c.shadowOf(this.a);
  }
  // where she goes when it comes: low, behind the rock, and as far from it as there is
  hide() { const c = this.c, R = c.sim.rock; let b = [40, -46, 40], bs = -1e9; for (let i = 0; i < 60; i++) { const w = Math.random() * TAU, q = 26 + 36 * Math.random(), x = clamp(BOWL.at[0] + cos(w) * q, -A + 10, A - 10), z = clamp(BOWL.at[1] + sin(w) * q, -A + 10, A - 10), y = max(R.top(x, z) + 4, -62), v = hyp(x - GATE.at[0], z - GATE.at[2]) + hyp(x - ISLE.at[0], z - ISLE.at[1]) * 0.6 - y * 0.5 + (R.d(x, y, z) < 3 ? -60 : 0); if (v > bs) { bs = v; b = [x, y, z]; } } this.den = b; c.mind.go('hide', this); }
  swim(dt) {
    const c = this.c, S = c.sim, a = this.a, g_ = c.life().guests, e = c.eco.lives.eye, act = this.act; let g = this.way[this.i]; if (g === 'you') { const p = e && max(abs(e[0]), abs(e[2])) < A - 2 && e[1] < -1 && S.rock.d(...e) > 4 ? mad(e, nrm(sub(a.p, e)), 6.5) : e ? [clamp(e[0], -A + 7, A - 7), clamp(e[1], -30, -4), clamp(e[2], -A + 7, A - 7)] : [20, -8, 20]; if (S.rock.d(...p) < 4.5) p[1] = min(-4, S.rock.top(p[0], p[2]) + 6); g = p; a.st = 'you'; a.g_ = (a.g_ ?? 0) + dt; } else a.st = 'round';
    const pipe = this.i < 1 || this.i >= this.way.length - 1, D = dist(a.p, g), top = S.sl.height(a.p[0], a.p[2], 30), high = g[1] > -2, was = [...a.f]; g_.go(a, high ? [g[0], top - 1.25, g[2]] : g, pipe ? 2.4 : a.st === 'you' ? 1.7 : 2.9, dt, pipe ? { land: true, quick: 1.6, climb: 1 } : { up: high, steep: 0.5, quick: a.st === 'you' ? 1.5 : 1, room: 3.2 }); g_.stroke(a, dt, a.st === 'you' ? 0.45 : 0.8);
    if (high && !pipe) { a.p[1] += (top - 1.05 - a.p[1]) * min(1, dt * 0.6); } const yaw = (a.f[0] * was[2] - a.f[2] * was[0]) / max(dt, 1e-3); a.lean += (clamp(-yaw * 1.6, -1, 1) - a.lean) * min(1, dt * 1.2); a.roll += (clamp(-a.bend * 0.45, -0.5, 0.5) - a.roll) * min(1, dt); if (D < (pipe ? 4 : a.st === 'you' ? 1 : 7) || a.st === 'you' && a.g_ > 13) { this.i++; if (this.i >= this.way.length) { a.gone = true; return; } }
    // a breath: a bang, and a column of mist
    a.air -= dt; if (a.air < 0 && a.p[1] > top - 1.9) { a.air = 13 + 8 * Math.random(); const L = c.life(), b = mad(a.p, a.f, 0.40 * a.L), v = a.f.map(x => x * a.u * 0.7); S.events.push({ k: 'puff', p: [b[0], top + 0.3, b[2]], v: 2.4, rate: 0.55 }); for (let i = 0; i < 22; i++) { const s = 0.3 * Math.random(), w = Math.random() * TAU; L.puff([b[0] + cos(w) * 0.1, top + 0.45, b[2] + sin(w) * 0.1], [v[0] + cos(w) * s * 1.6, 3.2 + 4.6 * Math.random(), v[2] + sin(w) * s * 1.6], 0.10 + 0.22 * Math.random(), 0.35 + 0.35 * Math.random()); } S.sl.poke(b[0], b[2], 1.4, 0.25); }
    if (a.p[1] > top - 2.2 && (this.wet = (this.wet ?? 0) - dt) < 0) { this.wet = 0.07; const b = mad(a.p, a.f, 0.04 * a.L); c.life().throw?.([b[0], top + 0.04, b[2]], [a.f[0] * a.u * 0.6, 0.9, a.f[2] * a.u * 0.6], 5, 0.5, 0.012, 0.12); S.sl.poke(b[0], b[2], 0.9, 0.05); }
    if ((act.cry -= dt) < 0) { const near = e && dist(e, a.p) < 14; act.cry = 6 + 8 * Math.random(); c.snd.happen({ k: 'orca', look: near && Math.random() < 0.7, p: [...a.p], v: near ? 1 : 0.8 }, S); } if (act.t > 9 && !act.told) { act.told = true; c.note(`${c.name} is nowhere to be seen.`, 5); } if (act.t > 210) a.gone = true;
  }
  end() { this.act = null; const c = this.c; if (this.a) { c.life()?.cast.delete(this); this.a = null; } if (c.mind?.st === 'hide') c.mind.idle(); if (c.chosen?.k === 'orca') c.near?.(); c.sim.hunt.quit(20); }
  put(B) { const a = this.a; if (a && B.k.orca) B.put('orca', a.p[0], a.p[1], a.p[2], a.L, a.f[0], a.f[1], a.f[2], a.roll, a.own, a.bend, 0.10 * sin(this.act?.t * 0.7), a.lean, a.ph, a.am, 0, 0); }
}
// how she hides: down to her place and there in small circles, close to the ground, until it is over
export function hide(m, dt) { const S = m.sim, H = m.o, out = m.out, TL = m.TL; if (!H?.a || m.t > 260) { m.idle(); return out; } const g = H.den, p = S.st.p, w = hyp(p[0] - g[0], p[2] - g[2]); if (w > 3.2 * TL) m.make(g, m.t < 14 ? 0.72 : 0.4, { steep: 1 }); else m.round([g[0], g[2]], 1.6 * TL, g[1], 0.10, 1); void dt; return out; }

// ---------------- the bull ----------------
export class Bull {
  constructor(care) { this.c = care; this.t = 4; this.told = false; }
  get s() { return this.c.eco?.s.bull ?? null; }
  get a() { return this.c.life()?.prey?.list.find(a => a.k === 'bull') ?? null; }
  // he is on the island one morning, and gone on another. Nobody sees him come
  due(now = Date.now()) { const c = this.c, E = c.eco, W = E?.web, q = this.s; return !!W && W.gate && !!c.pet && !c.dead && c.pet.s.L > 2.8 && c.firsts.facts().d > 60 && W.many('seal') >= 1 && (!q || !q.on && now - q.last > 20 * DAY); }
  step(dt) {
    if ((this.t -= dt) > 0) return; this.t = 3; const c = this.c, E = c.eco, L = c.life(), now = Date.now(); if (!c.on || !E || !L?.prey || c.lapse) return; const q = this.s, e = E.lives.eye, away = !e || hyp(e[0] - ISLE.at[0], e[1], e[2] - ISLE.at[1]) > 34 || e[1] < -4;
    if (this.due(now) && away && Math.random() < 0.02) { E.s.bull = { v: 1, on: true, t: now, last: now, until: now + (3 + 3 * Math.random()) * DAY, bites: 0 }; E.web.say('bull'); this.fresh = true; c.save(); }
    const s = this.s; if (!s?.on) return; if (now > s.until && !this.a?.hurt && away) { s.on = false; s.last = now; E.web.say('bull-'); const a = this.a; if (a) L.prey.list.splice(L.prey.list.indexOf(a), 1); c.save(); return; }
    if (!this.a) { L.deep().then(() => { if (!this.a && this.s?.on) L.prey.bull_in(this.s); }).catch(() => { /* next time */ }); return; } if (this.fresh && !away && c.firsts.free) { this.fresh = false; c.note('There is an elephant seal on the island. Four and a half meters, and the nose.', 6); }
  }
  // it is over with him
  fell() { const s = this.s, c = this.c; if (!s) return; s.on = false; s.last = Date.now(); c.eco.web.say('felled'); c.save(); }
}
void any;
