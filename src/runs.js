// What comes up through the hatch: herring first, then mackerel, salmon and tuna, each in its season. They pour out, make a round of the tank, and stay for a day or two of yours unless she eats them.
// Nobody throws them at her. She has to go and get them (catch.js), and does, whether you are there or not.
import { School } from './school.js';
const hyp = Math.hypot, TAU = Math.PI * 2;
export const DOOR = { at: [-15.5, 2.0], y: -12.93, R: 1.08 };                                 // in the sand of the hollow, where nothing has ever grown
// n: how many come. k: how large they are next to the school's own. days: how long they stay. L: how long she has to be for them to be worth it. when: by season, how likely
export const RUN = {
  herr: { n: 230, k: 0.66, days: 1.6, one: 'herring', a: 'Herring', when: { spring: 5, summer: 1, fall: 1, winter: 4 } }, mack: { n: 150, k: 1.0, days: 1.5, one: 'mackerel', a: 'Mackerel', when: { spring: 1, summer: 4, fall: 3, winter: 1 } },
  salm: { n: 34, k: 1.9, days: 2.0, one: 'salmon', a: 'Salmon', L: 1.7, when: { spring: 2, summer: 4, fall: 5, winter: 1 } }, tuna: { n: 9, k: 3.3, days: 1.2, one: 'tuna', a: 'Tuna', L: 2.9, when: { spring: 0.5, summer: 3, fall: 4, winter: 1 } } };
export class Runs {
  // life: whoever draws them. thin: a phone draws fewer
  constructor(life, thin = 1) { this.life = life; this.sim = life.sim; this.list = []; this.thin = thin; }
  // open: they come up out of the hatch before your eyes; otherwise they are about already. n: how many are left
  let_in(k, n, open) {
    const q = RUN[k], r = Math.random, N = Math.max(k === 'tuna' ? 5 : 16, Math.round((n ?? q.n) * (k === 'herr' || k === 'mack' ? this.thin : 1))), s = new School(this.sim, N); s.kind = k; s.scale(q.k); s.goal = [DOOR.at[0], -6, DOOR.at[1] + 6]; s.rubT = 1e9; s.come = open ? { t: 0, N, T: k === 'tuna' ? 9 : 7 } : null;
    const at = (i, p, v) => { const j = i * 4, h = i * 3, l = hyp(...v) || 1; for (let c = 0; c < 3; c++) { s.p[j + c] = p[c]; s.v[h + c] = v[c]; s.d[h + c] = v[c] / l; } };
    // mostly they keep to the water where she lives; now and then they go right round
    { const aim = s.aim.bind(s); s.aim = () => { const h = this.sim.pet?.home; s.near = h && r() < 0.65 ? [h[0], -7, h[1]] : null; aim(); }; }
    if (open) { s.n = 1; const put = s.put_ = i => { const a = r() * TAU, w = 0.5 * DOOR.R * Math.sqrt(r()), up = (1.6 + 1.2 * r()) * (0.7 + 0.3 * q.k); at(i, [DOOR.at[0] + Math.cos(a) * w, DOOR.y + 0.35 + 0.3 * r(), DOOR.at[1] + Math.sin(a) * w], [Math.cos(a) * 0.5, up, Math.sin(a) * 0.5]); }; put(0); }
    else { let p = [16, -10, 10]; for (let i = 0; i < 40; i++) { const x = (r() * 2 - 1) * 38, z = (r() * 2 - 1) * 38, y = -7 - 12 * r(); if ((this.sim.rock?.d(x, y, z) ?? 9) > 6) { p = [x, y, z]; break; } } for (let i = 0; i < N; i++) at(i, p.map(v => v + (r() - 0.5) * (2 + 2 * q.k)), [1, 0, 0.4]); }
    this.list.push(s); return s;
  }
  // eye: where somebody is looking from. What is far from it is reckoned every other time, for twice as long
  step(dt, eye) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i], c = s.come; if (c) { c.t += dt; const want = Math.min(c.N, 1 + Math.floor(c.t * c.N / c.T)); c.i ??= 1; while (c.i < want) { c.i++; if (s.n < s.all) { s.n++; s.put_(s.n - 1); } } s.goal = [DOOR.at[0] + 3, Math.min(-3, -9 + 0.4 * c.t), DOOR.at[1] + 5]; s.mode = 'go'; s.mt = 6; if (c.i >= c.N) s.come = null; }
      // on their way out they go down again the way they came
      if (s.off) { s.off += dt; s.mode = 'go'; s.mt = 9; s.goal = [DOOR.at[0], DOOR.y + 1.2, DOOR.at[1]]; for (let k = s.n - 1; k >= 0; k--) { const j = k * 4; if (hyp(s.p[j] - DOOR.at[0], s.p[j + 1] - DOOR.y - 0.6, s.p[j + 2] - DOOR.at[1]) < 1.7 || s.off > 50) { if (s.n <= 1) { s.n = 0; break; } s.take(k); } } }
      if (s.n < 1 || !(s.n > (s.kind === 'tuna' ? 1 : 3)) && !s.come) { this.list.splice(i, 1); continue; } if (eye && !s.late_ && !s.come && hyp(s.c[0] - eye[0], s.c[1] - eye[1], s.c[2] - eye[2]) > 34) s.late_ = dt; else { s.step(dt + (s.late_ || 0)); s.late_ = 0; }
    }
  }
  put(set) { for (const s of this.list) s.put(set); }
  of(k) { return this.list.find(s => s.kind === k && !s.off); }
  away(k) { for (const s of this.list) if (!k || s.kind === k) s.off ||= 0.001; }
  clear() { this.list.length = 0; }
}
