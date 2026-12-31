// What the sea brings. While the gate stands open the tide pushes something in through the pipe now and then. It comes up out of the deep like a cork and floats about.
//   barrel   with a rope on it. She takes the rope in her mouth and pulls it along and under, and when she lets go it shoots up
//   crate    of bath ducks. A few knocks, hers or yours, and it comes apart. The ducks go where the water goes
//   bottle   with a letter in it
// All of them float as bodies with weight, lift and drag, moved by the same water as everything else. What comes when, and what the letters say: drift.js.
import { DIM } from './dim.js';
const { A, H } = DIM, RHO = 1025, { min, max, abs, sqrt, exp, sin, cos, cbrt } = Math, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// turn a vector by a quaternion
export const turn = (q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
export const NODES = 12;                                                        // points along the rope
// L: how long a duck is. The crate is as big as it is, the barrel and its rope are cut to her size
export const DUCKS = 20, DUCK = 0.20, CRATE = [0.47, 0.30, 0.33];

export class Flotsam {
  constructor(T) { this.T = T; this.clear(); }
  get S() { return this.T.sim; }
  clear() { this.barrel = this.crate = this.bottle = null; this.ducks = []; this.planks = []; this.had = null; }
  get all() { return [this.barrel, this.crate, this.bottle].filter(Boolean); }
  // ---------------- putting something in ----------------
  // a body of n points, each carrying its share of the lift and the drag
  body(k, p, pts, o) { return { k, p: [...p], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 0, 0], pts, t: 0, hits: 0, me: o.m, sub: 1, quiet: 0, air: false, own: this.T.r(), ...o }; }
  // the barrel has some water in it, more of it for a small shark, so that she can get it under
  roll(p, TL = this.S.P.TL) { const r = 0.050 * TL, h = 0.078 * TL, V = Math.PI * r * r * 2 * h, full = 0.66 - 0.46 * ss(1.4, 4, TL), b = this.barrel = this.body('barrel', p, [-0.62, 0, 0.62].map(x => [x * h, 0, 0, r]), { r, h, V, m: full * RHO * V, I: full * RHO * V * (h * h / 3 + r * r / 4) + 0.10 * RHO * V * h * h, A: 2.6 * r * h, cd: 0.62, lin: 0.5, L: 2 * h, long: 1.25 * TL }); b.q = this.lie(); b.rope = new Float64Array(NODES * 3); b.old = new Float64Array(NODES * 3); this.coil(b); return b; }
  pack(p) { const [a, c, d] = CRATE, V = 0.24, m = 0.44 * RHO * V, pts = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([x * a * 0.80, y * c * 0.55 + 0.10, z * d * 0.75, 0.19]); const b = this.crate = this.body('crate', p, pts, { V, m, I: m * (a * a + d * d) / 3 * 1.6, A: 0.62, cd: 1.0, lin: 0.9, r: 0.42, L: 2 * a, left: 3 }); b.q = this.lie(); return b; }
  cork(p) { const b = this.bottle = { k: 'bottle', p: [...p], v: [0, 0, 0], u: [0.5, 0.8, 0.1], f: [1, 0, 0], a: this.T.r() * 6.283, t: 0, L: 0.40, r: 0.055, own: this.T.r(), tilt: 0.75, high: 0.02, quiet: 0 }; return b; }
  lie() { const a = this.T.r() * 3.14; return [0, sin(a), 0, cos(a)]; }
  duck(p, v = [0, 0, 0]) { const r = this.T.r, b = { k: 'duck', p: [...p], v: [...v], u: [0, 1, 0], f: [1, 0, 0], a: r() * 6.283, spin: 0, t: 0, L: DUCK * (0.92 + 0.16 * r()), r: 0.40 * DUCK, own: r(), tilt: 0, high: 0.05, quiet: 0 }; this.ducks.push(b); return b; }
  // a flock of them, all over the place, as if they had been about for a while
  flock(n, x, z, wide = 9) { for (let i = 0; i < n; i++) { let q = null; for (let t = 0; t < 30 && !q; t++) { const a = this.T.r() * 6.283, d = wide * sqrt(this.T.r()) + 0.4, X = clamp(x + cos(a) * d, -A + 2, A - 2), Z = clamp(z + sin(a) * d, -A + 2, A - 2); if (!this.dry(X, Z, 1)) q = [X, Z]; } if (q) this.duck([q[0], this.T.y(q[0], q[1]), q[1]]); } }
  dry(x, z, r) { const R = this.S.rock; return !!R && R.d(x, 0, z) < r; }
  // ---------------- a stiff thing afloat ----------------
  stiff(b, dt) {
    const T = this.T, g = this.S.gw, n = b.pts.length, Vi = b.V / n, fl = T.flow(b.p), F = [0, 0, 0], Q = [0, 0, 0]; let C = 0, sub = 0, top = -9; b.t += dt; b.quiet -= dt;
    for (const pt of b.pts) {
      const r = turn(b.q, pt), x = b.p[0] + r[0], y = b.p[1] + r[1], z = b.p[2] + r[2], lv = T.y(x, z), t = clamp((lv - y + pt[3]) / (2 * pt[3]), 0, 1), s = t * t * (3 - 2 * t); top = max(top, lv); if (s <= 0) continue; sub += s / n;
      const vr = cross(b.w, r), d = [fl[0] - b.v[0] - vr[0], fl[1] - b.v[1] - vr[1], fl[2] - b.v[2] - vr[2]], c = (0.5 * RHO * b.cd * b.A / n * hyp(...d) + RHO * Vi * b.lin) * s, f = [0, 1, 2].map(i => -RHO * Vi * s * g[i] + c * d[i]), q = cross(r, f); for (let i = 0; i < 3; i++) { F[i] += f[i]; Q[i] += q[i]; } C += c;
    }
    const me = b.me = b.m + 0.5 * RHO * b.V * sub, was = b.sub, up = b.v[1]; b.sub = sub; b.lv = top; for (let i = 0; i < 3; i++) { b.v[i] += (b.m * g[i] + F[i]) / (me + C * dt) * dt; b.w[i] = (b.w[i] + Q[i] / (b.I * (1 + sub) + C * b.L * b.L * 0.08 * dt) * dt) * exp(-dt * (0.2 + 0.9 * sub)); b.p[i] += b.v[i] * dt; } this.spin(b, dt);
    if (sub > 0.97) { b.deep = max(b.deep ?? 0, top - b.p[1]); } else if (was > 0.6 && sub < 0.6 && up > 0.9 && b.quiet <= 0) { b.quiet = 0.8; T.say('pop', { p: [b.p[0], top, b.p[2]], v: up, from: b.deep ?? 0, thing: b.k, size: b.L }); b.deep = 0; }
    if (sub < 0.02) b.air = true; else if (b.air && sub > 0.05) { b.air = false; if (b.v[1] < -0.8) T.say('plop', { p: [b.p[0], top, b.p[2]], v: b.v[1], kg: 0.6 + 9 * b.r ** 2, drift: true }); }
    this.edges(b); this.knock(b, dt);
  }
  spin(b, dt) { const [x, y, z, w] = b.q, [a, c, d] = b.w.map(v => v * dt / 2), q = [x + w * a + c * z - d * y, y + w * c + d * x - a * z, z + w * d + a * y - c * x, w - a * x - c * y - d * z], l = hyp(...q); b.q = q.map(v => v / l); }
  // glass, rock and raft
  edges(b) {
    const p = b.p, v = b.v, S = this.S, m = A - 1.1 * b.r; for (const i of [0, 2]) if (abs(p[i]) > m) { p[i] = Math.sign(p[i]) * m; if (v[i] * p[i] > 0) v[i] *= -0.35; } if (p[1] < -H + b.r) { p[1] = -H + b.r; v[1] = max(0, v[1]); }
    if (S.rock && p[1] < 5) { const d = S.rock.d(p[0], p[1], p[2]); if (d < b.r) { const n = S.rock.grad(p[0], p[1], p[2], this.n_ ??= [0, 1, 0]), k = b.r - d, u = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; for (let i = 0; i < 3; i++) { p[i] += n[i] * k; if (u < 0) v[i] -= 1.3 * u * n[i]; } } }
    const h = S.hunt; if (!h.bare) h.hull.fend(p, v, b.r, 0.45); S.buoy?.fend(p, v, b.r);
  }
  // she runs into it, or it into her: momentum passes between them at the place where they touch
  knock(b, dt) {
    const S = this.S, st = S.st; if (hyp(b.p[0] - st.p[0], b.p[1] - st.p[1], b.p[2] - st.p[2]) > S.P.TL * 0.8 + b.L) return; let hard = 0;
    for (const pt of b.pts) { const r = turn(b.q, pt), P = [b.p[0] + r[0], b.p[1] + r[1], b.p[2] + r[2]], c = S.near(P, pt[3]); if (c.gap > 0) continue; const n = c.n, vr = cross(b.w, r), u = [0, 1, 2].map(i => b.v[i] + vr[i] - c.v[i]), vn = max(-4, dot(u, n)); for (let i = 0; i < 3; i++) b.p[i] -= n[i] * c.gap * 0.6; if (vn >= 0) continue; const a = cross(r, n), M = S.b.mass * 0.45, J = -1.3 * vn / (1 / b.me + dot(a, a) / b.I + 1 / M); for (let i = 0; i < 3; i++) { b.v[i] += J / b.me * n[i]; b.w[i] += J / b.I * a[i] * 0.6; } const k = S.b.inv(n.map(x => -x * J / S.b.mass)); for (let i = 0; i < 3; i++) S.b.V[i] += k[i]; hard = max(hard, -vn); }
    if (hard > 0.12 && b.quiet <= 0) { b.quiet = 0.5; b.hits++; this.T.say('bonk', { v: 0.7 + hard, p: [...b.p], thing: b.k }); if (b.k === 'crate' && hard > 0.28) this.crack(0.6 + 0.5 * hard, hard); } void dt;
  }
  // ---------------- the crate ----------------
  crack(k = 1, hard = 0.4) { const b = this.crate; if (!b) return; b.left -= hard > 1 ? 9 : k; b.jolt = 1; this.T.say('creak', { p: [...b.p], v: k }); if (b.left <= 0) this.burst(hard); }
  burst(hard = 0.4) { const b = this.crate, r = this.T.r; this.crate = null; const up = 0.3 + 1.05 * min(hard, 4), V = b.v.map(v => 0.6 * v); for (let i = 0; i < DUCKS; i++) { const q = turn(b.q, [(r() * 2 - 1) * CRATE[0] * 0.8, (r() * 2 - 1) * CRATE[1] * 0.7, (r() * 2 - 1) * CRATE[2] * 0.8]), a = r() * 6.283, s = 0.5 + 1.1 * r(); this.duck([b.p[0] + q[0], b.p[1] + q[1], b.p[2] + q[2]], [V[0] + cos(a) * s, max(0, V[1]) + up * (0.35 + 0.9 * r()), V[2] + sin(a) * s]); } for (let i = 0; i < 14; i++) { const side = i % 3, q = turn(b.q, [(r() * 2 - 1) * CRATE[0] * 0.3, (r() * 2 - 1) * CRATE[1], (r() * 2 - 1) * CRATE[2]]), a = r() * 6.283; this.planks.push({ p: [b.p[0] + q[0], b.p[1] + q[1], b.p[2] + q[2]], v: [V[0] + cos(a) * (0.4 + 1.4 * r()), max(0, V[1]) + up * (0.2 + 0.8 * r()), V[2] + sin(a) * (0.4 + 1.4 * r())], a: r() * 6.283, w: (r() - 0.5) * 3, u: nrm([r() - 0.5, 0.6 + r(), r() - 0.5]), t: 0, own: r(), L: side ? 0.94 : 0.62, soak: 60 + 90 * r() }); } this.had = { p: [...b.p], t: this.T.time }; this.T.say('burst', { p: [...b.p], n: DUCKS, v: hard }); }
  // a loose board: it settles flat on the water, soaks for a minute or two, and goes down
  plank(b, dt) { b.t += dt; const T = this.T, y = T.y(b.p[0], b.p[2]), w = T.flow(b.p), wet = b.p[1] < y + 0.03, k = min(1, dt * (wet ? 1.8 : 0)), sink = b.t > b.soak ? 0.16 + 0.10 * b.own : 0; if (!wet) b.v[1] += this.S.gw[1] * dt; for (const i of [0, 2]) b.v[i] += (w[i] - b.v[i]) * k; if (wet) b.v[1] += ((sink ? -sink : clamp((y - b.p[1]) * 9, -1.2, 1.2)) - b.v[1]) * min(1, dt * 6); for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; b.a += b.w * dt; b.w *= exp(-dt * (wet ? 0.8 : 0)); const m = sink ? [0.35 * sin(b.t * 0.7 + b.own * 6), 1, 0.35 * cos(b.t * 0.5)] : [0, 1, 0]; for (let i = 0; i < 3; i++) b.u[i] += (m[i] - b.u[i]) * min(1, dt * (wet ? 2.5 : 0)); for (const i of [0, 2]) b.p[i] = clamp(b.p[i], -A + 0.6, A - 0.6); const R = this.S.rock; if (R && R.d(...b.p) < 0.05) return b.t < b.soak || b.p[1] > -1; return b.p[1] > -34; }
  // ---------------- small things that bob ----------------
  // a duck or a bottle: too small to feel the shape of a wave, so it stands on the water and leans as the water leans
  bob(b, dt, i = 0) {
    const T = this.T, S = this.S, p = b.p, v = b.v, y = T.y(p[0], p[2]), t = clamp((y - p[1] + b.r) / (2 * b.r), 0, 1), s = t * t * (3 - 2 * t); b.t += dt; b.quiet -= dt; if (b.held) return;
    if (s > 0) { const w = T.flow(p), k = min(1, dt * 2.6 * s); for (const j of [0, 2]) v[j] += (w[j] + (j ? 0.012 : 0.020) - v[j]) * k; const rise = p[1] < y - 0.6 ? 1.15 : clamp((y + b.high * b.L - p[1]) * 11, -1.6, 1.6 + abs(b.rise ?? 0)); v[1] += (rise + this.dy(b, y, dt) - v[1]) * min(1, dt * (p[1] < y - 0.6 && abs(b.rise ?? 0) < 1 ? 2.2 : 9 + 5 * abs(b.rise ?? 0))); if (b.air) { b.air = false; if (v[1] < -0.7) T.say('plip', { p: [p[0], y, p[2]], v: -v[1] }); } } else { v[1] += S.gw[1] * dt; b.air = true; b.y0 = undefined; }
    for (let j = 0; j < 3; j++) p[j] += v[j] * dt;
    // which way is up for it: the slope of the water, looked up a few times a second
    if ((b.sl = (b.sl ?? i * 0.013) - dt) < 0) { b.sl = 0.09; const e = 0.35, gx = (T.y(p[0] + e, p[2]) - y) / e, gz = (T.y(p[0], p[2] + e) - y) / e; b.n = nrm([-gx, 1, -gz]); } const n = b.n ?? [0, 1, 0], lean = b.tilt, wob = 0.05 * sin(b.t * 2.3 + b.own * 9), c = cos(b.a), z = sin(b.a), to = nrm([n[0] + lean * c + wob * z, n[1], n[2] + lean * z - wob * c]), g = min(1, dt * (s > 0 ? 7 : 1)); for (let j = 0; j < 3; j++) b.u[j] += (to[j] - b.u[j]) * g; b.u = nrm(b.u);
    b.spin = (b.spin ?? 0) * exp(-dt * 0.7) + (T.r() - 0.5) * dt * 1.6; b.a += b.spin * dt; b.f = [cos(b.a), 0, sin(b.a)];
    // her body shoves it aside
    if (hyp(p[0] - S.st.p[0], p[1] - S.st.p[1], p[2] - S.st.p[2]) < S.P.TL * 0.75 + 0.3) { const c0 = S.near(p, b.r); if (c0.gap < 0) { for (let j = 0; j < 3; j++) { p[j] -= c0.n[j] * c0.gap; v[j] += (c0.v[j] * 0.8 + c0.n[j] * 0.3 - v[j]) * 0.5; } b.spin += (T.r() - 0.5) * 4; if (b.quiet <= 0) { b.quiet = 1.2; if (b.k === 'bottle') T.say('clink', { p: [...p] }); } } }
    const m = A - b.L; for (const j of [0, 2]) if (abs(p[j]) > m) { p[j] = Math.sign(p[j]) * m; v[j] *= -0.4; } const R = S.rock; if (R && p[1] < 2) { const d = R.d(p[0], p[1], p[2]), r = 0.55 * b.L; if (d < r) { const q = R.grad(p[0], p[1], p[2], this.n_ ??= [0, 1, 0]); for (let j = 0; j < 3; j++) p[j] += q[j] * (r - d) * min(1, dt * 12); } }
  }
  // how fast the water under it goes up and down, so that it rides a wave and does not lag behind it
  dy(b, y, dt) { const d = b.y0 === undefined ? 0 : clamp((y - b.y0) / max(dt, 1e-3), -12, 12); b.y0 = y; b.rise = (b.rise ?? 0) + (d - (b.rise ?? 0)) * min(1, dt * 22); return b.rise; }
  // ---------------- the rope ----------------
  eye(b) { const r = turn(b.q, [b.h, 0, 0]); return [b.p[0] + r[0], b.p[1] + r[1], b.p[2] + r[2]]; }
  coil(b) { const e = this.eye(b); for (let i = 0; i < NODES; i++) { const k = i * 3; b.rope[k] = b.old[k] = e[0]; b.rope[k + 1] = b.old[k + 1] = e[1] - i / (NODES - 1) * b.long * 0.5; b.rope[k + 2] = b.old[k + 2] = e[2]; } }
  get end() { const b = this.barrel, k = (NODES - 1) * 3; return b && [b.rope[k], b.rope[k + 1], b.rope[k + 2]]; }
  // a chain of points: heavier than water by a little, dragged by it, tied to the barrel at one end and to her teeth at the other
  chain(b, dt) {
    const { rope: p, old: o } = b, seg = b.long / (NODES - 1), e = this.eye(b), w = this.T.flow([p[18], min(-0.2, p[19]), p[20]]), k = exp(-dt * 2.6), M = b.held ? this.teeth(b) : null, S = this.S, she = hyp(p[33] - S.st.p[0], p[34] - S.st.p[1], p[35] - S.st.p[2]) < 0.9 * S.P.TL;
    for (let i = 1; i < NODES; i++) { const q = i * 3, wet = p[q + 1] < (b.lv ?? 0); for (let a = 0; a < 3; a++) { const f = wet ? w[a] + (a === 1 ? -0.42 : 0) : 0, v = (p[q + a] - o[q + a]) / dt, u = wet ? f + (v - f) * k : v + (a === 1 ? this.S.gw[1] * dt : 0); o[q + a] = p[q + a]; p[q + a] += clamp(u, -14, 14) * dt; } }
    for (let it = 0; it < 14; it++) { for (let a = 0; a < 3; a++) { p[a] = e[a]; if (M) p[(NODES - 1) * 3 + a] = M[a]; } for (let i = 1; i < NODES; i++) { const a = (i - 1) * 3, c = i * 3, dx = p[c] - p[a], dy = p[c + 1] - p[a + 1], dz = p[c + 2] - p[a + 2], l = hyp(dx, dy, dz) || 1e-6; if (l < seg && it > 2) continue; const m = (l - seg) / l * (l < seg ? 0.06 : 1), A_ = i === 1 ? 0 : M && i === NODES - 1 ? 1 : 0.5, B = 1 - A_; p[a] += dx * m * A_; p[a + 1] += dy * m * A_; p[a + 2] += dz * m * A_; p[c] -= dx * m * B; p[c + 1] -= dy * m * B; p[c + 2] -= dz * m * B; }
      if (it === 4) for (let i = 1; i < NODES - 1; i++) { const q = i * 3; for (let a = 0; a < 3; a++) p[q + a] += ((p[q - 3 + a] + p[q + 3 + a]) / 2 - p[q + a]) * 0.30; }          // stiff enough to lie in curves
      if (she && (it === 6 || it === 12)) for (let i = NODES - 1 - (M ? 1 : 0); i > NODES - 7; i--) { const q = i * 3, c = S.near([p[q], p[q + 1], p[q + 2]], 0.02 * S.P.TL); if (c.gap < 0) for (let a = 0; a < 3; a++) p[q + a] -= c.n[a] * c.gap; } }          // and over her back, not through it
    for (let a = 0; a < 3; a++) { o[a] = p[a] = e[a]; if (M) o[(NODES - 1) * 3 + a] = p[(NODES - 1) * 3 + a] = M[a]; }
  }
  // where the rope comes out from between her teeth: the corner of her mouth on the side that it pulls to
  teeth(b) { const S = this.S, M = S.maw(), R = S.b.Rm, r = [R[2], R[5], R[8]], e = b.p, s = Math.sign((e[0] - M[0]) * r[0] + (e[1] - M[1]) * r[1] + (e[2] - M[2]) * r[2]) || 1, k = b.lip = (b.lip ?? 0) + (s - (b.lip ?? 0)) * 0.08; return M.map((v, i) => v + r[i] * k * 0.046 * S.P.TL - R[i * 3] * 0.012 * S.P.TL); }
  hold() { const b = this.barrel; if (!b) return; b.held = 1e-6; b.pull = b.most = 0; b.deep = 0; b.lip = 0; b.m0 = [...this.S.maw()]; this.T.say('grip', { p: [...b.p] }); }
  loose(slip = false) { const b = this.barrel; if (!b?.held) return; b.held = 0; b.pull = 0; b.free = this.T.time; this.T.say('letgo', { p: [...b.p], deep: max(0, (b.lv ?? 0) - b.p[1]), slip }); }
  // the rope goes taut: a pull along it that keeps the two from parting any further, hers on the barrel and the barrel's on her
  haul(b, dt) {
    const S = this.S, M = S.maw(), e = this.eye(b), vM = M.map((v, i) => clamp((v - b.m0[i]) / dt, -14, 14)); b.m0 = [...M]; b.held += dt; const d = [M[0] - e[0], M[1] - e[1], M[2] - e[2]], D = hyp(...d) || 1e-6, L = b.long * 0.985; if (D < L) { b.pull *= exp(-dt * 6); return; }
    const n = d.map(v => v / D), r = [e[0] - b.p[0], e[1] - b.p[1], e[2] - b.p[2]], a = cross(r, n), vb = cross(b.w, r), gap = dot([vM[0] - b.v[0] - vb[0], vM[1] - b.v[1] - vb[1], vM[2] - b.v[2] - vb[2]], n) + min(2.5, (D - L) * 0.12 / dt), J = max(0, gap / (1 / b.me + dot(a, a) / (b.I * (1 + b.sub)) + 1 / S.b.mass)); for (let i = 0; i < 3; i++) { b.v[i] += J / b.me * n[i]; b.w[i] += J / (b.I * (1 + b.sub)) * a[i]; } const k = S.b.inv(n.map(x => -x * J / S.b.mass)); for (let i = 0; i < 3; i++) S.b.V[i] += k[i];
    b.pull += (J / dt - b.pull) * min(1, dt * 5); b.most = max(b.most, b.pull); if (D > b.long * 1.6) this.loose(true);
  }
  // ---------------- one step ----------------
  step(dt) {
    const b = this.barrel; if (b) { if (b.held) this.haul(b, dt); this.stiff(b, dt); this.chain(b, dt); } if (this.crate) { this.stiff(this.crate, dt); if (this.crate) this.crate.jolt = (this.crate.jolt ?? 0) * exp(-dt * 7); } if (this.bottle) this.bob(this.bottle, dt); for (let i = 0; i < this.ducks.length; i++) { const d = this.ducks[i]; if (d.held) this.taste(d, dt); this.bob(d, dt, i); } if (this.planks.length) this.planks = this.planks.filter(q => this.plank(q, dt));
  }
  // in her mouth, crosswise, and her jaw propped open on it
  taste(d, dt) { const S = this.S, M = S.maw(), R = S.b.Rm; d.held += dt; S.prop = clamp(Math.atan(0.13 * d.L / (0.055 * S.P.TL)) * 57, 5, 26); for (let i = 0; i < 3; i++) { d.p[i] = M[i] + R[i * 3] * 0.05 * d.L; d.u[i] = R[1 + i * 3]; d.f[i] = R[2 + i * 3]; } d.a = Math.atan2(d.f[2], d.f[0]); d.y0 = undefined; if (d.held > 6) d.held = 0; }
  // you give it a push
  shove(b, d) { const l = hyp(d[0], d[2]) || 1; if (b.k === 'crate') { const J = 0.9; b.v[0] += d[0] / l * J; b.v[2] += d[2] / l * J; b.v[1] -= 0.5; b.w[0] += (this.T.r() - 0.5) * 2; b.w[2] += (this.T.r() - 0.5) * 2; this.crack(1.05); return; } if (b.k === 'barrel') { b.v[0] += d[0] / l * 2.2; b.v[2] += d[2] / l * 2.2; b.v[1] -= 1.6; b.w[1] += (this.T.r() - 0.5) * 5; this.T.say('bonk', { v: 1.3, p: [...b.p], thing: 'barrel' }); return; } b.v[0] += d[0] / l * 0.8; b.v[2] += d[2] / l * 0.8; b.v[1] += 1.3; b.air = false; b.spin += 6 * (this.T.r() - 0.5); this.T.say('squeak', { p: [...b.p], v: 0.8 }); }
}

