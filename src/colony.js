// Fur seals of their own accord. While the gate to the sea stands open and there is fish about, a few of them haul out on the island. They sleep, scratch and quarrel on the
// rocks, slip in by ones and twos, fish along the reef, float about with nothing to do, and come up out of the water again where the rock lets them. A young great white they
// tease. A grown one they fear, and cross the deep water fast. How many there are is in the tank's books (web.js). Here is where they are and what they do. What happens when
// she goes for one is worked out in hunt.js, as with those on the raft; how a seal holds its body in sealrig.js.
import { adrift } from './moves.js';
import { DIM } from './dim.js';
import { ISLE, BOWL, rough } from './rock.js';
import { GATE } from './guests.js';
import { Seal } from './hunt.js';
import { hyp } from './len.js';
const { A } = DIM, { sin, cos, abs, min, max, atan2, floor, exp, PI } = Math, TAU = PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ---------------- the island, as a seal sees it ----------------
// Heights every 12 cm, taken from the rock itself and roughened the way the drawn one is. In it: places where a body can lie, ledges low enough to jump on to with
// deep water in front of them, and the way over the stone from the one to the other. Worked out once
export function chart(rock) {
  if (rock.isle) return rock.isle; const { P, N, idx } = rock, R = ISLE.R - 2, st = 0.125, n = Math.round(2 * R / st) + 1, x0 = ISLE.at[0] - R, z0 = ISLE.at[1] - R, Y = new Float32Array(n * n).fill(-99), U = new Float32Array(n * n);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; if (max(P[a + 1], P[b + 1], P[c + 1]) < -3 || hyp(P[a] - ISLE.at[0], P[a + 2] - ISLE.at[1]) > ISLE.R) continue; const ux = P[b] - P[a], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vz = P[c + 2] - P[a + 2], D = ux * vz - uz * vx; if (abs(D) < 1e-6) continue;
    const lo = (k, o) => max(0, Math.ceil((min(P[a + k], P[b + k], P[c + k]) - o) / st)), hi = (k, o) => min(n - 1, floor((max(P[a + k], P[b + k], P[c + k]) - o) / st)), i1 = hi(0, x0), j0 = lo(2, z0), j1 = hi(2, z0);
    for (let p = lo(0, x0); p <= i1; p++) for (let q = j0; q <= j1; q++) { const px = x0 + p * st - P[a], pz = z0 + q * st - P[a + 2], s = (px * vz - pz * vx) / D, w = (ux * pz - uz * px) / D; if (s < -1e-4 || w < -1e-4 || s + w > 1.0001) continue; const y = P[a + 1] + s * (P[b + 1] - P[a + 1]) + w * (P[c + 1] - P[a + 1]), o = p * n + q; if (y > Y[o]) { Y[o] = y; U[o] = N[a + 1] + s * (N[b + 1] - N[a + 1]) + w * (N[c + 1] - N[a + 1]); } }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const o = i * n + j; if (Y[o] > -3) { const up = max(0.3, U[o]); Y[o] += rough(x0 + i * st, Y[o], z0 + j * st, up, 0) / up; } }
  const at = (x, z) => { const X = (x - x0) / st, Z = (z - z0) / st; if (!(X >= 0 && Z >= 0 && X < n - 1 && Z < n - 1)) return -60; const i = X | 0, k = Z | 0, u = X - i, w = Z - k, o = i * n + k; return (Y[o] * (1 - w) + Y[o + 1] * w) * (1 - u) + (Y[o + n] * (1 - w) + Y[o + n + 1] * w) * u; };
  // how a body L long would lie at a place with its nose toward a: the flat that fits the stone under it best. hi, lo: how far the stone comes up through that and falls away below it
  const lay = (x, z, a, L) => { const c = cos(a), s = sin(a), h = []; let m = 0, gu = 0, gv = 0, uu = 0, vv = 0, low = 9; for (const p of [-0.38, -0.19, 0, 0.19, 0.38]) for (const q of [-0.13, 0, 0.13]) { const u = p * L, v = q * L, y = max(at(x + u * c - v * s, z + u * s + v * c), -0.5); h.push(u, v, y); m += y; gu += u * y; gv += v * y; uu += u * u; vv += v * v; low = min(low, y); }
    m /= 15; gu /= uu; gv /= vv; let hi = 0, lo = 0; for (let i = 0; i < 45; i += 3) { const e = h[i + 2] - m - gu * h[i] - gv * h[i + 1]; hi = max(hi, e); lo = min(lo, e); } return { y: m + 0.4 * hi, n: nrm([gv * s - gu * c, 1, -gu * s - gv * c]), hi, lo, low, tilt: hyp(gu, gv) }; };
  // where it can jump up: a low ledge, and before it a lane of water with nothing in it
  const g = 2, M = floor((n - 1) / g) + 1, docks = [], h_ = new Float32Array(M * M); for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
    const x = x0 + i * g * st, z = z0 + j * g * st, h = h_[i * M + j] = Y[i * g * n + j * g]; if (h < 0.10 || h > 0.80 || hyp(at(x + 0.25, z) - at(x - 0.25, z), at(x, z + 0.25) - at(x, z - 0.25)) > 0.55) continue; let b = null, bs = 0;
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16, ox = cos(a), oz = sin(a), D = t => at(x + ox * t, z + oz * t); if (D(0.4) > h + 0.12 || D(0.8) > h + 0.04 || D(1.25) > -0.40 || D(1.8) > -0.8 || D(2.6) > -1.1 || D(3.6) > -1.3 || D(5) > -1.3 || D(6.5) > -1.3) continue; const s = min(-D(1.8), 3) + min(-D(2.6), 4) + min(-D(5), 6); if (s > bs) { bs = s; b = [ox, oz]; } } if (b) docks.push({ x, z, y: h, o: b, s: bs, c: i * M + j });
  }
  // the way from the water up to every dry spot: from ledge to ledge, round what is steep
  const D = new Float32Array(M * M).fill(1e9), from = new Int32Array(M * M).fill(-1), who = new Int32Array(M * M).fill(-1), Q = Array.from({ length: 700 }, () => []), put = (c, d, f, w) => { if (d < D[c] && d < 69) { D[c] = d; from[c] = f; who[c] = w; Q[d * 10 | 0].push(c); } }; docks.forEach((d, i) => put(d.c, 3 - d.s * 0.2, -1, i));
  for (const q of Q) for (let k = 0; k < q.length; k++) { const c = q[k], i = c / M | 0, j = c % M; if ((D[c] * 10 | 0) !== Q.indexOf(q)) continue; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = i + a, r = j + b, o = p * M + r; if (!a && !b || p < 0 || r < 0 || p >= M || r >= M || h_[o] < 0.05) continue; const l = hyp(a, b) * g * st, s = abs(h_[o] - h_[c]) / l; if (s < 1.6) put(o, D[c] + l * (1 + 2.5 * s * s), c, who[c]); } }
  const trail = c => { const L = []; for (; c >= 0; c = from[c]) L.unshift([x0 + (c / M | 0) * g * st, z0 + (c % M) * g * st]); for (let i = 1; i < L.length - 1; i++) { const a = L[i - 1], b = L[i + 1]; L[i] = [(a[0] + 2 * L[i][0] + b[0]) / 4, (a[1] + 2 * L[i][1] + b[1]) / 4]; } return L; };
  // where it can lie: level enough, high enough to stay dry, and no harder to get to than need be. A handful, a body's length apart
  const all = []; for (let c = 0; c < M * M; c++) { const h = h_[c]; if (h < 0.32 || h > 3.2 || D[c] > 24) continue; const x = x0 + (c / M | 0) * g * st, z = z0 + (c % M) * g * st; let b = null; for (let k = 0; k < 8; k++) { const a = k * PI / 8, q = lay(x, z, a, 1.45), v = 6 * max(q.hi, -q.lo) + 2 * max(0, q.tilt - 0.22) + 0.06 * D[c] + 0.4 * max(0, h - 2.2); if (q.low < 0.16 || q.tilt > 0.62 || max(q.hi, -q.lo) > 0.17) continue; let wall = false; for (let e = 0; e < 16 && !wall; e++) { const u = cos(e * TAU / 16) * 0.74, w = sin(e * TAU / 16) * 0.74; wall = at(x + u, z + w) > q.y - (u * q.n[0] + w * q.n[2]) / q.n[1] + 0.13; } if (wall) continue; if (!b || v < b.v) b = { ...q, v, a }; } if (b) all.push({ ...b, x, z, c }); }
  all.sort((a, b) => a.v - b.v); const beds = []; for (const b of all) { if (beds.length >= 12) break; if (beds.some(o => hyp(o.x - b.x, o.z - b.z) < 1.45)) continue; b.way = trail(b.c); b.dock = docks[who[b.c]]; b.i = beds.length; beds.push(b); }
  // a road round it all, outside the last of the shoals; and the nearest places with a great deal of water under them
  const ring = Float32Array.from({ length: 72 }, (_, i) => { const a = i * TAU / 72; for (let t = R - 1; t > 0; t -= 0.25) if (at(ISLE.at[0] + cos(a) * t, ISLE.at[1] + sin(a) * t) > -1.1) return t + 1.8; return 3; }), wide = ring.map((_, i) => max(...[-2, -1, 0, 1, 2].map(k => ring[(i + k + 72) % 72]))), deep = [];
  for (let i = 0; i < 36; i++) { const a = i * TAU / 36; for (let t = wide[i * 2] + 4; t < 75; t += 1.5) { const x = ISLE.at[0] + cos(a) * t, z = ISLE.at[1] + sin(a) * t; if (max(abs(x), abs(z)) > A - 9) break; if (rock.top(x, z) < -37 && rock.top(x + 4, z) < -34 && rock.top(x - 4, z) < -34 && rock.top(x, z + 4) < -34 && rock.top(x, z - 4) < -34) { deep.push([x, z]); break; } } }
  return rock.isle = { at, lay, beds, docks, deep, ring: a => { const u = ((a / TAU % 1) + 1) % 1 * 72, i = u | 0, k = u - i; return wide[i % 72] * (1 - k) + wide[(i + 1) % 72] * k; } };
}

