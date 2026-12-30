// What a strong one works out for itself once it has hunted for long enough. The tail: when a seal has slipped by and keeps to her flank, where her mouth cannot get at it, she stops turning after it and
// hits it with the other end. And the rocks: in the end she does not wait for them to come into the water. Both are kept out of the buttons and the texts: she does them, or she does not.
import { hyp } from './len.js';
import { DIM } from './dim.js';
import { ISLE } from './rock.js';
import { White } from './white.js';
import { free, write } from './duet.js';
const { A } = DIM, { sin, cos, min, max, abs, atan2, sqrt } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = v => { const l = hyp(...v) || 1; return v.map(x => x / l); };

// ---------------- the tail ----------------
// one that lies at the surface and has not seen her. She comes up behind it and flat, passes just under it, and as it goes by over her back she swings. What out says is where to, and how hard
export function sweep(h, dt, out, skill) {
  const S = h.sim, P = S.P, L = P.TL, p = S.st.p, f = S.st.f, R = S.b.Rm, r = [R[2], R[5], R[8]], s = h.target, w = h.whipping?.s === s ? h.whipping : h.whipping = { s, ph: 'in', t: 0, sly: h.r() < 0.45 + 0.5 * skill }; w.t += dt; s.dull = w.sly && w.ph !== 'swing' ? 0.2 : 0; out.free = true; out.steep = 1; out.tight = 0.5; out.burst = false; const over = () => { h.whipping = null; h.startle(s); h.state = 'chase'; h.tt = 0.2; };
  if (!s || s.st !== 'swim' || h.tt > 70) { h.whipping = null; h.quit(5); out.to = mad(p, f, 9); out.e = 0.2; return out; } const top = h.W.height(s.p[0], s.p[2]), q = sub(s.p, p), d = hyp(q[0], q[2]), on = dot(q, f), side = dot(q, r), U = max(S.st.U, 1);
  if (w.ph === 'in' || w.ph === 'run') { // round behind it and up to its level while still well away, then flat along under the surface, as fast as she can
    if (s.alarm > 0 || s.jink) { over(); out.to = mad(p, f, 9); out.e = 0.8; return out; } const deep = top - 0.105 * L - 0.36, t = min(4, max(0, d) / U), at = [s.p[0] + s.v[0] * t, deep, s.p[2] + s.v[2] * t], g = [at[0] - p[0], 0, at[2] - p[2]], l = hyp(g[0], g[2]) || 1; if (d > 0.45 * L || !w.dir) w.dir = [g[0] / l, 0, g[2] / l]; const face = (f[0] * w.dir[0] + f[2] * w.dir[2]) / (hyp(f[0], f[2]) || 1);
    const need = max(3 * L, 1.15 * -p[1] + 1.6 * L); if (w.ph === 'in') { if (l > need && face > 0.9) { w.ph = 'run'; w.t = 0; } else if (l > need) { out.to = [at[0], p[1], at[2]]; out.e = 0.45; out.tight = 1; return out; } else { const a = w.out ??= l < 1.5 * L ? [f[0], 0, f[2]] : [-w.dir[0], 0, -w.dir[2]]; out.to = [p[0] + a[0] * 9, max(p[1], -2.2 * L) , p[2] + a[2] * 9]; out.e = 0.55; return out; } }
    const lead = 1.7 * L; if (l > lead + 1) { out.to = [at[0] - w.dir[0] * lead, deep, at[2] - w.dir[2] * lead]; out.e = 0.8; } else { out.to = [p[0] + w.dir[0] * 6, p[1] + clamp((deep - p[1]) * 1.6, -2.5, 3), p[2] + w.dir[2] * 6]; out.e = 1; out.burst = true; } if (w.t > 26) { over(); return out; }
    if (on < 0.02 * L && d < 0.7 * L + 0.5) { w.ph = 'swing'; w.t = 0; w.side = Math.sign(side) || 1; S.n.whip = { t: 0, side: w.side }; S.events.push({ k: 'whip' }); } else if (on < -0.5 * L) over(); return out;
  }
  out.to = mad(p, [w.dir[0], 0, w.dir[2]], 9); out.e = 0.75; if (w.t < 0.06) return out; const sp = S.sp.p; let m = 99; for (let i = 36; i < 49; i++) m = min(m, hyp(sp[i * 3] - s.p[0], sp[i * 3 + 1] - s.p[1], sp[i * 3 + 2] - s.p[2])); w.d = min(w.d ?? 99, m); if (w.t > 1.1) { over(); return out; } if (m > 0.15 * L + 0.40 + 0.3 * skill) return out;
  // it goes up, turning over, and comes down where she can fetch it
  h.whipping = null; h.state = 'chase'; h.tt = 0.2; s.limp = 9 + 3 * skill; s.alarm = 0; s.jink = null; s.stun = true; s.v = [r[0] * w.side * 2.6 + f[0] * 1.6, 5.4 + 1.6 * skill, r[2] * w.side * 2.6 + f[2] * 1.6]; s.spin = w.side * (5 + 3 * h.r()); h.whips = (h.whips ?? 0) + 1; S.sl.poke(s.p[0], s.p[2], 1.4, 0.9); S.events.push({ k: 'tail', p: [s.p[0], min(s.p[1], top), s.p[2]], s }); return out;
}
// a seal that has been hit: thrown, then adrift, belly up
export function adrift(s, dt, W) {
  const top = W.height(s.p[0], s.p[2]), wet = s.p[1] < top - 0.1; s.v[1] += (wet ? clamp((top - 0.18 - s.p[1]) * 7, -3, 9.81) - 2.4 * s.v[1] : -W.g) * dt; if (wet) for (const i of [0, 2]) s.v[i] *= 1 - min(1, dt * 1.3); for (let i = 0; i < 3; i++) s.p[i] += s.v[i] * dt; s.sub = clamp(0.5 - (s.p[1] - top) / (0.30 * s.L), 0, 1); const fell = wet && s.air_ === false; s.air_ = wet; s.spin *= 1 - min(1, dt * (wet ? 2.2 : 0.2));
  const a = s.spin * dt, f = s.f, u = s.u, r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]]; let U = u.map((v, i) => v * cos(a) + r[i] * sin(a)); if (wet) U = nrm(U.map((v, i) => v + ((i === 1 ? -1 : 0) - v) * min(1, dt * 1.2))); const F = nrm(f.map((v, i) => v + ((i === 1 ? 0 : v) - v) * min(1, dt * 1.5))), k = dot(F, U); s.f = F; s.u = nrm(U.map((v, i) => v - F[i] * k)); s.flap += (0.25 - s.flap) * min(1, dt * 3); s.tuck += (0.3 - s.tuck) * min(1, dt * 3); s.ph += dt; if (s.bend) { s.bend[0] *= 1 - min(1, dt * 2); s.bend[1] += (-0.25 - s.bend[1]) * min(1, dt * 2); } return fell;
}

