// What lies about. Her teeth: she loses one now and then, like all of them, and it can be picked up out of the sand. After a few there is one among them that is nobody's here. And her hoard: she has a
// place in the reef where she puts things, and does not say why.
import { BOWL } from './rock.js';
import { DOOR } from './runs.js';
import { kit, lathe } from './life.js';
import { sewn as skin } from './flotgl.js';
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, DAY = 864e5, TAU = Math.PI * 2, any = L => L[Math.random() * L.length | 0], abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt;
const nrm = v => { const l = hyp(...v) || 1; return v.map(x => x / l); }, HEAPS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
// what she collects, in the order in which it turns up there. L: how large. say: what is on its tag
export const GOODS = {
  sandal: { L: 0.29, t: 'Left sandal', say: 'size 43. There is no right one', n: 'a sandal' }, ball: { L: 0.42, t: 'Your ball', say: 'so that is where it went', n: 'your ball' }, hat: { L: 0.40, t: 'A lady’s hat', say: 'with a label in it: Property of the Bureau', n: 'a hat' },
  duck: { L: 0.24, t: 'Bath duck', say: 'one of twenty', n: 'a duck' }, cone: { L: 0.46, t: 'Traffic cone', say: 'nobody has asked for it back', n: 'a traffic cone' }, clock: { L: 0.16, t: 'Alarm clock', say: 'stopped at ten to four', n: 'an alarm clock' }, board: { L: 0.95, t: 'Half a surfboard', say: 'the other half went home', n: 'half a surfboard' } };
