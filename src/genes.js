// What a shark has from its mother and what from its father. That sharks of one kind grow at different rates, reach different lengths and differ in boldness
// is known; how any of it is handed down in white sharks is not, so the whole of this is a guess: a pup lands between its parents, give or take.
import { FOODS } from './food.js';
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, KEYS = Object.keys(FOODS).filter(k => FOODS[k].like);
// quick: how fast it grows. size: how long it gets. bold: 0 shy to 1 bold. dark, warm: its grey. line: where the grey ends and the white begins. mark: which nicks and freckles, no two alike
const SPAN = { quick: [0.86, 1.14, 1, 0.05], size: [0.92, 1.08, 1, 0.028], bold: [0, 1, 0.5, 0.21], dark: [-1, 1, 0, 0.42], warm: [-1, 1, 0, 0.42], line: [-1, 1, 0, 0.45] };
const bell = r => (r() + r() + r() + r() - 2) * 1.73;                             // about normal, spread 1
export const plain = () => ({ quick: 1, size: 1, bold: 0.5, dark: 0, warm: 0, line: 0, mark: 0 });          // the sharks from before there was any of this
export const fresh = r => { const g = {}; for (const k in SPAN) { const [a, b, m, s] = SPAN[k]; g[k] = +clamp(m + bell(r) * s, a, b).toFixed(3); } g.mark = +(0.02 + 0.98 * r()).toFixed(3); return g; };
export const cross = (a, b, r) => { const g = {}; for (const k in SPAN) { const [lo, hi, , s] = SPAN[k], t = 0.5 + bell(r) * 0.22; g[k] = +clamp(a[k] + (b[k] - a[k]) * t + bell(r) * s * 0.55, lo, hi).toFixed(3); } g.mark = +(0.02 + 0.98 * r()).toFixed(3); return g; };
// the same for what kind of pupil it is (lessons.js) and what it likes to eat (food.js)
const IS = { a: [0.017, 0.0374], w: [0.26, 0.42], c: [1.3, 2.9], f: [0.35, 0.65], flex: [-0.04, 0.55] };
export const mind = (a, b, r) => { const o = {}; for (const k in IS) { const [lo, hi] = IS[k], t = 0.5 + bell(r) * 0.25; o[k] = clamp(a[k] + (b[k] - a[k]) * t + bell(r) * (hi - lo) * 0.12, lo, hi); } o.side = bell(r) * 0.6; return o; };
export const taste = (a, b, r) => { const o = {}; for (const k of KEYS) { const f = FOODS[k].like, x = a?.[k] ?? f, y = b?.[k] ?? f; o[k] = +clamp((x + y) / 2 + bell(r) * 0.09, f - 0.5, f + 0.5).toFixed(2); } return o; };
// what stands out about it, most striking first, in plain words
export function traits(g, is, o = {}) {
  const L = [], put = (z, hi, lo) => { if (Math.abs(z) > 0.55) L.push([Math.abs(z), z > 0 ? hi : lo]); };
  put((g.bold - 0.5) / 0.2, 'bold', 'shy'); put((g.quick - 1) / 0.05, 'grows fast', 'grows slowly'); put((g.size - 1) / 0.028, 'will get long', 'will stay small'); put(g.dark / 0.42, 'dark', 'pale'); put(g.warm / 0.42 * 0.8, 'brownish', 'steel gray');
  if (is) { put((is.a - 0.0255) / 0.0048, 'quick to learn', 'slow to learn'); put((0.34 - is.w) / 0.035, 'good with numbers', 'bad with numbers'); put((2.0 - is.c) / 0.36, 'sharp-eyed', 'short-sighted'); } return L.sort((a, b) => b[0] - a[0]).slice(0, o.n ?? 3).map(v => v[1]);
}
// for the skin: tone, warmth, line, marks
export const coat = g => g ? [g.dark, g.warm, g.line, g.mark] : [0, 0, 0, 0];
