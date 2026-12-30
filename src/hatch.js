// The hatch. It lies under the sand of the hollow, and nobody has a record of it. Bat rays, digging for clams, lay it bare a little at a time; the wheel on it takes a grown shark, a strong one, and
// a fish tied to it. What is behind it is the rest of the tank (below.js), and the way by which live prey comes in (runs.js).
import { kit, lathe } from './life.js';
import { RUN, DOOR } from './runs.js';
import { FOODS } from './food.js';
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, TAU = Math.PI * 2, DAY = 86400e3, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, LONG = 3.3;
// one line each, the first time that much of it shows
const TOLD = [[0.10, 'The rays keep going back to the same place.'], [0.42, 'There is something round under the sand.'], [0.985, 'It is a hatch, with a wheel on it.']];
export class Hatch {
  constructor(care) { this.c = care; this.lid = 0; this.tug = 0; this.cry = 0; this.q = { k: 'hatch', p: [DOOR.at[0], DOOR.y + 0.3, DOOR.at[1]], L: 2.3 }; this.at = this.q.p; this.wait = 25; }
  // kept with the reef: it does not go when a shark does. dug: how much of it lies bare. open: when it was opened. told: which lines have been said
  get s() { const E = this.c.eco; return E ? E.s.hatch ??= { v: 1, dug: 0, open: 0, told: 0, runs: 0 } : null; }
  get seen() { return (this.s?.dug ?? 0) > 0.10; } get bare() { return (this.s?.dug ?? 0) >= 0.985; } get open() { return !!this.s?.open; }
  get runs() { return this.c.life()?.runs; }
  // your days have gone by, and the rays have been at it
  away(days) { const s = this.s, W = this.c.eco?.web; if (!s || s.dug >= 1) return; s.dug = clamp(s.dug + days * 0.024 * Math.min(2, W.n.ray), 0, 1); }
  // ---------------- every frame ----------------
  step(dt) {
    const c = this.c, s = this.s, S = c.sim; if (!s || !c.on) return; const E = c.eco, L = c.life(); L.cast.add(this); if (this.lid !== (s.open ? 1 : 0) && !this.act) this.lid = s.open ? 1 : 0; this.tug *= Math.exp(-dt * 5); if (this.act) this.go(dt);
    if (!s.open) { const cam = E.lives.eye, near = cam && hyp(cam[0] - this.at[0], cam[1] - this.at[1], cam[2] - this.at[2]) < 26, L = TOLD[s.told]; if (L && s.dug > L[0] && c.pet && !c.dead && (near || s.told === 0) && (this.wait -= dt) < 0 && !document.hidden) { this.wait = 25; s.told++; c.note(L[1], 5); E.web.say('door', s.told); c.redo(); } return; }
    this.tide(dt);
  }
  // it is open, and the sea is at the other end: every day or two something comes up
  tide(dt) {
    const c = this.c, s = this.s, R = this.runs, now = Date.now(); if (!R || !c.pet && !c.dead) return; if ((this.beat = (this.beat ?? 1) - dt) > 0) return; this.beat = 1.2; const r = s.run; for (const q of R.list) if (q.kind === r?.k) r.n = q.n;
    if (r && (now > r.until || r.n < (r.k === 'tuna' ? 2 : 8))) { R.away(r.k); s.run = null; s.next = now + DAY * (0.5 + 1.1 * Math.random()); c.redo(); return; } if (r && !R.of(r.k) && !c.lapse) R.let_in(r.k, r.n, false);
    if (!r && now > (s.next ?? 0) && !this.act && !c.lapse && !c.tour.on && !c.games.on && !c.below?.on) { const L = c.pet?.s.L ?? 1.4, first = !s.runs, w = E_(c).season, K = Object.keys(RUN).filter(k => L >= (RUN[k].L ?? 0) && k !== s.last), k = first ? 'herr' : pick(K, q => RUN[q].when[w]); if (k) this.surge(k); }
  }
  surge(k) { const c = this.c, s = this.s, q = RUN[k], n = Math.round(q.n * (0.75 + 0.4 * Math.random())), sch = this.runs.let_in(k, n, true); s.runs++; s.last = k; s.run = { k, n, until: Date.now() + DAY * q.days * (0.7 + 0.6 * Math.random()) }; this.cry = 1; E_(c).say('run', k); c.sim.events.push({ k: 'bonk', v: 1.2, p: [...this.at] }); c.snd.happen({ k: 'creak', p: this.at, v: 1.2 }, c.sim); c.note(`${q.a} ${q.one === q.a.toLowerCase() ? 'are' : 'is'} coming up out of the hatch.`, 5); if (!c.firsts.has('run')) c.firsts.did('run'); c.redo(); void sch; }
  // ---------------- your hand on it ----------------
  who() { const s = this.s; return s.open ? ['The hatch', this.act ? 'opening' : 'open. It is dark in there'] : this.bare ? ['A hatch', 'shut. There is a wheel on it'] : s.dug > 0.42 ? ['Something round', 'under the sand, and made of iron'] : ['A bare patch', 'where the rays keep digging']; }
  touch() { const c = this.c, { S, o } = c.w; if (!this.bare) return false; if (this.open) { if (!this.act) c.below?.go(); return true; } if (this.act) return true; const L = c.pet?.s.L ?? 0; if (!c.pet || c.dead) { c.note('It does not move.', 3); return true; } if (L < LONG) { c.note(`The wheel does not move. It would take somebody bigger than ${o}.`, 5); return true; } this.tie(); void S; return true; }
  // buttons, in Play
  acts() { const c = this.c, s = this.s; if (!s || !c.pet || c.dead) return []; if (this.bare && !this.open && c.pet.s.L >= LONG && !this.act) return [c.press('Tie a fish to the wheel', () => this.tie())]; if (this.open && c.below && !this.act) return [c.press('Look down the hatch', () => c.below.go())]; return []; }
  get may() { const c = this.c, m = c.mind, S = c.sim; return c.on && !!c.pet && !c.dead && !c.lapse && !c.games.on && !c.tour.on && !c.family.scene && !S.whale && !S.led && !c.board?.up && !c.seals && !m.toys.line && !m.mouthful && S.mode === 'roam'; }
  // ---------------- the wheel ----------------
  // how hard it is for one of her size: less, the longer she is
  get need() { return clamp(0.42 - 0.30 * ((this.c.pet?.s.L ?? 3) - LONG), 0.06, 0.42); }
  tie() { const c = this.c, S = c.sim; if (!this.may) { c.note('Not now.', 2); return; } if (S.hunt.busy) S.hunt.quit(20); c.firsts.stop(); const m = c.mind; m.idle(); this.act = { k: 'pull', t: 0, tugs: 0, ph: 'come' }; this.bait = { kind: c.food, L: 0.3 + 0.08 * S.P.TL }; m.go('pull', this); c.beside({ fly: 2.6 }); c.redo(); }
  go(dt) {
    const a = this.act, c = this.c, S = c.sim, m = c.mind, s = this.s; a.t += dt; if (a.k === 'pull') { if (m?.st !== 'pull' && !a.won) { this.act = null; this.bait = null; c.redo(); return; } if (a.won && (a.go -= dt) < 0) { this.act = { k: 'swing', t: 0 }; c.follow.stop(); c.cam.focus = [...this.at]; c.cam.auto = 0.05; c.cam.slow = 1.5; c.cam.go({ dist: c.cam.aspect < 1 ? 10 : 7.5, el: 0.42 }); } return; }
    if (a.k === 'swing') { if (!a.cry) { a.cry = 1; c.snd.happen({ k: 'groan', p: this.at, v: 1.2 }, S); c.snd.shot?.('boom', { p: this.at, far: 40, v: 0.8, sea: true, rate: 0.6, at: 3.6 }); } this.lid = ss(0.6, 4.4, a.t); if (a.t > 0.9 && a.t < 5 && Math.random() < dt * 26) c.life().things.fizz([this.at[0] + (Math.random() - 0.5) * 1.6, this.at[1] + 0.1, this.at[2] + (Math.random() - 0.5) * 1.6], [0, 0.7, 0], 14, 0.3, 0.016); if (a.t > 0.8 && a.t < 4 && Math.random() < dt * 7) c.eco.cloud([this.at[0] + (Math.random() - 0.5) * 2.4, this.at[1], this.at[2] + (Math.random() - 0.5) * 2.4], [(Math.random() - 0.5) * 0.4, 0.25, (Math.random() - 0.5) * 0.4], 0.5, 9e-6, 2);
      if (a.t > 7.5) { this.act = null; s.open = Date.now(); s.next = Date.now() + 26e3; c.eco.web.say('hatch'); c.firsts.did('hatch'); c.save(); c.redo(); } }
  }
  // she has it in her teeth, and leans on it
  heave() { const a = this.act, c = this.c, P = c.pet; if (!a || a.won) return true; a.tugs++; this.tug = 1; c.snd.happen({ k: 'groan', p: this.at, v: 0.5 + 0.15 * a.tugs, rate: 1.5 - 0.15 * a.tugs }, c.sim); c.cam.shake = 0.35; const can = P.might >= this.need || P.s.L > 4.6; P.train(1, 6); if (a.tugs >= 3) { if (can) { a.won = true; a.go = 1.2; this.lift = 0.2; } else { c.note(`It gave a little. ${c.name} is not strong enough yet. Racing and leaping build muscle.`, 6); this.act = null; } this.bait = null; P.eat(0.6, FOODS[c.food]?.e ?? 7, c.food); c.redo(); return true; } return false; }
  // ---------------- what it looks like ----------------
  // prop: how a stiff thing is drawn (things.js). It comes up out of the sand as the sand goes
  solid(prop, G) {
    const s = this.s; if (!s || s.dug < 0.02 || !this.c.on || this.c.below.on) return; const M = this.mesh ??= Object.fromEntries(Object.entries({ ring: ringMesh(), lid: lidMesh(), wheel: wheelMesh(), dark: darkMesh() }).map(([k, m]) => [k, G.mesh([{ data: m.p, size: 3 }, { data: m.n, size: 3 }, { data: m.c, size: 4 }], m.i)]));
    const y = DOOR.y - 0.44 * (1 - ss(0, 1, s.dug)) ** 1.0, p = [DOOR.at[0], y, DOOR.at[1]], tilt = 0.10 * (1 - s.dug), u = [tilt, 1, tilt * 0.6]; prop(M.ring, { uPos: p, uUd: u }); const o = this.lid, a = o * 1.92 + 0.05 * this.tug, c = Math.cos(a), z = Math.sin(a), R = DOOR.R + 0.05;
    // the lid turns about its hinge, on the side away from the reef's middle
    const h = [p[0] - R, y + 0.17, p[2]], l = [h[0] + R * c, h[1] + R * z, h[2]], f = [c, z, 0], n = [-z + u[0] * (1 - o), c, u[2] * (1 - o)]; prop(M.lid, { uPos: l, uFd: f, uUd: n }); prop(M.wheel, { uPos: [l[0] + n[0] * 0.30, l[1] + n[1] * 0.30, l[2] + n[2] * 0.30], uFd: [Math.cos(this.turn_ ?? 0.4) * f[0], f[1], Math.sin(this.turn_ ?? 0.4)], uUd: n }); if (o > 0.02) prop(M.dark, { uPos: [p[0], y + 0.150, p[2]] });
  }
}
const E_ = c => c.eco.web, pick = (L, w) => { let S = L.reduce((a, k) => a + w(k), 0) * Math.random(); for (const k of L) if ((S -= w(k)) <= 0) return k; return L[0]; };
// how she does it: down to the wheel, takes the fish that is tied to it, and pulls for as long as it does not come
export function pull(m, dt) {
  const S = m.sim, st = S.st, p = st.p, f = st.f, TL = m.TL, out = m.out, H = m.o; if (!H?.act || m.t > 70) { S.n.shake = 0; m.idle(); return out; } const g = [H.at[0], DOOR.y + 0.55, H.at[2]], M = S.hunt.mouth(), d = hyp(M[0] - g[0], M[1] - g[1], M[2] - g[2]); if (!m.ph) { m.ph = 'come'; m.g = 0; } m.g += dt;
  if (m.ph === 'come') { S.n.shake = 0; const w = hyp(p[0] - g[0], p[2] - g[2]); m.make(w > 2.6 * TL ? [g[0], g[1] + 0.9 * TL, g[2]] : g, w > 3 * TL ? 0.5 : 0.24, { steep: 1.0, tight: 1, free: w < 2 * TL, reach: 2 }); if (d < 0.20 * TL + 0.35 && m.g > 1) { m.ph = 'hold'; m.g = 0; m.n_ = 0; S.biteT = 0.02; } return out; }
  // hold: her head stays at the wheel while the rest of her pulls
  const l = hyp(f[0], f[2]) || 1; S.prop = 15; S.n.shake = 0.55 * (0.5 + 0.5 * Math.sin(m.g * 5)); const v = st.v, b = S.b, e = [g[0] - M[0], g[1] - M[1], g[2] - M[2]], V = b.inv(e.map((x, i) => clamp(x * 1.8, -0.8, 0.8) - v[i] * 0.2)); for (let i = 0; i < 3; i++) b.V[i] += (V[i] - b.V[i]) * Math.min(1, dt * 2.4); out.to = [p[0] + f[0] / l * 9, p[1] - 1.5, p[2] + f[2] / l * 9]; out.e = 0.32; out.free = true; out.steep = 1; if (m.g > 1.7 * ((m.n_ ?? 0) + 1)) { m.n_++; if (H.heave()) { S.n.shake = 0; m.idle(); m.t = -4; } } return out;
}
// ---------------- the model ----------------
const paint = (i, ao = 1) => [0.6, i / 15, ao, 0], RUST = 11, IRON = 12;
function torus(K, R, r, y, m, N = 40, n = 10) { const o = K.p.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= n; j++) { const a = i / N * TAU, b = j / n * TAU, c = Math.cos(b), q = [Math.cos(a) * c, Math.sin(b), Math.sin(a) * c]; K.p.push(Math.cos(a) * R + q[0] * r, y + q[1] * r, Math.sin(a) * R + q[2] * r); K.n.push(...q); K.c.push(...m); if (i < N && j < n) { const k = o + i * (n + 1) + j; K.i.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } } }
const block = (K, c, h, a, m) => { const C = Math.cos(a), Z = Math.sin(a), T = v => [c[0] + v[0] * C - v[2] * Z, c[1] + v[1], c[2] + v[0] * Z + v[2] * C], [x, y, z] = h, q = (...v) => K.quad(...v.map(T), m); q([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]); q([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]); q([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]); q([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]); q([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]); };
function ringMesh() { const K = kit(), R = DOOR.R; lathe(K, [[-0.40, R + 0.36], [0.06, R + 0.36], [0.085, R + 0.335], [0.09, R + 0.30], [0.09, R + 0.13], [0.12, R + 0.11], [0.16, R + 0.10], [0.17, R + 0.07], [0.165, R + 0.03], [0.13, R + 0.005], [-0.40, R]], paint(RUST), 'y', 64); for (let i = 0; i < 20; i++) { const a = (i + 0.5) / 20 * TAU; lathe_at(K, [Math.cos(a) * (R + 0.23), 0.09, Math.sin(a) * (R + 0.23)], 0.036, 0.035, paint(IRON), 6); } for (const s of [-1, 1]) block(K, [-(R + 0.13), 0.20, 0.17 * s], [0.13, 0.10, 0.045], 0, paint(IRON)); return K.done(); }
// a bolt head
function lathe_at(K, p, r, h, m, n) { const o = K.p.length / 3; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, P = (t, y) => [p[0] + Math.cos(t) * r, p[1] + y, p[2] + Math.sin(t) * r]; K.quad(P(b, 0), P(a, 0), P(a, h), P(b, h), m); } const e = K.p.length / 3; K.p.push(p[0], p[1] + h, p[2]); K.n.push(0, 1, 0); K.c.push(...m); for (let i = 0; i <= n; i++) { const a = i / n * TAU; K.p.push(p[0] + Math.cos(a) * r, p[1] + h, p[2] + Math.sin(a) * r); K.n.push(0, 1, 0); K.c.push(...m); if (i < n) K.i.push(e, e + 2 + i, e + 1 + i); } void o; }
function lidMesh() { const K = kit(), R = DOOR.R + 0.045; lathe(K, [[-0.05, 0], [-0.05, R - 0.02], [-0.045, R], [0.0, R], [0.02, R - 0.02], [0.045, R * 0.90], [0.10, R * 0.62], [0.13, R * 0.34], [0.145, R * 0.17], [0.20, 0.13], [0.26, 0.12], [0.27, 0.10], [0.27, 0]], paint(RUST), 'y', 64); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; block(K, [Math.cos(a) * R * 0.54, 0.085, Math.sin(a) * R * 0.54], [R * 0.36, 0.070, 0.022], a, paint(IRON, 0.9)); } block(K, [-(R + 0.02), 0.02, 0], [0.12, 0.045, 0.11], 0, paint(IRON)); return K.done(); }
function wheelMesh() { const K = kit(); torus(K, 0.40, 0.030, 0.10, [0.8, 0.5, 1, 1]); torus(K, 0.075, 0.034, 0.10, [0.8, 0.5, 1, 1], 18, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; block(K, [Math.cos(a) * 0.235, 0.10, Math.sin(a) * 0.235], [0.165, 0.016, 0.020], a, [0.8, 0.5, 1, 1]); } lathe(K, [[-0.06, 0.036], [0.15, 0.036], [0.165, 0.028], [0.165, 0]], [0.8, 0.5, 1, 1], 'y', 14); return K.done(); }
// what one sees of the way down: a hole with a wall that is soon lost in the dark
function darkMesh() { const K = kit(), R = DOOR.R + 0.02, N = 48, P = [[0, 1], [0.12, 0.30], [0.30, 0.10], [1, 0.0]]; const o = K.p.length / 3; for (let j = 0; j < P.length; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, r = R * (1 - P[j][0]); K.p.push(Math.cos(a) * r, 0, Math.sin(a) * r); K.n.push(0, 1, 0); K.c.push(1.0, 1, P[j][1], 0); if (j < P.length - 1 && i < N) { const k = o + j * (N + 1) + i; K.i.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } } return K.done(); }
