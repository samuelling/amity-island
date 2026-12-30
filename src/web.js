// The tank as a living place: what grows where, what is in the water, and who else has moved in.
//
// The floor is a map of 48 by 48 patches, a little over three metres each. On every patch kelp, weed, the slow garden of corals and anemones, slime and
// devil weed grow and give way to each other, and urchins walk from patch to patch, after food and away from whoever eats them.
// Over the whole tank go the water (nutrients, plankton, oxygen) and the numbers of the larger animals. Two hands move all this:
//   she     Where she patrols, sevengill sharks and rays stay away, and what those would have eaten comes out: lobsters and sheephead.
//           They keep the urchins down, and where urchins are few the kelp stands. Where she never goes it is the other way round.
//   you     What you feed and what is left lying, the gate to the sea, and what you plant, scrub off or take out.
// The chain is the one described from False Bay after its white sharks left (Hammerschlag and others 2025) and from the kelp forests of
// southern California (Eisaguirre and others 2020). The rates are this tank's own: set so that weeks of its time are enough to see it.
import { hyp } from './len.js';
import { DIM } from './dim.js';
import { BOWL, ISLE } from './rock.js';
import { Garden, IDS } from './garden.js';
const { A } = DIM, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
export const G = 48, CELL = 2 * A / G, FIELDS = ['kelp', 'turf', 'coral', 'slime', 'devil', 'urchin', 'fear', 'dung', 'haunt'];
const TOP = { kelp: 1, turf: 1, coral: 1, slime: 1, devil: 1, urchin: 6, fear: 1, dung: 4, haunt: 2 };                 // the largest value each can take: a patch is stored in one byte
export const URCHINS = 240, HEAP = 25;                 // what is counted is heaps of them, each of so many
// Who else may live here. cap: how many there is room for. does: what it is to the tank. eats, comes: for the guide
export const GUESTS = {
  seven: { one: 'sevengill shark', many: 'sevengill sharks', cap: 5, does: 'thins out', eats: 'rays, small sharks, lobsters and fish', comes: 'when no great white rules the tank' },
  ray: { one: 'bat ray', many: 'bat rays', cap: 9, does: 'thins out', eats: 'crabs, clams and lobsters, dug out of the sand', comes: 'where she seldom passes' },
  leop: { one: 'leopard shark', many: 'leopard sharks', cap: 6, does: 'thins out', eats: 'crabs, worms and clams', comes: 'in the warm months, for the sand and the meadow' },
  horn: { one: 'horn shark', many: 'horn sharks', cap: 3, does: 'cleans', eats: 'urchins, which stain its teeth purple', comes: 'to a reef with ledges to sleep under, and urchins' },
  lobster: { one: 'spiny lobster', many: 'spiny lobsters', cap: 22, does: 'cleans', eats: 'urchins, at night', comes: 'where rays and sevengills are few' },
  sun: { one: 'sunflower star', many: 'sunflower stars', cap: 5, does: 'cleans', eats: 'urchins, which run from it', comes: 'in cool, clear water' },
  octo: { one: 'octopus', many: 'octopuses', cap: 2, does: 'thins out', eats: 'crabs', comes: 'to a rich garden with crabs in it' },
  turtle: { one: 'green turtle', many: 'green turtles', cap: 2, does: 'cleans', eats: 'weed, slime and jellyfish', comes: 'in the warm months, for the weed' },
  mola: { one: 'ocean sunfish', many: 'ocean sunfish', cap: 2, does: 'cleans', eats: 'jellyfish', comes: 'for the jellyfish' },
  jelly: { one: 'sea nettle', many: 'sea nettles', cap: 140, does: 'spoils', eats: 'plankton and tiny fish', comes: 'with green water' },
  pilot: { one: 'pilot fish', many: 'pilot fish', cap: 9, does: 'cleans', eats: 'her scraps, and the lice on her skin', comes: 'to a great white that eats well' },
  remora: { one: 'remora', many: 'remoras', cap: 3, does: 'cleans', eats: 'her scraps, and the lice on her skin', comes: 'to a big shark' },
  seal: { one: 'fur seal', many: 'fur seals', cap: 4, does: 'thins out', eats: 'fish', comes: 'to the dry rock of the island, where there is fish to catch' } };
const KEYS = Object.keys(GUESTS), VISIT = ['octo', 'turtle', 'mola', 'pilot', 'remora', 'leop', 'horn', 'seal'];                                // these come and go one by one, on a throw of the dice each day; the others are kept as shares and rounded
// weight of one, how long she must be to take it, and what a kilogram of it is worth to her, in MJ
export const MEAT = { ray: [18, 2.0, 4.6], leop: [9, 1.9, 5.0], seven: [70, 3.0, 5.2], turtle: [60, 3.4, 5.0], mola: [120, 3.8, 1.6], seal: [34, 3.0, 9.4], mack: [0.5, 0, 7.4] };
// the reef's own fish and walkers. sea: chance a day that they come in when there are none; n: how many come together
export const FOLK = {
  fish: { one: 'blacksmith and señorita', eats: 'plankton, and lice off bigger fish', likes: 'kelp and plankton', sea: 0.060, n: 14, ok: s => 0.35 + 0.65 * s.kelp }, goby: { one: 'bluebanded goby', eats: 'crumbs among the urchins’ spines', likes: 'an urchin to hide under', sea: 0.050, n: 6, ok: s => ss(6, 30, s.n.urchin) },
  gar: { one: 'garibaldi', eats: 'sponges and small stuff on its own patch', likes: 'a patch of red weed to nest in', sea: 0.030, n: 2, ok: s => ss(0.12, 0.35, s.turf) }, opal: { one: 'opaleye', eats: 'weed and slime', likes: 'plenty of weed', sea: 0.035, n: 3, ok: s => ss(0.14, 0.38, s.turf) },
  head: { one: 'sheephead', eats: 'urchins, which it cracks like nuts', likes: 'urchins and crabs', sea: 0.020, n: 2, ok: s => ss(8, 30, s.n.urchin) }, bass: { one: 'kelp bass', eats: 'small fish', likes: 'kelp to hide in, and small fish', sea: 0.020, n: 1, ok: s => ss(0.2, 0.5, s.kelp) * ss(25, 80, s.n.fish) },
  perch: { one: 'black perch', eats: 'small creatures it sifts from the turf', likes: 'thick turf', late: true, sea: 0.016, n: 3, ok: s => ss(0.18, 0.40, s.turf) }, tree: { one: 'treefish', eats: 'crabs and shrimps that pass its crack', likes: 'a rich garden with cracks in it', late: true, sea: 0.010, n: 1, ok: s => ss(0.35, 0.65, s.coral) },
  blue: { one: 'blue rockfish', eats: 'plankton and jellies', likes: 'a standing kelp forest', late: true, sea: 0.010, n: 5, ok: s => ss(0.38, 0.70, s.kelp) }, giga: { one: 'giant sea bass', eats: 'crabs, rays and lobsters, in one gulp', likes: 'a forest and a garden in full health', late: true, sea: 0.006, n: 1, ok: (s, w) => ss(0.50, 0.74, s.kelp) * ss(0.50, 0.70, s.coral) * ss(19, 27, w.garden.here.length) },
  crab: { one: 'rock crab', eats: 'whatever falls to the bottom', likes: 'scraps' }, star: { one: 'bat star', eats: 'scraps too small for a crab', likes: 'scraps' }, urchin: { one: 'purple urchin', eats: 'kelp and weed, down to the bare rock', likes: 'a place where nothing eats it' } };
