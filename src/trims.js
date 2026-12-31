// What somebody puts into the tank for the holidays (feasts.js knows the days). Nobody has been seen doing it: it stands there one morning, and one morning it is gone.
// Every such thing is a set: solid parts, little lights that burn under water, and one soft light that all of them together throw on the sand, on the rock and on whoever swims by (lanG in glsl.js).
import { hyp } from './len.js';
import { DIM } from './dim.js';
import { kit, lathe } from './life.js';
import { pipe, loft } from './shipyard.js';
import { BOWL } from './rock.js';
import * as S from './trimgl.js';
import { STUFF, SEAT, ARCH } from './trimgl.js';
const { A, H } = DIM, { sin, cos, min, max, abs, sqrt, PI, atan2, round } = Math, TAU = 2 * PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const M = (k, g = 0, ao = 1, a = 0) => [STUFF[k] / 31, g / 7, ao, a];
// whatever f adds to K is turned and put in its place: o where its origin goes, x, y, z its axes
const set = (K, o, x, y, z, f) => { const n = K.p.length; f(); for (let i = n; i < K.p.length; i += 3) for (const [L, w] of [[K.p, 1], [K.n, 0]]) { const a = L[i], b = L[i + 1], c = L[i + 2]; for (let j = 0; j < 3; j++) L[i + j] = o[j] * w + x[j] * a + y[j] * b + z[j] * c; } }, up = u => { const y = nrm(u), x = nrm(cross(abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], y)); return [x, y, cross(x, y)]; };

