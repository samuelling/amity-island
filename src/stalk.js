// Hunting with your own hands. She lies deep, you steer, and up there against the light a few seals go by. The seals are the ones of hunt.js: they look down now and then, and what one of them sees
// is reckoned there, from how dark she is against what is under her, how far, and how bright the day is. What is added here is how sure they are by now, all of them together, and what that means:
// at the end of it they all know, and are gone. Stay deep, keep under them, and go up all at once. No pictures here, and nothing of the page.
import { hyp } from './len.js';
import { DIM } from './dim.js';
const { A } = DIM, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TIRE = 13, REST = 10;
export const DEEP = L => clamp(11 + 4.2 * L, 16, 30), LAST = 210;          // where she starts, and how long they stay out
export class Stalk {
  constructor(S) {
    this.S = S; const h = S.hunt; h.strip(false); h.on = true; h.next = 0.8; h.quit(1e9); S.mode = 'drive'; this.t = 0; this.tries = 3; this.sure = 0; this.wind = 1; this.spent = false; this.low = 0; this.strike = null; this.best = null; this.done = false; this.calm = 0; this.want = [1, 0, 0]; this.target = null; this.met = 0; this.gone = 0; this.peak = 0;
    this.reach = S.P.reach; S.P.reach = this.reach * 1.35; h.quiet = true;                         // what they notice is reckoned here

    // a place to begin: deep, clear of the rock, and with the raft ahead
    const q = h.raft.p, y = -DEEP(S.P.TL), R = S.rock; let b = null, bs = -1; for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832; for (const r of [30, 38]) { const x = q[0] + Math.cos(a) * r, z = q[2] + Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) > A - 9) continue; let d = 99; for (let k = 0; k <= 5; k++) d = Math.min(d, R ? R.d(x + (q[0] - x) * k / 6, y, z + (q[2] - z) * k / 6) : 99); if (Math.min(d, 9) > bs) { bs = Math.min(d, 9); b = [x, z]; } } } b ??= [q[0] + 30, q[2]]; const l = hyp(q[0] - b[0], q[2] - b[1]) || 1; this.start = { p: [b[0], y, b[1]], n: [(q[0] - b[0]) / l, 0.02, (q[2] - b[1]) / l], u: 1.7 };
  }
  // it is over, and she is as she was
  end() { this.S.P.reach = this.reach; this.S.hunt.quiet = false; }
  // push: she is to sprint. dir: where to, seen from where she is
  steer(dir, push) { this.want = dir; this.push = push; }
  get wet() { return this.S.hunt.wet.filter(s => !this.S.hunt.over(s.p, 0.5)); }
  // dt: seconds. Says what has happened
  step(dt) {
    const S = this.S, h = S.hunt, out = [], st = S.st, m = h.mouth(), U = st.U; if (this.done) return out; this.t += dt; if (h.party && h.party !== this.slow) { this.slow = h.party; h.party.pace *= 0.72; } const go = this.push && !this.spent && this.wind > 0; this.wind = clamp(this.wind + dt * (go ? -1 / TIRE : 1 / REST), 0, 1); if (this.wind <= 0) this.spent = true; if (this.spent && this.wind > 0.25) this.spent = false; S.sprint = go ? 1 : 0; S.steer = this.want; S.gear = 0.80;
    // the last part is hers: she has done this before. Where you point still counts, but she leans toward where it will be by the time she is up there
    { const q = this.strike?.s; if (q && !(q.st && q.st !== 'swim' && q.st !== 'leap')) { const g = hyp(q.p[0] - m[0], q.p[1] - m[1], q.p[2] - m[2]), M = g > 5.5 ? h.meet(m, Math.max(U, 0.5), { p: [q.p[0], q.p[2]], v: [q.v[0], q.v[2]] }) : null, t = clamp(g / Math.max(U, 2), 0, 1), T = M ? M.q : [0, 1, 2].map(i => q.p[i] + q.v[i] * t), d = T.map((v, i) => v - m[i]), l = hyp(...d) || 1, w = hyp(...this.want) || 1, k = 0.72; S.steer = this.want.map((v, i) => 9 * (v / w * (1 - k) + d[i] / l * k)); } } const depth = -st.p[1]; this.low = Math.max(this.low - dt * 1.1, depth);
    // the one she is after: ahead of her and near, and not the one she can no longer get
    const L = this.wet, f = st.f; let b = null, bv = 1e9; for (const s of L) { const d = [0, 1, 2].map(i => s.p[i] - m[i]), l = hyp(...d) || 1, on = (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / l, v = l * (1.7 - on) + (s === this.target ? -4 : 0) + (s.alarm > 0 ? 25 : 0) + (s.wild ? 40 : 0); if (v < bv) { bv = v; b = s; } } this.target = b; this.gap = b ? hyp(b.p[0] - m[0], b.p[1] - m[1], b.p[2] - m[2]) : 99;
    // how sure they are that there is something down there
    let see = 0; for (const s of L) { if (s.alarm > 0) continue; const v = h.sealView(s), c = 1 - Math.exp(-((v.C / v.Ct) ** 3) * 0.9); see = Math.max(see, c * ss(27, 9, v.d)); } if (depth < 2.5 && L.some(s => hyp(s.p[0] - st.p[0], s.p[2] - st.p[2]) < 45)) see = Math.max(see, 0.9); if (!this.strike && depth < 12) { let n = 99; for (const s of L) if (!(s.alarm > 0)) n = Math.min(n, hyp(s.p[0] - st.p[0], s.p[2] - st.p[2])); see = Math.max(see, 0.85 * ss(12, 5, depth) * ss(36, 12, n)); } if (go && !this.strike && depth < 14) see = Math.max(see, 0.55); this.look = see; if (this.gone <= 0) this.sure = clamp(this.sure + dt * (see > 0.10 ? 0.22 * see * (this.strike ? 0.45 : 1) : -0.09), 0, 1); this.peak = Math.max(this.peak, this.sure);
    if (this.sure >= 1 && this.gone <= 0) { this.gone = 11; for (const s of L) if (!(s.alarm > 0)) h.startle(s); out.push({ k: 'seen', strike: !!this.strike }); } if (this.gone > 0 && (this.gone -= dt) <= 0) this.sure = 0.25;
    // up at it: from the moment she sprints with one of them close enough ahead, until she has it or has gone by
    if (!this.strike && go && b && !(b.alarm > 0) && this.gap < 32 && b.p[1] - m[1] > 0.35 * this.gap) { this.strike = { t: 0, from: this.low, min: this.gap, sure: this.sure, s: b }; out.push({ k: 'up', from: this.low }); }
    if (this.strike) { const q = this.strike; q.t += dt; q.min = Math.min(q.min, this.gap); q.U = Math.max(q.U ?? 0, U); if (h.held && !h.held.tow) { this.done = true; S.sprint = 0; out.push({ k: 'got', t: this.t, from: q.from, U: q.U, sure: q.sure, tries: 4 - this.tries, nose: S.sp.p[1] }); return out; } if (q.t > 2.2 && (!go || this.gap > q.min + 7) && (this.gap > 5 || !go) || q.t > 13) { this.strike = null; if (q.min < 14) { this.tries--; out.push({ k: 'missed', near: q.min, left: this.tries }); if (this.tries <= 0) { this.done = true; S.sprint = 0; out.push({ k: 'over', why: 'tries' }); } } } }
    if (!this.done && this.t > LAST && !this.strike) { this.done = true; S.sprint = 0; out.push({ k: 'over', why: 'time' }); } this.met = L.length; return out;
  }
}
