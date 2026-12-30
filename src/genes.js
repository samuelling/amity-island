// What a shark has from its mother and what from its father. That sharks of one kind grow at different rates, reach different lengths and differ in boldness
// is known; how any of it is handed down in white sharks is not, so the whole of this is a guess: a pup lands between its parents, give or take.
import { FOODS } from './food.js';
const clamp = (x, a, b) => x < a ? a : x > b ? b : x; export const KEYS = Object.keys(FOODS).filter(k => FOODS[k].like);
// quick: how fast it grows. size: how long it gets. bold: 0 shy to 1 bold. dark, warm: its grey. line: where the grey ends and the white begins. mark: which nicks and freckles, no two alike.
// play: how long a toy holds it. leap: how often it leaps for no reason anybody knows. deep: -1 near the top, 1 near the bottom. life: how old it gets.
// brawn: how much muscle hard swimming can put on it. knack: how good a hunter lessons can make of it. temper: 0 placid to 1 fierce. style: 0 lies in wait, 1 goes looking
export const SPAN = { quick: [0.86, 1.14, 1, 0.05], size: [0.92, 1.08, 1, 0.028], bold: [0, 1, 0.5, 0.21], play: [0, 1, 0.5, 0.21], leap: [0, 1, 0.5, 0.21], deep: [-1, 1, 0, 0.42], life: [0.8, 1.2, 1, 0.065], dark: [-1, 1, 0, 0.42], warm: [-1, 1, 0, 0.42], line: [-1, 1, 0, 0.45], brawn: [0, 1, 0.5, 0.21], knack: [0, 1, 0.5, 0.21], temper: [0, 1, 0.5, 0.21], style: [0, 1, 0.5, 0.21] };
export const LATER = ['brawn', 'knack', 'temper', 'style'];               // the first two came with version 1.1, the others after it
const bell = r => (r() + r() + r() + r() - 2) * 1.73;                             // about normal, spread 1
export const plain = () => ({ quick: 1, size: 1, bold: 0.5, play: 0.5, leap: 0.5, deep: 0, life: 1, dark: 0, warm: 0, line: 0, mark: 0, brawn: 0.5, knack: 0.5, temper: 0.5, style: 0.5 });          // the sharks from before there was any of this
// and those from before there was all of it. What they lack follows from the nicks and freckles they do have, so that it is the same every time one asks
const drawn = (m, i) => { let a = 0; for (let k = 0; k < 4; k++) { const x = Math.sin(m * 997.13 + i * 12.9898 + k * 78.233) * 43758.5453; a += x - Math.floor(x); } return clamp(0.5 + (a - 2) * 0.36, 0, 1); };
export const whole = g => { const o = { ...plain(), ...g }; if (o.mark > 0) LATER.forEach((k, i) => { if (!(g?.[k] >= 0)) o[k] = +drawn(o.mark, i).toFixed(3); }); return o; };
export const fresh = r => { const g = {}; for (const k in SPAN) { const [a, b, m, s] = SPAN[k]; g[k] = +clamp(m + bell(r) * s, a, b).toFixed(3); } g.mark = +(0.02 + 0.98 * r()).toFixed(3); return g; };
export const cross = (a, b, r) => { a = whole(a); b = whole(b); const g = {}; for (const k in SPAN) { const [lo, hi, , s] = SPAN[k], t = 0.5 + bell(r) * 0.22; g[k] = +clamp(a[k] + (b[k] - a[k]) * t + bell(r) * s * 0.55, lo, hi).toFixed(3); } g.mark = +(0.02 + 0.98 * r()).toFixed(3); return g; };
// the same for what kind of pupil it is (lessons.js) and what it likes to eat (food.js)
export const IS = { a: [0.017, 0.0374], w: [0.26, 0.42], c: [1.3, 2.9], f: [0.35, 0.65], flex: [-0.04, 0.55] };
export const mind = (a, b, r) => { const o = {}; for (const k in IS) { const [lo, hi] = IS[k], t = 0.5 + bell(r) * 0.25; o[k] = clamp(a[k] + (b[k] - a[k]) * t + bell(r) * (hi - lo) * 0.12, lo, hi); } o.side = bell(r) * 0.6; return o; };
export const taste = (a, b, r) => { const o = {}; for (const k of KEYS) { const f = FOODS[k].like, x = a?.[k] ?? f, y = b?.[k] ?? f; o[k] = +clamp((x + y) / 2 + bell(r) * 0.09, f - 0.5, f + 0.5).toFixed(2); } return o; };
// every trait with its name, the words for its two ends, and where on that scale a shark stands, -1 to 1 for nearly all of them
export const SCALE = [
  { k: 'bold', t: 'Nerve', lo: 'shy', hi: 'bold', z: g => (g.bold - 0.5) / 0.42 }, { k: 'play', t: 'Play', lo: 'easily bored', hi: 'playful', z: g => (g.play - 0.5) / 0.42 }, { k: 'leap', t: 'Leaps', lo: 'hardly ever leaps', hi: 'a leaper', z: g => (g.leap - 0.5) / 0.42 }, { k: 'deep', t: 'Depth', lo: 'keeps near the top', hi: 'likes it deep', z: g => g.deep / 0.84 },
  { k: 'a', t: 'Learning', lo: 'slow to learn', hi: 'quick to learn', z: (g, i) => (i.a - 0.0272) / 0.0100, is: true }, { k: 'w', t: 'Numbers', lo: 'bad with numbers', hi: 'good with numbers', z: (g, i) => (0.34 - i.w) / 0.075, is: true }, { k: 'c', t: 'Eyes', lo: 'short-sighted', hi: 'sharp-eyed', z: (g, i) => (2.1 - i.c) / 0.75, is: true },
  { k: 'brawn', t: 'Muscle', lo: 'slight', hi: 'powerful', z: g => (g.brawn - 0.5) / 0.42 }, { k: 'knack', t: 'Hunting', lo: 'a clumsy hunter', hi: 'a born hunter', z: g => (g.knack - 0.5) / 0.42 },
  { k: 'quick', t: 'Growth', lo: 'grows slowly', hi: 'grows fast', z: g => (g.quick - 1) / 0.10 }, { k: 'size', t: 'Length', lo: 'will stay small', hi: 'will get long', z: g => (g.size - 1) / 0.056 }, { k: 'life', t: 'Life', lo: 'ages early', hi: 'ages late', z: g => (g.life - 1) / 0.13 },
  { k: 'temper', t: 'Temper', lo: 'placid', hi: 'fierce', z: g => (g.temper - 0.5) / 0.42 }, { k: 'style', t: 'Stalking', lo: 'lies in wait', hi: 'goes looking', z: g => (g.style - 0.5) / 0.42 },
  { k: 'dark', t: 'Shade', lo: 'pale', hi: 'dark', z: g => g.dark / 0.84 }, { k: 'warm', t: 'Tint', lo: 'steel gray', hi: 'brownish', z: g => g.warm / 0.84 }];
