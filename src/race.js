// Round the island against the clock: eleven hoops at eleven depths, and back through the first. You are the one who steers her. What she can do is what her
// muscles can do (body.js, nerve.js): she is only told where to go and when to sprint, and a sprint lasts as long as the white muscle has something left.
// Somebody swims along: the best run by one of about her size, as it was, or a wild one if there has been none yet. No pictures here, and nothing of the page.
import { hyp } from './len.js';
const { min, max, sqrt, floor } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// where the hoops hang, laid out by hand on the chart of the rock (assets/reef). All the way round there are four metres of water or more about the line
export const COURSE = [[3, -8, 10], [-14, -11, 15], [-33, -7, 15], [-51, -13, 10], [-65, -17, -5], [-67.5, -7, -25], [-59, -4.5, -45], [-40, -8, -51], [-20, -16, -46], [-2, -22, -31], [9, -15, -10]];
const N = COURSE.length, PER = 12, EVERY = 0.25, TIRE = 6.5, REST = 11;          // steps of the line from hoop to hoop, seconds between two places in a record, how long a sprint lasts and how long it takes to come back
// the line through them all, closed
export const LINE = (() => { const P = []; for (let i = 0; i < N; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => COURSE[(i + k + N) % N]); for (let j = 0; j < PER; j++) { const u = j / PER; P.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))); } } return P; })();
const gaps = LINE.map((q, i) => { const n = LINE[(i + 1) % LINE.length]; return hyp(n[0] - q[0], n[1] - q[1], n[2] - q[2]); }); export const LAP = gaps.reduce((a, b) => a + b);
// a place on the line, s metres from the first hoop
export function along(s) { s = ((s % LAP) + LAP) % LAP; let i = 0; while (s > gaps[i]) s -= gaps[i++]; const a = LINE[i], b = LINE[(i + 1) % LINE.length], u = s / gaps[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
// Records are kept by size, or a pup would be racing its mother
export const SIZES = [{ k: 'xs', to: 2, t: 'under 2 m' }, { k: 's', to: 3, t: '2 to 3 m' }, { k: 'm', to: 4, t: '3 to 4 m' }, { k: 'l', to: 99, t: '4 m and up' }], sizeOf = L => SIZES.find(q => L < q.to);
// what the wild one takes, in seconds, by its size: about a sixth more than somebody who knows the way and never puts a fin wrong (test/games.mjs)
const BEST = [[1.2, 100], [1.4, 94], [1.9, 85], [2.5, 72], [3.5, 60], [4.5, 56], [6.4, 55]]; export const par = L => { let i = 1; while (i < BEST.length - 1 && BEST[i][0] < L) i++; const [a, b] = [BEST[i - 1], BEST[i]]; return 1.17 * (a[1] + (b[1] - a[1]) * clamp((L - a[0]) / (b[0] - a[0]), 0, 1)); };
export const hoops = TL => COURSE.map((p, i) => { const a = LINE[(i * PER + LINE.length - 1) % LINE.length], b = LINE[i * PER + 1], n = nrm([b[0] - a[0], (b[1] - a[1]) * 0.8, b[2] - a[2]]), u = nrm([-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]]); return { i, p: [...p], n, u, at: [p[0], p[2]], R: 0.55 * TL + 0.8, top: 0, lit: 0 }; });
// and three of them, wide and near each other, on the same line: for the welcome film
export const few = TL => [0, 1, 2].map(i => { const s = i * (9 + 2.4 * TL), p = along(s), a = along(s - 0.8), b = along(s + 0.8), n = nrm([b[0] - a[0], (b[1] - a[1]) * 0.8, b[2] - a[2]]), u = nrm([-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]]); return { i, p, n, u, at: [p[0], p[2]], R: 0.80 * TL + 1.15, top: 0, lit: 0 }; });
// a run as letters: every quarter of a second a place, in centimetres times ten
export const pack = P => { const B = new Uint8Array(P.length * 2); P.forEach((v, i) => { const q = clamp(Math.round(v * 100), -32768, 32767) & 65535; B[i * 2] = q & 255; B[i * 2 + 1] = q >> 8; }); let s = ''; for (const b of B) s += String.fromCharCode(b); return btoa(s); };
export const unpack = t => { try { const s = atob(t), P = new Float32Array(s.length >> 1); for (let i = 0; i < P.length; i++) { const q = s.charCodeAt(i * 2) | s.charCodeAt(i * 2 + 1) << 8; P[i] = (q > 32767 ? q - 65536 : q) / 100; } return P; } catch { return null; } };