// ---------------- what she makes of them ----------------
// m: her mind (pet.js), which asks this for a way to go while she is busy with one of them
export function busy(m, dt) {
  const S = m.sim, st = S.st, p = st.p, f = st.f, U = st.U, TL = m.TL, D = m.toys.drift, P = m.pet, out = m.out, r = m.r, k = m.st, hl = hyp(f[0], f[2]) || 1, side = () => { m.side = r() < 0.5 ? -1 : 1; };
  // on and away, toward the depth y. True after so many seconds
  const away = (y, e, secs) => { m.g += dt; out.to = [p[0] + f[0] / hl * 9, p[1] + clamp((y - p[1]) / TL, -0.8, 0.8) * 7, p[2] + f[2] / hl * 9]; out.e = e; return m.g > secs; };
  // something that floats is come up to along a gentle slope: how deep to aim, for a thing at the depth y, from this far off
  const slope = (b, y) => { const w = hyp(b.p[0] - p[0], b.p[2] - p[2]) / TL; return y - 0.34 * TL * ss(0.55, 2.0, w); };
  // a nudge or a rush from below: the bigger she is, the more likely the second
  const again = b => { m.ph = r() < 0.25 + 0.6 * ss(1.4, 3, TL) ? 'rush' : 'nose'; m.g = 0; m.h0 = b.hits; m.past = 0; m.pn = null; side(); };
  // up to it, and once round it, at a respectful distance. True when she has seen enough
  const size = (b, laps) => { const near = hyp(p[0] - b.p[0], p[2] - b.p[2]); if (!m.ph) { m.make([b.p[0], -1.1 * TL, b.p[2]], 0.40 + 0.2 * P.novel(k)); if (near < 2.7 * TL + b.L) { m.ph = 'look'; m.g = 0; side(); } return false; } m.round([b.p[0], b.p[2]], 1.45 * TL + 0.4 * b.L, -0.75 * TL, 0.16, m.side); if (near < 3 * TL) m.g += dt * U / (1.45 * TL * 6.283); return m.g > laps || m.t > 45; };
  if (k === 'crate') {
    const b = D.crate; if (!b) { m.idle(); return out; } if (P.novel(k) < 0.14 || m.t > 200) return m.tire(k); if (hyp(p[0] - b.p[0], p[2] - b.p[2]) < 5 * TL) P.play(k, dt, 0.8);
    if (!m.ph || m.ph === 'look') { if (size(b, m.done.crate ? 0.3 : 1)) { m.done.crate = true; again(b); } }
    else if (m.ph === 'nose') { m.g += dt; const w = 0.40 + 0.3 * P.novel(k); m.make([b.p[0] + b.v[0] * 0.3, slope(b, b.p[1] - 0.16), b.p[2] + b.v[2] * 0.3], w, { free: true, tight: 1, steep: 1.1, reach: 2.4 }); if (b.hits !== m.h0 || m.g > 15) { if (b.hits !== m.h0) P.thrill(0.05); m.ph = 'off'; m.g = 0; } }
    else if (m.ph === 'rush') { const over = m.spring([b.p[0], b.p[1] - 0.1, b.p[2]], b.v, dt); if (m.pn === 'rise' && m.d < 0.5 * TL && !S.biteT) S.biteT = 1e-6; if (over) { m.ph = 'off'; m.g = 0; P.thrill(0.08); } }          // from far below, and through it
    else if (away(-1.3 * TL, 0.22, 5) || hyp(p[0] - b.p[0], p[2] - b.p[2]) > 2.8 * TL) again(b); return out;
  }
  if (k === 'barrel') {
    const b = D.barrel; if (!b) { m.idle(); return out; } if (P.novel(k) < 0.24 && !b.held || m.t > 240) { D.loose(); return m.tire(k); } if (hyp(p[0] - b.p[0], p[2] - b.p[2]) < 6 * TL) P.play(k, dt, b.held ? 1.3 : 0.7); const E = D.end;
    if (!m.ph || m.ph === 'look') { if (size(b, m.done.barrel ? 0.25 : 0.8)) { m.done.barrel = true; m.ph = 'rope'; m.g = 0; m.past = 0; } }
    else if (m.ph === 'rope') { m.g += dt; const d = m.make(E, 0.32, { free: true, tight: 1, steep: 1.1, reach: 2.4 }); m.snap(d); if (d < m.reach() * 1.25 && m.ahead > 0) { if (!S.biteT) S.biteT = 1e-6; D.hold(); m.ph = 'pull'; m.g = 0; m.way = course(m); m.T = 9 + 7 * r(); m.dn = 0; P.thrill(0.10); } else if (m.g > 26) { m.ph = 'off'; m.g = 0; } }
    else if (m.ph === 'pull') { m.g += dt; const w = m.way, deep = -w.deep, c = Math.atan2(f[2], f[0]), q = m.g < m.T * 0.35 ? -0.16 : clamp((deep - p[1]) / (1.6 * TL), -0.62, 0.25); out.to = [p[0] + cos(w.a) * 9, p[1] + q * 9, p[2] + sin(w.a) * 9]; out.e = 1; out.burst = m.g < m.T * 0.75; out.steep = 1.0; out.tight = 0; if (S.rock) { const L = 2.2 * TL + 2, X = p[0] + cos(c) * L, Z = p[2] + sin(c) * L; if (S.rock.d(X, p[1] + f[1] * L, Z) < 0.8 * TL || max(abs(X), abs(Z)) > A - 2) { m.way = course(m); m.dn++; } } if (!b.held || m.g > m.T || m.dn > 4) { D.loose(!b.held); m.ph = 'off'; m.g = 0; P.thrill(0.08); } }
    else if (away(-1.5 * TL, 0.24, 4.5)) { m.ph = r() < 0.55 ? 'look' : 'rope'; m.g = 0; m.past = 0; side(); } return out;
  }
  // ducks: she takes one, finds out what it is, and lets go of it again
  { let b = m.o; if (!D.ducks.length) { m.idle(); return out; } if ((P.novel(k) < 0.24 || m.t > 150) && !(b?.held)) return m.tire(k);
    if (m.ph === 'taste') { m.g += dt; if (TL > 2.4 && st.v[1] > 0.4 && S.b.sub[4] > 0.3) { const V = hyp(...st.v); out.to = p.map((x, i) => x + st.v[i] / V * 9); out.e = 1; out.burst = out.free = true; out.steep = 1.6; } else away(-0.7 * TL, 0.2, 9); if (!b.held || m.g > m.T) { if (b.held) { b.held = 0; b.v = [0, 1, 2].map(i => st.v[i] * 0.9 + S.b.Rm[i * 3] * 0.7); b.quiet = 2; m.toys.say('squeak', { p: [...b.p], v: 1.2, out: true }); } m.ph = 'off'; m.g = 0; } return out; }
    if (m.ph === 'off') { if (away(-0.6 * TL, 0.2, 3 + 2.5 * m.T)) { m.ph = 0; m.o = null; m.past = 0; } return out; }
    if (!b || !D.ducks.includes(b)) { let bd = 1e9; for (const d of D.ducks) { const l = hyp(d.p[0] - p[0], d.p[2] - p[2]) * (0.7 + 0.6 * r()); if (l < bd) { bd = l; b = d; } } m.o = b; m.g = 0; m.T = 0.7 + 0.8 * r(); }
    const took = () => { b.held = 1e-6; m.ph = 'taste'; m.g = 0; m.pn = null; P.thrill(0.07); m.toys.say('squeak', { p: [...b.p], v: 1.4, took: true }); };
    // a big one does it the way she would take a seal: from far below, and out through the surface with it
    if (TL > 2.4) { if (m.ph !== 'up') { m.ph = 'up'; m.pn = null; m.past = 0; } if (hyp(b.p[0] - p[0], b.p[2] - p[2]) < 7 * TL) P.play(k, dt, 0.5); const over = m.spring([b.p[0], b.p[1] - 0.06, b.p[2]], b.v, dt); if (m.pn === 'rise' && m.d / max(U, 1) < 0.42 && !S.biteT) S.biteT = 1e-6; if (m.pn === 'rise' && hyp(...S.hunt.mouth().map((v, i) => v - b.p[i])) < m.reach() * 1.4) { m.T = 1.4 + r(); took(); P.thrill(0.1); } else if (over) { m.ph = 'off'; m.g = 0; m.o = null; } return out; }
    if (!m.ph) { m.g += dt; if (!m.side) side(); m.round([b.p[0], b.p[2]], 1.7 * TL, -0.36 * TL, 0.26, m.side); if (hyp(b.p[0] - p[0], b.p[2] - p[2]) < 6 * TL) P.play(k, dt, 0.4); if (p[1] > -0.62 * TL && m.g > 3 || m.g > 26) { m.ph = 'go'; m.g = 0; m.past = 0; } return out; }          // up to where they are, and round them
    m.g += dt; const near = hyp(b.p[0] - p[0], b.p[2] - p[2]), d = m.make([b.p[0] + b.v[0] * 0.3, slope(b, b.p[1] - 0.05), b.p[2] + b.v[2] * 0.3], near > 4 * TL ? 0.45 : 0.30, { free: true, tight: 1, steep: 1.1, reach: 2.4 }); if (near < 6 * TL) P.play(k, dt, 0.8); m.snap(d); if (d < m.reach() * 1.1 && m.ahead > 0) took(); else if (m.g > 24) { m.o = null; m.ph = 0; side(); } return out; }
}
// where to pull it: the heading with the most open water ahead, and rather on than back
function course(m) { const S = m.sim, p = S.st.p, f = S.st.f, TL = m.TL, c0 = Math.atan2(f[2], f[0]), R = S.rock; let best = null; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, y = -3.2 * TL; let room = 0; for (let t = 2; t < 16 * TL + 10; t += 2.5) { const x = p[0] + cos(a) * t, z = p[2] + sin(a) * t; if (max(abs(x), abs(z)) > A - 3 || R && min(R.d(x, y, z), R.d(x, p[1], z)) < 1.1 * TL + 0.5) break; room = t; } const s = room + 5 * TL * cos(a - c0) + 2 * m.r(); if (!best || s > best.s) best = { s, a, room }; } best.deep = clamp((2.6 + 1.8 * m.r()) * TL, 3, 16); return best; }
void ss; void cbrt;
