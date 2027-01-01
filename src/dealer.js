// Where the cards come from, and what becomes of people who owe her fish. Miss Herring turns up with a deck one day; after that there is a button for it. Whoever runs out of fish can have ten from her, and
// pays back with every fish she is fed. If that takes too long she keeps something as security: a corner of whatever is on the screen, with her teeth in it. What is on the table is table.js, who has won is cards.js.
import { owe, grow, repay, taken, limits, ten, eye } from './cards.js';
import { phi } from './lessons.js';
const HOUR = 36e5, { sin, cos, PI, round, max, min, log, sqrt } = Math, day = () => new Date().toLocaleDateString('en-CA'), N = (x, d = 1) => +x.toFixed(d);

// ---------------- a bite out of the page ----------------
// one corner, as her jaws leave it: a bow of little hollows, one to each tooth. k: which corner, n: how many teeth
function bow(k, n, R) { const P = []; for (let i = 0; i <= n; i++) { const a = PI / 2 * i / n, r = R * (1 + 0.05 * sin(i * 2.7 + k)); P.push([r * cos(a), r * sin(a)]); } let d = `M0 0L${N(P[0][0])} 0`; P[0][1] = 0; P[n][0] = 0; for (let i = 1; i <= n; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * 0.56; d += `A${N(s)} ${N(s)} 0 0 1 ${N(P[i][0])} ${N(P[i][1])}`; } return d + 'Z'; }
const pic = (k, fx, fy, R) => { const S = R * 1.4; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}"><path transform="translate(${fx ? S : 0} ${fy ? S : 0}) scale(${fx ? -1 : 1} ${fy ? -1 : 1})" d="${bow(k, 7, R)}"/></svg>`)}")`; };
// which corner goes first, second and third. On a phone the page is at the foot of the picture, and only its upper corners are hers
function css(n, hand) { const R = hand ? 46 : 62, S = R * 1.4, C = hand ? [[1, 0], [0, 0]] : [[1, 1], [1, 0], [0, 1]], L = C.slice(0, n), pos = ([x, y]) => `${x ? 'right' : 'left'} ${y ? 'bottom' : 'top'}`, img = [...L.map(([x, y], i) => pic(i, x, y, R)), 'linear-gradient(#000 0 0)'].join(','), ps = [...L.map(pos), 'left top'].join(','), sz = [...L.map(() => `${S}px ${S}px`), '100% 100%'].join(','); return `-webkit-mask-image:${img};-webkit-mask-position:${ps};-webkit-mask-size:${sz};-webkit-mask-repeat:no-repeat;-webkit-mask-composite:xor;mask-image:${img};mask-position:${ps};mask-size:${sz};mask-repeat:no-repeat;mask-composite:exclude`; }

export class Dealer {
  constructor(care) { this.c = care; this.t = 3; this.calm = 0; this.shown = -1; }
  // v: how it is written down. on: she has brought the deck. bit: how many corners are gone. due: the day she last said something about it. n: games played
  get s() { const p = this.c.pet; return p ? p.s.deck ??= { v: 1, on: 0, said: 0, bit: 0, due: '', n: 0, sy: 0 } : null; }
  get on() { return !!this.s?.on; } get debt() { const p = this.c.pet; return p ? owe(p.s) : null; }
  get rules() { return !!this.s?.rules; } set rules(v) { if (this.s) this.s.rules = v ? 1 : 0; }
  // her teeth are in the page for as long as she is owed something
  show(n) { if (n === this.shown) return; this.shown = n; let e = document.getElementById('bitten'); if (!n) { e?.remove(); return; } if (!e) document.head.append(e = Object.assign(document.createElement('style'), { id: 'bitten' })); e.textContent = `body:not(.hand) #dock{${css(n, false)}}body.hand #panel{${css(min(n, 2), true)}}`; }
  // ---------------- as time goes by ----------------
  step(dt) {
    const c = this.c, p = c.pet, s = this.s; if (!s || !c.on || c.dead) { this.show(0); return; } if ((this.t -= dt) > 0) return; this.t = 1; const now = Date.now(), D = this.debt; if (D) { if (grow(p.s, now) > 0) { c.save(); c.redo(); } const n = taken(p.s, now); if (n <= s.bit) this.show(s.bit); }
    else if (s.bit) { s.bit = 0; this.show(0); } else this.show(0); const free = c.firsts.free && !c.corner.on && !document.hidden; this.calm = free ? this.calm + 1 : 0; if (this.calm < 10) return;
    if (D) { const n = taken(p.s, now); if (n > s.bit) { s.bit = n; this.show(n); s.due = day(); this.calm = 0; c.snd.shot?.('bite', { v: 0.7 }); c.save(); c.corner.say('mh_loan_bite'); return; } if (now - D.t > 10 * HOUR && s.due !== day()) { s.due = day(); this.calm = 0; c.save(); c.corner.say('mh_loan_due'); return; } }
    if (c.town?.s?.step >= 4) return; if (s.n >= 4 && !s.sy && c.hire?.on) { s.sy = 1; this.calm = 0; c.save(); c.corner.say('rem_cards'); return; }
    if (!s.on && this.ready(now)) { s.on = 1; s.said = now; this.calm = 0; c.save(); c.redo(); c.corner.say('mh_cards_hi', { stay: 18, btn: ['Deal me in', () => this.play()] }); }
  }
  // she waits until there has been some school, or for a few days if nobody cares for school
  ready(now = Date.now()) { const c = this.c, p = c.pet, L = c.lessons?.s.L.more; return p.s.L > 1.25 && p.fat > 0.04 && now - (c.firsts.s?.last ?? 0) > 2 * HOUR && ((L?.n ?? 0) >= 10 || (p.s.age - p.s.start) / 86400 / 7 > 4); }
  play() { const c = this.c; if (c.games.on) return; c.games.job = 'cards'; c.games.start('job'); }
  // ---------------- what comes of it ----------------
  played(up, took) { const s = this.s; if (!s) return; s.n++; void up; if (took && !this.debt) this.paid(); this.c.save(); this.c.redo(); }
  // a fish she was given. Each one counts
  fed() { const c = this.c, p = c.pet, D = this.debt; if (!D) return; const all = repay(p.s, 1), n = this.debt?.n ?? 0; if (all) this.paid(); else if (n <= 3 || n % 4 === 0) c.note(`${n} to go.`, 2.4); c.save(); c.redo(); }
  paid() { const s = this.s, had = s.bit; s.bit = 0; this.show(0); this.c.note('Paid in full.', 3.4); if (had) this.c.hire.queue('mh_loan_paid'); else this.c.corner.hush(); if (had) this.c.snd.shot?.('squelch', { v: 0.5 }); }
  // one line about it, if there is anything to say
  mood() { const D = this.debt, w = this.c.w; if (!D) return ''; const d = Date.now() - D.t; return d > 48 * HOUR ? `You owe ${w.o} ${D.n}. ${w.S} knows where you live.` : d > 12 * HOUR ? `You owe ${w.o} ${D.n} mackerel. ${w.S} has not forgotten.` : ''; }
  // under the food
  due() { const D = this.debt, w = this.c.w; return D ? `You owe ${w.o} ${D.n} mackerel. Any fish you feed ${w.o} counts as one.` : ''; }
  acts(press) { return this.on ? [press('Cards', () => this.play())] : []; }
  // ---------------- what the cards have found out about you ----------------
  page(B, P, H2) {
    const c = this.c, { el, w, name } = c, m = c.games.best.cards ?? {}, tab = m.tab ?? {}, n = m.n ?? 0, L = limits(c.lessons, m), R = c.lessons?.s.L.more.done ? c.lessons.result('more') : null; B.append(H2('Cards')); if (!n) { B.append(P('You have not played a hand yet.')); return; }
    B.append(P(`${n} ${n === 1 ? 'hand' : 'hands'}, in ${m.games ?? 1} ${m.games === 1 ? 'game' : 'games'}, ${m.won ?? 0} of them won.${m.top ? ` The most you have had before you was ${m.top} mackerel.` : ''}`)); const D = this.due(); if (D) B.append(P(D));
    const box = el('div', { className: 'fits' }); box.innerHTML = chart(tab, R, name); B.append(box); B.append(P(L.you ? `You can tell ${ten(L.you)}: of two cards like that you would pick the right one three times in four.` : `${24 - n} more ${24 - n === 1 ? 'hand' : 'hands'}, and the cards can say how fine your eye is.`)); B.append(P(L.her ? `${name} can tell ${ten(L.her)}. That comes from ${w.p} Dots lesson.` : `How fine ${name}’s eye is comes out in the Dots lesson.`));
    if (m.rt?.[0] > 5) B.append(P(`When you are right, it takes you ${m.rt[1].toFixed(2)} s.`)); B.append(P('The cards show their dots for 0.42 s, too short to count them. On half of the hands all the dots are about the same size. On the other half both cards have the same amount of black, so that only the number helps.', 'quiet'));
  }
}
// share right against how hard it was: yours and hers in one picture
function chart(tab, R, name) {
  const W = 340, H = 190, x0 = 40, x1 = W - 12, X = q => x0 + (x1 - x0) * (q - 0.38) / 0.60, Y = p => H - 30 - (H - 44) * max(0, min(1, (p - 0.44) / 0.56)), B = {}; for (const k in tab) { const [a, b] = k.split(':').map(Number), i = round((b / a - 0.40) / 0.10), t = B[i] ??= [0, 0, 0]; t[0] += tab[k][0]; t[1] += tab[k][1]; t[2] += tab[k][0] * b / a; }
  const n = Object.values(tab).reduce((a, t) => a + t[0], 0), w = eye(tab), line = f => `M${Array.from({ length: 41 }, (_, i) => { const q = 0.38 + 0.595 * i / 40; return `${N(X(q))} ${N(Y(f(q)))}`; }).join('L')}`, you = q => 0.94 * phi(log(1 / q) / (Math.SQRT2 * w)) + 0.03, her = R ? q => (1 - 2 * R.s) * phi(log(1 / q) / (Math.SQRT2 * R.w)) + R.s : null, T = (x, y, s, a = 'middle', c = '') => `<text x="${N(x)}" y="${N(y)}" text-anchor="${a}"${c ? ` class="${c}"` : ''}>${s}</text>`;
  let s = `<path class="ax" d="M${x0} ${N(Y(0.5))}H${x1}"/>${T(x0 - 6, Y(1) + 4, '100%', 'end')}${T(x0 - 6, Y(0.75) + 4, '75%', 'end')}${T(x0 - 6, Y(0.5) + 4, '50%', 'end')}<path class="ax" d="M${x0} ${N(Y(0.75))}H${x1}"/>`; for (const [q, t] of [[0.5, '10 and 5'], [0.7, '10 and 7'], [0.9, '10 and 9']]) s += T(X(q), H - 12, t); if (her) s += `<path class="hers" d="${line(her)}"/>`; if (n >= 24) s += `<path class="yours" d="${line(you)}"/>`;
  for (const k in B) { const [m, r, q] = B[k]; if (m < 3) continue; const p = r / m, e = sqrt(max(p * (1 - p), 0.02) / m); s += `<path class="yours thin" d="M${N(X(q / m))} ${N(Y(min(1, p + e)))}V${N(Y(p - e))}"/><circle class="yours" cx="${N(X(q / m))}" cy="${N(Y(p))}" r="${N(2.6 + min(3, sqrt(m) * 0.35))}"/>`; }
  const ly = Y(you(0.62)), lh = her ? Y(her(0.62)) : 0; if (n >= 24) s += T(X(0.62) + 8, ly - 9, 'You', 'start', 'yours'); if (her) s += T(X(0.62) - 8, max(lh, ly + 16) + 16, name, 'end', 'hers'); return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="How often you picked the card with more dots, from easy pairs to hard ones">${s}</svg>`;
}
