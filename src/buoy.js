// The bell buoy. It floats over the deep on the far side of the reef: four meters of steel lattice on a round float, a bell in the middle of it and a lamp on top.
// It moves as such a thing does. The water lifts it, a sloping wave tilts it, and the weight on its long foot rights it again, a little late and a little too far, so that it nods. Round the
// bell hang four clappers, each on a hinge of its own. Whenever the tower swings far enough one of them strikes, as hard as it happens to be moving. Nobody rings it.
// The lamp has an eye for the dusk and flashes red then, half a second in every four. A chain goes down from the foot, all the way.
import { hyp } from './len.js';
import { DIM, BUOY } from './dim.js';
import { kit, lathe } from './life.js';
import { pipe, loft } from './shipyard.js';
const { A } = DIM, TAU = Math.PI * 2, { sin, cos, min, max, abs, sqrt, random, PI } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// where it lies; where the block is that holds it, and the other thing down there
const NOBODY = [];
export const SPOT = BUOY.at, HELD = [25.6, -37.4], LID = { at: [23.2, -36.05], R: 1.02 };
export const LAMP = 3.60, TOP = 3.86;
const DECK = 0.46, FOOT = 0.72, HEAD = 0.27, ROOF = 3.30, HANG = 2.12, ARM = 0.585, OUT = 0.405, GAP = 0.10;          // the tower: its foot on the deck, how wide it is there and on top; the clappers: where their hinges are, how long they are, how far out, and how far they hang from the bell, in radians
// a straight tube in several lengths: its distance from the eye is only right at the ends of each
const rod = (K, a, b, r, m, N, n) => pipe(K, Array.from({ length: n + 1 }, (_, i) => [0, 1, 2].map(j => mix(a[j], b[j], i / n))), r, m, N);
const wide = y => mix(FOOT, HEAD, (y - DECK) / (ROOF - DECK));

