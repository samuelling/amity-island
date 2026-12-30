// Her temper: how soon she has had enough, and what she does about it. It has nothing to do with what she eats. A placid shark can have bad habits, and a bad-tempered one may never harm a soul.
// Before she snaps she says so. The sign is the one gray reef sharks give a diver who comes too close: side fins stiffly down, snout up, mouth open, a slow swim across his way with a wag in it
// (Johnson & Nelson 1973). For white sharks it is a guess. Whoever sees it, and leaves her alone or throws her a fish, has seen the last of it.
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
// it wears off, and while it lasts it shows
export function HEAT(m, dt) {
  const S = m.sim, to = m.st === 'warn' ? 1 : m.st === 'snap' ? 0.35 : 0; m.ire *= Math.exp(-dt / 28); S.mad = (S.mad ?? 0) + (to - (S.mad ?? 0)) * Math.min(1, dt * (to ? 2.6 : 1.1)); if (S.mad < 0.01) S.mad = 0;
  if (S.mad > 0.08 && !m.mouthful && !S.biteT) { S.prop = 17 * S.mad; S.snout = 0.9; } if (m.st === 'warn') { S.n.shake = 0.16; m.wags = true; } else if (m.wags) { m.wags = false; S.n.shake = 0; }
}
// across, in front of whoever it is meant for: you, or another shark
export function warn(m, dt) {
  const S = m.sim, st = S.st, p = st.p, TL = m.TL, out = m.out, e = m.o?.q ? null : m.lens?.(); if (!m.ph) { m.ph = 'show'; m.g = 0; } m.g += dt;
  const T = m.o?.q ? 5.5 : 8; if (m.g > T || !m.o?.q && !e && m.g > 4) { m.ire *= 0.3; if (!m.o?.q) { m.pet.bend('temper', -0.004); S.events.push({ k: 'letgo', why: m.o?.why }); } m.idle(); m.t = -3; return out; }
  const c = m.o?.q ? m.o.q.p : e ? [0, 1, 2].map(i => e.o[i] + e.d[i] * (1.0 * TL + 0.8)) : [p[0] + st.f[0] * 9, p[1], p[2] + st.f[2] * 9], f = st.f, l = hyp(f[0], f[2]) || 1, s = e ? [-e.d[2], e.d[0]] : [f[0], f[2]], sl = hyp(...s) || 1, w = m.side_ ??= (f[0] * s[0] + f[2] * s[1]) < 0 ? -1 : 1, d = hyp(c[0] - p[0], c[2] - p[2]);
  // to the place first, and there broadside, slowly
  if (d > 0.9 * TL + 0.6 && m.g < 4.5) { m.make([c[0], Math.min(c[1], -0.5 * TL), c[2]], 0.42, { tight: 1, steep: 0.9 }); m.past = 0; } else { out.to = [p[0] + s[0] / sl * w * 9, p[1] + clamp((Math.min(c[1], -0.5 * TL) - p[1]) / TL, -0.5, 0.5) * 6, p[2] + s[1] / sl * w * 9]; out.e = 0.10; out.tight = 0.5; } if (l && m.g > T - 0.1) m.side_ = undefined; return out;
}
// straight at whoever did not listen, and shut with a clap in front of the nose
export function snap(m, dt) {
  const S = m.sim, st = S.st, p = st.p, TL = m.TL, out = m.out, e = m.lens?.(); if (!m.ph) { m.ph = 'go'; m.g = 0; m.side_ = undefined; } m.g += dt; if (!e) { m.idle(); return out; } const M = S.hunt.mouth();
  if (m.ph === 'go') { const q = [0, 1, 2].map(i => e.o[i] + e.d[i] * (0.10 * TL + 0.25)), d = m.make([q[0], Math.min(q[1], -0.15 * TL), q[2]], 1, { burst: true, free: true, tight: 1, steep: 1.3, reach: 6 }), g = hyp(...M.map((v, i) => v - q[i])); if (g / Math.max(st.U, 1) < 0.40 && !S.biteT && m.ahead > 0.3) S.biteT = 1e-6; if (g < 0.22 * TL + 0.25 || m.g > 1.2 && m.past && g < TL) { m.ph = 'off'; m.g = 0; m.hit_ = true; S.events.push({ k: 'lunge', p: [...M], near: g }); } else if (m.g > 8) { m.ph = 'off'; m.g = 0; } void d; return out; }
  const f = st.f, l = hyp(f[0], f[2]) || 1; out.to = [p[0] + f[0] / l * 9, p[1] - 3, p[2] + f[2] / l * 9]; out.e = 0.55; if (m.g > 2.2) { m.idle(); m.t = -5; } return out;
}
