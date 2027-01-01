// What the phone tells you while you are away, and when. You choose the topics, the quiet hours and how many a day at most.
// Nothing is sent from anywhere: before the page is left, the tank is run on ahead for two weeks, on a copy of the books, and what would happen in it with
// nobody there is booked with the phone as reminders. Come back, and they are taken back: what you do changes what will happen.
import { Pet, CLOCK } from './pet.js';
import { get, keep, nudge } from './host.js';
import { FOLK, GUESTS } from './web.js';
import { GROWS } from './garden.js';
import { rush } from './firsts.js';
const DAY = 86400, KEY = 'jawz.tell', AHEAD = 14, STEP = 0.1, { max, min, round, floor } = Math, Cap = s => s[0].toUpperCase() + s.slice(1), an = s => `${/^[aeiou]/.test(s) ? 'an' : 'a'} ${s}`;
// k: its name in the books. t: what it is called on the page. u: how much it matters, when there are more than you want in one day
export const TOPICS = [
  { g: 'her', t: 'The shark', L: [{ k: 'hungry', t: 'Hungry', u: 3 }, { k: 'thin', t: 'Getting thin', u: 6 }, { k: 'bored', t: 'Bored for days', u: 4 }, { k: 'danger', t: 'Close to starving', u: 9 }, { k: 'old', t: 'Very old', u: 7 }, { k: 'bell', t: 'Her bell', u: 3, off: true, if: c => c.firsts.has('hours') }, { k: 'sit', t: 'Miss Herring goes home', u: 9 }, { k: 'home', t: 'Back from the sea', u: 8, if: c => c.firsts.has('leave') }, { k: 'hunt', t: 'Trouble in town', u: 10, if: c => c.town?.on }] },
  { g: 'tank', t: 'The tank', L: [{ k: 'gasp', t: 'Oxygen running low', u: 6 }, { k: 'green', t: 'Water turning green', u: 3 }, { k: 'slime', t: 'Slime spreading', u: 3 }, { k: 'bare', t: 'Urchins stripping the rock', u: 4 }, { k: 'wash', t: 'Something has washed in', u: 2 }, { k: 'cam', t: 'The night camera went off', u: 2, if: c => c.cams?.out || c.cams?.s?.n > 0 }, { k: 'ring', t: 'The telephone', u: 2, if: c => c.hire?.on }, { k: 'owe', t: 'What you owe', u: 2, if: c => !!c.cards?.debt }] },
  { g: 'kin', t: 'Family', L: [{ k: 'mate', t: 'A mate has come in', u: 6 }, { k: 'due', t: 'Pups about to be born', u: 8 }, { k: 'choose', t: 'Pups about to leave', u: 8 }] },
  { g: 'reef', t: 'The reef', L: [{ k: 'last', t: 'A kind about to die out', u: 5 }, { k: 'new', t: 'A new kind has moved in', u: 1 }] }];
const FLAT = TOPICS.flatMap(g => g.L), first = () => ({ v: 1, t: Object.fromEntries(FLAT.map(q => [q.k, q.k !== 'new' && !q.off])), quiet: [21, 9], most: 2 });

