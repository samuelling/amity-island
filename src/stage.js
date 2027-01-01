// What stands behind every job and every game that has the whole picture to itself for a minute or two (jobs.js, table.js): where she begins, what is put before the camera, what is said, and how it ends.
import { ACTS } from './manrig.js';
import { DIM } from './dim.js';
import { drape } from './board.js';
import { hyp } from './len.js';
const { A } = DIM, { min, max, abs, sin, cos, random, PI } = Math, TAU = 2 * PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], UP = [0, 1, 0];
export const frame = (x, y) => { const z = nrm(cross(x, y)); y = cross(z, x); return [...x, ...y, ...z]; };
// open water: a place so deep, with room to one side, and the sun at your back. far: how much room, r: how much beside it
export function open(S, y, far, r, sun, cone = 0.93) { let b = null, bs = -1e9; const weed = drape(S, y - 9, y + 9).filter((_, i) => i % 2 === 0); for (let i = 0; i < 260; i++) { const x = (random() - 0.5) * 2 * (A - 14), z = (random() - 0.5) * 2 * (A - 14), a = random() * TAU, n = [cos(a), 0, sin(a)]; let room = 30; for (const d of [-4, 0, far * 0.3, far * 0.6, far]) { const q = [x + n[0] * d, y, z + n[2] * d]; room = min(room, S.rock?.d(...q) ?? 30, A - 5 - max(abs(q[0]), abs(q[2])), 2 * (S.buoy ? hyp(q[0] - S.buoy.p[0], 0, q[2] - S.buoy.p[2]) - 3 : 9)); if (room < 1) break; } let leaf = 0; if (room > 1) for (const q of weed) { const dx = q[0] - x, dz = q[2] - z, l = hyp(dx, 0, dz); if (l < 1 || l < 70 && (dx * n[0] + dz * n[2]) / l > cone) leaf += l < 12 ? 3 : 1; } const s = min(room, r) * 2 - 0.25 * min(leaf, 60) - 1.5 * (n[0] * sun[0] + n[2] * sun[2]) / (hyp(sun[0], 0, sun[2]) || 1) - 0.02 * hyp(x, 0, z); if (s > bs) { bs = s; b = { p: [x, y, z], n }; } } return b; }

export class Stage {
  constructor(G) { const c = G.c; Object.assign(this, { G, c, S: G.S, L: c.life(), t: 0, tp: 0, ph: '', on: false, over: false, B: [], F: [], M: [], D: [], due: [] }); this.w = c.hire.words(); this.L.cast.add(this); document.body.dataset.job = this.id; }
  put(B) { for (const a of this.B) if (B.k[a[0]]) B.put(...a); } fishes(F) { for (const a of this.F) F.put(...a); } folk(L) { for (const m of this.M) L.push(m); } solid(prop, G) { for (const f of this.D) f(prop, G); }
  // her, somewhere else
  set(p, yaw, el, u) { const S = this.S, b = S.b, a = -yaw / 2, c = el / 2; b.reset(p[0], p[1], p[2], u); b.q.set([sin(a) * sin(c), sin(a) * cos(c), cos(a) * sin(c), cos(a) * cos(c)]); b.Rm = b.rot(); S.n.reset(); S.st = b.state(); b.spine(49, S.sp); S.biteT = 0; S.scare = 0; S.prop = 0; }
  go(ph) { this.ph = ph; this.tp = 0; } later(t, f) { this.due.push({ t, f }); } say(k, o) { this.c.corner.say(k, o); } tip(t, s = 0) { this.G.say(t, s); } tell(big, sub_ = '') { const G = this.G; G.put(G.big, big); G.put(G.sub, sub_); G.box.classList.toggle('long', big.length > 8); }
  tick(dt, real) { this.t += dt; this.tp += dt; for (let i = this.due.length - 1; i >= 0; i--) if ((this.due[i].t -= real) <= 0) this.due.splice(i, 1)[0].f(); if (!this.over) this.run(dt, real); else this.rest?.(dt, real); }
  grip(on, u, v) { void on; void u; void v; } slide() {} kept() {}
  end() { const c = this.c, S = this.S; this.L.cast.delete(this); S.hunt.strip(true); S.hunt.on = false; S.prop = 0; c.corner.hush(); c.cam.rig = null; c.cam.broad = 0; c.cam.long = 1; delete document.body.dataset.job; document.body.classList.remove('blink'); c.hire.share(); if (this.owes) { const o = this.owes; this.owes = null; this.spill(o); } }
  // somebody is in the water who was not meant to be. From here on it is between him and her, as it is for everybody else (bathers.js)
  spill(o) { const c = this.c, S = this.S, p = o.p ?? [S.st.p[0] + 3, 0, S.st.p[2] + 3], w = { ...o.who, name: o.name, k: 'surf', he: o.who.w[2] > 0.6 ? 'she' : 'he' }; c.fleet.ready().then(() => { const top = S.sl.height(p[0], p[2], 14); c.bathers.fell(w, [p[0], top - 0.2, p[2]], [0.3, 0, 0.2]); }, () => {}); }
  // what became of it. num: in large letters, L: lines, r: for the book (hire.js)
  finish(num, L, r) {
    if (this.over) return; this.over = true; const G = this.G, c = this.c; this.tip(''); G.rate = 1; this.owes = r.spill ?? null; G.after = { t: 1.3, f: () => { this.tell(''); if (r.pic) { const i = c.el('img', { className: 'still', alt: '' }); i.src = URL.createObjectURL(r.pic); if (r.cut) i.style.objectPosition = `${(r.cut[0] * 100).toFixed(0)}% ${(r.cut[1] * 100).toFixed(0)}%`; G.box.prepend(i); this.quiet = true; } c.hire.done(this.id, r); G.card(num, [...L, c.hire.pay(this.id)], [c.press('The page in the press book', () => { G.stop(); c.keeper.log(true, 'press'); }, { quiet: true })], false); if (r.pic) { const t = c.hire.s.clips[0]?.t; if (t) import('./press.js').then(m => m.file(t, r.pic, r.cut)).catch(e => console.warn('the page', e)); } setTimeout(() => { if (G.end) this.say(r.line ?? ((r.ok ?? 0) > 0.55 ? 'rem_good' : 'rem_bad')); }, 500); } };
  }
  // where a place is in the picture just now, and how much of its width something so many meters wide takes up: what the papers cut out
  cut(P, wide, a = 1.2) { const c = this.c.cam, q = c.where(P, this.S); if (!q) return [0.5, 0.5, 1, a]; return [clamp(q[0], 0, 1), clamp(q[1], 0, 1), clamp(wide / (2 * q[2] * Math.tan(c.fov / 2) * c.aspect), 0.22, 1), a]; }
  // a cut
  blink(f) { const b = document.body.classList; b.add('blink'); this.go('cut'); this.later(0.2, () => { f(); b.remove('blink'); }); }
  async man(w, act, t = 1) { await this.L.crew(); const m = this.L.men.make({ ...w }); m.want = (ACTS[act] ?? ACTS.stand)(t, w.seed ?? 0.3); m.p = [0, -60, 0]; m.R = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.M.push(m); return m; }
}