// ---------------- what it looks like ----------------
// 0 red paint, 1 white paint, 2 zinc on steel, 3 the bell, 4 the lamp, 5 solar cells, 6 black rubber, 7 what has been under water for years, 8 iron, 9 concrete, 10 cast iron that a chain drags over: see buoys() in glsl.js
const M = (i, ao = 1) => [0.8, i / 15, ao, 0], shift = (K, d, f) => { const n = K.p.length; f(); for (let i = n; i < K.p.length; i += 3) for (let j = 0; j < 3; j++) K.p[i + j] += d[j]; };
const leg = (y, sx, sz) => [wide(y) * sx, y, wide(y) * sz], SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]], CORNER = [[1, -1], [1, 1], [-1, 1], [-1, -1]], ring = (y, r, n) => Array.from({ length: n + 1 }, (_, i) => [r * cos(i / n * TAU), y, r * sin(i / n * TAU)]);
export function body(fine = true) {
  const K = kit(), n = fine ? 44 : 20, k = fine ? 8 : 4;
  // the float, its fender, the plate on top with two lids and two eyes to lift it by, and the foot with the weight on it
  lathe(K, [[-0.95, 0], [-0.95, 0.50], [-0.93, 0.62], [-0.72, 1.10], [-0.64, 1.18], [-0.52, 1.22]], M(7, 0.75), 'y', n); lathe(K, [[-0.52, 1.22], [-0.10, 1.22], [0.30, 1.22], [0.37, 1.21], [0.425, 1.165], [0.445, 1.10]], M(0, 0.95), 'y', n); lathe(K, [[0.445, 1.10], [0.460, 0.90], [0.470, 0]], M(0, 0.9), 'y', n); pipe(K, ring(0.12, 1.255, n), 0.060, M(6), k);
  lathe(K, [[-2.85, 0], [-2.85, 0.36], [-2.80, 0.42], [-2.50, 0.42], [-2.45, 0.36], [-2.44, 0.15], [-0.94, 0.15]], M(7, 0.8), 'y', fine ? 22 : 10);
  if (fine) for (const s of [-1, 1]) { shift(K, [0.50 * s, 0, 0], () => lathe(K, [[0.46, 0.20], [0.500, 0.20], [0.506, 0.19], [0.508, 0]], M(2), 'y', 18)); for (let i = 0; i < 8; i++) shift(K, [0.50 * s + 0.165 * cos(i * TAU / 8), 0.505, 0.165 * sin(i * TAU / 8)], () => lathe(K, [[0, 0.014], [0.012, 0.013], [0.016, 0]], M(8), 'y', 6)); pipe(K, Array.from({ length: 9 }, (_, i) => [0.10 * cos(i / 8 * PI), 0.45 + 0.13 * sin(i / 8 * PI), 1.02 * s]), 0.017, M(8), 6); }
  // the tower: four legs, three rings, and struts crosswise in between
  const Y = [1.24, 2.15, 3.02]; for (const [a, b] of CORNER) { rod(K, leg(DECK, a, b), leg(ROOF, a, b), 0.034, M(0), fine ? 8 : 4, fine ? 12 : 2); shift(K, leg(DECK, a, b), () => lathe(K, [[0, 0.085], [0.016, 0.085], [0.018, 0]], M(0), 'y', 10)); }
  for (let i = 0; i < 4; i++) { const [a, b] = CORNER[i], [c, d] = CORNER[(i + 1) % 4]; for (const y of Y) rod(K, leg(y, a, b), leg(y, c, d), y === 2.15 ? 0.030 : 0.023, M(0), fine ? 6 : 3, fine ? 5 : 1); if (fine) for (const [y0, y1] of [[DECK, Y[0]], [Y[0], Y[1]]]) { rod(K, leg(y0 + 0.02, a, b), leg(y1 - 0.02, c, d), 0.013, M(2), 5, 6); rod(K, leg(y0 + 0.02, c, d), leg(y1 - 0.02, a, b), 0.013, M(2), 5, 6); } }
  // plates in the upper third, so that it can be seen from afar and by a radar: this is what makes a triangle of it. On two of them stands its number
  for (const [x, z] of SIDES) {
    const P = (y, s, o) => { const w = wide(y); return [x * (w + o) - z * s * (w - 0.045), y, z * (w + o) + x * s * (w - 0.045)]; }, a = 2.19, b = 2.985; K.quad(P(a, 1, 0.012), P(a, -1, 0.012), P(b, -1, 0.012), P(b, 1, 0.012), M(0)); K.quad(P(a, -1, -0.004), P(a, 1, -0.004), P(b, 1, -0.004), P(b, -1, -0.004), M(0, 0.45)); if (z) figure(K, x, z);
  }
  // the roof with the lamp on it, under a cap; and two panels that feed it
  lathe(K, [[ROOF - 0.03, 0], [ROOF - 0.03, 0.37], [ROOF + 0.01, 0.37], [ROOF + 0.014, 0.30], [ROOF + 0.015, 0.16], [ROOF + 0.11, 0.150], [ROOF + 0.13, 0.115]], M(0), 'y', fine ? 26 : 12); lathe(K, [[ROOF + 0.12, 0.110], [ROOF + 0.17, 0.132], [ROOF + 0.39, 0.132], [ROOF + 0.43, 0.110]], M(4), 'y', fine ? 26 : 10); lathe(K, [[ROOF + 0.42, 0.120], [ROOF + 0.44, 0.150], [ROOF + 0.47, 0.150], [ROOF + 0.52, 0.10], [ROOF + 0.55, 0.03], [TOP, 0]], M(6), 'y', fine ? 24 : 10);
  if (fine) for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4; pipe(K, [[0.150 * cos(a), ROOF + 0.08, 0.150 * sin(a)], [0.150 * cos(a), ROOF + 0.45, 0.150 * sin(a)]], 0.008, M(2), 5); }
  for (const s of [-1, 1]) { const c = [0.56 * s, 3.12, 0], n = [0.72 * s, 0.69, 0], t = [-0.69 * s, 0.72, 0], q = (a, b, o) => [c[0] + t[0] * a * 0.20 + n[0] * o, c[1] + t[1] * a * 0.20 + n[1] * o, b * 0.26], F = [[-1, -1], [1, -1], [1, 1], [-1, 1]], up = s > 0 ? F : [...F].reverse(); K.quad(...up.map(([a, b]) => q(a, b, 0.012)), M(5)); K.quad(...[...up].reverse().map(([a, b]) => q(a, b, -0.012)), M(2, 0.6)); for (let i = 0; i < 4; i++) pipe(K, [q(...F[i], 0), q(...F[(i + 1) % 4], 0)], 0.013, M(2), 5); pipe(K, [[0.30 * s, 3.02, 0], [0.54 * s, 3.09, 0]], 0.016, M(2), 5); }
  // the beam the bell hangs from, the other one across it, the bell
  { const w = wide(2.15); for (const [x, z] of SIDES.slice(0, 2)) pipe(K, [[x * w, 2.15, z * w], [-x * w, 2.15, -z * w]], 0.030, M(0), fine ? 8 : 4); } lathe(K, [[2.02, 0.030], [2.14, 0.030]], M(8), 'y', 10);
  lathe(K, [[1.505, 0.306], [1.520, 0.312], [1.545, 0.306], [1.60, 0.272], [1.69, 0.232], [1.80, 0.203], [1.91, 0.186], [1.985, 0.166], [2.03, 0.125], [2.05, 0.065], [2.055, 0]], M(3), 'y', fine ? 34 : 14); lathe(K, [[1.98, 0], [1.95, 0.10], [1.90, 0.150], [1.78, 0.172], [1.66, 0.205], [1.56, 0.255], [1.505, 0.306]], M(3, 0.25), 'y', fine ? 28 : 12);
  return K;
}
// a white 2, painted on the plate that looks along x, z
function figure(K, x, z) {
  const at = (s, y) => { const w = wide(y) + 0.017; return [x * w + z * s, y, z * w - x * s]; }, L = [], R = 0.105, cy = 2.745, w = 0.027; for (let i = 0; i <= 12; i++) { const a = 2.75 - i / 12 * 3.55; L.push([R * cos(a), cy + R * sin(a)]); } L.push([-0.112, 2.385], [0.125, 2.385]);
  const side = (i, e) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, t = i === 13 ? [0.82, -0.82] : [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return at(L[i][0] + t[0] * w * e, L[i][1] + t[1] * w * e); };
  for (let i = 0; i + 1 < L.length; i++) { const q = [side(i, 1), side(i, -1), side(i + 1, -1), side(i + 1, 1)]; K.quad(...q, M(1)); K.quad(...q.reverse(), M(1)); }
}
// one clapper, hanging from its hinge
export function clapper() { const K = kit(); pipe(K, [[0, 0.02, 0], [0, -ARM + 0.05, 0]], 0.013, M(8), 6); lathe(K, Array.from({ length: 9 }, (_, i) => [-ARM - 0.052 * cos(i / 8 * PI), 0.052 * sin(i / 8 * PI)]), M(8), 'y', 12); pipe(K, [[0, 0.012, -0.03], [0, 0.012, 0.03]], 0.020, M(2), 6); return K; }
// a length of chain, n links up along y. fine 2: links, 1: links from some way off, 0: a dark line
const PITCH = 0.21;
export function chain(n, fine = 2) {
  const K = kit(); if (!fine) { pipe(K, [[0, 0, 0], [0, n * PITCH, 0]], 0.040, M(7, 0.7), 4); return K; }
  const N = fine > 1 ? 14 : 8, a = 0.052, h = 0.075; for (let i = 0; i < n; i++) { const y = (i + 0.5) * PITCH, t = i % 2, P = []; for (let k = 0; k <= N; k++) { const q = k / N * TAU, s = sin(q), w = a * cos(q), v = h * Math.sign(s) * min(1, abs(s) * 6) + a * s; P.push(t ? [0, y + v, w] : [w, y + v, 0]); } pipe(K, P, 0.0205, M(7, 0.85), fine > 1 ? 6 : 4); } return K;
}
// what holds it: a ton or two of concrete with an iron eye in it
export function block() { const K = kit(), P = [[-0.35, 0.86], [0.52, 0.72], [0.60, 0.66], [0.62, 0.58], [0.62, 0.0]]; loft(K, (u, v) => { const t = u * (P.length - 1), i = min(P.length - 2, t | 0), f = t - i, y = mix(P[i][0], P[i + 1][0], f), s = mix(P[i][1], P[i + 1][1], f), a = v * TAU, c = cos(a), z = sin(a), r = s / (abs(c) ** 9 + abs(z) ** 9) ** (1 / 9); return [r * c, y, r * z]; }, 16, 48, u => M(9, 0.45 + 0.55 * min(1, u * 2.4))); pipe(K, Array.from({ length: 13 }, (_, i) => [0.70 + 0.16 * sin(i / 12 * PI), 0.36 + 0.11 * cos(i / 12 * PI), 0]), 0.028, M(8), 8); return K; }
// and what lies beside it
export function lid() {
  const K = kit(), R = LID.R, N = 14; lathe(K, [[-0.40, R + 0.33], [0.035, R + 0.33], [0.060, R + 0.30], [0.060, R + 0.07], [0.045, R + 0.035], [-0.10, R + 0.03]], M(10, 0.8), 'y', 64); lathe(K, [[-0.10, R + 0.012], [0.075, R + 0.005], [0.115, R - 0.03], [0.125, R - 0.09], [0.085, R - 0.13], [0.105, R * 0.70], [0.155, R * 0.40], [0.178, R * 0.24], [0.180, 0]], M(10), 'y', 64);
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU; shift(K, [cos(a) * (R + 0.19), 0.058, sin(a) * (R + 0.19)], () => lathe(K, [[0, 0.058], [0.022, 0.054], [0.040, 0.038], [0.047, 0]], M(10, 0.95), 'y', 9)); } for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; shift(K, [cos(a) * (R - 0.055), 0.122, sin(a) * (R - 0.055)], () => lathe(K, [[0, 0.018], [0.010, 0.013], [0.013, 0]], M(10), 'y', 6)); }
  // there was something in the middle once. Now there is a plate over it, with four bolts
  lathe(K, [[0.175, 0.205], [0.196, 0.200], [0.200, 0.185], [0.200, 0]], M(10), 'y', 28); for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; shift(K, [cos(a) * 0.145, 0.199, sin(a) * 0.145], () => lathe(K, [[0, 0.026], [0.020, 0.025], [0.024, 0]], M(10), 'y', 6)); } return K;
}

