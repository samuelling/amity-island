// One tank in the app and in a browser. A browser cannot reach your iCloud, so the letters (src/far.js) also go through a mailbox on the internet (tools/mailbox), locked with
// a key that only your own devices have: whoever keeps the mailbox cannot read them. The browser shows a code, the phone reads it with its camera, asks you, and hands over the
// key. The code itself opens nothing but that one conversation, and only for ten minutes.
import { app, get, keep } from './host.js';

const KEY = 'jawz.box', TEN = 600, L = globalThis.location, mine = /^(localhost|127\.0\.0\.1)$/.test(L?.hostname ?? '') ? new URLSearchParams(L.search).get('box') : null, HOME = mine || 'https://amity-mailbox.samuelling.workers.dev';
const parse = t => { try { return JSON.parse(t); } catch { return null; } }, te = new TextEncoder(), td = new TextDecoder(), sub = globalThis.crypto?.subtle, tell = app?.box ? m => window.webkit.messageHandlers.jawzbox.postMessage(m) : null;
export const good = k => typeof k === 'string' && /^[\w-]{22}$/.test(k);
export const mint = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22);
// can it be done here at all?
export const can = !!tell || !!sub && typeof DecompressionStream !== 'undefined' && typeof fetch === 'function';

// ---------------- the lock ----------------
// from the key come the address of the box and what the letters in it are locked with (AES-GCM). ios/Jawz/Box.swift does the same
const hash = async s => new Uint8Array(await sub.digest('SHA-256', te.encode(s))), locks = new Map();
const lock = k => { if (!locks.has(k)) locks.set(k, (async () => ({ at: [...(await hash(`amity-island box ${k}`)).slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join(''), key: await sub.importKey('raw', await hash(`amity-island lock ${k}`), 'AES-GCM', false, ['encrypt', 'decrypt']) }))()); return locks.get(k); };
const through = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
export async function close(k, text) {
  const { at, key } = await lock(k), b = await through(te.encode(text), CompressionStream), iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await sub.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(at) }, key, b)), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out;
}
export async function unclose(k, b) { const { at, key } = await lock(k); return td.decode(await through(await sub.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: te.encode(at) }, key, b.slice(12)), DecompressionStream)); }

// ---------------- the way there ----------------
// n: the letter I know already. An answer has the number of the letter that lies there now (0: none), and its text if that is another one. bad: it cannot be opened.
// No connection is an error
const said = async (k, r) => { if (!r.ok) throw new Error(`mailbox ${r.status}`); const n = +r.headers.get('x-n'); if (r.status !== 200) return { n }; try { return { n, text: await unclose(k, new Uint8Array(await r.arrayBuffer())) }; } catch { return { n, bad: true }; } };
const reach = async (k, n, more = '', o = {}) => said(k, await fetch(`${HOME}/v1/${(await lock(k)).at}?n=${n}${more}`, { cache: 'no-store', ...(typeof AbortSignal.timeout === 'function' ? { signal: AbortSignal.timeout(15000) } : {}), ...o })), native = async m => { const r = await tell(m); if (!(r?.n >= 0)) throw new Error('mailbox'); return r; };
export const wire = {
  look: (k, n) => tell ? native({ do: 'look', key: k, n }) : reach(k, n),
  lay: async (k, text, n, secs = 0) => { if (tell) return native({ do: 'lay', key: k, n, text, keep: secs }); const b = await close(k, text); return reach(k, n, secs ? `&keep=${secs}` : '', { method: 'POST', body: new Blob([b]), keepalive: b.length < 6e4 }); },
  drop: k => tell ? native({ do: 'drop', key: k }) : reach(k, 0, '&drop', { method: 'POST' })
};
// what the app was opened with: a code, or a friend's shark
export const opened = async () => { if (!tell) return null; try { return await tell({ do: 'opened' }); } catch { return null; } };

