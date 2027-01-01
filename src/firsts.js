// What nobody told you she could do. One place that knows what each shark has done, what she is ready for, and when the last time was that she surprised you.
// She does a thing first, in front of you, and only then is there a button for it, or a line about it anywhere. READY asks her books and the tank's, nothing on the page,
// so that whole lives can be run through it in a test (test/firsts.mjs). ACT is what is seen of it.
import { SAID } from './lines2.js';
const DAY = 86400, WEEK = 7, hyp = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[Math.random() * L.length | 0];
// how long after one the next may come, in seconds of yours
export const GAP = 20 * 3600;

// ---------------- what she is ready for ----------------
// p: the pet. q: what is known besides, from facts() below. d: your days since she came, a year with the keepers counted as lived
export const LIST = [
  { k: 'ring', t: 'Rang the bell, and waited', day: 2.5, ready: (p, q) => q.d > 2.5 && p.s.come > 0.22 && p.lean < 0.35 && p.appetite > 0.3 && q.bell },
  { k: 'fisher', t: 'Caught her own dinner', day: 5, ready: (p, q) => q.d > 5 && p.appetite > 0.42 && q.school > 0.35 && p.s.L > 1.55 && p.s.L < 3.8 && p.fat > 0.03 },
  { k: 'hours', t: 'Learned what time you come', day: 11, back: true, ready: (p, q) => q.d > 11 && p.lean < 0.35 && p.s.come > 0.3 && q.usual && q.bell },
  { k: 'glass', t: 'Came to the glass to look at you', day: 12, ready: (p, q) => q.d > 12 && p.lean < 0.3 && p.s.tame + 0.6 * p.s.come > 0.35 && p.appetite < 0.75 && p.fat > 0.05 },
  { k: 'spy', t: 'Put her head out of the water', day: 18, after: 'glass', ready: (p, q) => q.d > 18 && p.lean < 0.35 && p.s.tame + 0.6 * p.s.come > 0.45 && p.fat > 0.05 && p.old < 0.7 },
  { k: 'sense', t: 'Heard hearts through the rock', day: 26, ready: (p, q) => q.d > 24 && q.dark && p.s.L > 1.7 && p.fat > 0.04 },
  { k: 'alone', t: 'Played school without you', day: 21, back: true, ready: (p, q) => q.d > 21 && q.left && q.gone > 4 * 3600 && q.rounds > 5 },
  { k: 'self', t: 'Lived for a week without you', day: 40, back: true, any: true, ready: (p, q) => q.d > 40 && q.idle > WEEK && q.alive > 0.6 && p.fat > 0.075 && p.s.dull < 0.45 && p.flesh > 0.985 },
  { k: 'camera', t: 'Swallowed the camera', day: 48, after: 'glass', ready: (p, q) => q.d > 46 && p.s.L > 2.5 && p.appetite > 0.3 && p.lean < 0.6 },
  { k: 'hoard', t: 'Collected things', day: 35, ready: (p, q) => q.d > 34 && p.s.L > 2.1 && p.appetite < 0.7 && p.fat > 0.05 },
  { k: 'rocks', t: 'Took one off the rocks', day: 32, ready: (p, q) => q.d > 30 && p.s.L > 3.9 && p.skill > 0.35 && p.appetite > 0.42 && q.seals > 1 && q.gate },
  { k: 'rest', t: 'Rested where her mother lies', day: 14, ready: (p, q) => q.d > 5 && q.grave && p.s.L > 1.4 && p.fat > 0.04 && p.appetite < 0.75 },
  // and what comes about in other ways: each says for itself when it has happened
  ...Object.entries({ hatch: 'Opened a hatch that is not there', below: 'Was not the first one here', run: 'Hunted what came up through the floor', style: 'Found her own way of hunting', leave: 'Went out by the gate, by herself', trick: 'Taught her pups a trick', rival: 'Let one go', orca: 'Hid', tooth: 'Kept quiet about a tooth', night: 'Had company at night', dream: 'Had a dream', gotone: 'Got the one that got away', tail: 'Hit a seal with her tail', surfer: 'Took a surfer for a seal', loan: 'Lent you ten mackerel', next: 'Ate at somebody else’s' }).map(([k, t]) => ({ k, t, day: 999, own: true, ready: () => false })),
];
// may it happen now? s: what she has done (pet.s.did). Never two within a day of each other, and some only after others
export const may = (e, s, p, q, now = Date.now()) => !p.s.dead && !s.at[e.k] && now - s.last > GAP * 1000 && (!e.after || !!s.at[e.after]) && !!e.ready(p, q);
export const BY = Object.fromEntries(LIST.map(q => [q.k, q]));

