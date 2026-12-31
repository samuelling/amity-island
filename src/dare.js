// A fish held out over the water by hand. She is somewhere below, out of sight, until she has made up her mind; then she comes, nearly straight up. How high she gets is what her muscles, the water
// and gravity make of it (body.js, nerve.js): nothing here lifts her. What is left to you is how high you hold it, and when to let go. No pictures here, and nothing of the page.
import { hyp } from './len.js';
const { min, max, sin, cos, asin, hypot, sqrt, exp } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
// how far up an arm goes that stands on the raft: the middle of the fish, in meters above the water
export const LOW = 0.22, TOP = 2.35;
// how deep she starts her run, and how fast she is by then. Deep enough that nobody has seen her yet
export const RUN = { deep: L => clamp(7.6 + 2.0 * L, 9.5, 16.5), u: L => 1.7 + 0.64 * L, el: 1.02, back: 0.52 };
export class Dare {
  // at: where the hand is, x and z; out: which way the open water lies; r: numbers from 0 to 1, a new one each time
  constructor(S, { at, out = [1, 0], r = Math.random } = {}) { Object.assign(this, { S, at: [...at], out, r, h: 1, want: 1, t: 0, tries: 0, y: 0, keen: 1 }); this.next(); this.park(); this.t2 = 0; }
  // the next fish
  next() { const r = this.r; this.ph = 'gone'; this.t2 = 0; this.held = true; this.got = null; this.wet = false; this.wait = 0; this.nose = -99; this.d = 99; this.eta = 99; this.said = false; this.fell = 0; this.v = 0; this.think = (this.tries ? 1.3 : 2.2) + 3.4 * r() ** 1.6; this.bluff = this.tries > 2 && r() < 0.16; this.easy = false; }
  // out of sight: far down, and going nowhere in particular
  park() { const S = this.S; this.set([this.at[0] + this.out[0] * 14, -34, this.at[1] + this.out[1] * 14], Math.atan2(this.out[1], this.out[0]), 0, 0.8); S.mode = 'drive'; S.steer = [this.out[0] * 9, 0, this.out[1] * 9]; S.sprint = 0; S.gear = 0.14; this.far = true; }
  set(p, yaw, el, u) { const S = this.S, b = S.b, a = -yaw / 2, c = el / 2; b.reset(p[0], p[1], p[2], u); b.q.set([sin(a) * sin(c), sin(a) * cos(c), cos(a) * sin(c), cos(a) * cos(c)]); b.Rm = b.rot(); S.n.reset(); S.st = b.state(); b.spine(49, S.sp); S.biteT = 0; S.scare = 0; }
  // she comes from the open side, a little to the left or to the right, so that you look into her mouth and not at the back of her head
  launch() { const L = this.S.P.TL, d = RUN.deep(L), side = this.r() < 0.5 ? -1 : 1, a = Math.atan2(-this.out[1], -this.out[0]) + side * (0.30 + 0.45 * this.r()), n = [cos(a), sin(a)], back = d * RUN.back; this.n = n; this.from = d; this.set([this.at[0] - n[0] * back, -d, this.at[1] - n[1] * back], a, RUN.el, RUN.u(L)); this.ph = 'rise'; this.t2 = 0; this.far = false; }
  letGo() { if (!this.held || this.got) return false; this.held = false; this.off = this.t; this.hOff = this.h; this.v = 0; return true; }
  // on: a hand holds it out. h: how high. Says what has happened
  step(dt, on, h) {
    const S = this.S, st = S.st, f = st.f, L = S.P.TL, out = []; this.t += dt; S.mode = 'drive'; S.sprint = 0; const fl = hypot(f[0], f[2]) || 1, y0 = this.y = S.sl.height(this.at[0], this.at[1], 24);
    if (this.held) { if (h !== undefined) this.h += (clamp(h, LOW, TOP) - this.h) * min(1, dt * 9); } else if (!this.got) { this.v -= 9.81 * dt; if (this.h < 0.02) { if (!this.wet) { this.wet = true; out.push({ k: 'wet', v: -this.v }); if (this.ph === 'rise' && this.d > 0.8) this.easy = true; } this.v += (-0.45 - this.v) * min(1, dt * 7); } this.h += this.v * dt; }
    const m = S.hunt.mouth(), q = [this.at[0], y0 + this.h, this.at[1]], g = [q[0] - m[0], q[1] - m[1], q[2] - m[2]], w = hypot(g[0], g[2]); this.d = hyp(...g); this.nose = max(this.nose, S.sp.p[1] - y0); this.fish = q;
    if (this.ph === 'gone') { if (this.far) { S.steer = [this.out[0] * 9, 0, this.out[1] * 9]; S.gear = 0.14; } else { S.gear = 0.62; S.steer = [this.out[0] * 5 + f[0] / fl * 3, -8, this.out[1] * 5 + f[2] / fl * 3]; this.t2 += dt; if (st.p[1] < -15 || this.t2 > 5.5) this.park(); else { if (on && this.held && this.wait < this.think * 0.5) this.wait += dt; return out; } } if (this.wet) { this.wait += dt; if (this.wait > 1.2) this.launch(); } else if (on && this.held) { this.wait += dt; if (this.wait > this.think) { this.launch(); out.push({ k: 'comes' }); } } return out; }
    this.t2 += dt;
    // now and then she only wants to see who it is: she lets go of her speed, puts her head out, and goes again. Whoever drops the fish then has fed her all the same
    if (this.ph === 'rise' && this.bluff && this.eta < 1.05 && this.held) { this.ph = 'look'; this.t2 = 0; out.push({ k: 'looks' }); }
    if (this.ph === 'look') { const k = this.t2 > 2.3; S.sprint = 0; S.gear = k ? 0.5 : 0.16; S.steer = k ? [f[0] / fl * 7, -7, f[2] / fl * 7] : [g[0] * 0.4, 9, g[2] * 0.4]; this.eta = 9; if (st.v[1] > 1.1) for (let i = 0; i < 3; i++) S.b.V[i] *= 1 - min(1, dt * 1.5); if (!this.held && !this.got) { this.ph = 'rise'; this.bluff = false; this.easy = true; this.t2 = 0; } else if (this.t2 > 3.6) { this.ph = 'fell'; this.t2 = 1; out.push({ k: 'looked' }); } return out; }
    if (this.ph === 'rise') {
      const V = max(hyp(...st.v), 0.5), gy = max(q[1], y0 + 0.1) - m[1], y = max(gy, 0.6 * L, w * 1.45), l = hyp(g[0], y, g[2]), K = 1.3; let D = [g[0] / l, y / l, g[2] / l].map((x, i) => x * (1 + K) - st.v[i] / V * K); D[1] = max(D[1], 0.5); const n = hyp(...D); S.sprint = 1; S.steer = D.map(v => v / n * 9); if (this.easy) { const q_ = this.d || 1, E = g.map((v, i) => v / q_ * 2.3 - st.v[i] / V * 1.3), e_ = hyp(...E) || 1; S.sprint = this.d > 2 && this.d < 9 && g[1] / q_ > 0.5 ? 1 : 0; S.gear = 0.55; S.steer = E.map(v => v / e_ * 9); } this.eta = gy / max(st.v[1], 0.6);
      // what is still off to the side when she is nearly there: a last twist of the head, as much as she could manage
      if (m[1] < q[1] - 0.2 && w > 0.02) { const k = min(1, w / 0.3) * 0.55 * dt / w; S.b.r[0] += g[0] * k; S.b.r[2] += g[2] * k; }
      if (S.b.sub[2] < 0.3 && st.v[1] > 0.3) { this.ph = 'air'; this.t2 = 0; this.U = st.U; out.push({ k: 'out', U: st.U }); } else if (this.t2 > 11) { this.ph = 'fell'; this.t2 = 0; out.push({ k: 'down', nose: this.nose }); }
    } else if (this.ph === 'air') { S.gear = 0.3; const el = st.v[1] > 0 ? 1.2 : -0.9; S.steer = [f[0] / fl * cos(el) * 9, sin(el) * 9, f[2] / fl * cos(el) * 9]; this.eta = st.v[1] > 0 ? max(0, q[1] - m[1]) / max(st.v[1], 0.4) : 99; if (S.b.sub[1] > 0.7 && S.b.sub[5] > 0.7 && this.t2 > 0.4) { this.ph = 'fell'; this.t2 = 0; out.push({ k: 'down', nose: this.nose }); } }
    else { S.gear = 0.55; S.steer = [f[0] / fl * 7, -7, f[2] / fl * 7]; if (!this.said && (this.t2 > 1.7 || st.p[1] < -7)) { this.said = true; out.push({ k: 'done' }); } }
    // the jaws open on the way, and close on it
    if (!this.got && this.ph !== 'fell') { const R = S.P.reach * 0.9 * sqrt(L / 4) * 1.15; if (this.d / max(st.U, 1) < 0.42 && !S.biteT) S.biteT = 1e-6; if ((this.easy || this.wet || m[1] > q[1] - 0.10 * sqrt(L) || st.v[1] < 0.2 && this.ph === 'air') && this.d < R + (this.easy ? 0.30 : 0.05) && S.biteT) { this.got = { h: q[1] - y0, late: this.held, gap: this.held ? 0 : this.t - this.off, wet: this.wet, w }; S.biteT = max(S.biteT, 0.24); out.push({ k: 'bite', ...this.got }); } }
    return out;
  }
}
void asin; void exp;
