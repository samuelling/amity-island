// Where the pictures of the night camera come from. Each is taken, not painted: at the place where the camera stood, by the light of that night and of the flash, with the animal that was there set before the lens
// for the length of one picture (app.js: taken) and gone again with the next. Then it gets the grain, the black and white and the strip along the bottom that cameras of this kind give it.
// Fetched when somebody wants to see the first one. What comes when is in nightcam.js.
import { hyp } from './len.js';
import { DIM, RAFT } from './dim.js';
import { BOWL } from './rock.js';
import { GATE } from './guests.js';
import { LID, HELD } from './buoy.js';
import { Body } from './body.js';
import { Seal } from './hunt.js';
import { WHO } from './bathers.js';
import { ACTS } from './manrig.js';
import { Kitbag, stuff, rbox, shade, melt } from './kitbag.js';
import { sewn } from './flotgl.js';
import { Herring } from './herring.js';
import { emblemSvg } from './license.js';
import { hourOf } from './hour.js';
const { sin, cos, min, max, abs, sqrt, floor, atan2, PI } = Math, TAU = 2 * PI, { H } = DIM, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const W = 720, H_ = 480, HALF = 0.42;
// ---------------- where it can stand ----------------
const floor_ = (S, x, z) => { const y = S.rock?.top?.(x, z) ?? -H; return y > -1.05 * H ? max(y, -H) : -H; };
// p: the lens. q: the bait. dry: up in the air
export function spot(S, k) {
  if (k === 'gate') { const f = GATE.f, r = [-f[2], 0, f[0]], q = mad(GATE.at, f, 3.1); return { p: mad(mad(mad(q, f, 2.3), r, 1.35), [0, 1, 0], 0.35), q: mad(q, [0, 1, 0], -0.15), hung: true }; }
  if (k === 'chain') { const a = nrm([HELD[0] - LID.at[0], 0, HELD[1] - LID.at[1]]), r = [-a[2], 0, a[0]], q = [LID.at[0] + r[0] * 1.9 + a[0] * 0.6, 0, LID.at[1] + r[2] * 1.9 + a[2] * 0.6]; q[1] = floor_(S, q[0], q[2]) + 0.42; const p = mad(mad(q, r, 2.2), a, -0.7); p[1] = floor_(S, p[0], p[2]) + 0.62; return { p, q }; }
  if (k === 'raft') { const R = S.hunt.raft.p; return { p: [R[0] + 2.7, 0.55 + 0.62, R[2] + 0.5], q: [R[0] + 0.1, 0.55 + 0.30, R[2] - 0.2], dry: true }; }
  const x = BOWL.at[0], z = BOWL.at[1], q = [x - 0.2, floor_(S, x - 0.2, z) + 0.42, z], p = [x + 2.35, 0, z + 0.25]; p[1] = max(floor_(S, p[0], p[2]) + 0.58, q[1] + 0.05); return { p, q };
}
// ---------------- posing her ----------------
const quat = (f, u, r) => { const m = [f[0], u[0], r[0], f[1], u[1], r[1], f[2], u[2], r[2]], t = m[0] + m[4] + m[8]; let q; if (t > 0) { const s = sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; } else if (m[0] > m[4] && m[0] > m[8]) { const s = sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; } else if (m[4] > m[8]) { const s = sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; } else { const s = sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; } return q; };
// her with one point of her body, s of the way from snout to tail, at a place; f: which way she heads; bend: how she curves; bite: how far into a bite she is, 0 to 1
function posed(S, { at, s = 0, f, roll = 0, bend = 0, bite = 0 }) {
  const B = new Body(S.P); let F = nrm(f), r = nrm(cross(F, [0, 1, 0])), u = cross(r, F); if (roll) { const c = cos(roll), n = sin(roll), r2 = r.map((v, i) => v * c + u[i] * n); u = u.map((v, i) => v * c - r[i] * n); r = r2; } B.reset(0, 0, 0, 0); B.th.fill(bend); B.q.set(quat(F, u, r)); B.Rm = B.rot(); const sp = B.spine(49, { p: new Float64Array(147), t: new Float64Array(147), v: new Float64Array(147) }), k = Math.round(s * 48) * 3, d = [0, 1, 2].map(i => at[i] - sp.p[k + i]); for (let i = 0; i < 147; i++) sp.p[i] += d[i % 3];
  return { sp, u: [B.Rm[1], B.Rm[4], B.Rm[7]], bite, B };
}
// the state of the picture, with her in it as posed
const drawn = (S, P) => st => { const J = P.bite ? jaws(S, P.bite) : st.jaw; return { spine: P.sp, up: P.u, pec: P.B.pec, jaw: J, roll: P.bite > 0.05 && P.bite < 0.7 ? 1 : 0, p: [P.sp.p[60], P.sp.p[61], P.sp.p[62]] }; };
function jaws(S, u) { const J = S.jaws, keep = {}; for (const k in J) if (Array.isArray(J[k])) keep[k] = [...J[k]]; else if (typeof J[k] !== 'function') keep[k] = J[k]; for (let i = 0; i < 40; i++) J.step(u, 1 / 60, S.P.TL, 0); const o = {}; for (const k in J) o[k] = Array.isArray(J[k]) ? [...J[k]] : J[k]; Object.assign(J, keep); return o; }
// ---------------- what is put before the lens ----------------
class Stage {
  constructor(c, w) { this.c = c; this.w = w; this.B = []; this.F = []; this.O = []; this.M = []; this.D = []; this.shine = []; this.over = []; this.her = null; this.lit = 1; }
  put(B) { for (const a of this.B) if (B.k[a[0]]) B.put(...a); for (const o of this.O) B.crawl(o); }
  fishes(F) { for (const a of this.F) F.put(...a); }
  folk(L) { for (const m of this.M) L.push(m); }
  solid(prop, G) { for (const f of this.D) f(prop, G); }
}
export class Darkroom {
  constructor(c) { this.c = c; this.S = c.sim; this.life = c.life(); }
  async ready() { const L = this.life; await Promise.all([L.deep?.().catch(() => {}), document.fonts?.load('600 20px Text').catch?.(() => {})]); this.bag ??= new Kitbag(L.G); await this.bag.ready(L.base).catch(() => {}); return this; }
  // rec: { k, t, spot, bait, seed }. Gives a picture on a canvas
  async develop(rec) {
    await this.ready(); const c = this.c, S = this.S, L = this.life, P = spot(S, rec.spot), r = rng((rec.seed | 0) % 2147483646 + 1); for (let i = 0; i < 5; i++) r(); const f0 = nrm([P.q[0] - P.p[0], P.q[1] - P.p[1], P.q[2] - P.p[2]]), g = nrm([f0[0], 0, f0[2]]), R = [-g[2], 0, g[0]], j = (r() - 0.5) * 0.05; const w = { S, L, c, P, r, rec, g, R, D: hyp(P.q[0] - P.p[0], P.q[1] - P.p[1], P.q[2] - P.p[2]), f0,
      // a place as the camera sees it: so far to the right, so high above the lens, so far ahead; and one on the ground there
      at: (x, y, z) => [P.p[0] + R[0] * x + g[0] * z, P.p[1] + y, P.p[2] + R[2] * x + g[2] * z], dir: (x, y, z) => nrm([R[0] * x + g[0] * z, y, R[2] * x + g[2] * z]), on: (x, z, h = 0) => { const q = [P.p[0] + R[0] * x + g[0] * z, 0, P.p[2] + R[2] * x + g[2] * z]; q[1] = (P.dry ? 0.55 : P.hung ? P.p[1] - 0.9 : floor_(S, q[0], q[2])) + h; return q; } };
    const T = new Stage(c, w), K = SHOTS[rec.k] ?? SHOTS.none; if (!K.bare && rec.bait !== 'none' && !rec.bare) this.bait(T, w); await K.set?.(T, w, this); const hour = hourOf(new Date(rec.t), 0), H0 = S.hunt, was = { shark: c.look.shark, seals: H0.seals, bare: H0.bare, items: c.finds?.items, hand: c.mind?.toys.hand }; let aim = P.q.map((v, i) => v + (i === 1 ? 0.10 : 0)); if (K.aim) aim = K.aim(w); aim = mad(aim, R, j * 4);
    const cv = await c.picture({ p: P.p, q: aim, w: W, h: H_, half: HALF, look: { hour, day: 1, night: 1, lamp: (P.dry ? 3.2 : 6.5) * T.lit, torch: null, eye: 0.30, flare: null, shark: !!T.her, stirred: 0 }, state: T.her ? drawn(S, T.her) : undefined, before: () => { L.cast.add(T); if (T.seals) { H0.seals = T.seals; H0.bare = !P.dry; } else if (P.dry) { H0.seals = []; H0.bare = false; } if (T.find) c.finds.items = T.find; }, after: () => { L.cast.delete(T); H0.seals = was.seals; H0.bare = was.bare; if (c.finds) c.finds.items = was.items; } });
    const eyes = T.shine.map(([q, s, k]) => { const e = cv.where(q); return e && e[2] > 0.1 ? [e[0], e[1], s * H_ / (2 * HALF * e[2]), k ?? 1] : null; }).filter(Boolean); await film(cv, rec, { r, eyes, over: T.over, dry: P.dry, w }); return cv;
  }
  // the bait: on a stake, or on a line
  bait(T, w) {
    const { P, R, rec } = w, q = P.q, L = this.life, K = L.things, up = [0, 1, 0]; if (P.hung) T.D.push(prop => prop(K.stringM, { uPos: mad(q, up, 0.10), uSc: [0.004, 14, 0.004], uUd: up })); else T.D.push(prop => { const y = P.dry ? 0.55 : floor_(this.S, q[0], q[2]); prop(K.stringM, { uPos: [q[0], y - 0.05, q[2]], uSc: [0.011, q[1] - y + 0.12, 0.011], uUd: up }); });
    if (rec.bait === 'squid') T.B.push(['squid', q[0], q[1] - 0.05, q[2], 0.42, 0.2, 1, 0.1, 0.4, 0.3, 0.2, 0, 0.25, 0, 0, 0, 0]); else if (rec.bait === 'sandwich') { const m = this.lunch ??= (() => { const d = sandwich().done(), G = L.G; return G.mesh([{ data: d.p, size: 3 }, { data: d.n, size: 3 }, { data: d.c, size: 4 }], d.i); })(); T.D.push(prop => prop(m, { uPos: q, uFd: w.dir(0.8, 0.12, 0.5), uUd: nrm([0.1, 1, 0]), uSc: [1, 1, 1], uAge: 0.4 })); } else T.F.push(['mack', q[0], q[1] - 0.06, q[2], 0.34, R[0] * 0.25, -1, R[2] * 0.25, 0.3, 0.37, 0.12, 0.45, 0.45, 0, 0, 0, 0.1]);
  }
  // somebody in a wetsuit. act: what he is doing, R: how he hangs there (x out of his chest, y to the top of his head, z to his right)
  async man(T, who, act, p, Rm, t = 3) { const L = this.life; await L.crew(); const B = this.bag; B.J0 = L.men.m.joints[0]; const w = WHO[who], m = L.men.make({ ...w, wet: 1 }); m.want = ACTS[act](t, w.seed); m.p = p; m.R = Rm; for (let i = 0; i < 40; i++) L.men.rig.step(m, 1 / 30, 1); T.M.push(m); T.D.push(prop => { B.worn(prop, m, 'bottle', 2); B.worn(prop, m, 'mask', 4); B.worn(prop, m, 'finL', 18); B.worn(prop, m, 'finR', 21); }); return m; }
}
// two slices, and what is between them: lettuce, and tuna
function sandwich() { const crust = (x, y, z, c) => rbox(x, y, z, [0, c, 0], [0.085, 0.016, 0.072], 0.014), wave = (x, z) => 0.004 * sin(x * 90) + 0.004 * sin(z * 70 + 1), f = (x, y, z) => min(crust(x, y, z, 0.030), crust(x, y, z, -0.030), rbox(x, y - wave(x, z) - 0.006, z, [0, 0, 0], [0.096, 0.004, 0.083], 0.003), melt(rbox(x, y + 0.008, z, [0, 0, 0], [0.082, 0.010, 0.070], 0.008), rbox(x, y + 0.006, z, [0.02, 0, 0.01], [0.070, 0.012, 0.064], 0.01), 0.01)); return sewn(f, [-0.11, -0.06, -0.10], [0.11, 0.06, 0.10], 40, (p, m) => stuff(abs(p[1]) > 0.016 ? 7 : p[1] > 0.000 ? 8 : 1, shade(f, p, m, [0.006, 0.02]))); }

