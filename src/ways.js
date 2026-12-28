// The way round whatever stands out of the water. She steers clear of rock by herself, but only of what is right in front of her; an island she has to go
// round. The tank is laid out in squares, those too shallow for whoever asks are shut, and the shortest way through the open ones is looked for (A*).
import { DIM } from './dim.js';
const { A } = DIM, N = 64, C = 2 * A / N, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, at = v => clamp((v + A) / C | 0, 0, N - 1), mid = i => (i + 0.5) * C - A;
export class Ways {
  constructor(rock) { const T = this.top = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let m = -1e3; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) m = Math.max(m, rock.top(clamp(mid(i) + a * C * 0.42, 1 - A, A - 1), clamp(mid(j) + b * C * 0.42, 1 - A, A - 1))); T[j * N + i] = m; } this.g = new Float32Array(N * N); this.from = new Int32Array(N * N); this.seen = new Uint32Array(N * N); this.run = 0; }
  // how far from a place, in a direction, the ground is at last more than so many metres down
  off(x, z, a, deep) { const c = Math.cos(a), s = Math.sin(a); for (let q = 2; q < 45; q += 1.5) if (this.top[at(z + s * q) * N + at(x + c * q)] < -deep) return q; return 45; }
  // room: how much water somebody needs under the surface
  shut(x, z, room) { return this.top[at(z) * N + at(x)] > -room; }
  line(ax, az, bx, bz, room) { const l = hyp(bx - ax, bz - az), n = Math.ceil(l / (C * 0.4)); for (let i = 1; i < n; i++) if (this.shut(ax + (bx - ax) * i / n, az + (bz - az) * i / n, room)) return false; return true; }
  // the next corner on the way from one place to another, or null if there is nothing in between
  next(ax, az, bx, bz, room) {
    if (this.line(ax, az, bx, bz, room)) return null; const { g, from, seen, top } = this, run = ++this.run; let s = at(az) * N + at(ax), t = at(bz) * N + at(bx); const open = c => top[c] <= -room, near = c => { if (open(c)) return c; let best = c, bd = 1e9; const i = c % N, j = c / N | 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= N || z >= N) continue; const q = z * N + x, d = a * a + b * b; if (d < bd && open(q)) { bd = d; best = q; } } return best; }; s = near(s); t = near(t); if (s === t) return null;
    const tx = t % N, tz = t / N | 0, h = c => { const dx = Math.abs(c % N - tx), dz = Math.abs((c / N | 0) - tz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); }, heap = [[h(s), s]], put = (f, c) => { let k = heap.length; heap.push([f, c]); while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= f) break; heap[k] = heap[p]; k = p; } heap[k] = [f, c]; }, take = () => { const o = heap[0], l = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[k] = heap[c]; k = c; } heap[k] = l; } return o[1]; };
    g[s] = 0; from[s] = -1; seen[s] = run; let found = false; while (heap.length) { const c = take(); if (c === t) { found = true; break; } const i = c % N, j = c / N | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b) continue; const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= N || z >= N) continue; const q = z * N + x; if (!open(q)) continue; const e = g[c] + (a && b ? 1.414 : 1); if (seen[q] === run && g[q] <= e) continue; seen[q] = run; g[q] = e; from[q] = c; put(e + h(q), q); } }
    if (!found) return null; const P = []; for (let c = t; c >= 0; c = from[c]) P.push(c); for (const c of P) { const x = mid(c % N), z = mid(c / N | 0); if (c !== s && this.line(ax, az, x, z, room)) return [x, z]; } const c = P.at(-2) ?? t; return [mid(c % N), mid(c / N | 0)];
  }
}
