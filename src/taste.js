// What she has learned about people, and what she has learned to leave alone. Two memories, one laid over the other. The first says how good something was; it jumps when a bite is better than expected, the more
// so the bigger the surprise, and it does not go away again. The second says: not here. It grows when she bites and there is nothing in it, it belongs to the place where that happened, and it fades.
// (After Bouton 2004 on what extinction leaves behind, and Rescorla & Wagner 1972 on surprise. That a white shark learns like this is a guess.) No pictures here, so that whole lives can be run through it in test/taste.mjs.
// Nobody in the game says that the two places differ. She is as surprised as you are.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, { exp, min, max, abs } = Math, DAY = 864e5, on = x => 1 / (1 + exp(-x));
// what things are worth to her, on a scale on which the best meal of her life is 1. A person is thin and full of bones; the first one is so much of a surprise that it hardly matters
export const WORTH = { seal: 0.80, fish: 0.46, first: 1.0, person: 0.58, foam: 0, prize: 0.52 };
// a, b: how fast she learns that something is good, and that it is not. fade: how many of your days until the second memory has lost two thirds. here: how much of what she learned at the panels counts out in the water before she has practiced there
export const RULE = { a: 0.30, a1: 0.62, b: 0.42, fade: 30, pfade: 60, here: 0.16, heat: 0.13, board: 0.064, call: 0.050 };
export const fresh = () => ({ v: 1, E: 0, I: 0, S: 0, p: 0, n: 0, at: 0, t: 0, tries: 0, decoys: 0, low: 0 });

export class Taste {
  // pet: her books. quick: how fast she learns, stub: how stubborn she is, both about 1 and both from her parents
  constructor(pet, o = {}) { this.pet = pet; this.o = o; }
  get s() { return this.pet.s.men ??= fresh(); }
  is(k, a, b) { const v = this.pet.s.learn?.is?.[k]; return v === undefined ? 0.5 : clamp((v - a) / (b - a), 0, 1); } get quick() { return this.o.quick ?? 0.7 + 0.65 * this.is('a', 0.017, 0.0374); } get stub() { return this.o.stub ?? 1.3 - 0.55 * this.is('flex', -0.04, 0.55); }
  // what a person is worth to her: at the panels, or out in the water
  worth(place = 'open') { const s = this.s, c = place === 'panels' ? 1 : RULE.here + (1 - RULE.here) * s.p; return max(0, s.E - c * s.I / (1 + 0.11 * clamp(s.n - 1, 0, 6))); }      // a habit is harder to talk to than an accident
  // she knows what it is, and has the choice between that and something else
  picks(place = 'panels', other = WORTH.fish, sharp = 1) { return on((this.worth(place) - other) / (RULE.heat / sharp)); }
  // how likely she is to go for somebody she has recognized as somebody. hungry 0 to 1, temper about 1
  goes(hungry = 0.5, temper = 1) { const w = this.worth('open'); return w < 0.05 ? 0 : on((w - 0.42 + 0.22 * (hungry - 0.5) + 0.12 * (temper - 1)) / 0.09); }
  // how fine a pattern she makes out in the haze, cycles to the degree. is: how she was born (lessons.js)
  static sight(is) { return is ? is.f * 10 ** (0.75 * Math.sqrt(max(0, Math.log10(10 / is.c)))) : 1.8; }
  // how alike a surfer and a seal look to her, 0 to 1. sight: cycles in a degree that she can just make out, as the lesson with the bars finds it
  static alike(sight) { return clamp(1.12 - 0.62 * Math.log2(max(0.4, sight) / 0.75) / Math.log2(2.4), 0.04, 1); }
  // she takes a person for a seal, seen from below. bars: has she had that lesson? dim: 0 by day, 1 at night
  mistakes(sight, bars, dim = 0) { return clamp(Taste.alike(sight) * (bars ? 0.42 : 1) * (1 + 0.5 * dim), 0.02, 0.97); }
  // only what a person had on his hand. It tastes of rubber, and a little of him
  lick(now = Date.now()) { const s = this.s; this.age(now); if (s.E < 0.06) s.E = min(0.06, s.E + 0.009 * this.quick); }
  // a real one, in her mouth
  bite(now = Date.now()) { const s = this.s; this.age(now); const r = s.n ? WORTH.person + 0.20 * exp(-s.n * 0.5) : WORTH.first, V = this.worth('open'), d = r - V; if (d > 0) s.E = min(1, max(s.E, s.E + (RULE.a + (RULE.a1 - RULE.a) * min(1, abs(d))) * this.quick * d * 1.3)); s.I *= 0.52; s.p *= 0.72; s.n++; s.at = now; return d; }
  // one try at the two pictures. pick: 'person' or 'fish', prize: which of them has the fish behind it. alike: see above. Says what she made of it
  round(pick, prize, alike = 0.1, now = Date.now()) {
    const s = this.s; this.age(now); s.tries++; if (pick !== 'person') { if (prize === 'person') s.I = max(0, s.I - 0.02); return 0; } const V = this.worth('panels'), r = prize === 'person' ? WORTH.prize : 0, d = r - V; if (d < 0) { const k = RULE.b * this.quick / this.stub * -d; s.I += k; s.S = min(1, s.S + k * alike ** 1.5 * 0.55); } else if (s.I > 0.02) s.I = max(0, s.I - 0.5 * d * this.quick); else s.E = min(1, s.E + RULE.a * 0.6 * this.quick * d); return d;
  }
  // which of the two she takes
  choose(r = Math.random, sharp = 1) { return r() < this.picks('panels', WORTH.fish, sharp) ? 'person' : 'fish'; }
  // a board with nobody on it, out where it counts. The third one in a day does little. bit: she went for it, and it was foam. Left alone, and called back for a fish, counts too
  decoy(bit, alike = 0.1, now = Date.now()) { const s = this.s; this.age(now); s.decoys++; const V = this.worth('open'); const d = Math.floor(now / DAY); s.pn = s.pd === d ? s.pn + 1 : 0; s.pd = d; const w = 0.55 ** s.pn; if (bit) { const k = RULE.b * 0.5 * this.quick / this.stub * V; s.I += k; s.S = min(1, s.S + k * alike ** 1.5 * 0.55); s.p += (1 - s.p) * RULE.board * w * this.quick; } else { s.p += (1 - s.p) * RULE.call * w * this.quick; s.I += 0.02 * this.quick; } return V; }
  // she has caught a seal: so they are good after all
  seal() { const s = this.s; s.S *= 0.55; }
  // time goes by, and the second memory with it
  age(now = Date.now()) { const s = this.s, d = clamp((now - (s.t || now)) / DAY, 0, 400); s.t = now; if (d <= 0) return; s.I *= exp(-d * this.stub ** 0.5 / RULE.fade); s.p *= exp(-d / RULE.pfade); s.S *= exp(-d / RULE.fade); }
  // how much she still wants seals, 1 as before
  get seals() { return 1 - 0.85 * clamp(this.s.S * 1.25, 0, 1); }
  // does she leave people alone now, as far as anybody can tell?
  get good() { const s = this.s; return s.n > 0 && this.goes(0.7) < 0.12; }
}
