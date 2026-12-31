// Giant kelp on the reef's crest: fronds rooted in the rock, held up by their floats, trailing along the surface.
// Each is a chain that the water carries about and that she pushes aside, like the hanging kelp among the toys, only upside down.
import { hyp } from './len.js';
import { DIM } from './dim.js';
import { BOWL } from './rock.js';
import { G, CELL } from './web.js';
const { A } = DIM, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const JOINTS = 20, FRONDS = 7, ROW = JOINTS + 1, HUNG = 11;
export class Forest {
  constructor(sim, rock, n = 15, r = Math.random) {
    this.sim = sim; const { P, N, C, count } = rock, at = this.at = [], good = []; for (let i = 0; i < count; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y < -27 || y > -6.5 || N[i * 3 + 1] < (y < -16 ? 0.55 : 0.72) || C[i * 4 + 3] > 120 || Math.max(Math.abs(x), Math.abs(z)) > A - 4) continue; const u = x - BOWL.at[0], v = z - BOWL.at[1], s = Math.sin(BOWL.az), c = Math.cos(BOWL.az); if (hyp(u / 1.25, v) < 7.2 || u * s + v * c > -1 && Math.abs(u * c - v * s) < 10) continue;                    // none round the hollow, nor on the side it is looked at from
      good.push([x, y, z]); }
    for (let t = 0; at.length < n && t < 4000; t++) { const q = good[r() * good.length | 0]; if (q && at.every(o => hyp(o[0] - q[0], o[2] - q[2]) > (q[1] < -16 ? 3.6 : 2.5)) && r() < 0.10 + Math.exp(-((Math.max(0, hyp(q[0] - BOWL.at[0], q[2] - BOWL.at[1]) - 13) / 15) ** 2))) at.push(q); }
    at.sort((a, b) => hyp(b[0] - BOWL.at[0], b[2] - BOWL.at[1]) - hyp(a[0] - BOWL.at[0], a[2] - BOWL.at[1])); this.n = at.length; this.S = this.n * FRONDS; const M = this.S * JOINTS; this.p = new Float32Array(M * 3); this.o = new Float32Array(M * 3); this.root = []; this.grown = new Float32Array(this.S); this.t = 0; this.f = []; this.wait = new Float32Array(this.n); this.last = new Float32Array(this.n); this.pic = new Float32Array(ROW * (this.S + HUNG) * 4); this.have = new Float32Array(this.n); this.cell = at.map(q => clamp((q[2] + A) / CELL | 0, 0, G - 1) * G + clamp((q[0] + A) / CELL | 0, 0, G - 1));
    for (let i = 0; i < this.S; i++) { const q = at[i / FRONDS | 0], a = r() * 6.283, d = 0.05 + 0.13 * r(), top = 13 + (i % FRONDS) * 0.85 + 1.5 * r(); this.root.push({ x: q[0] + Math.cos(a) * d, y: q[1] - 0.05, z: q[2] + Math.sin(a) * d, L: -q[1] / top * (1.0 + 0.10 * r()), k: r(), ox: Math.cos(a) * (0.03 + 0.075 * r()), oz: Math.sin(a) * (0.03 + 0.075 * r()), late: (i % FRONDS) * 0.05 }); { const cu = this.curl ??= new Float32Array(this.S * JOINTS * 2), k = this.root[i].k; for (let j = 0; j < JOINTS; j++) { const w = k * 41 + j * 0.62; cu[(i * JOINTS + j) * 2] = 0.13 * Math.cos(w) + 0.07 * Math.sin(j * 1.31 + k * 17); cu[(i * JOINTS + j) * 2 + 1] = 0.13 * Math.sin(w * 0.87 + 1) + 0.07 * Math.cos(j * 1.17 + k * 29); } } for (let j = 0; j < JOINTS; j++) { const u = (i * JOINTS + j) * 3, h = Math.min(q[1] + j * this.root[i].L, -0.1), over = Math.max(0, q[1] + j * this.root[i].L); this.p[u] = this.o[u] = this.root[i].x + over * Math.cos(a) * 0.8 + 0.1 * j * Math.cos(a) * 0.2; this.p[u + 1] = this.o[u + 1] = h; this.p[u + 2] = this.o[u + 2] = this.root[i].z + over * Math.sin(a) * 0.8; } } this.fill(null);
  }
  // web: the map of the tank, which says for each plant how well kelp is doing just there. A plant has all its fronds where it does well, and loses them one by one
  fill(web) { const E = web?.eye; for (let q = 0; q < this.n; q++) { const v = this.have[q] = E ? E[this.cell[q] * 8 + 4] : 0.55; for (let j = 0; j < FRONDS; j++) { const i = q * FRONDS + j; this.grown[i] = clamp((v * 1.12 - 0.05 - j * 0.105 - 0.10 * this.root[i].k) / 0.26, 0, 1); } } }
  // near: her nearest skin. Plants a long way from eye are moved on every third call, each third of them in turn, and make up for it with a longer step
  step(dt, near, eye) {
    if (dt <= 0) return; dt = Math.min(dt, 1 / 30); this.t += dt; const { p, o, sim: S, root, f, wait, last, curl } = this, st = S.st, sx0 = st.p[0], sy0 = st.p[1], sz0 = st.p[2], TL = S.P.TL, hv = this.hv ??= [0, 0, 0]; this.turn = ((this.turn ?? 0) + 1) % 3;
    for (let q = 0; q < this.n; q++) {
      const at = this.at[q], due = wait[q] = wait[q] + dt; if (eye && q % 3 !== this.turn && hyp(at[0] - eye[0], at[2] - eye[2]) > 34 && hyp(at[0] - sx0, at[2] - sz0) > TL + 9) continue; if (this.have[q] < 0.05 && !this.grown[q * FRONDS]) { wait[q] = 0; continue; } const h = Math.min(due, 0.1), h0 = last[q] || h, e = Math.exp(-h * 2.4), keep = e / h0; wait[q] = 0; last[q] = h;
      const w = f[q] ??= [new Float32Array(3), new Float32Array(3), new Float32Array(3), 0], ax = clamp(at[0], -A, A), az = clamp(at[2], -A, A); for (let i = 0; i < 3; i++) w[i].set(S.water(ax, i === 0 ? -0.5 : i === 1 ? -5 : -10.5, az, hv)); w[3] = S.sl.height(at[0], at[2], 24); const [w0, w1, w2] = w, yS = w[3] - 0.05, close = near && hyp(sx0 - at[0], sz0 - at[2]) < TL * 0.75 + 5.3;
      for (let i = q * FRONDS, last_ = i + FRONDS; i < last_; i++) {
        const g = this.grown[i]; if (g < 0.05) continue; const R = root[i], n = 5 + Math.round(g * (JOINTS - 5)), b = i * JOINTS * 3, end = b + n * 3, L = R.L, c20 = Math.cos(R.k * 20), s20 = Math.sin(R.k * 20), t0 = this.t * 0.6 + R.k * 9; p[b] = o[b] = R.x; p[b + 1] = o[b + 1] = R.y; p[b + 2] = o[b + 2] = R.z;
        for (let k = b + 3, j = 1; k < end; k += 3, j++) {
          const y = p[k + 1], top = y > -5, u = top ? clamp(-y / 5, 0, 1) : clamp((-y - 5) / 5.5, 0, 1), a = top ? w0 : w1, c = top ? w1 : w2, sw = 0.045 * Math.sin(t0 + j * 0.42), up = y > yS - 0.1 ? 0.6 * (yS - y) : 0.62, x = p[k], z = p[k + 2], fx = a[0] + (c[0] - a[0]) * u + sw * c20 + R.ox + curl[k / 3 * 2], fy = a[1] + (c[1] - a[1]) * u + up, fz = a[2] + (c[2] - a[2]) * u + sw * s20 + R.oz + curl[k / 3 * 2 + 1], k1 = 1 - e;
          const nx = x + clamp(fx * k1 + (x - o[k]) * keep, -4, 4) * h, ny = y + clamp(fy * k1 + (y - o[k + 1]) * keep, -4, 4) * h, nz = z + clamp(fz * k1 + (z - o[k + 2]) * keep, -4, 4) * h; o[k] = x; o[k + 1] = y; o[k + 2] = z; p[k] = nx; p[k + 1] = ny > yS ? yS : ny; p[k + 2] = nz;
        }
        for (let it = 0; it < 5; it++) for (let a = b, c = b + 3; c < end; a = c, c += 3) { const dx = p[c] - p[a], dy = p[c + 1] - p[a + 1], dz = p[c + 2] - p[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; if (l < L && it) continue; const m = (l - L) / l * (a === b ? 1 : 0.5), mx = dx * m, my = dy * m, mz = dz * m; if (a !== b) { p[a] += mx; p[a + 1] += my; p[a + 2] += mz; } p[c] -= mx; p[c + 1] -= my; p[c + 2] -= mz; }
        // a stem is springy: slack in it makes bows and not corners
        for (let c = b + 3; c < end - 3; c++) p[c] += 0.08 * ((p[c - 3] + p[c + 3]) / 2 - p[c]);
        if (close) for (let j = 1; j < n; j++) { const k = b + j * 3; if (hyp(p[k] - sx0, p[k + 1] - sy0, p[k + 2] - sz0) > TL * 0.75 + 0.5) continue; const c = near([p[k], p[k + 1], p[k + 2]], 0.10); if (c.gap < 0) for (let m = 0; m < 3; m++) { p[k + m] -= c.n[m] * c.gap; o[k + m] += (p[k + m] - c.v[m] * h * 0.35 - o[k + m]) * 0.5; } }
      }
    }
  }
  // For the graphics card the joints are a picture, a row to a frond: ROW - 1 places, then how many joints it has, a number of its own, how far it is grown and
  // how large its blades are. The shader (reefgl.js, FOREST_V) hangs stems, floats and blades on the curve through them. The fourth numbers of the places hold,
  // one after the other, four lists of fronds: in class 0 to 2 by how far off they are, and those near enough for fine blades. In each list the ones that can be
  // in view come first. eye: where from, and which way with which slope to the corner of the picture. hung: the bunch among the toys, whose strands hang from a bar
  pack(cam, fwd, slope, hung) {
    const { p, pic, S } = this, L = this.lists ??= [0, 1, 2, 3].map(() => ({ in: [], out: [] })), fl = Math.sqrt(fwd[0] ** 2 + fwd[1] ** 2 + fwd[2] ** 2), fx = fwd[0] / fl, fy = fwd[1] / fl, fz = fwd[2] / fl, co = 1 / Math.sqrt(1 + slope * slope), si = slope * co; for (const q of L) q.in.length = q.out.length = 0;
    // no stem grows straight: each bends this way and that, by up to a hand's length, wherever the current has put it. So little that only the picture has to know
    const bent = this.bent ??= (() => { const { sin, cos } = Math, B = new Float32Array((S + HUNG) * JOINTS * 3); for (let r = 0, w = 0; r < S + HUNG; r++) { const k = r < S ? this.root[r].k : ((r - S) * 0.37) % 1, m = r < S ? 0.125 : 0.05; for (let j = 0; j < JOINTS; j++) { const a = m * Math.min(j * 0.35, 1); B[w++] = a * (sin(j * 1.17 + k * 41) + 0.45 * cos(j * 2.3 + k * 31)); B[w++] = a * 0.3 * sin(j * 0.8 + k * 17); B[w++] = a * (cos(j * 0.93 + k * 23) + 0.45 * sin(j * 2.1 + k * 53)); } } return B; })();
    const row = (r, P, b, n, own, g, size) => {
      let w = r * ROW * 4, best = 1e9; for (let j = 0, k = b; j < n; j++, k += 3, w += 4) { const x = P[k], y = P[k + 1], z = P[k + 2], X = x - cam[0], Y = y - cam[1], Z = z - cam[2], d = X * X + Y * Y + Z * Z; const q = (r * JOINTS + j) * 3; pic[w] = x + bent[q]; pic[w + 1] = y + bent[q + 1]; pic[w + 2] = z + bent[q + 2]; if (d < best) best = d; } w = (r * ROW + ROW - 1) * 4; pic[w] = n; pic[w + 1] = own; pic[w + 2] = g; best = Math.sqrt(best); const k = best < 20 ? 0 : best < 52 ? 1 : 2; pic[w + 3] = size * (k > 1 ? 1.35 : 1);
      // in view: a ball round it against the cone round the picture
      const a = b, m = b + (n >> 1) * 3, e = b + (n - 1) * 3, r2 = Math.max((P[a] - P[m]) ** 2 + (P[a + 1] - P[m + 1]) ** 2 + (P[a + 2] - P[m + 2]) ** 2, (P[e] - P[m]) ** 2 + (P[e + 1] - P[m + 1]) ** 2 + (P[e + 2] - P[m + 2]) ** 2), rad = Math.sqrt(r2) + 1.2, X = P[m] - cam[0], Y = P[m + 1] - cam[1], Z = P[m + 2] - cam[2], along = X * fx + Y * fy + Z * fz, off = Math.sqrt(Math.max(0, X * X + Y * Y + Z * Z - along * along)), seen = off * co - along * si < rad && along > -rad; L[k][seen ? 'in' : 'out'].push(r); if (best < 15) L[3][seen ? 'in' : 'out'].push(r);
    };
    for (let i = 0; i < S; i++) { const g = this.grown[i]; if (g >= 0.05) row(i, p, i * JOINTS * 3, 5 + Math.round(g * (JOINTS - 5)), this.root[i].k, g, 1); }
    if (hung) { const J = Math.min(JOINTS, hung.p.length / 3 / hung.n), P = this.hp ??= new Float32Array(JOINTS * 3); for (let i = 0; i < hung.n && i < HUNG; i++) { const J0 = hung.p.length / 3 / hung.n; for (let j = 0; j < J; j++) for (let m = 0; m < 3; m++) P[j * 3 + m] = hung.p[(i * J0 + J0 - 1 - j) * 3 + m]; row(S + i, P, 0, J, (i * 0.37) % 1, 1, 0.62 + 0.20 * hung.k); } }
    let at = 0; const jot = r => { pic[((at / (ROW - 1) | 0) * ROW + at % (ROW - 1)) * 4 + 3] = r; at++; }; for (const q of L) { q.at = at; q.seen = q.in.length; q.n = q.seen + q.out.length; for (const r of q.in) jot(r); for (const r of q.out) jot(r); } return L;
  }
}
