// The other sense. A white shark feels the faint currents that muscle and gill make in the water, a heart among them, through sand and round a stone (Kalmijn 1971 with small sharks; the pores for it
// are all over her snout). With the lights out you see it too, once she has shown you: every heart in the tank, beating at the pace that goes with its size. Stars, urchins and jellyfish have none.
import { HEAD, WATER, PLACE, CUT } from './glsl.js';
import { DOOR } from './runs.js';
import { BOWL } from './rock.js';
const hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, NONE = new Set(['star', 'urchin', 'sun', 'jelly']), MAX = 220;
const V = HEAD + `layout(location=3) in vec4 aInst; layout(location=4) in vec4 aInst2;` + WATER + PLACE + `uniform vec3 uRt,uUp; uniform float uPxH; out vec2 vQ; out vec4 vK; void main(){ vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; vQ=q; vec3 p=aInst.xyz; float d=length(p-uCam), r=max(aInst.w,3.5*d/uPxH); vK=aInst2; gl_Position=place(p+(normalize(uRt)*q.x+normalize(uUp)*q.y)*r); if(aInst2.x<=0.) gl_Position=vec4(2,2,2,1); else gl_Position.z=0.; }`;
// a spot that swells with each beat, and a ring that runs out from it
const F = HEAD + WATER + CUT + `in vec2 vQ; in vec4 vK; void main(){ float d=dot(vQ,vQ); if(d>1.) discard; cut(); cutTop(); float r=sqrt(d), core=exp(-d*mix(70.,26.,vK.w)), halo=max(exp(-d*3.4)-.034,0.), ring=exp(-pow((r-.12-.80*vK.z)*20.,2.))*(1.-vK.z)*(1.-vK.z); vec3 c=mix(vec3(.05,.55,.80),vec3(1.0,.20,.07),vK.y); c=c*(halo*(.10+.55*vK.w)+ring*.42)+mix(c,vec3(1.),.55)*core*(.35+1.5*vK.w); c*=vK.x*exp(-vD*.045)*smoothstep(.35,1.2,vD); oC=vec4(c,0.); oG=vec4(0); }`;
// beats a second, for something L long: the smaller the faster. Warm blood runs faster still
const pace = (L, warm) => clamp((warm ? 1.75 : 0.62) * (0.5 / Math.max(L, 0.06)) ** 0.42, 0.11, 2.6);
const lub = t => Math.exp(-(((t - 0.06) / 0.045) ** 2)) + 0.62 * Math.exp(-(((t - 0.21) / 0.055) ** 2));