export const stand = (g, is, q) => q.is && !is ? null : clamp(q.z(whole(g), is), -1.15, 1.15);
// ---------------- growing into it ----------------
// Nobody can tell what a newborn will be like. What it has from its parents comes out as it grows: how long it is when a trait begins to show, and when it has settled.
// Young lemon sharks already differ steadily in how they explore (Dhellemmes 2020) and in how social they are (Finger 2017); grown bull sharks run from placid to aggressive (Vignaud 2023); teeth, jaw and diet of
// white sharks change at about 2.6 to 3 m (Hunt 2026). The lengths themselves are guesses. m: what goes with being grown comes sooner in males, which stay shorter
const SETTLE = { quick: [1.7, 1.8], bold: [1.5, 1.9], play: [1.5, 1.9], deep: [1.6, 2.1], leap: [1.7, 2.4], brawn: [2.0, 2.6], size: [2.4, 3.0], knack: [2.4, 3.1], style: [2.8, 3.5], temper: [3.0, 4.0] }, LESSON = { a: 'any', w: 'more', c: 'faint' };
const ramp = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const settled = (k, L, sex) => { const q = SETTLE[k]; return q ? ramp(q[0], q[1], sex === 'm' && q[1] > 3 ? L + 0.35 : L) : 1; };
// may this one be told yet? who: { L, sex, old, all: a shark from the days when everything was on the page at once, ses: how many rounds of each lesson it has had }
export const shown = (k, who) => { if (!who || who.all) return true; if (k === 'life') return who.old > 0.05; if (LESSON[k]) { const s = who.ses ?? {}, n = LESSON[k] === 'any' ? Object.values(s).reduce((a, b) => a + b, 0) : s[LESSON[k]] ?? 0; return n >= 2 || who.L > (k === 'a' ? 2.4 : 3.2); } return settled(k, who.L, who.sex) > 0.55; };
// what of it is there by now, with what its life has done to it on top
export const now = (g, k, L, sex, bent) => { const [a, b, m] = SPAN[k], v = whole(g)[k]; return clamp(m + (v - m) * (0.25 + 0.75 * settled(k, L, sex)) + (bent?.[k] ?? 0), a, b); };
// all of it, as it is by now
export const today = (g, who) => { const o = whole(g); if (who && !who.all) for (const k of ['bold', 'play', 'deep', 'leap', 'temper', 'style']) o[k] = now(g, k, who.L, who.sex, who.bent); return o; };
// what a pup looks as if it might turn out to be: no more than a guess, and now and then a wrong one
export function hint(g, is, who) { let b = null, v = 0.3; for (const q of SCALE) { if (!['bold', 'play', 'deep', 'leap'].includes(q.k) || shown(q.k, who)) continue; const m = whole(g).mark, z = stand(g, is, q) + 1.1 * Math.sin(m * 5113 + q.k.length * 7 + q.k.charCodeAt(0)); if (Math.abs(z) > v) { v = Math.abs(z); b = z > 0 ? q.hi : q.lo; } } return b; }
// Three ways to grow up. Of 15 white sharks from California about a third climbed the food chain all their lives, a third until they were about five, and a third stayed where they were (Kim 2012). Which it is goes by the marks it was born with
export const PATHS = ['climbs', 'early', 'level'], path = g => g?.mark > 0 ? Math.floor(((g.mark * 7919.37) % 1) * 3) : 0;
// how much seals mean to one of this length, 0 to 1. That some never take to them is made up
export const taken = (g, L) => [ramp(2.9, 4.6, L), ramp(2.7, 3.3, L), 0.22 * ramp(2.9, 3.6, L)][path(g)];
// what stands out about it, most striking first, in plain words
export function traits(g, is, o = {}) { const L = []; for (const q of SCALE) { if (o.who && !shown(q.k, o.who)) continue; const z = stand(g, is, q); if (z !== null && Math.abs(z) > 0.28) L.push([Math.abs(z) * (q.k === 'warm' ? 0.8 : 1), z > 0 ? q.hi : q.lo]); } return L.sort((a, b) => b[0] - a[0]).slice(0, o.n ?? 3).map(v => v[1]); }
// for the skin: tone, warmth, line, marks
export const coat = g => g ? [g.dark, g.warm, g.line, g.mark] : [0, 0, 0, 0];
