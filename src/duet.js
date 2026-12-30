// Two sharks mating. Hardly anybody has seen white sharks do it: what is told is that the pair turned over belly to belly and rolled slowly together, and the
// females carry bites on their pectoral fins and gills from it. So here: he swims close beside her, takes her fin in his mouth, both turn their bellies to
// each other, sink together in a slow turn, and part. While it lasts both bodies are led through it; the one that swims by itself is handed back at the end.
import { hyp } from './len.js';
import { White } from './white.js';
import { DIM } from './dim.js';
const { A, H } = DIM, TAU = Math.PI * 2, { sin, cos, abs, min, max, atan2, sqrt } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => atan2(sin(a), cos(a));
// keys: [seconds, value], eased from one to the next
const key = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], ss(K[i - 1][0], K[i][0], t)); return K.at(-1)[1]; };
export const LASTS = 58;
const WAY = { // gap: from one's middle line to the other's, in half their joint length. back: how far he hangs behind her, in her lengths. turn: how far over they are
  gap: [[0, 0.44], [8, 0.25], [13, 0.158], [19, 0.165], [25, 0.158], [46, 0.158], [51, 0.32], [58, 0.62]], back: [[0, 0.36], [8, 0.30], [13, 0.285], [20, 0.26], [27, 0.06], [46, 0.05], [58, 0.22]], over: [[0, 0], [14.5, 0], [25, 1], [46, 1], [52, 0], [58, 0]],
  pace: [[0, 0.8], [10, 0.66], [16, 0.46], [27, 0.26], [44, 0.26], [58, 0.95]], beat: [[0, 0.75], [12, 0.55], [26, 0.26], [44, 0.30], [58, 1.0]], bend: [[0, 0], [10, 0], [15, 0.34], [22, 0.30], [28, -0.10], [45, -0.08], [52, 0]] };