// ---------------- off the rocks ----------------
// Up the lane that the seals use, out over the ledge as far as her side fins, and back again with it, tail first. Killer whales do this on beaches; no great white has been seen at it.
// Her whole body runs along one line, as a train does on rails: from where she is, round into the lane, along it, and over the stone.
const STEP = 0.12;
export class Grab {
  // K: the island's chart (colony.js), s: the seal, d: the ledge it stands on, { x, z, y, o }
  constructor(S, K, s, d) {
    const P = S.P, L = this.L = P.TL; this.S = S; this.s = s; this.d = d; const sp = S.sp.p, p0 = [sp[0], sp[1], sp[2]], f0 = nrm([S.st.f[0], S.st.f[1], S.st.f[2]]), o = [d.o[0], 0, d.o[1]], E = [d.x + o[0] * 5.2, 0, d.z + o[2] * 5.2]; E[1] = max(K.at(E[0], E[2]) + 0.14 * L, -0.12 * L - 1.3);
    const l = hyp(...sub(E, p0)), A_ = mad(p0, f0, 0.42 * l), B_ = [E[0] + o[0] * 0.38 * l, E[1] - 0.06 * l, E[2] + o[2] * 0.38 * l], Q = []; for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t; Q.push([0, 1, 2].map(k => u * u * u * p0[k] + 3 * u * u * t * A_[k] + 3 * u * t * t * B_[k] + t * t * t * E[k])); }
    const end = -0.27 * L; for (let t = 5.2 - 0.1; t > end; t -= 0.1) Q.push([d.x + o[0] * t, max(K.at(d.x + o[0] * t, d.z + o[2] * t) + 0.108 * L, -0.12 * L - 0.25 * max(0, t)), d.z + o[2] * t]);
    // evenly spaced, and no steps in it: she is long, and stiff
    const R = [Q[0]]; let need = STEP; for (let i = 1; i < Q.length; i++) { let a = R.at(-1), b = Q[i], D = hyp(...sub(b, a)); while (D >= need) { a = mad(a, sub(b, a), need / D); R.push(a); D = hyp(...sub(b, a)); } } const y = R.map(q => q[1]); for (let n = 0; n < 60; n++) for (let i = 1; i < R.length - 1; i++) { const m = (y[i - 1] + y[i + 1]) / 2; y[i] = i * STEP > l * 0.8 ? max(R[i][1] - 0.02, m) : 0.5 * (y[i] + m); } R.forEach((q, i) => { q[1] = y[i]; }); this.R = R; this.f0 = f0; this.top = (R.length - 1) * STEP;
    this.at = 0; this.v = max(S.st.U, 0.8); this.ph = 'rush'; this.t = 0; this.T = 0; const Rm = S.b.Rm; this.me = new White(S, { L, girth: P.girth, ph: 0, sex: 'f' }); this.was = { p: Float64Array.from(sp), up: [Rm[1], Rm[4], Rm[7]], v: [...S.st.v] }; this.prev = null; this.done = false; S.biteT = 0; S.led = h => this.step(h);
    this.edge = this.top + end; this.y = atan2(-o[2], -o[0]);
  }
  // how far from the end of the line the seal is
  get far() { return this.edge - this.at; }
  point(s) { const R = this.R; if (s <= 0) return mad(R[0], this.f0, s); const u = min(s / STEP, R.length - 1.001), i = u | 0, k = u - i; return R[i].map((v, j) => v + (R[i + 1][j] - v) * k); }
  step(dt) {
    const { S, L, me } = this, h = S.hunt; this.t += dt; this.T += dt; const end = this.top; let beat = 1, wag = 0, roll = 0;
    if (this.ph === 'rush') {
      const room = end - this.at, stop = this.v * this.v / 34; if (room < stop + 0.02) this.v = max(0, this.v - 17 * dt); else this.v += (7.2 - this.v) * min(1, dt * 1.9); this.at = min(end, this.at + this.v * dt); beat = 1.15; if (!S.biteT && this.far / max(this.v, 1) < 0.34 && !this.got) S.biteT = 1e-6;
      if (!this.wet && this.far < 1.5) { this.wet = true; S.events.push({ k: 'plop', p: [this.d.x + this.d.o[0], 0, this.d.z + this.d.o[1]], v: -7, kg: 900 }); S.sl.poke(this.d.x + this.d.o[0] * 1.6, this.d.z + this.d.o[1] * 1.6, 2.6, 1.6); } if (!this.got && this.far < 0.25) { this.got = true; const s = this.s, m = S.maw(); if (s.st !== 'gone' && s.st !== 'held' && hyp(...sub(s.p, m)) < 1.9) { s.hd = null; s.hop = null; s.trip = null; h.target = s; h.how = null; h.from = 1; h.struck(true, 0.1); S.events.push({ k: 'rocks', p: [...s.p], s }); this.has = true; } else S.events.push({ k: 'rocks', p: [...m], s: null }); }
      if (this.v < 0.12 && room < 0.3) { this.ph = 'hold'; this.t = 0; }
    } else if (this.ph === 'hold') { wag = 0.30 * sin(this.t * 9.5) * ss(0, 0.25, this.t); roll = 0.22 * sin(this.t * 9.5 + 1) * ss(0, 0.3, this.t); beat = 0.5; if (this.t > (this.has ? 1.9 : 0.9)) { this.ph = 'back'; this.t = 0; this.v = 0; } }
    else { const out = end - this.at, w = out < 0.42 * L; const go = w ? 0.45 + 1.7 * max(0, sin(this.t * 5.2)) : 2.0; this.v += (go - this.v) * min(1, dt * 5); this.at -= this.v * dt; wag = 0.13 * sin(this.t * 5.2) * (w ? 1 : max(0, 1 - (out - 0.42 * L) / L)); roll = 0.10 * sin(this.t * 5.2 + 1); beat = 0.7; if (Math.floor(out / 0.9) !== this.n) { this.n = Math.floor(out / 0.9); S.sl.poke(this.d.x + this.d.o[0] * 1.8, this.d.z + this.d.o[1] * 1.8, 1.8, -0.35); if (out < 0.5 * L) S.events.push({ k: 'plop', p: [this.d.x + this.d.o[0] * 1.4, 0, this.d.z + this.d.o[1] * 1.4], v: -2, kg: 120 }); } if (out > 0.62 * L + 2.4) { this.over(); return; } }
    me.ph += 6.283 * (this.ph === 'rush' ? max(0.8, this.v / (0.62 * L)) : 0.9) * dt; me.am += (beat - me.am) * min(1, dt * 4); me.roll = roll; me.u = this.v; const ds = L / 48; for (let i = 0; i < 49; i++) { const s = this.at - i * ds, a = this.point(s + 0.10), b = this.point(s - 0.10), g = sub(a, b), H = hyp(g[0], g[2]); me.ay[i] = (H > 1e-4 ? atan2(g[2], g[0]) : this.y) + wag * (0.30 - i / 48) * 2.2; me.ap[i] = atan2(g[1], H); } for (let i = 1; i < 49; i++) while (me.ay[i] - me.ay[i - 1] > 3.1416) me.ay[i] -= 6.2832; for (let i = 1; i < 49; i++) while (me.ay[i] - me.ay[i - 1] < -3.1416) me.ay[i] += 6.2832;
    me.build(0, this.point(this.at), dt); const k = ss(0, 0.7, this.T); if (k < 1) { const P = me.rig.uSpP, U = me.rig.uHd, w = this.was; for (let i = 0; i < 147; i++) P[i] = w.p[i] + w.v[i % 3] * this.T * (1 - 0.3 * this.T) + (P[i] - w.p[i] - w.v[i % 3] * this.T * (1 - 0.3 * this.T)) * k; for (let a = 0; a < 3; a++) U[a] = w.up[a] + (U[a] - w.up[a]) * k; const l = hyp(...U) || 1; for (let a = 0; a < 3; a++) U[a] /= l; me.finish(0); } this.prev = write(S, me, this.prev, dt);
  }
  // back in the water: from here she swims by herself again
  over() { if (this.done) return; this.done = true; const S = this.S, h = S.hunt; free(S, this.me, this.y, 0.5, clamp(this.me.ap[20], -0.3, 0.3)); if (h.held === this.s) { h.state = 'carry'; h.tt = 0; } else h.quit(20); S.wayT = 0; }
}
// is there water enough under her all the way in to that ledge
const lane = (K, d, L) => { const o = d.o; for (let t = 4; t < 18; t += 0.5) for (const e of [-0.9, 0, 0.9]) if (K.at(d.x + o[0] * t - o[1] * e, d.z + o[1] * t + o[0] * e) > -0.24 * L - 0.25 * t + 0.3) return false; let on = 0; for (let t = 0; t > -0.3 * L; t -= 0.2) on = max(on, K.at(d.x + o[0] * t, d.z + o[1] * t) - d.y); return d.y < 1 && on < 0.8 && Math.max(abs(d.x + o[0] * 20), abs(d.z + o[1] * 20)) < A - 5; };
// a seal on the rock that comes down to a ledge she can get at
export function prize(S, K, mine) { const L = S.P.TL, R = mine.filter(s => s.st === 'deck' && !s.off && !s.scar && s.bed?.dock && lane(K, s.bed.dock, L)).sort((a, b) => a.bed.dock.y - b.bed.dock.y); return R.length ? { s: R[0], d: R[0].bed.dock } : null; }
// out in front of the ledge, and round to face it. q: { d, t }
export function lurk(m) {
  const S = m.sim, p = S.st.p, f = S.st.f, q = m.o, d = q.d, out = m.out, L = m.TL, far = [d.x + d.o[0] * (16 + L), -5 - 0.3 * L, d.z + d.o[1] * (16 + L)], g = [d.x - p[0], d.z - p[2]], l = hyp(...g), al = -(g[0] * d.o[0] + g[1] * d.o[1]), side = abs(g[0] * d.o[1] - g[1] * d.o[0]), face = (f[0] * g[0] + f[2] * g[1]) / (l * (hyp(f[0], f[2]) || 1));
  if (!q.in) { m.make(far, 0.42, { steep: 0.6 }); if (hyp(far[0] - p[0], far[2] - p[2]) < 4 + 0.5 * L) q.in = true; } else { m.make([d.x + d.o[0] * 3, -2.5 - 0.2 * L, d.z + d.o[1] * 3], 0.24, { steep: 0.5, tight: 1 }); q.near = l; if (al < 7) q.in = false; } q.ready = q.in && al > 7.5 && al < 19 && side < 0.45 * al && face > 0.86; if (m.t > 110) m.idle(); return out;
}

