// What the small ones pick up. They keep out of her way, and they watch. When they have seen her do a thing, they try it too: ring for fish, go through a hoop, look out of the water. One who stays with
// you and is yours one day has known it from the start.
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, min = Math.min, max = Math.max, dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), any = L => L[Math.random() * L.length | 0];
export class Tricks {
  constructor(care) { this.c = care; this.t = 0; this.wait = 0; this.now = null; }
  get F() { return this.c.family; }
  // who is small enough to learn from her: this litter, and one that has stayed and is still well under her size
  get small() { const h = this.F.her, L = [...this.F.pups, ...this.F.kin.filter(b => b.L < 0.72 * h.L && b.st !== 'sink')]; return L.filter(b => !b.out && !b.trick && ['cruise', 'wait', 'dash', undefined].includes(b.st)); }
  // what each of them knows: in its papers, so that it goes with it wherever it goes
  papers(b) { const F = this.F; return F.s.pups.find(q => q.id === b.id) ?? F.co.find(p => p.s.id === b.id)?.s ?? null; }
  knows(b, k) { return !!this.papers(b)?.knows?.[k]; }
  // she has just done it, and they have seen it
  heard(e) { const k = e.k === 'ring' && e.by === 'her' ? 'ring' : e.k === 'spy' ? 'spy' : e.k === 'thru' ? 'hoop' : null, c = this.c; if (!k || !c.on || c.dead || !this.F.her.on) return; const h = this.F.her, L = this.small; if (!L.length) return; for (const b of L) { const q = this.papers(b); if (!q || dist(b.p, h.p) > 46) continue; (q.saw ??= {})[k] = min(9, (q.saw[k] ?? 0) + 1); } if (k === 'spy' && this.ready('spy').length) c.mind.look = 15; if (!this.now) this.due = { k, t: k === 'spy' ? 0.7 : 14 + 16 * Math.random() }; }
  step(dt) {
    const c = this.c; if (!c.on || c.dead || c.lapse || !this.F.her.on) { this.now = this.due = null; return; } this.wait -= dt; const w = this.told; if (w && (w.t -= dt) < 0) { this.told = null; if (!c.firsts.has('trick')) { c.note(`${this.papers(w.b)?.name || 'One of the small ones'} has been watching.`, 5); c.eco.web.say('taught', c.name); c.firsts.did('trick'); } } if (this.now) { if (!this.now.L.some(b => b.trick && !b.out) || (this.now.t += dt) > 60) { for (const b of this.now.L) b.trick = null; this.now = null; } return; }
    const d = this.due; if (d && (d.t -= dt) < 0) { this.due = null; const L = this.ready(d.k); if (L.length) { if (!c.firsts.has('trick') && c.firsts.free && d.k !== 'spy') c.firsts.begin('trick', { how: d.k }); else if (this.wait < 0 || d.k === 'spy') this.go(d.k, L); } return; }
    // and later on now and then without her
    if ((this.t -= dt) > 0) return; this.t = 9; if (this.wait < 0 && !document.hidden && c.firsts.has('trick') && Math.random() < 0.05) { const k = any(['ring', 'hoop', 'spy']), L = this.ready(k).filter(b => this.knows(b, k)); if (L.length) this.go(k, k === 'spy' ? L : [any(L)]); }
  }
  ready(k) { const T = this.c.mind?.toys; if (!T || k === 'ring' && !T.bell || k === 'hoop' && !T.hoops?.length || this.c.sim.hunt.busy || this.c.family.scene) return []; return this.small.filter(b => this.papers(b)?.saw?.[k] || this.knows(b, k)); }
  go(k, L) { const h = this.F.her, T = this.c.mind.toys, at = k === 'ring' ? T.bell.p : k === 'hoop' ? T.hoops[0].p : h.p; L = [...L].sort((a, b) => dist(a.p, at) - dist(b.p, at)).slice(0, k === 'spy' ? 3 : k === 'hoop' ? 2 : 1); L.forEach((b, i) => { b.trick = { k, t: 0, i, ph: 0, n: L.length }; b.to = null; }); this.now = { k, L, t: 0 }; this.wait = 70 + 90 * Math.random(); return L; }
  did(b, k) { const q = this.papers(b); if (q) (q.knows ??= {})[k] = 1; this.c.sim.events.push({ k: 'copied', what: k, b }); if (!this.c.firsts.has('trick') && this.c.firsts.act?.k !== 'trick') this.told ??= { t: 1.6, b }; }
  // ---------------- one of them at it (family.js hands over to here) ----------------
  run(b, dt) {
    const q = b.trick, c = this.c, S = c.sim, T = c.mind?.toys, F = this.F, L = b.L, done = () => { b.trick = null; b.st = 'cruise'; b.to = null; b.t = 0; b.pitch = clamp(b.pitch, -0.9, 0.9); }; q.t += dt; if (!T || q.t > 55) return done(); const off = F.shyOf(b, 0.6);
    if (q.k === 'ring') {
      const w = T.bell; if (!w) return done(); const m = b.frame(0.03).c, d = dist(m, w.p); if (q.ph === 0) { const far = hyp(w.p[0] - b.p[0], w.p[2] - b.p[2]) > 3.2 * L; b.go(far ? [w.p[0], w.p[1] - 0.5 * L, w.p[2]] : w.p, far ? 1.9 : 1.15, dt, { raw: !far, off: far ? off : [], tight: 0.45, steep: 0.9, top: 0.1 }); if (d < 0.22 + 0.10 * L) { q.ph = 1; q.g = 0; const f = b.f, v = 0.7; w.v[0] += f[0] * v; w.v[1] += 0.2; w.v[2] += f[2] * v; w.rung = T.time; S.events.push({ k: 'ring', by: 'pup', v: 0.5, p: [...w.p] }); this.did(b, 'ring'); } return; }
      q.g += dt; const a = Math.atan2(b.p[2] - w.p[2], b.p[0] - w.p[0]) + 0.6, R = 1.5 * L + 0.4; b.go([w.p[0] + Math.cos(a) * R, w.p[1] - 0.3 * L, w.p[2] + Math.sin(a) * R], 0.8, dt, { raw: true, tight: 0.5, steep: 0.6, top: 0.3 }); if (q.g > 11) done(); return;
    }
    if (q.k === 'hoop') {
      const h = T.hoops?.[0]; if (!h) return done(); const e = [b.p[0] - h.p[0], b.p[1] - h.p[1], b.p[2] - h.p[2]], s = q.s ??= Math.sign(e[0] * h.n[0] + e[2] * h.n[2]) || 1, on = (e[0] * h.n[0] + e[2] * h.n[2]) * s, at = k => [h.p[0] + h.n[0] * s * k, h.p[1], h.p[2] + h.n[2] * s * k]; if (q.t < q.i * 2.2) { b.go(at(4 * L), 0.9, dt, { off }); return; }
      if (q.ph === 0) { if (b.go(at(3.2 * L), 1.7, dt, { off, tight: 0.45, steep: 0.8 }) < 0.9 * L) q.ph = 1; } else if (q.ph === 1) { b.go(at(on - 1.2 * L), 1.5, dt, { raw: true, tight: 0.4, steep: 0.8 }); if (on < -0.2 * L) { q.ph = 2; const r = hyp(e[0] - h.n[0] * s * on, e[1], e[2] - h.n[2] * s * on); if (r < 1.05 * h.R) this.did(b, 'hoop'); } if (on > 4.5 * L) q.ph = 0; } else { b.go(at(on - 2 * L), 1.3, dt, { off, tight: 0.5 }); if (on < -3 * L) done(); } return;
    }
    // heads out of the water, in a row beside hers
    const h = F.her, r = [-h.f[2], h.f[0]], l = hyp(r[0], r[1]) || 1, G = q.at ??= (() => { const s = ((b.p[0] - h.p[0]) * r[0] + (b.p[2] - h.p[2]) * r[1]) > 0 ? 1 : -1, k = s * (0.30 * h.L + 0.55 + 0.75 * L * (q.n > 1 && q.i ? q.i : 0) + 0.45 * L); return [h.p[0] + r[0] / l * k, 0, h.p[2] + r[1] / l * k]; })(), y = S.sl.height(G[0], G[2], 24);
    if (q.ph === 0) { const d = b.go([G[0], y - 1.15 * L, G[2]], clamp(0.7 + 0.8 * dist(b.p, G), 0.8, 3.0), dt, { raw: dist(b.p, G) < 3 * L, tight: 0.4, steep: 1, top: 0.9, off: [] }); if (d < 1.25 * L && q.t > 1) { q.ph = 1; q.g = 0; } return; }
    if (q.ph === 1) { q.g += dt; const top = y - 0.09 * L + 0.03 * L * Math.sin(q.g * 2.1 + q.i * 2); b.om *= 1 - min(1, dt * 3); b.u += (0.12 - b.u) * min(1, dt * 1.6); b.am += (0.42 - b.am) * min(1, dt * 2); b.pitch += clamp((1.38 - b.pitch) * 1.6, -1.2, 1.2) * dt; b.roll *= 1 - min(1, dt * 2); const v = clamp((top - b.p[1]) * 1.3, -0.5, 0.75) * min(1, max(0, b.pitch)); b.along(dt); b.p[1] += v * dt; b.p[0] += (G[0] - b.p[0]) * min(1, dt * 0.7); b.p[2] += (G[2] - b.p[2]) * min(1, dt * 0.7); b.pose(dt); if (!q.up && b.pitch > 1.1 && top - b.p[1] < 0.08 * L) { q.up = q.g; this.did(b, 'spy'); } if (q.up ? q.g > q.up + 6.5 - 0.7 * q.i : q.g > 12) { q.ph = 2; q.g = 0; } return; }
    q.g += dt; b.pitch += clamp((-0.5 - b.pitch) * 1.6, -1.4, 1.4) * dt; b.u += (0.7 - b.u) * min(1, dt); b.along(dt); b.p[1] -= 0.25 * dt; b.pose(dt); if (q.g > 2.6) done();
  }
}

