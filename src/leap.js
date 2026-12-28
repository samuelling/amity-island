// The big leap. A board in the shape of a seal lies on the water, and as long as you hold on it is pulled along. She follows from below and behind, out of sight, and the
// longer she is led on the farther down she drops for her run. Let go and she comes. How high she gets is what her muscles, the water and gravity make of it (body.js,
// nerve.js): nothing here lifts her. Hold on for too long and she has seen what it is. No pictures here, and nothing of the page.
import { hyp } from './len.js';
import { DIM } from './dim.js';
const { min, max, sqrt, sin, cos, atan2, asin, PI } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => atan2(sin(a), cos(a));
// the deep open half of the tank, where the board goes about; how long it takes her to get as deep as she goes, in seconds. How long she can be led on is another matter, and a little different every time
const { H } = DIM, OPEN = { x: [16, 62], z: [-58, 58] }, WHOLE = 19;
export class Leap {
  constructor(S) { const h = S.hunt; Object.assign(this, { S, ph: 'tow', t: 0, held_: 0, armed: false, keen: 1, whole: 14 + 8 * h.r(), nose: -99, yaw: PI / 2, x: 44, z: -26, bend: 0, k: sqrt(S.P.TL / 4), L: clamp(0.42 * S.P.TL, 0.6, 1.9) }); this.low = min(H - 26, 26 * this.k + 4); this.goal = 0.42 * this.low; h.tow(this.x, this.z); Object.assign(h.decoy, { L: this.L, by: true }); this.haul(0); }
  get board() { return this.S.hunt.decoy; }
  // how far ahead of her the board has to lie for a run that ends nearly upright. Fitted to runs of hers from 1.4 to 5.2 meters (test/games.mjs): the deeper and the heavier, the longer it takes her
  ahead(d) { return max(1, 0.40 * d + 2 * this.S.P.TL - 4.3); }
  // where she starts from, already behind it and down
  get start() { const c = cos(this.yaw), s = sin(this.yaw), d = this.ahead(this.goal); return { p: [this.x - c * d, -this.goal, this.z - s * d], n: [c, 0, s] }; }
  // how much too far on (or not far enough) the board lies for a straight run: 0 is right
  get miss() { const { st } = this.S, g = (this.v ?? 0) / 2.2, B = this.board.p, b = [B[0] + cos(this.yaw) * g, 0, B[2] + sin(this.yaw) * g], f = st.f, l = hyp(f[0], f[2]) || 1, d = this.ahead(max(0, -st.p[1])); return hyp(b[0] - st.p[0] - f[0] / l * d, b[2] - st.p[2] - f[2] / l * d); }
  // the board goes the way a seal does: a dash, then a rest. bend: which way it is pulled, -1 to 1
  haul(dt) {
    const b = this.board; if (!b) return; const on = this.ph === 'tow', w = (this.t + 3.2) % 5.2, go = on ? (1.25 + 0.17 * this.S.P.TL) * (w < 2.4 ? 1.45 : 0.62) : 0; this.v = (this.v ?? go) + (go - (this.v ?? go)) * min(1, dt * (on ? 1.6 : 2.2)); let turn = this.bend * 0.5; const X = this.x + cos(this.yaw) * 14, Z = this.z + sin(this.yaw) * 14, out = max(OPEN.x[0] - X, X - OPEN.x[1], OPEN.z[0] - Z, Z - OPEN.z[1]); if (out > 0) turn = clamp(wrap(atan2(-this.z, (OPEN.x[0] + OPEN.x[1]) / 2 - this.x) - this.yaw), -1, 1) * clamp(out / 6, 0.2, 0.6); this.yaw += turn * dt * (on ? 1 : 0);
    const c = cos(this.yaw), s = sin(this.yaw); this.x += c * this.v * dt; this.z += s * this.v * dt; b.p[0] = this.x; b.p[2] = this.z; b.v[0] = c * this.v; b.v[2] = s * this.v; b.f = [c, 0, s]; b.tow = [this.x, this.z];
  }
  letGo() { if (this.ph !== 'tow') return false; const S = this.S; this.ph = 'rise'; this.t2 = 0; this.from = -S.st.p[1]; this.off = this.miss; S.hunt.state = 'attack'; S.hunt.tt = 0; return true; }
  step(dt) {
    const S = this.S, h = S.hunt, st = S.st, p = st.p, f = st.f, TL = S.P.TL, out = [], b = this.board; if (this.ph === 'over') return out; this.t += dt; S.mode = 'drive'; S.sprint = 0; S.gear = 0.4; if (h.held !== b) this.haul(dt); const fl = hyp(f[0], f[2]) || 1;
    if (this.ph === 'tow') {
      if (this.armed) { this.held_ += dt; this.keen = clamp(1 - this.held_ / this.whole, 0, 1); this.goal = min(this.low, this.goal + dt * 0.58 * this.low / WHOLE); } h.target = b; h.state = 'stalk'; if (this.keen <= 0) { this.ph = 'over'; out.push({ k: 'lost' }); return out; }
      const d = this.ahead(-p[1]) - 0.7, q = [this.x - cos(this.yaw) * d - p[0], this.z - sin(this.yaw) * d - p[2]], lag = q[0] * f[0] / fl + q[1] * f[2] / fl, far = 3 + 3.4 * TL, aim = [q[0] + cos(this.yaw) * far, q[1] + sin(this.yaw) * far], l = hyp(...aim) || 1; S.steer = [aim[0] / l * 9, clamp((-this.goal - p[1]) * 0.9, -5, 4), aim[1] / l * 9]; S.gear = clamp(0.40 + 0.09 * lag, 0.06, 0.85); return out;
    }
    this.t2 += dt; this.nose = max(this.nose, S.sp.p[1]); this.hit ||= !!b && h.held === b;
    if (this.ph === 'rise') {
      // first round to the side it lies on, and up; then at it, with as much again of whatever her way through the water is still off by, because a body that heavy comes round late
      const m = h.mouth(), q = b?.p ?? m, g = [q[0] - m[0], 0.3 - m[1], q[2] - m[2]], up = asin(clamp(f[1], -1, 1)); this.up_ ||= up > 0.95; const w = max(hyp(g[0], g[2]), 1e-3), y = max(g[1], 0.6 * TL, w * 1.45), l = hyp(g[0], y, g[2]); let d; if (!this.up_) { const e = w > 0.6 * TL && g[0] * f[0] + g[2] * f[2] > 0 ? [g[0] / w, g[2] / w] : this.dir ?? [f[0] / fl, f[2] / fl]; this.dir = e; d = [e[0] * cos(1.28), sin(1.28), e[1] * cos(1.28)]; } else { const V = max(hyp(...st.v), 0.5), K = 1.3; d = [g[0] / l, y / l, g[2] / l].map((x, i) => x * (1 + K) - st.v[i] / V * K); d[1] = max(d[1], 0.5); }
      const n = hyp(...d); S.sprint = 1; S.steer = d.map(v => v / n * 9); h.target = b; if (h.state === 'idle') h.state = 'attack';
      if (S.b.sub[2] < 0.3 && st.v[1] > 0.3) { this.ph = 'air'; this.t2 = 0; this.U = st.U; h.state = 'air'; out.push({ k: 'left', U: st.U, el: asin(clamp(st.v[1] / max(0.1, hyp(...st.v)), -1, 1)) * 57.3 }); } else if (this.t2 > 3 && this.nose > -0.4 && st.v[1] < 0.05 || this.t2 > 26) { this.ph = 'fell'; this.t2 = 0; out.push({ k: 'down', nose: max(0, this.nose), hit: !!this.hit, U: st.U, from: this.from }); } return out;
    }
    if (this.ph === 'air') { h.state = 'air'; S.gear = 0.3; const el = st.v[1] > 0 ? 1.2 : -0.9; S.steer = [f[0] / fl * cos(el) * 9, sin(el) * 9, f[2] / fl * cos(el) * 9]; if (!this.told && st.v[1] < 0) { this.told = true; out.push({ k: 'high', nose: this.nose }); } if (S.b.sub[1] > 0.7 && S.b.sub[5] > 0.7 && this.t2 > 0.4) { this.ph = 'fell'; this.t2 = 0; out.push({ k: 'down', nose: this.nose, hit: !!this.hit, U: this.U, from: this.from }); } return out; }
    S.gear = 0.4; S.steer = [f[0] / fl * 8, -3, f[2] / fl * 8]; if (this.t2 > 2.2) { this.ph = 'over'; out.push({ k: 'done' }); } return out;
  }
}
