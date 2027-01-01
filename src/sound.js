// Sound. Everything heard was made by tools/sounds.py, out of bubbles, noise and a throat or two; here it is put where it belongs. There are two kinds of
// source, in the air and in the water, and an ear that is in one or the other: what is on the far side of the surface or the glass comes through dull and
// faint. Beds of sound follow the water that is really moving, single sounds come from where they happen, late if they are far off, and the hall answers.
import { DIM } from './dim.js';
import { RS } from './sim.js';
const { A, H, RIM, GT, BASE } = DIM, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, any = a => a[Math.random() * a.length | 0];
const BEDS = { lap: ['air', 2], wash: ['air', 2], patter: ['air', 2], pour: ['air', 1], hall: ['air', 2], deep: ['sea', 2], shrimp: ['sea', 2], fizz: ['sea', 1] };

// how many takes of each, and how many seconds long
const BANG = { burst: [3, 2.8], crackle: [2, 1.7], lift: [2, 0.7], whistle: [1, 1.5] };
const blast = {
  burst(d, R, i, r) { let a = 0, b = 0, c = 0, ph = 0, roll = 1, to = 1; for (let j = 0; j < d.length; j++) { const t = j / R, w = r() * 2 - 1, f = 90 + (1900 - 400 * i) * Math.exp(-t / 0.045) + 260 * Math.exp(-t / 0.5), k = 1 - Math.exp(-6.2832 * f / R); a += (w - a) * k; b += (a - b) * k; c += (b - c) * 0.004; if (j % 900 === 0) to = 0.45 + 1.1 * r(); roll += (to - roll) * 0.0012; ph += 6.2832 * (36 + 70 * Math.exp(-t / 0.07)) / R; const e = 1.0 * Math.exp(-t / 0.10) + 0.42 * Math.exp(-t / 0.75) * roll; d[j] = Math.tanh(3.2 * ((b - c) * e * 2.1 + 0.55 * Math.sin(ph) * Math.exp(-t / 0.22)) + 0.5 * w * Math.exp(-t / 0.006)) * Math.min(1, j / 12); } },
  crackle(d, R, i, r) { d.fill(0); for (let n = 0; n < 120; n++) { const at = (0.02 + 1.35 * r() ** 0.8) * R | 0, g = 0.25 + 0.75 * r() ** 2, m = R * (0.0012 + 0.003 * r()), hi = 0.35 + 0.5 * r(); let l = 0; for (let j = 0; j < m * 7 && at + j < d.length; j++) { const w = r() * 2 - 1; l += (w - l) * hi; d[at + j] += g * (w - 0.7 * l) * Math.exp(-j / m); } } },
  lift(d, R, i, r) { let a = 0, ph = 0; for (let j = 0; j < d.length; j++) { const t = j / R, w = r() * 2 - 1; a += (w - a) * (0.03 + 0.12 * Math.exp(-t / 0.03)); ph += 6.2832 * (58 + 95 * Math.exp(-t / 0.035)) / R; d[j] = Math.tanh(2 * (Math.sin(ph) * Math.exp(-t / (0.085 + 0.02 * i)) + a * 1.6 * Math.exp(-t / 0.10))) * Math.min(1, j / 20); } },
  whistle(d, R, i, r) { let ph = 0, a = 0; for (let j = 0; j < d.length; j++) { const t = j / R, w = r() * 2 - 1, f = 2350 - 620 * t + 24 * Math.sin(t * 60) + 90 * a; a += (w - a) * 0.02; ph += 6.2832 * f / R; d[j] = (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.06 * w) * Math.min(1, t / 0.12) * Math.exp(-Math.max(0, t - 0.7) / 0.28) * (0.8 + 0.2 * Math.sin(t * 190)); } },
};