// ---------------- the first time (firsts.js) ----------------
export const TRICK = {
  start(c, a) { a.max = 75; const K = c.tricks, k = a.how ?? ['ring', 'hoop', 'spy'].find(v => K.ready(v).length); const L = k ? K.ready(k) : []; if (!L.length) { a.none = true; return; } a.how = k; a.who = K.go(k, L)[0]; const T = c.mind.toys, at = k === 'ring' ? T.bell.p : k === 'hoop' ? T.hoops[0].p : c.sim.st.p; a.at = [...at]; c.follow.stop(); c.chosen = null; c.cam.loose = true; c.cam.focus = [...at]; c.cam.auto = 0.02; c.cam.slow = 1.4; c.cam.go({ dist: 4.6 * (c.cam.aspect < 1 ? 1.35 : 1), el: k === 'ring' ? -0.08 : 0.06 }); },
  run(c, a) { if (a.none) return 'no'; const b = a.who; if (a.did === undefined) { if (!b.trick || b.out) return 'no'; const g = c.cam.focus; for (let i = 0; i < 3; i++) g[i] += (a.at[i] * 0.75 + b.p[i] * 0.25 - g[i]) * 0.02; return false; } const n = c.tricks.papers(b)?.name; if (a.t > a.did + 1.2 && !a.said) { a.said = true; c.note(a.how === 'ring' ? `That was not ${c.name}. That was ${n || 'one of the small ones'}.` : `${n || 'One of the small ones'} has been watching.`, 5); } return a.t > a.did + 8 ? 'done' : false; },
  heard(c, a, e) { if (e.k === 'copied' && a.did === undefined) { a.did = a.t; c.eco.web.say('taught', c.name); } },
  end(c, a) { if (a.at) { c.cam.auto = 0; c.near(); } }
};