// ---------------- your box ----------------
export class Box {
  // t: when the key was made or thrown away, by whichever device did it. lent: it came with a letter from iCloud, not from a code
  constructor() { const s = parse(get(KEY)), o = s?.v === 1 ? s : {}; this.key = good(o.k) ? o.k : null; this.t = o.t > 0 ? o.t : 0; this.lent = !!o.lent; this.first = ''; this.came = t => { this.first = t; return false; }; this.clear(); }
  clear() { this.n = 0; this.empty = this.lost = this.wish = false; this.next = this.sure = null; this.seen = -1e9; this.fails = this.rest = 0; }
  get on() { return !!this.key; }
  put_() { keep(KEY, this.key || this.t ? JSON.stringify({ v: 1, k: this.key, t: this.t, ...(this.lent ? { lent: true } : {}) }) : null); }
  // whoever has only the old key is told where everybody went
  join(k, t = Date.now(), lent = false, tell = true) { if (!good(k)) return; const old = this.key; if (k !== old) this.clear(); this.key = k; this.t = t; this.lent = lent; this.put_(); if (tell && old && old !== k) this.bye(old, { v: 1, moved: k }); }
  leave(t = 0) { this.key = null; this.t = t; this.lent = false; this.clear(); this.put_(); }
  async bye(k, m) { try { let n = 0; for (let i = 0; i < 5; i++) { const r = await wire.lay(k, JSON.stringify(m), n, 60 * 86400); if (!r.text && !r.bad) return true; n = r.n; } } catch { /* they are left with a box that nobody else has */ } return false; }
  // before the tank starts: is there anything new? It does not wait long
  begin(ms = 2500) { return this.on && can ? Promise.race([this.look(), new Promise(r => setTimeout(r, ms))]) : null; }
  look() { this.wish = true; return this.go(); }
  put(text) { this.next = text; return this.go(); }
  // One thing after the other. Only the newest letter counts. If somebody was faster, theirs is read first, and ours goes out again if it still holds
  go() {
    if (!this.key || this.next === null && !this.wish) return this.work ?? Promise.resolve(); return this.work ??= (async () => {
      try {
        for (let i = 0; i < 9 && this.key && (this.next !== null || this.wish); i++) {
          const k = this.key, t = this.next, r = await (t === null ? wire.look(k, this.n) : wire.lay(k, t, this.n)); if (k !== this.key) continue; this.wish = this.lost = false; this.n = r.n; this.empty = !r.n; this.seen = performance.now(); this.fails = this.rest = 0;
          if (t !== null && !r.text && !r.bad) { this.sure = null; if (this.next === t) this.next = null; } if (r.text) { this.sure = null; const ours = this.came(r.text); if (t !== null && !ours && this.next === t) this.next = null; }
        }
      } catch { this.lost = true; this.wish = false; this.rest = performance.now() + Math.min(12e4, 4e3 * 2 ** this.fails++); } finally { this.work = null; }
    })();
  }
  // once a second, while somebody can see the page. gap: seconds between two looks
  tick(gap) { if (!this.on || this.work) return; const now = performance.now(); if (now < this.rest) return; if (this.next !== null) this.go(); else if (now - this.seen > gap * 1000) this.look(); }
  // a page that is being closed has no time to lock anything. So a letter lies ready, and leaves by itself
  async ready(text) { const k = this.key, n = this.n; if (!k || tell || this.getting) return; this.getting = true; try { const b = await close(k, text), { at } = await lock(k); if (k === this.key && n === this.n) this.sure = { b, at }; } catch { /* the next one */ } this.getting = false; }
  last() { const s = this.sure; this.sure = null; if (s && s.b.length < 6e4) navigator.sendBeacon?.(`${HOME}/v1/${s.at}?n=${this.n}`, new Blob([s.b])); }
}
export const box = new Box();

// ---------------- the handshake ----------------
// The side that shows the code. by: what this browser is called. have: the shark that lives here, if any. key: its box, if it has one. then: what came of it
export function show(by, have, key, then) {
  const t = mint(), me = { code: t, until: Date.now() + TEN * 1000, state: 'making', stop: () => { if (me.state === 'open') wire.drop(t).catch(() => {}); me.state = 'over'; clearTimeout(me.timer); } }; let n = 0, tries = 0; const end = (state, a = null) => { me.state = state; then(a); };
  const wait = async () => {
    if (me.state !== 'open') return; if (Date.now() > me.until) return end('old');
    if (typeof document === 'undefined' || !document.hidden) try { const r = await wire.look(t, n); if (me.state !== 'open') return; const a = r.text ? parse(r.text) : null; if (a?.v === 1 && (good(a.key) || a.no)) { wire.drop(t).catch(() => {}); return end(a.no ? 'no' : 'done', a.no ? null : a); } if (!r.n) return end('old'); n = r.n; } catch { /* once more */ }
    me.timer = setTimeout(wait, tries++ < 60 ? 2000 : 3500);
  };
  me.ready = wire.lay(t, JSON.stringify({ v: 1, ask: true, by, have, ...(key ? { key } : {}) }), 0, TEN + 30).then(r => { if (me.state !== 'making') { wire.drop(t).catch(() => {}); return; } n = r.n; me.state = 'open'; me.timer = setTimeout(wait, 1500); }, () => { if (me.state === 'making') me.state = 'lost'; }); return me;
}
// The side that has read it: who is asking?
export async function read(t) {
  if (!good(t)) return { why: 'old' }; let r; try { r = await wire.look(t, 0); } catch { return { why: 'lost' }; } const q = r.text ? parse(r.text) : null; if (q?.v !== 1 || !q.ask) return { why: 'old' };
  return { t, n: r.n, by: String(q.by ?? '').slice(0, 40) || 'A browser', have: q.have && typeof q.have.name === 'string' && q.have.L > 0 ? { name: q.have.name.slice(0, 40), L: +q.have.L } : null, key: good(q.key) ? q.key : null };
}
// and the answer: the key, or no. False if the code was used up meanwhile
export const answer = async (q, a) => { const r = await wire.lay(q.t, JSON.stringify({ v: 1, ...a }), q.n, TEN); return !r.text && !r.bad && r.n > 0; };
