// What goes on when nobody is supposed to be there. Somebody opens the feeding door at three in the morning and signs for nothing; stay up late enough and you hear her through the glass, talking to the one
// she says has no personality. And the shark herself: deep in the night, in the dark, when nobody has touched anything for a while, she drifts, and what goes by then is her day, badly remembered, and
// made of what you have taught her. That sharks rest while they swim is known. That they dream is not.
const DAY = 864e5, HOUR = 36e5, clamp = (x, a, b) => x < a ? a : x > b ? b : x, any = L => L[Math.random() * L.length | 0], ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, { sin, cos } = Math;
const hour = (d = new Date()) => d.getHours() + d.getMinutes() / 60, GAP = 20 * HOUR;
export class Night {
  constructor(care) { this.c = care; this.t = 0; this.idle = 0; this.dream = null; this.talk = null; const f = () => { this.idle = 0; if (this.dream && this.dream.t > 3) this.dream.up ??= this.dream.t; }; for (const k of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(k, f, { passive: true, capture: true }); }
  // n: visits so far. said: how many times you have overheard her. slept: when she last dreamed
  get s() { const E = this.c.eco; return E ? E.s.nights ??= { v: 1, n: 0, said: 0, last: 0, slept: 0 } : null; }
  get on() { return !!this.dream || !!this.talk; }
  // you were away over a night. gone: seconds
  back(gone, now = Date.now()) {
    const c = this.c, s = this.s, p = c.pet; if (!s || !p || c.dead || gone < 4 * 3600 || s.n >= 7) return; const d = (p.s.age - p.s.start) / 86400 / 7, at = new Date(now); at.setHours(1 + (Math.random() * 3 | 0), 5 + Math.random() * 50 | 0, 0, 0); if (at.getTime() > now) at.setTime(at.getTime() - DAY); if (d < 18 || at.getTime() < now - gone * 1000 || at.getTime() - (s.at ?? 0) < 1.5 * DAY || Math.random() > (s.n ? 0.3 : 0.55)) return; s.n++; s.at = at.getTime(); c.eco.web.say('night', `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')} in the morning`);
  }
  step(dt) {
    const c = this.c, s = this.s, p = c.pet; if (!s || !c.on || !p || c.dead) { this.wake(true); return; } this.idle += dt; if (this.dream) { this.run(dt); return; } if (this.talk) { this.hear(dt); return; } if ((this.t -= dt) > 0) return; this.t = 2; const F = c.firsts, h = hour(), now = Date.now(); if (!F.free || document.hidden || c.mind.busy || c.sim.hunt.busy) return; const ripe = k => F.has(k) || now - (F.s?.last ?? 0) > GAP;
    if ((h >= 22.4 || h < 4.6) && s.n >= 2 && s.said < 3 && now - s.last > GAP && this.idle > 7 && ripe('night')) { this.catch_(); return; }
    if ((c.dark || h >= 23 || h < 5) && this.idle > 40 && (p.s.age - p.s.start) / 86400 / 7 > 28 && p.fat > 0.04 && ripe('dream') && (!s.slept || now - s.slept > 2.2 * DAY && Math.random() < 0.05)) this.sleep();
  }
  // ---------------- she has company ----------------
  catch_() { const c = this.c, s = this.s; s.said++; s.last = Date.now(); this.talk = { k: `night${s.said}`, t: 0 }; c.dayTo(0.34); c.beside({ fly: 1.6 }); c.mind.idle(); document.body.classList.add('late'); c.save(); }
  hear(dt) {
    const c = this.c, q = this.talk; q.t += dt; if (!q.said && q.t > 3.5) { q.said = true; c.tour.pop(q.k, [], () => { q.end = q.t + 1.6; }); c.tour.color?.('#0E3350'); c.tour.herring.mood = 'calm'; } if (!q.end && q.t > 40) q.end = q.t;
    if (q.end && q.t > q.end) { this.talk = null; c.dayTo(c.dark ? 0 : 1); document.body.classList.remove('late'); if (c.tour.root) c.tour.away();  if (!c.firsts.has('night')) c.firsts.did('night'); }
  }
  // ---------------- she dreams ----------------
  // her day, as she has it. Only what has really been in it
  lines() {
    const c = this.c, p = c.pet, L = [], K = c.lessons?.done?.(p) ?? Object.entries(p.s.learn?.L ?? {}).filter(([, v]) => v?.done).map(([k]) => k), put = (ok, ...t) => { if (ok) L.push(any(t)); };
    put(p.s.come > 0.2, 'The bell. The bell. The bell.', 'The bell is ringing, and she is the bell.'); put(p.s.fed > 5, 'A mackerel as long as the tank.', 'All the fish go up instead of down.'); put(K.length, 'It is the left one. It is the right one. It is both.', 'The picture opens its mouth.'); put(p.s.hoop > 0.2, 'The hoop swims through her.', 'A hoop, and behind it a hoop.'); put(p.s.tame > 0.35, 'A hand, as large as the weather.', 'Somebody is on the other side of the glass. It is her.');
    put(c.drift.has('ducks'), 'The ducks have a meeting.'); put(c.eco.s.rival, 'The seal with the scar is reading the paper.', 'Gerald is late for work.'); put(c.hatch.open, 'There is a door in the sand, and a door in the door.'); put(p.s.str > 0.4, 'She leaps, and does not come down.'); put((c.finds.h?.L.length ?? 0) > 2, 'Everything is in its place. The sandal fits.'); put(true, 'She has been swimming for a long time.', 'The glass has gone. There was never any glass.'); const M = []; while (L.length && M.length < 4) M.push(L.splice(Math.random() * L.length | 0, 1)[0]); return M.map(t => c.w.s === 'he' ? t.replace(/\bshe\b/g, 'he').replace(/\bShe\b/g, 'He').replace(/\bher\b/g, 'him') : t);
  }
  sleep() {
    const c = this.c, S = c.sim, L = c.life(); this.s.slept = Date.now(); const L_ = this.lines(); this.dream = { t: 0, L: L_, i: -1, T: 4.5 + L_.length * 5.6, at: [...S.st.p], r: Array.from({ length: 12 }, Math.random) }; document.body.classList.add('dream'); this.say_ ??= c.el('p', { className: 'dreamt', ariaHidden: 'true' }); document.body.append(this.say_); this.say_.textContent = ''; c.near(); c.cam.auto = 0.02; c.dayTo(0.62); S.slow = 0.35; this.vision = { fishes: F => this.fishes(F), solid: prop => this.solid(prop) }; L.cast.add(this.vision); c.snd.shot?.('groan', { p: S.st.p, far: 60, v: 0.35, sea: true, rate: 0.45 });
  }
  run(dt) {
    const c = this.c, d = this.dream, S = c.sim; d.t += dt; const end = d.up !== undefined ? Math.min(d.T, d.up + 0.2) : d.T, i = Math.floor((d.t - 3.2) / 5.6); d.k = ss(0.6, 4, d.t) * (1 - ss(end, end + 2.2, d.t)); for (let a = 0; a < 3; a++) d.at[a] += (S.st.p[a] - d.at[a]) * Math.min(1, dt * 0.5); if (i !== d.i && i >= 0 && i < d.L.length && d.t < end) { d.i = i; this.say_.textContent = d.L[i]; this.say_.classList.remove('on'); void this.say_.offsetWidth; this.say_.classList.add('on'); if (/bell/.test(d.L[i])) for (const t of [0, 1.1, 2.3]) c.snd.shot?.('bell', { p: S.st.p, far: 60, v: 0.30, sea: true, rate: 0.52, at: t }); else c.snd.shot?.(any(['orca', 'knock', 'groan']), { p: S.st.p, far: 60, v: 0.20, sea: true, rate: 0.5 }); }
    if (d.t > end) document.body.classList.remove('dream'); if (d.t > end + 2.4) this.wake();
  }
  wake(now) { const d = this.dream, c = this.c, S = c.sim; if (this.talk && now) { this.talk = null; document.body.classList.remove('late'); } if (!d) return; this.dream = null; document.body.classList.remove('dream'); this.say_?.remove(); S.slow = undefined; c.dayTo(c.dark ? 0 : 1); c.life()?.cast.delete(this.vision); c.cam.auto = 0; if (now) return; c.note(`${c.w.S} turned over, and went on swimming.`, 4.5); if (!c.firsts.has('dream')) c.firsts.did('dream'); c.save(); }
  // mackerel the size of buses, some of them the wrong way up
  fishes(F) { const d = this.dream; if (!d || !(d.k > 0.02)) return; for (let i = 0; i < 6; i++) { const r = d.r[i], L = (3.2 + 4.6 * r) * d.k, s = i % 2 ? -1 : 1, a = i * 1.17 + s * d.t * (0.05 + 0.03 * r), R = 7 + 9 * d.r[i + 6], y = 3.6 * sin(d.t * 0.17 + i * 2.1), x = -sin(a) * s, z = cos(a) * s; F.put('mack', d.at[0] + cos(a) * R, Math.min(-0.4 * L, d.at[1] + y), d.at[2] + sin(a) * R, L, x, 0.12 * cos(d.t * 0.17 + i * 2.1), z, i % 3 === 0 ? Math.PI + 0.3 * sin(d.t * 0.3) : 0.35 * sin(d.t * 0.21 + i), r, 0.12 * s, 0.3, 0.4, d.t * 1.1 + i, 0.8, 0, 0.1); } }
  // and other things that are in there with her
  solid(prop) { const d = this.dream, c = this.c, T = c.life().things; if (!d || !(d.k > 0.02)) return; const at = (a, R, y) => [d.at[0] + cos(a) * R, Math.min(-1.5, d.at[1] + y), d.at[2] + sin(a) * R], k = d.k, sw = 0.35 * sin(d.t * 0.8), one = (m, p, s, u, f) => m && prop(m, { uPos: p, uUd: u ?? [0, 1, 0], uFd: f ?? [1, 0, 0], uSc: [s * k, s * k, s * k], uAge: 0.2 }); if (c.pet.s.come > 0.2) one(T.bellM, at(1.1 + d.t * 0.02, 8.5, 2.2), 1.5, [sin(sw), cos(sw), 0]); if (c.drift.has('ducks')) for (let i = 0; i < 3; i++) { const a = 3 + i * 0.5 - d.t * 0.03, w = 0.25 * sin(d.t * 0.5 + i); one(T.float?.duckM, at(a, 9 + i, -1.5 + 0.7 * sin(d.t * 0.3 + i)), 2.1, [w, 1, 0], [sin(a), 0, -cos(a)]); } if (T.ballM) { const a = d.t * 0.15; one(T.ballM, at(4.7 + d.t * 0.02, 11, 1.2 + sin(d.t * 0.2)), 1.3, [0, cos(a), sin(a)]); } }
}