export class Race {
  // rival: { t, name, L, path } or nothing
  constructor(S, rival, film) { this.S = S; this.H = (film ? few : hoops)(S.P.TL); this.of = film ? 3 : N + 1; this.next = 0; this.t = 0; this.on = false; this.done = false; this.wind = 1; this.spent = false; this.path = []; this.split = []; this.rec = 0; this.side = null; this.want = [1, 0, 0]; this.go = 0; this.rival = rival?.path ? { ...rival, P: unpack(rival.path) } : { t: par(S.P.TL), name: '', L: clamp(S.P.TL * 1.02, 1.3, 5.6), wild: true }; this.marks = this.rival.split ?? COURSE.map((_, i) => this.rival.t * gaps.slice(0, i * PER).reduce((a, b) => a + b, 0) / LAP); }
  // where she starts from: a run-up to the first hoop, already under way
  get line() { const h = this.H[0], d = 1.6 * this.S.P.TL + 5; return { p: [h.p[0] - h.n[0] * d, h.p[1] - h.n[1] * d, h.p[2] - h.n[2] * d], n: h.n }; }
  // push: she is to sprint. dir: where to, seen from where she is
  steer(dir, push) { this.want = dir; this.push = push; }
  step(dt) {
    const S = this.S, out = []; if (this.done) return out; const sprint = this.push && !this.spent && this.wind > 0; this.wind = clamp(this.wind + dt * (sprint ? -1 / TIRE : 1 / REST), 0, 1); if (this.wind <= 0) this.spent = true; if (this.spent && this.wind > 0.22) this.spent = false; S.sprint = sprint ? 1 : 0; S.steer = this.want; S.gear = 0.62;
    if (this.on) { this.t += dt; if ((this.rec -= dt) <= 0) { this.rec += EVERY; const q = S.sp.p; this.path.push(q[42], q[43], q[44]); } }
    const h = this.H[this.next % this.H.length], M = S.hunt.mouth(), d = [M[0] - h.p[0], M[1] - h.p[1], M[2] - h.p[2]], a = dot(d, h.n), r = sqrt(max(0, dot(d, d) - a * a)); if (this.side !== null && this.side < 0 && a >= 0 && a < 1.5) { if (r < h.R * 1.03) this.through(h, out); else if (r < h.R + 7) out.push({ k: 'missed', h, r }); } this.side = a; return out;
  }
  through(h, out) {
    const last = this.next === this.of - 1; if (!this.on) { this.on = true; this.t = 0; } this.split.push(+this.t.toFixed(2)); this.wind = min(1, this.wind + 0.2); this.next++; this.side = null; const m = last ? this.rival.t : this.marks[this.next - 1]; out.push({ k: last ? 'finish' : 'hoop', n: this.next, of: N, t: this.t, gap: this.next > 1 && m ? this.t - m : null, h }); if (last) { this.done = true; this.S.sprint = 0; }
  }
  // where the rival is by now: the place of its shoulders, and where it was a moment before
  rivalAt(t) { const R = this.rival; if (R.P) { const n = R.P.length / 3, u = clamp(t / EVERY, 0, n - 1.001), i = floor(u), k = u - i, at = j => { j = clamp(j, 0, n - 1) * 3; return [R.P[j], R.P[j + 1], R.P[j + 2]]; }, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1, 2].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * k + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * k * k + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * k ** 3)); } return along(LAP * clamp(t / R.t, 0, 1)); }
  result(p) { return { t: +this.t.toFixed(2), id: p.s.id ?? 0, name: p.s.name, L: +p.s.L.toFixed(2), split: this.split.slice(0, N), path: pack(this.path), at: Date.now() }; }
}