export class Notify {
  constructor(care) { this.c = care; this.s = first(); try { const s = JSON.parse(get(KEY)); if (s?.v === 1) { this.s = { ...this.s, ...s, t: { ...this.s.t, ...s.t } }; } } catch { /* as it comes */ } this.seen = null; this.job = null; this.wait = 25; }
  save() { keep(KEY, JSON.stringify(this.s)); }
  // ---------------- looking ahead ----------------
  // a little at a time, while you are here: two weeks of yours on a copy of the tank and of the shark, as if nobody came
  step(dt) {
    if (!nudge.on || !this.c.on || !this.c.eco || this.c.lapse) { this.job = null; return; } if (this.job) { if ((this.pause = (this.pause ?? 0) - dt) < 0) { this.pause = 0.1; this.walk(); } return; }
    if ((this.wait -= dt) > 0) return; this.wait = 1200; const E = this.c.eco.twin(), p = this.c.pet && !this.c.dead ? new Pet(JSON.parse(JSON.stringify(this.c.pet.s))) : null; this.job = { E, p, t: 0, at: Date.now(), L: [] };
  }
  walk() {
    const j = this.job, { E, p } = j, n = E.web.news.length; if (p) { E.side(p, STEP * DAY); if (p.s.dead) j.p = null; } else E.live(STEP * DAY); j.t += STEP; for (const e of E.web.news.slice(n)) { const k = { gasp: 'gasp', green: 'green', slime: 'slime', bare: 'bare', lost: 'last', new: 'new', again: 'new' }[e.k]; if (k) j.L.push({ k, a: e.a, t: j.t - STEP / 2 }); } if (j.t >= AHEAD) { this.seen = { at: j.at, L: j.L }; this.job = null; }
  }
  // ---------------- what to say ----------------
  // everything that would come up, in seconds from now
  all() {
    const c = this.c, p = c.pet, F = c.family, L = [], put = (k, t, title, body) => { if (t !== null && t !== undefined && this.s.t[k] && t > 0 && t < AHEAD * DAY * (k === 'due' ? 5 : 1.5)) L.push({ k, t, title, body }); };
    if (p && !p.s.dead) {
      const n = c.name, { S, s, o, p: hers, P } = c.w, a = p.s.trip ? { hungry: null, thin: null, dies: null, bored: null } : p.ahead(); if (p.s.trip) put('home', (p.s.trip.until - Date.now()) / 1000 + 90, 'Something is at the gate', `It is knocking. It has a fin.`); if (p.s.sit?.left > 0) put('sit', p.s.sit.left, 'Miss Herring has gone home', `${n} is all yours again. ${S} has not asked about you.`); put('hungry', a.hungry === null ? null : max(a.hungry, 0.75 * DAY), `${n} is hungry`, `${P} stomach is empty.`); put('thin', a.thin, `${n} is getting thin`, `${S} is living off what fat is left in ${hers} liver.`);
      if (a.dies !== null) put('danger', max(a.dies - 1.6 * DAY, a.dies * 0.6), `${n} will not last much longer`, `${S} has had nothing to eat for ${c.span((a.dies - 1.6 * DAY) * CLOCK + p.s.age - p.s.ate)} of ${hers} time. Feed ${o} today, or ${s} dies.`); put('bored', a.bored, `${n} has nothing to do`, `${S} has gone off ${hers} food. Play with ${o}.`); if (p.s.age < p.span) put('old', (p.span - p.s.age) / CLOCK, `${n} is very old`, `${S} is tired, and has not long to go. ${S} waits for you.`);
      { const T = c.town; if (T?.step_ === 5 && !p.s.trip) put('hunt', T.until, 'Miss Herring', 'You should come. Now.'); }
      if (this.s.t.bell && !p.s.trip && c.firsts.has('hours') && p.lean < 0.45) { const h = rush(p.s.did); if (h !== null) for (let i = 1; i < 6; i++) { const d_ = new Date(); d_.setDate(d_.getDate() + i - (d_.getHours() < h ? 1 : 0)); d_.setHours(h, 4, 0, 0); const t = (d_ - Date.now()) / 1000; if (t > 3 * 3600 && (a.dies === null || t < a.dies)) { put('bell', t, `${n} is ringing`, `It is about the time you usually come.`); } } } const k = F.s.carry, m = F.s.mate; if (k) put('due', (1 - F.due) * 365 * DAY / CLOCK, k.here ? `${n} is about to have pups` : 'A mother is on her way', k.here ? `They come once you look in on ${o}.` : 'She comes in once you open the tank.');
      if (!m && !k && !F.resting && p.s.age < 0.88 * p.span && F.needs().every(q => q.ok)) { const t = (F.s.want - F.s.hope) * 5 * 3600; if (t < (a.thin ?? 1e9)) put('mate', max(t, 1800), 'Somebody has come in from the sea', `A ${p.s.sex === 'f' ? 'male' : 'female'}, and ${p.s.sex === 'f' ? 'he' : 'she'} keeps close to ${n}. ${p.s.sex === 'f' ? 'He' : 'She'} stays for about four days.`); }
      if (F.s.pups.length && F.room && F.gate) { const t = min(...F.s.pups.map(q => q.out)); put('choose', max(t - 0.5 * DAY, 0.3 * t), `${n}’s pups are about to leave`, 'One of them can stay and grow up in the tank. The others go out to sea.'); }
    }
    if (this.seen) { const past = (Date.now() - this.seen.at) / 1000, n = p && !p.s.dead ? `${c.name}’s tank` : 'the tank', said = new Set(); for (const e of this.seen.L) { const t = e.t * DAY - past, q = GROWS[e.a], f = FOLK[e.a] ?? GUESTS[e.a], one = q?.one ?? f?.one ?? 'one of them', many = q?.many ?? one, id = e.k + (e.a ?? ''); if (t < 0 || said.has(id)) continue; said.add(id);
      if (e.k === 'gasp') put('gasp', t, 'The water is short of oxygen', `Fish hang at the surface in ${n}, gasping. Something in there is rotting.`); if (e.k === 'green') put('green', t, 'The water is turning green', `There is too much food in ${n} for the plankton. An open sea gate thins it out.`); if (e.k === 'slime') put('slime', t, 'Slime is spreading over the reef', 'It lives on what is left lying about. Brush it off, and feed a little less.'); if (e.k === 'bare') put('bare', t, 'Urchins are eating the reef bare', 'Take some of them out, or plant kelp where it has gone.');
      if (e.k === 'last') put('last', max(t - DAY, t * 0.5), `The last ${one} is about to go`, `${Cap(q?.likes ?? f?.likes ?? 'what it needs')}: that is what ${q && !q.flora || f ? 'they' : 'it'} would need.`); if (e.k === 'new') put('new', t, `New on the reef: ${q ? many : an(one)}`, 'Have a look, the tank log knows more about it.'); } }
    const w = c.drift.s; if (w && !w.here && w.next && c.eco.web.gate && p && !p.s.dead) put('wash', max(1800, (w.next - Date.now()) / 1000 + 60), 'Something has washed in', `It came up out of the gate, and floats about in ${c.name}’s tank.`);
    const K = c.cams?.out; if (K) put('cam', max(1800, (K.t - Date.now()) / 1000 + 9 * 3600), 'The night camera went off', 'Somebody has been at the bait.');
    const R = c.hire; if (R?.on && !R.offer && R.worn < 0.72 && p && !p.s.dead && !p.s.trip && !(c.town?.s?.step >= 4) && R.s.next) put('ring', max(1800, (R.s.next - Date.now()) / 1000 + 90), 'The telephone is ringing', `It is Mr. Remora, for ${c.name}. He has all day.`);
    const O = c.cards?.debt; if (O && p && !p.s.dead && !p.s.trip) put('owe', max(18 * 3600, (O.t - Date.now()) / 1000 + 86400), 'A reminder', `${c.name} would like ${c.w.p} ${O.n} mackerel back. ${c.w.S} has not said so. ${c.w.S} is looking at you.`);
    return L.sort((a, b) => a.t - b.t);
  }
  // no more than you asked for in a day, never in the quiet hours, and what matters most goes first
  book() {
    const s = this.s, now = Date.now(), days = new Map(), out = [], [q0, q1] = s.quiet, quiet = h => q0 === q1 ? false : q0 < q1 ? h >= q0 && h < q1 : h >= q0 || h < q1;
    for (const e of this.all()) { const d = new Date(now + e.t * 1000); if (quiet(d.getHours())) { if (d.getHours() >= q0 && q0 > q1) d.setDate(d.getDate() + 1); d.setHours(q1, 0, 0, 0); } const day = d.toDateString(), L = days.get(day) ?? days.set(day, []).get(day); L.push({ ...e, at: d.getTime(), u: FLAT.find(v => v.k === e.k).u }); }
    for (const L of days.values()) { L.sort((a, b) => b.u - a.u || a.at - b.at); const keep_ = L.slice(0, s.most).sort((a, b) => a.at - b.at); keep_.forEach((e, i) => { if (i && e.at < keep_[i - 1].at + 40 * 60e3) e.at = keep_[i - 1].at + 40 * 60e3; out.push({ in: round((e.at - now) / 1000), title: e.title, body: e.body }); }); }
    return out.sort((a, b) => a.in - b.in).slice(0, 40);
  }
  // the page is being left, or put away
  leave() { if (nudge.on) nudge.at(this.book()); }
  // ---------------- on the page ----------------
  page(B, P, H2) {
    const { el, press, name } = this.c, s = this.s, again = () => { this.save(); this.c.keeper.fill(); }, box = (t, on, f) => { const b = el('button', { className: 'tick', textContent: t, onclick: () => { f(!on); again(); } }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on); return b; }, hour = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
    B.append(H2('Notifications')); const on = nudge.on; if (on && !this.seen) this.wait = Math.min(this.wait, 0.5); B.append(P(nudge.far ? `When something in ${name ? `${name}’s` : 'the'} tank wants you, your phone says so.` : 'When something in the tank wants you, this computer says so, as long as the page stays open. The app on an iPhone or iPad can do it any time.'), el('div', { className: 'main' }, box('Notifications', on, async v => { const ok = await nudge.ask(v); this.wait = 1; if (v && !ok) this.no = true; else this.no = false; this.c.keeper.fill(); }))); if (this.no) B.append(P(nudge.far ? 'They are switched off for Amity Island in the Settings of your phone.' : 'This browser has been told not to show notifications from here. Its settings for this site can change that.', 'fine')); if (!on) return;
    for (const g of TOPICS) { const u = el('div', { className: 'ticks_' }); for (const q of g.L) if (!q.if || q.if(this.c)) u.append(box(q.t, s.t[q.k], v => { s.t[q.k] = v; })); B.append(el('h3', { textContent: g.g === 'her' && name && !this.c.dead ? name : g.t }), u); }
    const sel = (label, v, list, f) => { const e = el('select', { onchange: () => { f(+e.value); again(); } }); for (const [k, t] of list) e.append(el('option', { value: k, textContent: t, selected: k === v })); return el('label', { className: 'pick' }, el('span', { textContent: label }), e); }, H = Array.from({ length: 24 }, (_, h) => [h, hour(h)]);
    B.append(el('h3', { textContent: 'When' }), sel('Quiet from', s.quiet[0], H, v => { s.quiet[0] = v; }), sel('until', s.quiet[1], H, v => { s.quiet[1] = v; }), sel('At most', s.most, [[1, 'one a day'], [2, 'two a day'], [3, 'three a day'], [5, 'five a day']], v => { s.most = v; }));
    const L = this.book(); B.append(el('h3', { textContent: 'If nobody came from now on' })); if (!L.length) B.append(P('Nothing to report for two weeks.')); else { const u = el('ul', { className: 'diary' }); for (const e of L.slice(0, 8)) { const d = new Date(Date.now() + e.in * 1000), k = floor((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY / 1000 + 0.5); u.append(el('li', {}, el('span', { textContent: `${k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : k < 7 ? d.toLocaleDateString('en', { weekday: 'long' }) : d.toLocaleDateString('en', { month: 'short', day: 'numeric' })}, ${hour(d.getHours())}` }), e.title + '.')); } B.append(u); } if (!this.seen) B.append(P('Still working out what the reef will do. Ask again in half a minute.', 'fine')); void press;
  }
}
