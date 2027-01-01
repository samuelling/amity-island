// A camera you leave in the tank with a piece of bait in front of it, and what is on it when you come back. It goes off by itself when something moves, but only while nobody is looking. What it
// has caught follows from when and where it stood, what hung there, and one number drawn when it was put out, so the pictures need not be kept: darkroom.js takes them again whenever they are wanted.
import { LID } from './buoy.js';
import { BOWL } from './rock.js';
import { GATE } from './guests.js';
import { sunAt, moonAt } from './hour.js';
const HOUR = 36e5, { floor, min, max, sin, cos, PI } = Math, TAU = 2 * PI, clamp = (x, a, b) => x < a ? a : x > b ? b : x, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, hyp = Math.hypot, nrm = v => { const l = hyp(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
export const SPOTS = { bowl: { t: 'Reef hollow', in: 'in the hollow of the reef' }, gate: { t: 'Sea gate', in: 'at the sea gate' }, chain: { t: 'Under the buoy', in: 'under the buoy' }, raft: { t: 'The raft', in: 'on the raft' } };
export const BAITS = { mack: { t: 'Mackerel', a: 'a mackerel' }, squid: { t: 'Squid', a: 'a squid' }, sandwich: { t: 'Tuna sandwich', a: 'a tuna sandwich' }, none: { t: 'No bait', a: 'no bait' } };
// ---------------- who may come ----------------
// on: where, and how readily. bait: what draws it more, or less. her: only while she is at home. gate: comes in from the sea. dark: only at night. takes: and the bait goes with it. rare: once you have developed so many nights
export const CAST = {
  her_pass: { t: n => `${n}, going by`, her: 1, on: { bowl: 2.6, gate: 2.2, chain: 1.8 }, bait: { mack: 1.5, none: 0.8 } }, her_teeth: { t: n => `${n}, straight at it`, her: 1, on: { bowl: 1.2, gate: 1.2, chain: 1 }, bait: { mack: 2, squid: 1.4, none: 0.3 } }, her_eye: { t: n => `${n}, very close`, her: 1, on: { bowl: 1.2, gate: 1, chain: 1.3 } },
  her_tail: { t: n => `${n}, leaving`, her: 1, on: { bowl: 1.4, gate: 1.2, chain: 1 }, bait: { none: 0.4 }, takes: 1 }, her_raft: { t: n => `${n}, having a look`, her: 1, on: { raft: 2.2 }, bait: { mack: 1.6 } },
  horn: { t: 'Horn shark', on: { bowl: 2, chain: 1 }, bait: { squid: 1.7 } }, seven: { t: 'Sevengill shark', gate: 1, on: { bowl: 0.9, gate: 1.6, chain: 1.6 }, bait: { mack: 1.5, none: 0.4 } }, leop: { t: 'Leopard sharks', gate: 1, on: { bowl: 1.2, gate: 1 }, bait: { squid: 1.6 } },
  ray: { t: 'Bat ray', gate: 1, on: { bowl: 1.3, chain: 1.2, gate: 0.8 }, bait: { squid: 1.4 } }, turtle: { t: 'Green turtle', gate: 1, on: { bowl: 1.2, chain: 0.8 }, bait: { none: 1.8, sandwich: 1.3 } }, mola: { t: 'Ocean sunfish', gate: 1, on: { gate: 1.5, chain: 0.7 }, bait: { none: 1.4 } },
  jelly: { t: 'Sea nettles', gate: 1, on: { gate: 1.5, bowl: 0.6 }, bait: { none: 1.8 } }, octo: { t: 'Giant octopus', dark: 1, on: { bowl: 0.8, chain: 1.6 }, bait: { sandwich: 1.3, none: 0.6 }, takes: 1 }, squid: { t: 'Jumbo squid', gate: 1, dark: 1, on: { gate: 1.5, chain: 1.1 }, bait: { squid: 1.8 } },
  peng: { t: 'Penguin', gate: 1, on: { raft: 1.4, gate: 0.5 }, bait: { sandwich: 1.5 } }, fish: { t: 'Garibaldi', on: { bowl: 1.6, gate: 1 }, bait: { none: 1.7 } }, school: { t: 'Mackerel', on: { gate: 1.5, bowl: 0.8 }, bait: { mack: 1.4 } },
  seal: { t: 'A nose', on: { raft: 2, bowl: 1, gate: 0.8 }, bait: { mack: 1.4 } }, nap: { t: 'Seal, asleep', on: { raft: 1.4 }, bait: { none: 1.3 }, takes: 1 }, seal2: { t: 'Seal, with a clear conscience', on: { bowl: 1, gate: 1 }, bait: { none: 0 }, takes: 1 }, gull: { t: 'Gull', on: { raft: 2.2 }, bait: { mack: 1.5, none: 0 }, takes: 1 },
  diver: { t: 'A diver', on: { bowl: 0.7, gate: 0.9, chain: 0.7 }, bait: { sandwich: 2 }, takes: 1 }, behind: { t: 'A diver, and company', her: 1, on: { bowl: 0.6, gate: 0.8 }, bait: { sandwich: 2.2 } },
  mh1: { t: 'Miss Herring', dark: 1, on: { bowl: 0.8, raft: 1.2, gate: 0.5, chain: 0.5 } }, mh2: { t: 'Miss Herring, again', after: 'mh1', on: { bowl: 0.8, raft: 1.2, gate: 0.5, chain: 0.5 } }, mh3: { t: 'Miss Herring, and no sandwich', after: 'mh1', on: { bowl: 1.4, raft: 1.8, gate: 1, chain: 1 }, bait: { mack: 0, squid: 0, none: 0, sandwich: 1.6 }, takes: 1 },
  shoe: { t: 'A sandal', on: { bowl: 0.6, chain: 0.6, gate: 0.4 }, bait: { none: 0 }, takes: 1 }, cone: { t: 'A traffic cone', on: { bowl: 0.6, chain: 0.6, raft: 0.6 }, bait: { none: 0 }, takes: 1 },
  blur: { t: 'Too big for the picture', rare: 2, dark: 1, on: { chain: 0.40, gate: 0.25 } }, lid: { t: 'A light', rare: 3, dark: 1, on: { chain: 0.42 } } };
export const ALBUM = Object.keys(CAST), SOON = 1.75 * HOUR;
const night = t => sunAt(new Date(t)).alt < -4;
// how many pictures there are by now
export const count = (set, now) => { const h = (now - set.t) / HOUR; return now - set.t < SOON ? 0 : clamp(1 + floor((h + 1.2) / 3), 1, 5); };
// and what is on them. q: { have, her, gate, n, dry }. dry: how many nights there has been nobody new. The same night always gives the same pictures
export function roll(set, now, q) {
  const n = count(set, now), r = rng((set.seed | 0) % 2147483646 + 1); if (!n) return []; for (let i = 0; i < 6; i++) r(); const T = [], a = set.t + 0.3 * HOUR, b = max(a + 6e5, now - 0.1 * HOUR);
  for (let i = 0; i < n; i++) { let best = a, bs = -1; for (let j = 0; j < 7; j++) { const t = a + (b - a) * r(), d = min(...T.map(v => Math.abs(v - t)), HOUR) / HOUR, s = d * (night(t) ? 1.7 : 1); if (s > bs) { bs = s; best = t; } } T.push(best); } T.sort((x, y) => x - y);
  const had = new Set(), out = []; let bare = set.bait === 'none', fresh = 0, duds = 0; const ever = ALBUM.some(k => q.have[k]), dark = T.some(night);
  T.forEach((t, i) => {
    const N = night(t), last = i === n - 1; let k = null; if (!ever && last && n > 1 && (N || !dark)) k = N ? 'mh1' : null; else if (!ever && i === 0 && q.her) k = { raft: 'her_raft' }[set.spot] ?? 'her_eye'; const dud = !k && (ever || i > 0) && !(last && !fresh) && !duds && r() < 0.17; if (dud) duds++;
    if (!k && !dud) { const L = ALBUM.map(id => { const c = CAST[id]; let w = c.on[set.spot] ?? 0; if (!w || had.has(id) || c.her && !q.her || c.gate && !q.gate || c.dark && !N || c.after && !q.have[c.after] || c.rare && q.n < c.rare || !ever && c.rare || bare && c.takes) return [id, 0]; w *= c.bait?.[set.bait] ?? 1; if (!q.have[id]) w *= (c.rare ? 1.6 : 2.6) * (1 + 0.6 * (q.dry ?? 0)); if (id.startsWith('mh') && had.has('mh')) w = 0; return [id, w]; }), S = L.reduce((x, e) => x + e[1], 0); let u = r() * S; if (S > 0) for (const [id, w] of L) if ((u -= w) < 0) { k = id; break; } }
    if (k) { had.add(k); if (k.startsWith('mh')) had.add('mh'); if (!q.have[k]) fresh++; } const e = { k: k ?? (bare && set.bait !== 'none' ? 'gone' : 'none'), t: floor(t), spot: set.spot, bait: set.bait, seed: floor(r() * 2147483000) + 1 }; if (bare) e.bare = 1; out.push(e); if (k && CAST[k].takes) bare = true;
  }); return out;
}

// ---------------- where it stands ----------------
export const floor_ = (S, x, z) => { const H = 80, y = S.rock?.top?.(x, z) ?? -H; return y > -1.05 * H ? max(y, -H) : -H; };
// p: the lens. q: the bait. dry: up in the air. hung: from a line
export function place(S, k) {
  const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], up = [0, 1, 0]; if (k === 'gate') { const f = GATE.f, r = [-f[2], 0, f[0]], q = mad(GATE.at, f, 3.1); return { p: mad(mad(mad(q, f, 2.3), r, 1.35), up, 0.35), q: mad(q, up, -0.15), hung: true }; }
  if (k === 'chain') { const at = (a, d, h) => { const x = LID.at[0] + cos(a) * d, z = LID.at[1] + sin(a) * d; return [x, floor_(S, x, z) + h, z]; }; return { p: at(0.10, 4.3, 0.95), q: at(0.34, 1.75, 0.42) }; }
  if (k === 'raft') { const R = S.hunt.raft.p, y = R[1]; return { p: [R[0] - 1.35, y + 0.60, R[2] + 0.55], q: [R[0] - 3.15, y + 0.32, R[2] - 0.1], dry: true, deck: y, edge: R[0] - 4.1 }; }
  const x = BOWL.at[0], z = BOWL.at[1], q = [x - 0.2, floor_(S, x - 0.2, z) + 0.42, z], p = [x + 2.35, 0, z + 0.25]; p[1] = max(floor_(S, p[0], p[2]) + 0.58, q[1] + 0.05); return { p, q };
}

export class NightCam {
  constructor(care) { this.c = care; this.t = 0; this.pick = null; }
  // set: where it stands now and since when. have: the first and best of everybody who has been caught, by name. n: how many nights have been developed. was: what you chose last
  get s() { const E = this.c.eco; return E ? E.s.cam ??= { v: 1, set: null, have: {}, n: 0, was: null } : null; }
  get out() { return this.s?.set ?? null; } get waiting() { const s = this.out; return s ? count(s, Date.now()) : 0; } get found() { const h = this.s?.have ?? {}; return ALBUM.filter(k => h[k]).length; }
  // is there something to see
  get asks() { return this.waiting > 0 && !this.busy; }
  title(k) { const t = CAST[k]?.t; return typeof t === 'function' ? t(this.c.name) : t ?? (k === 'gone' ? 'The bait has gone' : 'Water'); }
  facts() { const c = this.c, s = this.s; return { have: s.have, her: !!c.pet && !c.dead && !c.journey.away, gate: !!c.eco.web.gate, n: s.n, dry: s.dry ?? 0 }; }
  // ---------------- out with it ----------------
  put(spot, bait) { const s = this.s, c = this.c; s.was = { spot, bait }; s.set = { t: Date.now(), spot, bait, seed: floor(Math.random() * 2147483000) + 1 }; this.told = false; this.stand(); c.save(); c.snd.happen({ k: 'bonk', v: 1.2, p: place(c.sim, spot).p }, c.sim); c.corner.say(s.n ? 'cam_set' : 'cam_set_1'); this.go(); }
  take() { const s = this.s; s.set = null; this.strip(); this.moor(); this.c.save(); }
  // the raft is in the tank as long as the camera stands on it, unless it is wanted for something else
  moor() { const c = this.c, h = c.sim.hunt, want = c.on && this.out?.spot === 'raft', free = !c.games.on && !c.seals && !c.hunted?.on && !c.sim.whale && !c.lapse; if (want && free && h.bare) { h.strip(true); h.bare = false; h.later = 1e9; this.mine = true; } else if (!want && this.mine) { this.mine = false; if (free && !h.bare) h.strip(true); } }
  go() { const c = this.c, k = this.out?.spot; if (!k) return; const P = place(c.sim, k); if (P.dry) { c.keeper.log(false); c.cam.focus = [...P.p]; c.cam.slow = 1.6; c.endFilm(); c.chosen = null; c.follow.stop(); c.cam.go({ dist: 9 * (c.cam.aspect < 1 ? 1.35 : 1), el: 0.30 }); return; } c.keeper.go(P.p[0], P.p[2]); c.cam.focus = [(P.p[0] + P.q[0]) / 2, P.q[1] + 0.3, (P.p[2] + P.q[2]) / 2]; c.cam.go({ dist: 6.4 * (c.cam.aspect < 1 ? 1.35 : 1), el: 0.20 }); }
  // the thing itself, on its three legs, and the bait before it
  async stand() {
    const c = this.c, L = c.life(), s = this.out; if (!L || !s || this.body?.of === s) return; const me = this.body = { of: s }; try { const [{ Kitbag }, { bait }] = await Promise.all([import('./kitbag.js'), import('./bait.js')]); this.bag ??= c.bathers.bag ?? new Kitbag(L.G); await this.bag.ready(L.base); if (this.body !== me) return; const P = place(c.sim, s.spot), T = { F: [], B: [], D: [], bait }; const rise = P.dry ? (x, z) => c.sim.hunt.deckY(x, z) - P.deck : () => 0; bait(L, c.sim, P, s.bait === 'none' ? '' : s.bait, T, rise); me.P = P; me.T = T; me.rise = rise; } catch { if (this.body === me) this.body = null; return; }
    const { P, T, rise } = me, bag = this.bag, lift = q => [q[0], q[1] + rise(q[0], q[2]), q[2]], f = nrm([P.q[0] - P.p[0], P.q[1] - P.p[1], P.q[2] - P.p[2]]), g = nrm([f[0], 0, f[2]]), r = [-g[2], 0, g[0]], up = nrm([-f[0] * f[1], 1 - f[1] * f[1], -f[2] * f[1]]); me.legs = P.hung ? [] : [[1, 0], [-0.55, 0.85], [-0.55, -0.85]].map(([a, b]) => { const x = P.p[0] + g[0] * a * 0.30 + r[0] * b * 0.30, z = P.p[2] + g[2] * a * 0.30 + r[2] * b * 0.30, y = P.dry ? P.deck : floor_(c.sim, x, z) - 0.03, d = [P.p[0] - x, P.p[1] - 0.05 - y, P.p[2] - z], l = hyp(...d); return { p: [x, y, z], l, u: d.map(v => v / l) }; });
    me.put = B => { if (P.dry && c.sim.hunt.bare) return; for (const a of T.B) if (B.k[a[0]]) B.put(...a); }; me.fishes = F => { if (P.dry && c.sim.hunt.bare) return; for (const a of T.F) F.put(a[0], a[1], a[2] + rise(a[1], a[3]), ...a.slice(3)); if (T.F.length && P.dry) L.above = true; }; me.solid = prop => { if (P.dry && c.sim.hunt.bare) return; prop(bag.get('camera'), { uPos: lift(P.p), uFd: f, uUd: up, uSc: [1, 1, 1], uAge: 0.3 }); for (const q of me.legs) prop(L.things.stringM, { uPos: lift(q.p), uUd: q.u, uSc: [0.011, q.l, 0.011] }); if (P.hung) prop(L.things.stringM, { uPos: [P.p[0], P.p[1] + 0.05, P.p[2]], uUd: [0, 1, 0], uSc: [0.005, 16, 0.005] }); for (const d of T.D) d(prop, L.G); }; L.cast.add(me);
  }
  strip() { const b = this.body; this.body = null; if (b) this.c.life()?.cast.delete(b); }
  // ---------------- as time goes by ----------------
  step(dt) {
    const c = this.c; if (!c.on || !c.eco) { if (this.body) this.strip(); this.mine = false; return; } if ((this.t -= dt) > 0) return; this.t = 0.5; const s = this.out; this.moor(); if (!s) { if (this.body) this.strip(); return; } if (this.body?.of !== s) { this.strip(); void this.stand(); } const n = this.waiting; if (n !== this.was) { this.was = n; c.redo(); }
    if (n && !this.told && !document.hidden && (c.firsts.free || c.journey.on && !c.tour.root && !c.games.on) && !c.corner.on && (this.calm = (this.calm ?? 0) + 0.5) > 3.5) { this.told = true; this.calm = 0; c.corner.say(n > 1 ? 'cam_many' : 'cam_one', { stay: 12, btn: ['See who came', () => this.open()] }); }
  }
  // ---------------- and in ----------------
  async open() {
    const c = this.c, s = this.s, set = this.out; if (this.busy || !set || !this.waiting || c.games.on || c.tour.on) return; this.busy = true; c.corner.hush(); if (c.tour.root) c.tour.away(true); const L = roll(set, Date.now(), this.facts()); for (const e of L) { const h = s.have[e.k]; if (CAST[e.k]) { if (h) h.n++; else { s.have[e.k] = { ...e, n: 1 }; e.first = true; } } } s.n++; s.dry = L.some(e => e.first) ? 0 : (s.dry ?? 0) + 1; s.set = null; this.strip(); this.moor(); c.save(); c.keeper.log(false); c.redo(); await this.show(L, true);
  }
  // L: pictures, to be looked at one after another
  async show(L, fresh, i = 0) { const c = this.c; this.busy = true; try { const { Viewer } = await import('./darkroom.js'); await new Viewer(this).run(L, fresh, i); } catch (e) { console.warn('the darkroom', e); c.note('The pictures would not develop. They are in the album, under Tank.', 4); } this.busy = false; c.redo(); }
  // one line for the menu
  state() { const s = this.s; if (!s) return ''; const n = this.waiting; return n ? `${NUM[n]} new picture${n > 1 ? 's' : ''}` : s.set ? 'out' : this.found ? `${this.found} of ${ALBUM.length}` : ''; }
  // ---------------- its page ----------------
  page(B, P, H2) {
    const c = this.c, s = this.s, { el, press, toggle } = c, again = () => c.keeper.fill(), set = s.set, w = this.pick ??= { ...(s.was ?? { spot: 'bowl', bait: 'mack' }) }, row = (t, D, k) => { const R = el('div', { className: 'pickrow' }); for (const [id, q] of Object.entries(D)) { const b = el('button', { className: 'chip', textContent: q.t, onclick: () => { w[k] = id; again(); } }); b.setAttribute('aria-pressed', w[k] === id); R.append(b); } return [el('h4', { textContent: t }), R]; }, btn = (t, f, q) => el('button', { className: `b${q ? ' q' : ''}`, textContent: t, onclick: f });
    B.append(H2('Night camera')); const n = this.waiting; if (set && n) B.append(P(`It has stood ${SPOTS[set.spot].in} with ${BAITS[set.bait].a}, and it went off ${n === 1 ? 'once' : n === 2 ? 'twice' : `${NUM[n]} times`}.`), el('div', { className: 'go_' }, btn('See who came', () => this.open())));
    else if (set) { const left = SOON - (Date.now() - set.t); B.append(P(`It stands ${SPOTS[set.spot].in} with ${BAITS[set.bait].a}. It only goes off when nobody is looking, so come back in ${left > 1.2 * HOUR ? 'a couple of hours' : left > 0.7 * HOUR ? 'an hour or so' : 'a while'}, or tomorrow. The longer it stands there, the more it sees.`), el('div', { className: 'go_' }, btn('Show me', () => { c.keeper.log(false); this.go(); }), btn('Take it in', () => { this.take(); again(); }, true))); }
    else { B.append(P(s.n ? 'Put it out before you leave. It takes a picture whenever something moves.' : 'A camera on three legs, with something tasty in front of it. Put it out before you leave, and it takes a picture whenever something moves. Tomorrow you see who has been.'), ...row('Bait', BAITS, 'bait'), ...row('Where', SPOTS, 'spot'), el('div', { className: 'go_' }, btn('Put it out', () => { c.keeper.log(false); this.put(w.spot, w.bait); c.redo(); }))); }
    const have = s.have, A = el('div', { className: 'album' }); B.append(el('h3', { textContent: 'The album' }), P(this.found ? `${this.found} of ${ALBUM.length}.` : `${ALBUM.length} pictures, all of them still missing.`, 'fine'), A); for (const k of ALBUM) { const h = have[k], b = el('button', { className: h ? 'shot' : 'shot un', disabled: !h }); b.setAttribute('aria-label', h ? this.title(k) : 'Not seen yet'); if (h) { b.dataset.k = k; b.onclick = () => { c.keeper.log(false); this.show(ALBUM.filter(q => have[q]).map(q => ({ ...have[q] })), false, ALBUM.filter(q => have[q]).indexOf(k)); }; } A.append(b); } if (this.found) this.thumbs(A, have);
  }
  // small ones for the album: made when they are first wanted, and kept on this machine only
  async thumbs(A, have) { const c = this.c; try { const { small } = await import('./darkroom.js'); for (const b of A.querySelectorAll('[data-k]')) { if (!b.isConnected) return; const u = await small(c, have[b.dataset.k]); if (u) b.style.backgroundImage = `url(${u})`; } } catch (e) { console.warn('the album', e); } }
}
void sin; void TAU; void moonAt;
