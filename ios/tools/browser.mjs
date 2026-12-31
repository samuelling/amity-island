// node ios/tools/browser.mjs <folder>: the other side of the simulator's round with a browser. A browser with nobody in its tank (the same as in test/box.mjs, at its own pace), which shows a code and
// waits for the app to read it. The letters go through the real mailbox. <folder>/code is the code that is good now, <folder>/said what became of it.
import { Worker } from 'node:worker_threads'; import fs from 'node:fs';
const out = process.argv[2], home = process.env.BOX ?? 'https://amity-mailbox.samuelling.workers.dev', sleep = ms => new Promise(r => setTimeout(r, ms)), said = t => { console.log(new Date().toISOString().slice(11, 19), t); fs.appendFileSync(`${out}/said`, t + '\n'); };
const web = { kept: {}, n: 0, wait: new Map(), turns: 0,
  open() { return this.up = new Promise(ok => { const w = this.w = new Worker(new URL('../../test/box.mjs', import.meta.url), { workerData: { kind: 'web', kept: this.kept, home, fast: 1 } }); w.on('error', e => { said(`fell over: ${e}`); process.exit(1); }); w.on('message', m => { if (w !== this.w) return; if (m.up) ok(); if ('to' in m) { this.wait.get(m.to)?.(m.r); this.wait.delete(m.to); } if (m.reload) { this.kept = m.reload; this.turns++; this.w = null; for (const f of this.wait.values()) f({ gone: true }); this.wait.clear(); this.up = w.terminate().then(() => this.open()); } }); }); },
  async ask(what, o = {}) { await this.up; return new Promise(r => { const i = this.n++; this.wait.set(i, r); this.w.postMessage({ do: what, i, ...o }); }); } };
fs.mkdirSync(out, { recursive: true }); await web.open(); const end = Date.now() + 40 * 6e4; let t = 0, s = {};
// a code is good for ten minutes, and a simulator may take that long to get up
while (Date.now() < end) { s = await web.ask('state'); if (s.name === 'Ida') break; if (!s.key && Date.now() - t > 8 * 6e4) { t = Date.now(); const c = await web.ask('code'); if (typeof c === 'string') { fs.writeFileSync(`${out}/code`, c); console.log('a code is up'); } } await sleep(1000); }
if (s.name !== 'Ida') { said(`nobody came: ${JSON.stringify(s)}`); process.exit(1); }
said(`she came over: ${s.name}, ${s.L} m, after ${web.turns} new page, "${s.heard?.[0]}"`);
// somebody spends five minutes with her here, and puts the browser away
await sleep(4000); await web.ask('use', { s: 300 }); await web.ask('send'); s = await web.ask('state'); said(`and went back: ${s.L.toFixed(3)} m, ${Math.round(s.use)} seconds of company`); while (Date.now() < end) await sleep(1000);