// how much of a living place the tank is, 0 to 1, and what is still missing. Standing kelp, an open gate, seals that have settled, mackerel in numbers, and water one can breathe
export function living(E) {
  const w = E?.web; if (!w) return { v: 0, L: [] }; const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, s = E.s, q = w.water;
  const L = [['kelp', ss(0.10, 0.42, s.kelp)], ['gate', w.gate ? 1 : 0], ['seals', ss(0, 2, w.n.seal)], ['school', ss(0.25, 0.7, w.s.web.school)], ['water', ss(0.45, 0.75, q.air) * ss(1.0, 0.5, q.bloom)], ['kinds', ss(30, 44, w.kinds)]];
  return { v: L.reduce((a, [, v]) => a * (0.35 + 0.65 * v), 1) * (w.gate ? 1 : 0.5), L };
}

// ---------------- the hours you keep ----------------
// h: for each hour of the day, the last days on which you looked in then
export function mark(did, now = new Date()) { const h = did.h ??= {}, k = now.getHours(), d = Math.floor((now.getTime() - now.getTimezoneOffset() * 60e3) / 864e5), L = h[k] ??= []; if (L.at(-1) !== d) { L.push(d); if (L.length > 14) L.shift(); } return d; }
export function usual(did, now = new Date()) { const h = did.h ?? {}, k = now.getHours(), d = Math.floor((now.getTime() - now.getTimezoneOffset() * 60e3) / 864e5), S = new Set(); for (const o of [-1, 0, 1]) for (const x of h[(k + o + 24) % 24] ?? []) if (d - x < 10 && x !== d) S.add(x); return S.size >= 5; }
// the hour you come at most, if there is one
export function rush(did) { const h = did.h ?? {}; let b = null, n = 4; for (let k = 0; k < 24; k++) { const S = new Set([-1, 0, 1].flatMap(o => h[(k + o + 24) % 24] ?? [])); if (S.size > n) { n = S.size; b = k; } } return b; }

