// The tank on the television. With a screen connected to the phone (AirPlay, or a cable) the app moves this page over there, whole, and opens another one on the phone: the remote
// (remote.html, src/remote.js). There is no shark in that one. It shows what there is to press in this one, word for word, and a small picture of what is on; and it sends back what was
// pressed, and where on the picture. So everything works the way it does in the hand, and nothing had to be written twice. What the two say to each other goes through the app (ios/Jawz/Tv.swift).
import { tv as out } from './host.js';
const OWN = ['#mode', '#dock', '#eye', '#log', '#shop', '#about'], SVG = 'http://www.w3.org/2000/svg', { min, max, round } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
// what is pressed on the phone is not to be seen on the television. Clipped away, not hidden: whether something is hidden says whether it can be pressed
const CSS = `
.tv :is(#mode,#dock,#eye,#views,#hint,#log,#shop,#about){visibility:hidden!important;pointer-events:none!important}
body.tv::before,body.tv::after{content:none!important}
body.tv[data-sec=adopt]::before{content:"AMITY ISLAND"!important;word-spacing:.1em;position:fixed;inset:5.5vh 0 auto;height:auto;z-index:2;text-align:center;background:none;opacity:1;transform:none;font:400 128px/1 Head,Impact,system-ui,sans-serif;color:var(--paper,#f3f5f4);text-shadow:0 4px 0 rgba(5,14,20,.35),0 8px 46px rgba(0,0,0,.6);pointer-events:none}
body.tv,.tv *{cursor:none!important}
.tv :is(.quit,.dash,#plate button,.aside .b,.lens .b,.film .tools,.stick){clip-path:inset(100%)!important}
.tv :is(.go_,.film .opt,#down){height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:clip!important}
.tv .aside{--h:27vh;--l:28px;--r:28px}.tv .aside p{font-size:25px;max-width:15em;padding:12px 18px 13px}.tv .aside.top{--h:36vh}
.tv #note{left:50%;width:min(80vw,20em);font-size:50px}.tv #plate{left:28px;right:auto;bottom:34px;text-align:left}.tv #plate b{font-size:44px}.tv #plate span{font-size:21px}
.tv:not([data-sec=adopt]) #mega{display:none}.tv #game .tip{font-size:27px}.tv #tag{font-size:19px}.tv #tag b{font-size:22px}
.tv .quest{left:50%!important;width:min(640px,60vw);padding:24px 30px 28px}.tv .quest>b{font-size:38px}.tv .quest p{font-size:24px}
.tv .film .say{width:760px;margin-left:-380px;padding-left:250px}.tv .film .cap{font-size:28px}.tv .film .do{font-size:23px}`;

