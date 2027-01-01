// Feeding her by hand, as you see it: you stand at the edge of the seals' raft, or on the ladder that is on it, and hold a fish out over the water. When she comes, and how high, is dare.js; the arm is handgl.js.
import { Dare, TOP, LOW } from './dare.js';
import { Arm, WEAR, BARE, WRIST } from './handgl.js';
import { DECK } from './hunt.js';
import { get, keep, feel } from './host.js';
import { hyp } from './len.js';
import { ISLE } from './rock.js';
const { min, max, abs, sin, cos, round, random, exp } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, metres = v => `${v.toFixed(2)} m`, pick = L => L[Math.floor(random() * L.length)], day = () => new Date().toLocaleDateString('en-CA');
const nrm = v => { const l = hyp(...v) || 1; return v.map(x => x / l); };
// how far out the fish hangs, from the edge of the raft
const REACH = 0.74;
// how each thing hangs from a hand, and how far above its middle the hand is. A fish by the thin part before its tail, so that the fin comes out on top; a squid by the point of its mantle, its arms hanging down; a skate by its tail;
// and what has been cut, by a corner. x: along it, which is where its head points, y: its back, z: to the right; tip: what is up
const CUT = { tuna: [-0.5, 0.20, 0.25], blubber: [-0.5, 0.15, 0.33] };
export function hang(kind, L) { const c = CUT[kind]; if (c) { const l = hyp(...c); return { up: L * l * 0.93 - 0.030, tip: c.map(v => v / l) }; } return kind === 'squid' ? { up: 0.5 * L - 0.052, tip: [1, 0, 0] } : { up: kind === 'skate' ? 0.5 * L - 0.066 : 0.5 * L - max(0.14 * L, min(0.072, 0.2 * L)), tip: [-1, 0, 0] }; }
// where its head and its back point, if it hangs along d (from the hand down) and its back is toward v
export function turned(tip, d, v) { const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], flat = (a, n) => nrm(a.map((x, i) => x - n[i] * dot(a, n))); const e = [tip, flat([0, 1, 0], tip)], U = d.map(x => -x), E = [U, flat(v, U)]; e.push(cross(e[0], e[1])); E.push(cross(E[0], E[1])); return [0, 1].map(k => [0, 1, 2].map(i => e[0][k] * E[0][i] + e[1][k] * E[1][i] + e[2][k] * E[2][i])); }
// how the hand is held: turned over a little, so that the thumb comes to the inside, and pointing inward, the way the arm comes
const TURN = 0.20, IN = 0.42;
// begins with what goes on the hand today, before it is asked for (games.js)
export const warm = G => { const life = G.c.life(), b = G.best.glove; return (life.sleeve ??= new Arm(life)).soon(WEAR[min(b?.d === day() ? b.n : 0, WEAR.length - 1)]); };
export class ByHand {
  constructor(games) { const c = games.c, S = games.S; Object.assign(this, { G: games, c, S, t: 0, ext: 0, on: false, flinch: 0, row: 0, fed: 0, top: 0, lost: null, tremble: 0, h: 0.9, rate: 1, msg: null, beat: 0.5, jolt: 0, look: 0, bareT: 0, over: false, held0: 0, come: 0 }); const l = c.life(); this.arm = l.sleeve ??= new Arm(l); l.cast.add(this); this.out = this.side(); const w = this.today; this.k = min(w.n, WEAR.length - 1); }
  // gloves come back overnight
  get today() { const b = this.G.best, d = day(); if (b.glove?.d !== d) b.glove = { d, n: 0, all: b.glove?.all ?? 0 }; return b.glove; }
  // the edge she can be seen best from, with open water before it
  side() { const R = this.S.hunt.raft, L = this.c.look?.sun ?? [0.3, 1, 0.1]; let b = [1, 0], bs = -9; for (const q of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const x = R.p[0] + q[0] * 5.2, z = R.p[2] + q[1] * 5.2; let room = 9; for (const d of [2, 6, 10, 14]) for (const e of [0, 5]) room = min(room, this.S.rock?.d(x + q[0] * e, -d, z + q[1] * e) ?? 9); const s = min(room, 5) - 1.2 * (q[0] * L[0] + q[1] * L[2]) / (hyp(L[0], L[2]) || 1); if (s > bs) { bs = s; b = q; } } return b; }
  begin() {
    const S = this.S, h = S.hunt, c = this.c; h.strip(true); h.bare = false; h.later = 1e9; h.on = false; this.aim(); this.g = new Dare(S, { at: this.at, out: this.out }); this.fish(); this.view(1, true); this.ahead(); const { s } = c.w;
    if (!get('jawz.hand')) { this.say(c.touch ? `Hold a finger down, and you hold the fish out. Slide up, and you go up the ladder. Let go when ${s} is nearly there.` : `Hold the button down, and you hold the fish out. Move up, and you go up the ladder. Let go when ${s} is nearly there.`, 0); this.speak('hand'); } else { this.say(c.touch ? 'Hold it out. Let go in time.' : 'Hold the button, and let go in time.', 3.4); if (random() < 0.7) this.speak('greet'); }
  }
  // Miss Herring has come along, and stands where the arm is not
  speak(k, o) { this.c.corner.say(k, { right: !!this.glove.left, ...o }); }
  // the bare hand and the next glove are made while nothing much is going on
  // what goes on the hand is made a little at a time: first what you have on, then your hand without it, then what comes after
  async ahead() { await this.arm.wait; await this.arm.soon(this.glove, 10); await this.arm.soon(BARE); const W = WEAR[this.k + 1]; if (W && this.G.g === this) await this.arm.soon(W); }
  end() { const c = this.c, S = this.S, h = S.hunt; c.life().cast.delete(this); h.strip(true); h.later = undefined; h.on = false; c.corner.hush(); c.cam.rig = null; c.cam.broad = 0; c.mind.toys.hand = null; if (c.mind.mouthful) { const b = c.mind.mouthful; if (b.held < 0.7) b.held = 0.7; } }
  say(t, sec) { this.G.say(t, sec); }
  aim() { const R = this.S.hunt.raft; this.edge = [R.p[0] + this.out[0] * DECK, R.p[2] + this.out[1] * DECK]; this.at = [this.edge[0] + this.out[0] * REACH, this.edge[1] + this.out[1] * REACH]; }
  // the next one, out of the bucket
  fish() { const f = this.c.mind.toys.portion; this.f = { kg: f.kg, kind: f.kind, name: f.name, L: f.L, own: 0.2 + 0.5 * random() }; this.gone = false; }
  get glove() { return WEAR[this.k]; }
  // from the middle of it up to the hand
  get span() { return hang(this.f.kind, this.f.L).up; }
  // ---------------- your hand ----------------
  grip(on, y) { if (this.over || on === this.on) return; const g = this.g; this.on = on; if (on) { this.y0 = y; this.h0 = this.h; if (this.gone || !g.held) return; feel('tick'); if (this.G.tip.textContent) this.say('', 0); return; } if (this.gone || !g.held) return; if (g.ph === 'gone') return; if (g.letGo()) { feel('soft'); this.gone = true; this.fell = g.h; } }
  slide(y) { if (this.on && this.y0 !== undefined) { const V = globalThis.app?.tv; this.h = clamp(this.h0 + (this.y0 - y) * 2.9 * (V?.on ? innerHeight * V.k / V.h : 1), 0.34, TOP); } }
  // ---------------- every frame ----------------
  tick(dt, real) {
    const S = this.S, c = this.c, g = this.g, G = this.G, K = G.key; this.t += dt; const ky = (K.arrowup || K.w ? 1 : 0) - (K.arrowdown || K.s ? 1 : 0); if (ky) { this.h = clamp(this.h + ky * real * 0.9, 0.34, TOP); this.h0 = this.h; this.y0 = undefined; } if (!this.on && this.y0 === undefined) this.y0 = null;
    this.aim(); g.at[0] = this.at[0]; g.at[1] = this.at[1]; const want = this.on && !this.gone && !this.over ? 1 : 0; this.ext += clamp(want - this.ext, -real * (this.gone ? 7 : 3.4), real * 3.6); const far = ss(0, 1, this.ext);
    for (const e of g.step(dt, this.on && far > 0.96 && !this.over, this.h)) this.happen(e);
    // time goes slower when she is nearly there: the higher up you stand, the less
    const eta = g.eta, near = ['rise', 'air'].includes(g.ph) && !g.got && g.S.st.p[1] > -9; const slow = near && eta < 0.85 ? mix(0.34, 0.60, ss(0.5, TOP, g.h)) : g.got && this.t - this.tb < 0.22 ? 0.34 : g.got && this.t - this.tb < 0.55 ? 0.6 : g.ph === 'rise' && eta > 1.5 ? 1.3 : g.ph === 'gone' && !g.far ? 1.25 : 1; G.rate = slow;
    // what is heard of it: your own heart
    if (this.on && far > 0.9 && !this.gone && (this.beat -= real) < 0) { const k = near ? clamp(1 - eta / 3.4, 0, 1) : g.ph === 'gone' ? 0.10 + 0.25 * min(1, g.wait / g.think) : 0.3, lub = this.lub = !this.lub; this.beat = lub ? 0.16 : 0.98 - 0.66 * k; c.snd.shot('thump', { v: (lub ? 0.9 : 0.62) * (0.30 + 0.85 * k), rate: lub ? 0.42 : 0.36, take: 0 }); if (k > 0.25 && lub) feel('tick'); this.k_ = k; }
    this.tremble += ((near ? 0.6 + 0.8 * ss(2.5, 0.3, eta) : 0.25) * want - this.tremble) * min(1, real * 3);
    // her picture for the postcard, with the mouth open
    if (near && !this.shot && g.d < 0.30 + 0.16 * S.P.TL && S.biteT > 0.02) { this.shot = true; G.shoot = true; }
    if (this.lost) this.sink(dt); if (this.jolt > 0) this.jolt -= dt; this.flinch += ((g.got && ['rise', 'air'].includes(g.ph) || this.jolt > 0 ? 1 : 0) - this.flinch) * min(1, dt * (this.flinch < 0.5 ? 9 : 2.2)); if (this.come || this.arm.has(this.glove) || this.arm.ready && this.t > 3) this.come = min(1, this.come + real * 3); this.place(far); this.view(real); this.words(near, real);
  }
  // where the fist is, and the fish in it. At the start both come up from below, as soon as there is a hand
  place(far) {
    const S = this.S, g = this.g, T = this.c.mind.toys, o = this.out, r = [-o[1], o[0]], s = this.glove.left ? -1 : 1, y0 = g.y, t = this.t, a = this.tremble * 0.006, L = this.f.L, grip = this.span, W = [a * sin(t * 23) + 0.004 * sin(t * 1.9), a * sin(t * 29 + 1) + 0.006 * sin(t * 1.3), a * sin(t * 26 + 2) + 0.004 * sin(t * 1.6 + 2)];
    const h = g.held ? g.h : this.fell ?? g.h, O = [g.at[0], y0 + h + grip, g.at[1]], E = this.eye0(h, y0), low = 0.55 * (1 - ss(0, 1, this.come)) * (1 - far), I = [E[0] + o[0] * 0.30 + r[0] * 0.30 * s, E[1] - 0.62 - low, E[2] + o[1] * 0.30 + r[1] * 0.30 * s]; this.fist = O.map((v, i) => mix(I[i], v, far) + W[i]); const sh = [E[0] - o[0] * 0.06 + r[0] * 0.52 * s, E[1] - 0.60 - low, E[2] - o[1] * 0.06 + r[1] * 0.52 * s], f = nrm([o[0] - r[0] * IN * s, 0.06, o[1] - r[1] * IN * s]); this.point = f; const in_ = nrm([f[2] * s, 0, -f[0] * s]), u = nrm([in_[0] * sin(TURN), cos(TURN), in_[2] * sin(TURN)]), ku = u[0] * f[0] + u[1] * f[1] + u[2] * f[2], U = this.side_ = nrm(u.map((v, i) => v - f[i] * ku)), N = [f[1] * U[2] - f[2] * U[1], f[2] * U[0] - f[0] * U[2], f[0] * U[1] - f[1] * U[0]].map(v => v * s), wr = this.fist.map((v, i) => v + f[i] * WRIST[0] + U[i] * WRIST[1] + N[i] * WRIST[2]); this.back = nrm(sh.map((v, i) => v - wr[i]));
    // the fish: in the fist, on its way down, or in the water
    if (!this.come || g.got || this.over && !this.on) { T.hand = null; return; } const q = T.hand ??= { p: [0, 0, 0], f: [0, -1, 0], u: null }; Object.assign(q, { L, kind: this.f.kind, own: this.f.own, roll: 1.25 }); const k = g.held ? 0 : clamp((this.t - g.off) * 1.2, 0, 1), sw = g.held ? 0.035 * sin(t * 2.1) + a * 4 * sin(t * 17) : 0.9 * k, d = nrm([o[0] * 0.07 + r[0] * sw, -1 + 0.6 * k, o[1] * 0.07 + r[1] * sw]), w = 0.35 * sin(t * 0.7); [q.f, q.u] = turned(hang(this.f.kind, L).tip, d, [-o[0] * cos(w) + r[0] * sin(w), 0, -o[1] * cos(w) + r[1] * sin(w)]); q.p = g.held ? this.fist.map((v, i) => v + d[i] * grip) : [g.at[0], y0 + g.h, g.at[1]];
  }
  // your eyes, less whatever makes you jump: always as far above the hand, so that the picture keeps, and the water falls away as you climb
  eye0(h, y0) { const o = this.out, d = this.S.hunt.deckY(this.edge[0] - o[0] * 0.3, this.edge[1] - o[1] * 0.3); return [this.at[0] - o[0] * 0.98, max(y0 + h + this.span + 0.52, d + 0.72), this.at[1] - o[1] * 0.98]; }
  // The hand hangs below what is written at the top, with room for a big fish's fin above it
  view(real, now) {
    const S = this.S, g = this.g, cam = this.c.cam, o = this.out, h = g.held ? g.h : this.fell ?? g.h, E = this.eye0(h, g.y), tall = cam.aspect < 1, H = this.eh = now ? E[1] : (this.eh ?? E[1]) + (E[1] - (this.eh ?? E[1])) * min(1, real * 8), F = this.flinch, m = S.hunt.mouth(), up = ['rise', 'air'].includes(g.ph) && g.got, k = this.look += ((up ? 0.62 : 0) - this.look) * min(1, real * (up ? 5 : 2.4)); const e = [E[0] - o[0] * (0.42 * F + (tall ? 0.10 : 0)), H + 0.16 * F + 0.010 * sin(this.t * 1.1), E[2] - o[1] * (0.42 * F + (tall ? 0.10 : 0))], q0 = [this.at[0] - o[0] * 0.14, H - 1.02, this.at[1] - o[1] * 0.14], q = q0.map((v, i) => mix(v, i === 1 ? clamp(m[1] - 0.1, g.y - 0.5, H - 0.2) : clamp(m[i], this.at[i ? 1 : 0] - 0.9, this.at[i ? 1 : 0] + 0.9), k)); cam.rig = { p: e, q }; cam.broad = 0.9;
  }
  // ---------------- what happens ----------------
  happen(e) {
    const c = this.c, S = this.S, g = this.g, G = this.G, p = c.pet, { s, S: She, o, p: P } = c.w, b = G.best; if (e.k === 'comes') { this.shot = false; return; } if (e.k === 'looks') { S.events.push({ k: 'coming' }); return; } if (e.k === 'looked') { if (!g.got && g.held) this.speak('look'); return; } if (e.k === 'wet') { S.events.push({ k: 'plop', p: [g.at[0], g.y, g.at[1]], v: e.v, kg: this.f.kg }); return; } if (e.k === 'out') { S.events.push({ k: 'leap', U: e.U, el: 80 }); return; } if (e.k === 'down') { S.events.push({ k: 'landed', top: e.nose, nose: e.nose }); if (!g.got) this.short(e); return; }
    if (e.k === 'done') { g.tries++; this.next(); return; } if (e.k !== 'bite') return;
    // the fish is hers
    this.tb = this.t; this.fed++; const f = { kg: this.f.kg, kind: this.f.kind, name: this.f.name, L: this.f.L, p: [...g.fish], v: [0, 0, 0], f: [...(c.mind.toys.hand?.f ?? [0, -1, 0])], wet: true, t: 0, a: this.f.own, sure: true }; c.mind.toys.fish.push(f); c.mind.gulp(f); c.mind.toys.hand = null; p.thrill(0.12); p.s.dull *= 0.8; p.s.hand = Date.now(); feel('heavy'); c.cam.shake = e.late ? 1.4 : 0.5; this.jolt = 0.35;
    if (e.late) { this.glove_(); return; } this.gone = true; const h = +e.h.toFixed(2), dry = !e.wet && h > 0.06; p.s.tame += 0.02 * (1 - p.s.tame); if (!dry) { this.row = 0; this.tell('Off the water', 'early'); return; }
    this.row++; this.top = max(this.top, h); const B = b.hand, rec = !B || h > B.h, w = b.hands; if (rec) { b.hand = { h, id: p.s.id ?? 0, name: p.s.name, L: +p.s.L.toFixed(2), at: Date.now() }; } if (this.row > 1 && (!w || this.row > w.n)) b.hands = { n: this.row, id: p.s.id ?? 0, name: p.s.name, L: +p.s.L.toFixed(2), at: Date.now() }; if (rec || this.best_ === undefined || h >= this.best_) { this.best_ = h; this.keepShot = true; } G.save(); keep('jawz.hand', '1');
    this.tell(metres(h), rec && B ? 'high' : this.row === 5 ? 'five' : e.gap < 0.07 ? 'close' : e.gap > 0.27 ? 'early' : random() < 0.65 ? 'clean' : null, rec && B ? `It was ${metres(B.h)}${B.name === p.s.name ? '' : `, by ${B.name}`}` : this.row > 1 ? `${this.row} in a row` : '');
  }
  // it was still in your hand
  glove_() {
    const c = this.c, { s, S: She, o } = c.w, w = this.today, S = this.S, k = this.k; this.row = 0; this.gone = true; this.lost = { k, t: 0, held: true, p: [...this.fist], f: [...this.point], v: [0, 0, 0], a: 0 }; w.n++; w.all++; this.G.save(); this.bareT = 99; c.bathers?.taste?.lick?.(); c.mind.pet?.bend?.('bold', 0.004); S.events.push({ k: 'glove', p: [...this.fist] });
this.tell(['The glove', 'The other glove', 'The oven mitt', 'The mitten'][k], `glove${k + 1}`, '', 4.6); void s; void She; void o; if (w.n >= WEAR.length) this.done = 'gloves';
  }
  short(e) { const d = this.g.fish[1] - this.g.y - e.nose; this.gone = !this.g.held; this.row = 0; if (!this.g.held) { this.tell('Past it', null); return; } this.tell(d > 0.06 ? `${round(d * 100)} cm short` : 'Air', 'short'); }
  // what is said about it stays for a while
  tell(num, line, sub = '', sec = 3.4) { this.msg = { num, sub, t: sec }; if (line) this.speak(line); }
  next() {
    const p = this.c.pet, g = this.g; if (this.done || p.appetite < 0.05) { this.finish(this.done ?? 'full'); return; } if (g.got) { g.next(); this.fish(); this.k = min(this.today.n, WEAR.length - 1); this.fell = undefined; this.bareT = 0; this.ahead(); } else if (g.held) g.next(); else { g.ph = 'gone'; g.wait = -1.2; g.far = false; g.said = false; g.t2 = 0; return; } const had = this.gone; this.shot = false; this.gone = false; if (this.on && had) { this.on = false; this.y0 = null; this.G.pt.clear(); this.G.key[' '] = false; }
  }
  finish(why) {
    this.over = true; const c = this.c, G = this.G, { s, S: She, p: P } = c.w, b = G.best, n = this.today, L = []; if (this.top > 0) L.push(b.hand && abs(b.hand.h - this.top) < 0.005 ? 'The highest yet, and in the family book.' : `The highest in the book is ${metres(b.hand.h)}, by ${b.hand.name}.`); if (why === 'gloves') L.push('There is nothing left at the Bureau that goes on a hand. They open again tomorrow.'); if (n.n && why !== 'gloves') L.push(`Lost today: ${['one glove', 'both gloves', 'both gloves and an oven mitt'][n.n - 1] ?? 'everything that goes on a hand'}.`); else if (!n.n && this.fed > 2) L.push('All ten fingers.');
    G.after = { t: 1.4, f: () => { G.put(G.big, ''); G.put(G.sub, ''); if (why !== 'gloves') setTimeout(() => { if (G.end) { this.speak('full', { right: false, over: innerHeight - G.end.getBoundingClientRect().top + 9 }); } }, 60); G.card(this.top > 0 ? metres(this.top) : 'By hand', L, this.photo ? [c.press('Postcard', () => c.post(this.photo, c.portrait(`${metres(this.best_ ?? this.top)} up, out of a hand that is still there`), 1.22), { quiet: true })] : [], false); } }; void s; void P;
  }
  // a picture has come back from the card
  kept(b) { if (this.keepShot !== false) this.photo = b; this.keepShot = undefined; }
  // what the screen says
  words(near, real) {
    const G = this.G, m = this.msg, g = this.g, b = G.best.hand; if (this.over) return; if (m) { m.t -= real; G.put(G.big, m.num ?? ''); G.put(G.sub, m.sub ?? ''); G.box.classList.toggle('long', (m.num ?? '').length > 8); if (m.t <= 0) this.msg = null; if (!(this.on && g.ph === 'gone' && m.t < 1.6)) return; this.msg = null; }
    G.box.classList.remove('long');
    if (this.on && !this.gone) { G.put(G.big, metres(max(0, g.h))); G.put(G.sub, near ? '' : b ? `${b.name === this.c.name ? 'Best so far' : b.name} ${metres(b.h)}` : ''); } else { G.put(G.big, ''); G.put(G.sub, this.row > 1 ? `${this.row} in a row` : ''); }
  }
  // the glove goes where the shark goes, until she has had a good look at it
  sink(dt) {
    const q = this.lost, S = this.S; q.t += dt; if (q.held) { const m = S.maw(), R = S.b.Rm; q.p = m.map((v, i) => v + R[i * 3] * (0.05 + 0.02 * S.P.TL)); q.f = nrm([R[1] * 0.5 + R[0] * 0.3, R[4] * 0.5 + R[3] * 0.3, R[7] * 0.5 + R[6] * 0.3]); q.u = nrm([R[2], R[5], R[8]]); q.v = [...S.st.v]; if (q.t > 1.9 && S.st.p[1] < -0.6) q.held = false; } else { const wet = q.p[1] < S.sl.height(q.p[0], q.p[2], 12), k = min(1, dt * (wet ? 2.4 : 0.1)); q.v[0] += (0.05 * sin(q.t) - q.v[0]) * k; q.v[2] += (0.05 * cos(q.t * 0.8) - q.v[2]) * k; q.v[1] += wet ? (-0.24 - q.v[1]) * k : -9.81 * dt; q.p = q.p.map((v, i) => v + q.v[i] * dt); q.a += dt * 0.5; q.f = nrm([cos(q.a), -0.5 + 0.2 * sin(q.t * 1.3), sin(q.a)]); q.u = nrm([sin(q.t * 0.4) * 0.6, 1, 0.3 * cos(q.t * 0.6)]); } if (q.p[1] < -16) this.lost = null;
  }
  // ---------------- the picture ----------------
  solid(prop, G, w, base, eye) { if (!this.fist || !this.come) return; const q = this.lost, up = [0, 1, 0]; if (q) { const f = q.f, u = q.u ?? up; this.arm.draw(G, base, eye, w, { k: q.k, at: q.p, f, up: u, back: f.map(v => -v), part: 'glove' }); } if (this.over && this.ext < 0.02) return; this.arm.draw(G, base, eye, w, { k: this.k, at: this.fist, f: this.point, back: this.back, up: this.side_, part: this.bareT > 0 ? 'bare' : 'arm' }); }
}
void ISLE; void LOW; void exp; void abs;
