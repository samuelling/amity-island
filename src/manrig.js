// How a person holds himself. Twenty-two bones; hands and feet are told where to be, and the arms and legs find their own way there. No pictures here, so that a test can look at the poses.
// Everything is in the person's own frame at rest: x ahead, y up toward the head, z to the right, meters.
import { mul, app, turn, dot, cross, nrm } from './sealrig.js';
const { sin, cos, min, max, abs, sqrt, acos, PI, hypot: hyp, atan2, asin } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, TAU = PI * 2, mix = (a, b, k) => a + (b - a) * k;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = v => hyp(v[0], v[1], v[2]);
export const ROWS = 72, ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], back = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const [PEL, BEL, CHE, NEC, HEA, JAW] = [0, 1, 2, 3, 4, 5], ARMS = [[6, 7, 8, 9, 10], [11, 12, 13, 14, 15]], LEGS = [[16, 17, 18], [19, 20, 21]];
// about an axis by an angle, columns
export const spin = (a, t) => { const c = cos(t), s = sin(t), k = 1 - c, [x, y, z] = a; return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]; };
// a frame from where x is to point and roughly where y is
export const face = (f, u = [0, 1, 0]) => { f = nrm(f); const d = dot(f, u); let y = [u[0] - f[0] * d, u[1] - f[1] * d, u[2] - f[2] * d]; if (len(y) < 1e-3) y = abs(f[1]) > 0.9 ? [-f[1], f[0], 0] : [0, 1, 0]; y = nrm(y); const z = cross(f, y); return [...f, ...y, ...z]; };
const pair = (u, n) => { const w = cross(u, n); return [...u, ...n, ...w]; }, tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

// what a pose is made of. b, c: belly and chest (bent forward, to the right, turned to the right), n: neck, h: head (nod, turn, tilt), ja: mouth. H: hands, seen from the shoulder, in the chest's frame;
// E: which way the elbows point; w: the wrist (up, to the side), g: how closed the hand. F: feet, seen from the hip, in the pelvis's frame; K: which way the knees point; a: the foot (toes down)
export const REST = { b: [0, 0, 0], c: [0, 0, 0], n: 0, h: [0, 0, 0], ja: 0, H: [[0.10, -0.46, -0.16], [0.10, -0.46, 0.16]], E: [[-1, -0.3, -0.7], [-1, -0.3, 0.7]], w: [[0, 0], [0, 0]], g: [0.25, 0.25], F: [[0, -0.875, -0.02], [0, -0.875, 0.02]], K: [[1, 0, -0.15], [1, 0, 0.15]], a: [0, 0], sh: [0, 0] };
const QUICK = { b: 4, c: 5, n: 6, h: 6, ja: 14, H: 9, E: 7, w: 9, g: 9, F: 8, K: 7, a: 9, sh: 7 }, deep = v => typeof v === 'number' ? v : v.map(deep), glide = (o, t, k) => typeof t === 'number' ? o + (t - o) * k : t.map((v, i) => glide(o[i], v, k));