// ---------------- the tree ----------------
// one bough, a meter long: a stem, twigs to both sides of it, and smaller ones at those. fine: 2 near by, 0 far off
function bough(fine, seed = 9) {
  const r = rng(seed), p = [], n = [], c = [], idx = [], N = [7, 15, 21][fine]; const strip = (o, d, l, segs, wood, ao, t0 = 0) => { const at = p.length / 3; for (let i = 0; i <= segs; i++) for (const s of [0, 1]) { p.push(...add(o, d, l * i / segs)); n.push(...d); c.push(s, mix(t0, 1, i / segs), ao(i / segs), wood ? 0 : 1); } for (let i = 0; i < segs; i++) { const a = at + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } };
  const dark = x => clamp(0.10 + 0.95 * x, 0, 1); strip([0, 0, 0], [1, 0, 0], 1, [3, 6, 9][fine], true, dark); strip([0.10, 0, 0], [1, 0, 0], 0.93, [3, 6, 9][fine], false, t => dark(0.10 + 0.93 * t), 0.3);
  for (let i = 0; i < N; i++) { const x = 0.11 + 0.83 * i / (N - 1), s = i % 2 ? 1 : -1, a = 0.86 - 0.20 * x + 0.14 * (r() - 0.5), l = (0.42 * (1 - x) ** 0.70 + 0.075) * (0.88 + 0.24 * r()), d = nrm([cos(a), -0.12 + 0.20 * (r() - 0.5), s * sin(a)]), o = [x, 0, 0], ao = t => dark(x + 0.75 * l * t + 0.10 * t); strip(o, d, l, [1, 2, 4][fine], false, ao); if (fine > 1) strip(o, d, l * 0.9, 2, true, ao);
    if (fine && l > 0.17) for (let j = 0; j < (fine > 1 ? 4 : 2); j++) { const t = 0.28 + 0.44 * (j + 0.5 * r()) / (fine > 1 ? 4 : 2), e = j % 2 ? 1 : -1, b = a + e * 0.72, m = l * (1 - t) * 0.72 + 0.03; strip(add(o, d, l * t), nrm([cos(b), -0.10 + 0.24 * (r() - 0.5), s * sin(b)]), m, fine > 1 ? 2 : 1, false, u => ao(t + 0.3 * u)); } }
  return { p: new Float32Array(p), n: new Float32Array(n), c: new Uint8Array(c.map(v => round(v * 255))), i: new Uint16Array(idx) };
}
// where all its boughs are, and which of them carry a light, a ball or a sea star. H: how tall it is
export function fir(tall = 8.6, seed = 411) {
  const r = rng(seed), B = [], L = [], balls = [], stars = []; const one = (y, a, t, l) => { const c = cos(t); B.push({ p: [0.04 * cos(a), y, 0.04 * sin(a)], d: [cos(a) * c, sin(t), sin(a) * c], L: l, s: r(), lit: [0, 0, 0], ph: r() }); };
  for (let y = 0.95; y < tall - 0.45;) { const u = y / tall, l = 2.75 * (1 - u) ** 0.90 + 0.20, n = round(4.4 + 9.6 * (1 - u)), a0 = r() * TAU; for (let i = 0; i < n; i++) one(y + 0.16 * (r() - 0.5), a0 + (i + 0.55 * (r() - 0.5)) / n * TAU, mix(-0.27, 0.70, u ** 1.2) + 0.17 * (r() - 0.5), l * (0.84 + 0.28 * r())); y += 0.145 + 0.215 * (1 - u); }
  for (let i = 0; i < 4; i++) one(tall - 0.62, i / 4 * TAU + 0.4, 1.05 + 0.12 * r(), 0.50); one(tall - 0.60, 0.3, 1.50, 0.58);
  for (const b of B) { const X = b.d, U = nrm(add([0, 1, 0], X, -X[1])), Z = cross(X, U), at = (k, y) => [0, 1, 2].map(j => b.p[j] + b.L * (X[j] * SEAT[k][0] + U[j] * ARCH(SEAT[k][0]) + Z[j] * SEAT[k][1]) + U[j] * y); if (b.p[1] > tall - 0.8) continue; for (let k = b.L > 1.35 ? 0 : b.L > 0.65 ? 1 : 2; k < 3; k++) if (r() < 0.40) { const q = r(), hue = q < 0.22 ? 1 : q < 0.40 ? 2 : q < 0.56 ? 3 : q < 0.76 ? 4 : q < 0.86 ? 5 : 6; b.lit[k] = hue; L.push({ p: at(k, 0.075), u: nrm(add(U, X, 0.5)), hue, ph: (b.ph + k * 0.37) % 1 }); } else if (k === 2 && b.L > 0.5 && r() < 0.34) balls.push({ p: at(k, -0.02), r: 0.055 + 0.05 * r() * min(1, b.L), k: r() * 4.99 | 0 }); }
  return { tall, B, L, balls, stars };
}
// a sea star: R across, lying flat, y up, its arms not quite straight
function seastar(K, R, m, seed = 3) { const r = rng(seed), w = Array.from({ length: 5 }, () => [0.86 + 0.28 * r(), 0.24 * (r() - 0.5)]); for (const s of [1, -1]) loft(K, (u, v) => { const a = v * TAU, i = round(v * 5) % 5, d = a - round(v * 5) / 5 * TAU, arm = abs(d) / (TAU / 10), e = (0.30 + 0.70 * (1 - arm) ** 1.7) * w[i][0], b = a + w[i][1] * u * u * (1 - arm); return [R * u * e * cos(b), s > 0 ? R * 0.15 * (1 - u * u) * (0.5 + 0.5 * (1 - arm)) + R * 0.02 : 0, R * u * e * sin(b)]; }, 7, 60, m, s); }
// a box with soft edges, wrapped, and a ribbon round it both ways with a bow on top. w, h, d: half its size
const soft = (u, v, [w, h, d], n = 11) => { const a = v * TAU, b = (u - 0.5) * PI, q = [cos(b) * cos(a), sin(b), cos(b) * sin(a)], k = (abs(q[0]) ** n + abs(q[1]) ** n + abs(q[2]) ** n) ** (-1 / n); return [q[0] * k * w, q[1] * k * h + h, q[2] * k * d]; };
function bow(K, o, s, m, turn = 0.4) { set(K, o, [cos(turn), 0, sin(turn)], [0, 1, 0], [-sin(turn), 0, cos(turn)], () => { const strip = (P, w, n = 12) => { for (const e of [1, -1]) loft(K, (u, v) => { const q = P(u); return [q[0], q[1], (v - 0.5) * 2 * w(u) + (q[2] ?? 0)]; }, n, 2, m, e); }; for (const e of [1, -1]) { strip(u => [e * s * (0.95 * sin(PI * u) ** 0.8), s * (0.10 + 0.52 * sin(PI * u) * (0.35 + u))], u => s * (0.10 + 0.24 * sin(PI * u))); strip(u => [e * s * 1.05 * u, s * (0.16 * sin(PI * u * 1.1) - 0.30 * u * u) + 0.02, e * s * 0.35 * u], u => s * (0.12 + 0.10 * u), 6); } lathe(K, [[0, 0.02], [s * 0.05, s * 0.17], [s * 0.22, s * 0.19], [s * 0.32, 0.02]], m, 'y', 10); }); }
function gift([w, h, d], paper, hue, tie, big = 1) {
  const K = kit(), k = (w + d) * 0.105; loft(K, (u, v) => soft(1 - u, v, [w, h, d]), 22, 44, (u, v) => M(paper, hue, 0.45 + 0.55 * min(1, (1 - u) * 2.2), clamp(big - 0.5, 0, 1)));
  const over = 0.007, around = (P, side) => loft(K, (u, v) => { const [x, y] = P(u); return side ? [(v - 0.5) * 2 * k, y, x] : [x, y, (v - 0.5) * 2 * k]; }, 44, 2, M('ribbon', tie), side ? 1 : -1), run = a => u => { const t = u * TAU, n = 9, c = cos(t), s = sin(t), q = (abs(c) ** n + abs(s) ** n) ** (-1 / n); return [c * q * (a + over), s * q * (h + over) + h]; }; around(run(w), false); around(run(d), true); bow(K, [0, 2 * h + 0.01, 0], 0.30 * sqrt(w * d) + 0.09, M('ribbon', tie)); return K.done();
}
// one of them is long and flat and has a fin
function plank(L = 1.28, W = 0.27) { const K = kit(), P = (u, v) => { const x = (u * 2 - 1), a = v * TAU, w = W * max(0, 1 - abs(x) ** 2.5) ** 0.55 * (1 - 0.12 * x) + 0.004, t = 0.050 * (1 - 0.55 * x * x), n = 2.6, c = cos(a), s = sin(a), q = (abs(c) ** n + abs(s) ** n) ** (-1 / n); return [x * L, s * q * t + 0.10 * x * x * (x > 0 ? 1 : 0.3), c * q * w]; }; loft(K, P, 40, 28, M('dots', 2, 1, 0.9), -1); loft(K, (u, v) => { const x = -0.92 * L + 0.30 * v * (1 - 0.45 * u), y = -0.04 - 0.24 * u; return [x - 0.10 * u, y, 0.012 * (1 - u)]; }, 6, 8, M('dots', 2, 0.9, 0.9), 1); loft(K, (u, v) => { const x = -0.92 * L + 0.30 * v * (1 - 0.45 * u), y = -0.04 - 0.24 * u; return [x - 0.10 * u, y, -0.012 * (1 - u)]; }, 6, 8, M('dots', 2, 0.9, 0.9), -1);
  for (const x0 of [-0.42, 0.40]) loft(K, (u, v) => { const q = P((x0 + (v - 0.5) * 0.085 / L * 2 + 1) / 2, u), k = 1.03; return [q[0], (q[1] - 0.0) * k + (q[1] > 0 ? 0.004 : -0.004), q[2] * k]; }, 36, 2, M('ribbon', 0), 1); bow(K, [0.40 * L, 0.055, 0], 0.17, M('ribbon', 0), 1.2); return K.done(); }

