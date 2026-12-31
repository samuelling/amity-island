// A tour of the tank: the eye swims about by itself, from one thing worth a look to the next, and says what it is. It moves as a diver would, gathering way and losing it again,
// round the rock or over it and never through it. Take hold of the picture and it waits. Let go, and after a while it goes on from there.
import { DIM, BUOY } from './dim.js';
import { mulT } from './view.js';
import { BOWL, ISLE } from './rock.js';
import { GROWS } from './garden.js';
import { GATE } from './guests.js';
const { A, H, BASE } = DIM, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), nrm = v => { const l = hyp(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, round = (Q, R, az, el) => [Q[0] + R * Math.sin(az) * Math.cos(el), Q[1] + R * Math.sin(el), Q[2] + R * Math.cos(az) * Math.cos(el)];
// what comes after what, so that near follows far and she is never long out of sight
const TURN = ['reef', 'plant', 'her', 'beast', 'place', 'plant', 'beast', 'her', 'reef', 'beast', 'plant', 'place'], EDGE = A - 1.6, SIZE = { crab: 0.24, star: 0.17, urchin: 0.12, lobster: 0.5, sun: 0.7, jelly: 0.8, octo: 0.9 };

export class Sights {
  // c: the pet's page, which knows its way about the tank in both modes. show(name, words): what stands on the plate, or nothing
  constructor(c, show = () => {}) { Object.assign(this, { c, show, on: false, mark: [0, 0, 0], p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 1], u: null, w: null, had: new Map(), n: 0, i: 0, hold: 0, t: 0, fly: 0, shot: null, r: Math.random }); }
  get S() { return this.c.sim; } get E() { return this.S.eco; } get cam() { return this.c.cam; } get K() { return this.cam.aspect < 1 ? 1.3 : 1; }
  start() {
    const c = this.c, cam = this.cam; c.endFilm(); c.chosen = null; c.follow.stop(); c.dir.stop(); this.on = true; this.hold = 0; this.i = 0; this.shot = null; cam.auto = cam.chase = cam.hers = cam.slow = 0; cam.focus = this.mark; this.take(); this.turned?.(true); const out = Math.max(Math.abs(this.p[0]), Math.abs(this.p[2])) > A || this.p[1] < -H; this.go(out ? this.hall() : null, out);
  }
  stop() { if (!this.on) return; this.on = this.film = false; this.shot = null; this.cam.rig = null; this.dark(false); this.show(null); this.turned?.(false); }
  // from where the eye is now
  take() { const T = this.S.tank, cam = this.cam, in_ = v => mulT(T.R, v.map((x, i) => x - T.p[i])); this.p = in_(cam.pos); this.q = in_(cam.tgt); this.v = [0, 0, 0]; this.u = this.w = nrm(sub(this.q, this.p)); this.l = dist(this.q, this.p); this.mark.splice(0, 3, ...this.q); cam.rig = this; }
  // somebody has taken hold of the picture
  hand() { if (!this.on) return; if (this.film) { this.cut_(); this.shot = this.her() ?? this.under(); this.told = ''; } this.hold = 9; this.cam.rig = null; }
  cut_() { this.film = false; this.c.dir.stop(); this.cam.focus = this.mark; this.cam.slow = 0; }
  skip() { if (!this.on) return; if (this.hold > 0) { this.hold = 0; this.take(); } this.go(); }
  dark(on) { globalThis.document?.body.classList.toggle('blink', on); }
  // ---------------- what there is to see ----------------
  go(shot = null, cut = false) {
    for (let k = 0; !shot && k < TURN.length; k++) { const w = TURN[this.i++ % TURN.length]; shot = this[w](); } if (!shot) shot = this.reef() ?? this.under(); this.n++; this.had.set(shot.id, this.n); const from = this.shot; this.shot = shot; this.t = 0; this.fly = 0; this.there = false; this.told = ''; this.way = null; this.wayT = 0; this.show(null);
    if (cut || shot.cut || from?.cut) { this.cutT = 0.32; this.dark(true); } }
  // the ones not seen for longest first, and of those the nearest
  best(L, id, at) { let b = null, s = 1e9; for (const q of L) { const last = this.had.get(id(q)), v = (last ? 60 - Math.min(55, (this.n - last) * 2) : -14) + dist(at(q), this.p) * 0.35 + 9 * this.r(); if (v < s) { s = v; b = q; } } return b; }
  // from which side something on the rock is best looked at: with room to stand, from in front, nothing between, and not from the far side
  side(Q, R, el, u = null) {
    const K = this.S.rock; let az = 0, best = -99; for (let i = 0; i < 32; i++) { const a = i / 32 * 6.28318, e = round(Q, R, a, el); let d = Math.min(1.2, K?.d(...e) ?? 9); if (Math.max(Math.abs(e[0]), Math.abs(e[2])) > EDGE) d -= 4; for (let k = 0.3; k < 0.95; k += 0.16) if ((K?.d(...mad(Q, sub(e, Q), k)) ?? 9) < 0.06) d -= 0.7; const f = nrm([this.p[0] - Q[0], 0, this.p[2] - Q[2]]); d += 0.35 * (Math.sin(a) * f[0] + Math.cos(a) * f[2]) + (u ? 0.6 * (Math.sin(a) * u[0] + Math.cos(a) * u[2]) : 0); if (d > best) { best = d; az = a; } } return best < -1.5 ? null : az;
  }
  her() {
    const c = this.c, S = this.S; if (S.n.dead || S.shown === false || c.on && (!c.pet || c.dead)) return null; const TL = S.P.TL, K = this.K, st = () => S.st, k = this.hers_ = ((this.hers_ ?? -1) + 1) % 3, across = () => { const f = st().f, l = hyp(f[0], f[2]) || 1; return [-f[2] / l, 0, f[0] / l]; }, r0 = across(), s = (this.p[0] - st().p[0]) * r0[0] + (this.p[2] - st().p[2]) * r0[2] < 0 ? -1 : 1, name = c.on ? c.name : 'White shark', text = () => this.live?.() ?? '';
    if (k === 1) { let e = null; return { id: 'her', name, text, T: 13, near: 1, q: () => mad(st().p, st().f, 0.12 * TL), e: t => { if (!this.there || !e) e = mad(mad(st().p, st().f, 3.4 * TL + 1), across(), s * 0.75 * TL); return e; } }; }                      // she comes toward you, and past
    if (k === 2) { const e = () => { const p = st().p; return mad(mad([p[0], p[1] - 1.35 * TL * K - 1, p[2]], st().f, -0.25 * TL), across(), s * 0.35 * TL); }; if ((S.rock?.d(...e()) ?? 9) > 1.5) return { id: 'her', name, text, T: 11, near: 1, q: () => mad(st().p, st().f, 0.05 * TL), e }; }                      // from below, against the light
    return { id: 'her', name, text, T: 14, near: 1, q: () => mad(st().p, st().f, 0.04 * TL), e: t => mad(mad([st().p[0], st().p[1] + 0.10 * TL, st().p[2]], across(), s * 1.55 * TL * K), st().f, 0.55 * TL * Math.cos(t * 0.21)) };
  }
  beast() {
    const c = this.c, E = this.E, S = this.S, R = S.rock, G = c.life()?.guests, L = [...(E?.swim ?? []).filter(q => !q.under), ...(E?.walk ?? []), ...(G ? [...G.list.filter(a => !a.leave && a.st !== 'net'), ...G.jel, ...G.octo, ...G.crew] : []), ...S.hunt.seals.filter(q => q.wild && q.st !== 'gone' && q.st !== 'held'), ...(c.on ? c.family.bodies : [])].filter(q => q.p && (R?.d(...q.p) ?? 9) > -0.05 && Math.max(Math.abs(q.p[0]), Math.abs(q.p[2])) < EDGE - 1), key = q => `b-${q.wild ? 'seal' : q.kin ?? q.k}`, one = new Map(); for (const q of L) { const k = key(q), o = one.get(k); if (!o || dist(q.p, this.p) < dist(o.p, this.p)) one.set(k, q); }
    const C = c.life()?.shoal; if (C?.c && C.n > 20) one.set('b-mack', { school: C, p: [...C.c] }); const q = this.best([...one.values()], v => v.school ? 'b-mack' : key(v), v => v.p); if (!q) return null; if (q.school) return this.school(C);
    const l = SIZE[q.k] ?? q.L ?? 0.42, wide = (q.k === 'white' ? clamp(l * 2.5, 3.2, 13) : q.wild ? l * 2.5 : clamp(l * (l > 1.2 ? 3.4 : 5), 0.75, 7)) * this.K, air = q.p[1] > 0, el = q.wild ? 0.17 : air ? 0.25 : l < 0.3 ? 0.45 : q.p[1] > BOWL.y + 3 ? 0.12 : 0.30, az = this.side(q.p, wide, el) ?? 0, who = () => c.who(q), rate = 0.06 * (this.r() < 0.5 ? -1 : 1);
    return { id: key(q), name: () => who()[0], text: () => who()[1], T: 9.5, near: Math.min(0.5, wide * 0.4), q: () => q.p, e: t => round(q.p, wide, az + rate * t, el), ok: () => c.here(q) && !q.under };
  }
  // something is coming up out of the gate: the tour goes and looks, if there is one going on
  visit(q) { if (!this.on || this.hold > 0 || this.film) return; const c = this.c, az = this.side(q.p, 5 * this.K, -0.1) ?? 0; this.go({ id: 'wash', name: () => c.who(q)[0], text: () => c.who(q)[1], T: 20, near: 0.8, q: () => q.p, e: t => round(q.p, 5 * this.K, az + 0.05 * t, -0.12), ok: () => c.drift.owns(q) }); }
  school(C) { const az = this.side(C.c, 7.5 * this.K, 0.1) ?? 0; return { id: 'b-mack', name: 'Mackerel', text: () => c_(this.c.who({ school: C })[1]), T: 11, near: 1.2, q: () => C.c, e: t => round(C.c, 7.5 * this.K, az + 0.07 * t, 0.1) }; }
  plant() {
    const G = this.c.keeper?.guide, W = G && this.E?.web; if (!W?.garden) return null; const L = Object.keys(GROWS).filter(k => G.here(k)); for (let i = 0; i < 6 && L.length; i++) { const k = this.best(L, v => `p-${v}`, () => this.p); L.splice(L.indexOf(k), 1); const f = G.find(k); if (!f) continue; const { p, u, L: l } = f, m = clamp(l * 4.4, 0.6, 5.5) * this.K, Q = mad(p, u, l * 0.35), az = this.side(Q, m, 0.34, u); if (az === null) continue; const s = this.r() < 0.5 ? -1 : 1;
      return { id: `p-${k}`, name: GROWS[k].one, text: GROWS[k].does, T: 8.5, near: Math.min(0.35, m * 0.42), q: () => Q, e: t => round(Q, m * (1 - 0.012 * t), az + s * 0.035 * (t - 4), 0.34) }; } return null;
  }
  // along the rock at arm's length, a little faster than one would swim
  reef() {
    const R = this.S.rock; if (!R) return null; let b = null; for (let i = 0; i < 26; i++) { const y = -8 - 17 * this.r(), a = this.r() * 6.283, c = Math.cos(a), s = Math.sin(a); for (let q = 2; q < 55; q += 0.6) { const e = [BOWL.at[0] + c * q, y, BOWL.at[1] + s * q]; if (Math.max(Math.abs(e[0]), Math.abs(e[2])) > EDGE - 3) break; const d = R.d(...e); if (d > 3 && d < 4) { const v = dist(e, this.p) * 0.2 - 0.12 * Math.min(0, y + 14) + 7 * this.r() + (this.last && dist(e, this.last) < 14 ? 9 : 0); if (!b || v < b.v) b = { v, e }; break; } } } if (!b) return null;
    const e = b.e, y = e[1], s = this.r() < 0.5 ? -1 : 1, g = [0, 1, 0], d_ = () => { R.grad(...e, g); const h = hyp(g[0], g[2]) || 1; return [g[2] / h * s, 0, -g[0] / h * s]; }; let at = 0, w = d_(); this.last = [...e]; const n = this.c.keeper?.guide?.now ?? 0;
    return { id: 'reef', name: y > -13 ? 'The crest' : y > -19 ? 'The slope' : 'The wall', text: () => y > -13 ? n ? `${n} kinds live on the reef and round it now.` : 'The top of the reef, where the light is.' : `${Math.round(-y)} meters down. ${y > -19 ? 'Weeds thin out here, and animals take their place.' : 'Too dark for most weeds. What grows here lives on plankton.'}`, T: 17, near: 1.6, q: () => mad(mad(e, w, 3.5), g, -3.3).map((v, i) => i === 1 ? v - 0.6 : v),
      e: t => { const dt = clamp(t - at, 0, 0.1); at = t; if (dt > 0) { const f = d_(), k = Math.min(1, dt * 1.6); w = nrm(w.map((v, i) => v + (f[i] - v) * k)); const d = R.d(...e); for (let i = 0; i < 3; i++) e[i] += dt * (w[i] * 0.85 + g[i] * clamp(3.2 - d, -0.6, 1.5) * 0.7); e[1] += dt * (y - e[1]) * 0.25; for (const i of [0, 2]) e[i] = clamp(e[i], -EDGE, EDGE); } return e; } };
  }
  place() {
    const c = this.c, W = this.E?.web, S = this.S, L = [['forest', () => (this.E?.s.kelp ?? 0) > 0.12], ['isle', () => true], ['bell', () => !!S.buoy], ['under', () => true], ['gate', () => !!W], ['hall', () => true], ['whale', () => S.whale?.st === 'float']].filter(q => q[1]()); L.sort((a, b) => (this.had.get(a[0]) ?? 0) - (this.had.get(b[0]) ?? 0) + 0.5 * (this.r() - 0.5)); for (const [k] of L) { const s = this[k](); if (s) return s; } return null;
  }
  // up among the kelp, toward the light
  forest() {
    const f = this.c.keeper?.guide?.find('kelp'); if (!f) return null; const [x, y, z] = f.p, m = 2.6 * this.K, az = this.side([x, y + 2, z], m, 0) ?? 0, top = Math.min(-2.6, y + 9), T = 15; return { id: 'forest', name: 'Giant kelp', text: 'The forest. It feeds, shelters and shades nearly everyone else here.', T, near: 0.8, e: t => round([x, y + 1.6 + (top - y - 1.6) * ss(0, T, t) * 0.75, z], m, az + 0.05 * t, 0), q: t => [x, Math.min(-0.3, y + 1.6 + (top - y - 1.6) * ss(0, T, t) * 0.75 + 3.6), z] };
  }
  // round the island, over the water
  isle() {
    const n = this.S.hunt.seals.filter(s => s.wild && s.st === 'deck').length, Q = [ISLE.at[0], 0.9, ISLE.at[1]], R = 17 * (this.K > 1 ? 1.2 : 1), a0 = Math.atan2(-ISLE.at[0], -ISLE.at[1]) + 0.9 * (this.r() - 0.5), s = this.r() < 0.5 ? -1 : 1; return { id: 'isle', name: 'The island', text: n ? `${['One fur seal', 'Two fur seals', 'Three fur seals', 'Four fur seals'][Math.min(n, 4) - 1]} on it.` : 'The top of the reef. Fur seals come to it where there is fish.', T: 14, near: 1.5, air: true, q: () => Q, e: t => round(Q, R, a0 + s * 0.035 * (t - 5), 0.13) };
  }
  // the buoy, with the island behind it
  bell() { const B = this.S.buoy, at = BUOY.at, a = Math.atan2(at[0] - ISLE.at[0], at[1] - ISLE.at[1]) + 0.7 * (this.r() - 0.5), s = this.r() < 0.5 ? -1 : 1, R = 8.2 * this.K, Q = [at[0], 1.75, at[1]]; return { id: 'bell', name: 'The bell buoy', text: () => B.lit > 0.5 ? 'One red flash every four seconds. The waves ring the bell.' : 'The waves ring it. When it gets dark, the lamp comes on.', T: 15, near: 1.6, air: true, q: () => Q, e: t => round([B.p[0], 1.1, B.p[2]], R, a + s * 0.05 * (t - 6), 0.10) }; }
  // just below the waves, along the ceiling they make
  under() {
    const R = this.S.rock; let e = null, a = 0; for (let i = 0; i < 40; i++) { const x = (this.r() - 0.5) * 1.5 * A, z = (this.r() - 0.5) * 1.5 * A; if ((R?.d(x, -3, z) ?? 9) > 5.5 && (!e || dist([x, -2, z], this.p) < dist(e, this.p))) { e = [x, -2.1, z]; a = this.r() * 6.283; } } if (!e) return null; const f = [Math.sin(a), 0, Math.cos(a)];
    return { id: 'under', name: 'The surface', text: 'Seen from below. Waves bend the light, and it runs over everything down here.', T: 11, near: 1.5, e: t => mad(e, f, 0.35 * t), q: t => [e[0] + f[0] * (0.35 * t + 7), e[1] + 1.7, e[2] + f[2] * (0.35 * t + 7)] };
  }
  gate() { const W = this.E.web, s = this.r() < 0.5 ? -1 : 1, f = GATE.f, r = [-f[2], 0, f[0]]; return { id: 'gate', name: 'The sea gate', text: () => W.gate ? 'Open. New kinds come in through it, and mates, and now and then a barrel.' : 'Shut. Nothing new comes in.', T: 11, near: 1.4, q: () => GATE.at, e: t => { const k = (10.5 - 0.28 * t) * this.K, e = mad(mad(GATE.at, f, k), r, s * 2.4); e[1] += 1.7; return e; } }; }
  whale() { const w = this.S.whale, p = [w.x ?? w.p?.[0] ?? 0, -1.5, w.z ?? w.p?.[2] ?? 0], az = this.side(p, 12 * this.K, -0.2) ?? 0; return { id: 'whale', name: 'A young humpback', text: 'Dead when it came in. It feeds everything in here for days.', T: 12, near: 1.5, q: () => p, e: t => round(p, 12 * this.K, az + 0.05 * t, -0.2) }; }
  // where the visitors stand, outside the glass
  hall() { const tall = this.K > 1, x = tall ? -28 : -20, y = (tall ? 10 : 9) - H - BASE, z = A + (tall ? 34 : 7), el = tall ? -0.29 : -0.255; return { id: 'hall', cut: true, name: 'The hall', text: 'Eighty meters of water behind the glass, and visitors at the foot of it.', T: 11, near: 0, q: t => [x + 0.5 * t, y + 1.3 * ss(0, 11, t) * 11, z], e: t => { const e = round([x + 0.5 * t, y, z], 29, 0.16, el); e[1] += 0.75 * ss(0, 11, t) * 11; return e; } }; }
  // ---------------- getting there ----------------
  clear(a, b, r) { const R = this.S.rock; if (!R) return true; const l = dist(a, b), n = Math.ceil(l / 0.8); for (let i = 1; i < n; i++) { const q = mad(a, sub(b, a), i / n); if (R.d(...q) < Math.min(r, 0.35 + Math.min(i, n - i) * 0.4)) return false; } return true; }
  // the next place to make for: straight there if nothing is in the way, else round what stands out of the water, and over the rest
  toward(E, near) {
    const p = this.p, R = this.S.rock; if (this.clear(p, E, near)) return null; const c = this.S.ways?.next(p[0], p[2], E[0], E[2], 4.5) ?? [E[0], E[2]], dx = c[0] - p[0], dz = c[1] - p[2], l = hyp(dx, dz) || 1; let top = -99; for (let q = 0; q <= Math.min(l, 11); q += 1) top = Math.max(top, R.top(p[0] + dx / l * q, p[2] + dz / l * q)); const y = clamp(top + near + (l > 14 ? 3.4 : 1.8), -H + 2, -1.8), k = Math.min(l, 9); return [p[0] + dx / l * k, Math.max(y, l < 5 ? E[1] : Math.min(E[1], y + 4)), p[2] + dz / l * k];
  }
  sees(Q) { const g = nrm(sub(Q, this.p)), u = this.u; return g[0] * u[0] + g[1] * u[1] + g[2] * u[2] > 0.9; }
  step(dt) {
    if (!this.on) return; const c = this.c, cam = this.cam, S = this.S;
    // when she goes for a seal, whoever films her hunts takes over, and gives the picture back once it is over
    const hot = ['attack', 'air', 'chase', 'carry'].includes(S.hunt.state) && !(c.on && (!c.pet || c.dead)); if (hot && !this.film && !(this.hold > 0) && !(this.cutT > 0) && !c.games.on && !c.tour.on) { this.film = true; this.cool = 0; cam.rig = null; this.show(null); this.told = ''; c.dir.start(); }
    if (this.film) { if (!c.dir.on || c.follow.on || c.games.on || c.tour.on || c.chosen) { this.stop(); return; } this.cool = hot ? 0 : this.cool + dt; if (this.cool > 2.6) { this.cut_(); this.take(); this.go(this.her()); } return; }
    if (cam.focus !== this.mark || c.follow.on || c.dir.on || c.games.on || c.tour.on || c.lapse || c.chosen || c.sinking || c.leaving) { this.stop(); return; } dt = Math.min(dt, 0.1); const s = this.shot, t = this.t;
    if (this.hold > 0) { const q = s.q(t), k = 1 - Math.exp(-dt * 3); for (let i = 0; i < 3; i++) this.mark[i] += (q[i] - this.mark[i]) * k; if ((this.hold -= dt) <= 0) this.take(); return; }
    if (this.cutT > 0) { if ((this.cutT -= dt) > 0) return; const e = s.e(0), q = s.q(0); this.p = s.cut ? [...e] : mad(e, nrm(sub(e, q)), 2.2); this.v = [0, 0, 0]; this.u = this.w = nrm(sub(q, this.p)); this.l = dist(q, this.p); this.dark(false); }
    if (s.ok && !s.ok()) { this.go(); return; } const E = s.e(t), Q = s.q(t), R = S.rock, D = dist(E, this.p), l = dist(E, Q); this.fly += dt;
    if (!this.there && (D < 0.3 * l + 0.35 || this.fly > 26)) this.there = true; if (this.there) this.t += dt; if (this.t > s.T) { this.go(); return; }
    // the plate comes up when it is close enough to be seen, and is gone before the eye leaves
    if ((this.there || D < 1.6 * l + 2) && this.t < s.T - 0.9 && (this.told || this.sees(Q))) { if ((this.sayT = (this.sayT ?? 0) - dt) < 0 || !this.told) { this.sayT = 0.7; const a = typeof s.name === 'function' ? s.name() : s.name, b = typeof s.text === 'function' ? s.text() : s.text; if (a + b !== this.told) { this.told = a + b; this.show(c_(a), c_(b)); } } } else if (this.told && this.t >= s.T - 0.9) { this.told = ''; this.sayT = 9; this.show(null); }
    if (s.cut) { this.p = [...E]; this.turn(Q, dt); return; }
    // way: as fast as there is room for, slower toward the end, and never a jolt
    if ((this.wayT -= dt) < 0) { this.wayT = 0.22; this.way = this.toward(E, Math.max(s.near, 0.5)); } const G = this.way ?? E, d = sub(G, this.p), dl = hyp(...d) || 1, d0 = R?.d(...this.p) ?? 9, top = clamp(1.6 + 0.95 * d0, 1.8, 6), v = Math.min(top, Math.max(0.9 * D, this.way ? 1.6 : 0), Math.sqrt(2.2 * D)), want = d.map(x => x / dl * (this.way ? v : Math.min(v, 0.95 * dl))), room = s.near + 0.55; if (d0 < room && R) { const g = R.grad(...this.p); for (let i = 0; i < 3; i++) want[i] += g[i] * (room - d0) * 1.9; }
    const k = 1 - Math.exp(-dt / 0.55), a = want.map((x, i) => (x - this.v[i]) * k), al = hyp(...a), most = (d0 < room ? 5 : 2.3) * dt, m_ = al > most ? most / al : 1; for (let i = 0; i < 3; i++) { this.v[i] += a[i] * m_; this.p[i] += this.v[i] * dt; } if (R) { const x = R.d(...this.p), m = Math.min(0.28, Math.max(0.16, s.near)); if (x < m) { const g = R.grad(...this.p); this.p = mad(this.p, g, m - x); } } for (const i of [0, 2]) this.p[i] = clamp(this.p[i], -EDGE, EDGE); this.p[1] = Math.max(this.p[1], -H + 0.6);
    // the waves are left alone, unless it is on its way through them
    if (Math.abs(this.p[1]) < 1.6) { const y = S.sl.height(this.p[0], this.p[2], 16), up = s.air ? E[1] > 0 && D < 30 : false; if (!up && !(this.p[1] > y + 0.3)) this.p[1] = Math.min(this.p[1], y - 0.42); }
    this.turn(Q, dt);
  }
  // the look follows with a will of its own: it starts and ends softly, and never whips round
  turn(Q, dt) {
    // what lies straight below is looked at from the side it is coming from: nobody turns on the spot with the head between the knees
    let g = nrm(sub(Q, this.p)); if (Math.abs(g[1]) > 0.88) { const y = Math.sign(g[1]) * 0.88, h = hyp(g[0], g[2]), f = h > 0.22 ? [g[0] / h, g[2] / h] : (l => [this.w[0] / l, this.w[2] / l])(hyp(this.w[0], this.w[2]) || 1); g = [f[0] * 0.475, y, f[1] * 0.475]; } const near = (a, b, k, most) => { const c = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), w = Math.acos(c); if (w < 1e-4) return b; let x = c < -0.99 ? [-a[2], 0, a[0]] : b; const f = Math.min(k, most * dt / w); return nrm(a.map((v, i) => v + (x[i] - v) * (c < -0.99 ? 0.05 : f))); }; this.w = near(this.w, g, 1 - Math.exp(-dt / 0.45), 0.85); this.u = near(this.u, this.w, 1 - Math.exp(-dt / 0.42), 2);
    this.l += (clamp(dist(Q, this.p), 0.5, 28) - this.l) * (1 - Math.exp(-dt / 0.6)); this.q = mad(this.p, this.u, this.l); for (let i = 0; i < 3; i++) this.mark[i] = this.q[i];
  }
}
const c_ = t => t ? t[0].toUpperCase() + t.slice(1) : '';