export class ManRig {
  constructor() { this.none = 0; }
  // o: { look, shape, J }. p: where the pelvis is. R: how it is turned. want: the pose he is going into
  born(o) { const J = o.J, m = { p: [0, 0, 0], R: [...ID], want: deep_(REST), now: deep_(REST), v: [0, 0, 0], t: 0, M: null, fix: null, ...o }; m.arm = ARMS.map(([, s, e, h]) => this.limb(J[s], J[e], J[h])); m.leg = LEGS.map(([s, e, h]) => this.limb(J[s], J[e], J[h])); return m; }
  // a limb at rest: how long its two parts are, and how they lie
  limb(S, E, W) { const u = sub(E, S), v = sub(W, E), a = len(u), b = len(v), d = nrm(sub(W, S)), k = dot(u, d), h = nrm(sub(u, [d[0] * k, d[1] * k, d[2] * k])), n = nrm(cross(d, h)); return { a, b, U: pair(nrm(u), n), V: pair(nrm(v), n) }; }
  // from S to T, bent toward h. Gives where the joint in the middle is, where the end is, and how both parts are turned
  reach(L, S, T, h) { let d = sub(T, S), l = len(d) || 1e-6; d = d.map(v => v / l); l = clamp(l, abs(L.a - L.b) + 0.02, (L.a + L.b) * 0.9985); const c = clamp((L.a * L.a + l * l - L.b * L.b) / (2 * L.a * l), -1, 1), s = sqrt(1 - c * c); let k = dot(h, d), q = [h[0] - d[0] * k, h[1] - d[1] * k, h[2] - d[2] * k]; if (len(q) < 1e-4) q = abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; q = nrm(q); const E = [0, 1, 2].map(i => S[i] + d[i] * L.a * c + q[i] * L.a * s), W = mad(S, d, l), n = nrm(cross(d, q)); return { E, W, A: mul(pair(nrm(sub(E, S)), n), tr(L.U)), B: mul(pair(nrm(sub(W, E)), n), tr(L.V)) }; }
  // on by dt: into the pose that is wanted, and then the bones
  step(m, dt, fast = 1) {
    m.t += dt; for (const k in QUICK) m.now[k] = glide(m.now[k], m.want[k], 1 - Math.exp(-dt * QUICK[k] * fast * (m.want.k ?? 1))); return this.pose(m);
  }
  pose(m) {
    const q = m.now, J = m.J, R = new Array(22), P = new Array(22), M = m.M ??= new Float32Array(ROWS * 4), at = (b, j) => add(P[b], app(R[b], sub(J[j], J[b]))), put = (b, r, p) => { R[b] = r; P[b] = p; }; put(PEL, m.R, m.p);
    // the back: bent forward is a negative turn about z, which lies to the right
    const T = ([x, y, z]) => turn(z, -x, y); put(BEL, mul(R[PEL], T(q.b)), at(PEL, BEL)); put(CHE, mul(R[BEL], T(q.c)), at(BEL, CHE)); put(NEC, mul(R[CHE], turn(q.h[1] * 0.35, -q.n - q.h[0] * 0.3, q.h[2] * 0.4)), at(CHE, NEC)); put(HEA, mul(R[NEC], turn(q.h[1] * 0.65, -q.h[0] * 0.7, q.h[2] * 0.6)), at(NEC, HEA)); put(JAW, mul(R[HEA], turn(0, -0.42 * q.ja, 0)), at(HEA, JAW));
    for (let s = 0; s < 2; s++) {
      const [cl, ar, fo, ha, fi] = ARMS[s], sg = s ? 1 : -1, H = q.H[s]; let W = m.fix?.H?.[s] ? back(R[CHE], sub(m.fix.H[s], at(CHE, ar))) : H; const lift = clamp((W[1] + 0.12) / 0.5, -0.2, 1) + q.sh[s]; put(cl, mul(R[CHE], mul(spin([1, 0, 0], -sg * 0.34 * lift), spin([0, 1, 0], sg * 0.30 * clamp((W[0] - 0.25) / 0.3, -0.6, 1)))), at(CHE, cl));
      const S = at(cl, ar), To = m.fix?.H?.[s] ?? add(at(CHE, ar), app(R[CHE], W)), L = this.reach(m.arm[s], S, To, app(R[CHE], q.E[s])); put(ar, L.A, S); put(fo, L.B, L.E); const hand = m.fix?.G?.[s] ? m.fix.G[s] : mul(L.B, turn(sg * q.w[s][1] * -1, q.w[s][0], 0)); put(ha, hand, L.W); put(fi, hand, at(ha, fi));                  // how the fingers close is worked out where they are drawn (men.js)
      const [th, sh, ft] = LEGS[s], hip = at(PEL, th), G = m.fix?.F?.[s] ?? add(hip, app(R[PEL], q.F[s])), Q = this.reach(m.leg[s], hip, G, app(R[PEL], q.K[s])); put(th, Q.A, hip); put(sh, Q.B, Q.E); put(ft, m.fix?.S?.[s] ? m.fix.S[s] : mul(Q.B, turn(0, -q.a[s], 0)), Q.W);
    }
    for (let b = 0; b < 22; b++) { const r = R[b], p = P[b], j = J[b], o = b * 12; for (let i = 0; i < 3; i++) { M[o + i * 4] = r[i]; M[o + i * 4 + 1] = r[i + 3]; M[o + i * 4 + 2] = r[i + 6]; M[o + i * 4 + 3] = p[i] - r[i] * j[0] - r[i + 3] * j[1] - r[i + 6] * j[2]; } } m.B = { R, P }; return m;
  }
}
const deep_ = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)]));
// where a point of his body is now. b: the bone, q: where it is at rest
export const spot = (m, b, q) => add(m.B.P[b], app(m.B.R[b], sub(q, m.J[b])));

