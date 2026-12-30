// A second white shark, and a third: company, pups, a daughter who stays. These are steered, not simulated: the one in the middle of it all swims by muscle and
// water (body.js, nerve.js), the others follow the line their head has drawn, the way a fish in a turn does, with the beat of the tail laid over it.
import { hyp } from './len.js';
import { DIM } from './dim.js';
import { prof } from './body.js';
import { makeJaws } from './jaws.js';
import { plain, coat } from './genes.js';
import META from '../assets/models.js';
const { A, H } = DIM, N = 49, I0 = 14, DS = 1 / 48, TAU = Math.PI * 2, { sin, cos, abs, min, max, sqrt, atan2, asin } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => atan2(sin(a), cos(a));
let SHUT = null;                                           // a mouth at rest, the same for all of them
const still = P => { if (!SHUT) { const J = makeJaws(META.shark, P); for (let i = 0; i < 24; i++) J.step(0, 0.016, 4); SHUT = { L: [...J.L], U: [...J.U], H: [...J.H], hyo: [...J.hyo], hyd: [...J.hyd], ang: [...J.ang] }; } return SHUT; };

export class White {
  constructor(S, { f, ...o } = {}) {
    Object.assign(this, { S, k: 'white', L: 1.4, sex: 'f', g: plain(), p: [0, -10, 0], u: 0.8, girth: 1, roll: 0, ph: Math.random() * TAU, am: 1, sd: 1, belly: 0.25, bear: 0, film: 0, st: 'cruise', t: 0, to: null, own: Math.random(), yaw: 0, pitch: 0, om: 0, rem: 0, J: null, bite: 0, prop: 0 }, o); if (f) { this.yaw = atan2(f[2], f[0]); this.pitch = asin(clamp(f[1], -1, 1)); }
    this.hy = new Float64Array(N).fill(this.yaw); this.hp = new Float64Array(N).fill(this.pitch); this.ay = new Float64Array(N); this.ap = new Float64Array(N); this.c = new Float64Array(N * 3); this.rig = { uSpP: new Float32Array(N * 3), uSpT: new Float32Array(N * 3), uHd: [0, 1, 0], uShrink: 0 }; this.pose(0);
  }
  get f() { const c = cos(this.pitch); return [c * cos(this.yaw), sin(this.pitch), c * sin(this.yaw)]; }
  // what it was born with, and what has happened to it since (journey.js)
  get coat() { const c = coat(this.g); if (this.wounds) c[3] += 10 * this.wounds; return c; }
  // ---------------- how it looks ----------------
  // the line through the body, from the way its head has gone; then the beat
  pose(dt) {
    const { ay, ap, hy, hp, rem } = this, turn = clamp(this.om, -1, 1) * 0.16; for (let i = 0; i < N; i++) { if (i <= I0) { const k = (I0 - i) / I0; ay[i] = this.yaw + turn * k * k; ap[i] = this.pitch; continue; } const d = i - I0 - 0.5, x = d - rem; if (x < 0) { const k = rem > 1e-6 ? d / rem : 1; ay[i] = mix(this.yaw, hy[0], k); ap[i] = mix(this.pitch, hp[0], k); } else { const j = min(N - 2, x | 0), k = x - j; ay[i] = mix(hy[j], hy[j + 1], k); ap[i] = mix(hp[j], hp[j + 1], k); } }
    this.build(I0, this.p, dt);
  }
  // from the angles along it and one place that is known
  build(i0, at, dt) {
    const { c, ay, ap, L, rig, roll } = this, P = rig.uSpP, T = rig.uSpT, ds = L * DS, put = (i, j, s) => { const k = cos(ap[i]) * ds * s; c[i * 3] = c[j * 3] + cos(ay[i]) * k; c[i * 3 + 1] = c[j * 3 + 1] + sin(ap[i]) * ds * s; c[i * 3 + 2] = c[j * 3 + 2] + sin(ay[i]) * k; };
    for (let a = 0; a < 3; a++) c[i0 * 3 + a] = at[a]; for (let i = i0 + 1; i < N; i++) put(i, i - 1, -1); for (let i = i0 - 1; i >= 0; i--) put(i, i + 1, 1); const cr = cos(roll), sr = sin(roll);
    for (let i = 0; i < N; i++) { const s = i * DS, h = this.am * L * (0.020 - 0.065 * s + 0.140 * s * s) * sin(this.ph - TAU * s / 1.08), cy = cos(ay[i]), sy = sin(ay[i]), cp = cos(ap[i]), sp = sin(ap[i]), r = [-sy, 0, cy], u = [-sp * cy, cp, -sp * sy]; for (let a = 0; a < 3; a++) P[i * 3 + a] = c[i * 3 + a] + (r[a] * cr - u[a] * sr) * h; if (i === 10) rig.uHd = [0, 1, 2].map(a => u[a] * cr + r[a] * sr); }
    this.finish(dt);
  }
  finish(dt) {
    const { rig, L } = this, P = rig.uSpP, T = rig.uSpT; for (let i = 0; i < N; i++) { const a = max(0, i - 1) * 3, b = min(N - 1, i + 1) * 3, d = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], l = hyp(...d) || 1; for (let k = 0; k < 3; k++) T[i * 3 + k] = d[k] / l; }
    let J = still(this.S.P); if (this.J) { this.J.step(this.bite, clamp(dt, 0, 0.03), L, this.prop); J = this.J; } const tail = cos(this.ph - TAU / 1.08) * this.am; this.breath = (this.breath ?? 0) + dt * 3.1 * sqrt(4 / max(L, 1.2)); rig.uTL = L; rig.uGirth = this.girth; rig.uJL = J.L; rig.uJU = J.U; rig.uJH = J.H; rig.uJY = J.hyo; rig.uJD = J.hyd; rig.uJA = J.ang; const b = clamp(this.roll, -0.8, 0.8); rig.uPec = [0.05 - 0.10 * b - 0.2 * this.pitch, 0.05 + 0.10 * b - 0.2 * this.pitch]; rig.uPecB = this.tuck ? [this.tuck, this.tuck] : [0.42 - 0.3 * b, 0.42 + 0.3 * b]; rig.uTailF = [-0.13 * tail, 0]; rig.uBreath = sin(this.breath); rig.uBelly = this.belly; rig.uBear = this.bear; this.open = clamp(max(0, -J.ang[0]) / 0.6, 0, 1);
  }
  // a mouth of its own, for one that is going to bite
  jaws() { const J = makeJaws(META.shark, this.S.P); for (let i = 0; i < 24; i++) J.step(0, 0.016, this.L); return J; }
  get mid() { const P = this.rig.uSpP; return [P[60], P[61], P[62]]; }
  // the body at a share s of its length: place, forward, up, right, half its width and its depth
  frame(s) { const { L, girth: g } = this, { uSpP: P, uSpT: T, uHd: h } = this.rig, u = clamp(s, 0, 1) * 48, i = min(47, u | 0), k = u - i, j = i * 3, q = clamp(s, 0, 1), n = v => { const l = hyp(...v) || 1; return v.map(x => x / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], f = n([0, 1, 2].map(a => -mix(T[j + a], T[j + 3 + a], k))), r = n(x(f, h)), y = x(r, f), m = L * (prof.top(q) + prof.bottom(q)) / 2; return { c: [0, 1, 2].map(a => mix(P[j + a], P[j + 3 + a], k) + y[a] * m), f, u: y, r, w: prof.a(q) * L * g, h: L * (prof.top(q) - prof.bottom(q)) / 2 * mix(1, g, 0.5), L }; }
  // ---------------- how it gets about ----------------
  // a step toward a place: round the island, off the rock, the glass and the surface, and clear of whatever is in o.off, each a place and how much room it wants
  go(to, sp, dt, o = {}) {
    const { S, p, L } = this, R = S.rock, f = this.f, n = this.n_ ??= [0, 0, 0]; let d = [to[0] - p[0], to[1] - p[1], to[2] - p[2]]; const D = hyp(...d); if (!o.raw && S.ways && D > 1.2 * L) { if ((this.viaT = (this.viaT ?? 0) - dt) < 0) { this.viaT = 0.7; this.via = S.ways.next(p[0], p[2], to[0], to[2], 0.40 * L + 1.0); } if (this.via) d = [this.via[0] - p[0], d[1] * 0.4, this.via[1] - p[2]]; } else this.via = null;
    const l = hyp(...d) || 1, w = [d[0] / l, clamp(d[1] / l, -0.7, 0.7), d[2] / l], add = (v, k) => { for (let a = 0; a < 3; a++) w[a] += v[a] * k; };
    if (!o.raw && R) { const room = o.room ?? 0.26 * L + 0.9, s0 = R.d(p[0], p[1], p[2]); if (s0 < 1.5 * room) { R.grad(p[0], p[1], p[2], n); add(n, 1.7 * ss(1.5 * room, 0.6 * room, s0)); } for (const q of [0.9, 1.8, 3.0]) { const X = p[0] + f[0] * q * L, Y = p[1] + f[1] * q * L, Z = p[2] + f[2] * q * L; if (max(abs(X), abs(Z)) > A) continue; const s = R.d(X, Y, Z); if (s < room) { R.grad(X, Y, Z, n); const k = 1.7 / sqrt(q) * ss(room, -0.6 * room, s) + 0.25; add(n, k); w[1] += 0.45 * k; } } }
    if (!o.raw) { for (const a of [0, 2]) { const m = A - 1.1 * L - 1, x = p[a] + f[a] * 1.6 * L; if (abs(x) > m) w[a] -= Math.sign(x) * ss(m, A - 0.4 * L, abs(x)) * 2.6; } const top = -(o.top ?? 0.34) * L; if (p[1] > top) w[1] -= 1.3 * ss(top, top + 0.3 * L, p[1]); if (p[1] < -H + 0.5 * L + 1) w[1] += 1.3; }
    for (const [q, r] of o.off ?? []) { const e = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], m = hyp(...e) || 1; if (m < r) add(e.map(v => v / m), 2.2 * (1 - m / r)); }
    const wl = hyp(...w) || 1, dy = wrap(atan2(w[2], w[0]) - this.yaw), steep = o.steep ?? 0.42, wp = clamp(asin(clamp(w[1] / wl, -1, 1)), -steep, steep), most = max(0.22, this.u / ((o.tight ?? 0.72) * L)); this.om += (clamp(dy * 1.7, -most, most) - this.om) * min(1, dt * 2.6); this.yaw += this.om * dt; this.pitch += clamp((wp - this.pitch) * 1.3, -0.6 * most, 0.6 * most) * dt; this.roll += (clamp(this.om * 0.55, -0.6, 0.6) + (o.roll ?? 0) - this.roll) * min(1, dt * 1.8);
    const rush = sp - this.u; this.u += rush * min(1, dt * (rush > 0 ? 0.95 : 0.55)); this.am += (clamp(0.72 + 0.45 * rush + 0.10 * abs(this.om), 0.35, 1.25) - this.am) * min(1, dt * 1.6); this.along(dt); if (!o.raw && R) { const s = R.d(p[0], p[1], p[2]), least = 0.13 * L + 0.05; if (s < least) { R.grad(p[0], p[1], p[2], n); for (let a = 0; a < 3; a++) p[a] += n[a] * (least - s); } } this.pose(dt); return D;
  }
  // on, the way it is going
  along(dt) { const { S, p, L, hy, hp } = this, f = this.f, c = S.water(clamp(p[0], -A, A), max(p[1], -H), clamp(p[2], -A, A), this.w_ ??= [0, 0, 0]); for (let a = 0; a < 3; a++) p[a] += (f[a] * this.u + c[a] * 0.5) * dt; this.ph += TAU * max(0.30 / sqrt(L), this.u / (0.66 * L)) * dt; this.rem += this.u * dt / (L * DS); while (this.rem >= 1) { this.rem -= 1; for (let i = N - 1; i > 0; i--) { hy[i] = hy[i - 1]; hp[i] = hp[i - 1]; } hy[0] = this.yaw; hp[0] = this.pitch; } }
  // along a line that is given, place by place, instead of where it would like to go
  track(q, dt) { if (dt <= 0) return; const { p, L, hy, hp } = this, d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = hyp(...d), v = min(9, l / dt), k = min(1, dt * 7); if (l > 1e-4) { const dy = wrap(atan2(d[2], d[0]) - this.yaw) * k; this.yaw += dy; this.om += (clamp(dy / dt, -2, 2) - this.om) * k; this.pitch += (asin(clamp(d[1] / l, -1, 1)) - this.pitch) * k; } this.roll += (clamp(this.om * 0.55, -0.7, 0.7) - this.roll) * min(1, dt * 2.5); this.u += (v - this.u) * min(1, dt * 4); this.am += (clamp(0.6 + 0.13 * this.u / sqrt(L), 0.5, 1.25) - this.am) * min(1, dt * 2); for (let a = 0; a < 3; a++) p[a] = q[a]; this.ph += TAU * max(0.30 / sqrt(L), this.u / (0.66 * L)) * dt; this.rem += this.u * dt / (L * DS); while (this.rem >= 1) { this.rem -= 1; for (let i = N - 1; i > 0; i--) { hy[i] = hy[i - 1]; hp[i] = hp[i - 1]; } hy[0] = this.yaw; hp[0] = this.pitch; } this.pose(dt); }
  // straightened out from a pose it was put in, so that it can swim on from there
  loose(u) { const { ay, ap, c } = this; this.p = [c[I0 * 3], c[I0 * 3 + 1], c[I0 * 3 + 2]]; this.yaw = ay[I0]; this.pitch = clamp(ap[I0], -0.5, 0.5); this.rem = 0; for (let j = 0; j < N; j++) { const i = min(N - 1, I0 + 1 + j); this.hy[j] = ay[i]; this.hp[j] = ap[i]; } this.om = 0; this.u = u; this.tuck = 0; this.J = null; this.bite = this.prop = 0; }
}

