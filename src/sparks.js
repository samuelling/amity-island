// Fireworks over the hall. Somebody on the mainland lets them off, on the evenings that call for it (feasts.js says when, and how much). They burst some hundreds of meters up in the
// air outside, so they are seen through the glass of the roof, through the opening in it and through the tall windows, broken by the steel in between; they are mirrored in the water,
// and from below they come down through the waves in pieces. Each one lights the hall and the tank for as long as it burns, and is heard when its sound has made its way.
// A star flies as such a thing does: fast at first, then held back by the air, then falling. All of them are worked out on the graphics card from the moment of the burst. They are
// drawn into a picture of the sky as seen from where the eye is, no larger than the part of it where something burns, and the sky takes it from there (fire() in glsl.js).
import { hyp } from './len.js';
import { OUT } from './outlines.js';
import { DIM } from './dim.js';
const { sin, cos, min, max, sqrt, exp, PI, tan, acos, atan2, random } = Math, TAU = 2 * PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, any = L => L[random() * L.length | 0], ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// what burns: strontium, barium, copper, both of the last with each other, iron, titanium
const HUE = { red: [1, 0.045, 0.022], green: [0.07, 0.86, 0.10], blue: [0.11, 0.12, 1], violet: [0.52, 0.06, 1], gold: [1, 0.50, 0.12], silver: [1, 0.90, 0.74], orange: [1, 0.26, 0.022], sea: [0.04, 0.72, 0.62], pink: [1, 0.15, 0.36], white: [0.88, 0.94, 1] };
// n stars, thrown at v m/s, held back by the air (k), each drawing a tail of so many seconds behind it, burning for so long. glit: how much it glitters. split: when each breaks into four
const KIND = {
  peony: { n: 210, v: 176, k: 1.35, tail: 0.13, life: 2.0, w: 1.5 }, mum: { n: 170, v: 168, k: 1.25, tail: 0.62, life: 2.6, w: 1.25 }, willow: { n: 130, v: 104, k: 0.95, tail: 1.75, life: 5.2, w: 1.05, glit: 1, hue: 'gold' }, palm: { n: 15, v: 150, k: 1.05, tail: 0.95, life: 2.9, w: 2.6, glit: 0.4, shape: 3 },
  ring: { n: 64, v: 158, k: 1.3, tail: 0.14, life: 2.1, w: 1.6, shape: 1 }, cross: { n: 152, v: 128, k: 1.2, tail: 0.34, life: 2.4, w: 1.35, split: 0.85 }, strobe: { n: 130, v: 150, k: 1.5, tail: 0.02, life: 3.6, w: 1.7, blink: 1, hue: 'white' }, crackle: { n: 140, v: 146, k: 1.3, tail: 0.42, life: 1.9, w: 1.05, crack: 1, hue: 'gold' },
  shark: { n: 96, v: 205, k: 1.45, tail: 0.10, life: 2.8, w: 2.1, shape: 2, hue: 'white' }, heart: { n: 60, v: 160, k: 1.4, tail: 0.10, life: 2.4, w: 1.9, shape: 2, hue: 'red' },
};
const SEG = 14, ROOF = DIM.HC;
export const STAR_V = `#version 300 es
precision highp float; precision highp int;
uniform mat3 uM; uniform vec3 uC,uA,uB,uAx,uAy; uniform float uT,uV,uK,uTail,uLife,uSeed,uW,uGlit,uSplit,uBlink,uCrack,uPx,uSeg,uKz; uniform int uN,uShape,uHead; uniform vec4 uPat[48]; out vec2 vQ; out vec3 vC;
float h(float n){ return fract(sin(n*12.9898+uSeed*78.233)*43758.5453); }
vec3 thrown(int i,out float v){ float f=float(i), a=f*2.39996323+uSeed*7., y; v=uV*(.94+.12*h(f+.3));
  if(uShape==1){ a=(f+.5)/float(uN)*6.2831853; v=uV*(.985+.03*h(f)); return uAx*cos(a)+uAy*sin(a); }
  if(uShape==2){ vec4 q=uPat[(i/2)%48]; vec2 p=(i&1)==0?q.xy:q.zw; float l=max(length(p),1e-4); v=uV*l*(.99+.02*h(f)); return (uAx*p.x+uAy*p.y)/l; }
  if(uShape==3){ y=.05+.95*h(f+.7); float r=sqrt(max(0.,1.-y*y)); a+=h(f)*.5; v=uV*(.85+.3*h(f+9.)); return vec3(r*cos(a),y,r*sin(a)); }
  y=1.-2.*(f+.5)/float(uN); y=clamp(y+(h(f)-.5)*2.2/float(uN),-1.,1.); float r=sqrt(max(0.,1.-y*y)); a+=(h(f+5.)-.5)*.35; vec3 d=vec3(r*cos(a),y,r*sin(a)); return normalize(uAx*d.x+uAy*d.y+cross(uAx,uAy)*d.z); }
const vec3 WIND=vec3(2.6,.2,1.1);
vec3 fly(vec3 d,float v,float t){ float e=(1.-exp(-uK*t))/uK; return uC+d*v*e-vec3(0.,9.8/uK*(t-e),0.)+WIND*t; }
vec3 star(int i,float t){ float v; if(uSplit<=0.) { vec3 d=thrown(i,v); return fly(d,v,t); } int j=i/4; vec3 d=thrown(j*4,v), a=normalize(cross(d,vec3(.3,.9,.2))), b=cross(d,a); vec3 p=fly(d,v,t); float s=max(t-uSplit,0.), e=(1.-exp(-2.2*s))/2.2, q=float(i-j*4)*1.5707963+h(float(j))*3.; return p+(a*cos(q)+b*sin(q))*46.*e; }
void main(){ int i=gl_InstanceID; float f=float(i), life=uLife*(.80+.34*h(f+2.)), hot=uT/life; float side=float(gl_VertexID&1)*2.-1.; vec3 A=mix(uA,uB,smoothstep(.34,.50,uT/uLife)); vC=vec3(0); vQ=vec2(0); gl_Position=vec4(2.,2.,2.,1.); if(uHead<2&&uSplit>0.&&uT<uSplit&&(i&3)!=0) return;
  // the smoke each star has left behind on its way: it drifts off, spreads, and is lit by whatever burns now
  if(uHead==2){ float s=float(gl_VertexID>>1)/uSeg, te=mix(.05,.80,s)*min(uT,life), age=uT-te; vec3 w=star(i*3,te)+WIND*age, p=uM*w, n=uM*(star(i*3,te+.05)+WIND*age); if(p.z<=.02||n.z<=.02) return; vec2 a=p.xy/p.z, d=n.xy/n.z-a; float l=length(d); d=l>1e-6?d/l:vec2(0.,1.); vQ=vec2(side*1.9,0.); vC=uA*(.35+1.3*h(f+21.))*(.45+1.1*h(f*7.+floor(s*5.)))*smoothstep(0.,.12,s)*smoothstep(1.,.5,s)*exp(-age*.30); gl_Position=vec4(a+vec2(-d.y,d.x)*side*max((1.6+2.3*age*(.6+.8*h(f+31.)))/length(w)*uKz*2.1,2.*uPx),0.,1.); return; }
  float on=smoothstep(1.,.72,hot)*smoothstep(0.,.03,uT); if(uBlink>0.){ float r=6.+5.*h(f+4.), p=fract(uT*r+h(f)); on*=uT<uLife*.25?.55:step(p,.22)*2.6; }
  if(uHead==1){ vec3 p=uM*star(i,uT); if(p.z<=.02) return; vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; float R=2.9*uW, k=on*(.55+.9*h(f+17.)); if(uCrack>0.){ float at=life*(.78+.5*h(f+7.)), d=uT-at; k=k*.6+(d>0.&&d<.055?6.5:0.); R=d>0.&&d<.055?1.7*R:R; A=d>0.?vec3(1.,.93,.78):A; } if(k<=.004) return; vQ=q*2.6; vC=A*k; gl_Position=vec4(p.xy/p.z+q*R*uPx,0.,1.); return; }
  float s=float(gl_VertexID>>1)/uSeg, len=min(uTail,uT), t0=uT-s*len; vec3 p=uM*star(i,t0), n=uM*star(i,max(t0-len/uSeg,0.)+(s>=1.?len/uSeg*2.:0.)); if(p.z<=.02||n.z<=.02) return; vec2 a=p.xy/p.z, b=n.xy/n.z, d=(s>=1.?-1.:1.)*(a-b); float l=length(d); d=l>1e-6?d/l:vec2(0.,1.);
  float k=on*exp(-s*(uGlit>.5?1.7:2.7)); if(uGlit>0.) k*=mix(1.,.25+1.9*step(.55,h(f*3.1+floor(t0*26.))),uGlit*smoothstep(.02,.25,s)); k*=(1.-.6*smoothstep(.7,1.,s))*(.55+.9*h(f+17.)); vQ=vec2(side*1.9,0.); vC=mix(A,A*vec3(1.,.62,.36)+vec3(.05,.02,.0),smoothstep(.0,.8,s)*(uTail>.5?.8:.3))*k*.80; gl_Position=vec4(a+vec2(-d.y,d.x)*side*uW*mix(1.6,.9,s)*uPx,0.,1.); }`;
