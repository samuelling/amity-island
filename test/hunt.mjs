// Hunting by hand, played by a machine: one that keeps deep, gets under a seal and goes up all at once, a third of a second late in all it does; and one that swims about near the top.
import { Tank } from './lib.mjs'; import { Stalk } from '../src/stalk.js';
let bad = 0; const ok = (t, v, s = '') => { console.log(`${v ? 'ok  ' : 'FAIL'}  ${t}${s ? ': ' + s : ''}`); if (!v) bad++; }, hyp = Math.hypot;
export function hunt(TL, seed, o = {}) {
  const s = new Tank({ TL }, { modes: 48, seed }), h = s.hunt, G = new Stalk(s), n = G.start.n, y = -Math.atan2(n[2], n[0]), E = []; s.b.reset(...G.start.p, G.start.u); s.b.q.set([0, Math.sin(y / 2), 0, Math.cos(y / 2)]); s.st = s.b.state(); s.mode = 'drive'; let d = [...n], near = 99;
  for (let i = 0; i < 60 * 230 && !G.done; i++) {
    const p = s.st.p, q = G.target, m = h.mouth(); let e = [h.raft.p[0] - p[0], (o.high ? -5 : -21) - p[1], h.raft.p[2] - p[2]], push = false; if (q) { const T = 2.6, x = q.p[0] + q.v[0] * T, z = q.p[2] + q.v[2] * T, w = hyp(x - p[0], z - p[2]), up = o.high ? p[1] > -7 : p[1] < -13; if (G.strike || w < 7 && G.wind > 0.9 && up && !(q.alarm > 0)) { const t = Math.min(3, G.gap / Math.max(s.st.U, 3)); e = [0, 1, 2].map(k => q.p[k] + q.v[k] * t - m[k]); push = true; } else e = [x - p[0], (o.high ? -5 : -20) - p[1], z - p[2]]; }
    const D = hyp(...e) || 1; d = d.map((v, k) => v + (e[k] / D - v) * (1 / 60 / 0.33)); G.steer(d.map(v => v * 9), push); s.step(1 / 60); for (const x of G.step(1 / 60)) E.push({ ...x, at: G.t }); s.events.length = 0; near = Math.min(near, s.rock.d(...p)); }
  G.end(); return { E, G, near, got: E.find(e => e.k === 'got') };
}
const R = {}; for (const TL of [3, 4, 5]) { const L = R[TL] = [1, 2, 4].map(k => hunt(TL, 100 * k + 7)); console.log(`      ${TL} m: ` + L.map(r => r.got ? `got one after ${r.got.at.toFixed(0)} s, try ${r.got.tries}, from ${r.got.from.toFixed(0)} m, ${r.got.U.toFixed(1)} m/s` : r.E.map(e => e.k + (e.near ? ' ' + e.near.toFixed(1) : '')).join(', ')).join('; ')); }
const n = Object.values(R).flat(), won = n.filter(r => r.got).length; ok('one who knows how gets a seal more often than not', won >= n.length * 0.6, `${won} of ${n.length}`); ok('and it is over in time', n.every(r => r.G.done), `at most ${Math.max(...n.map(r => r.G.t)).toFixed(0)} s`);
{ const L = [1, 2, 3, 4].map(k => hunt(4, 100 * k + 7, { high: true })), s = L.filter(r => r.E.some(e => e.k === 'seen')).length, g = L.filter(r => r.got).length; ok('near the top she is seen', s >= 3, `${s} of 4, and ${g} seals`); }
console.log(bad ? `${bad} FAILED` : 'all good'); process.exit(bad ? 1 : 0);
