// What hangs in front of the night camera, on a stake in the ground or on a line. For the picture (darkroom.js) and for the tank itself (nightcam.js).
import { stuff, rbox, shade, melt } from './kitbag.js';
import { sewn } from './flotgl.js';
import { floor_ } from './nightcam.js';
const { sin, abs, min } = Math;
// two slices, and what is between them: lettuce, and tuna
function sandwich() { const crust = (x, y, z, c) => rbox(x, y, z, [0, c, 0], [0.085, 0.016, 0.072], 0.014), wave = (x, z) => 0.004 * sin(x * 90) + 0.004 * sin(z * 70 + 1), f = (x, y, z) => min(crust(x, y, z, 0.030), crust(x, y, z, -0.030), rbox(x, y - wave(x, z) - 0.006, z, [0, 0, 0], [0.096, 0.004, 0.083], 0.003), melt(rbox(x, y + 0.008, z, [0, 0, 0], [0.082, 0.010, 0.070], 0.008), rbox(x, y + 0.006, z, [0.02, 0, 0.01], [0.070, 0.012, 0.064], 0.01), 0.01)); return sewn(f, [-0.11, -0.06, -0.10], [0.11, 0.06, 0.10], 40, (p, m) => stuff(abs(p[1]) > 0.016 ? 7 : p[1] > 0.000 ? 8 : 1, shade(f, p, m, [0.006, 0.02]))); }
let lunch = null;
// L: life. S: the sim. P: where (nightcam.js, place). T: whoever puts it before the lens, with lists for fish, for beasts and for stiff things. The stake stands, also without anything on it
export function bait(L, S, P, kind, T, rise = () => 0) {
  const q = P.q, K = L.things, up = [0, 1, 0], g = [P.q[0] - P.p[0], P.q[2] - P.p[2]], l = Math.hypot(...g) || 1, R = [-g[1] / l, 0, g[0] / l], F = [g[0] / l, 0, g[1] / l], at = () => { const d = rise(q[0], q[2]); return d ? [q[0], q[1] + d, q[2]] : q; };
  if (P.hung) T.D.push(prop => prop(K.stringM, { uPos: [q[0], q[1] + 0.10, q[2]], uSc: [0.004, 14, 0.004], uUd: up })); else T.D.push(prop => { const h = at(), y = P.dry ? P.deck + rise(q[0], q[2]) : floor_(S, q[0], q[2]); prop(K.stringM, { uPos: [q[0], y - 0.05, q[2]], uSc: [0.011, h[1] - y + 0.12, 0.011], uUd: up }); });
  if (kind === 'squid') T.B.push(['squid', q[0], q[1] - 0.05, q[2], 0.42, 0.2, 1, 0.1, 0.4, 0.3, 0.2, 0, 0.25, 0, 0, 0, 0]);
  else if (kind === 'sandwich') { const G = L.G, m = lunch ??= (() => { const d = sandwich().done(); return G.mesh([{ data: d.p, size: 3 }, { data: d.n, size: 3 }, { data: d.c, size: 4 }], d.i); })(); const f = [R[0] * 0.8 + F[0] * 0.5, 0.12, R[2] * 0.8 + F[2] * 0.5], n = Math.hypot(...f); T.D.push(prop => prop(m, { uPos: at(), uFd: f.map(v => v / n), uUd: [0.0995, 0.995, 0], uSc: [1, 1, 1], uAge: 0.4 })); }
  else if (kind === 'mack') T.F.push(['mack', q[0], q[1] - 0.06, q[2], 0.34, R[0] * 0.25, -1, R[2] * 0.25, 0.3, 0.37, 0.12, 0.45, 0.45, 0, 0, 0, 0.1]);
}