// ---------------- what is seen of it (firsts.js) ----------------
export const ROCKS = {
  start(c, a) { const S = c.sim, K = S.hunt.wild, q = K?.on ? prize(S, K.K, K.mine) : null; a.max = 150; if (!q) { a.none = true; return; } a.s = q.s; a.d = q.d; a.o = { d: q.d, s: q.s }; S.hunt.quit(200); c.mind.long = 120; c.mind.go('lurk', a.o); K.fright = 0; c.near(); },
  run(c, a, dt) {
    if (a.none) return 'no'; const S = c.sim, m = c.mind, s = a.s, K = S.hunt.wild; a.dt = dt;
    if (!a.g) {
      if (m.st !== 'lurk' || s.st === 'gone' || s.st === 'held') return 'no'; if (s.st === 'swim') return 'no'; s.next = Math.max(s.next ?? 0, 5);
      // down it comes, and stands at the edge, looking at the water
      if (a.o.in && !a.down && s.st === 'deck') { a.down = true; s.st = 'go'; s.t = 0.01; s.down = true; s.route = s.bed.way; s.i = s.route.length - 1; } if (a.down && s.st === 'go' && hyp(s.p[0] - a.d.x, s.p[2] - a.d.z) < 0.5) { s.st = 'deck'; s.next = 60; s.dv = [0, 0]; a.edge = true; } if (a.down && s.st === 'go') s.t = Math.min(s.t, 30);
      if (a.edge && !a.told) { a.told = true; const w = view(S, [a.d.x, a.d.y + 0.4, a.d.z], a.d.o); c.follow.stop?.(); c.chosen = null; c.cam.loose = true; c.cam.focus = [a.d.x + a.d.o[0] * 0.9, 0.45, a.d.z + a.d.o[1] * 0.9]; c.cam.go({ dist: 4.0 + 0.6 * S.P.TL, el: 0.12, az: w }); }
      if (a.edge && a.o.ready && c.firsts.act === a) { a.g = new Grab(S, K.K, s, a.d); a.t0 = a.t; } return false;
    }
    if (!a.g.done) return false; if (!a.end) { a.end = a.t; m.idle(); K.fright = 900; if (a.g.has) { S.hunt.state = 'carry'; S.hunt.tt = 0; } } return a.t > a.end + 5 ? a.g.has ? 'done' : 'no' : false;
  },
  end(c, a) { if (a.g && !a.g.done) a.g.over(); if (c.mind.st === 'lurk') c.mind.idle(); if (a.told) c.near(); a.s && (a.s.next = Math.min(a.s.next ?? 5, 5)); }
};
// from which side to look at a ledge so that no rock is in the way: a little out over the water, left or right of the lane
const view = (S, p, o) => { const R = S.rock, a0 = atan2(o[0], o[1]); let b = a0 + 0.9, bv = -9; for (const e of [1.2, -1.2, 1.45, -1.45, 1.0, -1.0, 0.75, -0.75, 0.4, -0.4]) { const a = a0 + e; let m = 9; for (let t = 1; t < 11; t += 0.6) m = min(m, R.d(p[0] + sin(a) * t, p[1] + 0.13 * t, p[2] + cos(a) * t)); m = min(m, 1) - 0.25 * abs(abs(e) - 1.2); if (m > bv) { bv = m; b = a; } } return b; };

