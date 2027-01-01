// Her chin on the edge of something round that floats: the card table (table.js). She touches it with the underside of her head and throat, as the mesh has it, and what she touches is the outline of the table,
// turned about its axis. Three things are worked out here: how high her snout has to be for her to lie on the edge and not in it; how her neck bends over it; and, if a wave or a lunge has carried her into it
// all the same, which way is out. Lengths are in quarters of hers, as everywhere on the table, and stations in parts of her length from the snout. No pictures in here: test/chin.mjs
import { hyp } from './len.js';
const { min, max, sin, cos, sqrt, floor } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// the table from its middle outward and then down: how far out, how high. Cloth, padded rail, the wooden rim, and the swimming ring under it (props.js)
export const EDGE = [[0, 0], [0.80, 0], [0.802, 0.010], [0.818, 0.036], [0.850, 0.050], [0.890, 0.050], [0.922, 0.034], [0.938, 0.005], [0.932, -0.03], [0.905, -0.055], [0.865, -0.06], [0.845, -0.15], [0.8594, -0.1923], [0.865, -0.235], [0.8594, -0.2777], [0.8416, -0.32], [0.7825, -0.3779], [0.70, -0.40], [0, -0.40]], WIDE = 0.938;
// how high it is there, seen from above
export const top = r => { if (r <= 0.80) return 0; for (let i = 2; i < 8; i++) if (r <= EDGE[i][0]) { const a = EDGE[i - 1], b = EDGE[i]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); } return -9; };
// how far outside it a place is, and the nearest place on it. Inside: less than nothing
export function off(r, y, out = [0, 0]) { let d = 9, in_ = false; for (let i = 1; i < EDGE.length; i++) { const a = EDGE[i - 1], b = EDGE[i], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((r - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1), x = a[0] + ex * t, z = a[1] + ey * t, l = sqrt((r - x) ** 2 + (y - z) ** 2); if (l < d) { d = l; out[0] = x; out[1] = z; } if (a[1] > y !== b[1] > y && r < ex * (y - a[1]) / ey + a[0]) in_ = !in_; } return in_ ? -d : d; }
// her underside: station, how far below her middle, and half how wide she is there. From .074 to .152 it is the lower jaw, and goes where the jaws go (jaws.js)
const UNDER = [[0, 0.0106, 0.0095], [0.03, 0.0222, 0.028], [0.06, 0.0295, 0.041], [0.074, 0.0467, 0.0463], [0.08, 0.0495, 0.0487], [0.09, 0.0531, 0.0523], [0.10, 0.0561, 0.0551], [0.12, 0.0599, 0.0638], [0.14, 0.0643, 0.0689], [0.152, 0.0649, 0.0698], [0.17, 0.0662, 0.0712], [0.19, 0.0691, 0.0742], [0.21, 0.0716, 0.0761], [0.24, 0.0748, 0.0814], [0.27, 0.0775, 0.0826], [0.30, 0.0798, 0.0838], [0.34, 0.0823, 0.0845], [0.38, 0.0821, 0.0836], [0.42, 0.0809, 0.0806], [0.46, 0.0762, 0.0755]], ACROSS = [[0, 1], [0.5, 0.935], [-0.5, 0.935], [0.8, 0.75], [-0.8, 0.75]], X0 = 0.42, NAPE = [X0 - 0.178, 0.0085, 0.052], SHUT = { L: [1, 0, 0, 0], ang: [0, 0, 0] };
// all those places, as she is just now. girth: how stout, J: her jaws. As the skin is drawn: first the jaw moves, then the head turns up on the neck (glsl.js). Station, height and side, in parts of her length
function under(girth, J, out = []) {
  const [lc, ls, lx, ly] = J.L, th = J.ang[2], [nx, ny, W] = NAPE, R = th > 0.004 ? W / Math.tan(0.5 * th) : 0; let m = 0; for (const [s0, v, w] of UNDER) { const g = 1 + (girth - 1) * ss(0.02, 0.2, s0); for (const [k, f] of ACROSS) {
    let x = X0 - s0, y = -v * f; if (s0 >= 0.074 && s0 < 0.152) { const a = lc * x - ls * y + lx; y = ls * x + lc * y + ly; x = a; } if (R) { const e = x - nx, h = y - ny, t = clamp(e, -W, W), a = th * (t / W * 0.5 + 0.5), c = cos(a), n = sin(a); x = nx + R * n - W - h * n + (e - t) * c; y = ny + R * (1 - c) + h * c + (e - t) * n; } const o = out[m++] ??= [0, 0, 0]; o[0] = X0 - x; o[1] = y * g; o[2] = k * w * g; } } out.length = m; return out;
}
// her neck gives from behind the gills to the back of her skull
const FROM = 0.30, TO = 0.12, bent = s => ss(FROM, TO, s);

// lying on it: how high her snout is then. a, b: where over the table her snout is, th: how steeply her head points up, arch: how much steeper the rest of her, yaw: to the side
const LINE = Array.from({ length: 48 }, () => [0, 0, 0]), SPOT = [];
export function rest({ a = 0, b, th, arch = 0, yaw = 0, girth = 1, jaws = SHUT }) {
  let x = b, y = 0; for (let i = 0; i < 48; i++) { const t = th + arch * (1 - bent(i * 0.01)); if (i) { const m = th + arch * (1 - bent((i - 0.5) * 0.01)); x += 0.04 * cos(m); y -= 0.04 * sin(m); } const q = LINE[i]; q[0] = x; q[1] = y; q[2] = t; }
  let h = -9; for (const [s, v, z] of under(girth, jaws, SPOT)) { const u = clamp(s * 100, 0, 46.99), i = floor(u), f = u - i, p = LINE[i], q = LINE[i + 1], t = p[2] + (q[2] - p[2]) * f, B = p[0] + (q[0] - p[0]) * f + 4 * v * sin(t), H = p[1] + (q[1] - p[1]) * f + 4 * v * cos(t), r = hyp(a - 4 * s * yaw + 4 * z, 0, B); if (r < WIDE) h = max(h, top(r) - H); } return h;
}
// the line she is drawn along, bent toward her belly by so much. sp: places and directions from snout to tail, up: which way her back is
export function bend(sp, TL, up, arch) {
  if (Math.abs(arch) < 1e-3) return; const { p: P, t: T } = sp, n = P.length / 3, h = TL / (n - 1), D = [0, 0, 0], E = [0, 0, 0], dir = (i, o) => { const k = i * 3, a = -T[k], b = -T[k + 1], c = -T[k + 2], g = arch * bent(i / (n - 1)); let x = b * up[2] - c * up[1], y = c * up[0] - a * up[2], z = a * up[1] - b * up[0]; const l = sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; const C = cos(g), S = sin(g); o[0] = a * C - (y * c - z * b) * S; o[1] = b * C - (z * a - x * c) * S; o[2] = c * C - (x * b - y * a) * S; };
  let i = Math.ceil(FROM * (n - 1)); dir(i, D); while (i-- > 0) { dir(i, E); const k = i * 3; for (let c = 0; c < 3; c++) P[k + c] = P[k + 3 + c] + h * (D[c] + E[c]) / 2; for (let c = 0; c < 3; c++) { T[k + 3 + c] = -D[c]; D[c] = E[c]; } } for (let c = 0; c < 3; c++) T[c] = -D[c];
}
// and out of it again, in one go: up onto it, or away from it, or some of each, whatever is the shortest way for all of her. F: the table, { o, a_, b_, u, k }. Says how far she has to be moved, in the world, or nothing
const NEAR = [0, 0], OUT = [0, 0, 0], HITS = [], side = y => y > -0.06 ? WIDE : 0.866;
export function free(sp, TL, up, F, { girth = 1, jaws = SHUT, gap = 0.012 } = {}) {
  const { p: P, t: T } = sp, n = P.length / 3, { o, a_: A, b_: B, u: U, k } = F; let m = 0;
  for (const [s, v, z] of under(girth, jaws, SPOT)) {
    const u = clamp(s, 0, 0.999) * (n - 1), i = floor(u), f = u - i, j = i * 3, a = -(T[j] + (T[j + 3] - T[j]) * f), b = -(T[j + 1] + (T[j + 4] - T[j + 1]) * f), c = -(T[j + 2] + (T[j + 5] - T[j + 2]) * f); let x = b * up[2] - c * up[1], y = c * up[0] - a * up[2], w = a * up[1] - b * up[0]; const l = sqrt(x * x + y * y + w * w) || 1, V = TL * v / l, Z = TL * z / l, X = P[j] + (P[j + 3] - P[j]) * f + (y * c - w * b) * V + x * Z - o[0], Y = P[j + 1] + (P[j + 4] - P[j + 1]) * f + (w * a - x * c) * V + y * Z - o[1], W = P[j + 2] + (P[j + 5] - P[j + 2]) * f + (x * b - y * a) * V + w * Z - o[2];
    const h = (X * U[0] + Y * U[1] + W * U[2]) / k; if (h > 0.05 + gap || h < -0.40 - gap) continue; const q = (X * A[0] + Y * A[1] + W * A[2]) / k, e = (X * B[0] + Y * B[1] + W * B[2]) / k, r = hyp(q, 0, e); if (r > WIDE + gap || off(r, h, NEAR) >= gap) continue;
    const H = HITS[m++] ??= [0, 0, 0, 0]; H[0] = top(min(r, 0.922)) + gap - h; H[1] = max(0, side(h) + gap - r); H[2] = q / (r || 1); H[3] = e / (r || 1);
  }
  if (!m) return null; const L = HITS.slice(0, m).sort((a, b) => b[0] - a[0]); let best = 1e9, lift = 0, out = 0, ca = 0, cb = 0, sa = 0, sb = 0, far = 0;
  for (let i = 0; i <= m; i++) { const l = i < m ? max(0, L[i][0]) : 0, d = hyp(sa, 0, sb) || 1; let R = 0; if (i) { let c = 1; for (let j = 0; j < i; j++) c = min(c, (L[j][2] * sa + L[j][3] * sb) / d); R = far / max(0.5, c); } const g = l * l + R * R; if (g < best) { best = g; lift = l; out = R; ca = sa / d; cb = sb / d; } if (i < m) { far = max(far, L[i][1]); sa += L[i][2]; sb += L[i][3]; } }
  for (let t = 0; t < 3; t++) OUT[t] = k * (U[t] * lift + (A[t] * ca + B[t] * cb) * out); return OUT;
}