export class Colony {
  // life: whoever draws them, eco: the reef's books
  constructor(life, eco) { this.life = life; this.E = eco; this.S = eco.sim; this.h = eco.sim.hunt; this.on = false; this.mine = []; this.t = 0; this.beat = 0; this.fright = 0; this.wary = 0; this.tempt = false; this.fresh = true; this.gap = 0; this.seen = 0; this.alert = 0; this.r = Math.random; }
  get W() { return this.E.web; } get K() { return chart(this.S.rock); } get her() { return this.S.P.TL; }
  // is she big enough to be afraid of
  get big() { const S = this.S; return this.her >= 2.8 && !S.n.dead && S.shown !== false; }
  // ---------------- coming and going ----------------
  open(v) { if (v === this.on) return; this.on = v; if (!v) this.clear(); else this.fresh = true; }
  clear() { for (const s of this.mine) this.out(s); this.mine = []; }
  out(s) { const L = this.h.seals, i = L.indexOf(s); if (i >= 0) L.splice(i, 1); if (this.h.target === s || this.h.held === s) this.h.quit(3); if (this.h.held === s) this.h.held = null; s.st = 'gone'; }
  // as many as the books say. all: put them where they might be by now; otherwise a new one comes in by the gate, and one too many leaves by it
  sync(all) {
    if (!this.on || !this.S.rock || !this.K.beds.length) return; this.mine = this.mine.filter(s => s.st !== 'gone'); const stay = this.mine.filter(s => !s.off), want = min(this.W.many('seal'), 4, this.K.beds.length);
    for (let i = stay.length; i < want && (all || !this.W.gate || this.gap <= 0); i++) { this.gap = 5 + 4 * this.r(); const s = new Seal(1.20 + 0.42 * this.r() ** 1.4, this.r); s.wild = true; s.ground = this.K.at; s.air = 40; if (all || !this.W.gate) this.settle(s); else { const f = GATE.f; s.p = mad(GATE.at, f, -3); s.f = [...f]; s.v = f.map(v => v * 1.8); s.st = 'swim'; s.sub = 1; s.trip = [{ k: 'to', p: mad(GATE.at, f, 9) }, { k: 'to', p: [GATE.at[0] + f[0] * 16, -2, GATE.at[2] + f[2] * 16] }, { k: 'float', t: 6 }, { k: 'home' }]; } this.mine.push(s); this.h.seals.push(s); }
    for (let i = stay.length; i > want; i--) { const s = stay.sort((a, b) => (a.st === 'deck') - (b.st === 'deck')).shift(); if (s === this.h.held || s === this.h.target) continue; if (all) { this.out(s); this.mine.splice(this.mine.indexOf(s), 1); } else { s.off = true; s.next = min(s.next ?? 9, 4); if (s.st === 'swim') s.trip = this.leave(); } }
  }
  // a free place to lie, by preference near company
  bed(s) { const r = this.r, B = this.K.beds, mates = this.mine.filter(o => o !== s && o.bed); let b = null, bs = 1e9; for (const q of B) { if (mates.some(o => o.bed === q)) continue; const near = mates.length ? min(...mates.map(o => hyp(o.bed.x - q.x, o.bed.z - q.z))) : 0, v = min(near, 9) * 0.5 + q.v * 0.8 + 2.2 * r() + 40 * max(0, this.hang(q, s.L) - 0.10); if (v < bs) { bs = v; b = q; } } return b ?? B[0]; }
  // how far from the stone the flippers of one this long would hang there, over an edge or a hollow
  hang(q, L) { const K = this.K, g = K.lay(q.x, q.z, q.a, L), c = cos(q.a), z = sin(q.a), n = g.n; let m = 0; for (const v of [-0.25, -0.20, 0.20, 0.25]) for (const u of [-0.06, 0, 0.06]) { const x = (c * u - z * v) * L, y = (z * u + c * v) * L; m = max(m, g.y - (x * n[0] + y * n[2]) / n[1] - K.at(q.x + x, q.z + y)); } return m - 0.035 * L; }
  settle(s) { const b = s.bed = this.bed(s), a = b.a + (this.r() < 0.5 ? PI : 0); s.p = [b.x, b.y + 0.115 * s.L, b.z]; s.gy = b.y; s.g = this.K.lay(b.x, b.z, a, s.L); s.n = [...s.g.n]; s.u = [...s.n]; const f = [cos(a), 0, sin(a)]; s.f = nrm(mad(f, s.u, -dot(f, s.u))); s.v = [0, 0, 0]; s.hd = a; s.st = 'deck'; s.t = 0; s.sub = 0; s.next = 15 + 120 * this.r(); s.dv = [0, 0]; s.trip = null; }
  // ---------------- one moment ----------------
  step(dt) {
    if (!this.on) return; this.t += dt; this.gap -= dt; this.first(dt); if (this.fright > 0) this.fright -= dt; if (this.wary > 0) this.wary -= dt; if (this.big && this.alert > 0.2) this.guard(dt); if ((this.beat -= dt) < 0) { this.beat = 0.7; this.sync(this.fresh || this.life?.hurry > 1 || this.S.look === false); this.fresh = false; }
    for (let i = this.mine.length - 1; i >= 0; i--) { const s = this.mine[i]; if (s.st === 'gone') { this.mine.splice(i, 1); continue; } s.t += dt; s.nod += dt; if (s.mob > 0) s.mob -= dt; if (s.alarm > 0) { s.alarm -= dt; this.wary = 150; } if (s.st === 'held') continue; if (s.st === 'deck' || s.st === 'go') this.ashore(s, dt); else if (s.hop) this.fly(s, dt); else this.afloat(s, dt); }
  }
  // in a tank that has never had any, the first two come in while you are there to see it: soon in an old tank, after some minutes in a new one
  first(dt) { const W = this.W; if (this.wait || W.s.web.seen.seal !== undefined || W.many('seal') || !W.gate || this.S.n.dead || this.S.parked || this.S.pet?.board || this.E.s.n.fish < 40 || (this.life?.hurry ?? 1) > 1) return; if ((this.seen += dt) > (W.s.t > 2 * 86400 ? 45 : 200)) this.bring(); }
  // the first two are on their way in
  bring() { const W = this.W; W.n.seal = 2; W.s.web.stay.seal = W.s.web.day + 50; W.say('seal'); this.gap = 0; this.beat = 0; this.fresh = false; }
  // the more often she has come for them, the better they look out. One on the rock sees her under the surface and barks, and whoever is in the water is on the way home
  guard(dt) { if ((this.look = (this.look ?? 0) - dt) > 0) return; this.look = 0.7; const S = this.S, p = S.st.p; if (p[1] < -11 || hyp(p[0] - ISLE.at[0], p[2] - ISLE.at[1]) > 42 || this.r() > 0.30 * this.alert) return; const up = this.mine.filter(s => s.st === 'deck'), wet = this.mine.filter(s => s.st === 'swim' && !s.hop && !(s.alarm > 0)); if (!up.length || !wet.length) return; const g = up[this.r() * up.length | 0]; if (g.rig) g.rig.bark = PI / 17 * 8; for (const s of wet) { s.alarm = 12 + 4 * this.r(); s.saw = S.time; } this.look = 8; this.fright = max(this.fright, 30 * this.alert); S.events.push({ k: 'lookout', p: [...g.p] }); }
  // is this a moment to go in
  calm() { const S = this.S, p = S.st.p; if (this.mine.some(s => s.mob > 0)) return true; return !(this.fright > 0) && !(this.big && (S.hunt.busy || p[1] > -14 && hyp(p[0] - ISLE.at[0], p[2] - ISLE.at[1]) < 30)); }
  // on the rock: lying about, or on its way up or down
  ashore(s, dt) {
    const K = this.K, r = this.r, W = this.h.W; s.sub = 0; s.flap += (0.30 - s.flap) * dt * 5; s.tuck += (0.55 - s.tuck) * dt * 5; s.bend[0] += (0.25 * sin(s.nod * 0.31 + s.L * 40) - s.bend[0]) * dt * 2; s.bend[1] += (0.22 + 0.10 * sin(s.nod * 0.5) - s.bend[1]) * dt * 3; s.dv ??= [0, 0]; const a0 = s.hd ??= atan2(s.f[2], s.f[0]); let a = a0;
    if ((s.wet = (s.wet ?? 0) - dt) < 0) { s.wet = 0.4; if (W.height(s.p[0], s.p[2]) > s.p[1] + 0.25) { s.st = 'swim'; s.hd = null; s.v = [this.r() - 0.5, 0.4, this.r() - 0.5]; s.trip = [{ k: 'float', t: 5 }, { k: 'home' }]; s.bed = null; s.route = null; return; } }          // a big sea takes it off the rock
    if (s.st === 'deck') { s.dv = [0, 0]; if ((s.next -= dt) < 0) { if (s.off || this.calm()) { s.st = 'go'; s.t = 0.01; s.down = true; s.route = s.bed.way; s.i = s.route.length - 1; if (r() < 0.45) { const o = this.mine.find(o => o !== s && o.st === 'deck' && !o.off); if (o) o.next = min(o.next, 1.5 + 4 * r()); } } else s.next = 6 + 14 * r(); } }
    else {
      const L = s.route, q = L[clamp(s.i, 0, L.length - 1)], dx = q[0] - s.p[0], dz = q[1] - s.p[2], d = hyp(dx, dz), end = s.down ? s.i <= 0 : s.i >= L.length - 1; let e, go = 1;
      if (end && d < 0.25) { if (s.down) { this.dive(s); return; } const to = s.bed.a, w = wrap(to - a0); e = abs(w) > PI / 2 ? wrap(w + PI) : w; go = 0; if (abs(e) < 0.10) { s.st = 'deck'; s.t = 0; s.next = 80 + 240 * r(); s.dv = [0, 0]; return; } } else { if (d < 0.30 && !end) s.i += s.down ? -1 : 1; e = wrap(atan2(dz, dx) - a0); }
      a = a0 + clamp(e * 3.4, -2.3, 2.3) * dt; const v = go * max(0, cos(e)) ** 2 * (0.85 + 0.35 * sin(s.t * 7.5)) * 1.05; for (const [i, c] of [[0, cos(a)], [1, sin(a)]]) s.dv[i] += (c * v - s.dv[i]) * min(1, dt * 5); s.p[0] += s.dv[0] * dt; s.p[2] += s.dv[1] * dt; if (s.t > 45) { this.settle(s); return; }
      if ((s.lt = (s.lt ?? 0) - dt) < 0 || !s.g) { s.lt = 0.05; s.g = K.lay(s.p[0], s.p[2], a, s.L); }
    }
    s.hd = a; const G = s.g, k = 1 - exp(-10 * dt); s.gy = (s.gy ?? G.y) + (G.y - (s.gy ?? G.y)) * k; s.n = nrm((s.n ?? G.n).map((v, i) => v + (G.n[i] - v) * k)); s.u = nrm(s.u.map((v, i) => v + (s.n[i] - v) * (1 - exp(-11 * dt)))); const f = [cos(a), 0, sin(a)]; s.f = nrm(mad(f, s.u, -dot(f, s.u))); s.p[1] = s.gy + 0.115 * s.L; s.v = [s.dv[0], 0, s.dv[1]];
  }
  // off the ledge, head first
  dive(s) { const o = s.bed.dock.o; s.st = 'swim'; s.hd = null; s.v = [o[0] * 2.5, 1.7, o[1] * 2.5]; s.f = nrm([o[0], 0.25, o[1]]); s.gait = 'under'; s.gt = 1.1; s.sub = 0; s.dv = null; s.g = null; s.lane = [...o]; s.free = 1.2; s.trip = s.off ? this.leave() : s.mob > 0 ? [{ k: 'tease', t: 12, mob: true }, { k: 'home' }] : this.plan(s); s.air = 40; s.t = 0; }
  leave() { const f = GATE.f, g = GATE.at; return [{ k: 'road', p: [g[0] + f[0] * 13, g[2] + f[2] * 13] }, { k: 'to', p: mad(g, f, 8), near: 2 }, { k: 'to', p: mad(g, f, -1.5), near: 1.6 }, { k: 'gone' }]; }
  // what it goes in for: out over the deep, a rest at the surface, a fish or two by the reef, and home
  plan(s) {
    const r = this.r, K = this.K, o = s.bed.dock, m = this.S.st.p, L = [{ k: 'road', p: [o.x + o.o[0] * 8, o.z + o.o[1] * 8] }], far = q => { let b = K.deep[0], bs = 1e9; for (const p of K.deep) { const v = hyp(p[0] - q[0], p[1] - q[1]) * (0.5 + r()) - (this.tempt ? 16 * exp(-(((p[0] - m[0]) ** 2 + (p[1] - m[2]) ** 2) / 500)) : 0); if (v < bs) { bs = v; b = p; } } return b; }; const tease = this.her < 2.6 && !this.S.n.dead && r() < 0.5; if (tease) L.push({ k: 'tease', t: 12 + 9 * r() }); else { if (K.deep.length) L.push({ k: 'road', p: far([o.x, o.z]) }); if (r() < 0.85) L.push({ k: 'float', t: 12 + 18 * r() }); }
    for (let n = 1 + (r() * 2 | 0); n--;) L.push({ k: 'fish', t: 13 + 14 * r() }, { k: 'float', t: 4 + 7 * r() }); if (r() < 0.4 && K.deep.length) L.push({ k: 'road', p: far(L[0].p) }); L.push({ k: 'home' }); return L;
  }
  // toward q: straight there, or round the island where that is in the way
  via(p, q) { const c = ISLE.at, K = this.K; for (let t = 0.08; t < 0.99; t += 0.08) { const x = p[0] + (q[0] - p[0]) * t - c[0], z = p[2] + (q[1] - p[2]) * t - c[1]; if (hyp(x, z) < K.ring(atan2(z, x)) - 1) { const a0 = atan2(p[2] - c[1], p[0] - c[0]), d = wrap(atan2(q[1] - c[1], q[0] - c[0]) - a0), a = a0 + (d < 0 ? -1 : 1) * min(abs(d), 0.42), R = K.ring(a) + 0.8; return [c[0] + cos(a) * R, c[1] + sin(a) * R]; } } return q; }
  // in the water
  afloat(s, dt) {
    const { h, S, r } = this, K = this.K, W = h.W, R = S.rock, top = W.height(s.p[0], s.p[2]), p = s.p, to = sub(p, h.mouth()), d = hyp(...to); if (s.limp > 0) { s.limp -= dt; if (s.stun) { if (adrift(s, dt, W)) S.events.push({ k: 'plop', p: [...s.p], kg: 60, v: 5 }); if (s.limp <= 0) { s.stun = false; s.alarm = 8; } } else s.move(dt, s.f, 0, 0.3, W); this.keep(s, dt); return; } s.trip ??= [{ k: 'home' }]; if (!s.trip.length) s.trip.push({ k: 'home' });
    if (s.alarm > 0 && !['home', 'gone'].includes(s.trip[0].k) && !s.off) { s.trip = [{ k: 'home' }]; s.bed = null; } const g = s.trip[0], next = () => { s.trip.shift(); s.prey = null; }; g.a = (g.a ?? 0) + dt; s.air = top - p[1] < 0.35 ? min(45, (s.air ?? 40) + 15 * dt) : (s.air ?? 40) - dt; let want = s.f, eff = 0.2, wmax = 2.3;
    const road = (q, hurry) => { const v = this.via(p, q), x = v[0] - p[0], z = v[1] - p[2], l = hyp(x, z) || 1; want = nrm([x / l, h.bob(s, dt, top, hurry ? 1 : 0.7), z / l]); eff = hurry ? 0.36 : 0.19; if (s.gait === 'jump') eff = max(eff, hurry ? 0.62 : 0.5); if (s.alarm > 0) { eff = 1; wmax = 5; } };
    const idle = () => { s.gait = 'under'; s.gt = 0.5; const w = s.nod * 0.5 + s.L * 9; want = nrm([cos(w), clamp(0.55 - (p[1] - top) * 3, -0.3, 0.8), sin(w)]); wmax = 0.9; eff = 0.015; };
    if (s.free > 0) { s.free -= dt; want = nrm([s.lane[0], -0.25, s.lane[1]]); eff = 0.3; }
    else if (g.k === 'road') { road(g.p, this.big && this.wary > 0); if (hyp(g.p[0] - p[0], g.p[1] - p[2]) < 4 || g.a > 60) next(); }
    else if (g.k === 'float') { if (top - p[1] > 1) { want = nrm([s.f[0], 1.2, s.f[2]]); eff = 0.3; } else { idle(); g.t -= dt; } if (g.t < 0 || g.a > 60) next(); }
    else if (g.k === 'to') { const q = sub(g.p, p), l = hyp(...q); want = nrm(q); eff = 0.26; if (l < (g.near ?? 2.5) || g.a > 60) next(); }
    else if (g.k === 'fish') { [want, eff, wmax] = this.fish(s, g, dt, top) ?? [want, eff, wmax]; if ((g.t -= dt) < 0 && !s.prey?.hot || g.a > 50) next(); }
    else if (g.k === 'tease') { const q = this.tease(s, g, dt, top, road, () => [want, eff, wmax]); if (q) [want, eff, wmax] = q; else next(); }
    else if (g.k === 'gone') { this.out(s); return; }
    else { const q = this.land(s, g, dt, top, road, idle); if (!q) return; if (q !== true) [want, eff, wmax] = q; }
    // it has seen her, or feels her coming
    if (this.big && !(g.mob && s.mob > 0)) { const w = h.dodge(s, dt, top, to, d); if (w) { want = w; eff = 1; wmax = 8; } h.watch(s, to, d, dt); }
    // round rocks, not into them
    if (!(s.free > 0) && !g.run) { const q = mad(p, s.f, 1.3), e = R.d(...q); if (e < 1.2) { const n = R.grad(...q); want = nrm(mad(want, n, (1.2 - e) * 1.5)); } } s.move(dt, want, eff, wmax, W); this.keep(s, dt, g.run);
  }
  // the rock is solid
  keep(s, dt, loose) { const R = this.S.rock, e = R.d(...s.p), m = loose ? 0.05 : 0.24; if (e < m) { const n = R.grad(...s.p), v = dot(s.v, n), k = max(min(m - e, 2.5 * dt), -e - 0.05); for (let i = 0; i < 3; i++) { s.p[i] += n[i] * k; if (v < 0) s.v[i] -= n[i] * v; } } }
  // after a fish: it takes one, now and then, while there are plenty
  fish(s, g, dt, top) {
    const E = this.E, r = this.r, p = s.p, P_ = s.prey; if (s.air < 9 || s.up) { s.up = top - p[1] > 0.3 || s.air < 26; s.prey = null; const c = BOWL.at, a = atan2(p[2] - c[1], p[0] - c[0]); return [nrm([0.35 * cos(a + 1.4), top - p[1] > 0.3 ? 1 : 0.1, 0.35 * sin(a + 1.4)]), top - p[1] > 0.3 ? 0.35 : 0.03, 2.6]; }
    if (!P_ || (P_.t -= dt) < 0 || !E.swim.includes(P_.o)) { let b = null, bs = 1e9; for (let i = 0; i < 26 && E.swim.length; i++) { const o = E.swim[r() * E.swim.length | 0]; if (o.under || o.L > 0.45 || o.L < 0.07 || o.kin === 'goby' || o.p[1] < -26 || o.act === 'hide') continue; const v = hyp(o.p[0] - p[0], (o.p[1] - p[1]) * 1.3, o.p[2] - p[2]) + 6 * r(); if (v < bs) { bs = v; b = o; } } if (!b) return [nrm([s.f[0], top - p[1] > 3 ? 0.5 : -0.3, s.f[2]]), 0.2, 1.6]; s.prey = { o: b, t: 5 + 5 * r(), hot: false }; }
    const o = s.prey.o, q = sub(mad(o.p, o.v ?? [0, 0, 0], 0.25), p), l = hyp(...q); s.prey.hot = l < 3; if (l < 0.40) { if ((s.took ?? 0) < 1 && r() < 0.55 && E.s.n[o.k] > 26) { E.taken(o); s.took = (s.took ?? 0) + 1; this.S.events.push({ k: 'snap', p: [...p], v: 0.5 }); } s.prey = null; } return [nrm(q), l < 4 ? 0.95 : 0.34, l < 4 ? 6 : 2.6];
  }
  // rings round a young great white, close enough to be a nuisance, always a little faster than she is
  tease(s, g, dt, top, road, way) {
    const S = this.S, L = this.her, m = S.st.p; if ((g.t -= dt) < 0 || this.big && !g.mob || S.n.dead || S.led || S.pet?.board || m[1] < -28 || g.a > 70 || s.air < 6) return null; const q = sub(m, s.p), l = hyp(...q); if (hyp(q[0], q[2]) > 13 + L) { g.t += dt; road([m[0], m[2]], false); return way(); } if (l > 5 + L) { const y = clamp((m[1] - s.p[1]) / l * 1.6, -0.8, 0.8); g.t += dt; return [nrm([q[0] / l, y, q[2] / l]), 0.55, 3]; }
    const a = g.w = (g.w ?? atan2(s.p[2] - m[2], s.p[0] - m[0])) + (g.side ??= this.r() < 0.5 ? -1 : 1) * dt * 1.15, R = 0.55 * L + 0.75 + 0.3 * sin(this.t * 0.7), at = [m[0] + cos(a) * R + S.st.v[0] * 0.5, min(m[1] + 0.35 * L * sin(this.t * 0.9 + s.L * 5) + 0.1, top - 0.3), m[2] + sin(a) * R + S.st.v[2] * 0.5]; g.on = (g.on ?? 0) + dt; this.teased = this.t; return [nrm(sub(at, s.p)), 0.5, 5.5];
  }
  // home. It swims round to a ledge that it knows, comes in low and fast, and jumps
  land(s, g, dt, top, road, idle) {
    const K = this.K, p = s.p; if (!s.bed || g.a > 70) { s.bed = this.bed(s); g.a = 0; g.run = false; } const D = s.bed.dock, o = D.o, x = p[0] - D.x, z = p[2] - D.z, off = x * o[0] + z * o[1], al = z * o[0] - x * o[1], A1 = [D.x + o[0] * 6.2, D.z + o[1] * 6.2];
    if (!g.run) { road(A1, false); if (off > 3.4 && off < 9 && abs(al) < 1.1 || hyp(A1[0] - p[0], A1[1] - p[2]) < 1.6) { g.run = true; g.go = 0; } if (g.run && this.mine.some(q => q !== s && (q.st === 'go' && hyp(q.p[0] - D.x, q.p[2] - D.z) < 1.8 || q.trip?.[0]?.run && q.bed?.dock === D))) { g.run = false; idle(); } return true; }
    g.go += dt; const hd = -(s.f[0] * o[0] + s.f[2] * o[1]); if (g.go > 7 || off < 0.9 || off > 11) { g.run = false; s.free = 1.4; s.lane = [...o]; return true; }
    if (off < 2.3 && off > 1.1 && abs(al) < 0.7 && hd > 0.8 && top - p[1] < 0.8) { const w = this.h.W.g, T = 0.52 + 0.07 * off, q = [D.x - o[0] * 0.1, K.at(D.x, D.z) + 0.16 * s.L, D.z - o[1] * 0.1]; s.hop = { t: 0, T }; s.v = [(q[0] - p[0]) / T, (q[1] - p[1]) / T + 0.5 * w * T, (q[2] - p[2]) / T]; return null; }
    return [nrm([-o[0] + o[1] * al * 0.45, clamp((top - 0.40 - p[1]) * 0.9, -0.5, 0.5), -o[1] - o[0] * al * 0.45]), 0.34 + 0.25 * ss(5, 2.4, off), 4.5];
  }
  // through the air, and on to the rock. Short of it, it slides back in and tries again
  fly(s, dt) {
    const c = s.hop, W = this.h.W, K = this.K, y = W.height(s.p[0], s.p[2]); c.t += dt; s.v[1] -= W.g * dt; for (let i = 0; i < 3; i++) s.p[i] += s.v[i] * dt; s.sub = clamp(0.5 - (s.p[1] - y) / (0.30 * s.L), 0, 1); const f = nrm([s.v[0], s.v[1] * 0.75, s.v[2]]); s.f = nrm(s.f.map((v, i) => v + (f[i] - v) * min(1, dt * 14))); const u = mad([0, 1, 0], s.f, -s.f[1]); s.u = nrm(u); s.ph += dt * 6;
    const g = K.at(s.p[0], s.p[2]); if (c.t > c.T * 0.55 && s.p[1] < g + 0.15 * s.L || c.t > c.T * 1.3) { s.hop = null; if (s.p[1] < g - 0.12 || g < -0.3) { s.free = 1.2; s.lane = [...s.bed.dock.o]; if (s.trip?.[0]) s.trip[0].run = false; this.S.events.push({ k: 'plop', p: [...s.p], kg: 9, v: 1.2 }); return; } s.st = 'go'; s.hd = null; s.down = false; s.t = 0.01; s.route = s.bed.way; s.i = min(1, s.route.length - 1); s.dv = [s.v[0] * 0.45, s.v[2] * 0.45]; s.g = K.lay(s.p[0], s.p[2], atan2(s.f[2], s.f[0]), s.L); s.gy = s.p[1] - 0.115 * s.L; s.n = [...s.g.n]; s.trip = null; s.alarm = 0; s.saw = -1; s.jink = null; s.sub = 0; s.took = 0; this.S.events.push({ k: 'plop', p: [...s.p], kg: 9, v: 1.6 }); }
  }
  // where she waits for them: over the deep, off the side they go in from
  lair() { const D = this.K.deep, w = this.mine.find(s => s.st === 'swim') ?? this.mine[0]; if (!D.length || !w) return null; let b = D[0], bs = 1e9; for (const q of D) { const v = hyp(q[0] - w.p[0], q[1] - w.p[2]) + 8 * this.r(); if (v < bs) { bs = v; b = q; } } return [b[0], 0, b[1]]; }
  // is any of them where she could get at it
  get wet() { return this.mine.some(s => s.st === 'swim' && !s.hop); }
  says(s) { const k = s.trip?.[0]?.k; return s.mob > 0 && k === 'tease' ? 'after her, for once' : s.st === 'held' ? 'in her jaws' : s.st === 'deck' ? ({ sleep: 'asleep on the rock', side: 'asleep on its side', sky: 'nose in the air', groom: 'scratching' }[s.rig?.act] ?? 'looking about') : s.st === 'go' ? s.down ? 'on its way to the water' : 'climbing up to lie down' : s.alarm > 0 ? 'getting away from her' : { fish: s.prey?.hot ? 'after a fish' : 'looking for fish', float: 'resting at the surface', tease: 'teasing her', home: 'on its way back to the island', road: 'crossing the deep', to: 'coming up from the gate' }[k] ?? 'swimming'; }
}
