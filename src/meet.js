// A friend's shark. Hers is packed into a line of letters: name, sex, length, traits, and who it comes from, nothing else. That line goes to the other device in
// one of two ways: straight across, between two iPhones that lie side by side with this page open (ios/Jawz/Meet.swift), or as a link, which anybody can open on
// the website or in the app. The visitor swims in through the sea gate. Both sharks stay where they live, and each of the two tanks gets a litter of its own.
// A pup can be handed over in the same way, and then it does move.
import { SPAN, LATER, IS, KEYS, whole, traits } from './genes.js';
import { FOODS } from './food.js';
import { page as sheet } from './traits.js';
import { FIT } from './family.js';
import { app, get, keep, link } from './host.js';
const HOME = 'https://linglab.org/amity-island/', GENES = [...Object.keys(SPAN).filter(k => !LATER.includes(k)), 'mark'], MIND = [...Object.keys(IS), 'side'], TASTE = [...KEYS].sort(), clamp = (x, a, b) => x < a ? a : x > b ? b : x, byte = (v, lo, hi) => clamp(Math.round((v - lo) / (hi - lo) * 255), 0, 255), back = (b, lo, hi) => lo + b / 255 * (hi - lo), range = k => k === 'mark' ? [0, 1] : k === 'side' ? [-1.8, 1.8] : SPAN[k] ?? IS[k];
// ---------------- a shark as a line of letters ----------------
export function pack(o) {
  const g = whole(o.g), is = o.is ?? {}, B = [1, (o.kind === 'pup' ? 1 : 0) | (o.sex === 'm' ? 2 : 0), Math.round(o.L * 100) >> 8, Math.round(o.L * 100) & 255]; for (const k of GENES) B.push(byte(g[k], ...range(k))); for (const k of MIND) { const [a, b] = range(k); B.push(byte(is[k] ?? (a + b) / 2, a, b)); } for (const k of TASTE) B.push(byte((o.taste?.[k] ?? FOODS[k].like) - FOODS[k].like, -0.5, 0.5));
  for (const t of [o.name, o.from, o.mum, o.dad]) { const u = new TextEncoder().encode((t ?? '').slice(0, 24)); B.push(u.length, ...u); } for (const k of LATER) B.push(byte(g[k], ...range(k))); B.push(B.reduce((a, b) => (a * 31 + b) % 251, 7)); return btoa(String.fromCharCode(...B)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function open(code) {
  try {
    const B = Uint8Array.from(atob(String(code).trim().replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (B[0] !== 1 || B.length > 220 || [...B.slice(0, -1)].reduce((a, b) => (a * 31 + b) % 251, 7) !== B.at(-1)) return null; let i = 4; const L = (B[2] * 256 + B[3]) / 100; if (!(L > 1 && L < 6.6)) return null;
    const o = { kind: B[1] & 1 ? 'pup' : 'shark', sex: B[1] & 2 ? 'm' : 'f', L, g: {}, is: {}, taste: {} }; for (const k of GENES) o.g[k] = +back(B[i++], ...range(k)).toFixed(3); for (const k of MIND) o.is[k] = +back(B[i++], ...range(k)).toFixed(4); for (const k of TASTE) o.taste[k] = +(FOODS[k].like + back(B[i++], -0.5, 0.5)).toFixed(2);
    for (const k of ['name', 'from', 'mum', 'dad']) { const n = B[i++]; if (!(i + n < B.length)) return null; o[k] = new TextDecoder().decode(B.slice(i, i += n)).replace(/[^\p{L}\p{N} .'’\-]/gu, '').trim().slice(0, 18); } if (i + LATER.length < B.length) for (const k of LATER) o.g[k] = +back(B[i++], ...range(k)).toFixed(3); o.g = whole(o.g); return o;
  } catch { return null; }
}

export class Share {
  constructor(care) { this.c = care; this.st = 'idle'; this.guest = null; this.pup = null; if (app) { app.met = m => this.word(m); app.visit = code => this.arrive(code); } }
  // the page has opened: was it opened by a link? The shark is behind the #, a part of the address that browsers keep to themselves
  begin() { if (app) { const code = app.first; app.first = null; if (code) setTimeout(() => this.arrive(code), 900); return; } const read = wait => { const m = /[#&]shark=([\w-]+)/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); setTimeout(() => this.arrive(m[1]), wait); }; read(900); addEventListener('hashchange', () => read(0)); }
  get F() { return this.c.family; } get me() { return get('jawz.me') ?? ''; } set me(v) { keep('jawz.me', v || null); }
  // ---------------- what goes out ----------------
  // the pet, or the pup that is picked
  papers() { const c = this.c, p = c.pet, F = this.F, q = this.pup && F.s.pups.find(v => v.id === this.pup); if (q) { const e = F.s.line.find(v => v.id === q.id), n = id => F.s.line.find(v => v.id === id)?.name ?? ''; return { kind: 'pup', name: '', sex: q.sex, L: q.L, g: q.g, is: q.is, taste: q.taste, from: this.me, mum: n(e?.mum), dad: n(e?.dad) }; } return { kind: 'shark', name: p.s.name, sex: p.s.sex, L: p.s.L, g: p.s.gen, is: p.s.learn?.is, taste: p.s.diet?.taste, from: this.me }; }
  async send() { const o = this.papers(), url = `${HOME}#shark=${pack(o)}`, t = o.kind === 'pup' ? `A white shark pup for your tank${this.me ? `, from ${this.me}` : ''}.` : `${o.name}, a white shark${this.me ? ` from ${this.me}’s tank` : ''}, wants to visit yours.`, how = await link(url, t); if (how === 'copied') this.c.note('The link is copied. Paste it into a message.', 4); if (how && o.kind === 'pup') this.gone(this.pup); }
  // a pup that has been handed over has left
  gone(id) { const F = this.F, q = F.s.pups.find(v => v.id === id); this.pup = null; if (!q) return; const e = F.s.line.find(v => v.id === id); if (e) e.end = 'gift'; q.out = 0; F.s.pups = F.s.pups.filter(v => v !== q); F.sync(); F.save(); this.c.redo?.(); }
  // ---------------- what comes in ----------------
  // a link was opened, on the website or in the app
  arrive(code) { const o = open(code), c = this.c; if (!o) { c.note('That link does not hold a shark.', 4); return false; } document.querySelector('#about.open .x')?.click(); this.guest = o; this.st = 'guest'; if (!c.pet && o.kind === 'pup') { c.given = o; c.go('adopt'); this.guest = null; return true; } this.show(); return true; }
  // why not, if not
  bar(o) {
    const F = this.F, p = this.c.pet, s = F.s, n = this.c.name, T = o.sex === 'f' ? 'She' : 'He'; if (!p || p.s.dead) return 'You need a shark of your own first.'; if (this.c.lapse || F.scene) return 'Not just now. Try again in a minute.'; if (o.kind === 'pup') return F.s.pups.length > 9 ? 'There are too many pups in here already.' : '';
    if (o.L < FIT[o.sex]) return `${T} is not grown up yet: ${o.L.toFixed(1)} m, and it takes ${FIT[o.sex]}.`; if (o.sex === p.s.sex) return `Both are ${o.sex === 'f' ? 'females' : 'males'}. Pups need one of each.`; if (p.s.L < FIT[p.s.sex]) return `${n} is not grown up yet: ${p.s.L.toFixed(1)} m, and it takes ${FIT[p.s.sex]}. Keep the link for later.`;
    if (s.mate) return 'There is a visitor in here already.'; if (s.carry) return s.carry.here ? `${n} is carrying pups already.` : 'There are pups on the way already.'; if (F.resting) return `${n} needs a rest before there can be more pups. Keep the link for later.`; if (p.s.age > 0.88 * p.span) return `${n} is too old for pups now.`; return '';
  }
  letIn(o) { const c = this.c; if (o.kind === 'pup') this.F.gift(o); else this.F.invite(o); this.guest = null; this.stop(); this.st = 'idle'; c.keeper.log(false); c.go('kin'); if (o.kind === 'pup' && app && this.live) this.tell({ t: 'took' }); }
  // ---------------- two phones side by side ----------------
  tell(m) { window.webkit?.messageHandlers?.jawz?.postMessage({ ...m, t: `meet-${m.t}` }); }
  look() { this.st = 'look'; this.live = null; this.tell({ t: 'on', code: pack(this.papers()), name: this.me || 'Somebody' }); this.show(); }
  stop() { if (this.st === 'look' || this.live) this.tell({ t: 'off' }); this.live = null; if (this.st === 'look') this.st = 'idle'; }
  // word from the app: somebody found, how far off, gone again, or not allowed
  word(m) {
    if (m.k === 'found') { const o = open(m.code); if (!o) return; this.live = { o, near: !!m.near, d: null }; this.st = 'look'; this.show(); } if (m.k === 'near' && this.live) { this.live.d = m.d; const e = document.querySelector('#log .gap i'); if (e) e.style.width = `${clamp(100 * (1 - (m.d - 0.1) / 1.4), 3, 100)}%`; if (m.d < 0.16 && !this.bar(this.live.o)) this.letIn(this.live.o); }
    if (m.k === 'lost') { this.live = null; if (this.st === 'look') this.show(); } if (m.k === 'barred') { this.st = 'barred'; this.show(); } if (m.k === 'took' && this.pup) { this.gone(this.pup); this.c.note('The pup is on its way to its new tank.', 4); this.st = 'idle'; this.c.keeper.log(false); }
  }
  // ---------------- on the page ----------------
  show(pup) { if (pup !== undefined) this.pup = pup; this.c.keeper.log(true, 'meet'); }
  // called when the drawer closes
  shut() { this.stop(); this.guest = null; this.pup = null; this.st = 'idle'; }
  acts(out) { const p = this.c.pet; if (p && !p.s.dead) out.push(this.c.press('A friend’s shark', () => { this.st = 'idle'; this.show(null); }, { quiet: true })); }
  gift(out, q) { out.push(this.c.press(`Give ${q.sex === 'f' ? 'her' : 'him'} to a friend`, () => { this.st = 'idle'; this.show(q.id); }, { quiet: true })); }
  page(B, P, H2) {
    const { el, press } = this.c, c = this.c, card = (o, more) => { const T = o.sex === 'f' ? 'her' : 'him', no = this.bar(o); sheet({ ...this.stub(o), c }, B, P, H2, 'mate', () => { if (no) B.append(P(no)); else B.append(el('div', { className: 'go_' }, press(o.kind === 'pup' ? `Take ${T} in` : `Let ${T} in`, () => this.letIn(o)))); more?.(!no); }); };
    if (this.st === 'guest' && this.guest) { const o = this.guest; card(o, () => { if (!app && /iP(hone|ad)/.test(navigator.userAgent)) B.append(el('p', { className: 'fine' }, 'If you have the app: ', el('a', { href: `amityisland://shark/${pack(o)}`, textContent: 'open this in Amity Island' }), '.')); }); return; }
    const q = this.pup && this.F.s.pups.find(v => v.id === this.pup), n = c.name; if (this.st === 'look' && this.live) { card(this.live.o, ok => { if (ok && this.live.near) B.append(P('Or hold the two phones together.', 'fine'), el('div', { className: 'gap' }, el('i'))); }); return; }
    B.append(H2(q ? 'A pup for a friend' : 'A friend’s shark')); if (this.st === 'look') { B.append(P('Looking for another iPhone or iPad close by. Both of you need this page open.', 'big'), el('div', { className: 'gap wait' }, el('i')), press('Stop', () => { this.stop(); this.show(); }, { quiet: true })); return; }
    B.append(P(q ? `${q.sex === 'f' ? 'She' : 'He'} moves to the other tank and grows up there. The first one to open the link gets ${q.sex === 'f' ? 'her' : 'him'}.`.replace(' The first one to open the link gets', ' Send the link to one friend only: whoever opens it gets') : `${n} can have pups with the shark of somebody you know. Each of you gets a litter, and both sharks stay where they live.`));
    const inp = el('input', { type: 'text', maxLength: 18, placeholder: 'Your name, if you like', value: this.me, autocomplete: 'given-name', spellcheck: false }); inp.setAttribute('aria-label', 'Your name'); inp.onkeydown = e => e.stopPropagation(); inp.onchange = () => { this.me = inp.value.trim(); }; B.append(el('div', { className: 'mine' }, inp)); const say = () => { this.me = inp.value.trim(); }; if (this.st === 'barred') B.append(P('The phone has not allowed it. In Settings, under Amity Island, switch on Local Network.', 'big'));
    const row = el('div', { className: 'go_' }); if (app) row.append(press('Hold two phones together', () => { say(); this.look(); })); row.append(press('Send a link', () => { say(); this.send(); }, { quiet: !!app })); B.append(row, P(q ? '' : `The link holds ${n}’s name, size and traits, your name if you give one, and nothing else. Your friend’s shark comes to you the same way.`, 'fine')); void traits;
  }
  // enough of a family for the traits page to draw a stranger
  stub(o) { return { s: { line: [], pups: [], mate: { ...o, name: o.name || (o.kind === 'pup' ? (o.sex === 'f' ? 'A girl' : 'A boy') : '') } }, named: () => null }; }
}