export const STAR_F = `#version 300 es
precision highp float; in vec2 vQ; in vec3 vC; out vec4 o; uniform float uGain; void main(){ float d=dot(vQ,vQ); o=vec4(vC*uGain*(exp(-d*1.1)+.03*max(0.,1.-d/6.8)),0.); }`;
// the flash of a burst, and the smoke it leaves, which the next one lights
export const SMOKE_V = `#version 300 es
precision highp float; precision highp int; uniform mat3 uM; uniform vec3 uC,uA; uniform float uT,uR,uSeed,uSoft,uPx; out vec2 vQ; out vec3 vC; out float vN; float h(float n){ return fract(sin(n*12.9898+uSeed*78.233)*43758.5453); }
void main(){ float f=float(gl_InstanceID); vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; vec3 d=uSoft>0.?normalize(vec3(h(f)-.5,(h(f+3.)-.5)*.9,h(f+6.)-.5))*uR*(.25+.75*h(f+9.))*(1.-exp(-uT*1.6)):vec3(0); vec3 w=uC+d+vec3(2.6,.4,1.1)*uT, p=uM*w; vQ=q; vN=h(f+12.); vC=uA; float R=uSoft>0.?uR*(.30+.22*h(f+15.))*(1.+.10*uT):uR; if(p.z<=.05){ gl_Position=vec4(2.,2.,2.,1.); return; } vec3 e=uM*(w+normalize(cross(w,vec3(0.,1.,0.)))*R); float r=max(length(e.xy/e.z-p.xy/p.z),2.*uPx); gl_Position=vec4(p.xy/p.z+q*r,0.,1.); }`;
export const SMOKE_F = `#version 300 es
precision highp float; in vec2 vQ; in vec3 vC; in float vN; out vec4 o; uniform sampler2D tN; uniform float uSoft; void main(){ float d=dot(vQ,vQ); if(d>1.) discard; float k=uSoft>0.?(1.-d)*(1.-d)*smoothstep(.30,.72,texture(tN,vQ*.11+vN*vec2(7.,3.)).r*.6+texture(tN,vQ*.31+vN*5.).g*.4+.10):exp(-d*7.)*(1.-d); o=vec4(vC*k,0.); }`;

