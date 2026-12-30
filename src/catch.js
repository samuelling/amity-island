// Fish she catches for herself. The big school of mackerel, and whatever other schools have come in: she comes at them from below, picks one out of the crowd, and has it or has not.
// Nothing is thrown at her and nothing is staged: the fish see her coming (school.js), and get away as often as not.
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
// m: metres of shark they are worth the trouble to. e: MJ in a kilogram, k: kilograms in one a metre long, food: what it counts as when she looks for a change
export const SORTS = {
  mack: { m: [1.3, 3.9], e: 7.4, k: 11, food: 'mackerel', one: 'mackerel', many: 'mackerel', L: [0.33, 0.50] }, herr: { m: [1.3, 3.6], e: 8.2, k: 9.5, food: 'mackerel', one: 'herring', many: 'herring', L: [0.22, 0.32] },
  salm: { m: [1.7, 6], e: 7.5, k: 11.5, food: 'salmon', one: 'salmon', many: 'salmon', L: [0.60, 0.95] }, tuna: { might: 0.30, m: [2.9, 9], e: 6.0, k: 17, food: 'tuna', one: 'tuna', many: 'tuna', L: [1.0, 1.7] } };
const sort = s => SORTS[s.kind ?? 'mack'];
// the school that is most worth going for, if there is any near enough
export function pickSchool(S, far = 60) { let b = null, bv = 1e9; for (const s of S.shoals ?? []) { const q = sort(s); if (!q || s.n < 6 || S.P.TL < q.m[0] || S.P.TL > q.m[1] || q.might > (S.pet?.pet?.might ?? 1)) continue; const d = hyp(s.c[0] - S.st.p[0], s.c[1] - S.st.p[1], s.c[2] - S.st.p[2]) * (s.mode === 'ball' ? 0.5 : 1) / Math.sqrt(q.L[1]); if (d < bv && d < far * 2) { bv = d; b = s; } } return b; }
// up from below, through them, round, and again
export function fish(m, dt) {
  const S = m.sim, P = m.pet, st = S.st, p = st.p, f = st.f, TL = m.TL, out = m.out, s = m.o; if (!s || !(S.shoals ?? []).includes(s) || s.n < 4 || m.t > (m.long ?? 75)) { m.long = null; m.idle(); return out; } const c = s.c, gap = hyp(c[0] - p[0], c[1] - p[1], c[2] - p[2]), M = S.hunt.mouth();
  if (!m.ph) { m.ph = 'near'; m.g = 0; m.nabbed ??= 0; m.nabbed = 0; }
  if (m.ph === 'near') { m.g += dt; const low = Math.min(c[1] - 1.6 * TL - 1, -1.2 * TL); m.make([c[0], Math.max(low, -76), c[2]], gap > 14 ? 0.5 : 0.36, { steep: 1 }); m.past = gap > 6 ? 0 : m.past; if (gap < 26 && s.mode !== 'ball') s.gather([c[0], clamp(c[1], -14, -5), c[2]], 70);          // they pack together when she comes, as such fish do
    const w = hyp(c[0] - p[0], c[2] - p[2]), on = (f[0] * (c[0] - p[0]) + f[2] * (c[2] - p[2])) / (w || 1) / (hyp(f[0], f[2]) || 1), run = 3.2 * TL + 6; if (w < run && w > 0.45 * run && on > 0.8 || m.g > 30) { m.ph = 'rush'; m.g = 0; m.i = -1; } else if (w < 0.45 * run) { m.ph = 'off'; m.g = -2; } return out; }
  if (m.ph === 'rush') {
    m.g += dt; if (gap > 1.4 * TL + 2) { m.i = -1; const t = clamp(gap / Math.max(st.U, 2), 0, 1), cv = s.cv ?? [0, 0, 0], d = m.make([c[0] + cv[0] * t, Math.min(c[1] + cv[1] * t, -0.5 * TL), c[2] + cv[2] * t], 1, { burst: true, free: true, steep: 1.3, tight: 1, reach: 9 }); m.snap(d - 1); if (m.past || m.g > 10) { m.ph = 'off'; m.g = 0; } return out; }
    if (m.i < 0 || m.i >= s.n || (m.re = (m.re ?? 0) - dt) < 0) { m.re = 0.3; let b = -1, bv = 1e9; for (let i = 0; i < s.n; i++) { const j = i * 4, d = [s.p[j] - M[0], s.p[j + 1] - M[1], s.p[j + 2] - M[2]], l = hyp(...d) || 1e-3, a = (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / l, v = l * (1.7 - a) + (i === m.i ? -0.5 : 0); if (v < bv) { bv = v; b = i; } } m.i = b; }
    const j = m.i * 4, k = m.i * 3, l = hyp(s.p[j] - M[0], s.p[j + 1] - M[1], s.p[j + 2] - M[2]), t = clamp(l / Math.max(st.U, 1.5), 0, 0.7), q = [0, 1, 2].map(a => s.p[j + a] + s.v[k + a] * t); q[1] = Math.min(q[1], -0.1 * TL); const d = m.make(q, 1, { burst: true, free: true, steep: 1.4, tight: 1, reach: 5 }); m.snap(d);
    // whatever comes within a sideways snap of her mouth, she snaps at. How far that carries is a guess, as it is with seals
    const far = 0.92 * Math.sqrt(TL / 3) + 0.1; for (let i = s.n - 1; i >= 0 && !m.full_; i--) { const j = i * 4, e = [s.p[j] - M[0], s.p[j + 1] - M[1], s.p[j + 2] - M[2]], w = hyp(...e); if (w > far || e[0] * f[0] + e[1] * f[1] + e[2] * f[2] < 0.1 * w) continue; if (!S.biteT) S.biteT = 1e-6; else if (S.biteT > 0.12 && S.biteT < 0.7 && (w < m.reach() || m.r() < dt * (4 + 7 * P.skill))) nab(m, s, i); }
    if (m.past || m.g > 12 || m.full_ && m.g > 2 && gap > 2 * TL) { m.ph = 'off'; m.g = 0; m.full_ = false; } return out;
  }
  m.g += dt; const h = hyp(f[0], f[2]) || 1; out.to = [p[0] + f[0] / h * 9, p[1] + clamp((Math.min(c[1] - 1.4 * TL, -1.3 * TL) - p[1]) / TL, -0.7, 0.5) * 7, p[2] + f[2] / h * 9]; out.e = 0.3; out.steep = 0.9; if (m.g > 2.4) { if (P.appetite < 0.06 || gap > 34) { m.long = null; m.idle(); return out; } m.ph = 'near'; m.g = 0; } return out;
}
function nab(m, s, i) { m.full_ = true; m.nabbed++; m.i = -1; out(m.sim, m.pet, s, i, m.nabbed); }
// one of them is out of the school and in her
function out(S, P, s, i, n) {
  const q = sort(s), j = i * 4, L = s.p[j + 3], kg = q.k * L ** 3, at = [s.p[j], s.p[j + 1], s.p[j + 2]]; s.take(i); if (P) { P.eat(kg, q.e, q.food); P.by('tank', Math.min(0.5, 0.35 * kg / (0.03 * P.body))); P.thrill(0.05); P.s.own = (P.s.own ?? 0) + 1; P.place(at[0], at[2]); }
  S.eco?.spill(at, 0.10 * kg, st3(S)); S.events.push({ k: 'nab', p: at, kg, kind: s.kind ?? 'mack', n });
}
// steered by hand: whatever of a school is within reach of her mouth. m: her mouth, R: how far that is
export function grab(S, m, R) {
  for (const s of S.shoals ?? []) { const q = sort(s); if (!q || S.P.TL < q.m[0] || hyp(s.c[0] - m[0], s.c[1] - m[1], s.c[2] - m[2]) > 16) continue; const f = S.st.f; for (let i = s.n - 1; i >= 0 && s.n > 4; i--) { const j = i * 4, e = [s.p[j] - m[0], s.p[j + 1] - m[1], s.p[j + 2] - m[2]], w = hyp(...e); if (w > R + 0.5 || e[0] * f[0] + e[1] * f[1] + e[2] * f[2] < 0) continue; if (!S.biteT) S.biteT = 1e-6; else if (w < R && S.biteT > 0.10 && S.biteT < 0.7) { out(S, S.pet, s, i, S.nabs = (S.nabs ?? 0) + 1); return true; } } } return false;
}
const st3 = S => [S.st.v[0], S.st.v[1], S.st.v[2]];
