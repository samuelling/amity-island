// The sound on a phone: iOS takes it away now and then, and does not always give it back. A make-believe context does to it what Safari's has been seen to do; does it come back by itself, and how soon? On its own: node test/sound.mjs
import fs from 'node:fs'; import { Sound } from '../src/sound.js';
const map = JSON.parse(fs.readFileSync(new URL('../assets/sounds.json', import.meta.url)));
export async function soundTests(ok) {
  const G = globalThis, was = { window: G.window, document: G.document, setTimeout: G.setTimeout, setInterval: G.setInterval }; let now = 0, jobs = [], made = [];
  const param = () => ({ value: 1, setTargetAtTime() {}, cancelScheduledValues() {} }), node = () => ({ gain: param(), frequency: param(), pan: param(), playbackRate: param(), delayTime: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {}, disconnect() {}, start() {} });
  // state: what it says; goes: whether its clock really runs. ill: 'liar' says it is running and stands still until it has been stopped and started; 'taken' is held by a call until that ends; 'dead' never comes back
  class Fake { constructor() { this.state = 'running'; this.goes = true; this.t = 0; this.ill = null; this.kicks = 0; this.sampleRate = 4000; this.destination = {}; made.push(this); for (const k of ['Gain', 'BiquadFilter', 'DynamicsCompressor', 'Convolver', 'Delay', 'BufferSource', 'StereoPanner']) this['create' + k] = node; }
    get currentTime() { return this.t; } createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; } close() { this.state = 'closed'; this.goes = false; return Promise.resolve(); }
    suspend() { this.kicks++; if (this.ill === 'liar') this.ill = null; this.state = 'suspended'; this.goes = false; return Promise.resolve(); } resume() { if (this.ill === 'taken') return new Promise(() => {}); if (this.state === 'running') return Promise.resolve(); this.state = 'running'; this.goes = this.ill !== 'dead'; return Promise.resolve(); } }
  try {
    G.document = { hidden: false }; G.window = { AudioContext: Fake }; Object.defineProperty(G, 'navigator', { value: {}, configurable: true }); G.setTimeout = (f, ms) => { jobs.push([now + ms, f]); return jobs.length; }; G.setInterval = (f, ms) => { const go = () => { f(); jobs.push([now + ms, go]); }; jobs.push([now + ms, go]); return 1; };
    const run = async (secs, until) => { const end = now + secs * 1000, t0 = now; while (now < end) { now += 20; const C = made.at(-1); if (C.goes) C.t += 0.02; const due = jobs.filter(j => j[0] <= now); jobs = jobs.filter(j => j[0] > now); for (const [, f] of due) f(); await null; await null; await null; if (until?.()) return (now - t0) / 1000; } return until ? 999 : 0; };
    const S = new Sound('none'); S.thrift = true; S.buf = {}; S.map = map; S.lag = 0; S.set(true); const C = () => made.at(-1), good = () => C().goes && C().state === 'running';
    await run(600); ok('sound left alone in ten good minutes: stopped for nothing', C().kicks, 0, 0);
    const ill = async (k, state) => { C().ill = k; C().goes = false; C().state = state; return run(30, good); };
    ok('a clock that stands still while the context says it runs: sound again after', await ill('liar', 'running'), 0.5, 3, 's');
    C().ill = 'taken'; C().goes = false; C().state = 'interrupted'; await run(40); C().ill = null; ok('taken by a call: back after the call is over', await run(30, good), 0, 4, 's');
    await run(30); const n = made.length; ok('a context that is lost for good: a new one after', await ill('dead', 'running'), 2, 9, 's'); ok('and just one', made.length - n, 1, 1);
    await run(30); C().ill = 'liar'; C().goes = false; S.again(); ok('back from the control center: sound after', await run(30, good), 0, 0.6, 's');
    G.document.hidden = true; await C().suspend(); await run(60); ok('out of sight it stays silent', +good(), 0, 0); G.document.hidden = false; S.again(); ok('in sight again: sound after', await run(30, good), 0, 0.6, 's');
    // single sounds: a crowd of them is held back, but never for longer than they last
    let played = 0; const src = C().createBufferSource; C().createBufferSource = () => { played++; return src(); }; for (let i = 0; i < 60; i++) S.shot('bonk', { v: 1 }); const crowd = played; C().goes = false; await run(0.4); C().goes = true; await run(12); played = 0; S.shot('bonk', { v: 1 }); ok('sixty at once: played', crowd, 15, 24); ok('and the next one after them is heard', played, 1, 1);
    S.set(false); const k = C().kicks; S.again(); C().goes = false; await run(30); ok('switched off, it is left alone', C().kicks - k + made.length - n - 1, 0, 0);
  } finally { for (const k in was) if (was[k] === undefined) delete G[k]; else G[k] = was[k]; }
}
if (process.argv[1]?.endsWith('sound.mjs')) { let bad = 0; await soundTests((name, v, lo, hi, u = '') => { const p = v >= lo && v <= hi; if (!p) bad++; console.log(`${p ? 'ok  ' : 'FAIL'} ${name}: ${v.toFixed(2)} ${u} (expected ${lo} to ${hi})`); }); process.exit(bad ? 1 : 0); }