// ---------------- who has been here ----------------
// set: how it is put before the lens. bare: the bait is gone. aim: where the lens looks, if not at the bait
const Z = 2.4, big = w => clamp(w.S.P.TL / 4, 0.36, 1.35);
export const SHOTS = {
  none: {}, gone: { bare: true },
  her_pass: { set(T, w) { const k = big(w), s = w.r() < 0.5 ? 1 : -1; T.her = posed(w.S, { at: w.at(0.15 * s, 0.32 + 0.35 * k, Z + 0.5 + 1.1 * k), s: 0.28, f: w.dir(s, -0.03, -0.10), bend: 0.05 * s }); } },
  her_teeth: { set(T, w) { const k = big(w); T.her = posed(w.S, { at: w.at(0.05 * k, 0.12 * k, 0.62 + 0.50 * k), f: w.dir(0.12, 0.10, -1), bite: 0.19 }); T.lit = 0.55; }, aim: w => w.at(0, 0.05, 2) },
  her_eye: { set(T, w) { const k = big(w), s = w.r() < 0.5 ? 1 : -1; T.her = posed(w.S, { at: w.at(-0.36 * k * s, 0.05, 0.30 + 0.44 * k), f: w.dir(-s, 0.02, 0.06) }); T.lit = 0.45; }, aim: w => w.at(0, 0.02, 2) },
  her_tail: { bare: true, set(T, w) { const k = big(w); T.her = posed(w.S, { at: w.at(0.55 * k, 0.45, Z + 0.3), s: 0.92, f: w.dir(0.45, 0.10, 1), bend: -0.10 }); } },
  horn: { set(T, w) { const q = w.on(0.05, Z - 0.55, 0.085), f = w.dir(-0.8, 0, -0.45); T.B.push(['horn', q[0], q[1], q[2], 0.95, ...f, 0, 0.31, 0.10, 0, 0, 0.4, 0, 0, 0]); T.shine.push([w.on(-0.30, Z - 0.78, 0.15), 0.013]); } },
  seven: { set(T, w) { const q = w.at(0.2, 0.10, Z + 0.9), f = w.dir(1, -0.04, -0.18); T.B.push(['seven', q[0], q[1], q[2], 2.5, ...f, 0.05, 0.62, -0.10, 0, 0, 2.1, 0.7, 0, 0]); T.shine.push([mad(q, f, 1.05), 0.022]); } },
  leop: { set(T, w) { for (let i = 0; i < 6; i++) { const q = w.on(-1.7 + i * 0.72, Z + 0.35 + 0.42 * i, 0.30 + 0.16 * w.r()), f = w.dir(-1, 0, -0.22 + 0.1 * w.r()); T.B.push(['leop', q[0], q[1], q[2], 1.25 + 0.2 * w.r(), ...f, 0, w.r(), 0.05 * (w.r() - 0.5), 0, 0, w.r() * 6, 0.6, 0, 0]); T.shine.push([mad(q, f, 0.50), 0.012]); } } },
  ray: { set(T, w) { const q = w.at(-0.10, 0.18, Z - 0.55), f = w.dir(0.35, -0.22, -0.9); T.B.push(['ray', q[0], q[1], q[2], 1.15, ...f, 0.25, 0.4, 0, 0, 0, 1.2, 0.8, 0, 0]); T.shine.push([mad(q, f, 0.33), 0.014]); } },
  turtle: { set(T, w) { const q = w.on(0.10, Z - 0.35, 0.17), f = w.dir(-0.35, 0.05, -1); T.B.push(['turtle', q[0], q[1], q[2], 1.05, ...f, 0, 0.7, 0, 0.12, -0.10, 0.5, 0.05, 0, 0]); } },
  mola: { set(T, w) { const q = w.at(0.12, 0.30, Z + 0.25), f = w.dir(-1, 0.03, -0.42); T.B.push(['mola', q[0], q[1], q[2], 1.75, ...f, 0.04, 0.2, 0, 0, 0, 1, 0.5, 0, 0]); T.shine.push([mad(mad(q, f, 0.62), w.dir(0, 0, -1), 0.12), 0.030]); } },
  jelly: { set(T, w) { for (let i = 0; i < 3; i++) { const q = w.at([-0.35, 0.75, -1.2][i], [0.30, 0.62, 0.9][i], Z + [-0.3, 0.9, 1.9][i]); T.B.push(['jelly', q[0], q[1], q[2], 0.42 + 0.1 * w.r(), 0.15, 1, 0.1, 0, w.r(), 0, 0, 1.0, w.r() * 6, 0.8, 0, 0]); } } },
  octo: { bare: true, set(T, w, d) { const G = d.life.guests; if (!G?.den) return; const n = G.octo.length, o = G.giant(false); G.octo.length = n; const q = w.on(0.0, Z - 0.15, 0); o.L = 0.62; o.p = [...q]; o.x = q[0]; o.z = q[2]; o.n = [0, 1, 0]; o.f = w.dir(-0.35, 0, -1); o.lift = 0.10; o.lean = 0.12; o.tone = [0.30, 0.09, 0.05, 0.9]; const N = o.arm.length / 32, r = w.r; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU + 0.2 * (r() - 0.5), curl = 1.6 * (r() - 0.5); for (let k = 0; k < N; k++) { const v = k / (N - 1), b = a + curl * v * v, l = o.L * (0.12 + 1.45 * v), x = q[0] + cos(b) * l, z = q[2] + sin(b) * l, y = floor_(w.S, x, z), R = o.L * (0.090 * (1 - v) ** 0.9 + 0.008), up = w.P.hung || w.P.dry ? q[1] : y, m = (i * N + k) * 4; o.arm[m] = x; o.arm[m + 1] = mix(q[1] + 0.13 * o.L, up + R * 0.6, min(1, v * 3)) + (i === 6 ? 0.55 * v * o.L * 1.2 : 0); o.arm[m + 2] = z; o.arm[m + 3] = R; o.nor[(i * N + k) * 3] = 0; o.nor[(i * N + k) * 3 + 1] = 1; o.nor[(i * N + k) * 3 + 2] = 0; } }
    T.O.push({ x: o.p[0], y: o.p[1] + o.lift * o.L, z: o.p[2], L: o.L, f: o.f, roll: 0, own: o.own, lean: o.lean, ph: 1, arm: o.arm, nor: o.nor, tone: o.tone }); } },
  squid: { set(T, w) { for (let i = 0; i < 8; i++) { const q = w.at((w.r() - 0.5) * 3.4, 0.1 + (w.r() - 0.4) * 1.5, Z + 0.2 + i * 0.5), s = w.r() < 0.5 ? 1 : -1, f = w.dir(s, 0.1 * (w.r() - 0.5), -0.5 + w.r()); T.B.push(['squid', q[0], q[1], q[2], 1.1 + 0.4 * w.r(), ...f, 0, w.r(), 0, 0, w.r(), w.r() * 6, 0.8, 0, 0]); T.shine.push([mad(q, f, -0.10), 0.030, 1.3]); } T.lit = 0.5; } },
  peng: { set(T, w) { const q = w.P.dry ? w.on(-0.05, Z - 0.75, 0.36) : w.at(0.05, 0.06, Z - 0.95), f = w.P.dry ? nrm([w.dir(-0.2, 0, -1)[0] * 0.25, 1, w.dir(-0.2, 0, -1)[2] * 0.25]) : w.dir(0.25, 0.12, -1); T.B.push(['peng', q[0], q[1], q[2], 0.80, ...f, w.P.dry ? 0 : 0.5, 0.4, 0.1, w.P.dry ? 1 : 0, w.P.dry ? 1 : 0, 1.4, w.P.dry ? 0 : 0.9, 0, 0]); }, aim: w => w.P.dry ? w.on(0, Z, 0.45) : w.at(0, 0, 2) },
  fish: { set(T, w) { const q = w.at(0.02, 0.01, 0.42), f = w.dir(0.30, 0.05, -1); T.F.push(['gar', q[0], q[1], q[2], 0.30, ...f, 0, 0.3, 0.10, 0.5, 0.6, 0, 0.1, 0, 0.3]); T.lit = 0.42; }, aim: w => w.at(0, 0, 2) },
  school: { set(T, w) { for (let i = 0; i < 90; i++) { const a = w.r() * TAU, l = 0.7 + 1.5 * sqrt(w.r()), q = w.at(cos(a) * l, 0.35 + (w.r() - 0.5) * 1.5, Z + 0.9 + sin(a) * l), f = w.dir(-sin(a), 0.1 * (w.r() - 0.5), cos(a)); T.F.push(['mack', q[0], q[1], q[2], 0.30 + 0.05 * w.r(), ...f, 0, w.r(), 0.1, 0.1, 0.3, w.r() * 6, 0.6, 0, 0.1]); } } },
  seal: { set(T, w, d) { const s = new Seal(1.45, w.r); pose_(s, w, w.at(0.02, 0.02, 1.35), w.dir(0.10, 0.34, -1)); T.seals = [s]; settle(d, s, w); }, aim: w => w.at(0, 0.02, 2) },
  seal2: { bare: true, set(T, w, d) { const s = new Seal(1.45, w.r); pose_(s, w, w.at(0.10, 0.12, 1.9), w.dir(-0.55, 0.75, 0.15), w.dir(0, 0.3, 1)); T.seals = [s]; settle(d, s, w); }, aim: w => w.at(0, 0.05, 2) },
  gull: { bare: true, set(T, w) { T.over.push({ draw: 'gull' }); } },
  diver: { bare: true, async set(T, w, d) { const x = w.dir(0.25, 0.05, -1), y = nrm([0.12, 1, 0.05]); await d.man(T, 'walt', 'film', w.at(0.15, 0.10, Z + 0.1), frame(x, y)); } },
  behind: { async set(T, w, d) { const x = w.dir(0.1, 0.0, -1), y = nrm([0.05, 1, 0.02]); await d.man(T, 'gus', 'fin', w.at(-0.45, 0.10, Z + 0.2), frame(x, y)); const k = big(w); T.her = posed(w.S, { at: w.at(0.75, 0.55 + 0.2 * k, Z + 1.5 + 0.7 * k), f: w.dir(-0.42, -0.05, -1), bite: 0.12 }); } },
  mh1: { set(T) { T.over.push({ draw: 'mh', pose: 'clutch', mood: 'shock', x: 0.63, y: 1.02, h: 0.80, lamp: true }); } },
  mh2: { set(T) { T.over.push({ draw: 'mh', pose: 'wave', mood: 'happy', x: 0.36, y: 0.98, h: 0.62, turn: -0.22 }); } },
  mh3: { bare: true, set(T) { T.over.push({ draw: 'mh', pose: 'show', mood: 'nervous', x: 0.60, y: 1.0, h: 0.74, crumbs: true }); } },
  shoe: { bare: true, set(T, w) { const q = w.P.q; T.find = [{ k: 'find', kind: 'sandal', rec: {}, L: 0.29, r: 0.2, p: [q[0], q[1] + 0.02, q[2]], n: nrm(w.dir(0.2, 0.35, -1)), a: 1.9 }]; } },
  cone: { bare: true, set(T, w) { const q = w.on(0.05, w.D, 0.01); T.find = [{ k: 'find', kind: 'cone', rec: {}, L: 0.46, r: 0.2, p: q, n: [0, 1, 0], a: 0.4 }]; } },
  blur: { set(T) { T.over.push({ draw: 'eye' }); T.lit = 0.6; } },
  lid: { bare: true, set(T, w) { T.over.push({ draw: 'lid', w }); } },
};
const frame = (x, y) => { const z = nrm(cross(x, y)); y = cross(z, x); return [...x, ...y, ...z]; };
const pose_ = (s, w, p, f, u = [0, 1, 0]) => { s.p = p; s.f = f; const d = f[0] * u[0] + f[1] * u[1] + f[2] * u[2]; s.u = nrm(u.map((v, i) => v - f[i] * d)); s.v = f.map(v => v * 0.2); s.st = w.P.dry ? 'deck' : 'swim'; s.sub = w.P.dry ? 0 : 1; s.damp = 1; };
function settle(d, s, w) { const L = d.life; if (!L.pups) return; const p = [...s.p], f = [...s.f], u = [...s.u]; for (let i = 0; i < 24; i++) { L.pups.step([s], 1 / 30, w.P.p); s.p = [...p]; s.f = [...f]; s.u = [...u]; } }

