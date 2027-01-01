// Cards. Two of them go face up for less than half a second, with dots on them, and whoever goes for the one with more dots has the fish on the table. If both do, whoever was quicker.
// She is exactly as good at it as her Dots lessons have made her (lessons.js). How good you are is worked out as you play: every hand is a question to your eye, picked so that the answer tells the most.
// You can win. But there is only one thing one can do with mackerel, and if you run out of them, she lends you some. What becomes of people who owe her fish is further down.
// No picture in here (test/cards.mjs): the table is table.js.
import { Lessons, phi } from './lessons.js';
const { min, max, abs, floor, round, random, log, exp, sqrt } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, DAY = 864e5;
export const HANDS = 12, STACK = 10, ANTE = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4], FLASH = 0.42, LATE = 3.2, LEND = 10, WANT = 12, MOST = 40;

// ---------------- your eye ----------------
// how fine it is, as a share (the width of the bell curve on a scale of ratios, as it is for her), from every hand you have ever played: m.tab: '12:9' to [how often, how often right]
const SLIP = 0.03, GRID = Array.from({ length: 46 }, (_, i) => 0.05 * 12 ** (i / 45)), right = (hi, lo, w) => (1 - 2 * SLIP) * phi(log(hi / lo) / (Math.SQRT2 * w)) + SLIP;
// what a grown-up's eye is like before anything is known about this one: about a sixth
const first = w => exp(-0.5 * (log(w / 0.17) / 0.45) ** 2);
export function belief(tab = {}) { const L = GRID.map(w => log(first(w))); for (const k in tab) { const [hi, lo] = k.split(':').map(Number), [n, r] = tab[k]; GRID.forEach((w, i) => { const p = right(hi, lo, w); L[i] += r * log(p) + (n - r) * log(1 - p); }); } const m = max(...L), P = L.map(v => exp(v - m)), s = P.reduce((a, b) => a + b, 0); return P.map(v => v / s); }
export const eye = tab => { const P = belief(tab); return exp(P.reduce((a, p, i) => a + p * log(GRID[i]), 0)); };
// the ratio that is got right so often (p), fewer to more
export const at = (w, p = 0.75) => { const z = (q => { let a = -4, b = 4; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (phi(c) < q) a = c; else b = c; } return (a + b) / 2; })(clamp((p - SLIP) / (1 - 2 * SLIP), 0.01, 0.99)); return exp(-z * Math.SQRT2 * w); };
// every pair of cards there is: never so few that one could simply see how many they are
const PAIRS = []; for (let hi = 8; hi <= 20; hi++) for (let lo = 5; lo < hi; lo++) if (lo / hi > 0.38) PAIRS.push([hi, lo]);
// the next pair. Mostly where your eye begins to fail, which tells the most; now and then an easy one, for the nerves
export function pair(w, r = random) { const u = r(), t = clamp(at(w, u < 0.42 ? 0.77 : u < 0.80 ? 0.88 : 0.97), 0.40, 0.95), L = PAIRS.filter(([a, b]) => abs(log(b / a / t)) < 0.05), P = L.length ? L : [PAIRS.reduce((m, q) => abs(log(q[1] / q[0] / t)) < abs(log(m[1] / m[0] / t)) ? q : m)]; return P[floor(r() * P.length)]; }
// how it is said: ten against so many
export const ten = ratio => { const v = 10 * ratio; return v > 9.45 ? '10 from 9.5' : `10 from ${round(v * 2) / 2}`; };

// ---------------- where the dots are ----------------
// n of them on a card of so much by so much, none touching. even: as much black on both cards, so that only the number helps; else every dot on both is the same size
export function spots(n, other, even, r = random, W = 0.118, H = 0.172) {
  const ref = 0.0155 * sqrt(13 / max(n, other)) ** 0.5, a = even ? ref * sqrt(max(n, other) / n) : ref; for (let size = a; ; size *= 0.97) { const L = []; for (let i = 0, t = 0; i < n && t < 900; t++) { const s = size * (0.80 + 0.40 * r()), x = (r() * 2 - 1) * (W - s), y = (r() * 2 - 1) * (H - s); if (L.every(q => Math.hypot(q[0] - x, q[1] - y) > q[2] + s + 0.006)) { L.push([x, y, s]); i++; } } if (L.length === n) { const k = even ? size * sqrt(n / L.reduce((p, q) => p + q[2] * q[2], 0)) : 1; if (even && k < 1.06) for (const q of L) q[2] *= min(1, k); return L; } }
}