const DAY = 864e5;
export class Moves {
  constructor(care) { this.c = care; this.t = 0; }
  // may she use her tail, and how well. The first time it has to be a while since she last surprised you
  skill(s) { const c = this.c, p = c.pet, F = c.firsts; if (!c.on || !p || c.dead || c.games.on || p.s.L < 3.2 || p.skill < 0.3 || s && !s.wild) return 0; if (!F.has('tail') && Date.now() - (F.s?.last ?? 0) < 20 * 36e5) return 0; return p.skill; }
  step(dt) {
    const c = this.c, h = c.sim.hunt; if (h.tails_ !== this) { h.tails_ = this; h.tailed = s => this.skill(s); } if ((this.t -= dt) > 0) return; this.t = 5; const F = c.firsts, p = c.pet, E = c.eco; if (!c.on || !p || !E || !F.has('rocks') || !F.free || h.busy || p.appetite < 0.5 || p.s.L < 3.9 || Date.now() - (E.s.rocks ?? 0) < 3.5 * DAY || Math.random() > 0.05) return; E.s.rocks = Date.now(); F.begin('rocks');
  }
  heard(e) {
    const c = this.c, { S, o } = c.w; if (e.k === 'whip') this.whip = c.sim.time; if (e.k === 'tail') { c.cam.shake = 0.5; c.note(c.firsts.has('tail') ? `With ${c.w.p} tail.` : `${S} hit it with ${c.w.p} tail. The seal did not see that coming.`, 5); c.firsts.did('tail'); }
    if (e.k === 'rocks' && e.s) { c.cam.shake = 0.9; if (c.eco) c.eco.s.rocks = Date.now(); this.due = 5; c.note(`${S} took it off the rocks.`, 4.5); } void o;
  }
}
