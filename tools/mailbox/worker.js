// The mailbox between the app and a browser (src/box.js, ios/Jawz/Box.swift). A box holds one letter: a tank, packed and locked with a key that only
// its owner's devices have. Nothing here can read it, and nobody hands out boxes: the address of a box is worked out from its key.
//   GET  /v1/<box>?n=<the letter I know>            200 with a letter, or 204 if there is nothing new. x-n says which letter it is, 0 if there is none
//   POST /v1/<box>?n=<the letter I know>&keep=<s>   204 and a new x-n once it lies there. If somebody was faster, 200 with their letter: read that one first. 204 and 0 if the
//                                                   letter I know is gone
//   POST /v1/<box>?drop                             204, and the box is gone
import { DurableObject } from 'cloudflare:workers';

const MOST = 200_000, LONG = 180 * 86400, SHORT = 60;                   // bytes, and seconds without a new letter until a box is cleared away
const HOMES = /^(https:\/\/(linglab\.org|samuelling\.github\.io)|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;          // web pages that may use it. The app sends no origin
const COUNT = 50; let shut = false, asked = 0;                          // one request in fifty is counted, for fifty

export default {
  async fetch(q, env, ctx) {
    const u = new URL(q.url), from = q.headers.get('origin'), H = { 'access-control-allow-origin': from ?? '*', 'access-control-expose-headers': 'x-n', 'cache-control': 'no-store', vary: 'origin' }, say = (status, text = null) => new Response(text, { status, headers: H });
    if (u.pathname === '/') return new Response('The mailbox of Amity Island: https://linglab.org/amity-island/\n', { headers: { 'content-type': 'text/plain' } });
    const id = /^\/v1\/([0-9a-f]{32})$/.exec(u.pathname)?.[1]; if (!id) return new Response(null, { status: 404 }); if (from && !HOMES.test(from)) return new Response(null, { status: 403 }); if (q.method !== 'GET' && q.method !== 'POST') return say(405);
    const who = q.headers.get('cf-connecting-ip') ?? 'here', writes = q.method === 'POST'; if (!(await env.LOOKS.limit({ key: who })).success || writes && !(await env.LETTERS.limit({ key: who })).success) return say(429);
    // everybody together has a ceiling for the month. Over it the boxes stay shut, and every device goes on by itself
    const meter = env.METER.get(env.METER.idFromName('all')); if (Math.random() < 1 / COUNT) ctx.waitUntil(meter.add(COUNT, +env.MONTH).then(v => { shut = v; }).catch(() => {})); if (Date.now() - asked > 3e5) { asked = Date.now(); ctx.waitUntil(meter.add(0, +env.MONTH).then(v => { shut = v; }).catch(() => {})); } if (shut) return say(503);
    const box = env.BOXES.get(env.BOXES.idFromName(id)), n = Math.max(0, Math.floor(+u.searchParams.get('n')) || 0), out = r => new Response(r.b ?? null, { status: r.b ? 200 : 204, headers: { ...H, 'x-n': String(r.n) } });
    if (!writes) return out(await box.look(n)); if (u.searchParams.has('drop')) { await box.empty(); return out({ n: 0 }); }
    if (+q.headers.get('content-length') > MOST) return say(413); const b = new Uint8Array(await q.arrayBuffer()); if (b.length > MOST) return say(413); if (b.length < 29) return say(400);
    return out(await box.lay(b, n, Math.min(LONG, Math.max(SHORT, +u.searchParams.get('keep') || LONG))));
  }
};

export class Box extends DurableObject {
  async look(n) { const l = await this.ctx.storage.get('l'); return !l ? { n: 0 } : l.n === n ? { n } : l; }
  async lay(b, n, keep) { const S = this.ctx.storage, l = await S.get('l') ?? { n: 0 }; if (l.n !== n) return l; const m = Math.max(Date.now(), l.n + 1); await S.put('l', { n: m, b }); await S.setAlarm(Date.now() + keep * 1000); return { n: m }; }
  async empty() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

// how much everybody has asked for this month
export class Meter extends DurableObject {
  async add(k, most) { const S = this.ctx.storage, now = new Date().toISOString().slice(0, 7), s = await S.get('s') ?? { now, n: 0 }; if (s.now !== now) { s.now = now; s.n = 0; } if (k) { s.n += k; await S.put('s', s); } return s.n > most; }
}
