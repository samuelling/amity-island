// Shapes for what drifts in (flotsam.js): a painted barrel on a rope, a crate with bath ducks in it, the ducks, loose boards, a bottle.
// The duck is modelled as one smooth body out of round parts that melt into each other, and then given a skin.
import { kit, lathe } from './life.js';
import { turn, NODES, CRATE } from './flotsam.js';
const { min, max, abs, sqrt, cos, sin } = Math, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, TAU = Math.PI * 2;

// ---------------- a skin over a shape that is given as a distance ----------------
// one point in every cell that the surface passes through, and a patch across every edge that it cuts
export function skin(f, lo, hi, n, paint) {
  const N = n + 1, s = [0, 1, 2].map(i => (hi[i] - lo[i]) / n), V = new Float32Array(N * N * N), at = new Int32Array(n * n * n).fill(-1), K = kit(), id = (i, j, k) => i + N * (j + N * k), P = [0, 0, 0], e = 2e-3;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) V[id(i, j, k)] = f(lo[0] + i * s[0], lo[1] + j * s[1], lo[2] + k * s[2]);
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let c = 0; P[0] = P[1] = P[2] = 0; for (let q = 0; q < 12; q++) { const a = q >> 2, u = q & 1, v = q >> 1 & 1, o = [0, 0, 0]; o[(a + 1) % 3] = u; o[(a + 2) % 3] = v; const A = V[id(i + o[0], j + o[1], k + o[2])]; o[a] = 1; const B = V[id(i + o[0], j + o[1], k + o[2])]; if (A < 0 === B < 0) continue; const t = A / (A - B); o[a] = t; for (let m = 0; m < 3; m++) P[m] += o[m]; c++; }
    if (!c) continue; const p = [lo[0] + (i + P[0] / c) * s[0], lo[1] + (j + P[1] / c) * s[1], lo[2] + (k + P[2] / c) * s[2]], g = [0, 1, 2].map(m => { const a = [...p], b = [...p]; a[m] += e; b[m] -= e; return f(...a) - f(...b); }), l = hyp(...g) || 1, nn = g.map(v => v / l), d0 = f(...p); for (let m = 0; m < 3; m++) p[m] -= nn[m] * d0; at[i + n * (j + n * k)] = K.p.length / 3; K.p.push(...p); K.n.push(...nn); K.c.push(...paint(p, nn));
  }
  for (let k = 1; k < n; k++) for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) for (let a = 0; a < 3; a++) { const o = [i, j, k], A = V[id(...o)]; o[a]++; if (o[a] > n) continue; const B = V[id(...o)]; if (A < 0 === B < 0) continue; const u = (a + 1) % 3, v = (a + 2) % 3, c = (x, y) => { const q = [i, j, k]; q[u] -= x; q[v] -= y; return at[q[0] + n * (q[1] + n * q[2])]; }, q = [c(1, 1), c(0, 1), c(0, 0), c(1, 0)]; if (q.some(x => x < 0)) continue; A < 0 ? K.i.push(q[0], q[1], q[2], q[0], q[2], q[3]) : K.i.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
  return K;
}
// the same, for things made of several stuffs (the second colour says which): a triangle that lies across a seam is cut along it, so that no point in between belongs to a stuff that is not there
export function sewn(f, lo, hi, n, paint) {
  const K = skin(f, lo, hi, n, paint), I = K.i, out = [], at = i => ({ p: K.p.slice(i * 3, i * 3 + 3), n: K.n.slice(i * 3, i * 3 + 3), c: K.c.slice(i * 4, i * 4 + 4) }), put = q => { K.p.push(...q.p); K.n.push(...q.n); K.c.push(...q.c); return K.p.length / 3 - 1; }, done = new Map();
  // where along an edge the stuff changes, once for either side of the seam
  const cut = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; let r = done.get(k); if (!r) { const A = at(Math.min(a, b)), B = at(Math.max(a, b)), mix = t => A.p.map((v, m) => v + (B.p[m] - v) * t), nor = t => { const q = A.n.map((v, m) => v + (B.n[m] - v) * t), l = hyp(...q) || 1; return q.map(v => v / l); }; let u = 0, v = 1; for (let i = 0; i < 9; i++) { const t = (u + v) / 2; paint(mix(t), nor(t))[1] === A.c[1] ? u = t : v = t; } const t = (u + v) / 2, p = mix(t), n_ = nor(t); r = [put({ p, n: n_, c: [A.c[0], A.c[1], A.c[2] + (B.c[2] - A.c[2]) * t, A.c[3]] }), put({ p, n: n_, c: [B.c[0], B.c[1], A.c[2] + (B.c[2] - A.c[2]) * t, B.c[3]] })]; done.set(k, r); } return a < b ? r : [r[1], r[0]]; };
  for (let i = 0; i < I.length; i += 3) { let T = [I[i], I[i + 1], I[i + 2]]; const m = T.map(j => K.c[j * 4 + 1]); if (m[0] === m[1] && m[1] === m[2] || m[0] !== m[1] && m[1] !== m[2] && m[0] !== m[2]) { out.push(...T); continue; } const o = m[0] === m[1] ? 0 : m[1] === m[2] ? 1 : 2; T = [T[o], T[(o + 1) % 3], T[(o + 2) % 3]]; const [a, b, c] = T, [x, x_] = cut(b, c), [y, y_] = cut(a, c); out.push(a, b, x, a, x, y, y_, x_, c); }
  I.length = 0; for (const v of out) I.push(v); return K;
}
const ell = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = sqrt(a * a + b * b + d * d), k1 = sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-6 ? -min(...r) : k0 * (k0 - 1) / k1; };
const cone = (x, y, z, a, b, ra, rb) => { const p = [x - a[0], y - a[1], z - a[2]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = clamp((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1); return hyp(p[0] - d[0] * h, p[1] - d[1] * h, p[2] - d[2] * h) - (ra + (rb - ra) * h); };
const melt = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
// a bath duck, one unit from chest to tail: the parts of its body, its beak, its eyes
const fowl = {
  body(x, y, z) { z = abs(z); let d = ell(x, y, z, [-0.05, 0.00, 0], [0.45, 0.265, 0.325]); d = melt(d, ell(x, y, z, [0.18, 0.03, 0], [0.27, 0.25, 0.27]), 0.12); d = melt(d, cone(x, y, z, [-0.30, 0.09, 0], [-0.53, 0.31, 0], 0.16, 0.035), 0.14); d = melt(d, cone(x, y, z, [0.15, 0.14, 0], [0.19, 0.44, 0], 0.19, 0.16), 0.13); d = melt(d, ell(x, y, z, [0.19, 0.515, 0], [0.245, 0.235, 0.225]), 0.05); d = melt(d, cone(x, y, z, [0.06, 0.07, 0.265], [-0.30, 0.17, 0.27], 0.105, 0.035), 0.045); { const b = -(y + 0.225), h = max(0.05 - abs(d - b), 0) / 0.05; return max(d, b) + h * h * 0.0125; } },
  beak(x, y, z) { z = abs(z); const o = 0.10 * (x - 0.40); return min(ell(x, y - o, z, [0.425, 0.482, 0], [0.145, 0.034, 0.115]), ell(x, y + o * 0.8, z, [0.405, 0.436, 0], [0.110, 0.026, 0.092])); },
  eye(x, y, z) { return hyp(x - 0.352, y - 0.585, abs(z) - 0.125) - 0.043; }
};
function duckMesh(n = 40) { const f = (x, y, z) => min(melt(fowl.body(x, y, z), fowl.beak(x, y, z), 0.02), fowl.eye(x, y, z)), K = skin(f, [-0.60, -0.26, -0.40], [0.62, 0.80, 0.40], n, (p, m) => { let ao = 1; for (const h of [0.05, 0.12]) ao *= clamp(0.35 + 0.65 * f(p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h) / h, 0, 1); return [0.1, 0.5, ao, 0]; }); return K; }
// a box with flat faces
const box = (K, c, h, m) => { for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const u = (a + 1) % 3, v = (a + 2) % 3, q = (i, j) => { const p = [...c]; p[a] += s * h[a]; p[u] += i * h[u]; p[v] += j * h[v]; return p; }, Q = s > 0 ? [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)] : [q(-1, -1), q(-1, 1), q(1, 1), q(1, -1)]; K.quad(...Q, m); } };
const add = (K, D, s, a, o, tip = 0) => { const n0 = K.p.length / 3, c = cos(a), z = sin(a), ct = cos(tip), st = sin(tip), R = v => { const x = v[0] * ct - v[1] * st, y = v[0] * st + v[1] * ct; return [x * c - v[2] * z, y, x * z + v[2] * c]; }; for (let i = 0; i < D.p.length; i += 3) { const p = R([D.p[i], D.p[i + 1], D.p[i + 2]]), n = R([D.n[i], D.n[i + 1], D.n[i + 2]]); K.p.push(p[0] * s + o[0], p[1] * s + o[1], p[2] * s + o[2]); K.n.push(...n); } for (let i = 0; i < D.c.length; i += 4) K.c.push(D.c[i], D.c[i + 1], D.c[i + 2] * 0.7, D.c[i + 3]); for (const j of D.i) K.i.push(j + n0); };
function crateMesh() {
  const K = kit(), [a, b, d] = CRATE, t = 0.011, // way: along which axis the grain runs, and beside it a shade of its own
    W = way => [0.2, (way + 0.05 + 0.88 * Math.random()) / 3, 0.95, 0]; for (const x of [-1, 1]) for (const z of [-1, 1]) box(K, [x * (a - 0.03), 0, z * (d - 0.03)], [0.022, b - 0.015, 0.022], W(2));
  for (const z of [-1, 1]) for (let i = 0; i < 3; i++) box(K, [0, (i - 1) * 0.205, z * d], [a + t, 0.078, t], W(0)); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) box(K, [x * a, (i - 1) * 0.205, 0], [t, 0.078, d - t], W(1)); for (const y of [-1, 1]) for (let i = 0; i < 4; i++) box(K, [0, y * b, (i - 1.5) * 0.172], [a + 2 * t, t, 0.072], W(0)); for (const x of [-1, 1]) box(K, [x * a * 0.62, b + 2 * t, 0], [0.045, t, d + t], W(1));
  const D = duckMesh(17); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let y = 0; y < 3; y++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) add(K, D, 0.17, r() * TAU, [(i - 1.5) * 0.21 + (r() - 0.5) * 0.03, -b + 0.09 + y * 0.165, (j - 1) * 0.19 + (r() - 0.5) * 0.03], (r() - 0.5) * 1.2); return K;
}
function plankMesh() { const K = kit(); box(K, [0, 0, 0], [0.5, 0.011, 0.075], [0.2, 0.14, 1, 0]); return K; }
// a drum with two rolled hoops, a rim at either end, and a bung. One unit is its radius
function barrelMesh(h = 1.56) {
  const K = kit(), m = (g, o) => [0, g, o, 0], half = [[0.18, 0.985], [0.24, 0.988], [0.30, 1.045], [0.36, 1.045], [0.42, 0.988], [0.55, 0.985], [0.94, 0.985], [0.955, 1.03], [0.985, 1.035], [1.0, 1.0], [0.99, 0.965], [0.945, 0.955]].map(([x, r]) => [x * h, r]), P = [...half.map(([x, r]) => [-x, r]).reverse(), ...half]; lathe(K, P, m(0.5, 1), 'x', 44); for (const s of [-1, 1]) { const E = [[0.945 * h * s, 0.955], [0.940 * h * s, 0.90], [0.948 * h * s, 0.55], [0.948 * h * s, 0.0]]; lathe(K, s > 0 ? E : E.reverse(), m(0.2, 0.8), 'x', 40); }
  lathe(K, [[0.94 * h, 0.17], [0.985 * h, 0.17], [0.992 * h, 0.14], [0.992 * h, 0]].map(([x, r]) => [x, r]), m(0.9, 1), 'x', 14); for (let i = K.p.length / 3 - 60; i < K.p.length / 3; i++) K.p[i * 3 + 1] += 0.56; return K;
}
// a stretch of twisted rope, one unit long, and the knot at its end
function ropeMesh() { const K = kit(); lathe(K, Array.from({ length: 5 }, (_, i) => [i / 4, 1]), [0.5, 0.5, 1, 0], 'y', 8); return K; }
function knotMesh() { const K = kit(), P = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; P.push([-cos(a), sin(a) * (1 + 0.10 * cos(6 * a))]); } lathe(K, P, [0.5, 0.9, 1, 0], 'y', 18); return K; }
// a bottle, one unit from foot to cork, about a point near its middle. The glass is drawn by itself, since you see through it
const Y = 0.40;
function glassMesh() { const K = kit(), P = [[0.030, 0], [0.018, 0.07], [0.0, 0.112], [0.012, 0.128], [0.05, 0.134], [0.30, 0.134], [0.53, 0.134], [0.60, 0.124], [0.66, 0.096], [0.72, 0.064], [0.78, 0.050], [0.90, 0.046], [0.905, 0.056], [0.945, 0.057], [0.952, 0.048], [0.955, 0.038]]; lathe(K, P.map(([y, r]) => [y - Y, r]), [0.3, 0.5, 1, 0], 'y', 32); return K; }
function innerMesh() { const K = kit(), m = [0.4, 0.8, 1, 0], q = [0.06, 0, 0.02]; lathe(K, [[0.99 - Y, 0], [0.992 - Y, 0.040], [0.95 - Y, 0.043], [0.87 - Y, 0.036], [0.86 - Y, 0]].reverse(), [0.4, 0.2, 1, 0], 'y', 18); const o = K.p.length / 3; lathe(K, [[0.05 - Y, 0], [0.05 - Y, 0.055], [0.10 - Y, 0.058], [0.52 - Y, 0.058], [0.54 - Y, 0.050], [0.54 - Y, 0]], m, 'y', 18); lathe(K, [[0.27 - Y, 0.0595], [0.275 - Y, 0.062], [0.30 - Y, 0.062], [0.305 - Y, 0.0595]], [0.4, 0.5, 1, 0], 'y', 18); for (let i = o; i < K.p.length / 3; i++) { K.p[i * 3] += q[0]; K.p[i * 3 + 2] += q[2]; } return K; }

