// How she goes about it. There is more than one way to get at a seal, and nobody shows her any. She tries them, remembers what each has brought her, and goes back to what worked, a little more every
// time; and one day there is one that is hers. Wild ones differ in the same way. Coming up with the sun behind them (Huveneers 2015) and hunting in the first and last light (Hammerschlag 2006) have
// been seen in white sharks; that each settles on one of its own is a guess.
// deep: how far down she waits, next to usual. back: how far behind. hide: how much of her a seal then sees. stay: seconds she keeps after one that slipped her
export const STYLES = {
  sun: { deep: 1.0, back: 0.62, hide: 0.50, stay: 0, t: 'up out of the sun', long: 'with the sun at her back, where a seal cannot look' }, deep: { deep: 1.30, back: 0.30, hide: 0.80, stay: 0, t: 'from far below', long: 'from as far down as she can get, all in one go' },
  tail: { deep: 0.78, back: 0.95, hide: 0.62, stay: 4, t: 'from behind', long: 'from behind, and staying on it when it turns' }, dusk: { deep: 1.0, back: 0.32, hide: 0.55, stay: 0, t: 'in the last light', long: 'early and late, when it is half dark' } };
const KEYS = Object.keys(STYLES), SOFT = 0.15;
// the first and the last light of your own day, or the lights are out
export const dim = (c, h = new Date().getHours()) => !!c?.dark || h >= 17 && h < 20 || h >= 5 && h < 8;
// what she has to go on. born: some lie in wait, some go looking (genes.js)
export function choose(s, born, dark, r = Math.random) {
  const H = s.hunts ??= {}, L = KEYS.filter(k => k !== 'dusk' || dark); if (s.way && L.includes(s.way) && r() < 0.86) return s.way; const v = L.map(k => { const [n, hit] = H[k] ?? [0, 0]; return (hit + 0.7) / (n + 2) + (k === 'deep' || k === 'sun' ? 0.10 : -0.10) * (0.5 - born) * 2; }), w = v.map(x => Math.exp(x / SOFT)), S = w.reduce((a, b) => a + b, 0) * r(); let a = 0; for (let i = 0; i < L.length; i++) if ((a += w[i]) >= S) return L[i]; return L[0];
}
// what came of it. True when that has made it hers
export function learn(s, k, hit) { const H = s.hunts ??= {}, q = H[k] ??= [0, 0]; q[0]++; if (hit) q[1]++; if (s.way) return false; const n = KEYS.reduce((a, j) => a + (H[j]?.[0] ?? 0), 0), top = KEYS.filter(j => H[j]).sort((a, b) => H[b][1] - H[a][1])[0]; if (hit && n >= 6 && top === k && q[1] >= 3 && q[1] / q[0] > 0.3) { s.way = k; return true; } return false; }

export class Style {
  constructor(care) { this.c = care; }
  // hunt.js asks for it at the start of every stalk, and says what came of it
  hook(h) { const c = this.c; h.pick = c.on && c.pet && !c.dead ? () => { const k = choose(c.pet.s, c.pet.as('style'), dim(c)); return { k, ...STYLES[k] }; } : null; h.tally = (k, hit) => this.tell(k, hit); }
  tell(k, hit) { const c = this.c, p = c.pet; if (!p || !STYLES[k] || c.games.on) return; if (learn(p.s, k, hit)) this.due = { k, t: 9 }; }
  step(dt) { const c = this.c, d = this.due, h = c.sim.hunt; const L = c.look.sun ?? [0.30, 0.95, 0.12], l = Math.hypot(L[0], L[2]) || 1; h.sunAt = [L[0] / l, L[2] / l]; if (h.how_ !== c.pet) { h.how_ = c.pet; this.hook(h); } if (!c.on || !c.pet) { if (h.pick) this.hook(h); return; } if (!d || h.busy || (d.t -= dt) > 0) return; this.due = null; c.note(`That is the third one ${STYLES[d.k].t}. ${c.w.S} has a way of ${c.w.p} own now.`, 6.5); c.eco?.web.say('style', d.k); if (!c.firsts.has('style')) c.firsts.did('style'); c.save(); }
}