export class Tv {
  // o: from the page (src/app.js): canvas, gl, care, lay, hear, idle
  constructor(o) { Object.assign(this, o); this.on = false; this.w = this.h = 0; this.n = 0; this.ids = new WeakMap(); this.els = new Map(); this.was = {}; this.pt = new Map(); this.shots = new Map(); this.q = []; this.i = 0; this.t = this.still = 0; this.px = 1080; }
  // how many dots there are to one of the page's own
  get dots() { return clamp(this.px / innerHeight, 1, 2); }
  // how far a finger on the phone goes, in the picture: as far as it would in the hand
  get k() { return this.on ? min(1, max(0.1, this.w / innerWidth)) : 1; }
  // ---------------- on and off ----------------
  start(w, h, px, zoom) {
    if (zoom) { const M = document.querySelector('meta[name=viewport]'); this.meta ??= M.content; M.content = `initial-scale=${zoom}, minimum-scale=${zoom}, maximum-scale=${zoom}, viewport-fit=cover`; }
    this.w = w; this.h = h; if (px) this.px = px; { const q = min(w, h) >= 700 ? 400 : 256; if (q !== this.W) { this.wipe(); this.W = q; this.H = q * 9 / 16; this.bytes = this.small = this.sg = this.im = null; } } if (this.on) { this.lay(); this.was = {}; return; }
    if (!document.getElementById('tv-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'tv-css', textContent: CSS })); this.on = true; this.still = 0; this.greet = 3; document.body.classList.remove('hand', 'pad', 'rest'); document.body.classList.add('tv'); this.own = new Set(OWN.map(s => document.querySelector(s)).filter(Boolean));
    // fingers that come from elsewhere cannot be held on to
    if (!this.cap) { const c = this.cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (id) { try { c.call(this, id); } catch { /* nobody's finger */ } }; } this.was = {}; this.lay();
  }
  stop() { if (!this.on) return; this.on = false; for (const id of [...this.pt.keys()]) this.touch({ t: 'cancel', id, u: 0.5, v: 0.5 }); document.body.classList.remove('tv'); if (this.meta) { document.querySelector('meta[name=viewport]').content = this.meta; this.meta = undefined; } this.wipe(); this.lay(); }
  // ---------------- what the phone shows ----------------
  key(e) { let i = this.ids.get(e); if (!i) { i = ++this.n; this.ids.set(e, i); this.els.set(i, new WeakRef(e)); if (this.n % 400 === 0) for (const [k, r] of this.els) if (!r.deref()?.isConnected) this.els.delete(k); } return i; }
  // a piece of this page as a list: what it is, its number, what is written on it, and what is in it
  copy(n) {
    if (n.nodeType === 3) return n.data; if (n.nodeType !== 1) return ''; const t = n.localName, a = {}; for (const q of n.attributes) a[q.name] = q.value; if (t === 'input') a.value = n.value; if (t === 'canvas' || t === 'img' && /^blob:/.test(n.src)) { a.src = this.shot(n); return ['img', this.key(n), a, []]; }
    return n.namespaceURI === SVG ? [t, this.key(n), a, [...n.childNodes].map(c => this.copy(c)), 1] : [t, this.key(n), a, [...n.childNodes].map(c => this.copy(c))];
  }
  // pictures this page has made itself
  shot(n) { const k = n.src || n, now = performance.now(), s = this.shots.get(k); if (s && (n.src || now - s.at < 700)) return s.u; const w = n.naturalWidth || n.width, h = n.naturalHeight || n.height; if (!w || !h) return s?.u ?? ''; const z = min(1, 900 / max(w, h)), c = document.createElement('canvas'); c.width = round(w * z); c.height = round(h * z); let u = ''; try { c.getContext('2d').drawImage(n, 0, 0, c.width, c.height); u = c.toDataURL(n.src ? 'image/jpeg' : 'image/png', 0.85); } catch { /* not there yet */ } if (this.shots.size > 24) this.shots.clear(); this.shots.set(k, { u, at: now }); return u; }
  seen(e) { return (e.checkVisibility?.({ checkOpacity: true, opacityProperty: true, checkVisibilityCSS: true, visibilityProperty: true }) ?? e.offsetParent !== null) && e.offsetWidth > 3; }
  // whatever else there is to press, in what has come up over the tank: a game, a question, the film
  keys() {
    const L = []; for (const R of document.body.children) { if (this.own.has(R) || R === this.canvas || R.id === 'views' || R.id === 'mega' || /^(script|style)$/.test(R.localName)) continue; for (const e of R.querySelectorAll('button,a[href],.dash')) { if (e.disabled || e.matches('.ear') || !this.seen(e)) continue; const t = (e.textContent || e.getAttribute('aria-label') || '').trim(); if (t) L.push([this.key(e), t, e.matches('.dash') ? 'hold' : e.matches('.quit,.x') ? 'out' : e.matches('.q,#plate button') ? 'q' : 'b', e.getAttribute('aria-pressed') ?? '']); } }
    const say = [...document.querySelectorAll('#game .tip.show,.film .do:not([hidden]),#quest p')].find(e => this.seen(e))?.textContent ?? ''; return { L, say, sign: !!document.querySelector('.film .pad.on'), play: !!this.care?.games.on };
  }
  // where you look from: the channels
  views() { const N = document.querySelector('#views'); return { L: N && !N.hidden && !document.body.matches('.game,.tour,.asked,.darkroom,.posting') ? [...N.querySelectorAll('button[data-v]')].map(b => [this.key(b), b.textContent, b.getAttribute('aria-pressed') === 'true' ? 1 : 0]) : [], snd: [this.key(document.querySelector('#snd')), document.querySelector('#snd').getAttribute('aria-pressed') === 'true'] }; }
  face() { const B = document.body; return { c: [...B.classList].filter(c => !['tv', 'rest', 'bare', 'blink', 'on'].includes(c)).join(' '), d: { ...B.dataset }, hand: this.handy(), pad: this.pad() }; }
  // the styles too, those that came along later among them
  styles() { const L = [...document.head.querySelectorAll('style')].filter(s => s.id !== 'tv-css'); if (L.length === this.was.styles) return; this.was.styles = L.length; this.q.push(['css', L.map(s => s.textContent)]); }
  put(k, v) { const s = JSON.stringify(v); if (this.was[k] === s) return; this.was[k] = s; this.q.push([k, v]); }
  // every frame: one thing at a time, and what has changed goes over. The first time all of it at once, so that nobody sees it come together
  step(dt) {
    if (!this.on) return; this.still += dt; this.t += dt; const N = OWN.length + 3, first = this.was.styles === undefined; if (first) { this.styles(); this.i = N - 1; }
    for (let j = first ? N : 1; j > 0; j--) { const i = this.i = (this.i + 1) % N; if (i === 0) { this.styles(); this.put('face', this.face()); } else if (i === 1) this.put('keys', this.keys()); else if (i === 2) this.put('views', this.views()); else { const s = OWN[i - 3], e = document.querySelector(s), open = e && (!['#log', '#shop', '#about'].includes(s) || e.classList.contains('open')); this.put(s, open ? this.copy(e) : null); } }
    if (this.q.length) { out(JSON.stringify(this.q)); this.q = []; } this.idle(dt, this.still); const c = this.care; if (this.greet > 0 && c?.on && (this.greet -= dt) <= 0) { if (c.pet && !c.dead && !c.corner.on && !c.tour.on && !c.tour.root && !c.games.on && !c.ask.on) c.corner.say(this.told ? 'mh_tv_2' : 'mh_tv', { right: true }); this.told = true; }
  }
  // ---------------- a small picture of what is on ----------------
  // taken on the graphics card from the picture just drawn, in steps of a half, and fetched a little later, so that nobody waits for it
  after(now = performance.now()) {
    if (!this.on) return; const gl = this.gl, W = this.W, H = this.H; if (this.wait) { const s = gl.clientWaitSync(this.wait, 0, 0); if (s === gl.TIMEOUT_EXPIRED) return; gl.deleteSync(this.wait); this.wait = null; if (s === gl.WAIT_FAILED) return; const b = this.bytes ??= new Uint8Array(W * H * 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, b); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); this.pic(b); return; } if (now - (this.took ?? 0) < 160) return; this.took = now;
    let w = this.canvas.width, h = this.canvas.height, from = null; const L = this.steps ??= []; let i = 0; while (true) { const last = w <= W * 2, x = last ? W : max(W, w >> 1), y = last ? H : max(H, h >> 1); let s = L[i]; if (!s || s.w !== x || s.h !== y) { if (s) { gl.deleteFramebuffer(s.f); gl.deleteRenderbuffer(s.r); } s = L[i] = { w: x, h: y, f: gl.createFramebuffer(), r: gl.createRenderbuffer() }; gl.bindRenderbuffer(gl.RENDERBUFFER, s.r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, x, y); gl.bindRenderbuffer(gl.RENDERBUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, s.r); } gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.f); gl.disable(gl.SCISSOR_TEST); gl.blitFramebuffer(0, 0, w, h, 0, 0, x, y, gl.COLOR_BUFFER_BIT, gl.LINEAR); from = s.f; w = x; h = y; i++; if (last) break; }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); if (!this.pbo) { this.pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, W * H * 4, gl.STREAM_READ); } else gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.wait = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  }
  pic(b) { const W = this.W, H = this.H, c = this.small ??= Object.assign(document.createElement('canvas'), { width: W, height: H }), g = this.sg ??= c.getContext('2d', { willReadFrequently: true }), I = this.im ??= g.createImageData(W, H), D = I.data, R = W * 4; for (let y = 0; y < H; y++) D.set(b.subarray((H - 1 - y) * R, (H - y) * R), y * R); for (let i = 3; i < D.length; i += 4) D[i] = 255; g.putImageData(I, 0, 0); this.q.push(['pic', c.toDataURL('image/jpeg', 0.62)]); }
  wipe() { const gl = this.gl; if (this.wait) gl.deleteSync(this.wait); this.wait = null; for (const s of this.steps ?? []) { gl.deleteFramebuffer(s.f); gl.deleteRenderbuffer(s.r); } this.steps = null; if (this.pbo) gl.deleteBuffer(this.pbo); this.pbo = null; }
  // ---------------- what comes back ----------------
  take(m) {
    if (m.k === 'hello') return this.start(m.w, m.h, m.px, m.zoom); if (m.k === 'bye') return this.stop(); if (!this.on) return; if (m.k === 'all') { this.was = {}; return; } this.still = 0; this.hear(); if (m.k === 'touch') return this.touch(m);
    const e = this.els.get(m.i)?.deref(); if (!e?.isConnected) return; const at = () => { const r = e.getBoundingClientRect(); return { clientX: r.left + (m.u ?? 0.5) * r.width, clientY: r.top + (m.v ?? 0.5) * r.height }; }, o = { bubbles: true, cancelable: true, pointerId: 90, pointerType: 'touch', isPrimary: true, button: 0 };
    if (m.k === 'down') e.dispatchEvent(new PointerEvent('pointerdown', { ...o, ...at(), buttons: 1 })); else if (m.k === 'move') e.dispatchEvent(new PointerEvent('pointermove', { ...o, ...at(), buttons: 1 }));
    else if (m.k === 'up') { e.dispatchEvent(new PointerEvent('pointerup', { ...o, ...at(), buttons: 0 })); if (m.in) { if (e.localName === 'canvas') e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...at() })); else e.click(); } }
    else if (m.k === 'set') { e.value = m.v; e.dispatchEvent(new Event('input', { bubbles: true })); if (m.done) e.dispatchEvent(new Event('change', { bubbles: true })); } else if (m.k === 'key') { e.dispatchEvent(new KeyboardEvent('keydown', { key: m.key, bubbles: true, cancelable: true })); } else if (m.k === 'focus') e.dispatchEvent(new FocusEvent(m.on ? 'focus' : 'blur'));
  }
  // a finger on the picture, or anywhere on the phone where there is nothing else: u and v say where, from 0 to 1
  touch(m) {
    const pen = document.querySelector('.film .pad.on'), r = pen?.getBoundingClientRect(), x = r ? r.left + m.u * r.width : m.u * innerWidth, y = r ? r.top + m.v * r.height : m.v * innerHeight; let p = this.pt.get(m.id); if (m.t === 'down') { p = { e: pen ?? document.elementFromPoint(x, y) ?? this.canvas, x, y, far: 0 }; this.pt.set(m.id, p); } if (!p) return; p.far += Math.abs(x - p.x) + Math.abs(y - p.y); p.x = x; p.y = y;
    p.e.dispatchEvent(new PointerEvent(`pointer${m.t}`, { bubbles: true, cancelable: true, pointerId: 100 + m.id, pointerType: 'touch', isPrimary: this.pt.size === 1, button: m.t === 'move' ? -1 : 0, buttons: m.t === 'up' || m.t === 'cancel' ? 0 : 1, clientX: x, clientY: y })); if (m.t === 'up' || m.t === 'cancel') { this.pt.delete(m.id); if (m.t === 'up' && p.e !== this.canvas && p.e !== pen && p.far < 24 && p.e.isConnected) p.e.click?.(); }
  }
}
