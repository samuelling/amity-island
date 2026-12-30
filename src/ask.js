// Something has to be settled, and she cannot wait: a question at the foot of the picture with two or three answers, for a while. No answer is one too.
export class Ask {
  constructor(care) { this.c = care; this.box = null; this.t = 0; }
  get on() { return !!this.box; }
  // text: what it is about. L: [what it says on the button, what then, whether it is the quiet one]. T: seconds, and none: what happens after that
  put(text, L, { T = 16, none = null, head = '' } = {}) {
    this.off(); const { el, press } = this.c, B = this.box = el('section', { id: 'quest', className: 'quest' }), me = this; B.setAttribute('role', 'alertdialog'); if (head) B.append(el('b', { textContent: head })); B.append(el('p', { textContent: text }), el('div', { className: 'go_' }, ...L.map(([t, f, quiet]) => press(t, () => { me.off(); f?.(); me.c.redo(); }, quiet ? { quiet: true } : {})))); const bar = this.bar = el('i'); if (T) B.append(bar); this.t = this.T = T; this.none = none; document.body.append(B); document.body.classList.add('asked'); B.querySelector('button')?.focus?.({ preventScroll: true }); return B;
  }
  step(dt) { if (!this.box || !this.T || document.hidden) return; this.t -= dt; this.bar.style.transform = `scaleX(${Math.max(0, this.t / this.T).toFixed(3)})`; if (this.t <= 0) { const f = this.none; this.off(); f?.(); this.c.redo(); } }
  off() { this.box?.remove(); this.box = null; this.none = null; document.body.classList.remove('asked'); }
}