// ---------------- the film ----------------
const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }), svg = t => image(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(t)}`);
// how much of the moon is lit, 0 to 1, and whether it is growing
export const moon = t => { const a = ((t / 864e5 - 10962.76) / 29.530588 % 1 + 1) % 1; return { lit: (1 - cos(a * TAU)) / 2, waxing: a < 0.5, a }; };
let seal_ = null, plate = null;
async function film(cv, rec, { r, eyes, over, dry, w }) {
  const g = cv.getContext('2d', { willReadFrequently: true }); g.save();
  for (const o of over) if (o.draw === 'mh') await herring(g, o, r); else if (o.draw === 'eye') eye(g, r); else if (o.draw === 'lid') lid(g, cv, w); else if (o.draw === 'gull') await gull(g, r);
  // eyes throw the flash back
  g.globalCompositeOperation = 'lighter'; for (const [x, y, s, k] of eyes) { const R = max(2.4, s * 1.3), q = g.createRadialGradient(x, y, 0, x, y, R * 3.4); q.addColorStop(0, `rgba(255,255,255,${0.95 * k})`); q.addColorStop(0.26, `rgba(235,240,245,${0.85 * k})`); q.addColorStop(0.36, `rgba(180,190,200,${0.22 * k})`); q.addColorStop(1, 'rgba(120,130,140,0)'); g.fillStyle = q; g.fillRect(x - R * 4, y - R * 4, R * 8, R * 8); }
  // what drifts about right in front of the lens, too close to be sharp
  if (!dry) for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H_, n = r(), R = 0.8 + 9 * n ** 5, a = (0.30 - 0.20 * n) * (0.4 + 0.6 * r()), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(200,205,210,${a})`); q.addColorStop(0.72, `rgba(200,205,210,${a * 0.9})`); q.addColorStop(1, 'rgba(200,205,210,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); } g.restore();
  // black and white, by a lamp that is hot in the middle; and the grain
  const I = g.getImageData(0, 0, W, H_), d = I.data; let s = (rec.seed % 100003) * 7919 + 17; for (let y = 0, i = 0; y < H_; y++) { const v = (y - H_ * 0.48) / H_ * 1.35; for (let x = 0; x < W; x++, i += 4) { const u = (x - W / 2) / W * 1.6, q = u * u + v * v; let l = (d[i] * 0.42 + d[i + 1] * 0.42 + d[i + 2] * 0.16) / 255; l *= 1.62 * Math.exp(-q * 1.55); l = l / (l + 0.62) * 1.62; l = l * l * (3 - 2 * min(1, l)) * 0.62 + l * 0.42; s = (s * 1103515245 + 12345) & 0x7fffffff; const n = ((s >> 16 & 255) - 127.5) / 255; l = l * 255 + n * (20 + 26 * l) + 9; const m = 4 * sin(y * 0.8 + s % 3 * 0); l += m * 0.35; d[i] = l * 0.965; d[i + 1] = l * 0.995; d[i + 2] = l * 0.985 + 3; } } g.putImageData(I, 0, 0);
  // the strip
  const B = 34, t = new Date(rec.t), M = moon(rec.t); g.fillStyle = '#07090a'; g.fillRect(0, H_ - B, W, B); seal_ ??= await svg(emblemSvg('#e8ecec', '#07090a', '#e8ecec').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ')).catch(() => null); if (seal_) g.drawImage(seal_, 8, H_ - B + 4, 26, 26); g.fillStyle = '#e8ecec'; g.textBaseline = 'middle'; const y = H_ - B / 2 + 1; g.font = '600 15px Text, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('AMITY ISLAND SHARK BUREAU', 42, y); g.textAlign = 'right';
  const F = Math.round(dry ? 38 + 22 * (0.5 - 0.5 * cos((t.getMonth() + 0.5) / 12 * TAU)) + 4 * r() : 56 + 6 * (0.5 - 0.5 * cos((t.getMonth() - 1) / 12 * TAU))), T = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), D = t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); g.fillText(`${D}   ${T}   ${F}°F`, W - 40, y); { const x = W - 21, R = 9; g.beginPath(); g.arc(x, y - 1, R, 0, TAU); g.fillStyle = '#2b3033'; g.fill(); g.beginPath(); const s_ = M.waxing ? 1 : -1; g.arc(x, y - 1, R, -PI / 2, PI / 2, s_ < 0); g.ellipse(x, y - 1, abs(1 - 2 * M.lit) * R, R, 0, PI / 2, -PI / 2, M.lit > 0.5 === (s_ > 0) ? false : true); g.fillStyle = '#e8ecec'; g.fill(); } void plate;
}
// Miss Herring, who was only checking the glass
async function herring(g, o, r) {
  const h = new Herring(); h.pose = o.pose; h.mood = o.mood; h.look = [-0.6, 0]; h.t = 3 + 4 * r(); h.say = o.mood === 'shock' ? 0.9 : 0; h.acc = 1; h.step(0.1); const e = h.el.querySelector('svg'); e.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); e.setAttribute('width', '668'); e.setAttribute('height', '880'); const I = await svg(e.outerHTML), k = o.h * H_, wd = k * 0.76; g.save(); g.translate(o.x * W, o.y * H_ - 34); g.rotate(o.turn ?? 0.03); g.filter = 'blur(0.9px) saturate(0.6) brightness(0.92)'; g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 26; g.shadowOffsetX = 22; g.drawImage(I, -wd / 2, -k, wd, k); g.restore();
  if (o.lamp) { const x = o.x * W - wd * 0.62, y = o.y * H_ - 34 - k * 0.50, q = g.createRadialGradient(x, y, 0, x, y, 150); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.10, 'rgba(255,255,255,.95)'); q.addColorStop(0.22, 'rgba(230,235,240,.30)'); q.addColorStop(1, 'rgba(200,210,220,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - 150, y - 150, 300, 300); g.restore(); }
  if (o.crumbs) { g.fillStyle = 'rgba(225,220,205,.9)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(o.x * W - wd * 0.15 + (r() - 0.3) * 150, o.y * H_ - 34 - k * (0.75 - 0.6 * r()), 1 + 2.2 * r(), 0, TAU); g.fill(); } }
}
// something that is too big for the picture
function eye(g, r) {
  const x = W * (0.47 + 0.08 * r()), y = H_ * 0.44, R = 168, L = (cx, cy, a, b, S) => { g.save(); g.translate(cx, cy); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, 0, 0, 0, a); for (const [k, c] of S) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(-a, -a, 2 * a, 2 * a); g.restore(); }; g.save(); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(26,28,28,.93)'; g.fillRect(0, 0, W, H_); for (let i = 0; i < 40; i++) L(r() * W, r() * H_, 40 + 90 * r(), 16 + 40 * r(), [[0, `rgba(${90 + 60 * r() | 0},${90 + 50 * r() | 0},88,.30)`], [1, 'rgba(60,60,60,0)']]);
  L(x, y, R * 1.7, R * 1.25, [[0, 'rgba(10,11,11,.95)'], [0.62, 'rgba(14,15,15,.9)'], [1, 'rgba(40,42,42,0)']]); L(x, y, R, R * 0.86, [[0, 'rgba(196,190,168,1)'], [0.55, 'rgba(150,146,126,1)'], [0.90, 'rgba(70,68,60,1)'], [1, 'rgba(20,20,20,0)']]); g.fillStyle = 'rgba(4,5,5,1)'; g.beginPath(); g.ellipse(x + 6, y, R * 0.16, R * 0.62, 0.12, 0, TAU); g.fill(); L(x - R * 0.34, y - R * 0.34, 34, 24, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(240,240,240,.8)'], [1, 'rgba(200,200,200,0)']]); g.fillStyle = 'rgba(16,17,17,.96)'; g.beginPath(); g.ellipse(x, y - R * 1.02, R * 1.6, R * 0.52, -0.10, 0, TAU); g.fill(); g.restore();
}
// light, where there should be none
function lid(g, cv, w) { const c = LID.at, R = LID.R + 0.05, y = floor_(w.S, c[0], c[1]) + 0.13; g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(2.2px)'; g.lineCap = 'round'; for (const [wd, a] of [[26, 0.10], [13, 0.20], [4.5, 0.95]]) { g.strokeStyle = `rgba(255,255,250,${a})`; g.lineWidth = wd; g.beginPath(); let on = false; for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, d = [c[0] + cos(t) * R, y, c[1] + sin(t) * R], away = (d[0] - c[0]) * w.g[0] + (d[2] - c[1]) * w.g[2]; if (away > 0.25 * R) { on = false; continue; } const p = cv.where(d); if (!p) continue; on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; } g.stroke(); } g.restore(); }
async function gull() { /* sits for its own portrait: see set */ }