// ---------------- what people do with themselves ----------------
// each gives the pose for a moment t; what is not mentioned is as at rest. sd: two people do not do it in step
const pose = o => { const r = deep_(REST); for (const k in o) r[k] = o[k]; return r; }, both = (f) => [f(-1, 0), f(1, 1)];
export const ACTS = {
  // standing about, weight on one leg
  stand: (t, sd = 0) => { const s = sin(t * 0.6 + sd * 9); return pose({ b: [0.02, 0.03 * s, 0], c: [0.03 + 0.015 * sin(t * 1.4 + sd), -0.02 * s, 0.05 * s], n: 0.02, H: both(g => [0.09 + 0.02 * s, -0.47, g * 0.13]), F: both(g => [0.02 * g, -0.878, g * 0.05]) }); },
  // upright in deep water: hands scull, and the legs go round like an eggbeater
  tread: (t, sd = 0) => { const w = t * 5.2 + sd * 7, a = t * 3.1 + sd * 4; return pose({ b: [0.10, 0, 0], c: [0.05, 0.05 * sin(a), 0.06 * sin(a)], n: -0.10, h: [-0.06, 0.25 * sin(t * 0.5 + sd * 5), 0], H: both((g, i) => [0.27 + 0.07 * sin(a + i * PI), -0.20 + 0.05 * cos(a * 2 + i), g * (0.17 + 0.17 * cos(a + i * PI))]), E: both(g => [-0.3, -0.4, g]), w: both(() => [0.3, 0]), g: [0.1, 0.1], F: both((g, i) => [0.13 + 0.17 * cos(w + i * PI), -0.60 + 0.11 * sin(w + i * PI), g * (0.13 + 0.10 * sin(w + i * PI))]), K: both(g => [1, 0.1, g * 0.7]), a: both((g, i) => 0.5 + 0.5 * sin(w + i * PI)) }); },
  // astride a board, looking for a wave. Legs hang in the water, and swing
  sit: (t, sd = 0) => { const a = t * 0.9 + sd * 6; return pose({ b: [0.16, 0.05 * sin(a), 0], c: [0.12, -0.04 * sin(a), 0.10 * sin(t * 0.3 + sd)], n: -0.12, h: [-0.04, 0.8 * sin(t * 0.31 + sd * 5) * abs(sin(t * 0.17 + sd)), 0], H: both(g => [0.36, -0.33, g * 0.05 - g * 0.08]), E: both(g => [-0.2, -0.6, g]), w: both(() => [0.7, 0]), g: [0.15, 0.15], F: both((g, i) => [0.16 + 0.11 * sin(a * 1.6 + i * 2.2), -0.62 - 0.03 * cos(a * 1.6 + i), g * (0.27 + 0.03 * sin(a + i))]), K: both(g => [1, 0.55, g * 0.9]), a: both((g, i) => 0.55 + 0.2 * sin(a * 1.6 + i)) }); },
  // flat on it, arms over the sides, one after the other
  paddle: (t, sd = 0, k = 1) => { const w = t * 4.4 * k + sd * 6, st = i => { const u = ((w + i * PI) / TAU % 1 + 1) % 1; return u < 0.55 ? { x: mix(0.02, 0.40, sin(u / 0.55 * PI)), y: mix(0.50, -0.38, u / 0.55), o: 0.10 + 0.09 * sin(u / 0.55 * PI), p: 1 } : { x: -0.16 * sin((u - 0.55) / 0.45 * PI) + 0.03, y: mix(-0.38, 0.50, (u - 0.55) / 0.45), o: 0.20 * sin((u - 0.55) / 0.45 * PI) + 0.10, p: 0 }; }; return pose({ b: [-0.16, 0, 0], c: [-0.30, 0.05 * sin(w), 0.08 * sin(w)], n: -0.45, h: [-0.55, 0.12 * sin(t * 0.7 + sd), 0], H: both((g, i) => { const s = st(i); return [s.x, s.y, g * s.o]; }), E: both((g, i) => [st(i).p ? -0.5 : -1, 0.2, g * 1.2]), g: [0.05, 0.05], F: both((g, i) => [-0.10 + 0.03 * sin(w * 1.5 + i * PI), -0.86, g * 0.02]), K: both(() => [1, 0, 0]), a: [1.05, 1.05] }); },
  // the crawl, in a great hurry
  crawl: (t, sd = 0) => { const q = ACTS.paddle(t, sd, 1.9), w = t * 4.4 * 1.9 + sd * 6; q.b = [0, 0, 0]; q.c = [-0.08, 0.1 * sin(w), 0.45 * sin(w)]; q.F = both((g, i) => [0.16 * sin(w * 3 + i * PI), -0.85, g * 0.02]); return q; },
  // through the water with fins on: slow from the hip, hands out of the way
  fin: (t, sd = 0, k = 1) => { const w = t * 3.0 * k + sd * 6; return pose({ b: [0.02, 0, 0.05 * sin(w)], c: [-0.10, 0, -0.05 * sin(w)], n: -0.35, h: [-0.45, 0.5 * sin(t * 0.4 + sd * 3), 0], H: both((g, i) => [0.27, -0.20 - 0.03 * i, -g * 0.10]), E: both(g => [-0.1, -0.6, g]), g: [0.7, 0.7], F: both((g, i) => [0.20 * sin(w + i * PI), -0.84 + 0.05 * cos(w + i * PI), g * 0.03]), K: both(() => [1, 0, 0]), a: both((g, i) => 1.0 + 0.35 * cos(w + i * PI)) }); },
  // hanging there with a camera in front of the mask
  film: (t, sd = 0) => { const q = ACTS.fin(t, sd, 0.6); q.H = both(g => [0.36, 0.10, -g * 0.10]); q.g = [0.6, 0.6]; q.h = [-0.25, 0, 0]; return q; },
  // in somebody's mouth: every limb goes its own way. v: how she swings him, in his own frame
  caught: (t, sd = 0, v = [0, 0, 0]) => { const n = (f, p) => sin(t * f + p + sd * 5) + 0.6 * sin(t * f * 1.7 + p * 2.3), d = v.map(x => clamp(-x * 0.10, -0.35, 0.35)); return pose({ b: [0.35 + 0.15 * n(7, 1), 0.2 * n(6, 2), 0], c: [-0.15 + 0.2 * n(8, 3), 0, 0.3 * n(5, 1)], n: -0.2, h: [-0.3 + 0.25 * n(9, 4), 0.4 * n(7, 5), 0], ja: 0.85 + 0.15 * sin(t * 20), H: both((g, i) => [0.18 * n(11, i * 3) + d[0], 0.28 + 0.20 * n(9, i * 2 + 1) + d[1], g * (0.30 + 0.10 * n(10, i)) + d[2]]), E: both(g => [-0.4, 0.2, g]), g: [0, 0], F: both((g, i) => [0.28 * n(10, i * 2.6) + d[0], -0.60 + 0.12 * n(8, i) + d[1], g * (0.16 + 0.12 * n(9, i + 2)) + d[2]]), K: both(g => [1, 0.2, g * 0.6]), a: [0.4, 0.4], k: 2 }); },
  // telling the world what he thinks of it. o: how loud just now, 0 to 1
  shout: (t, sd = 0, o = 1, base = 'tread') => { const q = ACTS[base](t, sd), s = sin(t * 11 + sd); q.H[1] = [0.22 + 0.04 * s, 0.30 + 0.05 * s, 0.14]; q.E[1] = [0.1, -0.7, 0.8]; q.g[1] = 1; q.h = [-0.10 - 0.10 * o, 0.10 * sin(t * 3.1), 0.06 * s * o]; q.ja = o * (0.45 + 0.45 * abs(sin(t * 9.3 + sd * 3))); q.c = [-0.02, 0, 0.16 * sin(t * 2.2)]; return q; },
  // both hands down where the shorts used to be
  modest: (t, sd = 0) => { const q = ACTS.tread(t, sd); q.H = [[0.27, -0.44, 0.10], [0.29, -0.46, -0.10]]; q.E = both(g => [-0.3, -0.3, g]); q.h = [0.35, 0.3 * sin(t * 1.7), 0]; return q; },
  // something in both hands: a rail, a wheel, a rod. H from the shoulder
  hold: (t, sd = 0, H = [[0.42, -0.22, 0.02], [0.42, -0.22, -0.02]]) => { const q = ACTS.stand(t, sd); q.H = H.map((h, i) => h.map((v, a) => v + (a === 1 ? 0.012 * sin(t * 1.7 + sd * 4 + i) : 0))); q.E = both(g => [-0.3, -0.8, g * 0.6]); q.g = [0.85, 0.85]; q.b = [0.06, 0.02 * sin(t * 0.8 + sd), 0]; return q; },
  // over there!
  point: (t, sd = 0) => { const q = ACTS.stand(t, sd); q.H[1] = [0.50, 0.02 + 0.02 * sin(t * 6), 0.02]; q.E[1] = [0, -0.6, 0.8]; q.g[1] = 0.55; q.c = [0.05, 0, -0.25]; q.h = [0.05, 0, 0]; return q; },
  // hauled up by something that floats better than he does: both hands over his head, and the legs going
  haul: (t, sd = 0) => { const q = ACTS.tread(t * 1.25, sd); q.H = both(g => [0.24, 0.40, g * 0.06]); q.E = both(g => [0.5, -0.4, g]); q.g = [0.9, 0.9]; q.n = -0.25; q.h = [-0.40, 0, 0]; q.b = [-0.05, 0, 0]; q.c = [-0.08, 0, 0]; return q; },
  // on a rope ladder: one foot on a rung, the other looking for one. o: how loud, 0 when he has nothing to say
  hang: (t, sd = 0, o = 0) => { const s = sin(t * 1.3 + sd * 5), q = pose({ b: [0.05, 0.05 * s, 0], c: [0.05, 0, 0.07 * s], n: -0.05, H: [[0.24, 0.17, -0.03], [0.25, -0.02 + 0.02 * s, 0.03]], E: both(g => [-0.2, -0.8, g]), g: [0.95, 0.95], F: [[0.17, -0.74, 0.07], [0.17 + 0.05 * s, -0.52 + 0.05 * s, -0.05]], K: both(g => [1, 0.3, g * 0.6]), a: [0.2, 0.3 + 0.2 * s], h: [0.05, 0.3 * sin(t * 0.7 + sd), 0] }); if (o > 0) { const w = sin(t * 11 + sd); q.H[1] = [0.20 + 0.04 * w, 0.28 + 0.05 * w, 0.22]; q.E[1] = [0.1, -0.7, 0.9]; q.g[1] = 1; q.ja = o * (0.45 + 0.45 * abs(sin(t * 9.3 + sd * 3))); q.h = [0.35, 0.15 * sin(t * 3), 0]; q.c = [0.05, 0, 0.18 * sin(t * 2.2)]; } return q; },
  // both feet up on the board, and looking over the edge
  tuck: (t, sd = 0) => { const s = sin(t * 5 + sd * 3) * 0.02; return pose({ b: [0.45, 0, 0], c: [0.40, 0, 0.10 * sin(t * 1.3)], n: 0.2, h: [0.45, 0.5 * sin(t * 1.3 + sd), 0], ja: 0.25, H: both(g => [0.34 + s, -0.34, g * 0.06]), E: both(g => [-0.2, -0.6, g]), g: [0.8, 0.8], F: both(g => [0.30, -0.26, g * 0.10]), K: both(g => [0.8, 1, g * 0.5]), a: [0.3, 0.3], k: 1.6 }); },
  // standing on it, knees bent, arms out: a wave at last
  ride: (t, sd = 0) => { const s = sin(t * 3.1 + sd * 7), w = sin(t * 1.9 + sd * 2); return pose({ b: [0.22, 0.12 * w, 0], c: [0.18, -0.10 * w, 0.75], n: -0.1, h: [-0.05, 0.55, 0], ja: 0.25, H: [[0.10, -0.10 + 0.08 * s, -0.48], [0.18, -0.06 - 0.08 * s, 0.46]], E: both(g => [-0.4, -0.5, g]), g: [0.1, 0.1], F: [[0.08, -0.68 + 0.03 * s, -0.40], [0.08, -0.66 - 0.03 * s, 0.34]], K: both(g => [1, 0.1, g * 0.9]), a: [0.1, 0.1] }); },
  // nobody in it: how clothes lie on the water
  limp: (t, sd = 0) => { const s = sin(t * 0.9 + sd * 6), w = sin(t * 0.6 + sd); return pose({ b: [0.10 * s, 0, 0], F: both((g, i) => [0.10 * sin(t * 0.7 + i * 2 + sd), -0.72 + 0.05 * w, g * (0.20 + 0.05 * s)]), K: both(g => [1, 0, g]), a: [0.6, 0.6] }); },
  // sitting on a thwart or a bucket
  seat: (t, sd = 0, low = 0.40) => { const s = sin(t * 0.7 + sd * 8); return pose({ b: [0.18, 0, 0], c: [0.16 + 0.015 * sin(t * 1.4), 0.02 * s, 0.06 * s], n: -0.06, h: [0, 0.35 * sin(t * 0.33 + sd * 4), 0], H: both(g => [0.36, -0.36, -g * 0.02]), E: both(g => [-0.2, -0.6, g]), g: [0.5, 0.5], F: both(g => [0.42 + (0.40 - low) * 0.9, -low, g * 0.06]), K: both(g => [0.5, 1, g * 0.1]), a: [0, 0] }); } };
