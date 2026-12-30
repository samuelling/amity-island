// What a trial looks like to the person watching: which panel has the fish, whether she got it, and how the round stands.
// The words hang under the two panels in the picture and go where they go. She cannot see any of it.
import { TRIALS } from './lessons.js';
const PIP = '<i></i>'.repeat(TRIALS);
export class Quiz {
  constructor(care) { this.c = care; const e = this.e = document.createElement('div'); e.id = 'quiz'; e.className = 'ui'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<h2></h2><b></b><b></b><p><em></em><span></span><u>${PIP}</u></p>`; this.head = e.querySelector('h2'); this.now = e.querySelector('em'); document.body.append(e); this.tag = [...e.querySelectorAll('b')]; this.sum = e.querySelector('p'); this.say = e.querySelector('span'); this.pip = [...e.querySelectorAll('i')]; this.key = ''; this.was = []; }
  hide() { if (this.shown) { this.shown = false; this.e.classList.remove('show'); } }
  step() {
    const c = this.c, b = c.board; if ((this.n = (this.n ?? 0) + 1) % 20 === 0) c.beside_(); if (!c.on || !b?.up || b.k < 0.9 || c.games.on || c.tour.root) return this.hide(); { const k = innerWidth + 'x' + innerHeight; if (this.size !== k) { if (this.size && c.cam.focus === c.lane_) c.overlook(); this.size = k; } }          // turned or resized: frame them anew
    const at = b.pan.map(p => c.cam.where([0, 1, 2].map(i => p.p[i] - p.u[i] * b.W * 0.56), c.sim)); if (at.some(q => !q || q[0] < 0.02 || q[0] > 0.98 || q[1] < 0.02 || q[1] > 0.98)) return this.hide();
    if (!this.shown) { this.shown = true; this.e.classList.add('show'); }
    // the round so far; once it is over its last standing stays up until the next begins
    const now = c.lessons.s.now, q = b.q, live = now?.les === b.les ? now.t : [], past = b.ph === 'past'; if (live.length) this.was = [...live]; else if (q?.done?.end && !q.seen) { q.seen = true; if (this.was.length === TRIALS - 1) this.was = [...this.was, q.right ? 1 : 0]; } const over = !live.length && this.was.length === TRIALS && (past || b.rest > 0), t = live.length || !over ? live : this.was, n = t.reduce((a, v) => a + v, 0), lit = b.lightOn && q && !(b.rest > 0);
    const words = [0, 1].map(i => !lit ? '' : past && q.took === i ? q.right ? 'Right!' : 'Wrong' : i === q.side ? 'Fish here' : 'Nothing'), { S, s, o, p } = c.w, st = c.mind.st, L = b.les, f = c.pet.s.learn.good, head = !lit ? '' : `${c.name}, find ${L === 'folk' ? `the ${q.good}` : L === 'more' ? 'more dots' : L === 'faint' ? 'the bars' : `the ${f}`}`,
      fine = L === 'more' ? `${q?.hi} against ${q?.lo}` : L === 'faint' && c.lessons.s.L.faint.done ? `Bars at ${q?.c}% contrast` : '', say = !lit ? 'The next round starts in a moment' : past && q.done ? q.right ? q.fed ? `A fish for ${o}` : `No room for a fish, ${s} is full` : 'No fish behind that one' : st === 'eat' ? `Eating ${p} fish` : st !== 'panel' ? `${S} is on ${p} way` : b.ph === 'look' ? `${S} looks at both` : b.ph === 'go' ? `${S} goes for the ${b.name}` : `${S} swims out for a run-up`,
      tell = over ? `Round over: ${n} of ${TRIALS} right` : `Try ${Math.min(TRIALS, t.length + (past ? 0 : 1))} of ${TRIALS}`, key = words + tell + t.join('') + head + fine + say;
    if (key !== this.key) { this.key = key; words.forEach((w, i) => { const e = this.tag[i]; if (w) e.textContent = w; e.className = (w ? 'on' : '') + (q && i === q.side ? ' fish' : '') + (w === 'Wrong' ? ' bad' : ''); }); this.say.textContent = tell; if (this.head.textContent !== head) this.head.textContent = head; this.now.textContent = fine && b.ph !== 'past' && b.ph !== 'go' ? `${fine}. ${say}` : say; this.pip.forEach((e, i) => { e.className = i >= t.length ? '' : t[i] ? 'yes' : 'no'; }); }
    // the panels are seen from in front or from behind, so left and right are as the picture has them
    const W = innerWidth, H = innerHeight, near = Math.abs(at[0][0] - at[1][0]) * W < 74; at.forEach((p, i) => { this.tag[i].style.transform = `translate(${(p[0] * W).toFixed(1)}px,${(p[1] * H + (near && i ? 26 : 5)).toFixed(1)}px) translateX(-50%)`; });
    const top = b.pan.map(p => c.cam.where([0, 1, 2].map(i => p.p[i] + p.u[i] * b.W * 0.5), c.sim)); if (top[0] && top[1]) this.head.style.transform = `translate(${((top[0][0] + top[1][0]) / 2 * W).toFixed(1)}px,${Math.max(8, Math.min(top[0][1], top[1][1]) * H - 14).toFixed(1)}px) translate(-50%,-100%)`;
    const x = (at[0][0] + at[1][0]) / 2 * W, y = Math.max(at[0][1], at[1][1]) * H + (near ? 60 : 40); this.sum.style.transform = `translate(${Math.min(W - 130, Math.max(130, x)).toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`;
  }
}
