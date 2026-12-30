// Where somebody lies. Of a shark the jaws stay, on a floor that has been well fed. What settles there first is coral, and after a while anybody can see whose place it is. Her own come by there later,
// slowly, low down, and nobody has told them anything.
import { BOWL } from './rock.js';
import { DOOR } from './runs.js';
import { loadMesh } from './mesh.js';
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, { sin, cos, max, abs } = Math, TAU = Math.PI * 2, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// from when on after the jaws were left, and when it has its shape: in days of the reef, seven of which are one of yours
const FROM = 84, DONE = 330;
// how long it will be, from how long she was
export const long = L => clamp(0.6 * L, 0.95, 2.6);
export class Rest {
  constructor(care) { this.c = care; this.items = []; this.t = 0; }
  get list() { return (this.c.eco?.s.jaws ?? []).filter(j => j.c); }
  has(q) { return this.items.includes(q); }
  step(dt) {
    const c = this.c, E = c.eco; if (!c.on || !E) return; c.life().cast.add(this); if ((this.t -= dt) > 0) return; this.t = 3; let n = 0; for (const j of E.s.jaws) { const age = E.s.t - (j.t ?? 0); if (!j.c && age > FROM && n++ === 0) { const at = this.place(j); if (at) { j.c = at; E.web.say('grown', j.name || 'she'); } } }
    this.items = this.list.map(j => { const L = long(j.L), k = this.size(j), q = { k: 'rest', rec: j, L, s: k, p: [j.c.p[0], j.c.p[1] + 0.10 * L * k, j.c.p[2]], r: 0.46 * L * k }; q.who = () => [j.name || 'A shark', k > 0.85 ? 'coral has grown here' : 'coral is growing here']; return q; }); this.mine = this.items.filter(q => this.kin(q.rec)); if (this.c.mind) this.c.mind.rests = this.items;
    const p = c.pet; if (p && !c.dead && !c.firsts.act && c.firsts.free && c.mind.st === 'idle' && c.firsts.has('rest') && this.mine.length && !document.hidden && Math.random() < 0.0009) c.mind.go('rest', this.mine[0]);
  }
  // grown so far, 0.3 to 1
  size(j) { return 0.30 + 0.70 * ss(FROM, DONE, this.c.eco.s.t - (j.t ?? 0)); }
  // was this her mother, or her mother's mother?
  kin(j) { const c = this.c, s = c.family?.s, p = c.pet; if (!s || !p) return false; const by = new Map(s.line.map(q => [q.id, q])), Q = [by.get(p.s.id)], seen = new Set(); while (Q.length) { const e = Q.shift(); if (!e || seen.has(e.id)) continue; seen.add(e.id); for (const k of [e.mum, e.dad]) { const u = by.get(k); if (u && !seen.has(u.id)) { if (j.id ? u.id === j.id : u.name && u.name === j.name && u.end !== 'pup') return true; Q.push(u); } } } return false; }
  // a level piece of the floor beside the jaws, clear of the hatch and of the others
  place(j) {
    const c = this.c, R = c.sim.rock, L = long(j.L), O = this.list; let b = null, bs = 1e9; for (let i = 0; i < 900; i++) {
      const x = BOWL.at[0] + (Math.random() * 2 - 1) * 4.6, z = BOWL.at[1] + (Math.random() * 2 - 1) * 3.4, a = Math.random() * TAU, C = cos(a), S = sin(a), y = R.on(x, BOWL.y + 0.3, z) ?? R.top(x, z); if (y === undefined || abs(y - BOWL.y) > 0.6) continue; const h = hyp(x - DOOR.at[0], z - DOOR.at[1]); if (h < 1.25 + 0.55 * L) continue; let s = 0; for (const t of [-0.5, -0.25, 0.25, 0.5]) { const Y = R.top(x + C * t * L, z + S * t * L); s += 6 * abs(Y - y); } for (const o of O) { const d = hyp(o.c.p[0] - x, o.c.p[2] - z), m = 0.5 * (L + long(o.L)) + 0.3; if (d < m) s += 5 * (m - d); } const d = hyp(j.p[0] - x, j.p[2] - z), m = 0.35 * L + 0.4; s += d < m ? 3 * (m - d) : 0.5 * (d - m); if (s < bs) { bs = s; b = { p: [x, y, z].map(v => +v.toFixed(3)), a: +a.toFixed(3) }; } } return b;
  }
  solid(prop, G) {
    if (!this.items.length || this.c.below.on) return; const m = this.mesh; if (!m) { this.read ??= loadMesh(`${this.c.life().base}/rest.mesh.txt`).then(d => { this.mesh = G.mesh([{ data: d.pos, size: 3 }, { data: d.nor, size: 3 }, { data: d.col, size: 4 }], d.idx); }).catch(() => setTimeout(() => { this.read = null; }, 20e3)); return; } const R = this.c.sim.rock; for (const q of this.items) { const a = q.rec.c.a, g = q.up ??= (() => { const g = [0, 1, 0], p = q.rec.c.p; R.over(p[0], p[1], p[2], g); const v = [g[0] * 0.6, max(0.7, g[1]), g[2] * 0.6], l = hyp(...v); return v.map(x => x / l); })(), f = [cos(a), 0, sin(a)], d = f[0] * g[0] + f[2] * g[2], F = [f[0] - g[0] * d, -g[1] * d, f[2] - g[2] * d], l = hyp(...F), s = q.L * q.s, sink = 0.024 * q.L * q.s + 0.05 * q.L * (1 - q.s); prop(m, { uPos: [q.rec.c.p[0], q.rec.c.p[1] - sink, q.rec.c.p[2]], uFd: F.map(v => v / l), uUd: g, uSc: [s, s * (0.55 + 0.45 * q.s), s], uAge: (q.rec.L * 7.13) % 1 }); }
  }
}

