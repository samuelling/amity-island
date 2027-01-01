// What is around the page: a browser, or the app. The app says so before the page starts (window.JAWZ, see ios/Jawz/Tank.swift) and
// offers four things a browser does not: a file of its own to keep her in, a knock in the hand, the share sheet, and a reminder.
export const app = window.JAWZ ?? null;
const tell = m => { window.webkit?.messageHandlers?.jawz?.postMessage(m); };
// Her books, the reef's, and the sharks before her. In a browser they are in its storage, on this device. The app keeps them in a file,
// because the storage behind a web page may be cleared after a week without a visit, and she can live longer than that without you
export const get = k => { if (app) return app.kept?.[k] ?? null; try { return localStorage.getItem(k); } catch { return null; } };
let sealed = false; export const seal = (on = true) => { sealed = on; };          // sealed: these books have been handed over, and this page writes nothing more into them
export const keep = (k, v) => { if (sealed) return; if (app) { (app.kept ??= {})[k] = v; tell({ t: 'keep', k, v }); return; } try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private window: she lives as long as the page does */ } };
export const feel = k => { if (app && k) tell({ t: 'feel', k }); };
export const awake = on => tell({ t: 'awake', on });
// what the home screen is to show while nobody is here (src/fin.js)
export const fin = d => { if (app) tell({ t: 'fin', d }); };
// the tank on a television, and what goes back and forth between it and the phone (src/tv.js, src/remote.js)
export const tv = d => tell({ t: 'tv', d }), screen = on => tell({ t: 'tv-on', on }), screens = () => tell({ t: 'tv-ask' });
// something to take away, a picture or a table: the app's share sheet, a phone's own, or a download
export const give = async (b, name) => {
  if (app) { const r = new FileReader(); r.onload = () => tell({ t: 'file', name, d: r.result.slice(r.result.indexOf(',') + 1) }); r.readAsDataURL(b); return; }
  const f = new File([b], name, { type: b.type }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
// an address to hand on: the app's share sheet, a phone's own, or the clipboard. Says how it went, or nothing if it did not
export const link = async (url, text) => { if (app) { tell({ t: 'link', url, text }); return 'shared'; } if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share(text ? { url, text } : { url }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return ''; } } try { await navigator.clipboard.writeText(text ? `${text} ${url}` : url); return 'copied'; } catch { prompt('Copy this link', url); return 'shown'; } };
// start over, once the graphics have been taken away: the app opens a new page, with her books as they are now, and a browser loads this one again. plain: with less in the water
export const again = plain => { if (app) { tell({ t: 'again' }); return; } const u = new URL(location.href); if (plain) { u.searchParams.set('low', ''); u.searchParams.set('plain', ''); } history.replaceState(null, '', u); location.reload(); };
// one tank on all your devices (src/far.js): the app carries the letters to your iCloud and back, and opens a new page once other books are to hold. A browser has no way into
// your iCloud. There the letters go through a locked mailbox alone (src/box.js), and the page loads again
const here = () => { const u = navigator.userAgent, b = /Edg(e|A|iOS)?\//.test(u) ? 'Edge' : /OPR\/|OPT\//.test(u) ? 'Opera' : /Firefox\/|FxiOS/.test(u) ? 'Firefox' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /Chrome\/|CriOS/.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'A browser', d = /iPhone|iPod/.test(u) ? 'an iPhone' : /iPad/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'an iPad' : /Android/.test(u) ? 'an Android device' : /Macintosh/.test(u) ? 'a Mac' : /Windows/.test(u) ? 'a PC' : /CrOS/.test(u) ? 'a Chromebook' : 'a computer'; return `${b} on ${d}`; };
const browser = !app && !!globalThis.crypto?.subtle && typeof CompressionStream !== 'undefined' && { on: false, letter: '', set() {}, put() {}, anew: () => location.reload(), get device() { return this.d_ ??= here(); }, get id() { return this.i_ ??= get('jawz.here') ?? (v => { keep('jawz.here', v); return v; })([...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('')); } };
export const post = app?.far ? { on: !!app.far.on, letter: app.far.letter ?? '', id: app.far.id || 'here', device: app.far.device || 'iPhone', set: on => tell({ t: 'far', on }), put: text => { if (!sealed) tell({ t: 'letter', text }); }, anew: () => tell({ t: 'anew' }) } : browser || null;
// notifications: off until you ask for them, and iOS or the browser asks you too. The page says what and when. The app books them with the phone; a browser can
// only show them itself, for as long as the page stays open somewhere behind the others
const web = !app && typeof Notification !== 'undefined' && !/iP(hone|ad)/.test(navigator.userAgent); let due = [], clock = 0;
const ring = () => { const now = Date.now(); while (due.length && due[0].at <= now) { const m = due.shift(); try { const n = new Notification(m.title, { body: m.body, icon: 'assets/icon-192.png', tag: m.title }); n.onclick = () => { window.focus(); n.close(); }; } catch { due = []; } } };
export const nudge = {
  can: !!app || web, far: !!app, barred: false, get on() { return app ? !!app.nudge : web && Notification.permission === 'granted' && get('jawz.ring') === '1'; },
  ask: on => app ? new Promise(r => { app.nudged = v => { nudge.barred = on && !v; app.nudge = v; r(v); }; tell({ t: 'nudge', on }); }) : (async () => { if (!web) return false; const ok = on && (Notification.permission === 'granted' || await Notification.requestPermission() === 'granted'); nudge.barred = on && !ok; keep('jawz.ring', ok ? '1' : null); return ok; })(),
  at: list => { if (app) { tell({ t: 'nudges', list }); return; } due = list.map(m => ({ ...m, at: Date.now() + m.in * 1000 })); clearInterval(clock); clock = due.length ? setInterval(ring, 20000) : 0; }, back: () => { due = []; clearInterval(clock); } };
