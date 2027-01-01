// Shark for hire. Somebody with a telephone has stuck himself to her, and now there is a toothpaste that wants her smile and a hospital show that wants to jump over her. One call a day or so; you take
// it, or you do not. Every job leaves a page in the press book, and a little less of her: nothing on the screen counts that, but she swims deeper, comes up later, and one day she stays in. Rest and play
// bring her back. So does biting somebody, which is a pity, because it also makes her famous.
// Who calls and when is worked out here, without a picture (test/hire.mjs). The jobs themselves are in jobs.js, the pages of the press book in press.js, and the voice on the telephone is agent.js.
import { DIM } from './dim.js';
import { hyp } from './len.js';
const { A } = DIM, HOUR = 36e5, DAY = 864e5, { min, max, abs, random, floor } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[random() * L.length | 0];
// L: how long she has to be. n: after how many jobs. wear: what it takes out of her. fame: what it adds. pay: in mackerel
export const JOBS = {
  tooth: { t: 'Pearly Gates toothpaste', say: o => `A toothpaste wants ${o.P} smile. ${o.S} swims at the camera, and you take the picture while ${o.p} mouth is open.`, L: 1.3, n: 0, wear: 0.13, fame: 2, pay: 200 },
  ski: { t: 'Jump the shark', say: (o, n = 0) => `${n ? `Season ${11 + n} of “Amity General”, a hospital show.` : '“Amity General” is a hospital show in its eleventh season, and the writers have run out of illnesses.'} The surgeon has to water-ski over ${o.o}, with a kidney. ${o.S} jumps as well, and you say when.`, L: 2.2, n: 1, wear: 0.15, fame: 4, pay: 340, line: 'rem_jump' },
  cage: { t: 'Look a shark in the eye', say: o => `Two tourists, one cage. The deeper it hangs, the more they pay. Pull it up before ${o.s} loses patience.`, L: 2.3, n: 1, wear: 0.16, fame: 3, pay: 400 },
  fin: { t: 'A part in a picture', say: o => `The mechanical one has sunk. They need a fin, and nothing but a fin. Hold ${o.o} at the right depth.`, L: 2.0, n: 2, wear: 0.15, fame: 6, pay: 650 },
  villain: { t: 'A man with a trapdoor', say: o => `He is going to give a speech. ${o.S} circles under the trapdoor, and you pull the lever at the right word.`, L: 2.6, n: 3, wear: 0.17, fame: 5, pay: 1000 },
  law: { t: 'The bar association', say: o => `Their charity swim. ${o.S} only has to chase them a little.`, L: 2.4, n: 3, wear: 0.10, fame: 3, pay: 250 } };
export const IDS = Object.keys(JOBS), SHY = 0.72, TIRED = 0.42;
export const blank = () => ({ v: 1, on: 0, t0: 0, fame: 0, worn: 0, at: 0, n: 0, did: {}, next: 0, offer: null, no: 0, bit: 0, clips: [] });
// her own pace, back to herself: in about six quiet days. play: how well entertained she is, 0 to 1
export const ease = (s, now, play = 0.5) => { const d = clamp((now - (s.at || now)) / DAY, 0, 60); s.at = now; s.worn = max(0, s.worn - d * (0.11 + 0.10 * play)); };
// what the telephone is about next. L: her length
export function pick(s, L, r = random) { const C = IDS.filter(k => JOBS[k].L <= L && JOBS[k].n <= s.n && k !== s.last); if (!s.n && C.includes('tooth')) return 'tooth'; const W = C.map(k => s.did[k] ? 0.5 / s.did[k].n : 3); let u = r() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < C.length; i++) if ((u -= W[i]) < 0) return C[i]; return C[0] ?? null; }
// does she come out for it, or is it one of those days
export const comes = (s, r = random) => s.worn < SHY || r() < 0.25;