export class Sense {
  constructor(care) { this.c = care; this.k = 0; this.t = 0; this.at = new Float32Array(MAX * 4); this.how = new Float32Array(MAX * 4); this.n = 0; this.calm = 0; }
  // is it to be seen
  get on() { const c = this.c; return c.on && !!c.pet && !!c.dark && (c.firsts.has('sense') || c.firsts.act?.k === 'sense' && c.firsts.act.show); }
  step(dt) {
    const c = this.c; this.k += ((this.on && !c.lit ? 1 : 0) - this.k) * Math.min(1, dt * 0.9); this.t += dt * c.sim.rate; const L = c.life(); if (!L) return; if (this.k > 0.01) L.cast.add(this); else { L.cast.delete(this); this.n = 0; return; } this.list(L);
    // the slowest of them is loud enough to hear, near the hatch
    if (this.deep > 0 && (this.beat_ = Math.floor(this.deep)) !== this.was) { this.was = this.beat_; if (this.near < 26) c.snd.shot?.('heart', { v: 0.55, sea: true, rate: 0.62 }); }
  }
  list(L) {
    const c = this.c, E = c.eco, e = E.lives.eye ?? [0, -10, 0], A = this.at, H = this.how; let n = 0; const put = (p, len, warm, seed, k = 1, y = 0) => { if (n >= MAX) return; const d = hyp(p[0] - e[0], p[1] - e[1], p[2] - e[2]); if (d > 34) return; const f = pace(len, warm), t = (this.t * f + seed * 7.3) % 1, b = lub(t), j = n * 4; A[j] = p[0]; A[j + 1] = p[1] + y; A[j + 2] = p[2]; A[j + 3] = 0.10 + 0.34 * Math.sqrt(len); H[j] = this.k * k * (1 - clamp((d - 24) / 10, 0, 1)); H[j + 1] = warm ? 1 : 0; H[j + 2] = t; H[j + 3] = Math.min(1, b); n++; };
    for (const q of E.swim) put(q.p, q.L, 0, q.seed ?? 0.3); for (const q of E.walk) if (!NONE.has(q.k)) put(q.p, q.k === 'lobster' ? 0.3 : 0.14, 0, q.seed ?? 0.6); const G = L.guests; if (G) { for (const a of G.list) put(a.p, a.L, 0, a.own); for (const o of G.octo) for (let i = 0; i < 3; i++) put([o.p[0] + 0.05 * Math.sin(i * 2.1), o.p[1] + 0.08 + 0.03 * i, o.p[2] + 0.05 * Math.cos(i * 2.1)], 0.3 + (o.big ? 0.6 : 0), 0, o.own + i * 0.29); }      // an octopus has three
    for (const a of L.prey?.list ?? []) if (!(a.hold > 0)) put(a.p, a.k === 'peng' ? 0.45 : a.L, a.k === 'squid' ? 0 : 1, a.own); for (const s of c.sim.hunt.seals) if (s.st !== 'gone') put(s.p, s.L, 1, s.L * 5); for (const g of L.gulls?.list ?? []) if (g.out && g.st === 'sit') put(g.p, 0.25, 1, g.seed ?? 0.4); for (const r of L.runs?.list ?? []) for (let i = 0; i < r.n && i < 60; i += r.n > 40 ? 3 : 1) { const j = i * 4; put([r.p[j], r.p[j + 1], r.p[j + 2]], r.p[j + 3], 0, i * 0.37, 0.7); } for (const b of L.whites) put(b.frame(0.27).c, b.L, 0, b.own); if (!c.sim.parked) { const s = c.sim.sp.p; put([s[39], s[40] - 0.03 * c.sim.P.TL, s[41]], c.sim.P.TL, 0, 0.1); }
    // and one that is on nobody's list: large, very slow, and a long way under the floor
    const o = c.hatch.s, under = !o?.old?.free; this.near = hyp(DOOR.at[0] - e[0], DOOR.y - 6 - e[1], DOOR.at[1] - e[2]); this.deep = 0; if (under) { const f = 0.13; this.deep = this.t * f; const t = this.deep % 1, j = n * 4; if (n < MAX) { A[j] = DOOR.at[0] + 0.8; A[j + 1] = DOOR.y - 7.5; A[j + 2] = DOOR.at[1] + 0.5; A[j + 3] = 2.3; H[j] = this.k * 1.25 * (1 - clamp((this.near - 30) / 14, 0, 1)); H[j + 1] = 0.35; H[j + 2] = t; H[j + 3] = Math.min(1, lub(t)); n++; } }
    this.n = n;
  }
  // through sand and stone: nothing hides them
  glow(G, P, base, eye, faces, uIn, pxH) {
    if (!this.n) return; const { gl } = G, p = P.heart ??= G.program('heart', V, F), m = this.mesh ??= G.mesh([], null, [{ data: this.at, size: 4, dynamic: true }, { data: this.how, size: 4, dynamic: true }]); G.refill(m, 0, this.at); G.refill(m, 1, this.how); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); for (const f of faces) { G.use(p, base, eye, { uFace: f, uCell: [0, 0], uFlip: 1, uAir: false, uPxH: pxH }); gl.bindVertexArray(m.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); } gl.enable(gl.DEPTH_TEST);
  }
}
// The first time: she is on her way somewhere, in the dark, and turns down to a place where there is nothing at all. Then something bolts out of the sand
export const FEEL = {
  start(c, a) { a.max = 60; a.show = false; const S = c.sim, p = S.st.p, E = c.eco, L = E.swim.filter(q => q.under || q.act === 'hide'); let b = null, bd = 60; for (const q of [...L, ...E.walk.filter(q => q.k === 'crab')]) { const d = hyp(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) + (q.p[1] < -20 ? 30 : 0); if (d < bd) { bd = d; b = q; } } a.q = b; if (!b) { a.none = true; return; } a.p = [...b.p]; c.near(); c.mind.go('feel', a); },
  run(c, a) { if (a.none) return 'no'; if (a.t > 2.5) a.show = true; const m = c.mind; if (m.st !== 'feel') { if (a.hit && !a.said && a.t > a.hit + 1.2) { a.said = true; c.note(`There was nothing to see there. ${c.w.S} knew.`, 5); } return a.hit ? a.t > a.hit + 6.5 ? 'done' : false : 'no'; } return false; }, end(c) { if (c.mind.st === 'feel') c.mind.idle(); } };
export function feel(m, dt) {
  const S = m.sim, a = m.o, TL = m.TL, o = m.out, q = a?.q; if (!q || m.t > 45) { m.idle(); return o; } const top = S.rock?.top(q.p[0], q.p[2]) ?? q.p[1], g = [q.p[0], Math.max(q.p[1], top) + 0.10 * TL + 0.1, q.p[2]]; m.g = (m.g || 0) + dt; if (!m.ph) { m.ph = 'to'; m.g = 0; } const far = hyp(g[0] - S.st.p[0], g[2] - S.st.p[2]) > 2.6 * TL, d = m.make(far ? [g[0], g[1] + 0.8 * TL, g[2]] : g, far ? 0.32 : 0.14, { steep: 1, tight: 1, free: !far, reach: 1.6 });
  if (!far && d < 0.32 * TL + 0.25 || m.g > 34) { const E = S.eco; a.hit = a.t; S.biteT = 1e-6; for (let i = 0; i < 5; i++) E.cloud([g[0] + (Math.random() - 0.5) * 0.6, g[1] - 0.1, g[2] + (Math.random() - 0.5) * 0.6], [(Math.random() - 0.5) * 0.4, 0.3, (Math.random() - 0.5) * 0.4], 0.22, 9e-6, 2); S.events.push({ k: 'nosed', p: g }); E.lives?.spook?.(g, 3); m.pet.thrill(0.08); m.idle(); m.t = -5; } return o;
}
void BOWL;