// ---------------- the first time (firsts.js) ----------------
export const REST = {
  start(c, a) { a.max = 90; const q = c.rest.mine?.find(v => v.s > 0.6); if (!q) { a.none = true; return; } a.q = q; c.mind.long = 80; c.mind.go('rest', q); c.near(); },
  run(c, a) {
    if (a.none) return 'no'; const m = c.mind, q = a.q; if (m.st !== 'rest') return a.met ? 'done' : 'no'; if (!a.met && m.ph === 'round') { a.met = a.t; c.follow.stop(); c.chosen = null; c.cam.loose = true; c.cam.focus = [q.p[0], q.p[1] + 0.35, q.p[2]]; c.cam.auto = 0.035; c.cam.slow = 1.5; c.cam.go({ dist: clamp(1.9 * c.sim.P.TL, 3.2, 8.5) * (c.cam.aspect < 1 ? 1.3 : 1), el: 0.30 }); c.note(`This is where ${q.rec.name || 'she'} lies.`, 5.5); }
    if (a.met && a.t > a.met + 13 && !a.told) { a.told = true; c.note(`${c.w.S} is going round very slowly.`, 5); } if (a.met && a.t > a.met + 38) return 'done'; return false;
  },
  end(c, a) { c.mind.long = null; if (c.mind.st === 'rest') c.mind.idle(); if (a.met) { c.cam.auto = 0; c.near(); } }
};
// down to it, and round it, low and slow, one side towards it all the time
export function rest(m, dt) {
  const S = m.sim, q = m.o, TL = m.TL, p = S.st.p, o = m.out; if (!q?.p || m.t > (m.long ?? 46)) { m.idle(); return o; } const w = hyp(p[0] - q.p[0], p[2] - q.p[2]), r = max(1.15 * TL, 0.5 * q.L + 0.7 * TL), low = q.p[1] + max(0.35, 0.22 * TL); if (!m.ph) m.ph = 'to'; void dt;
  if (m.ph === 'to') { m.make([q.p[0], q.p[1] + (w > 3 * TL ? 0.9 * TL : 0.4 * TL), q.p[2]], w > 3 * TL ? 0.30 : 0.18, { steep: 1, tight: 1, free: w < 2 * TL, reach: 2 }); if (w < 1.5 * r) { m.ph = 'round'; m.side = undefined; } return o; }
  m.round([q.p[0], q.p[2]], r, low, 0.10, m.side ??= m.r() < 0.5 ? -1 : 1); m.pet.thrill(0.0012 * dt); return o;
}