export class Hire {
  constructor(care) { this.c = care; this.t = 4; this.calm = 0; }
  get s() { const p = this.c.pet; return p ? p.s.star ??= blank() : null; }
  get on() { return !!this.s?.on; } get offer() { const q = this.s?.offer; return q && JOBS[q.k] ? q : null; } get worn() { return this.s?.worn ?? 0; } get tired() { return this.worn > TIRED; }
  words() { const c = this.c, w = c.w, n = c.name; return { S: w.S, s: w.s, o: w.o, p: w.p, P: `${n}’s`, n }; }
  // what somebody still wants to say, when there is a quiet moment
  queue(...L) { const s = this.s; if (s) (s.say ??= []).push(...L); }
  // ---------------- as time goes by ----------------
  step(dt) {
    const c = this.c, p = c.pet, s = this.s; if (!s || !c.on || c.dead) return; if (this.snap && (this.snap.t -= dt) <= 0) { const q = this.snap; this.snap = null; this.front(q.a).catch(e => console.warn('the front page', e)); } if ((this.t -= dt) > 0) return; this.t = 1;
    const now = Date.now(); ease(s, now, p.s.mind); if (s.offer && now - s.offer.t > 30 * HOUR) { s.offer = null; s.next = now + (6 + 6 * random()) * HOUR; c.redo(); } const free = c.firsts.free && !c.corner.on && !document.hidden, hunted = c.town?.s?.step >= 4; this.calm = free ? this.calm + 1 : 0;
    if (this.calm < 9) return; if (hunted) { if (s.on && !s.guard) { s.guard = 1; this.calm = 0; c.corner.say('rem_guard'); } return; } s.guard = 0; if (s.say?.length) { this.calm = 0; c.corner.say(s.say.shift()); return; }
    if (!s.on) { if (p.s.age - p.s.start < 3 * 7 * 86400 || p.s.L < 1.3 || now < s.next || now - (c.firsts.s?.last ?? 0) < 2 * HOUR || p.fat < 0.05) return; this.call(); return; }
    if (!s.offer && now > s.next) { const k = pick(s, p.s.L); if (k) { s.offer = { k, t: now }; c.save(); c.redo(); } this.told = null; } if (s.offer && this.told !== s.offer.t) this.call();
  }
  // the telephone rings, and he is already talking
  call() {
    const c = this.c, s = this.s, q = s.offer; this.calm = 0; c.snd.phone?.(); if (!s.on) { c.corner.say('rem_hi', { stay: 16, btn: ['Who are you?', () => this.meet()] }); s.next = Date.now() + 20 * HOUR; c.save(); return; } this.told = q.t; c.corner.say(`${JOBS[q.k].line ?? `rem_${q.k}`}_${s.did[q.k] ? 2 : 1}`, { stay: 14, btn: ['Tell me more', () => this.ask()] });
  }
  meet() { const c = this.c, s = this.s, w = this.words(); c.ask.put(`A remora. He sticks to whatever is going places, and he has stuck to ${w.n}. He says he is ${w.p} agent. He takes ninety percent.`, [['Let him stay', () => { s.on = 1; s.t0 = Date.now(); s.next = Date.now() + 45e3; this.queue('mh_sy'); c.save(); c.corner.say('rem_deal'); c.redo(); }], ['Peel him off', () => { s.next = Date.now() + (26 + 20 * random()) * HOUR; s.no++; c.save(); c.corner.say('rem_peel'); }, true]], { T: 0, head: 'Sy Remora, Talent' }); }
  ask() { const c = this.c, q = this.offer; if (!q || c.games.on) return; const J = JOBS[q.k]; c.corner.hush(); c.ask.put(J.say(this.words()), [['Take it', () => this.take()], ['Turn it down', () => this.refuse(), true]], { T: 0, head: J.t }); }
  refuse() { const c = this.c, s = this.s, q = this.offer; if (!q) return; s.offer = null; s.last = q.k; s.no++; s.next = Date.now() + (9 + 7 * random()) * HOUR; c.save(); c.corner.say('rem_no'); if (this.tired || s.n > 2 && random() < 0.4) this.queue('mh_no'); c.redo(); }
  take() {
    const c = this.c, s = this.s, q = this.offer; if (!q) return; if (c.journey.away || c.dead) { c.note(`${c.name} is not in.`, 3); return; }
    if (!comes(s)) { s.offer = null; s.last = q.k; s.next = Date.now() + (10 + 8 * random()) * HOUR; c.save(); c.corner.say('rem_shy'); this.queue('mh_shy'); c.mind?.idle(); c.note(`${c.name} stays where it is dark.`, 5); c.redo(); return; } c.games.job = q.k; c.games.start('job');
  }
  // ---------------- and afterwards ----------------
  // r: { ok: 0 to 1, line: who says what about it, pic: a picture, clip: what the page needs to know }
  done(k, r) {
    const c = this.c, s = this.s, J = JOBS[k], now = Date.now(); if (!s) return; ease(s, now, c.pet.s.mind); s.n++; s.last = k; const d = s.did[k] ??= { n: 0, best: 0 }; d.n++; d.best = max(d.best, +(r.ok ?? 0).toFixed(2)); if (s.offer?.k === k) s.offer = null; s.worn = clamp(s.worn + J.wear * (0.8 + 0.4 * random()), 0, 1); s.fame += J.fame * (0.5 + (r.ok ?? 0.5)); s.next = now + (9 + 8 * random()) * HOUR; c.pet.thrill?.(0.1);
    if (s.n === 4) this.queue('mh_fame'); else if (s.n > 1 && s.worn > TIRED) this.queue(s.worn > SHY - 0.1 ? 'mh_worn_b' : 'mh_worn'); this.clip({ k, t: now, ...(r.clip ?? {}) }); this.owed = true; c.save(); c.redo();
  }
  clip(q) { const L = this.s.clips; L.unshift(q); if (L.length > 24) L.length = 24; }
  // her share. It is let down to her when the cameras have gone
  share() { if (!this.owed) return; this.owed = false; const c = this.c; setTimeout(() => { if (c.on && !c.dead && !c.journey.away && !c.games.on) { const a = c.ahead(3), T = c.mind.toys, was = T.food; T.food = 'mackerel'; T.feed(a[0], a[1]); T.food = was; c.note(`${this.words().P} share.`, 4); } }, 2600); }
  // she has had hold of somebody (bathers.js). It does her good, and him too. a: who it was. The paper has a picture of it
  bitten(a) { const s = this.s, now = Date.now(); if (!this.on || a?.dummy) return; s.bit++; s.worn = 0; s.fame += 20; s.next = min(s.next || now, now + 0.5 * HOUR); s.at = now; this.queue(...(s.bit > 1 ? ['rem_again'] : ['rem_famous', 'mh_bit'])); this.snap = { a, t: 0.10 }; }
  // from in front of her, and a little to the side, as somebody would have it who was there by accident
  async front(a) {
    const c = this.c, S = c.sim, s = this.s, TL = S.P.TL, M = S.hunt.mouth(), f = S.st.f, l = hyp(f[0], 0, f[2]) || 1, g = [f[0] / l, 0, f[2] / l], top = S.sl.height(M[0], M[2], 14), high = M[1] > top - 1.1, go = 1.0 + 0.30 * TL, by = 1.6 + 0.62 * TL; let p = null; for (const e of [1, -1]) { const q = [M[0] + g[0] * go - g[2] * e * by, high ? top + 0.55 : M[1] + 0.35, M[2] + g[2] * go + g[0] * e * by]; if (max(abs(q[0]), abs(q[2])) < A - 1 && (S.rock?.d(...q) ?? 9) > 0.5) { p = q; break; } } if (!p) return;
    const t = Date.now(); this.clip({ k: 'bit', t, who: a?.w?.name ?? 'Somebody', n: s.bit }); c.save(); const E = S.eco; let red = null; const cv = await c.picture({ p, q: [M[0] - g[0] * 0.28 * TL, M[1] + 0.05, M[2] - g[2] * 0.28 * TL], w: 1000, h: 560, half: 0.29, look: { lamp: 16 }, before: () => { if (E?.mk) { red = E.mk; E.mk = red.slice(-1); } }, after: () => { if (red) E.mk = red; } }), b = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.9)); if (b) await (await import('./press.js')).file(t, b, [0.5, 0.5, 1, 1.786], true);
  }
  // what they paid, and where it went
  pay(k) { const J = JOBS[k], all = J.pay, his = floor(all * 0.9), cost = all - his - 1; return `They paid ${all} mackerel. Mr. Remora gets ${his}, and ${cost} went on expenses. The other one is ${this.c.name}’s.`; }
  // one line about her, if it shows
  mood() { const w = this.c.w, v = this.worn; return v > SHY ? `${w.S} keeps to the dark end of the tank.` : v > TIRED ? `Tired. ${w.S} has stopped looking at cameras.` : ''; }
  // ---------------- under Play ----------------
  acts(press, pair) { const c = this.c, s = this.s; if (!this.on) return []; const q = this.offer, B = []; if (q) { const b = press(JOBS[q.k].t, () => this.ask()); b.classList.add('call'); B.push(b); } if (s.clips.length) B.push(press('Press book', () => c.keeper.log(true, 'press'), { quiet: true })); return B.length > 1 ? [pair(...B)] : B; }
}
void any;