const ORDER = ['sandal', 'ball', 'hat', 'cone', 'duck', 'clock'];
export class Finds {
  constructor(care) { this.c = care; this.items = []; this.t = 0; this.shine = 5; this.hand = null; }
  get E() { return this.c.eco; }
  // n: how many you have picked up. lie: where the others are. old: the one that is not hers has been seen to
  get s() { const E = this.E; return E ? E.s.teeth ??= { v: 1, n: 0, lie: [], next: Date.now() + 1.2 * DAY, old: 0 } : null; }
  get h() { return this.E?.s.hoard ?? null; }
  has(q) { return this.items.includes(q); }
  // ---------------- every now and then ----------------
  step(dt) {
    const c = this.c, s = this.s; if (!s || !c.on) return; c.life().cast.add(this); if ((this.t -= dt) > 0) { this.glint(dt); return; } this.t = 1.1; const now = Date.now(), p = c.pet; if (p && !c.dead && !c.journey.away && now > s.next && s.lie.length < 4) this.shed(); if (this.was !== this.sum) { this.was = this.sum; this.lay(); }
    const h = this.h; if (h && p && !c.dead && now > h.next && c.firsts.has('hoard')) { const k = this.more(); h.next = now + DAY * (3 + 3 * Math.random()); if (k) { this.add(k); c.eco.web.say('hoard'); } }
  }
  get sum() { return `${this.s?.lie.length}:${this.s?.lie[0]?.t}:${this.h?.L.length}:${this.h?.L.at(-1)?.k}:${this.E?.s.t < 0}`; }
  // she has shed one. at: where, if it was in a bite
  shed(at) {
    const c = this.c, s = this.s, r = Math.random, big = s.n >= 5 && !s.old && !s.lie.some(q => q.big) && r() < 0.6, x = at ? at[0] + (r() - 0.5) * 2 : BOWL.at[0] + (r() - 0.5) * 8.4, z = at ? at[2] + (r() - 0.5) * 2 : BOWL.at[1] + (r() - 0.5) * 6; s.next = Date.now() + DAY * (0.9 + 1.4 * r()); if (hyp(x - DOOR.at[0], z - DOOR.at[1]) < 1.7) return; s.lie.push({ x, z, a: r() * TAU, t: Date.now(), L: big ? 0.13 : +(0.0105 * (c.pet?.s.L ?? 3) * (0.8 + 0.3 * r())).toFixed(3), ...(big ? { big: 1 } : {}) }); if (s.n === 0 && s.lie.length === 1) this.first = 3; c.eco.web.say(big ? 'big' : 'tooth');
  }
  // the things themselves, from what is written down
  lay() {
    const R = this.c.sim.rock, out = []; for (const q of this.s.lie) { const y = R.on(q.x, BOWL.y + 0.3, q.z) ?? R.top(q.x, q.z), n = up(R, q.x, y, q.z); out.push({ k: 'find', kind: q.big ? 'old' : 'tooth', rec: q, L: max(0.05, q.L * 1.35), r: max(0.10, q.L), p: [q.x, y + 0.012 + 0.1 * q.L, q.z], n, a: q.a }); }
    const h = this.h; if (h) for (const q of h.L) { const G = GOODS[q.k]; if (G) out.push({ k: 'find', kind: q.k, rec: q, L: G.L, r: 0.55 * G.L, p: q.p, n: q.n ?? [0, 1, 0], a: q.a }); } this.items = out; for (const q of out) { q.who = () => this.who(q); q.touch = () => this.touch(q); }
  }
  who(q) { const G = GOODS[q.kind]; return G ? [G.t, G.say] : q.kind === 'old' ? ['A tooth', 'thirteen centimeters long'] : ['A tooth', `one of ${this.c.w.p === 'his' ? 'his' : 'hers'}. ${this.c.click_} it to pick it up`]; }
  touch(q) {
    const c = this.c, s = this.s; if (q.kind !== 'tooth' && q.kind !== 'old') return false; s.lie.splice(s.lie.indexOf(q.rec), 1); this.t = 0; c.seen = null; c.$('#tag').classList.remove('show'); c.snd.happen({ k: 'uncork' }, c.sim); c.save(); if (q.kind === 'old') { s.old = Date.now(); c.note(`Thirteen centimeters. ${c.name} has never had one like that. Nobody has, for some time.`, 7.5); c.firsts.did('tooth'); return true; }
    s.n++; c.note(s.n === 1 ? `One of ${c.name}’s teeth. ${c.w.S} has about three hundred, and grows new ones all the time.` : s.n < 13 ? `That makes ${HEAPS[s.n]}.` : `That makes ${s.n}.`, s.n === 1 ? 6 : 3); c.redo(); return true;
  }
  // a tooth in the sand catches the light, so that it can be found
  glint(dt) {
    const c = this.c; if ((this.shine -= dt) > 0 || document.hidden) return; this.shine = 2.6 + 2.5 * Math.random(); const L = this.items.filter(q => q.kind === 'tooth' || q.kind === 'old' || !q.rec.seen), q = any(L); if (!q || c.games.on || c.below.on || c.tour.on || c.lit) return; const S = c.sim, w = c.cam.where(q.p, S), e = c.life()?.view ? c.eco.lives.eye : null; if (!w || w[0] < 0.02 || w[0] > 0.98 || w[1] < 0.02 || w[1] > 0.98 || !e) return; const d = q.p.map((v, i) => v - e[i]), l = hyp(...d); if (l > 24) return; for (let t = 0.4; t < l - 0.3; t += 0.35) if (S.rock.d(e[0] + d[0] * t / l, e[1] + d[1] * t / l, e[2] + d[2] * t / l) < 0.01) return;
    const i = document.createElement('i'); i.className = 'glint'; i.style.cssText = `left:${(w[0] * 100).toFixed(2)}%;top:${(w[1] * 100).toFixed(2)}%;--s:${clamp(9 / l, 0.5, 1.5).toFixed(2)}`; i.addEventListener('animationend', () => i.remove()); document.body.append(i);
  }
  // ---------------- her hoard ----------------
  // a hollow in the reef: level ground with rock standing round a good part of it, open to one side, no kelp in it, and not beside the hatch
  nook() {
    const E = this.E, { P, N } = E.rock, R = this.c.sim.rock, K = E.lives?.forest?.at ?? [], L = [...E.nook, ...E.top]; let b = null, bs = -1e9; for (let i = 0; i < 2600; i++) {
      const v = L[Math.random() * L.length | 0], x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (N[v * 3 + 1] < 0.75 || y > -7.5 || y < -25) continue; const d = hyp(x - BOWL.at[0], z - BOWL.at[1]); if (d < 5.2 || d > 34) continue; let flat = 0, wall = 0, open = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, C = Math.cos(a), S = Math.sin(a); if (!(k & 1)) flat += abs(R.d(x + C * 0.6, y + 0.35, z + S * 0.6) - 0.35); if (R.d(x + C * 1.7, y + 0.75, z + S * 1.7) < 0.12) wall++; if (min(R.d(x + C * 2.2, y + 1.0, z + S * 2.2), R.d(x + C * 3.8, y + 1.6, z + S * 3.8)) > 0.7) open++; }
      let s = 1.1 * min(wall, 6) + 0.8 * min(open, 5) - 5.5 * flat - 0.05 * abs(y + 13) - 0.02 * d; if (open < 2 || s < bs) continue; for (const q of K) { const e = hyp((q.x ?? q[0]) - x, (q.z ?? q[2]) - z); if (e < 2.2) s -= 4 * (2.2 - e); } if (s > bs) { bs = s; b = [x, y, z]; } } return b;
  }
  // put one down there, beside the others
  add(k) {
    const E = this.E, R = this.c.sim.rock; if (!this.h) { const at = this.nook(); if (!at) return false; E.s.hoard = { v: 1, at, L: [], next: Date.now() + 3 * DAY }; } const h = this.h, n = h.L.length, G = GOODS[k], a = n * 2.4 + 0.7, r = n ? 0.26 + 0.15 * sqrt(n) : 0, x = h.at[0] + Math.cos(a) * r, z = h.at[2] + Math.sin(a) * r, y = R.on(x, h.at[1] + 0.3, z) ?? h.at[1]; h.L.push({ k, p: [x, y + (REST[k] ?? 0.1) * G.L, z], n: up(R, x, y, z), a: Math.random() * TAU, t: Date.now() }); this.t = 0; this.c.save(); return true;
  }
  more() { const h = this.h, L = ORDER.filter(k => !h?.L.some(q => q.k === k) && (k !== 'duck' || this.c.drift.has('ducks'))); return L[0] ?? null; }
  // ---------------- what it looks like ----------------
  put(B) { if (!this.items.length || !B.k?.tooth) return; for (const q of this.items) if (q.kind === 'tooth' || q.kind === 'old') { const f = [Math.cos(q.a), 0, Math.sin(q.a)], n = q.n, d = f[0] * n[0] + f[2] * n[2], F = nrm([f[0] - n[0] * d, -n[1] * d, f[2] - n[2] * d]); B.put('tooth', q.p[0], q.p[1], q.p[2], q.L, F[0], F[1], F[2], Math.PI / 2 - 0.12, q.kind === 'old' ? 0.8 : 0.2, 0, 0, 0, 0, 0, 0, 0); } }
  solid(prop, G) {
    if (!this.c.on || this.c.below.on) return; const H = this.hand; if (!H && !this.items.some(q => GOODS[q.kind])) return; const M = this.mesh ??= Object.fromEntries(Object.entries({ sandal: sandalMesh, hat: hatMesh, cone: coneMesh, clock: clockMesh, board: boardMesh }).map(([k, f]) => { const m = f().done(); return [k, G.mesh([{ data: m.p, size: 3 }, { data: m.n, size: 3 }, { data: m.c, size: 4 }], m.i)]; })), T = this.c.life().things;
    const one = (k, p, f, u, s) => { const m = k === 'ball' ? T.ballM : k === 'duck' ? T.float?.duckM ?? T.flot?.duckM : M[k]; if (m) prop(m, { uPos: p, uFd: f, uUd: u, uSc: [s, s, s], uAge: 0.4 }); }; for (const q of this.items) if (GOODS[q.kind]) { const n = q.n, f = [Math.cos(q.a), 0, Math.sin(q.a)], d = f[0] * n[0] + f[2] * n[2]; one(q.kind, q.p, nrm([f[0] - n[0] * d, -n[1] * d, f[2] - n[2] * d]), n, q.kind === 'ball' ? 0.21 : q.L); }
    if (H) one(H.k, H.p, H.f ?? [1, 0, 0], H.u ?? [0, 1, 0], H.k === 'ball' ? 0.21 : GOODS[H.k].L);
  }
}
const up = (R, x, y, z) => { const g = [0, 1, 0]; R.over(x, y, z, g); return nrm([g[0] * 0.85, max(0.55, g[1]), g[2] * 0.85]); }, REST = { sandal: 0.06, ball: 0.5, hat: 0.03, duck: 0.27, cone: 0.02, clock: 0.52, board: 0.04 };