export class Firsts {
  constructor(care) { this.c = care; this.act = null; this.t = 0; this.calm = 0; this.due = null; this.say = null; }
  get s() { return this.c.pet ? this.c.pet.s.did ??= { v: 1, at: {}, last: 0 } : null; }
  has(k) { return !!this.s?.at[k]; } get n() { return this.s ? Object.keys(this.s.at).length : 0; }
  facts(extra) { const c = this.c, p = c.pet; return { d: (p.s.age - p.s.start) / DAY / 7, bell: !c.dead, usual: usual(this.s), left: !!p.s.left, gone: 0, rounds: 0, idle: this.idle, dark: !!c.dark, school: c.eco?.web.s.web.school ?? 0, alive: living(c.eco).v, L: p.s.L, gate: !!c.eco?.web.gate, grave: !!c.rest?.mine?.some(v => v.s > 0.6), seals: c.eco?.web.n.seal ?? 0, ...extra }; }
  // your days since you last fed her or played with her
  get idle() { const p = this.c.pet; return p ? (Date.now() - (p.s.hand ?? p.s.born)) / 864e5 : 0; }
  may(k, q = this.facts()) { const p = this.c.pet; return !!p && may(BY[k], this.s, p, q); }
  // it has happened. Written down with the day, and Miss Herring hears of it
  did(k, quiet) { const s = this.s; if (!s || s.at[k]) return; s.at[k] = Date.now(); s.last = Date.now(); this.c.save(); this.c.redo(); if (!quiet) this.say = { k, t: 7 }; }
  // ---------------- every frame ----------------
  get free() { const c = this.c, m = c.mind, S = c.sim; return c.on && !c.covered && !!c.pet && !c.dead && !c.journey.away && !c.lapse && !c.sinking && !c.leaving && !c.parting && !c.games.on && !c.tour.on && !c.tour.root && !c.below.on && !c.hatch.act && !(c.bathers.scene && c.bathers.scene.k !== 'watch') && !c.hunted?.on && !c.fleet?.act && !c.family.scene && !S.whale && !S.led && !c.board?.up && !c.lit && !c.seals && !m.toys.line && !m.toys.fish.some(f => !f.gone && !f.floor) && !m.mouthful && S.mode === 'roam' && !S.kin?.busy && !S.kin?.courting && !document.querySelector('#about.open,#log.open,#shop.open'); }
  step(dt) {
    const c = this.c, p = c.pet; if (!p || !c.on || p.s.dead) { this.stop(); return; } if (this.mind !== c.mind) { this.mind = c.mind; this.act = null; this.calm = 0; }
    if (this.say && !this.act && (this.say.t -= dt) < 0) { const { k } = this.say; if ((this.free || c.journey.on && !c.tour.root) && !c.sights?.on) { this.say = null; c.tour.deny?.(k); } else this.say.t = 2; }
    if (this.act) { const a = this.act; a.t += dt; const r = ACT[a.k].run(c, a, dt, this); if (r || a.t > (a.max ?? 90)) { this.stop(); if (r === 'done') this.did(a.k); } return; }
    this.calm = this.free && !document.hidden ? this.calm + dt : 0; if (this.calm < 14 || (this.t += dt) < 1) return; this.t = 0; if (c.mind.busy) return; const q = this.facts(), L = LIST.filter(e => !e.back && ACT[e.k] && this.may(e.k, q)); if (L.length) this.begin(L[0].k);
  }
  begin(k, o = {}) { this.stop(); this.act = { k, t: 0, ph: 0, ...o }; ACT[k].start?.(this.c, this.act, this); this.c.redo(); }
  stop() { const a = this.act; if (!a) return; this.act = null; ACT[a.k].end?.(this.c, a); this.c.redo?.(); }
  heard(e) { const a = this.act; if (a) ACT[a.k].heard?.(this.c, a, e, this); }
  // ---------------- when you come back ----------------
  // gone: seconds you were away. Returns a sentence if there is something to say about it
  back(gone) {
    const c = this.c, p = c.pet, s = this.s; if (!p || p.s.dead) return ''; const was = usual(s); mark(s); let out = '';
    { const L = p.s.left; if (L && gone > 1800) { const n = Math.min(40, Math.floor(gone / 1100)), q = this.facts({ gone, left: true, rounds: n }), old = this.has('alone'); if (n > 0 && (old || this.may('alone', q))) { const les = L.k, X = c.lessons, o = X.run(les, n, 0.4); const right = Math.round(n * (o?.share ?? 0.6)); p.s.mind = Math.max(p.s.mind, 0.55); p.s.dull *= 0.4; this.played = { les, n, right }; if (!old) this.did('alone'); out = `${c.name} has been at the panels without you: ${n} tries.`; this.again = les; } p.s.left = null; } }
    if (!out && gone > 6 * 3600) { const q = this.facts({ gone, usual: was }); if (this.may('self', q)) { this.did('self'); out = `A week without you. ${c.w.S} is ${p.fat > 0.12 ? 'fat, and busy' : 'fine'}.`; } }
    if (!out && gone > 3600 && was && p.appetite > 0.25 && c.mind.toys.bell && (this.has('hours') ? Math.random() < 0.7 && p.lean < 0.45 : this.may('hours', this.facts({ gone, usual: was })))) this.begin('hours');
    return out;
  }
  // ---------------- the page ----------------
  page(B, P, H) {
    const c = this.c, s = this.s, { el } = c, L = LIST.filter(e => s?.at[e.k]).sort((a, b) => s.at[a.k] - s.at[b.k]); B.append(H(`Things ${c.w.s} was not supposed to do`)); if (!L.length) { B.append(P('Nothing. Sharks do as they are told.')); return; }
    const u = el('ul', { className: 'odd' }); for (const e of L) u.append(el('li', {}, el('b', { textContent: his(e.t, c.w) }), el('span', { textContent: new Date(s.at[e.k]).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) }), el('q', { textContent: his(NO[e.k] ?? 'Sharks do not do that.', c.w) }))); B.append(u, P('Remarks by Miss Herring, of the Amity Island Shark Bureau.', 'fine'));
  }
}
const his = (t, w) => w.s === 'he' ? t.replace(/\bher head\b/, 'his head').replace(/\bShe\b/g, 'He').replace(/\bshe\b/g, 'he').replace(/\bher\b/g, 'him') : t;
// what Miss Herring has to say about each
export const NO = { ...Object.fromEntries(Object.entries(SAID).filter(([k]) => k.startsWith('no_')).map(([k, L]) => [k.slice(3), L.join(' ')])), surfer: SAID.hit1.join(' '), next: 'They fed it. Look at it. No shame at all.' };