// a little light in its socket
function lamp(K, l, s = 1) { const [X, Y, Z] = up(l.u), P = L => L.map(q => q.map(v => v * s)); set(K, l.p, X, Y, Z, () => { lathe(K, P([[-0.058, 0.004], [-0.056, 0.017], [-0.014, 0.019], [-0.010, 0.015]]), M('wire'), 'y', 8); lathe(K, P([[-0.012, 0.014], [0.004, 0.022], [0.022, 0.026], [0.044, 0.021], [0.064, 0.010], [0.072, 0]]), M('bulb', l.hue, 1, l.ph), 'y', 10); }); }

// ---------------- the sets ----------------
const ground = (S_, x, z) => { const y = S_.rock?.top?.(x, z) ?? -H; return y > -1.05 * H ? max(y, -H) : -H; };
const TREE = [-24, 76.9];
function xmas(T, day) {
  const F = fir(), [x, z] = TREE, y = ground(T.S, x, z - 0.35), r = rng(77), gifts = [], late = day.m === 0, u = nrm([0.055, 1, 0.075]), lean = [...nrm(cross(u, [0, 0, 1])), ...u, ...cross(nrm(cross(u, [0, 0, 1])), u)], on = v => [0, 1, 2].map(j => [x, y, z][j] + lean[j] * v[0] + lean[3 + j] * v[1] + lean[6 + j] * v[2]), slope = (a, b) => nrm([ground(T.S, a - 0.4, b) - ground(T.S, a + 0.4, b), 0.8, ground(T.S, a, b - 0.4) - ground(T.S, a, min(b + 0.4, A))]);
  const G = [[[0.42, 0.30, 0.34], 'stripes', 0, 0, 1.4], [[0.30, 0.36, 0.30], 'dots', 1, 1, 1.4], [[0.55, 0.20, 0.38], 'dots', 4, 0, 1.0], [[0.24, 0.22, 0.24], 'stripes', 2, 2, 1.5], [[0.34, 0.16, 0.46], 'dots', 3, 1, 1.2], [[0.20, 0.30, 0.20], 'stripes', 1, 0, 1.5]]; G.forEach((g, i) => { const a = [2.85, 3.5, 4.3, 5.1, 5.85, 0.15][i], q = [2.3, 2.9, 2.2, 2.4, 2.75, 2.2][i], px = x + q * cos(a), pz = min(z + q * sin(a), A - 0.8), t = r() * TAU; gifts.push({ key: 'gift' + i, make: () => gift(...g), p: [px, ground(T.S, px, pz) - 0.05, pz], f: [cos(t), 0, sin(t)], u: nrm(add(slope(px, pz), [0.12 * (r() - 0.5), 0, 0.12 * (r() - 0.5)])) }); });
  const tip = 0.44, bx = x + 3.10, bz = z + 0.55, bd = nrm([-0.75, 0, -0.10]), long = nrm([bd[0] * sin(tip), cos(tip), bd[2] * sin(tip)]), face = nrm(cross(cross(long, bd), long)).map(v => -v);
  return { k: 'xmas', name: 'Christmas tree', short: 'Tree', p: on([0, 4.2, 0]), R: 4.6, at: [x, y, z], lean, fir: F, tint: [1, 0.60, 0.40], glow: { p: on([0, 3.0, 0]), c: [15, 9.4, 6.6], far: 28, soft: 7 }, halo: [0, 4.0, 0, 5.4],
    parts: [...['trunk', 'strings', 'balls'].map((key, i) => ({ key, p: [x, y, z], f: lean.slice(0, 3), u, near: [0, 40, 90][i] })), { key: 'top', p: on([0, F.tall - 0.02, 0.06]), f: [0.1, 1, 0], u: nrm([0.30, 0.22, 1]) }, ...gifts, { key: 'plank', make: () => plank(), p: add([bx, ground(T.S, bx, bz) - 0.05, bz], long, 1.22), f: long, u: face }],
    touch: [[1.6, 2.0], [3.6, 1.5], [5.6, 1.0], [7.6, 0.7]].map(([h, q]) => [on([0, h, 0]), q]), lights: F.L.map(l => ({ p: l.p, r: 0.30, c: S.HUE3[l.hue], ph: l.ph })), views: { dist: 11.5, el: 0.07, az: 1.80 },
    who: () => ['Christmas tree', late ? 'still up' : 'two hundred lights, and a star that came by itself'], tale: () => late ? 'It is January. Nobody wants to be the one who takes it down.' : 'Eight and a half meters, with two hundred lights. It was meant for the town square. It sank. The star on top climbed up there by itself.' };
}
// A string of little lights along some places, held up here and there and hanging down in between, never into the ground. P: where it is held; step: how far from light to light
function string(T, P, step, r, sag = 0.16) { const L = [], C = []; let left = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], d = hyp(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = max(2, round(d / 0.14)); for (let j = 0; j < n; j++) { const f = j / n, q = [0, 1, 2].map(k => mix(a[k], b[k], f)); q[1] = max(q[1] - 4 * f * (1 - f) * sag * d, ground(T.S, q[0], q[2]) + 0.07); C.push(q); if ((left -= d / n) <= 0) { left += step * (0.85 + 0.3 * r()); L.push({ p: add(q, [0, 0.045, 0]), u: nrm([r() - 0.5, 1.1, r() - 0.5]), hue: 1 + (L.length * 7 + (r() * 2 | 0)) % 6, ph: r() }); } } } return { L, C }; }
// a stick of candy as tall as a child, with its hook
function cane(h = 1.15) { const K = kit(), N = 34, R = 0.135, S_ = h - R, W = S_ + PI * R, P = i => { const s = i / N * W; if (s < S_) return [0, s, 0]; const a = (s - S_) / R; return [R - R * cos(a), S_ + R * sin(a), 0]; }, tri = (u, v) => { const i = u * N, j = min(N - 1, i | 0), a = P(j), b = P(j + 1), f = i - j, c = [0, 1, 2].map(k => mix(a[k], b[k], f)), t = nrm([b[0] - a[0], b[1] - a[1], 0]), q = v * TAU, r = 0.034 * (u > 0.985 ? 0.75 : 1); return [c[0] - t[1] * cos(q) * r, c[1] + t[0] * cos(q) * r, sin(q) * r]; }; loft(K, tri, N, 14, (u, v) => [STUFF.cane / 31, u, 0.5 + 0.5 * min(1, u * 5), v], 1); return K.done(); }
// lights round the sandy hollow on the reef, and a few things in the sand
function hollow(T, day) {
  const r = rng(1234), [cx, cz] = BOWL.at, rim = (a, k) => { const x = cx + BOWL.a * k * cos(a), z = cz + BOWL.b * k * sin(a); return [x, ground(T.S, x, z) + 0.30, z]; }, run = (a0, a1, n, k) => Array.from({ length: n }, (_, i) => rim(mix(a0, a1, i / (n - 1)), k + 0.07 * (r() - 0.5))), A1 = string(T, run(0.75, 5.35, 19, 1.10), 0.30, r), A2 = string(T, run(1.75, 4.45, 12, 1.52), 0.34, r), F = { L: [...A1.L, ...A2.L], C: [A1.C, A2.C] }, late = day.m === 0;
  const parts = [{ key: 'cords', p: [0, 0, 0], near: 34, make: () => { const K = kit(); for (const C of F.C) pipe(K, C, 0.007, M('wire'), 5); for (const l of F.L) lamp(K, l, 0.8); return K.done(); } }], stand = (key, make, a, k, f, lean = 0.1, sink = 0.04) => { const [x, , z] = rim(a, k), y = ground(T.S, x, z); parts.push({ key, make, p: [x, y - sink, z], f, u: nrm([lean * (r() - 0.5), 1, lean * (r() - 0.5)]), near: 60 }); };
  [[1.35, 0.80], [1.85, 0.86], [2.35, 0.86], [2.85, 0.84], [3.35, 0.82]].forEach(([a, k], i) => stand('cane' + i, () => cane([1.15, 0.95, 1.25, 1.0, 1.1][i]), a, k, [cos(a + 2.2 + i), 0, sin(a + 2.2 + i)], 0.42, 0.10)); [[[0.26, 0.17, 0.22], 'dots', 0, 0, 1.3, 4.05, 0.74], [[0.17, 0.21, 0.17], 'stripes', 1, 1, 1.5, 4.42, 0.80], [[0.33, 0.13, 0.24], 'dots', 2, 2, 1.1, 3.72, 0.86]].forEach(([d, p, h, t, b, a, k], i) => stand('little' + i, () => gift(d, p, h, t, b), a, k, [cos(a * 5), 0, sin(a * 5)], 0.16));
  const c = [cx, BOWL.y + 0.9, cz]; return { k: 'hollow', p: c, R: 8.5, at: [0, 0, 0], tint: [1, 0.62, 0.42], glow: { p: add(c, [-0.8, 0.5, -0.4]), c: [7.0, 4.4, 3.0], far: 15, soft: 5 }, parts, lights: F.L.map(l => ({ p: l.p, r: 0.24, c: S.HUE3[l.hue], ph: l.ph })), touch: parts.slice(1).map(p => [add(p.p, [0, 0.4, 0]), 0.35]), L: 5, views: { dist: 8.5, el: 0.24, az: BOWL.az },
    who: () => ['Lights', 'round the hollow'], tale: () => late ? 'Somebody has to take these down.' : 'Little lights, sugar canes and presents. None of it is hers to eat.' };
}
// what stands about on a day. t: the player's own clock
export const hung = t => { const m = t.getMonth(), d = t.getDate(), L = []; if (m === 11 || m === 0 && d < 7) L.push({ k: 'xmas', m, d }, { k: 'hollow', m, d }); return L; };
const MAKE = { xmas, hollow };

