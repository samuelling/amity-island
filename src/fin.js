// The fin on the home screen (ios/Fin): a picture of the water, and of her as far as one can see her. It is drawn hours and days after the page has gone, by somebody who knows nothing about sharks. So the
// page leaves a note behind: from when on she will be hungry, whether she is in at all, and how light it is going to be. Only in the app; a browser has no place to put it.
import { app, get, keep, fin } from './host.js';
import { sunAt } from './hour.js';
const SEEN = 'jawz.finned', { max, round } = Math;
// d, e or n: day, the hour before and after it, and night, for every half hour of the next four days
export const light = (now, n = 192) => { let s = ''; for (let i = 0; i < n; i++) { const a = sunAt(new Date(now + i * 18e5)).alt; s += a > 7 ? 'd' : a > -5 ? 'e' : 'n'; } return s; };
// all in seconds since 1970. hungry, thin: from when on, 0 if that is not to be expected. here: is she in. home: when she comes back from the sea
export function note(p, now = Date.now()) {
  const at = round(now / 1000), o = { at, hungry: 0, thin: 0, here: false, home: 0, light: light(now) }; if (!p || p.s.dead) return o; if (p.s.trip) { o.home = round(p.s.trip.until / 1000); return o; }
  const a = p.ahead(12 * 86400), when = x => x === null ? 0 : at + max(1, round(x)); o.here = true; const left = max(0, p.s.sit?.left ?? 0); o.hungry = when(a.hungry); o.thin = when(a.thin); if (left && o.hungry) o.hungry = max(o.hungry, at + round(left)); return o;          // as long as Miss Herring is there, somebody sees to that
}
export class Fin {
  constructor(care) { this.c = care; this.calm = 0; this.told = !app || get(SEEN) === '1'; }
  // you put the tank down
  leave() { if (app) fin(JSON.stringify(note(this.c.pet))); }
  // Miss Herring mentions it, once, when there is nothing else to talk about
  step(dt) {
    if (this.told) return; const c = this.c; this.calm = c.on && c.pet && !c.dead && c.firsts.free && !c.corner.on && !c.tour.on && !document.hidden && !(c.pet.s.sit?.left > 0) ? this.calm + dt : 0; if (this.calm < 50 || Date.now() - (c.pet.s.born ?? 0) < 20 * 36e5) return;
    this.told = true; keep(SEEN, '1'); c.corner.say('mh_fin', { stay: 15, btn: ['Where?', () => this.how()] });
  }
  how() { this.c.ask.put('Hold a finger on your home screen until the icons shake. Tap Edit, then Add Widget, and look for Amity Island. There is a small one for the lock screen as well.', [['All right', null]], { T: 0, head: 'The fin' }); }
}