// stars along an outline: the points of a drawing (outlines.js), evenly spaced, about its middle
function outline(d, w, n) { const N = d.match(/-?\d*\.?\d+/g).map(Number), P = []; for (let i = 0; i + 1 < N.length; i += 2) P.push([N[i], N[i + 1]]); return even(P, w, n); }
function even(P, w, n) { P.push(P[0]); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } const a = new Float32Array(192), s = 2 * w / (x1 - x0); for (let i = 0, j = 0; i < n; i++) { const t = i / n * L.at(-1); while (L[j + 1] < t) j++; const f = (t - L[j]) / (L[j + 1] - L[j] || 1); a[i * 2] = (mix(P[j][0], P[j + 1][0], f) - (x0 + x1) / 2) * s; a[i * 2 + 1] = -(mix(P[j][1], P[j + 1][1], f) - (y0 + y1) / 2) * s; } return a; }
let DRAWN = null; const drawn = () => DRAWN ??= { shark: outline((OUT.side ?? OUT.white).d, 1, 96), heart: even(Array.from({ length: 80 }, (_, i) => { const a = i / 80 * TAU; return [16 * sin(a) ** 3, -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]; }), 0.82, 60) };

export class Sparks {
  // say(e): something is to be heard
  constructor(G, P, { size = 2048, most = 9, noise = null, calm = false, say = () => {} } = {}) { Object.assign(this, { G, P, size, most, noise, calm, say }); P.star = G.program('star', STAR_V, STAR_F); P.smoke = G.program('smoke', SMOKE_V, SMOKE_F); this.L = []; this.next = 4; this.rest = 0; this.flash = [0, 0, 0]; this.lit = 0; this.T = null; this.void = G.gl.createVertexArray(); this.shot = 0; this.eye = [0, 90, 0]; this.fwd = [0, 0, -1]; }
  get busy() { return this.L.length > 0; }
  // whether any of it is in the picture, so that the eye gets used to it. 0 to 1
  seen(eye, f, fov, aspect) { let m = 0; const h = tan(fov / 2) * sqrt(1 + aspect * aspect), a = Math.atan(h); for (const s of this.L) { if (s.t < s.rise || s.t > s.rise + s.q.life + 1) continue; const d = nrm(sub(s.C, eye)); m = max(m, ss(a + 0.22, a - 0.12, acos(clamp(dot(d, f), -1, 1)))); } return m; }
  // much: 0 nothing, 1 now and then, 2 one after the other, 3 everything they have left. hues: the colors of the day. eye, fwd: from where it is seen, in the hall
  step(dt, much, { hues = null, eye = this.eye, fwd = this.fwd, fov = 0.9, sunk = false } = {}) {
    this.eye = eye; this.fwd = fwd; this.sunk = sunk; this.fov = fov; for (const s of this.L) { const was = s.t; s.t += dt; if (was < s.rise && s.t >= s.rise) this.burst(s); if (s.crack && !s.told && s.t > s.rise + s.q.life * 0.74) { s.told = true; this.hear(s, 'crackle', 0.5); } } this.L = this.L.filter(s => s.t < s.rise + s.q.life * 1.18 + 5);
    if (much > 0 && (this.next -= dt) < 0) { const n = this.L.filter(s => s.t < s.rise + s.q.life).length; if (n < (much > 2 ? this.most : much > 1 ? 5 : 3)) this.fire(hues, much); if (much > 2) this.next = 0.18 + 0.75 * random() ** 2; else if (much > 1) this.next = random() < 0.12 ? 4 : 0.7 + 2.1 * random(); else if (--this.rest > 0) this.next = 0.5 + 1.9 * random(); else { this.rest = 1 + (random() * 3.6 | 0); this.next = 7 + 19 * random(); } } else if (!(much > 0)) this.next = min(this.next, 3);
    const F = [0, 0, 0]; for (const s of this.L) { const t = s.t - s.rise; if (t < 0) { const k = 0.05 * (500 / s.D) ** 2; F[0] += k; F[1] += 0.6 * k; F[2] += 0.25 * k; continue; } const k = (500 / s.D) ** 2, a = 2.6 * exp(-t / 0.075), u = t / s.q.life, b = u < 1.1 ? 0.55 * sqrt(s.q.n / 100) * (s.q.w / 1.5) * ss(1.1, 0.6, u) * ss(0, 0.05, t) : 0, c = ss(0.34, 0.5, u); for (let i = 0; i < 3; i++) F[i] += k * (a * [1, 0.92, 0.78][i] + b * mix(s.a[i], s.b[i], c)); } // the hall never flickers with it: its light rises and falls softly, however thick they come
    for (let i = 0; i < 3; i++) { const to = F[i] * (this.calm ? 0.35 : 1), was = this.flash[i]; this.flash[i] += (to - was) * min(1, dt * (to > was ? 13 : 5.5)); } this.lit = max(...this.flash);
  }
  // one more goes up, mostly where somebody is looking
  fire(hues, much = 1, kind = null, o = {}) {
    const r = random, g = () => r() + r() + r() - 1.5; let pick = kind ?? any(much > 2 ? ['willow', 'willow', 'mum', 'peony', 'cross', 'strobe', 'crackle', 'palm'] : ['peony', 'peony', 'mum', 'mum', 'willow', 'ring', 'cross', 'palm', 'strobe', 'crackle']); if (!kind && much > 1 && r() < 0.035) pick = r() < 0.6 ? 'shark' : 'heart'; if (this.calm && pick === 'strobe') pick = 'mum'; const q = KIND[pick], f = this.fwd, az = atan2(f[0], f[2]) + (o.az ?? (r() < 0.82 ? 0.55 * g() : (r() - 0.5) * TAU)), up = Math.asin(clamp(f[1], -1, 1)), el = o.el ?? (this.sunk || up < -0.5 ? 0.62 + 0.62 * r() : clamp(up + (0.12 + 0.80 * r()) * this.fov * 0.5, 0.13, 1.25)), D = o.D ?? clamp((ROOF + 30 - this.eye[1]) / sin(el), 470 + 330 * r(), 1500);
    const C = [this.eye[0] + D * cos(el) * sin(az), this.eye[1] + D * sin(el), this.eye[2] + D * cos(el) * cos(az)], hue = L => HUE[any(L)], P = hues ?? ['red', 'green', 'blue', 'violet', 'gold', 'silver', 'orange', 'sea', 'pink'], a = HUE[q.hue] ?? hue(P); let b = q.hue === 'gold' || q.hue === 'white' || r() < 0.45 ? a : hue(P); const to = nrm(sub(this.eye, C)), flat = q.shape === 2, X = nrm(cross([0, 1, 0], to)), ax = flat ? X : nrm([g(), 0.5 * g(), g()]), ay = flat ? nrm(cross(to, X)) : nrm(cross(ax, nrm([g(), g() + 0.4, g()])));
    const s = { k: pick, q, C, D, t: 0, rise: o.rise ?? 1.7 + 0.6 * r(), a, b, pist: pick === 'ring' ? b : (pick === 'peony' || pick === 'mum') && r() < 0.45 ? hue(P) : null, seed: r(), ax: flat && r() < 0.5 && pick === 'shark' ? ax.map(v => -v) : ax, ay, from: [C[0] + 25 * g(), C[1] - 190 - 60 * r(), C[2] + 25 * g()], size: (o.size ?? 0.8 + 0.75 * r()) * D / 600, crack: !!q.crack }; this.L.push(s); if (this.L.length > this.most + 5) this.L.shift(); this.hear(s, 'lift', 0.34); return s;
  }
  // a drawing in the sky, facing whoever looks up
  sign(k) { this.fire(null, 3, k, { az: 0, size: 1.25 }); }
  burst(s) { this.shot++; this.hear(s, 'burst', s.k === 'willow' ? 1 : 0.62 + 0.3 * random()); }
  // sound takes three seconds for a kilometer
  hear(s, k, v) { const d = nrm(sub(s.C, this.eye)); this.say({ k: 'firework', what: k, v: v * clamp(620 / s.D, 0.5, 1.2), wait: min(2.6, s.D / 343), dir: d }); }
  // ---------------- the picture of the sky ----------------
  // which part of it: a window just wide enough for whatever burns, from where the eye is. Returns what the sky needs to find its way in it, or null if there is nothing up there
  draw(eye) {
    const L = this.L; if (!L.length) return null; const { G, P } = this, { gl } = G, T = this.T ??= G.target(this.size, this.size, ['rgba16f'], { mips: true }); let S = [0, 0, 0]; const at = L.map(s => { const v = s.t < s.rise ? [0, 1, 2].map(i => mix(s.from[i], s.C[i], 0.5)) : s.C, d = sub(v, eye), l = hyp(...d), w = s.t < s.rise + s.q.life ? 1 : 0.25; for (let i = 0; i < 3; i++) S[i] += d[i] / l * w; return { d: nrm(d), r: atan2((s.t < s.rise ? 130 : s.q.v / s.q.k * s.size * 1.25 + 22), l) }; }); S = nrm(S); if (S[1] < 0.02) S = nrm([S[0], 0.05, S[2]]);
    let m = 0.15; for (const q of at) m = max(m, acos(clamp(dot(q.d, S), -1, 1)) + q.r); m = min(m, 1.22); const X = nrm(cross(abs1(S[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], S)), Y = cross(S, X), k = 1 / tan(m), M = new Float32Array([X[0] * k, Y[0] * k, S[0], X[1] * k, Y[1] * k, S[1], X[2] * k, Y[2] * k, S[2]]), px = 2 / T.w, tpr = T.w * 0.5 * k, wide = w => { const r = 0.00092 * w * tpr; return [max(1.6, r), min(1, r / 1.3)]; };
    G.begin(T, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.bindVertexArray(this.void); const F = this.flash;
    for (const s of L) {
      const rel = v => sub(v, eye), t = s.t - s.rise, q = s.q; if (t < 0) { const u = s.t / s.rise, p = v => { const e = 1 - (1 - v) ** 1.7; return [0, 1, 2].map(i => mix(s.from[i], s.C[i], e)); }; G.use(P.smoke, { uM: M, tN: this.noise, uSoft: 0, uSeed: 0, uPx: px, uT: 0 }); for (let i = 0; i < 9; i++) { const v = u - i * 0.022; if (v < 0) break; G.use(P.smoke, { uC: rel(p(v)), uR: 3.4 - 0.2 * i, uA: [2.2, 1.25, 0.42].map(c => c * exp(-i * 0.42) * (1 - 0.45 * u) * (0.6 + 0.8 * random())) }); gl.bindVertexArray(this.void); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); } continue; }
      const [W, thin] = wide(q.w), o = { uM: M, uC: rel(s.C), uA: s.a, uB: s.b, uAx: s.ax, uAy: s.ay, uT: t, uV: q.v * s.size, uK: q.k, uTail: q.tail, uLife: q.life, uSeed: s.seed, uW: W, uGlit: q.glit ?? 0, uSplit: q.split ?? 0, uBlink: q.blink ?? 0, uCrack: q.crack ?? 0, uPx: px, uSeg: SEG, uKz: k, uN: q.n, uShape: q.shape ?? 0, uGain: 1, ...(q.shape === 2 ? { uPat: drawn()[s.k] } : {}) }, strip = (v, n) => { gl.bindVertexArray(this.void); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, v, n); };
      // smoke first: it hangs there for some seconds, and what burns lights it
      if (t > 0.1) { const m = ss(0.1, 0.9, t) * ss(q.life * 1.18 + 5, q.life * 0.8, t) * 0.021; G.use(P.star, o, { uHead: 2, uT: t, uA: [0, 1, 2].map(i => m * (0.12 + min(F[i], 2.2))) }); strip(2 * (SEG + 1), min(70, q.n / 3 | 0)); G.use(P.smoke, { uM: M, tN: this.noise, uSoft: 1, uSeed: s.seed, uPx: px, uC: rel(s.C), uR: 0.26 * q.v / q.k * s.size, uT: t, uA: [0, 1, 2].map(i => m * 0.9 * (0.12 + min(F[i], 2.2))) }); strip(4, 7); }
      if (t < 0.4) { G.use(P.smoke, { uM: M, tN: this.noise, uSoft: 0, uSeed: 0, uPx: px, uC: rel(s.C), uR: 21 * s.size, uT: 0, uA: [13, 11.8, 9.6].map(c => c * exp(-t / 0.055)) }); strip(4, 1); }
      if (t > q.life * 1.3) continue; const lines = (o2, n, g) => { G.use(P.star, o, o2, { uHead: 0, uGain: g * thin }); strip(2 * (SEG + 1), n); G.use(P.star, { uHead: 1, uGain: g * thin * thin }); strip(4, n); }; lines({}, q.n, 3.1);
      // some have a smaller one of another color in their middle
      if (s.pist) lines({ uShape: 0, uN: 60, uV: q.v * s.size * 0.42, uA: s.pist, uB: s.pist, uSeed: s.seed + 0.3, uTail: 0.1, uSplit: 0, uGlit: 0 }, 60, 2.8);
    }
    gl.disable(gl.BLEND); G.mipmap(T.tex[0]); let D = 0; for (const s of L) D += s.D / L.length; return { tex: T.tex[0], M, k: T.w * 0.5 * k, D };
  }
}
const abs1 = Math.abs;