export const DEVIL = { eats: 'light and room', comes: 'through the open gate, on rock that is bare' };

const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 512) s += String.fromCharCode(...u.subarray(i, i + 512)); return btoa(s); }, raw = t => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
// the same throw for the same day, however that day is reached: in one go or in small steps
const dice = (seed, day, salt) => { let h = (seed ^ Math.imul(day | 0, 374761393) ^ Math.imul(salt | 0, 668265263)) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

export const WATER = { nut: 0.25, bloom: 0.12, air: 0.97 };
export class Web {
  // s: the reef's own books, in which this keeps its page, s.web
  constructor(rock, s) {
    this.rock = rock; this.s = s; const n = G * G, Y = this.y = new Float32Array(n), hard = this.hard = new Float32Array(n), C = new Float32Array(n); { const { P, N, C: col, count } = rock; for (let i = 0; i < count; i++) if (N[i * 3 + 1] > 0.15) { const c = this.cell(P[i * 3], P[i * 3 + 2]); hard[c] += 1 - col[i * 4 + 3] / 255; C[c]++; } }
    for (let c = 0; c < n; c++) { const [x, z] = this.mid(c); Y[c] = Math.max(-80, rock.top(x, z)); hard[c] = C[c] ? hard[c] / C[c] : 0; }
    // rock: how much of a patch can carry anything at all, and how well the light still reaches it. A patch deeper than 46 m is left out of the reckoning
    { const land = []; for (let c = 0; c < n; c++) if (Y[c] > -1) land.push(this.mid(c)); this.off = new Float32Array(n).fill(999); if (land.length) for (let c = 0; c < n; c++) { const [x, z] = this.mid(c); for (const [a, b] of land) this.off[c] = Math.min(this.off[c], hyp(a - x, b - z)); } }                    // how far each patch is from dry land
    this.can = new Float32Array(n); this.kin = new Float32Array(n); this.lit = new Float32Array(n); this.on = []; for (let c = 0; c < n; c++) { const y = Y[c], [x, z] = this.mid(c), in_ = ss(A - 1, A - 5, Math.max(Math.abs(x), Math.abs(z))), sandy = ss(1.25, 0.7, hyp((x - BOWL.at[0]) / BOWL.a, (z - BOWL.at[1]) / BOWL.b)); this.can[c] = ss(0.10, 0.55, hard[c]) * in_ * (1 - 0.8 * sandy) * ss(-1.2, -2.6, y); this.lit[c] = clamp(Math.exp((y + 11) / 26), 0, 1); this.kin[c] = this.can[c] * ss(-42, -25, y) * ss(-4.5, -7.5, y) * (1 - sandy); if (y > -46 && this.can[c] > 0.05) this.on.push(c); }
    // urchins are counted by the patch, and how thick they stand is judged against a reef of the size these rates were found on
    { let K = 0; for (const c of this.on) K += this.kin[c]; this.per = K / 215; }
    this.W = 0; this.w = new Float32Array(n); for (const c of this.on) this.W += this.w[c] = this.can[c] * this.lit[c] ** 1.3 * ss(-44, -28, Y[c]);
    // no two patches are quite alike: one suits weed, the next corals, a third has more holes for urchins
    { const v = (x, z, a, b) => 0.5 + 0.25 * Math.sin(x * 0.31 + a) * Math.cos(z * 0.27 + b) + 0.25 * Math.sin(x * 0.13 - z * 0.19 + a * 2.3 + b); this.sort = [0, 1, 2].map(i => Float32Array.from({ length: n }, (_, c) => { const [x, z] = this.mid(c); return 0.55 + 0.9 * v(x, z, 1.7 + i * 2.1, 0.4 + i * 1.3); })); }
    this.next = this.on.map(c => { const i = c % G, j = c / G | 0, o = []; if (i > 0) o.push(c - 1); if (i < G - 1) o.push(c + 1); if (j > 0) o.push(c - G); if (j < G - 1) o.push(c + G); return o.filter(q => Y[q] > -46 && this.can[q] > 0.05); });
    { const N = this.near = Array.from({ length: n }, () => []); this.on.forEach((c, i) => { N[c] = this.next[i]; }); for (let c = 0; c < n; c++) if (!N[c].length) { const i = c % G, j = c / G | 0; N[c] = [i > 0 ? c - 1 : -1, i < G - 1 ? c + 1 : -1, j > 0 ? c - G : -1, j < G - 1 ? c + G : -1].filter(q => q >= 0); } } this.out = new Float32Array(n); this.f = {}; for (const k of FIELDS) this.f[k] = new Float32Array(n); this.a = new Float32Array(n); this.du = new Float32Array(n); this.guard = new Float32Array(n); this.news = []; this.press = 0; this.her = { L: 1.4, act: 0, body: 14, alive: false }; { const old = s.t > 3 * 86400; this.open_(); this.garden = new Garden(this, BOWL, ISLE); this.garden.open(s.web, old); } this.turn = 1;
  }
  cell(x, z) { return clamp((z + A) / CELL | 0, 0, G - 1) * G + clamp((x + A) / CELL | 0, 0, G - 1); }
  mid(c) { return [((c % G) + 0.5) * CELL - A, ((c / G | 0) + 0.5) * CELL - A]; }
  // the page in the books: read, or begun from what the older books say
  open_() {
    const s = this.s, w = s.web, f = this.f; if (w?.v === 1 && FIELDS.every(k => typeof w.f?.[k] === 'string')) { try { for (const k of FIELDS) { const u = raw(w.f[k]); for (let c = 0; c < G * G; c++) f[k][c] = (u[c] ?? 0) / 255 * TOP[k]; } for (const k of KEYS) if (!(w.n[k] >= 0)) w.n[k] = 0; w.log ??= []; w.seen ??= {}; w.hist ??= ''; this.hist = Array.from(raw(w.hist)); this.past = Array.from(raw(w.past ?? '')); this.sum(); return; } catch { /* begun again below */ } }
    const old = w?.v === 1 ? w : null, seed = old?.seed ?? (Math.random() * 1e9 | 0), n0 = { seven: 0.3, ray: 2.4, lobster: 7, sun: 1, octo: 0, turtle: 0, mola: 0, jelly: 3, pilot: 0, remora: 0, leop: 0, horn: 0, seal: 0 }, q = s.web = { v: 1, seed, day: Math.floor(s.t / 86400), acc: 0, gate: true, w: { ...WATER }, stay: {}, school: 0.8, log: [], seen: {}, hist: '', ...old, n: { ...n0, ...old?.n }, f: {} }; this.hist = Array.from(raw(q.hist)); this.past = Array.from(raw(q.past ?? ''));
    for (const c of this.on) { const [x, z] = this.mid(c), u = 0.5 + 0.28 * Math.sin(x * 0.21 + z * 0.13 + seed) + 0.28 * Math.sin(z * 0.27 - x * 0.09 + seed * 0.7), m = v => clamp(v * (0.45 + 1.1 * u), 0.02, 1); f.kelp[c] = m(s.kelp) * this.kin[c]; f.turf[c] = m(s.turf); f.coral[c] = m(s.coral); f.slime[c] = 0.02; } let S = 0; for (const c of this.on) S += this.a[c] = this.kin[c] * (0.2 + f.kelp[c]); for (const c of this.on) f.urchin[c] = s.n.urchin * this.a[c] / S; this.sum(); void q;
  }
  // Where the books broke, if they did. No reef is without kelp and garden altogether (see sum), and no garden falls to nothing from one day to the next: a day like that was written with numbers that were lost.
  // kelp, coral: how much of both there is at this moment. Hands back the history (h, N days), the last sound day before the first that is not (g; -1: none), and whether there is one that is not (bad)
  static torn(w, kelp, coral) {
    let h; try { h = raw(w.hist ?? ''); } catch { h = new Uint8Array(0); } const N = h.length / 5 | 0; let g = -1, bad = false;
    for (let i = 0; i <= N && !bad; i++) { const k = i < N ? h[i * 5] : kelp * 255, c = i < N ? h[i * 5 + 2] : coral * 255; if (!(k > 0 && c > 0) || g >= 0 && h[g * 5 + 2] > 17 && c < 14) bad = true; else if (i < N) g = i; } return { h, N, g, bad };
  }
  // Every day since the last sound one is written as that one was, in the history and in the garden's weekly counts; what came, went and was told of in the meantime is struck out; and all that grows is laid out again from there (open_, Garden.open)
  static mend(w, { h, N, g }) {
    const D = g < 0 ? -1 : w.day - (N - 1 - g), weeks = Math.floor(w.day / 7) - Math.floor(D / 7), P = w.garden, on = a => { const n = a.length, v = a[n - weeks - 1]; if (v === undefined) a.length = 0; else a.fill(v, n - weeks); }; let q; try { q = raw(w.past ?? ''); } catch { q = new Uint8Array(0); }
    const o = q.length / 4 - N; if (g < 0) w.hist = w.past = ''; else { for (let i = g + 1; i < N; i++) { h.copyWithin(i * 5, g * 5, g * 5 + 5); if (g + o >= 0) q.copyWithin((i + o) * 4, (g + o) * 4, (g + o) * 4 + 4); } w.hist = b64(h); w.past = g + o >= 0 ? b64(q) : ''; }
    if (P) { P.f = {}; for (const k in P.t) on(P.t[k]); if (P.n) on(P.n); for (const m of ['first', 'gone', 'back']) for (const k in P[m]) if (P[m][k] > D) delete P[m][k]; } w.f = null; w.log = (w.log ?? []).filter(e => !(e.t >= (D + 1) * 86400 && ['new', 'again', 'lost', 'bare', 'back', 'garden', 'forest', 'slime', 'seven-'].includes(e.k)));
  }
  pack() { const w = this.s.web; for (const k of FIELDS) { const u = new Uint8Array(G * G); for (let c = 0; c < G * G; c++) u[c] = Math.round(clamp(this.f[k][c] / TOP[k], 0, 1) * 255); w.f[k] = b64(u); } w.hist = b64(Uint8Array.from(this.hist)); w.past = b64(Uint8Array.from(this.past)); this.garden.pack(); return w; }
  get n() { return this.s.web.n; } get water() { return this.s.web.w; } get gate() { return this.s.web.gate; } set gate(v) { this.s.web.gate = !!v; this.say(v ? 'open' : 'shut'); }
  // whole animals, for whoever has to draw or count them
  many(k) { return Math.round(this.n[k]); }
  // means over the reef, by which the older parts of the books go on
  sum() { const { f, w, W, s } = this; let k = 0, K = 0, t = 0, g = 0, z = 0, d = 0, b = 0, u = 0, q = 0; for (const c of this.on) { const v = w[c]; k += f.kelp[c]; K += this.kin[c]; t += f.turf[c] * v; g += f.coral[c] * v; z += f.slime[c] * v; d += f.devil[c] * v; u += f.urchin[c]; const bare = this.kin[c] * ss(0.20, 0.06, f.kelp[c] / Math.max(0.2, this.kin[c])) * ss(0.25, 0.75, f.urchin[c] * this.per); b += bare; q += this.kin[c]; } s.kelp = clamp(k / K, 0.02, 1); s.turf = clamp(t / W, 0.03, 1); s.coral = clamp(g / W, 0.05, 1); this.slime = z / W; this.devil = d / W; this.bare = b / q; s.n.urchin = clamp(u, 5, URCHINS); this.turn = (this.turn ?? 0) + 1; }
  // the value of a field at a place, smoothly
  at(k, x, z) { const F = this.f[k], X = clamp((x + A) / CELL - 0.5, 0, G - 1.001), Z = clamp((z + A) / CELL - 0.5, 0, G - 1.001), i = X | 0, j = Z | 0, u = X - i, v = Z - j, c = j * G + i; return (F[c] * (1 - u) + F[c + 1] * u) * (1 - v) + (F[c + G] * (1 - u) + F[c + G + 1] * u) * v; }
  // change it round a place: by so much in the middle, less toward r metres. Hands back how much that was altogether
  dab(k, x, z, r, amt, mul = false) { const F = this.f[k], T = TOP[k], R = r + CELL, lim = v => clamp((v + A) / CELL | 0, 0, G - 1), i1 = lim(x + R), j1 = lim(z + R); let sum = 0; for (let j = lim(z - R); j <= j1; j++) for (let i = lim(x - R); i <= i1; i++) { const c = j * G + i, d = hyp((i + 0.5) * CELL - A - x, (j + 0.5) * CELL - A - z); if (d > R) continue; const g = ss(r + CELL * 0.6, r * 0.35, d), was = F[c]; F[c] = clamp(mul ? was * (1 - g * amt) : was + amt * g * (k === 'kelp' ? this.kin[c] : k === 'dung' || k === 'fear' || k === 'haunt' ? 1 : this.can[c]), 0, T); sum += F[c] - was; } this.turn++; return sum; }
  // ---------------- the year ----------------
  get year() { return this.s.t / 86400 / 365; } get season() { return ['spring', 'summer', 'fall', 'winter'][(this.year % 1) * 4 | 0]; }
  climate() { const y = this.year % 1; return { sun: 0.5 + 0.5 * Math.sin(TAU * y), warm: 0.5 + 0.5 * Math.sin(TAU * (y - 0.15)), rise: Math.max(0, Math.sin(TAU * (y + 0.10))), storm: ss(0.35, 1, Math.sin(TAU * (y - 0.52))) }; }
  // how much of the tank is hers. A pup counts for something, a grown one for everything; one that is starving, sick of it all or gone, for less or nothing
  get rule() { const h = this.her; return h.alive ? clamp(h.act, 0, 1) * (0.30 + 0.70 * ss(1.3, 3.3, h.L)) : 0; }
  // her rounds as they are when nobody looks: about the reef, wider the longer she is; along the shore of the island, once she is big enough to care about seals; and past the places where she has been fed
  route(c) { const [x, z] = this.mid(c), L = this.her.L, d = hyp(x - BOWL.at[0] - 3, z - BOWL.at[1] - 2) / (11 + 2.6 * L), i = (this.off[c] - 5 - 1.5 * L) / (5 + 1.2 * L); return clamp(0.85 * Math.exp(-d * d) + 0.45 * ss(1.6, 3.4, L) * Math.exp(-i * i) + 0.9 * this.f.haunt[c], 0, 1); }
  // she really is at a place, for dt seconds of yours. What is seen counts for more than what is only reckoned
  pass(x, z, dt) { if (this.rule > 0) { this.dab('fear', x, z, 5, 0.010 * dt * this.rule); } }
  // she has eaten at a place, and remembers it
  fed(x, z, k = 1) { this.dab('haunt', x, z, 8, 0.16 * k); }
  // what comes down. A big shark's leavings are spread over a tank that has grown used to them
  manure(x, z, kg) { this.dab('dung', x, z, 4, 1.1 * kg / this.scale); }
  // the same, from a shark nobody is watching: it comes down where she goes about
  strew(kg) { let S = 1e-6; const { fear, dung } = this.f; for (const c of this.on) S += fear[c]; for (const c of this.on) dung[c] = clamp(dung[c] + 9 * kg / this.scale * fear[c] / S, 0, 4); }
  get scale() { return (1 + this.her.body / 60) ** 0.9; }

  // ---------------- time ----------------
  // d: days of the tank's. rot, fert: kilograms that have gone into the water in that time. e: what the reef's own books need to know
  live(d, rot = 0, fert = 0) { const w = this.s.web, q = w.w, k = 1 / this.scale; if (!(rot + fert < 1e6)) rot = fert = 0; for (const j in WATER) if (!Number.isFinite(q[j])) q[j] = WATER[j]; q.nut += (rot * 1.15 + fert * 0.9) * k; w.acc += d; while (w.acc >= 0.25 - 1e-9) { w.acc -= 0.25; this.step(0.25); const day = Math.floor(this.s.t / 86400 - w.acc + 1e-6); if (day > w.day) { w.day = Math.max(w.day + 1, day - 3); this.dawn(w.day); } } }
  step(d) {
    const { f, s, on, a, du, guard } = this, w = s.web, n = w.n, q = w.w, r = this.rule, { sun, warm, rise } = this.climate(), gate = w.gate ? 1 : 0, U = s.n.urchin, green = q.bloom;
    // --- the water ---
    const eat = 0.07 * s.kelp + 0.03 * s.turf + 0.20 * green; q.nut += d * (gate * (0.09 * (0.20 + 0.18 * rise - q.nut)) - (1 - gate) * 0.010 * q.nut + 0.012 - (eat + 0.05 * this.garden.clears) * q.nut); q.nut = clamp(q.nut, 0.02, 3);
    q.bloom = clamp(q.bloom + d * (green * ((0.30 + 0.16 * sun) * q.nut / (q.nut + 0.55) - 0.115 - 0.10 * green - 0.035 * w.school - 0.030 * this.garden.filter - gate * 0.02) + 0.0025), 0.02, 1.6);
    const foul = 0.42 * ss(0.55, 1.35, green) + 0.45 * Math.min(1, s.rot / this.scale / 1.6) + 0.12 * this.slime; q.air += (clamp(1 - foul * (gate ? 1 : 1.2), 0.1, 1) - q.air) * (1 - Math.exp(-d / 0.8)); const gasp = ss(0.62, 0.30, q.air);
    // --- the middle of the chain: who fears her, and who fears them ---
    n.seven = clamp(n.seven + d * (gate * 0.11 * (1 - r) ** 2 * (1 - n.seven / 5) - n.seven * (0.42 * r * r + 0.012)), 0, 5); n.ray = clamp(n.ray + d * (gate * 0.10 * (1 - 0.55 * r) * (1 - n.ray / 9) - n.ray * (0.014 * r + 0.012 * n.seven + 0.006)), 0, 9); const press = clamp(0.22 * n.seven + 0.07 * n.ray, 0, 1.5); let free = 0, room = 0; for (const c of on) { free += this.kin[c] * (1 - 0.94 * f.fear[c]); room += this.kin[c]; } free /= room; const crowd = press / (0.22 + free), held = this.press = crowd * free;
    const fare = clamp(U / 50, 0.25, 1.2); n.lobster = clamp(n.lobster + d * (0.05 * n.lobster * fare * (1 - n.lobster / 22) + gate * 0.05 * (1 - n.lobster / 22) - 0.115 * held * n.lobster - 0.10 * gasp * n.lobster), 0, 22); n.sun = clamp(n.sun + d * (gate * 0.02 * (1 - n.sun / 5) * (1 - 0.8 * warm) - n.sun * (0.004 + 0.030 * ss(0.6, 1, warm) + 0.02 * held + 0.12 * gasp)), 0, 5);
    s.n.head = clamp(s.n.head - d * s.n.head * 0.045 * Math.max(0, held - 0.12), 0, 9); s.n.crab = clamp(s.n.crab - d * s.n.crab * (0.020 * Math.max(0, n.ray * 0.12 - 0.2) * (1 - 0.5 * r) + 0.010 * Math.round(n.octo) + 0.005 * Math.round(n.leop)), 2, 60);
    n.jelly = clamp(n.jelly + d * (n.jelly * (0.26 * ss(0.22, 0.85, green) * (0.6 + 0.4 * warm) * (1 - n.jelly / 140) - 0.055 - 0.05 * Math.round(n.mola) - 0.025 * Math.round(n.turtle) - gate * 0.012) + 0.05 + gate * 0.12 * green), 0, 140); w.school = clamp(w.school + d * (0.05 * (clamp(0.55 + 0.9 * green, 0, 1.05) - w.school) - 0.10 * gasp * w.school - 0.0016 * n.jelly / 14 * w.school), 0.08, 1);
    if (n.seal >= 1) { const m = Math.round(n.seal); s.n.fish *= 1 - 0.009 * m * d; s.n.bass *= 1 - 0.005 * m * d; s.n.opal *= 1 - 0.003 * m * d; this.dab('dung', ISLE.at[0], ISLE.at[1], 9, 0.02 * m * d); }          // the seals fish here, and what they leave on their rock feeds the shallows round it
    if (gasp > 0) for (const k of ['gar', 'fish', 'opal', 'head', 'bass', 'goby', 'crab', 'star', 'perch', 'tree', 'blue', 'giga']) { const lost = s.n[k] * 0.11 * gasp * d; s.n[k] = Math.max(0, s.n[k] - lost); s.rot += lost * 0.05 * this.scale; }
    // --- who keeps the urchins down, place by place, and what an urchin likes ---
    const lob = n.lobster / 13 * 0.62, head = s.n.head / 5 * 0.30, star = n.sun / 3 * 0.26 + Math.round(n.horn) * 0.05; for (const c of on) { const m = crowd * (1 - 0.94 * f.fear[c]); guard[c] = (lob + head + star) * Math.exp(-2.1 * m) * (0.65 + 0.5 * this.lit[c]); a[c] = this.can[c] * ss(-45, -26, this.y[c]) * this.sort[2][c] ** 1.5 * (0.07 + 1.25 * f.kelp[c] + 0.45 * f.turf[c] + 0.35 * f.devil[c]) * Math.exp(-1.9 * guard[c]) + 1e-4; du[c] = 0; }
    on.forEach((c, i) => { for (const o of this.next[i]) if (o > c) { const F = 0.20 * d * (f.urchin[c] * a[o] - f.urchin[o] * a[c]) / (a[c] + a[o]); du[c] -= F; du[o] += F; } });
    const larder = clamp(0.95 * s.kelp + 0.40 * s.turf + 0.3 * this.devil, 0.22, 1), left = 1 - U / URCHINS;
    // --- what grows ---
    const feed = clamp(0.40 + 0.75 * ss(0, 0.9, s.fert / this.scale * 1.1 + 0.8 * q.nut), 0, 1.15), dim = Math.exp(-1.15 * Math.max(0, green - 0.15)); for (const c of on) {
      const L = this.lit[c] * dim, K = Math.max(0.02, this.kin[c]), m = f.dung[c], k = f.kelp[c], t = f.turf[c], g = f.coral[c], z = f.slime[c], v = f.devil[c], u = f.urchin[c], G_ = clamp(guard[c], 0, 1), T_ = (u * this.per) ** 2, out = this.out[c] = T_ / (T_ + 1) * (1 - 0.86 * G_), can = this.can[c];
      f.urchin[c] = clamp(u + du[c] + d * (u * (0.062 * larder * left - 0.085 * G_ - 0.004) + 0.0030 * this.kin[c] / this.per), 0, 6); f.dung[c] = Math.max(0, m * (1 - (0.16 + 0.10 * this.garden.sweeps) * d)); f.haunt[c] *= 1 - d / 22; f.fear[c] += (r * this.route(c) - f.fear[c]) * (1 - Math.exp(-d / 5));
      f.kelp[c] = clamp(k + d * (0.24 * k * (1 - k / K) * (0.30 + 0.70 * L) * (0.30 + 0.70 * feed + 0.15 * m) * (0.75 + 0.5 * rise) - 0.040 * k - 0.32 * out * k / (k + 0.10) - 0.06 * z * k - 0.06 * v * k + 0.0045 * K * (0.3 + s.kelp) * (1 - out)), 0, K);
      f.turf[c] = clamp(t + d * (0.060 * (can * this.sort[0][c] * L * (0.35 + 0.6 * feed + 0.25 * Math.min(1, m)) * (1 - 0.35 * k) * (1 - 0.75 * v) - t) - 0.22 * out * t - 0.030 * Math.round(n.turtle) * t - 0.05 * z * t), 0.01, 1);
      const rich = clamp(0.30 * m + 0.42 * Math.max(0, q.nut - 0.35), 0, 1.2); f.slime[c] = clamp(z + d * (0.55 * (z + 0.006) * (1 - z) * rich * (0.4 + 0.6 * L) * can - z * (0.075 + 0.10 * out + 0.006 * s.n.opal + 0.05 * Math.round(n.turtle))), 0, 1);
      f.coral[c] = clamp(g + d * (0.016 * (can * this.sort[1][c] * (0.30 + 0.70 * L) * (0.45 + 0.50 * ss(0, 0.6, feed)) * (1 - 0.5 * ss(0.5, 1.2, green)) - g) - 0.09 * z * g - 0.045 * v * g - 0.018 * out * g - 0.10 * gasp * g + 0.010 * can * (1 - g) * ss(0.3, 0.8, k)), 0.01, 1);
      f.devil[c] = clamp(v + d * (v * (0.23 * (1 - v) * (0.45 + 0.55 * L) * can * (1 - 0.85 * ss(0.25, 0.8, k)) * (1.25 - 0.7 * warm) - 0.045 - 0.03 * out)), 0, 1); if (f.devil[c] < 0.004) f.devil[c] = 0;
    }
    // devil weed sheds bits that take hold next door
    if (this.devil > 0) on.forEach((c, i) => { if (f.devil[c] > 0.25) for (const o of this.next[i]) if (f.devil[o] < 0.05 && f.kelp[o] < 0.5 * this.kin[o] + 0.1) f.devil[o] = Math.min(1, f.devil[o] + 0.010 * d); }); this.sum(); this.garden.live(d); this.stories();
  }
  // once a day: the things that come by chance
  dawn(day) {
    const s = this.s, w = s.web, n = w.n, q = w.w, r = this.rule, h = this.her, { warm, storm } = this.climate(), g = w.gate, p = i => dice(w.seed, day, i), hit = (i, c) => p(i) < c; this.garden.dawn(day, p, g); { let i = 400; for (const k in FOLK) { const F = FOLK[k]; i++; if (!F.sea) continue; const N = s.n[k], P_ = this.garden.p, f = P_.first; if (N > 0 && N < 0.5) { s.n[k] = 0; (P_.gone ??= {})[k] = day; this.say('lost', k); } else if (!(N > 0) && g && hit(i, F.sea * F.ok(s, this) * ss(0.45, 0.75, q.air))) { s.n[k] = F.n; s.e[k] = 0.7; this.say(f[k] === undefined && F.late ? 'new' : 'again', k); f[k] ??= day; } else if (N > 0 && f[k] === undefined) f[k] = -1; } } this.mark();
    // a storm tears at the shallow kelp and stirs everything up
    if (hit(1, 0.030 * storm)) { const L = this.on.filter(c => this.lit[c] > 0.5), [x, z] = this.mid(L[p(2) * L.length | 0]), a = 0.45 + 0.4 * p(4); this.dab('kelp', x, z, 14, a, true); this.dab('devil', x, z, 14, a, true); this.dab('slime', x, z, 20, 0.8, true); q.bloom *= 0.7; q.air = Math.min(1, q.air + 0.2); this.sum(); this.say('storm', x, z); }
    if (g && hit(5, 0.016 * (1.2 - 0.8 * s.kelp)) && this.devil < 0.02) { const L = this.on.filter(c => this.lit[c] > 0.45 && this.f.kelp[c] < 0.35); if (L.length) { const [x, z] = this.mid(L[p(6) * L.length | 0]); this.dab('devil', x, z, 3.5, 0.30); this.say('devil', x, z); } }
    const come = (k, c, stay) => { if (n[k] < GUESTS[k].cap && hit(10 + KEYS.indexOf(k), c)) { n[k]++; w.stay[k] = Math.max(w.stay[k] ?? 0, day + stay * (0.6 + 0.8 * p(30 + KEYS.indexOf(k)))); if (n[k] === 1) this.say(k); } }, go = (k, c) => { if (n[k] >= 1 && (day > (w.stay[k] ?? 0) || hit(50 + KEYS.indexOf(k), c))) { n[k]--; if (n[k] >= 1) w.stay[k] = day + 9; else this.say(k + '-'); } };
    if (g) { come('turtle', 0.05 * ss(0.35, 0.8, warm) * ss(0.18, 0.5, s.turf + this.slime + n.jelly / 200), 40); come('mola', 0.16 * ss(9, 40, n.jelly), 20); come('octo', 0.05 * ss(0.32, 0.6, s.coral) * ss(6, 14, s.n.crab), 90); come('leop', 0.055 * ss(0.30, 0.75, warm) * ss(4, 12, s.n.crab) * (0.35 + 0.65 * ss(0.05, 0.5, this.garden.T.eel ?? 0)) * (1 - 0.6 * r), 60); come('horn', 0.020 * ss(0.25, 0.5, s.coral) * ss(12, 45, s.n.urchin), 160); go('turtle', ss(0.4, 0.2, warm) * 0.1); go('mola', ss(9, 3, n.jelly) * 0.12); } go('octo', ss(0.6, 0.3, q.air) * 0.3 + ss(0.25, 0.15, s.coral) * 0.1); go('leop', ss(0.35, 0.12, warm) * 0.10 + ss(0.6, 0.3, q.air) * 0.3 + 0.03 * n.seven / 5); go('horn', ss(0.6, 0.3, q.air) * 0.3 + ss(8, 3, s.n.urchin) * 0.05);
    // seals: where there is fish. With a big white shark about they come less readily, and not at all for some days after she has caught one
    { const risk = h.alive ? clamp(h.act, 0, 1) * ss(2.9, 3.7, h.L) : 0, fish = ss(45, 120, s.n.fish); if (g && day > (w.shy ?? -9) + 3) come('seal', 0.24 * fish * (1 - 0.5 * risk) * ss(0.45, 0.7, q.air), 70); go('seal', ss(60, 25, s.n.fish) * 0.15 + ss(0.6, 0.3, q.air) * 0.3); }
    { const well = h.alive ? h.act * ss(1.5, 2.6, h.L) : 0, want = Math.round(9 * well); if (g && n.pilot < want && hit(20, 0.35)) { n.pilot += Math.min(want - n.pilot, 1 + (3 * p(21) | 0)); if (!w.seen.pilot) this.say('pilot'); w.seen.pilot ??= day; } if (n.pilot > want && hit(22, 0.4)) n.pilot--; const rm = h.alive ? Math.round(3 * ss(2.4, 4.2, h.L) * clamp(h.act + 0.3, 0, 1)) : 0; if (g && n.remora < rm && hit(23, 0.12)) { n.remora++; if (n.remora === 1) this.say('remora'); } if (n.remora > rm && hit(24, 0.2)) n.remora--; }
    // the rays keep digging in the same place in the hollow (hatch.js)
    if (n.ray >= 0.6) { const q = s.hatch ??= { v: 1, dug: 0, open: 0, told: 0, runs: 0 }; if (q.dug < 1) q.dug = Math.min(1, q.dug + 0.0036 * Math.min(2, Math.round(n.ray))); }
    // hungry, and nobody feeding her: she takes what lives here
    if (h.alive && h.hungry > 0.5 - 0.3 * (h.fun ?? 0) && hit(40, (0.30 + 0.55 * (h.fun ?? 0)) * h.hungry)) { const k = this.quarry(p(41)); if (k) this.take(k); }
  }
  // what she would go for, of what there is. x: a throw of the dice
  quarry(x) { const n = this.n, L = this.her.L, c = Object.entries(MEAT).filter(([k, [, l]]) => k !== 'mack' && L > l && n[k] >= 0.9).map(([k, [kg]]) => [k, Math.min(n[k], 3) * Math.sqrt(kg)]); if (L < 3 && this.s.web.school > 0.25) c.push(['mack', 6]); if (this.her.fun > 0.2) c.push([L < 3.9 ? 'mack' : 'salm', 30 * this.her.fun]); let S = c.reduce((a, v) => a + v[1], 0) * x; for (const [k, v] of c) if ((S -= v) <= 0) return k; return null; }
  take(k) { const n = this.n, w = this.s.web; if (k === 'mack' || k === 'salm') { if (k === 'mack') w.school = Math.max(0.08, w.school - 0.02 * (1 - 0.6 * (this.her.fun ?? 0))); this.her.eat?.((0.05 + 0.03 * (this.her.fun ?? 0)) * this.her.body, 'mack', k); return; } const kg = MEAT[k][0]; n[k] = Math.max(0, n[k] - 1); const got = Math.min(0.09 * this.her.body, kg * 0.7); this.her.eat?.(got, k); this.s.rot += (kg - got) * 0.10; if (k === 'seal') this.s.web.shy = this.s.web.day; this.say('ate', k); }
  // one of the seals from the island was caught, in front of your eyes
  caught() { const w = this.s.web; w.n.seal = Math.max(0, w.n.seal - 1); w.shy = w.day; this.did('caught'); }
  // ---------------- for the eye ----------------
  // What is shown lags a little behind the books, so that a patch fills in or thins out and does not jump. For every patch eight shares, 0 to 1:
  // weed, animals, slime, devil weed; kelp, ground eaten bare, her rounds, manure. Says whether anything has changed that has to be sent to the graphics card
  ease(dt) {
    const N = G * G, S = this.eye ??= new Float32Array(N * 8), T = this.aim ??= new Float32Array(N * 8), B = this.pics ??= [new Uint8Array(N * 4), new Uint8Array(N * 4)], first = this.eased === undefined;
    if (this.eased !== this.turn) { const { f, kin, per } = this; for (let c = 0; c < N; c++) { const j = c * 8, K = kin[c], q = K > 0.08 ? clamp(f.kelp[c] / Math.max(0.12, K), 0, 1) : 0, bare = ss(0.24, 0.72, f.urchin[c] * per) * (K > 0.08 ? ss(0.38, 0.10, q) : 1); T[j] = clamp(f.turf[c] / 0.40, 0, 1) * (1 - 0.92 * bare) * (1 - 0.6 * f.slime[c]); T[j + 1] = clamp(f.coral[c] / 0.62, 0, 1) * (1 - 0.7 * f.slime[c]) * (1 - 0.6 * bare); T[j + 2] = f.slime[c]; T[j + 3] = f.devil[c]; T[j + 4] = q; T[j + 5] = bare; T[j + 6] = f.fear[c]; T[j + 7] = clamp(f.dung[c] / 1.5, 0, 1); } this.garden.look(this.aimK ??= new Float32Array(N * IDS.length)); this.eased = this.turn; this.going = 5; }
    if (!(this.going > 0)) return false; const g = first ? 1 : 1 - Math.exp(-dt / 0.8); this.going -= first ? 5 : dt; { const E = this.kinds_ ??= new Float32Array(N * IDS.length), A = this.aimK; for (let i = 0; i < E.length; i++) E[i] += (A[i] - E[i]) * g; } for (let i = 0; i < N * 8; i++) S[i] += (T[i] - S[i]) * g; for (let c = 0; c < N; c++) for (let m = 0; m < 4; m++) { B[0][c * 4 + m] = S[c * 8 + m] * 255 + 0.5; B[1][c * 4 + m] = S[c * 8 + 4 + m] * 255 + 0.5; } return true;
  }
  // ---------------- what there is to tell ----------------
  // k: what happened; a, b: where, or to whom
  say(k, a, b) { const e = { k, t: Math.round(this.s.t) }; if (this.who) e.w = this.who; if (a !== undefined) e.a = typeof a === 'number' ? Math.round(a * 10) / 10 : a; if (b !== undefined) e.b = Math.round(b * 10) / 10; const w = this.s.web; w.log.push(e); if (w.log.length > 60) w.log.shift(); this.news.push(e); if (this.news.length > 40) this.news.shift(); if (GUESTS[k]) w.seen[k] ??= w.day; }
  // turning points are told once, and again only after things have gone back
  stories() { const w = this.s.web, n = w.n, on = w.on ??= {}, q = w.w, s = this.s, edge = (k, v, hi, lo, k2) => { if (!on[k] && v > hi) { on[k] = 1; this.say(k); } else if (on[k] && v < lo) { on[k] = 0; if (k2) this.say(k2); } }; edge('seven', n.seven, 0.6, 0.35, this.her.alive ? 'seven-' : null); edge('jelly', n.jelly, 22, 8, 'jelly-'); edge('green', q.bloom, 0.62, 0.32, 'clear'); edge('gasp', 1 - q.air, 0.42, 0.22, 'air'); edge('bare', this.bare, 0.33, 0.12, 'back'); edge('forest', s.kelp, 0.74, 0.52, null); edge('slime', this.slime, 0.20, 0.07, null); edge('garden', s.coral, 0.60, 0.45, null); for (const k of ['ray', 'lobster', 'sun', 'jelly', 'seven']) if (n[k] >= 0.6) w.seen[k] ??= w.day; }
  // one line in the record for each day: kelp, urchins, garden, clear water, visitors
  mark() { const s = this.s, w = s.web, b = v => Math.round(clamp(v, 0, 1) * 255); this.hist.push(b(s.kelp), b(s.n.urchin / URCHINS), b(s.coral), b(this.clear), b(this.kinds / 80)); if (this.hist.length > 5 * 365) this.hist.splice(0, 5); const q = w.w; this.past.push(b(q.air), b(q.nut / 3), b(q.bloom / 1.6), b(this.climate().warm)); if (this.past.length > 4 * 365) this.past.splice(0, 4); }
  // the water as a laboratory would put it. Oxygen: what sea water can hold at that temperature, times how full of it this is. The other scales are set so
  // that a clean day here reads like a clean day off southern California, and a bloom like a bloom
  static lab(air, nut, bloom, warm) { const T = 12.5 + 7.5 * warm, full = 0.81 * (14.62 - 0.3898 * T + 0.006969 * T * T - 5.897e-5 * T ** 3); return { oxygen: air * full, full, nitrate: 22 * nut, algae: 11 * bloom, sight: 30 * Math.exp(-1.65 * clamp((bloom - 0.10) / 1.3, 0, 1.15)), temp: T }; }
  get lab() { const q = this.water; return Web.lab(q.air, q.nut, q.bloom, this.climate().warm); }
  // the same for each of the last days, oldest first
  days(n = 60) { const P = this.past, o = []; for (let i = Math.max(0, P.length / 4 - n) | 0; i < P.length / 4; i++) o.push(Web.lab(P[i * 4] / 255, P[i * 4 + 1] / 255 * 3, P[i * 4 + 2] / 255 * 1.6, P[i * 4 + 3] / 255)); o.push(this.lab); return o; }
  // ---------------- your hands ----------------
  // Each says what came of it. x, z: where. What is done several times in a row is one line in the diary
  did(k, a, n = 1) { const L = this.s.web.log, e = L.at(-1), m = this.by ? 1 : undefined; if (e?.k === k && e.a === a && e.m === m && this.s.t - e.t < 86400) { e.n = (e.n ?? 1) + n; return; } this.say(k, a); const q = L.at(-1); q.n = n; if (m) q.m = 1; }
  plant(x, z) { const c = this.cell(x, z), K = this.kin[c], was = this.at('kelp', x, z); if (this.can[c] < 0.12) return 'sand'; if (this.y[c] < -26) return 'deep'; if (K < 0.15) return this.y[c] > -8 ? 'shallow' : 'deep'; if (was > 0.85 * K) return 'thick'; this.dab('kelp', x, z, 5, 0.32); this.sum(); this.did('plant'); return this.f.urchin[c] * this.per > 0.45 ? 'urchins' : this.f.slime[c] > 0.3 ? 'slime' : 'ok'; }
  brush(x, z) { const s = this.at('slime', x, z), v = this.at('devil', x, z); if (s < 0.05 && v < 0.04) return 'clean'; this.dab('slime', x, z, 5.5, 0.85, true); this.dab('devil', x, z, 5.5, 0.88, true); this.dab('dung', x, z, 5.5, 0.6, true); this.water.nut = Math.min(3, this.water.nut + 0.02 * s); this.sum(); this.did('brush', v > s ? 'devil' : 'slime'); return v > s ? 'devil' : 'slime'; }
  cull(x, z) { const was = this.s.n.urchin; this.dab('urchin', x, z, 7, 0.85, true); this.sum(); const n = Math.max(0, Math.round((was - this.s.n.urchin) * HEAP / 5) * 5); if (n) this.did('cull', undefined, n); return n; }
  net(k, c = 1) { const n = this.n, got = Math.min(Math.round(n[k]), c); n[k] = Math.max(0, n[k] - c); if (got > 0) this.did('net', k, got); return got; }
  // how clear the water is, 0 to 1
  get clear() { return clamp(1.06 - 0.80 * this.water.bloom, 0, 1); }
  // every kind that lives here now: what grows and what sits still, the reef's own fish and walkers, visitors, kelp and the mackerel
  get kinds() { return this.living.length; }
  // the reef's own and the visitors, by number, ten to one
  counts() { return [...Object.keys(FOLK).map(k => [k, Math.round(this.s.n[k] * 10)]), ...KEYS.map(k => [k, Math.round(this.n[k] * 10)]), ['kelp', Math.round(this.s.kelp * 1000)]]; }
  get living() { return [...(this.s.kelp > 0.03 ? ['kelp'] : []), ...this.garden.here, ...Object.keys(FOLK).filter(k => this.s.n[k] >= 0.5), ...KEYS.filter(k => this.n[k] >= 0.6), 'mack']; }
}