// ---------------- how it floats ----------------
const HOLD = 0.055, PERIOD = 2.9, LIFT = 2.65;          // how hard the chain pulls it back, how long it takes to nod once, and how stiffly the water carries it
const SHORT = 3, LONG = 20, LOW = 12, LINKS = [...Array(LOW).fill(SHORT), ...Array(10).fill(LONG)], RUN = LINKS.reduce((a, n) => (a.push(a.at(-1) + n * PITCH), a), [0]);          // the chain: short lengths where it lies on the ground, long ones above. RUN: how far along it each length begins, in meters
export const lengths = LINKS.map(n => n * PITCH);
const ALONG = nrm([SPOT[0] - HELD[0], 0, SPOT[1] - HELD[1]]), FACE = () => nrm([ALONG[0] + 0.25, 0.02, ALONG[2]]);          // from the block toward the buoy, and the way the block faces
export class Buoy {
  constructor(sim, life) { this.S = sim; this.life = life; this.k = 'buoy'; this.L = 4; this.t = 100 * random(); this.at = [...SPOT]; this.p = [SPOT[0], 0, SPOT[1]]; this.v = [0, 0, 0]; this.u = [0, 1, 0]; this.w = [0, 0, 0]; this.a = 0.7; this.spin = 0; this.arms = SIDES.map(() => ({ q: 0.02 * random(), v: 0, d: 0 })); this.lit = 0; this.flash = 0; this.hush = 0; this.near = 99; this.eye = null; this.basis();
    // what of it can be touched. The chain is one thing, wherever it is touched, and s is where, in meters from the block
    const B = this, part = (part, L, p) => ({ k: 'buoy', part, L, of: B, get p() { return p(); }, who: () => B.who(part), tale: () => B.tale(part) }); this.q = { buoy: part('buoy', 2.4, () => B.on([0, 1.6, 0])), chain: part('chain', 1.5, () => B.bead(B.q.chain.s)), block: part('block', 1.7, () => [HELD[0], (B.bed?.by ?? 0) + 0.4, HELD[1]]), lid: part('lid', 1.9, () => [LID.at[0], (B.bed?.y ?? 0) + 0.12, LID.at[1]]) }; this.q.chain.s = 30; this.ask = 0; this.pulls = null;
  }
  basis() { const u = this.u, c = cos(this.a), s = sin(this.a), f0 = [c, 0, s]; this.f = nrm(mad(f0, u, -dot(f0, u))); this.r = cross(this.f, u); }
  // a place on it, in the tank
  on(q) { return mad(mad(mad(this.p, this.f, q[0]), this.u, q[1]), this.r, q[2]); }
  get lamp() { return this.on([0, LAMP, 0]); }
  step(dt, dark = 0) {
    if (!(dt > 0)) return; const n = Math.ceil(dt / 0.02), h = dt / n; for (let i = 0; i < n; i++) this.move(h); this.basis(); this.haul(dt); this.hush -= dt; if (this.fewT > 0 && (this.fewT -= dt) <= 0) this.few = undefined;
    // the lamp is in no hurry to believe that it is dark
    this.lit = clamp(this.lit + (dark > (this.lit > 0.5 ? 0.10 : 0.16) ? dt : -dt) / 5, 0, 1); const t = this.t % 4; this.flash = this.lit > 0.5 && t < 0.55 ? min(1, t / 0.05) * min(1, (0.55 - t) / 0.10) : 0;
  }
  move(h) {
    const S = this.S, W = S.sl, p = this.p, v = this.v, G = hyp(...S.gw), k = G / 9.81, y = (x, z) => W.height(clamp(p[0] + x, -A + 0.5, A - 0.5), clamp(p[2] + z, -A + 0.5, A - 0.5), 24), R = 0.95; this.t += h; const e = y(R, 0), w = y(-R, 0), n = y(0, R), s = y(0, -R), top = (e + w + n + s) / 4, sx = (e - w) / (2 * R), sz = (n - s) / (2 * R), rise = clamp((top - (this.top ?? top)) / h, -6, 6); this.top = top; this.rise = rise; const wet = clamp((top - p[1] + 0.55) / 1.1, 0, 1), was = [...v];
    // up and down
    const stiff = LIFT * LIFT * k; v[1] += ((wet > 0 ? stiff * (top - p[1]) : -G) - 2 * 0.28 * LIFT * sqrt(k) * (v[1] - rise) * wet) * h;
    // along: the water takes it with it, the chain brings it back, and the harder the further it has gone
    const fl = this.fl ?? [0, 0, 0], X = p[0] - this.at[0], Z = p[2] - this.at[1], far = hyp(X, Z), pull = HOLD * (1 + 5 * max(0, far - 1.4) ** 2); v[0] += (-pull * X - G * 0.10 * sx * wet + 0.22 * wet * (fl[0] - v[0])) * h; v[2] += (-pull * Z - G * 0.10 * sz * wet + 0.22 * wet * (fl[2] - v[2])) * h;
    // it nods: toward the slope of the water, and by the short chop, which is always there and never twice the same
    const rough = 0.0135 + 0.026 * min(0.8, W.amp ?? 0), t = this.t, cx = rough * (sin(1.93 * t + 1.7 * sin(0.21 * t)) + 0.8 * sin(2.31 * t + 2.3 * sin(0.13 * t + 1)) + 0.5 * sin(3.7 * t)), cz = rough * (sin(2.07 * t + 1.9 * sin(0.17 * t + 2)) + 0.8 * sin(2.47 * t + 2.1 * sin(0.11 * t)) + 0.5 * sin(3.3 * t + 1)), N = nrm([-0.6 * sx + cx, 1, -0.6 * sz + cz]), om = TAU / PERIOD * sqrt(k), u = this.u, q = cross(u, wet > 0.02 ? N : [0, 1, 0]), w0 = this.w, a = [0, 1, 2].map(i => om * om * q[i] * max(0.05, wet) - 2 * 0.074 * om * w0[i]);
    for (let i = 0; i < 3; i++) w0[i] += a[i] * h; { const y_ = dot(w0, u); for (let i = 0; i < 3; i++) w0[i] -= u[i] * y_; } this.u = nrm(mad(u, cross(w0, u), h)); if (this.u[1] < 0.35) { this.u = nrm([this.u[0], 0.35, this.u[2]]); for (let i = 0; i < 3; i++) w0[i] *= 0.4; }
    this.spin += (0.012 * sin(0.07 * t) - 0.05 * this.spin) * h; this.a += this.spin * h; for (let i = 0; i < 3; i++) p[i] += v[i] * h; { const m = A - 2; for (const i of [0, 2]) if (abs(p[i]) > m) { p[i] = Math.sign(p[i]) * m; v[i] *= -0.4; } } this.bump();
    // the clappers. Each hangs in a tower that is itself in motion: what counts is how it leans, and how its hinge is thrown about
    this.basis(); const acc = v.map((x, i) => (x - was[i]) / h), g = G / ARM; for (let i = 0; i < 4; i++) { const d = this.out(i), lean = -d[1], turn = dot(cross(a, this.u), d); this.log?.push(lean, dot(acc, d), turn); this.swing(i, (-g * (this.arms[i].q - lean) - dot(acc, d) / ARM - turn * (HANG / ARM - 1)), h); }
  }
  // the way out from the bell to clapper i
  out(i) { const [x, z] = SIDES[i]; return [0, 1, 2].map(j => this.f[j] * x + this.r[j] * z); }
  swing(i, a, h) { const m = this.arms[i]; m.v += (a - m.v) * h; m.q += m.v * h; m.d -= h; if (m.q < -GAP) { m.q = -GAP; if (m.v < 0) { const hard = -m.v * ARM; m.v *= -0.34; if (hard > 0.085 && m.d <= 0) { m.d = 0.12; this.ring(i, hard); } } } if (m.q > 0.62) { m.q = 0.62; m.v *= -0.2; } }
  // a stroke. v: how fast the clapper was, in meters a second
  ring(i, v) { if (this.few !== undefined) { if (this.few-- <= 0) return; v = this.even; } this.rang = (this.rang ?? 0) + 1; this.last = v; this.S.events.push({ k: 'clang', p: this.on([0, 1.75, 0]), v: clamp(v / 0.55, 0.05, 1.25) ** 0.75, i }); if (v > 0.4 && random() < 0.2) this.life.gulls?.fright(this.p, 1.5); }
  // she runs into it, or up from under it: momentum passes between them where they touch, as with everything else that floats
  bump() {
    const S = this.S, st = S.st; if (!S.near || S.parked || hyp(st.p[0] - this.p[0], (st.p[1] - this.p[1]) * 0.7, st.p[2] - this.p[2]) > S.P.TL + 4) return; const m = 3600, I = 5200; let hard = 0; for (const [q, r] of TOUCH) {
      const P = this.on(q), c = S.near(P, r); if (!(c.gap < 0)) continue; const a = [P[0] - this.p[0], P[1] - this.p[1], P[2] - this.p[2]], n = c.n, vr = cross(this.w, a), vn = max(-6, dot([this.v[0] + vr[0] - c.v[0], this.v[1] + vr[1] - c.v[1], this.v[2] + vr[2] - c.v[2]], n)); for (const i of [0, 2]) this.p[i] -= n[i] * c.gap * 0.25; if (vn >= 0) continue; const e = cross(a, n), Mb = S.b.mass * 0.5, J = -1.25 * vn / (1 / m + dot(e, e) / I + 1 / Mb); for (let i = 0; i < 3; i++) { this.v[i] += n[i] * J / m; this.w[i] += e[i] * J / I; } const b = S.b.inv(n.map(x => -x * J / S.b.mass)); for (let i = 0; i < 3; i++) S.b.V[i] += b[i]; hard = max(hard, -vn);
    } if (hard > 0.25 && this.hush <= 0) { this.hush = 0.7; this.hit = hard; S.events.push({ k: 'bonk', p: [this.p[0], -0.3, this.p[2]], v: clamp(0.5 + hard * 0.4, 0, 1.5) }); }
  }
  // ---------------- the chain ----------------
  // the ground down there, as it was found: nearly level
  get bed() { if (this.bed_ !== undefined) return this.bed_; const R = this.S.rock; if (!R?.top) return null; const t = (x, z) => { const y = R.top(x, z); return y > -1.05 * DIM.H ? y : -DIM.H; }, x0 = LID.at[0], z0 = LID.at[1]; let m = 0, bx = 0, bz = 0, s = 0; for (let i = 0; i < 24; i++) for (const r of [0.5, 1, 1.5]) { const x = r * cos(i / 24 * TAU), z = r * sin(i / 24 * TAU), y = t(x0 + x, z0 + z); m += y / 72; bx += x * y; bz += z * y; s += x * x; } const n = nrm([-bx / s, 1, -bz / s]); return this.bed_ = { y: m, n, by: t(...HELD), at: (x, z) => m + bx / s * (x - x0) + bz / s * (z - z0) }; }
  // the block and what lies beside it keep some of the light off the ground (src/reef.js), as seen from close by
  shades(c) { const B = this.bed; if (!B || hyp(c[0] - HELD[0], c[1] - B.y, c[2] - HELD[1]) > 15) return NOBODY; return this.dim_ ??= [[HELD[0], B.by + 0.55, HELD[1], 2.40], [LID.at[0], B.y + 0.16, LID.at[1], 2.35]]; }
  lay() { const B = this.bed; if (!B) return null; const d = FACE(), a = [HELD[0] + d[0] * 0.85, B.by + 0.33, HELD[1] + d[2] * 0.85], N = LINKS.length, P = []; let s = 0; for (let i = 0; i <= N; i++) { const lie = 3.9, k = min(1, s / lie), y = s < lie ? B.at(mix(a[0], SPOT[0], k), mix(a[2], SPOT[1], k)) + 0.1 : a[1] - 0.2 + s - lie; const c = 0.55 * sin(PI * k), p = i ? [mix(a[0], SPOT[0], k) + 0.48 * c, y, mix(a[2], SPOT[1], k) + 0.88 * c] : a; P.push({ p, q: [...p] }); s += (LINKS[i] ?? 0) * PITCH; } return P; }
  // it hangs in the water, lies on the ground where there is more of it than it needs, and gives way to her
  haul(dt) {
    const P = this.rope ??= this.lay(); if (!P) return; const S = this.S, B = this.bed, N = P.length - 1, h = min(dt, 0.04), keep = Math.exp(-1.6 * h), foot = this.on([0, -2.86, 0]), st = S.st, w = this.wt ??= [0, 0, 0]; if (S.water) { S.water(this.p[0], -0.6, this.p[2], w); this.fl = [...w]; }
    for (let i = 1; i < N; i++) { const { p, q } = P[i]; if (S.water && (this.tick ?? 0) % 6 === i % 6) S.water(p[0], p[1], p[2], P[i].w ??= [0, 0, 0]); const f = P[i].w ?? [0, 0, 0]; for (let j = 0; j < 3; j++) { const v = (p[j] - q[j]) * keep; q[j] = p[j]; p[j] += v + (0.5 * f[j] - (j === 1 ? 7.4 : 0)) * h * h; } } this.tick = (this.tick ?? 0) + 1;
    for (let e = 0; e < 16; e++) { for (let i = N; i > 0; i--) { const a = P[i - 1].p, b = P[i].p, L = LINKS[i - 1] * PITCH, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hyp(...d) || 1, k = (l - L) / l * (l < L ? 0.8 : 1), ka = i === 1 ? 0 : i === N ? 1 : 0.5, kb = i === N ? 0 : i === 1 ? 1 : 0.5; for (let j = 0; j < 3; j++) { a[j] += d[j] * k * ka; b[j] -= d[j] * k * kb; } } P[N].p = [...foot]; for (let i = 1; i < N; i++) { const p = P[i].p, y = this.floor(p[0], p[2]); if (p[1] < y) { p[1] = y; const g = P[i].q; g[0] += (p[0] - g[0]) * 0.25; g[2] += (p[2] - g[2]) * 0.25; } } }
    // where she touches it, it goes along
    if (S.near && !S.parked && hyp(st.p[0] - this.p[0], st.p[2] - this.p[2]) < S.P.TL + 3) for (let i = 1; i < N; i++) for (let a = P[i].p, b = P[i + 1].p, n = abs((a[1] + b[1]) / 2 - st.p[1]) > S.P.TL + 2.5 ? 0 : i < LOW ? 2 : 10, k = 0; k < n; k++) { const f = k / n, m = [0, 1, 2].map(j => mix(a[j], b[j], f)), c = S.near(m, 0.08); if (!(c.gap < 0)) continue; for (let j = 0; j < 3; j++) { a[j] -= c.n[j] * c.gap * (1 - f); if (i + 1 < N) b[j] -= c.n[j] * c.gap * f; } if (this.hush <= 0) { this.hush = 1.1; S.events.push({ k: 'chain', p: m, v: clamp(0.4 + 0.25 * st.U, 0, 1.2) }); this.w[0] += 0.05 * c.n[2]; this.w[2] -= 0.05 * c.n[0]; } }
  }
  floor(x, z) { const B = this.bed, d = hyp(x - LID.at[0], z - LID.at[1]); return B.at(x, z) + (d < LID.R ? 0.085 : 0.045); }
  // where the chain is, s meters from the block
  bead(s) { const P = this.rope; if (!P) return [...this.p]; let i = 0; while (i < P.length - 2 && RUN[i + 1] <= s) i++; const f = clamp((s - RUN[i]) / (RUN[i + 1] - RUN[i]), 0, 1); return [0, 1, 2].map(j => mix(P[i].p[j], P[i + 1].p[j], f)); }
  *beads() { if (this.rope) for (let s = 0.3; s < RUN.at(-1); s += 0.8) yield [s, this.bead(s)]; }
  // it keeps loose things out of its float. Returns how hard they met
  fend(p, v, r, e = 0.4) { const x = p[0] - this.p[0], z = p[2] - this.p[2], d = hyp(x, z), R = 1.25 + r; if (d >= R || p[1] > this.p[1] + 0.5 + r || p[1] < this.p[1] - 1 - r) return 0; const n = d > 1e-4 ? [x / d, z / d] : [1, 0], w = (v[0] - this.v[0]) * n[0] + (v[2] - this.v[2]) * n[1]; p[0] += n[0] * (R - d); p[2] += n[1] * (R - d); if (w < 0) { v[0] -= n[0] * w * (1 + e); v[2] -= n[1] * w * (1 + e); } return max(0, -w); }
  // Somebody who follows the chain is taken along it, down to the end. t: whether it is being followed
  ride(dt, t) { const q = this.q.chain; if (!t) { q.v = 0; return; } const end = 1.9, left = q.s - end; q.v = min((q.v ?? 0) + dt * 1.4, 4.6, 0.25 + left * 0.5); q.s = max(end, q.s - q.v * dt); }
  // ---------------- what nobody has an explanation for ----------------
  // You knock on it, and for a while there is nothing. Then the bell rings, once, up there, where nobody is
  knock(snd) { snd.shot?.('knock', { p: this.q.lid.p, far: 34, v: 0.9, sea: true, rate: 0.8 }); if (!(this.ask > 0)) { this.ask = 5 + 3 * random(); this.few = 0; this.fewT = this.ask + 1; } }
  // And on a night without a breath of wind it now and then dips, three times, evenly, as if something down there were at the chain. calm: whether it is such a night, and somebody is there to hear it. s: what is kept from one time to the next
  still(dt, calm, s) {
    if (this.ask > 0 && (this.ask -= dt) <= 0) this.tug(0.45); if (this.pulls) { if ((this.pulls.t -= dt) <= 0) { this.tug(1); this.pulls.t = 2.6; if (--this.pulls.n <= 0) this.pulls = null; } return; }
    this.wait = calm ? (this.wait ?? 50 + 90 * random()) - dt : undefined; if (this.wait < 0) { this.wait = undefined; if (Date.now() - (s.toll ?? 0) < 6 * 86400e3) return; s.toll = Date.now(); this.pulls = { t: 0, n: 3 }; }
  }
  // one pull from below: the float goes under a little, and one clapper swings
  tug(k) { this.v[1] -= 0.55 * k; this.w[0] += 0.05 * k; const m = this.arms.reduce((a, b) => b.q < a.q ? b : a); m.v = -0.95; m.d = 0; this.few = 1; this.fewT = 6; this.even = 0.12 + 0.12 * k; this.S.events.push({ k: 'chain', p: this.bead(3), v: 0.5 * k }); }
  // ---------------- on the picture ----------------
  put(_, eye, px = 0) { this.eye = eye; this.px = px; this.near = hyp(eye[0] - this.p[0], eye[1] - this.p[1], eye[2] - this.p[2]); }
  who(part) { return part === 'chain' ? ['The chain', 'it goes all the way down'] : part === 'block' ? ['A block of concrete', 'it holds the buoy'] : part === 'lid' ? [this.known ? 'Another hatch' : 'A hatch', 'no handle on this side'] : ['The bell buoy', this.lit > 0.5 ? 'one red flash every four seconds' : 'the waves ring it']; }
  tale(part) { return part === 'chain' ? 'The chain of the bell buoy. It goes all the way down.' : part === 'block' ? 'A block of concrete with an iron eye in it. It holds the buoy.' : part === 'lid' ? 'A hatch. There is no handle on this side.' : `The bell buoy. The waves ring it${this.lit > 0.5 ? ', and the lamp comes on by itself when it gets dark' : ''}.`; }
  // a little white round it when it goes down hard
  foam(src, n) { const w = abs(this.v[1] - (this.rise ?? 0)) + 0.8 * hyp(this.w[0], this.w[2]); if (n > 4 || w < 0.22) return n; src.set([this.p[0], this.p[2], 1.62, min(1.1, 1.3 * (w - 0.2))], 4 * n++); return n; }
  mesh(G, k) { const D = this.M_ ??= {}; if (D[k]) return D[k]; const q = { body: () => body(true), far: () => body(false), arm: clapper, block, lid, s2: () => chain(SHORT, 2), s1: () => chain(SHORT, 1), s0: () => chain(SHORT, 0), l2: () => chain(LONG, 2), l1: () => chain(LONG, 1), l0: () => chain(LONG, 0) }[k]().done(); return D[k] = G.mesh([{ data: q.p, size: 3 }, { data: q.n, size: 3 }, { data: q.c, size: 4 }], q.i); }
  solid(prop, G, w) {
    const close = this.near < 55, E = this.eye; prop(this.mesh(G, close ? 'body' : 'far'), { uPos: this.p, uFd: this.f, uUd: this.u, uAge: this.flash });
    if (w.uAir) { if (close) for (let i = 0; i < 4; i++) { const [x, z] = SIDES[i], d = this.out(i), q = this.arms[i].q, up = [0, 1, 2].map(j => this.u[j] * cos(q) - d[j] * sin(q)); prop(this.mesh(G, 'arm'), { uPos: this.on([x * OUT, HANG, z * OUT]), uFd: nrm(cross(up, cross(d, up))), uUd: up, uAge: 0 }); } return; }
    const P = this.rope, B = this.bed; if (!P || !B || !E) return; for (let i = 0; i + 1 < P.length; i++) { const a = P[i].p, b = P[i + 1].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hyp(...d), u = d.map(x => x / l), m = clamp(dot([E[0] - a[0], E[1] - a[1], E[2] - a[2]], u), 0, l), far = hyp(E[0] - a[0] - u[0] * m, E[1] - a[1] - u[1] * m, E[2] - a[2] - u[2] * m); if (far > 95) continue; const w = far < 26 ? 1 : max(1, 38 * far * this.px); prop(this.mesh(G, (LINKS[i] === SHORT ? 's' : 'l') + (far < 9 ? 2 : far < 26 ? 1 : 0)), { uPos: a, uFd: nrm(cross(u, [0.4, 0.2, 1])), uUd: u, uSc: [w, l / (LINKS[i] * PITCH), w], uAge: 0 }); }          // far away it is a line, and a line thinner than two dots of the picture falls to pieces
    const f = ALONG; if (hyp(E[0] - HELD[0], E[1] - B.y, E[2] - HELD[1]) < 80) { prop(this.mesh(G, 'block'), { uPos: [HELD[0], B.by, HELD[1]], uFd: FACE(), uUd: nrm([0.05, 1, 0.02]), uAge: 0 }); const n = nrm([B.n[0] + 0.055, B.n[1], B.n[2] - 0.05]); prop(this.mesh(G, 'lid'), { uPos: [LID.at[0], B.y - 0.115, LID.at[1]], uFd: nrm(mad(f, n, -dot(f, n))), uUd: n, uAge: 0 }); }
  }
}
// where she can run into it: round the float, along the foot, and the tower if she comes down on it
const TOUCH = [...Array.from({ length: 8 }, (_, i) => [[0.80 * cos(i * TAU / 8), -0.25, 0.80 * sin(i * TAU / 8)], 0.45]), [[0, -0.6, 0], 0.5], [[0, -1.5, 0], 0.2], [[0, -2.6, 0], 0.42], [[0, 1.1, 0], 0.65], [[0, 2.1, 0], 0.45], [[0, 3.2, 0], 0.32]];