export class Sound {
  constructor(base = 'assets') { this.on = false; this.base = base; this.bed = null; this.ear = { p: [0, 30, 160], r: [1, 0, 0], under: false }; this.ends = []; this.clock = -1; this.still = 0; this.built = 0; this.t = 0; this.fz = 0; this.fall = 0; this.side = 0; this.was = null; }
  // fetched once everything else is there, so that the first click finds it ready
  fetch() { return this.raw ??= Promise.all([fetch(`${this.base}/sounds.json`).then(r => r.json()), fetch(`${this.base}/sounds.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })]).catch(e => { console.warn('no sound', e); this.raw = null; }); }
  start() {
    this.watch ??= setInterval(() => this.tend(), 600); if (this.cx) { this.wakeUp(); return; } if (navigator.audioSession) navigator.audioSession.type = 'ambient';          // on an iPhone: along with whatever else is playing, and quiet when the phone is
    const C = this.cx = new (window.AudioContext || window.webkitAudioContext)(this.thrift ? { latencyHint: 'playback' } : {}), G = v => { const g = C.createGain(); g.gain.value = v; return g; }, F = (type, f) => { const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; return b; };
    this.out = G(0); const lim = C.createDynamicsCompressor(); lim.threshold.value = -13; lim.knee.value = 10; lim.ratio.value = 6; lim.attack.value = 0.004; lim.release.value = 0.22; this.out.connect(lim); lim.connect(C.destination);
    // the hall: it takes a moment to answer, and takes its time. High notes die first
    const sr = C.sampleRate, T = this.thrift ? 1.9 : 3.6, n = sr * T | 0, ir = C.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0, e = 0; for (let i = 0; i < n; i++) { const t = i / n, k = 0.55 - 0.47 * Math.sqrt(t); l += (Math.random() * 2 - 1 - l) * k; d[i] = l * Math.exp(-6.2 * t) * Math.min(1, i / (sr * 0.05)) / Math.sqrt(k); e += d[i] * d[i]; } e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= e; }
    const room = C.createConvolver(); room.normalize = false; room.buffer = ir; const late = C.createDelay(0.3); late.delayTime.value = 0.085; const back = this.back = G(0.5); room.connect(back); back.connect(this.out); late.connect(room);
    this.bus = {}; for (const [k, dull] of [['air', 430], ['sea', 340]]) { const b = this.bus[k] = { in: G(k === 'sea' && this.thrift ? 1.5 : 1), clear: G(k === 'air' ? 1 : 0), dull: G(0), lp: F('lowpass', dull), wet: G(k === 'air' ? 0.30 : 0.16) }; b.in.connect(b.clear); b.clear.connect(this.out); b.in.connect(b.lp); b.lp.connect(b.dull); b.dull.connect(this.out); b.clear.connect(b.wet); b.wet.connect(late); }
    if (this.buf) { this.beds(); return; } this.fetch()?.then(async got => { if (!got) return; const [map, mp3] = got, buf = await new Promise((ok, no) => { const p = C.decodeAudioData(mp3.slice(0), ok, no); p?.catch?.(no); }); const d = buf.getChannelData(0); let i = 0; const m = Math.min(d.length, buf.sampleRate * 0.4); let top = 0; for (let j = 0; j < m; j++) if (Math.abs(d[j]) > top) { top = Math.abs(d[j]); i = j; } this.lag = i / buf.sampleRate - map.mark; this.map = map; this.buf = buf; if (C === this.cx) this.beds(); this.second(); }).catch(e => console.warn('no sound', e));          // a click at the very start says how much silence the packing has added
  }
  // the second lot, which nobody needs in the first minute: iron, orcas, bulls, people. In the map the third number says that a sound lies there
  second() {
    this.raw2 ??= Promise.all([fetch(`${this.base}/sounds2.json`).then(r => r.json()), fetch(`${this.base}/sounds2.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })]).then(async ([map, mp3]) => { const buf = await new Promise((ok, no) => { const p = this.cx.decodeAudioData(mp3, ok, no); p?.catch?.(no); }), d = buf.getChannelData(0), m = Math.min(d.length, buf.sampleRate * 0.4); let i = 0, top = 0; for (let j = 0; j < m; j++) if (Math.abs(d[j]) > top) { top = Math.abs(d[j]); i = j; } this.lag2 = i / buf.sampleRate - map.mark; this.buf2 = buf; for (const k in map.once) this.map.once[k] = map.once[k].map(q => [...q, 1]); this.map.more = map.loops; }).catch(e => { console.warn('no more sound', e); this.raw2 = null; });
  }
  // something that goes on for as long as somebody asks for it each frame: an engine, a rotor. v: how loud where it is; p, far: as in shot()
  hum(k, v, { p = null, far = 30, rate = 1, sea = true } = {}) { const M = this.map?.more?.[k]; if (!this.on || !M || !this.bed || this.cx.state !== 'running') return; const C = this.cx, E = this.ear; if (p) v /= 1 + (hyp(p[0] - E.p[0], p[1] - E.p[1], p[2] - E.p[2]) / far) ** 1.3; let h = (this.hums ??= {})[k]; if (h && h.cx !== C) h = null; if (!h) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = this.buf2; s.loop = true; s.loopStart = M[0] + this.lag2; s.loopEnd = M[1] + this.lag2; g.gain.value = 0; s.connect(g); g.connect(this.bus[sea ? 'sea' : 'air'].in); s.start(0, M[0] + this.lag2 + 0.01); h = this.hums[k] = { s, g, cx: C }; } h.at = C.currentTime; h.g.gain.setTargetAtTime(v, C.currentTime, 0.15); h.s.playbackRate.setTargetAtTime(rate, C.currentTime, 0.2); }
  hush() { const H = this.hums; if (H && this.cx) for (const k in H) if (H[k] && this.cx.currentTime - H[k].at > 0.4) { const h = H[k]; h.g.gain.setTargetAtTime(0, this.cx.currentTime, 0.2); if (this.cx.currentTime - h.at > 2) { try { h.s.stop(); } catch { /* it has stopped already */ } h.g.disconnect(); delete H[k]; } } }
  beds() {
    setTimeout(() => this.cast(), 900);
    const C = this.cx; this.bed = {}; for (const k in BEDS) { const [bus, two] = BEDS[k], [a, b] = this.map.loops[k], n = this.thrift ? 1 : two, all = this.bed[k] = { g: C.createGain(), s: [], v: 0 }; all.g.gain.value = 0; all.g.connect(this.bus[bus].in);
      for (let i = 0; i < n; i++) { const s = C.createBufferSource(); s.buffer = this.buf; s.loop = true; s.loopStart = a + this.lag; s.loopEnd = b + this.lag; s.rate = i ? 0.93 : 1; s.playbackRate.value = s.rate; if (n > 1 && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = i ? 0.8 : -0.8; s.connect(p); p.connect(all.g); } else s.connect(all.g); s.start(0, a + this.lag + (b - a) * (i ? 0.5 : 0) + 0.01); all.s.push(s); } }
  }
  set(on) { this.on = on; if (on) this.start(); this.level(); }
  level() { if (this.cx) this.out.gain.setTargetAtTime(this.on ? 0.85 : 0, this.cx.currentTime, 0.15); }
  // the tank holds its breath a little while somebody speaks. k: how loud it stays
  // a telephone of the old kind: two bells and a little hammer that goes from one to the other, twice. Worked out, not recorded
  phone(v = 0.20) {
    const C = this.cx; if (!C || !this.on || C.state !== 'running') return; if (this.bell_?.C !== C) { const R = 24000, T = 2.6, n = R * T | 0, B = C.createBuffer(1, n, R), d = B.getChannelData(0), F = [[1046, 2510, 4180, 5900], [1244, 2986, 4973, 7010]], W = [1, 0.55, 0.30, 0.12], K = [4.2, 7, 11, 18], e = [[0, 0, 0, 0], [0, 0, 0, 0]]; let hit = 0; for (let i = 0; i < n; i++) { const t = i / R; if (t >= hit / 21 && (t < 0.62 || t > 1.02 && t < 1.66)) { const q = e[hit % 2]; for (let j = 0; j < 4; j++) q[j] = q[j] * 0.45 + W[j] * (0.85 + 0.15 * Math.random()); hit++; } else if (t > 0.62 && t < 1.02) hit = Math.ceil(t * 21); let y = 0; for (let g = 0; g < 2; g++) for (let j = 0; j < 4; j++) { y += e[g][j] * Math.sin(6.283185 * F[g][j] * t + j); e[g][j] *= 1 - K[j] / R; } d[i] = y * 0.22; } this.bell_ = { C, B }; }
    const s = C.createBufferSource(), g = C.createGain(); s.buffer = this.bell_.B; g.gain.value = v; s.connect(g); g.connect(this.out); s.onended = () => g.disconnect(); s.start();
  }
  duck(k) { if (this.bus) for (const n of ['air', 'sea']) this.bus[n].in.gain.setTargetAtTime((n === 'sea' && this.thrift ? 1.5 : 1) * k, this.cx.currentTime, 0.25); }
  // ---------------- keeping it going ----------------
  // An iPhone takes the sound away for a call, another app, the control center or a pair of earphones, and does not always give it back: the context may say that
  // it is running while its clock stands still. So the clock is watched. When it stands, the context is woken, then stopped and started, and if that is no use
  // either, all of it is built again out of the same sounds.
  wakeUp() { if (this.cx && this.on && !document.hidden) try { this.cx.resume()?.catch?.(() => {}); } catch { /* the next look at the clock tries again */ } }
  kick() { const C = this.cx; let done = false; const go = () => { if (done || C !== this.cx) return; done = true; this.wakeUp(); }; try { C.suspend().then(go, go); } catch { go(); } setTimeout(go, 400); }
  tend() {
    const C = this.cx; if (!C || !this.on || document.hidden) { this.still = 0; return; } const t = C.currentTime, goes = C.state === 'running' && t > this.clock; this.clock = t; if (goes) { this.still = 0; if (t > 20) this.built = 0; return; }
    const n = ++this.still; if (n === 2 || n === 4) C.state === 'running' ? this.kick() : this.wakeUp(); else if (n === 6) this.kick(); else if (n === 9 && this.built < 3 && C.state === 'running') this.anew(); else if (n > 6 && n % 5 === 0) C.state === 'running' ? this.kick() : this.wakeUp();
  }
  anew() { const old = this.cx; this.built++; this.cx = this.bed = null; this.ends = []; this.clock = -1; this.still = 0; this.start(); this.level(); this.wakeUp(); setTimeout(() => { try { old.close()?.catch?.(() => {}); } catch { /* it was gone already */ } }, 800); }
  // the app is in front again (it says so itself: the page cannot tell), or the page is in sight again. What the context says of itself then is not to be trusted. lost: iOS has dropped all sound there was
  again(lost) { if (!this.cx || !this.on) return; this.built = 0; this.still = 0; this.clock = -1; if (lost) this.anew(); else this.kick(); }
  // ---------------- one sound ----------------
  // k: which; p: where, in the tank's own frame; far: how many meters off it is half as loud; v: how loud; rate: higher or lower. Both: heard in the water and in the air
  shot(k, { p = null, far = 12, v = 1, rate = 1, sea = false, at = 0, take = null, top = 0 } = {}) {
    if (!this.on || !this.buf || this.cx.state !== 'running' || this.ends.length > 22 && (this.ends = this.ends.filter(t => t > this.cx.currentTime)).length > 22) return; const C = this.cx, E = this.ear, list = k === 'clang' ? this.cast() : k in BANG ? this.keg(k) : this.map.once[k]; if (!list) return; const [a, l, two] = take === null ? any(list) : list[take % list.length]; let g = v, pan = 0, d = 0;
    if (p) { const q = [p[0] - E.p[0], p[1] - E.p[1], p[2] - E.p[2]]; d = hyp(...q); g /= 1 + (d / far) ** 1.3; pan = clamp((q[0] * E.r[0] + q[1] * E.r[1] + q[2] * E.r[2]) / Math.max(d, 1.5), -1, 1) * (E.under ? 0.5 : 0.85); at += Math.min(0.5, d / (sea ? 1480 : 343)); } if (!(g * (sea === E.under ? 1 : 0.2) > 0.012)) return;
    const s = C.createBufferSource(), G = C.createGain(); s.buffer = two === 3 ? this.powder : two === 2 ? this.peal : two ? this.buf2 : this.buf; s.playbackRate.value = rate * this.slow ** 0.7; G.gain.value = g; let o = s; o.connect(G); o = G; if (d > 45 || top) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(14000 * Math.exp(-d / 120) + 900, top || 2e4); o.connect(f); o = f; } if (C.createStereoPanner && Math.abs(pan) > 0.03) { const P = C.createStereoPanner(); P.pan.value = pan; o.connect(P); o = P; } o.connect(this.bus[sea ? 'sea' : 'air'].in); this.ends.push(C.currentTime + at + l / s.playbackRate.value); s.onended = () => o.disconnect(); s.start(C.currentTime + at, a + (two > 1 ? 0 : two ? this.lag2 : this.lag), l);
  }
  // The bell of the buoy, worked out and not recorded: a thick bell of some sixty centimeters. Its tones do not sit where a church bell's do, two and two of them lie so close together that they
  // beat, and the higher ones are gone first. Four takes, because four clappers strike it in four places, one after the other, so that no frame has to wait for it
  cast(k = 0) {
    if (this.casts || !this.cx || k !== (this.poured ?? 0)) return this.casts; this.poured = k + 1; const R = 22050, T = 3.4, n = R * T | 0, F = 508, P = [[0.504, 0.42, 1.9], [1, 1, 1.45], [1.008, 0.55, 1.35], [1.21, 0.80, 1.25], [1.216, 0.35, 1.2], [1.52, 0.30, 0.75], [2.02, 0.72, 0.85], [2.034, 0.40, 0.8], [2.63, 0.38, 0.45], [3.05, 0.42, 0.40], [4.21, 0.34, 0.26], [5.47, 0.25, 0.17], [6.93, 0.18, 0.10], [8.6, 0.12, 0.06]], B = this.peal ??= this.cx.createBuffer(1, n * 4, R), D = B.getChannelData(0).subarray(k * n, k * n + n);
    for (const [f, a, t] of P) { const w = 6.28318531 * F * f / R, q = f * 10 | 0, g = a * (0.7 + 0.3 * Math.cos(k * 1.5708 * (q % 4 + 1) + q)), p = q * 2.4, r = Math.exp(-1 / (t * R)), c = 2 * r * Math.cos(w), d = r * r, m = Math.min(n, 7.6 * t * R | 0); let y = g * Math.sin(p), z = g / r * Math.sin(p - w); for (let j = 0; j < m; j++) { D[j] += j < 26 ? y * j / 26 : y; const x = c * y - d * z; z = y; y = x; } }
    let l = 0, top = 0; for (let j = 0; j < R * 0.03; j++) { const x = Math.random() * 2 - 1; l += (x - l) * 0.6; D[j] += 0.9 * (x - l) * Math.exp(-j / R / 0.004); } for (let j = 0; j < n; j++) { D[j] *= Math.min(1, (n - j) / (R * 0.25)); top = Math.max(top, Math.abs(D[j])); } for (let j = 0; j < n; j++) D[j] *= 0.8 / top;
    if (k < 3) { setTimeout(() => this.cast(k + 1), 260); return null; } return this.casts = [0, 1, 2, 3].map(k => [k * T, T, 2]);
  }
  slow = 1;
  // Fireworks, worked out like the bell, when the first of them goes up: a shell leaving its tube, or whistling as it climbs; the burst, a crack with a long boom rolling out behind it; and the
  // kind that ends in crackling. A phone cannot play the lowest part, so there is something of it higher up as well
  keg(k) {
    const R = 22050; if (!this.powder) { let n = 0; for (const b in BANG) n += BANG[b][0] * BANG[b][1]; this.powder = this.cx.createBuffer(1, n * R | 0, R); this.shells = {}; this.packed = 0; } if (this.shells[k]) return this.shells[k]; if (this.packing) return null; this.packing = true;
    setTimeout(() => { let at = 0; for (const b in BANG) { if (b === k) break; at += BANG[b][0] * BANG[b][1]; } const [many, T] = BANG[k], D = this.powder.getChannelData(0), n = T * R | 0, r = Math.random, L = []; for (let i = 0; i < many; i++) { const o = (at + i * T) * R | 0, d = D.subarray(o, o + n - 1); blast[k](d, R, i, r); let top = 0; for (let j = 0; j < d.length; j++) { d[j] *= Math.min(1, (d.length - j) / (R * 0.2)); top = Math.max(top, Math.abs(d[j])); } for (let j = 0; j < d.length; j++) d[j] *= 0.85 / top; L.push([at + i * T, T - 0.02, 3]); } this.shells[k] = L; this.packing = false; }, 0); return null;
  }
  // ---------------- what is always there ----------------
  step(dt, sim, life, ear) {
    if (this.hums) this.hush();
    this.slow = clamp(sim.rate, 0.2, 1.4); if (ear) this.ear = ear; const E = this.ear; if (!this.on || !this.bed) { this.was = E.under; return; } if (this.was !== null && this.was !== E.under) this.shot(E.under ? 'under' : 'over', { v: 0.8, sea: E.under }); this.was = E.under;
    this.push(sim); this.tail(sim, E); this.fz *= Math.exp(-dt * 0.9); { const L = sim.sl.lost; this.fall += ((L - (this.lost ?? L)) / Math.max(dt, 1e-3) - this.fall) * Math.min(1, dt * 3); this.lost = L; } if ((this.t -= dt) > 0) return; this.t = 0.05;
    const V = sim.sl.V, t = this.cx.currentTime, k = (q, v, c = 0.12) => q.setTargetAtTime(v, t, c), [x, y, z] = E.p, out = max(Math.abs(x), Math.abs(z)) - A - GT, bed = (n, v, c) => { const b = this.bed[n]; if (Math.abs(v - b.v) < 0.003 && v !== 0 || v === b.v) return; b.v = v; k(b.g.gain, v, c); }; let e = 0; for (let i = 0; i < V.length; i += 7) e += Math.abs(V[i]); e /= V.length / 7 * RS;
    // how far to the water, to the side of the tank, to the reef
    const top = hyp(max(0, max(Math.abs(x), Math.abs(z)) - A), y > 0 ? y : y * 0.6), near = 1 / (1 + (top / 24) ** 1.5), side = 1 / (1 + (max(0, out) / 16) ** 1.5) * (y < RIM && y > -H - BASE ? 1 : 0.4), surf = life.loud || 0, reef = hyp(x + 14, (y + 48) * 0.8, z - 2), q = this.slow ** 0.6;
    bed('lap', (0.85 * (1 - ss(0.5, 1.8, e)) + 0.25) * near); bed('wash', (0.05 + 1.15 * ss(0.12, 2.4, e) + min(0.7, surf * 0.10)) / (1 + (top / 70) ** 1.4)); bed('patter', min(1, (life.live || 0) / 5200) ** 0.8 * 1.1 / (1 + (top / 40) ** 1.4)); bed('pour', min(1.2, (max(0, this.fall) / 14) ** 0.6) / (1 + (max(0, out - 6) / 60) ** 1.4)); bed('hall', E.under ? 0.12 : 0.35 + 0.45 * (1 - near));
    bed('deep', this.thrift ? 0.55 : 0.38); bed('shrimp', (this.thrift ? 0.36 : 0.14) + (1.0 + 0.5 * (life.eco?.dark || 0)) / (1 + (reef / 30) ** 2)); bed('fizz', min(0.9, this.fz * 0.02 + surf * 0.05)); for (const n in this.bed) for (const s of this.bed[n].s) { const r = s.rate * q; if (Math.abs(s.playbackRate.value - r) > 0.004) k(s.playbackRate, r, 0.1); }
    const { air, sea } = this.bus; k(air.clear.gain, E.under ? 0 : 1, 0.05); k(air.dull.gain, E.under ? 0.16 : 0, 0.05); k(sea.clear.gain, E.under ? 1 : 0, 0.05); k(sea.dull.gain, E.under ? 0 : out > 0 ? 0.55 * side : 0.10 + 0.25 * near, 0.08); k(this.back.gain, E.under ? 0.35 : 0.6, 0.2);
  }
  // each stroke of her tail pushes water, and close by that can be felt more than heard
  tail(sim, E) { const w = sim.b.dphi[10], s = Math.sign(w); if (s === this.side || Math.abs(w) < 0.2) return; this.side = s; const p = sim.st.p; if (p[1] > 0.4) return; const v = this.pushed || 0; this.pushed = 0; if (v > 0.25) this.shot('swish', { p, far: 5 + sim.P.TL, v: min(0.9, v * v * 0.030), rate: clamp(1.25 * (4 / sim.P.TL) ** 0.35 * (0.7 + 0.16 * v), 0.5, 2.2), sea: true }); }
  push(sim) { this.pushed = max(this.pushed || 0, Math.abs(sim.b.dphi[10]) * sim.P.TL * 0.4); }
  // ---------------- what happens ----------------
  happen(e, sim) {
    const p = e.p ?? sim.st.p, S = (k, o) => this.shot(k, { p, ...o }), both = (k, o, j = k, q = {}) => { S(k, o); S(j, { ...o, sea: true, ...q }); }, T = sim.P.TL, big = clamp((T / 4) ** 0.8, 0.35, 1.25);
    switch (e.k) {
      case 'leap': both('leap', { far: 60, v: 0.9 * big, rate: 1 / big ** 0.3 }, 'bubbles', { v: 0.5 }); this.fz += 30; break;
      case 'firework': { const E = this.ear.p, at = e.wait, q = e.dir.map((v, i) => E[i] + v * 30), k = e.what === 'lift' && Math.random() < 0.22 ? 'whistle' : e.what; this.shot(k, { p: q, far: 1e4, v: e.v * (k === 'whistle' ? 0.12 : k === 'lift' ? 0.6 : 0.62), at, rate: k === 'burst' ? 0.75 + 0.4 * Math.random() : 0.9 + 0.2 * Math.random(), top: k === 'crackle' || k === 'whistle' ? 5200 : 0 }); break; }
      case 'landed_': both('boom', { far: 60, v: 0.9, rate: 1.5 }); S('bonk', { far: 30, v: 1, sea: true, rate: 0.5 }); break;
      case 'landed': both('breach', { far: 75, v: big, rate: 1 / big ** 0.4 }, 'boom', {}); this.fz += 60; break;
      case 'strike': both('splash', { far: 45, v: 0.9, rate: 0.85 }); if (e.hit || e.decoy) S('bite', { far: 25, v: 0.9, sea: true, take: 2 }); break;
      case 'bait': S('bite', { far: 18, v: 0.8, sea: true, take: 1 }); both('plop', { far: 18, v: 0.7 }); break;
      case 'got': S('bite', { far: 12, v: 0.75, sea: true, take: 0, rate: clamp((4 / T) ** 0.35, 0.8, 1.5) }); S('bubbles', { far: 9, v: 0.4, sea: true }); break;
      case 'snatched': S('bite', { far: 14, v: 0.8, sea: true, take: 0 }); if (p[1] > -1.5) both('plop', { far: 20, v: 0.8 }); break;
      case 'plop': { const m = Math.cbrt(max(0.02, e.kg ?? 0.3)), w = clamp(Math.abs(e.v ?? 2) / 4, 0.3, 1.4); if ((e.kg ?? 0) > 12) both('splash', { far: 34, v: clamp(0.35 + 0.12 * m, 0.4, 1) * w, rate: clamp(3.2 / m, 0.8, 1.25) }); else both('plop', { far: 14, v: clamp(0.30 + 0.28 * m, 0.25, 1) * w, rate: clamp(1.18 - 0.16 * m, 0.7, 1.3) }); if ((e.kg ?? 0) > 0.2) S('bubbles', { far: 8, v: 0.45, sea: true, at: 0.08 }); this.fz += 5 * m; break; }
      case 'pour': both('splash', { far: 22, v: 0.55, rate: 0.95 }); break;
      case 'crack': S('crack', { far: 5, v: 0.8, sea: true }); break;
      case 'lunge': this.shot('tap', { v: 1, rate: 0.62 }); S('bite', { far: 30, v: 1, sea: true, take: 2 }); S('boom', { far: 34, v: 0.5, sea: true, rate: 1.7 }); S('bubbles', { far: 20, v: 0.7, sea: true }); this.fz += 30; break;
      case 'thump': S('thump', { far: 2.2, v: 0.5, sea: true, rate: 0.95 + 0.1 * Math.random() }); break;
      case 'gull': S(e.sharp ? 'kek' : e.long ? 'mew' : 'yelp', { far: 26, v: 0.55 * (e.v ?? 1), rate: 0.94 + 0.13 * (e.seed ?? 0.5) }); break;
      case 'flap': S('flap', { far: 5, v: 0.5 * (e.v ?? 1), rate: 0.95 + 0.12 * Math.random() }); break;
      case 'bark': S(e.pup ? 'bleat' : 'bark', { far: 24, v: 0.5 * (e.v ?? 1), rate: e.rate ?? 1 }); break;
      case 'puff': S('puff', { far: 8, v: 0.45 * (e.v ?? 1), rate: e.rate ?? 1 }); break;
      case 'tap': this.shot('tap', { v: 0.9 }); this.shot('tap', { v: 0.7, sea: true, rate: 0.9 }); break;
      case 'ring': this.shot('bell', { p, far: 70, v: 0.75 * clamp(e.v ?? 1, 0.25, 1.2), sea: true, rate: 0.995 + 0.01 * Math.random() }); if (!this.ear.under) this.shot('bell', { p, far: 50, v: 0.22 * clamp(e.v ?? 1, 0.25, 1.2) }); break;
      case 'clang': S('clang', { far: 46, v: 0.95 * e.v, rate: 0.997 + 0.006 * Math.random(), take: e.i ?? 0, top: 900 + 9000 * e.v }); S('bonk', { far: 15, v: 0.30 * e.v, sea: true, rate: 1.25 }); if (e.v > 0.2) S('clang', { far: 9, v: 0.35 * e.v, sea: true, rate: 0.998, take: e.i ?? 0, top: 520 }); break;
      case 'chain': S('clack', { far: 16, v: 0.55 * e.v, sea: true, rate: 0.62 + 0.1 * Math.random() }); S('clink', { far: 13, v: 0.4 * e.v, sea: true, rate: 0.55, at: 0.09 }); break;
      case 'bonk': if (e.thing === 'barrel') { both('drum', { far: 18, v: clamp(e.v / 2, 0.2, 0.9), rate: clamp(1.25 - 0.1 * T, 0.7, 1.15) }); break; } if (e.thing === 'crate') { both('clack', { far: 16, v: clamp(e.v / 2, 0.2, 0.9), rate: 0.5 }); break; } S('bonk', { far: 12, v: clamp(e.v / 2, 0.15, 1), sea: true }); if (p[1] > -2) S('plop', { far: 12, v: 0.3 * clamp(e.v / 2, 0.2, 1) }); break;
      case 'creak': both('boards', { far: 18, v: 0.55 * clamp(e.v, 0.6, 1.4), take: Math.random() < 0.5 ? 0 : 1 }); break;
      case 'burst': both('boards', { far: 40, v: 1, take: 2 }); both('splash', { far: 34, v: clamp(0.35 + 0.2 * (e.v ?? 1), 0.4, 1), rate: 1.15 }); break;
      case 'smash': both('boards', { far: 36, v: 0.95, take: 2, rate: 1.08 }); both('splash', { far: 30, v: 0.8, rate: 1.1 }); break;
      case 'bang': both('boom', { far: 110, v: 1, rate: 2.7 }); both('clack', { far: 70, v: 1, rate: 0.5 }); break;
      case 'pop': both('splash', { far: 30, v: clamp(0.25 * e.v, 0.2, 0.9), rate: clamp(1.35 - 0.4 * (e.size ?? 0.5), 0.8, 1.4) }); if (e.thing === 'barrel') both('drum', { far: 20, v: clamp(0.2 * e.v, 0.15, 0.6), at: 0.05, rate: clamp(1.25 - 0.1 * T, 0.7, 1.15) }); S('bubbles', { far: 14, v: 0.5 }); break;
      case 'squeak': both(e.out ? 'squish' : 'squeak', { far: 14, v: 0.55 * (e.v ?? 1), rate: 0.95 + 0.1 * Math.random() }); break;
      case 'plip': S('plop', { far: 8, v: 0.22 * clamp(e.v, 0.4, 2), rate: 1.45 }); break;
      case 'clink': S('clink', { far: 10, v: 0.5 }); break;
      case 'uncork': this.shot('cork', { v: 0.8 }); break;
      case 'grip': S('bite', { far: 12, v: 0.45, sea: true, take: 0, rate: 0.95 }); break;
      case 'rammed': both('boom', { far: 45, v: 0.55 * e.v, rate: 1.8 }); S('bonk', { far: 30, v: 0.8 * e.v, sea: true, rate: 0.55 }); break;
      case 'clank': S('clack', { far: 26, v: 1, sea: true, rate: 0.62 }); S('bonk', { far: 22, v: 0.7, sea: true, rate: 0.7 }); break;
      case 'kill': S('bite', { far: 26, v: 1, sea: true, take: 2 }); S('squelch', { far: 18, v: clamp(0.25 + 0.12 * Math.cbrt(e.kg), 0.3, 0.8), sea: true }); if (p[1] > -1) both('splash', { far: 30, v: 0.7 }); break;
      case 'maul': S('bite', { far: 40, v: 1, sea: true, take: 2 }); both('squelch', { far: 26, v: 0.9, rate: 0.85 }); break;
      case 'gash': S('bite', { far: 22, v: 0.9, sea: true, take: 1 }); break;
      case 'whip': S('boom', { far: 26, v: 0.35, sea: true, rate: 2.2 }); break;
      case 'tail': S('bonk', { far: 34, v: 1, sea: true, rate: 0.75 }); S('boom', { far: 40, v: 0.9, sea: true, rate: 1.3 }); break;
      case 'gulp': S('boom', { far: 40, v: 1, sea: true, rate: 0.8 }); this.shot('squelch', { p, far: 60, v: 0.9, sea: true, rate: 0.7, at: 0.1 }); break;
      case 'butt': S('boom', { far: 30, v: 0.8, sea: true, rate: 1.5 }); S('bonk', { far: 24, v: 0.8, sea: true, rate: 0.6 }); break;
      case 'pengbite': S('squeak', { far: 24, v: 0.9, sea: true, rate: 0.7 }); break;
      case 'clack': S('clack', { far: 16, v: 0.7 * (e.v ?? 1), sea: true }); break;
      case 'lit': S('clack', { far: 9, v: 0.18, sea: true, rate: 0.72 }); break;
      case 'ice': S('ice', { far: 14, v: 0.8, sea: true }); break;
      case 'snap': S('bite', { far: 10, v: 0.4, sea: true, take: 0, rate: 1.2 }); break;
      case 'crash': both('breach', { far: 95, v: 1.25, rate: 0.72 }, 'boom', {}); this.fz += 60; break;
      case 'tore': S('bite', { far: 20, v: 0.9, sea: true, take: 2, rate: 0.85 }); S('bubbles', { far: 12, v: 0.4, sea: true }); break;
      case 'latch': S('bite', { far: 20, v: 0.8, sea: true, take: 1 }); break;
      case 'mouth': S('bite', { far: 14, v: 0.35, sea: true, take: 0, rate: 0.9 }); break;
      case 'saw': S('bite', { far: 16, v: 0.42, sea: true, rate: 0.72 }); break;
      case 'spits': S('bubbles', { far: 9, v: 0.5, sea: true }); break;
      case 'groan': S('groan', { far: e.far ?? 30, v: 0.8 * (e.v ?? 1), sea: true, rate: e.rate ?? 1 }); break;
      case 'knock': S('knock', { far: 26, v: 0.85 * (e.v ?? 1), sea: true, take: e.take ?? null }); break;
      case 'orca': S(e.look ? 'look' : 'orca', { far: e.far ?? 60, v: 0.7 * (e.v ?? 1), sea: true, rate: e.rate ?? 1 }); break;
      case 'roar': both('roar', { far: 60, v: 0.9 * (e.v ?? 1), rate: e.rate ?? 1 }); break;
      case 'heart': S('heart', { far: e.far ?? 7, v: 0.8 * (e.v ?? 1), sea: true, rate: e.rate ?? 1 }); break;
      case 'yell': both('yell', { far: 48, v: 0.8 * (e.v ?? 1), rate: e.rate ?? 1, take: e.take ?? null }); break;
      case 'horn': both('horn', { far: 120, v: 0.7 * (e.v ?? 1) }); break;
      case 'shutter': this.shot('shutter', { v: 0.5 * (e.v ?? 1) }); this.shot('shutter', { v: 0.4 * (e.v ?? 1), sea: true }); break;
      case 'winch': both('winch', { far: 30, v: 0.6 * (e.v ?? 1), rate: e.rate ?? 1 }); break;
      case 'squelch': S('squelch', { far: 18, v: 0.8 * (e.v ?? 1), sea: true, rate: e.rate ?? 1 }); break;
    }
  }
}
const max = Math.max, min = Math.min;