import { fish, pickSchool } from './catch.js';
import { single } from './prey.js';
import { hide } from './orca.js';
import { lurk, ROCKS } from './moves.js';
import { cloud } from './kraken.js';
import { HOARD, stash } from './finds.js';
import { LENS, nab_ } from './lens.js';
import { warn, snap } from './temper.js';
import { pull } from './hatch.js';
import { out } from './journey.js';
import { FEEL, feel } from './sense.js';
import { REST, rest } from './rest.js';
import { TRICK } from './tricks.js';
import { size } from './bathers.js';
import { duck, bait_, tow, along } from './boats.js';
import { hunted_ } from './hunted.js';
// ---------------- what is seen of it ----------------
const beat = (c, a, at, f) => { if (a.t > at && !(a.done ??= new Set()).has(at)) { a.done.add(at); f(); } };
export const ACT = {
  // she noses the bell of her own accord, comes round, and waits. A fish now, and she will do it again
  ring: { start(c, a) { a.max = 75; c.mind.go('push'); c.mind.plea = true; c.near(); },
    run(c, a, dt) { const m = c.mind; if (!a.rung) return m.st !== 'push' ? 'no' : false; beat(c, a, a.rung + 5, () => c.note(`${c.w.S} is waiting.`, 4)); if (a.fed) return 'done'; if (a.t > a.rung + 32) { c.pet.learn('push', false); return 'done'; } if (m.st === 'idle' && !m.mouthful) m.go('plead'); return false; },
    heard(c, a, e) { if (e.k === 'ring' && e.by === 'her' && !a.rung) a.rung = a.t; if (e.k === 'got' && a.rung) a.fed = true; }, end(c) { if (c.mind.st === 'plead') c.mind.idle(); } },
  // the mackerel have been there all the time. Today she looks at them differently
  fisher: { start(c, a) { a.max = 120; const s = pickSchool(c.sim, 90); if (!s) { a.none = true; return; } s.gather([s.c[0], -6, s.c[2]], 110); c.near(); c.mind.long = 100; c.mind.go('fish', s); }, run(c, a) { if (a.none) return 'no'; return a.got && (c.mind.st !== 'fish' || a.t > a.got + 9) ? 'done' : c.mind.st !== 'fish' ? 'no' : false; }, heard(c, a, e) { if (e.k === 'nab' && !a.got) { a.got = a.t; c.note(`${c.w.S} caught one.`, 3.5); } } },
  // you come when you always come, and she is there already
  hours: { start(c, a) { a.max = 40; const S = c.sim, T = c.mind.toys, b = T.bell, o = S.berth([b.at[0], b.at[1]], 2.2 * S.P.TL + 1.5, Math.min(-1.2 * S.P.TL, b.p[1] - 0.2), c.cam.az); if (o) S.place(o.p, o.yaw, 0.9); c.mind.go('push'); c.near(); },
    run(c, a) { beat(c, a, 7, () => c.note(c.firsts.has('hours') ? `${c.w.S} was expecting you.` : `${c.w.S} was already here.`, 4.5)); return a.rung && a.t > a.rung + 6 || a.t > 26 ? 'done' : false; }, heard(c, a, e) { if (e.k === 'ring' && e.by === 'her') a.rung ??= a.t; } },
  // she leaves what she is doing, comes straight up to where you look from, and goes where your finger goes
  glass: { start(c, a) { a.max = a.long ? 240 : 46; c.still(); c.mind.go('glass'); a.t0 = 0; },
    run(c, a, dt) { const m = c.mind; if (m.st !== 'glass') return a.met ? 'done' : 'no'; if (!a.met && m.d < 1.3 * c.sim.P.TL) { a.met = a.t; } if (a.met) { beat(c, a, a.met + 2.5, () => c.note(`${c.w.S} is looking at you.`, 3.2)); beat(c, a, a.met + 7, () => c.note(c.touch ? 'Move a finger over the glass.' : 'Move the pointer.', 4)); } return a.met && a.t > a.met + 28 && !a.long ? 'done' : false; },
    end(c) { if (c.mind.st === 'glass') c.mind.idle(); c.beside(); } },
  sense: FEEL, get rocks() { return ROCKS; }, get hoard() { return HOARD; }, get camera() { return LENS; }, get rest() { return REST; }, get trick() { return TRICK; },
  // straight up, until her eyes are out, and a good look round
  spy: { start(c, a) { a.max = 44; c.beside({ fly: 2.5, mul: 0.8 }); c.mind.go('spy'); }, run(c, a) { if (c.mind.st !== 'spy') return c.mind.spied ? 'done' : 'no'; return false; }, end(c) { if (c.mind.st === 'spy') c.mind.idle(); } },
};