// ---------------- a game ----------------
export class Game {
  // school: her lessons. edge: how quick she is, 0 to 1. m: what the book knows of you { tab, rt }
  constructor({ school, edge = 0, m = {}, stack = STACK, r = random }) { Object.assign(this, { school, edge: clamp(edge, 0, 1), m, r, you: stack, from: stack, lent: 0, pot: 0, n: 0, q: null, won: 0, lost: 0, run: 0, log: [], oddity: 0 }); m.tab ??= {}; m.rt ??= [0, 0]; m.n ??= 0; }
  get over() { return this.n >= HANDS || !this.you && !this.pot; } get broke() { return !this.you && !this.pot; }
  // both put in, and two cards are dealt. What nobody has won stays on the table. all: one more, for everything there is
  deal(all = false) { const a = all ? this.you : min(ANTE[min(this.n, HANDS - 1)], this.you); this.all = all; this.you -= a; this.ante = a; this.pot += 2 * a; this.n++; const r = this.r, [hi, lo] = pair(eye(this.m.tab), r), side = this.turn(), even = r() < 0.5; return this.q = { hi, lo, side, even, n: side ? [lo, hi] : [hi, lo], hers: this.her(hi, lo, side) }; }
  // left or right, but never the same four times over
  turn() { const h = this.h ??= []; let s = this.r() < 0.5 ? 0 : 1; if (h.length > 2 && h.slice(-3).every(v => v === s)) s ^= 1; h.push(s); return s; }
  // which one she goes for, and when. It is the same draw as at the panels (Lessons.pick), except that nobody has to teach her to like more fish better than less: that much is there without any school.
  // How quick she is depends on what she has been practising, and a little on how quick you are
  her(hi, lo, side) {
    const r = this.r, X = this.school, S = X.s, V = S.V.more, sees = r() < X.sees({ les: 'more', hi, lo }), z = 6 * max(V[0] - V[1], 0.15) * (sees ? 1 : -1) * (side ? -1 : 1) - 0.5 * S.is.side * exp(-S.met / 60), left = r() < 1 / (1 + exp(-z));
    const rt = this.m.rt, yours = rt[0] > 3 ? clamp(rt[1], 0.45, 1.6) : 0.85, e = this.edge, sure = clamp(log(hi / lo) / 0.5, 0, 1), g = (r() + r() + r()) / 1.5 - 1; return { side: left ? 0 : 1, t: max(0.40, sqrt((1.15 - 0.50 * e) * yours * (1.22 - 0.42 * e)) * (1.06 - 0.12 * sure) * exp(0.52 * g)) };
  }
  // mine: { side, t } or nothing at all. Who has the pot: 'you', 'her', or 'none'
  judge(mine) {
    const q = this.q, h = q.hers, a = !!mine && mine.side === q.side, b = h.side === q.side, k = a && b ? mine.t <= h.t ? 'you' : 'her' : a ? 'you' : b ? 'her' : 'none', m = this.m, t = m.tab[`${q.hi}:${q.lo}`] ??= [0, 0];
    if (mine) { t[0]++; if (a) { t[1]++; m.rt[0]++; m.rt[1] = +(m.rt[1] + (min(mine.t, 2) - m.rt[1]) / min(m.rt[0], 200)).toFixed(3); } m.n++; } else if (!t[0]) delete m.tab[`${q.hi}:${q.lo}`];
    const pot = this.pot; if (k === 'you') { this.you += pot; this.won++; this.run = max(1, this.run + 1); } else if (k === 'her') { this.lost++; this.run = min(-1, this.run - 1); } if (k !== 'none') this.pot = 0; const out = { k, pot, you: a, her: b, both: a && b, q, t: mine?.t ?? null, ht: h.t }; this.log.push(out); return out;
  }
  // once in a while she does not wait for the cards. That is the end of the pot
  grab() { const n = this.pot; this.pot = 0; this.oddity++; return n; }
  borrow() { this.you += LEND; this.lent += LEND; }
  get net() { return this.you - this.from - this.lent; }
}

// ---------------- what you owe her ----------------
// ten now, twelve tomorrow, and two more for every day after that. Any fish that she gets counts as one. s: pet.s
export const owe = s => s.owe?.n > 0 ? s.owe : null;
export function lend(s, now = Date.now()) { const o = s.owe?.n > 0 ? s.owe : s.owe = { n: 0, t: now, d: 0, ever: (s.owe?.ever ?? 0) }; o.n = min(MOST, o.n + WANT); o.ever++; return o; }
// the interest, a day at a time, beginning the day after tomorrow
export function grow(s, now = Date.now()) { const o = owe(s); if (!o) return 0; const d = max(0, floor((now - o.t) / DAY)), n = o.n; if (d > o.d) { o.n = min(MOST, o.n + 2 * max(0, d - max(1, o.d))); o.d = d; } return o.n - n; }
// n fish back. Says whether that was all of it
export function repay(s, n = 1, now = Date.now()) { const o = owe(s); if (!o) return false; grow(s, now); o.n = max(0, o.n - n); if (o.n > 0) return false; s.owe = { n: 0, ever: o.ever }; return true; }
// and what she has taken as security: nothing on the first day, and then a bite for every day, three at the most
export const taken = (s, now = Date.now()) => { const o = owe(s); return o ? clamp(floor((now - o.t) / DAY), 0, 3) : 0; };
// her limit and yours, each as a ratio, or nothing as long as too little is known
export function limits(school, m) { const L = school?.s.L.more, R = L?.done ? school.result('more') : null; return { you: m?.n >= 24 ? at(eye(m.tab)) : null, her: R ? R.q : null }; }
export { Lessons };