export class Trims {
  // low: on a phone everything is drawn one step coarser
  constructor(life, sim, { low = false } = {}) { this.life = life; this.S = sim; this.low = low; this.list = []; this.key = ''; this.lan = []; this.ready = false; this.near = 1e9; this.eye = null; this.px = 1e-3; }
  // looks at the calendar. What has to be put up is put up, what is over is gone
  day(t) {
    const L = hung(t), key = L.map(q => q.k + (q.n ?? '')).join(); if (key === this.key || !this.S.rock) return; this.key = key; this.list = L.map(q => Object.assign(MAKE[q.k](this, q), { of: this, k_: q.k, k: 'trim', L: 2 })); this.lan = this.list.map(q => q.glow).filter(Boolean); this.spots = {};
    if (this.list.length && !this.ready) { const { G, view } = this.life, P = view.P; P.bough ??= G.program('bough', S.BOUGH_V, S.BOUGH_F); P.trim ??= G.program('trim', S.TRIM_V, S.TRIM_F); P.gleam ??= G.program('gleam', S.GLEAM_V, S.GLEAM_F); G.settle([P.bough, P.trim, P.gleam]).then(() => this.ready = true); }
  }
  get(k) { return this.list.find(q => q.k_ === k); }
  has(q) { return this.list.includes(q); }
  // the geometry is made when somebody comes near enough to see it
  mesh(q, key) {
    const D = this.M_ ??= {}, { G } = this.life, put = m => G.mesh([{ data: m.p, size: 3 }, { data: m.n, size: 3 }, { data: m.c, size: 4 }], m.i); if (D[key]) return D[key]; const part = q.parts.find(p => p.key === key); if (part?.make) return D[key] = put(part.make()); const K = kit(), F = q.fir;
    if (key === 'trunk') { lathe(K, [[-0.3, 0.165], [0.4, 0.155], [1.2, 0.140], [3, 0.110], [5, 0.074], [7, 0.040], [F.tall - 0.45, 0.014]], M('bark', 0, 0.6), 'y', 14); lathe(K, [[0.02, 0.24], [0.05, 0.25], [0.46, 0.25], [0.49, 0.235], [0.49, 0.17]], M('enamel'), 'y', 22); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.5, c = cos(a), s = sin(a); pipe(K, [[0.23 * c, 0.40, 0.23 * s], [0.55 * c, 0.34, 0.55 * s], [0.95 * c, 0.10, 0.95 * s], [1.05 * c, -0.02, 1.05 * s]], 0.036, M('enamel'), 8); latheAt(K, [1.05 * c, -0.03, 1.05 * s], [[0, 0.12], [0.05, 0.11], [0.06, 0]], M('enamel')); } }
    if (key === 'strings') { // the cable goes round and round, from light to light, and hangs a little between them
      const at = F.L.map(l => { const t = (atan2(l.p[2], l.p[0]) / TAU + 1) % 1, y = l.p[1] / 0.62; return { l, s: Math.round(y - t) + t }; }).sort((a, b) => a.s - b.s), P = []; for (let i = 0; i + 1 < at.length; i++) { const a = at[i].l.p, b = at[i + 1].l.p, d = hyp(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = clamp(round(d / 0.22), 1, 7); for (let j = 0; j < n; j++) { const f = j / n, e = sin(PI * f), q = [0, 1, 2].map(k => mix(a[k], b[k], f)), h = hyp(q[0], q[2]) || 1, w = 0.16 * d * e; P.push([q[0] + q[0] / h * w, q[1] - 0.05 - 0.12 * d * e, q[2] + q[2] / h * w]); } } pipe(K, P, 0.0085, M('wire'), 5);
      for (const l of F.L) lamp(K, l); }
    if (key === 'balls') for (const b of F.balls) set(K, [b.p[0], b.p[1] - b.r - 0.035, b.p[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], () => { lathe(K, Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 + i / 12 * PI; return [b.r * sin(a), b.r * cos(a)]; }), M('ball', b.k), 'y', 20); lathe(K, [[b.r * 0.94, 0.020], [b.r * 1.16, 0.019], [b.r * 1.17, 0]], M('cap'), 'y', 10); pipe(K, Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI; return [0.012 * cos(a), b.r * 1.16 + 0.020 * sin(a), 0]; }), 0.0022, M('cap'), 4); });
    if (key === 'top') seastar(K, 0.46, M('star', 0), 5);
    return D[key] = put(K.done());
  }
  // three ways to draw a bough, by how far off it is, with all of them listed for the graphics card
  boughs(q, lod) { const D = this.B_ ??= {}, k = q.k_ + lod; if (D[k]) return D[k]; const m = bough(2 - lod), B = q.fir.B, a = new Float32Array(B.length * 4), b = new Float32Array(B.length * 4), c = new Float32Array(B.length * 4); B.forEach((o, i) => { a.set([...o.p, o.L], i * 4); b.set([...o.d, o.s], i * 4); c.set([...o.lit, o.ph], i * 4); }); return D[k] = Object.assign(this.life.G.mesh([{ data: m.p, size: 3 }, { data: m.n, size: 3 }, { data: m.c, size: 4 }], m.i, [a, b, c].map(data => ({ data, size: 4 }))), { count: B.length }); }
  shine(q) { const D = this.L_ ??= {}; if (D[q.k_]) return D[q.k_]; const L = q.halo ? [{ p: q.halo.slice(0, 3), r: q.halo[3], c: q.tint.map(v => v * 0.040), ph: 0.5 }, ...q.lights] : q.lights, a = new Float32Array(L.length * 4), b = new Float32Array(L.length * 4); L.forEach((l, i) => { a.set([...l.p, l.r], i * 4); b.set([...l.c, l.ph], i * 4); }); return D[q.k_] = Object.assign(this.life.G.mesh([], null, [a, b].map(data => ({ data, size: 4 }))), { count: L.length }); }
  // what the lights throw on everything round them, as the shaders want it: at most three, the nearest ones
  light(eye, glim) { const n = this.ready ? min(3, this.lan.length) : 0, p = this.lp ??= new Float32Array(12), c = this.lc ??= new Float32Array(12); if (n > 0) { const L = this.lan.length > 3 && eye ? [...this.lan].sort((a, b) => hyp(...a.p.map((v, i) => v - eye[i])) - hyp(...b.p.map((v, i) => v - eye[i]))) : this.lan; for (let i = 0; i < n; i++) { p.set([...L[i].p, L[i].far], i * 4); c.set([...L[i].c.map(v => v * glim), L[i].soft], i * 4); } } return { uLans: n, uLanP: p, uLanC: c }; }
  put(_, eye, px = 0) { this.eye = eye; this.px = px; }
  // can it be in the picture at all: not behind the eye, and not lost in the water in between
  seen(q, eye, uIn) { const c = eye.uCam, d = [q.p[0] - c[0], q.p[1] - c[1], q.p[2] - c[2]], l = hyp(...d), f = eye.uFw, far = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; return l < q.R * 1.5 || far > -q.R && (!uIn || l < 95) ? l : 1e9; }
  solid(prop, G, w, base, eye, night, uIn) {
    if (!this.ready || !eye || w.uAir) return; const P = this.life.view.P, uGlim = this.glim; for (const q of this.list) {
      const l = this.seen(q, eye, uIn), k = eye.uPx * max(0.5, l - q.R * 0.7) * (this.low ? 1.6 : 1); if (l > 1e8) continue;
      if (q.fir) { const lod = k < 0.0075 ? 0 : k < 0.026 ? 1 : 2, m = this.boughs(q, w.uFlip < 0 ? 2 : lod); G.use(P.bough, base, eye, w, { uAt: q.at, uLean: q.lean, uNeed: [0.066, 0.072, 0.115][lod], uGlim }); G.draw(m, m.count); }
      for (const p of q.parts) { if (p.near && l > p.near || w.uFlip < 0 && p.near < 60) continue; G.use(P.trim, base, eye, w, { uPos: p.p, uFd: p.f ?? [1, 0, 0], uUd: p.u ?? [0, 1, 0], uSc: p.s ?? [1, 1, 1], uGlim, uAge: 0 }); G.draw(this.mesh(q, p.key)); }
    }
  }
  glow(G, P, base, eye, faces, uIn, pxH) { if (!this.ready) return; const { gl } = G; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const q of this.list) { if (this.seen(q, eye, uIn) > 1e8) continue; const m = this.shine(q); for (const f of faces) { G.use(P.gleam, base, eye, { uFace: f, uCell: [0, 0], uFlip: 1, uAir: false, uPxH: pxH, uAt: q.at, uLean: q.lean ?? FLAT, uGlim: this.glim }); gl.bindVertexArray(m.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m.count); } } }
}
const FLAT = [1, 0, 0, 0, 1, 0, 0, 0, 1], latheAt = (K, o, prof, m) => set(K, o, [1, 0, 0], [0, 1, 0], [0, 0, 1], () => lathe(K, prof, m, 'y', 12));
