// Somebody looks round the corner of the picture and says something, while you go on with what you are doing. It wants no answer, waits for nothing, and nothing has to be put away.
// What is said is in lines3.js. The voices are fetched when somebody is first heard.
import { Herring } from './herring.js';
import { ACTS, whose } from './lines3.js';
const Q = 24, { min, max, floor, random, sin } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, CSS = `
.aside{position:fixed;left:0;right:0;bottom:0;height:0;z-index:6;pointer-events:none;--h:clamp(118px,21vh,196px);-webkit-user-select:none;user-select:none}
.aside .who{position:absolute;left:calc(var(--l,0px) + 2px);bottom:-10px;width:calc(var(--h)*.79);height:var(--h);transform:translateY(125%) rotate(-7deg);transform-origin:30% 100%;transition:transform .26s cubic-bezier(.4,0,.9,.5)}
.aside.up .who{transform:none;transition:transform .34s cubic-bezier(.2,1.5,.4,1)}
.aside .who>div{position:absolute;inset:0}.aside .who svg{position:absolute;left:0;bottom:0;width:100%;height:100%;overflow:visible}
.aside p{position:absolute;left:calc(var(--l,0px) + var(--h)*.76);bottom:calc(var(--h)*.38);margin:0;max-width:min(13.4em,calc(100vw - var(--h)*.76 - 22px));width:max-content;background:var(--paper);color:var(--ink);padding:9px 14px 10px;font:600 clamp(16px,2.1vh,20px)/1.24 Text,system-ui,sans-serif;text-wrap:balance;box-shadow:0 8px 26px rgba(0,0,0,.30);transform-origin:0 80%;transform:scale(0);transition:transform .16s cubic-bezier(.4,0,1,1)}
.aside p::before{content:"";position:absolute;left:-13px;bottom:13px;border:solid transparent;border-width:0 14px 15px 0;border-right-color:var(--paper)}
.aside.cut{clip-path:inset(-100vh 0 -9px 0)}
.aside .b{position:absolute;left:calc(var(--l,0px) + var(--h)*.80);bottom:calc(var(--h)*.38 - 56px);min-height:44px;padding:0 18px;background:var(--coat);color:var(--ink);font:650 16.5px/1 Text,system-ui,sans-serif;border-radius:4px;pointer-events:auto;box-shadow:0 6px 20px rgba(0,0,0,.3)}.aside.right .b{left:auto;right:calc(var(--r,0px) + var(--h)*.80)}
.aside.up p.on{transform:none;transition:transform .24s cubic-bezier(.2,1.5,.4,1) .06s}
.aside.right .who{left:auto;right:calc(var(--r,0px) + 2px);transform:translateY(125%) rotate(7deg)}.aside.right.up .who{transform:none}.aside.right .who>div{transform:scaleX(-1)}
.aside.right p{left:auto;right:calc(var(--r,0px) + var(--h)*.76);transform-origin:100% 80%}.aside.right p::before{left:auto;right:-13px;border-width:0 0 15px 14px;border-right-color:transparent;border-left-color:var(--paper)}
@media (prefers-reduced-motion:reduce){.aside .who,.aside p{transition:none!important}}`;
export class Aside {
  constructor(c) { this.c = c; this.root = null; this.cast = {}; this.line = null; this.was = {}; this.t = 0; this.buf = this.raw = this.src = null; }
  get on() { return !!this.line; }
  // one out of several that say the same, and not the one from last time
  any(k) { const L = Object.keys(ACTS).filter(q => q.startsWith(k + '_')); if (!L.length) return k; const M = L.length > 1 ? L.filter(q => q !== this.was[k]) : L; return this.was[k] = M[floor(random() * M.length)]; }
  build() { if (!document.getElementById('aside-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'aside-css', textContent: CSS })); const { el } = this.c, R = this.root = el('div', { className: 'aside' }); this.cap = el('p'); this.cap.setAttribute('aria-live', 'polite'); this.seat = el('div', { className: 'who' }); R.append(this.seat, this.cap); document.body.append(R); }
  async fig(who) { if (this.cast[who]) return this.cast[who]; const F = who === 'agent' ? (await import('./agent.js')).Agent : Herring, f = new F(), box = this.c.el('div', {}, f.el); box.hidden = true; this.seat.append(box); f.el.style.cssText = 'position:absolute;inset:0;width:auto;height:auto;transform:none'; f.box = box; f.step(1); return this.cast[who] = f; }
  // the sound: one file with everything in it
  async load() { const s = this.c.snd, C = s?.cx; if (!C || this.buf && this.C === C) return; this.C = C; this.raw ??= fetch(`${s.base}/acts.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => null); const b = await this.raw; if (!b) return; try { this.buf = await new Promise((ok, no) => { const p = C.decodeAudioData(b.slice(0), ok, no); p?.catch?.(no); }); } catch { this.buf = null; } }
  play(q) { const s = this.c.snd, C = s?.cx; this.stop(); if (!this.buf || q.a === undefined || !s.on || C?.state !== 'running' || this.C !== C) return null; const n = C.createBufferSource(), g = C.createGain(); n.buffer = this.buf; g.gain.value = 1.3; n.connect(g); g.connect(s.out); const t = C.currentTime + 0.03; n.start(t, max(0, q.a - 0.01), q.d + 0.05); n.t0 = t; n.g = g; n.onended = () => { g.disconnect(); if (this.src === n) this.src = null; }; s.duck(0.5); return this.src = n; }
  stop() { const n = this.src; if (!n) return; this.src = null; const t = this.C.currentTime; n.g.gain.setTargetAtTime(0, t, 0.02); try { n.stop(t + 0.1); } catch { /* it had ended */ } }
  // k: which line, or how the names of several begin. hold: how long it stays when all is said. over: on top of something that is so many dots high
  // btn: [what is on it, what it does], a button under the words; then she waits for it, for so many seconds
  async say(k, { right = false, hold = 1.3, then = null, over = 0, btn = null, stay = 0 } = {}) {
    k = ACTS[k] ? k : this.any(k); const q = ACTS[k]; if (!q) return false; if (!this.root) this.build(); const id = this.id = (this.id ?? 0) + 1, who = whose(k), f = await this.fig(who); this.load(); if (this.id !== id) return false; for (const [w, o] of Object.entries(this.cast)) o.box.hidden = w !== who; this.f = f; this.root.classList.toggle('right', right); this.root.style.bottom = over ? `${over}px` : ''; this.root.classList.toggle('cut', over > 0); void this.root.offsetWidth; this.root.classList.add('up'); this.act_?.remove(); this.act_ = null; if (btn) { this.act_ = this.c.el('button', { className: 'b', textContent: btn[0], onclick: () => { this.hush(); btn[1](); } }); this.root.append(this.act_); } this.line = { k, q, i: -1, t: 0, hold: max(hold, stay), then, n: this.play(q) }; this.step(0); return true;
  }
  hush(now) { if (!this.root) return; this.id = (this.id ?? 0) + 1; this.stop(); this.line = null; this.act_?.remove(); this.act_ = null; this.root.classList.remove('up'); this.cap.classList.remove('on'); this.c.snd?.duck?.(1); if (now) { this.root.remove(); this.root = null; this.cast = {}; this.f = null; } }
  step(dt) {
    const L = this.line, f = this.f; if (!L) { if (f && this.root && (this.rest = (this.rest ?? 0) + dt) < 0.5) f.step(dt); return; } this.rest = 0; const C = this.C; L.t = L.n && this.src === L.n ? max(L.t, C.currentTime - (C.outputLatency || 0) - L.n.t0) : L.t + dt; while (L.i + 1 < L.q.c.length && L.t >= L.q.c[L.i + 1][0]) { const [p, m] = L.q.play[++L.i] ?? L.q.play.at(-1); f.pose = p; f.mood = m; this.cap.textContent = L.q.c[L.i][1]; this.cap.classList.add('on'); }
    // the mouth goes with the voice, or, as long as nothing is heard, with what there is to read
    const say = L.t < L.q.d; f.say = !say ? 0 : L.n ? (+(L.q.e[floor(L.t * Q)] ?? 0)) / 9 : (() => { const a = L.q.c[L.i], u = L.t - a[0], T = 0.12 + a[1].length * 0.052; return u < T ? clamp(0.45 + 0.55 * sin(u * 21) * sin(u * 8.3 + 1), 0, 1) : 0; })(); const w = this.c.cam.where?.(this.c.sim.st.p, this.c.sim); f.look = w ? [clamp((w[0] - (this.root.classList.contains('right') ? 0.85 : 0.15)) * (this.root.classList.contains('right') ? -2 : 2), -1, 1), clamp((w[1] - 0.8) * 2, -1, 1)] : [0.5, -0.2]; f.step(min(dt, 0.2)); if (f.mood === 'shock' && L.t > L.q.c[L.i][0] + 0.8) f.mood = 'nervous';
    if (L.t > L.q.d + L.hold) { const g = L.then; this.hush(); g?.(); }
  }
}