export class Duet {
  // S: the simulation, whose own shark is one of the two. other: the visitor. she: whether S's shark is the female
  constructor(S, other, she) {
    const P = S.P, me = this.me = new White(S, { L: P.TL, girth: P.girth, sex: she ? 'f' : 'm', ph: 0 }); this.S = S; this.other = other; this.she = she; this.F = she ? me : other; this.M = she ? other : me; this.t = 0;
    const R = S.b.Rm, v = S.st.v, now = (p, up, v) => ({ p: Float64Array.from(p), up: [...up], v: [...v] }); this.was = { me: now(S.sp.p, [R[1], R[4], R[7]], v), other: now(other.rig.uSpP, other.rig.uHd, other.f.map(x => x * other.u)) }; const a = this.was.me.p, b = this.was.other.p, m = 63; this.c = [0, 1, 2].map(i => (a[m + i] + b[m + i]) / 2 + (this.was.me.v[i] + this.was.other.v[i]) * 0.6); const f = she ? S.st.f : other.f; this.psi = atan2(f[2], f[0]);
    // he is on the side of her he is on
    const to = [0, 1, 2].map(i => (she ? 1 : -1) * (b[m + i] - a[m + i])), side = to[0] * -sin(this.psi) + to[2] * cos(this.psi); this.side = side >= 0 ? 1 : -1; this.L = (P.TL + other.L) / 2; this.out = S.sp; S.biteT = 0; this.prev = null; S.led = h => this.step(h);
    { const y = this.c[1], o = S.open ? S.open(clamp(y, -40, -6)) : [1, 0]; this.go = atan2(o[1], o[0]); } this.bitten = false;
  }
  get done() { return this.t >= LASTS; } get mid() { return this.c; }
  // how far over she is, for the captions
  get part() { const t = this.t; return t < 11 ? 'side' : t < 21 ? 'bite' : t < 47 ? 'close' : 'part'; }
  step(dt) {
    const { S, F, M, c, side } = this, R = S.rock; this.t += dt; const t = this.t, pace = key(WAY.pace, t), over = key(WAY.over, t), n = [0, 0, 0]; const spin = 0.055 * over * side; if ((this.ask = (this.ask ?? 0) - dt) < 0) { this.ask = 1.2; const o = S.open(clamp(c[1], -40, -4)); this.go = atan2(o[1], o[0]); } const rate = 0.05 + 0.13 * (1 - over); this.psi += clamp(wrap(this.go - this.psi) * 0.6, -rate, rate) * dt + spin * dt; const f = [cos(this.psi), 0, sin(this.psi)], r = [-f[2], 0, f[0]];
    // down slowly while they hold each other, but never onto the rock, the sand or the glass
    const floor = R ? max(R.top(c[0], c[2]), -H) : -H, low = floor + 0.55 * this.L + 1.2, high = -0.62 * this.L - 0.4, vy = clamp(-0.13 * over + 0.25 * (max(low, min(high, c[1])) - c[1]), -0.4, 0.5); this.vy = (this.vy ?? 0) + (vy - (this.vy ?? 0)) * min(1, dt * 1.2); for (const i of [0, 2]) { c[i] += f[i] * pace * dt; const m = A - this.L * 1.2; if (abs(c[i]) > m) c[i] -= (c[i] - Math.sign(c[i]) * m) * min(1, dt); } c[1] += this.vy * dt; if (R) { for (const q of [0, 0.7]) { const X = [c[0] + f[0] * q * this.L, c[1], c[2] + f[2] * q * this.L], d = R.d(...X), room = 1.05 * this.L; if (d < room) { R.grad(...X, n); for (let i = 0; i < 3; i++) c[i] += n[i] * 1.3 * ss(room, 0.2 * room, d) * dt; } } }
    const gap = key(WAY.gap, t) * this.L, back = key(WAY.back, t) * F.L, beat = key(WAY.beat, t), bend = key(WAY.bend, t), sway = 0.10 * over * sin(t * 0.42), tilt = -0.10 * over + 0.03 * sin(t * 0.6);
    const put = (X, along, off, roll, curve, amp, lift) => { X.ph += TAU * max(0.16, pace / (0.7 * X.L)) * dt; X.am += (amp - X.am) * min(1, dt * 2); X.roll = roll; X.u = pace; for (let i = 0; i < 49; i++) { const s = i / 48; X.ay[i] = this.psi + curve * (0.44 - s); X.ap[i] = tilt; } X.tuck = 0.42 + 1.1 * over; X.build(21, [c[0] + f[0] * along + r[0] * off, c[1] + lift + sin(tilt) * along, c[2] + f[2] * along + r[2] * off], dt); };
    // her belly turns toward him, his toward her
    const roll = over * 1.38; put(F, back * 0.5, -side * gap * 0.5, -side * (roll + sway), side * bend * 0.22, beat, 0); put(M, -back * 0.5, side * gap * 0.5, side * (roll - sway), -side * bend, beat, 0.05 * this.L * ss(8, 13, t) * (1 - over));
    // he takes her fin, holds on, and lets go once they lie close
    const bite = t > 11.4 && t < 23 ? 1 : 0, u = clamp((t - 11.4) / 1.3, 0, 1) * 0.55, hold = t > 12.5 && t < 22.4 ? 9 : 0; if (this.she) { M.J ??= this.jaw(M); M.bite = bite && u < 0.55 ? u : t > 12.7 && t < 23 ? 0.7 : 0; M.prop = hold; } else { if (t > 11.4 && !this.bitten) { this.bitten = true; S.biteT = 1e-6; } if (hold) S.prop = hold; }
    this.blend(); this.write(dt);
  }
  jaw(X) { X.J = X.jaws(); return X.J; }
  // out of the way each of them was swimming, into the pair's
  blend() { const k = ss(0, 4.2, this.t); if (k >= 1) return; const e = this.t * (1 - 0.10 * this.t); for (const [X, w] of [[this.me, this.was.me], [this.other, this.was.other]]) { const P = X.rig.uSpP, U = X.rig.uHd; for (let i = 0; i < 147; i++) P[i] = mix(w.p[i] + w.v[i % 3] * e, P[i], k); for (let a = 0; a < 3; a++) U[a] = mix(w.up[a], U[a], k); const l = hyp(...U) || 1; for (let a = 0; a < 3; a++) U[a] /= l; X.finish(0); } }
  // into the simulation's own shark
  write(dt) { this.prev = write(this.S, this.me, this.prev, dt); }
  // it is over: she swims by herself again, from where she is and as fast as she goes
  end() {
    const u = key(WAY.pace, LASTS); free(this.S, this.me, this.psi, u); this.other.loose(u);
  }
}
// a body that is led (White) becomes the simulation's own shark. q: where its line was a moment ago. Returns where it is now
export function write(S, me, q, dt) {
  const sp = S.sp, { uSpP: P, uSpT: T } = me.rig; for (let i = 0; i < 147; i++) { sp.v[i] = q && dt > 1e-5 ? clamp((P[i] - q[i]) / dt, -9, 9) : 0; sp.p[i] = P[i]; sp.t[i] = T[i]; } const g = me.frame(0.30), b = S.b; S.st = { p: me.frame(0.42).c, v: [sp.v[60], sp.v[61], sp.v[62]], f: g.f, U: hyp(sp.v[60], sp.v[61], sp.v[62]), up: g.u }; b.q.set(quat(g.f, g.u, g.r)); b.r.set([P[30], P[31], P[32]]); b.Rm = b.rot(); return Float64Array.from(P);
}
// and is given back to itself where it is: y which way it faces, tilt how far nose up, u how fast
export function free(S, me, y, u, tilt = 0) { const b = S.b, at = [...me.rig.uSpP.slice(60, 63)], cy = cos(y / 2), sy = -sin(y / 2), cp = cos(tilt / 2), sp = sin(tilt / 2); S.led = null; b.reset(at[0], at[1], at[2], u); b.q.set([sy * sp, sy * cp, cy * sp, cy * cp]); S.n.reset(); S.st = b.state(); b.spine(49, S.sp); const d = [0, 1, 2].map(i => at[i] - S.sp.p[60 + i]); for (let i = 0; i < 3; i++) b.r[i] += d[i]; S.st = b.state(); b.spine(49, S.sp); S.wayT = 0; S.biteT = 0; }
// a turn that lays the body's own axes, forward, up and right, along these
const quat = (f, u, r) => { const m00 = f[0], m10 = f[1], m20 = f[2], m01 = u[0], m11 = u[1], m21 = u[2], m02 = r[0], m12 = r[1], m22 = r[2], t = m00 + m11 + m22; let x, y, z, w; if (t > 0) { const s = sqrt(t + 1) * 2; w = s / 4; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; } else if (m00 > m11 && m00 > m22) { const s = sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / s; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; } else if (m11 > m22) { const s = sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / s; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; } else { const s = sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; } return [x, y, z, w]; };