// ---------------- how it comes about (firsts.js) ----------------
// something lies on the sand. She has seen it, picks it up, and goes off with it. You may come along
export const HOARD = {
  start(c, a) { const F = c.finds, S = c.sim, T = c.mind.toys; a.max = 170; let k = 'sandal'; if (T.ball && Math.random() < 0.8) k = 'ball'; const b = k === 'ball' ? T.ball.p : (() => { const x = BOWL.at[0] + 2.4 * (Math.random() - 0.5) + 2.6, z = BOWL.at[1] - 1.8 + 1.5 * (Math.random() - 0.5); return [x, (S.rock.on(x, BOWL.y + 0.3, z) ?? BOWL.y) + 0.03, z]; })(); if (!F.h) { const at = F.nook(); if (!at) { a.none = true; return; } F.E.s.hoard = { v: 1, at, L: [], next: Date.now() + 3 * DAY }; F.add('hat'); F.add('cone'); } a.it = k; a.o = { k, from: k === 'ball' ? T.ball : null, p: [...b], to: F.h.at, ph: 'get' }; F.hand = k === 'ball' ? null : { k, p: a.o.p, f: [0.8, 0, 0.6], u: [0, 1, 0] }; c.mind.long = 170; c.mind.go('stash', a.o); c.near(); },
  run(c, a) {
    if (a.none) return 'no'; const m = c.mind, o = a.o, F = c.finds, H = F.h; if (o.ph === 'bring' && !a.said) { a.said = true; if (a.it === 'ball') m.toys.ball = null; c.note(a.it === 'ball' ? `${c.w.S} has the ball, and is going somewhere with it.` : `${c.w.S} has found a sandal, and is going somewhere with it.`, 5); }
    if (o.ph === 'drop' && !a.there) { a.there = a.t; F.add(a.it); F.hand = null; const s = c.sim, az = best(s, H.at); c.follow.stop(); c.chosen = null; c.cam.loose = true; c.cam.focus = [H.at[0], H.at[1] + 0.25, H.at[2]]; c.cam.auto = 0.03; c.cam.go({ dist: 3.4 * (c.cam.aspect < 1 ? 1.35 : 1), el: 0.36, az }); }
    if (a.there && a.t > a.there + 3 && !a.told) { a.told = true; c.note(`${c.w.S} has a place in the reef, and things in it.`, 5); for (const q of H.L) q.seen = 1; } if (a.there && a.t > a.there + 11) return 'done'; return !a.there && m.st !== 'stash' ? 'no' : false;
  },
  end(c, a) { c.finds.hand = null; if (c.mind.st === 'stash') c.mind.idle(); if (a.there) { c.cam.auto = 0; c.near(); } }
};
const best = (S, p) => { let b = 0, bv = -9; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; let m = 9; for (let t = 0.8; t < 3.6; t += 0.35) m = min(m, S.rock.d(p[0] + Math.sin(a) * t, p[1] + 0.25 + 0.36 * t, p[2] + Math.cos(a) * t)); if (m > bv) { bv = m; b = a; } } return b; };
// down to it, take it, and to the place. m.o: { k, p, to, ph }
export function stash(m, dt) {
  const S = m.sim, o = m.o, out = m.out, TL = m.TL, M = S.hunt.mouth(), p = S.st.p, f = S.st.f, q = o.ph === 'get' ? o.from?.p ?? o.p : o.to, d = hyp(q[0] - M[0], q[1] - M[1], q[2] - M[2]), w = hyp(q[0] - p[0], q[2] - p[2]); if (m.t > (m.long ?? 150)) { m.long = null; m.idle(); return out; }
  if (o.ph === 'get') { m.make(w > 2.6 * TL ? [q[0], q[1] + 0.8 * TL, q[2]] : [q[0], q[1] + 0.05 * TL, q[2]], w > 3 * TL ? 0.45 : 0.24, { steep: 1.1, tight: 1, free: w < 1.6 * TL, reach: 2.5 }); m.snap(d - 0.1); if (d < 0.16 * TL + 0.25) { o.ph = 'bring'; S.biteT = S.biteT || 0.1; m.pet.thrill(0.05); } return out; }
  if (o.ph === 'bring') { S.prop = 9; const R = S.b.Rm, at = S.maw(); o.p = at; const h = m.hoard; if (h) { h.hand = { k: o.k, p: at, f: [R[2], R[5], R[8]], u: [R[1], R[4], R[7]] }; } m.make(w > 2.8 * TL ? [q[0], q[1] + 0.9 * TL + 0.5, q[2]] : [q[0], q[1] + 0.20 * TL + 0.25, q[2]], w > 3 * TL ? 0.42 : 0.22, { steep: 1, tight: 1, free: w < 1.5 * TL, reach: 2.5 }); if (d < 0.34 * TL + 0.45) o.ph = 'drop'; return out; }
  if (h_(f)) out.to = [p[0] + f[0] * 9, p[1] + 5, p[2] + f[2] * 9]; out.e = 0.2; out.steep = 1; o.t = (o.t ?? 0) + dt; if (o.t > 4) { m.long = null; m.idle(); } return out;
}
const h_ = f => hyp(f[0], f[2]) > 0.01;