export class FloatGL {
  constructor(G, P) { this.G = G; this.P = P; const m = K => { const M = K.done(); return G.mesh([{ data: M.p, size: 3 }, { data: M.n, size: 3 }, { data: M.c, size: 4 }], M.i); }; this.duckM = m(duckMesh()); this.crateM = m(crateMesh()); this.plankM = m(plankMesh()); this.barrelM = m(barrelMesh()); this.ropeM = m(ropeMesh()); this.knotM = m(knotMesh()); this.glassM = m(glassMesh()); this.innerM = m(innerMesh()); }
  // everything you cannot see through. prop: how a stiff thing is drawn (things.js)
  solid(D, prop, cam) {
    const b = D.barrel; if (b) {
      prop(this.barrelM, { uPos: b.p, uFd: turn(b.q, [1, 0, 0]), uUd: turn(b.q, [0, 1, 0]), uSc: [b.r, b.r, b.r], uAge: b.own }); const R = b.rope, w = 0.0032 + 0.0030 * b.long / 1.25, at = i => [R[i * 3], R[i * 3 + 1], R[i * 3 + 2]];
      for (let i = 0; i < NODES - 1; i++) { const p = at(i), q = at(i + 1), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = hyp(...d) || 1e-4; prop(this.ropeM, { uPos: p, uUd: d.map(v => v / l), uFd: abs(d[1] / l) > 0.9 ? [1, 0, 0] : [0, 1, 0], uSc: [w, l * 1.03, w], uAge: 0 }); } if (!b.held) prop(this.knotM, { uPos: at(NODES - 1), uSc: [3.2 * w, 3.6 * w, 3.2 * w], uAge: 0 }); prop(this.knotM, { uPos: at(0), uSc: [2.6 * w, 2.6 * w, 2.6 * w], uAge: 0 });
    }
    const c = D.crate; if (c) { const k = c.jolt ?? 0, s = 1 + 0.02 * k; prop(this.crateM, { uPos: c.p, uFd: turn(c.q, [1, 0, 0]), uUd: turn(c.q, [0, 1, 0]), uSc: [s, s, s], uAge: 0 }); }
    for (const q of D.planks) prop(this.plankM, { uPos: q.p, uFd: [cos(q.a), 0, sin(q.a)], uUd: q.u, uSc: [q.L, 1, 1], uAge: q.own });
    for (const q of D.ducks) { if (cam && hyp(q.p[0] - cam[0], q.p[1] - cam[1], q.p[2] - cam[2]) > 70) continue; prop(this.duckM, { uPos: [q.p[0], q.p[1] - (q.held ? 0.2 * q.L : 0), q.p[2]], uFd: q.f, uUd: q.u, uSc: [q.L, q.L, q.L], uAge: q.own }); }
    const o = D.bottle; if (o) { const at = { uPos: o.p, uFd: o.f, uUd: o.u, uSc: [o.L, o.L, o.L] }; prop(this.glassM, { ...at, uAge: -1 }); prop(this.innerM, { ...at, uAge: o.own }); }          // the far wall of the glass, then what is in it
  }
  glass(D, prop) { const o = D.bottle; if (o) prop(this.glassM, { uPos: o.p, uFd: o.f, uUd: o.u, uSc: [o.L, o.L, o.L], uAge: o.own }); }
  // where rays that bend at the surface should look. Not for the ducks: they are too small to be found again in the picture of the other side
  balls(D) { const out = []; if (D.barrel && D.barrel.p[1] > -5) out.push([...D.barrel.p, D.barrel.h * 1.35]); if (D.crate) out.push([...D.crate.p, 0.72]); if (D.bottle) out.push([...D.bottle.p, 0.26]); return out; }
}
