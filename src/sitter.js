// Miss Herring looks after her while you are away: two, four or seven of your days, and not one more. She feeds her from a distance, goes round the tank once a day, and
// writes a report. Then it is up to you again, and she wants two days to herself before she does it another time.
const DAY = 86400, WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const STAYS = [[2, '2 days'], [4, '4 days'], [7, 'A week']], OFF = 2;
const sizes = (p, W) => ({ L: p.s.L, M: p.body, k: W?.kinds ?? 0, str: p.s.str, aim: p.s.aim });
// she takes over now. What things are like is written down, for the report
export function begin(p, W, d, now = Date.now()) { p.s.sit = { d, left: d * DAY, at: now, fed: 0, kg: 0, was: sizes(p, W), here: W?.living ? [...W.living] : [], cull: 0, scrub: 0, jelly: 0, plant: 0, next: 0.3 * DAY }; return p.s.sit; }
// how it stood when she left
export function done(p, W) { const q = p.s.sit; if (!q || q.end) return q; q.end = sizes(p, W); q.end.came = W?.living ? W.living.filter(k => !q.here.includes(k)) : []; q.end.t = Date.now(); delete q.here; return q; }
// once round the tank for every day of yours: she brushes, takes out what there is too much of, and plants where it is thin
export function round(E, p, you) {
  const q = p.s.sit; if (!q || !(q.left > 0) || (q.next -= you) > 0) return; q.next += DAY; const W = E.web, s = E.s, most = (F, ok = () => true) => { let c = -1, v = 0; for (const i of W.on) if (F[i] > v && ok(i)) { v = F[i]; c = i; } return c < 0 ? null : W.mid(c); }; W.by = 1;
  if (W.water.air < 0.6) W.gate = true; for (let i = 0; i < 3 && W.slime > 0.05; i++) { const a = most(W.f.slime); if (!a || W.brush(...a) === 'clean') break; q.scrub++; } if (W.devil > 0.04) { const a = most(W.f.devil); if (a && W.brush(...a) !== 'clean') q.scrub++; }
  if (s.n.urchin > 64) { const a = most(W.f.urchin); if (a) q.cull += W.cull(...a); } if (W.n.jelly > 14) q.jelly += W.net('jelly', 8); if (s.kelp < 0.38) for (let i = 0; i < 2; i++) { const a = most(W.kin, c => W.f.kelp[c] < 0.35 * W.kin[c] && W.f.urchin[c] * W.per < 0.4); if (a && ['ok', 'slime', 'urchins'].includes(W.plant(...a))) q.plant++; } W.by = 0;
}
// until when: a day of the week, and what part of it
export const until = (left, now = Date.now()) => { const d = new Date(now + left * 1000), h = d.getHours(), n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / DAY / 1000), w = n < 1 ? 'today' : n < 2 ? 'tomorrow' : WEEK[d.getDay()]; return `${n < 1 ? 'this' : w} ${h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}`; };
// may she be asked again, and if not, from which day on
export const free = (s, now = Date.now()) => !s.sat || now - s.sat > OFF * DAY * 1000 ? null : WEEK[new Date(s.sat + OFF * DAY * 1000).getDay()];