// ---------------- the models ----------------
const ell = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = sqrt(a * a + b * b + d * d), k1 = sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-6 ? -min(...r) : k0 * (k0 - 1) / k1; }, melt = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, tube = (x, y, z, L, r) => { let d = 9; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [x - a[0], y - a[1], z - a[2]], h = clamp((q[0] * e[0] + q[1] * e[1] + q[2] * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2), 0, 1); d = min(d, hyp(q[0] - e[0] * h, q[1] - e[1] * h, q[2] - e[2] * h) - r); } return d; };
// what it is made of, for the shader: see goods() in glsl.js
const stuff = (i, ao = 1) => [0.7, i / 15, ao, 0], shade = (f, p, m) => { let ao = 1; for (const h of [0.03, 0.08]) ao *= clamp(0.4 + 0.6 * f(p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h) / h, 0, 1); return ao; };
// one unit from toe to heel
function sandalMesh() {
  const sole = (x, y, z) => { const w = 0.155 + 0.035 * Math.sin((x + 0.12) * 5.2) + 0.03 * (x > 0.1 ? 1 : 0) * min(1, (x - 0.1) * 5), c = 0.02 * Math.sin(x * 4), a = hyp(max(abs(x) - 0.5 + w, 0), z - c) - w; const b = abs(y - 0.012 * Math.sin(x * 5)) - 0.040; return max(a, b); }, S1 = [[0.27, 0.05, 0.02], [0.22, 0.13, 0.05], [0.08, 0.13, 0.13], [-0.10, 0.04, 0.165]], S2 = [[0.27, 0.05, 0.02], [0.22, 0.13, 0.01], [0.08, 0.12, -0.08], [-0.10, 0.04, -0.135]], strap = (x, y, z) => min(tube(x, y, z, S1, 0.022), tube(x, y, z, S2, 0.022)), f = (x, y, z) => min(sole(x, y, z), strap(x, y, z)); return skin(f, [-0.54, -0.08, -0.24], [0.54, 0.20, 0.24], 46, (p, m) => stuff(strap(...p) < sole(...p) ? 1 : 0, shade(f, p, m)));
}
// a straw hat of the fifties, with a ribbon round it and the end of the ribbon over the brim
function hatMesh() { const K = kit(), P = [[0.010, 0], [0.010, 0.22], [0.008, 0.34], [-0.006, 0.44], [-0.026, 0.50], [-0.022, 0.508], [-0.014, 0.50], [0.006, 0.44], [0.020, 0.34], [0.030, 0.245], [0.10, 0.228], [0.19, 0.208], [0.245, 0.165], [0.262, 0.10], [0.266, 0]], i0 = K.p.length / 3; lathe(K, P, stuff(2), 'y', 60); for (let i = i0; i < K.p.length / 3; i++) { const y = K.p[i * 3 + 1], r = hyp(K.p[i * 3], K.p[i * 3 + 2]); if (y > 0.050 && y < 0.115 && r > 0.2 || r > 0.49) K.c[i * 4 + 1] = 3 / 15; if (r > 0.3) K.p[i * 3 + 1] += 0.05 * Math.sin(Math.atan2(K.p[i * 3 + 2], K.p[i * 3]) * 2 + 0.6) * (r - 0.3) * 5; } lathe(K, [[0.044, 0.243], [0.048, 0.246], [0.108, 0.232], [0.112, 0.226]], stuff(3), 'y', 60); return K; }
function coneMesh() { const K = kit(); lathe(K, [[0.0, 0.30], [0.045, 0.31], [0.055, 0.30], [0.06, 0.205], [0.34, 0.150], [0.341, 0.150]], stuff(8), 'y', 44); lathe(K, [[0.341, 0.150], [0.60, 0.100], [0.601, 0.100]], stuff(1), 'y', 44); lathe(K, [[0.601, 0.100], [0.97, 0.032], [0.985, 0.022], [0.985, 0]], stuff(8), 'y', 44); return K; }
// two bells and a hammer on top, and a face that has stopped
function clockMesh() { const K = kit(); lathe(K, [[-0.20, 0], [-0.20, 0.42], [-0.17, 0.47], [0.15, 0.47], [0.19, 0.45], [0.19, 0.40]], stuff(9), 'x', 44); lathe(K, [[0.175, 0.41], [0.176, 0]], stuff(10), 'x', 40); const f = (x, y, z) => { z = abs(z); return min(ell(x, y, z, [0, 0.56, 0.26], [0.13, 0.11, 0.15]), tube(x, y, z, [[0, 0.44, 0.20], [0, 0.52, 0.25]], 0.025), tube(x, y, z, [[0, -0.36, 0.24], [0, -0.52, 0.34]], 0.030)); }, a = skin(f, [-0.18, -0.58, -0.46], [0.18, 0.72, 0.46], 40, () => stuff(6)), o = K.p.length / 3; for (const k of ['p', 'n', 'c']) for (const v of a[k]) K[k].push(v); for (const i of a.i) K.i.push(i + o); return K; }
// the front half, and where it was bitten through
function boardMesh() { const f = (x, y, z) => { const w = 0.215 * sqrt(max(0, 1 - ((x + 0.45) / 0.98) ** 2)) + 0.012, a = abs(z) - w, b = abs(y - 0.10 * max(0, x - 0.1) ** 2) - 0.032 * (1 - 0.5 * max(0, x) ** 2), d = melt(max(a, b), max(a, b), 0.01), t = Math.atan2(z, 0.30), bite = 0.255 - hyp(x + 0.62, z - 0.02) + 0.018 * Math.sin(t * 34); return max(d, bite, -0.46 - x); }; return skin(f, [-0.56, -0.08, -0.26], [0.56, 0.10, 0.26], 56, (p, m) => stuff(0.255 - hyp(p[0] + 0.62, p[2] - 0.02) + 0.018 * Math.sin(Math.atan2(p[2] - 0.02, 0.30) * 34) > -0.012 || p[0] < -0.452 ? 7 : 5, shade(f, p, m))); }