// the claspers of a grown male: two rods behind the pelvic fins, in the same resting frame as the rest of her mesh
export function claspers() {
  const p = [], n = [], c = [], idx = [], R = 12, K = 14; for (const sd of [-1, 1]) { const b = p.length / 3; for (let k = 0; k <= K; k++) { const t = k / K, s = 0.572 + 0.098 * t, y = prof.bottom(0.60) + 0.0045 - 0.0035 * t, z = sd * (0.0125 + 0.0035 * sin(t * 2.6)), r = (0.0062 - 0.0016 * t) * sqrt(max(0, 1 - ((t - 0.86) / 0.14) ** 2 * (t > 0.86 ? 1 : 0))) * (t < 0.12 ? 0.7 + 2.5 * t : 1) + 1e-5; for (let j = 0; j < R; j++) { const a = j / R * TAU; p.push(0.42 - s, y + sin(a) * r * 0.86, z + cos(a) * r); n.push(t > 0.9 ? -0.6 : 0.02, sin(a), cos(a)); c.push(0, 0, t < 0.2 ? 0.45 : 0.85, 1); } } for (let k = 0; k < K; k++) for (let j = 0; j < R; j++) { const a = b + k * R + j, d = b + k * R + (j + 1) % R; idx.push(a, a + R, d, d, a + R, d + R); } }
  return { p: new Float32Array(p), n: new Float32Array(n), c: new Float32Array(c), i: new Uint32Array(idx) };
}
