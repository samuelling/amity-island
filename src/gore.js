// Blood: how much of it there is and where it goes. Whatever bleeds in this tank bleeds through here, so that one switch (More, Blood) turns all of it down or up.
// A cloud where it happened, a trail behind whoever was bitten and behind the jaws that did it, red water thrown up when it was near the top, and a stain that lies there for a while.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, AMT = [0.35, 1.25, 3.0], r = Math.random, g = () => r() + r() - 1;
export const LEVELS = ['a little', 'plenty', 'ridiculous'];
export const blood = { level: 1, get k() { return AMT[this.level]; } };
// the size of a cloud and how deep its red: tau is what a line of sight through the middle of it runs into
const cloud = (E, p, v, s, tau, wide) => E.cloud(p, v, s, 4.5e-4 * tau * s * s, 0, wide);
// p: where. v: how whatever it was moved. kg: how much was opened. o.k: more or less than usual. o.trail: whom it goes on running from, with at() for where that is; o.T: for how long
export function bleed(S, p, v, kg, o = {}) {
  const E = S.eco, k = blood.k * (o.k ?? 1), q = Math.min(5.5, Math.cbrt(Math.max(kg, 0.03))), n = clamp(Math.round((1.6 + 2.6 * q) * Math.sqrt(k)), 1, 24), top = S.sl.height(p[0], p[2], 20);
  if (E) for (let i = 0; i < n; i++) { const w = (0.10 + 0.20 * q) * Math.sqrt(Math.min(2.2, 0.5 + 0.5 * k)); cloud(E, [p[0] + g() * w, Math.min(p[1] + g() * w * 0.85, top - 0.1), p[2] + g() * w], [v[0] * 0.22 + g() * 0.55 * q, v[1] * 0.18 + g() * 0.38 * q, v[2] * 0.22 + g() * 0.55 * q], (0.07 + 0.095 * q) * (0.65 + 0.8 * r()), (1.6 + 3.2 * r()) * Math.min(2.4, k), 2.2); }
  if (o.trail) run(S, o.trail, (o.T ?? 3 + 3 * q) * (0.6 + 0.4 * k), q);
  if (kg > 0.35 && p[1] > top - 0.6 - 0.45 * q) { S.events.push({ k: 'spurt', p: [p[0], top, p[2]], v: [...v], q, m: k }); if (E) for (let i = 0, m = Math.round(2 + 2.6 * q * Math.sqrt(k)); i < m; i++) { const a = r() * 6.283, w = Math.sqrt(r()) * 0.62 * q * Math.sqrt(Math.min(2.4, k)); cloud(E, [p[0] + Math.cos(a) * w, top - 0.12 - 0.15 * r(), p[2] + Math.sin(a) * w], [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22], 0.16 + 0.15 * q * (0.6 + 0.8 * r()), (2.0 + 2.2 * r()) * Math.min(1.8, k), 2.6); } if (blood.level === 2 && kg > 4) (S.jets ??= []).push({ p: [p[0], p[2]], t: 0, T: 2.6 + 0.6 * q, q }); }
}
// something that goes on bleeding. at: gives its place and its way, or nothing once there is nothing left to bleed
export function run(S, at, T, q = 1) { const L = S.wounds_ ??= []; L.push({ at, t: 0, T, q, n: 0 }); if (L.length > 7) L.shift(); }
// what is still running, and at the last setting the fountains
export function flow(S, dt) {
  const W = S.wounds_, J = S.jets; if (W?.length && S.eco) for (let i = W.length - 1; i >= 0; i--) { const w = W[i], a = (w.t += dt) > w.T ? null : w.at(); if (!a) { W.splice(i, 1); continue; } if ((w.n -= dt) > 0) continue; const e = 1 - w.t / w.T, k = blood.k; w.n = 0.13 + 0.10 * r(); const top = S.sl.height(a[0][0], a[0][2], 12); if (a[0][1] < top) cloud(S.eco, a[0].map((x, j) => x + g() * 0.05 * w.q), a[1].map(x => x * 0.16 + g() * 0.08), (0.045 + 0.035 * w.q) * (0.7 + 0.7 * r()), (0.5 + 1.2 * e) * Math.min(2, k)); if (a[0][1] > top - 0.35 && r() < 0.5 * e) S.events.push({ k: 'spurt', p: [a[0][0], Math.max(top, a[0][1]), a[0][2]], v: a[1], q: 0.4 * w.q, m: 0.4 * k }); }
  if (J?.length) for (let i = J.length - 1; i >= 0; i--) { const j = J[i]; if ((j.t += dt) > j.T) { J.splice(i, 1); continue; } const e = (1 - j.t / j.T) * Math.max(0, Math.sin(j.t * 10.5)) ** 1.5; if (e > 0.05) S.events.push({ k: 'spurt', p: [j.p[0], S.sl.height(j.p[0], j.p[1], 12), j.p[1]], v: [0, 0, 0], q: j.q, m: 0.5 * e, up: 2 + 4.2 * e, thin: true }); }
}
// where she bleeds from after a kill, though it is not hers: the corners of her mouth, and behind the gills
const jaws = S => () => S.parked || S.shown === false ? null : [r() < 0.6 ? S.hunt.mouth() : [0, 1, 2].map(i => S.sp.p[10 * 3 + i]), S.st.v];
// what has happened (sim.js, hunt.js, pet.js, whale.js), and how bloody it was. Called for every event while the water is being stirred (life.js)
export function heard(e, S) {
  const m = () => S.hunt.mouth(), v = S.st.v; switch (e.k) {
    case 'got': if (e.fish && e.fish.kind !== 'blubber') bleed(S, m(), v, 0.55 * e.fish.kg, { k: 0.8, trail: jaws(S), T: 2.6 }); break;
    case 'nab': bleed(S, e.p, v, 0.8 * e.kg, { trail: jaws(S), T: 3 }); break;
    case 'strike': if (e.hit && !e.decoy) bleed(S, m(), v, 24, { trail: jaws(S), T: 13 }); break;
    case 'ate': if (!e.fish) bleed(S, m(), v, 14, { trail: jaws(S), T: 9 }); break;
    case 'bitten': bleed(S, m(), v, 5, { trail: jaws(S), T: 5 }); break;
    case 'bait': bleed(S, m(), v, 0.5, { k: 0.7 }); break;
    case 'tore': bleed(S, e.p, [0, 0.2, 0], 7, { trail: jaws(S), T: 6 }); break;
    case 'birdie': bleed(S, e.p, v, 1.1); break;
    case 'kill': bleed(S, e.p, v, e.kg, { trail: jaws(S), T: 5 + 2 * Math.cbrt(e.kg) }); break;
    case 'gash': bleed(S, e.p, e.v ?? v, e.kg, { trail: e.who, T: e.T }); break;
  }
}