// ---------------- and how she does it ----------------
// ways of her own that pet.js hands over to: each says where she wants to go next, and leaves by idle()
export const WAYS = { prey: single, hide, lurk, cloud, stash, nab_, rest, size, hunted: hunted_, duck, hook: bait_, tow, along,
  fish, warn, snap, pull, out, feel,
  // round the bell, close by, waiting to see whether that has done anything
  plead(m, dt) { const T = m.toys, b = T.bell; if (!b || m.t > 34) { m.idle(); return m.out; } m.round([b.at[0], b.at[1]], 1.5 * m.TL, b.p[1] - 0.2 * m.TL, 0.11, m.side ??= m.r() < 0.5 ? -1 : 1); return m.out; },
  // to a place before the eye that looks on, wherever the finger points
  glass(m, dt) {
    const S = m.sim, TL = m.TL, e = m.eye?.(), out = m.out; if (!e || m.t > 240) { m.idle(); return out; } const far = 0.85 * TL + 1.2, q = [0, 1, 2].map(i => e.o[i] + e.d[i] * far), top = S.sl.height(q[0], q[2], 24) - 0.42 * TL; q[1] = clamp(q[1], -76, Math.min(top, -0.4)); const w = m.aim_ ??= [...q]; for (let i = 0; i < 3; i++) w[i] += (q[i] - w[i]) * Math.min(1, dt * 3);
    m.make(w, m.past ? 0.3 : clamp(0.16 + 0.06 * (m.d ?? 9) / TL, 0.16, 0.6), { tight: 1, steep: 1 }); m.pet.play('ball', 0, 0); m.pet.thrill(0.0025 * dt); return out;
  },
  // up under the surface, and out as far as the eyes; held there for as long as it takes to have a look
  spy(m, dt) {
    const S = m.sim, st = S.st, p = st.p, TL = m.TL, out = m.out, f = st.f, l = hyp(f[0], f[2]) || 1; if (!m.ph) { m.ph = 'up'; m.g = 0; m.spied = false; }
    if (m.ph === 'up') { m.g += dt; out.to = [p[0] + f[0] / l * 9, p[1] + clamp((-0.75 * TL - p[1]) / TL, -0.7, 0.7) * 9, p[2] + f[2] / l * 9]; out.e = 0.14; out.steep = 0.8; const open = (S.rock?.d(p[0], -0.4, p[2]) ?? 99) > TL && (S.hunt.bare || !S.hunt.over(p, TL + 1.5)); if (Math.abs(p[1] + 0.75 * TL) < 0.35 * TL && open && st.U < 1.6 && m.g > 2) { m.ph = 'out'; m.g = 0; S.perch = { d: [f[0] / l, f[2] / l], h: 0.15 * TL, t: 0 }; } else if (m.g > 20) { m.idle(); } return out; }
    m.g += dt; out.to = [p[0] + f[0] / l * 2, p[1] + 9, p[2] + f[2] / l * 2]; out.e = 0.06; out.steep = 1.6; out.free = true; if (S.perch && S.sp.p[1] > 0.06 * TL && !m.spied) { m.spied = true; m.g = 0; m.pet.thrill(0.06); S.events.push({ k: 'spy' }); } if (m.g > (m.spied ? m.look ?? 6.5 : 14)) { m.look = undefined; S.perch = null; m.idle(); m.t = -4; } return out;
  },
};
void any;
