"""The pictures for the App Store: python3 store/shots.py iphone|ipad [draft] [k,k,...]
The page itself, at the size of the device and with its interface, stepped by hand to the moment and then drawn once at full size.
Raw pictures go to store/raw/DEVICE-k.png; store/frame.py puts a line of text over each."""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
RAW = os.environ.get('RAW', os.path.join(here, 'raw')); dev = sys.argv[1]; draft = 'draft' in sys.argv; pick = [int(k) for a in sys.argv[2:] if a != 'draft' for k in a.split(',')]
W, H, R, INS = {'iphone': (440, 956, 3, dict(top=62, bottom=34)), 'ipad': (1376, 1032, 2, dict(top=24, bottom=20))}[dev]; tall = H > W

HELP = r"""window.T = {
  B: n => { const b = [...document.querySelectorAll('button')].filter(b => b.getClientRects().length).find(b => b.textContent.trim().startsWith(n)); if (!b) throw new Error('no button ' + n); b.click(); },
  till: (f, m = 40000) => { let i = 0; while (!f() && i++ < m) app.run2(1 / 60); if (i >= m) throw new Error('never came: ' + f); },
  film: n => { const { sim, look, cam, view } = app; for (let k = 0; k < n; k++) { app.run2(1 / 30); view.size(240, 150); view.frame(sim.view(), cam, look, 1 / 30 * sim.rate); } },
  adopt: (name, size) => { const c = app.care; if (c.on) app.mode('sim'); localStorage.clear(); c.pet = null; app.mode('pet'); const n = document.querySelector('#name'); n.value = name; n.dispatchEvent(new Event('input', { bubbles: true })); T.B(size); T.B('Meet'); },
  // the camera beside her: DA from her nose, D away, EL up; ALONG and UP move what it looks at
  at: (da, d, el, along = 0, up = 0) => { const { sim, cam } = app, c = app.care, f = sim.st.f, h = Math.atan2(f[0], f[2]); if (c.follow) { c.follow.hold = 1e9; } app.mine(); cam.focus = sim.st.p.map((v, i) => v + f[i] * along + (i === 1 ? up : 0)); cam.cut({ dist: d, el, az: h + da }); },
  sec: s => { const h = [...document.querySelectorAll('.head')].find(h => h.textContent.trim().startsWith(s)); if (document.body.classList.contains('shut') || !h.closest('.sec').classList.contains('open')) h.click(); },
  shut: () => { if (document.body.classList.contains('hand') && !document.body.classList.contains('shut')) document.querySelector('.sec.open .head')?.click(); },
  // fed and in good spirits, F of her stomach full
  fed: (f = 0.62, m = 0.8) => { const P = app.care.pet; P.s.gut = 1; P.s.gut = f / P.full; P.s.mind = m; P.s.dull = 0; app.run2(2); },
  // let time run until the best moment: the one with the highest score F within N steps, for as long as GO holds
  best: (f, go = () => true, n = 400) => { let b = -1e9, at = 0, i = 0; const V = []; while (go() && i < n) { const v = f(); V.push(v); if (v > b) { b = v; at = i; } i++; app.run2(1 / 60); } return [b, at, i]; },
  // where the seals that lie on the island are best seen from: as many as fit, the nearest from half in front, and no rock between. NTH: the next best, from another side
  seals: (L, nth = 0) => { const { sim, cam } = app, R = sim.rock, cone = innerWidth < innerHeight ? 0.90 : 0.86, out = [], clear = (a, b) => { for (let k = 0.04; k < 0.96; k += 0.03) if (R.d(...a.map((v, i) => v + (b[i] - v) * k)) < 0.05) return false; return true; };
    for (const s of L) for (const D of [2.6, 3.2, 4]) for (const el of [0.05, 0.12, 0.2]) for (let i = 0; i < 48; i++) { const az = i / 48 * 6.2832, Q = [s.p[0], s.p[1] + 0.25, s.p[2]], e = [Q[0] + D * Math.sin(az) * Math.cos(el), Q[1] + D * Math.sin(el), Q[2] + D * Math.cos(az) * Math.cos(el)]; if (R.d(...e) < 0.6 || e[1] < 0.7) continue; let v = 0, n = 0; for (const q of L) { const t = [q.p[0], q.p[1] + 0.3, q.p[2]], d = t.map((x, j) => x - e[j]), l = Math.hypot(...d), u = d.map(x => x / l), w = Q.map((x, j) => (x - e[j]) / D); if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] < cone || l < 2.1 || l > 11 || !clear(e, t)) { if (q === s) { v = -9; } continue; } n++; v += (1.2 - Math.abs(-(q.f[0] * u[0] + q.f[2] * u[2]) - 0.45)) * Math.min(1, 3.4 / l); } out.push([v, s, D, el, az, n]); }
    out.sort((a, b) => b[0] - a[0]); const best = []; for (const o of out) if (best.every(b => Math.abs(Math.sin((b[4] - o[4]) / 2)) > 0.2 || b[1] !== o[1])) best.push(o); const o = best[nth]; cam.focus = [o[1].p[0], o[1].p[1] + 0.25, o[1].p[2]]; cam.cut({ dist: o[2], el: o[3], az: o[4] }); app.run2(0.2); return best.slice(0, 5).map(b => [b[0].toFixed(2), b[2], b[3], b[4].toFixed(2), b[5]].join(' ')).join(' | '); },
  awake: () => { document.body.classList.remove('rest'); document.head.append(Object.assign(document.createElement('style'), { textContent: '#note{visibility:hidden}' })); }, quiet: () => { document.body.classList.add('rest'); app.care.lay(); app.cam.shift.splice(0, 2, ...app.cam.off); } };"""

SHOTS = json.load(open(os.environ.get('SCENES', os.path.join(here, 'scenes.json'))))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        r = 1 if draft else R; c = await b.new_context(viewport=dict(width=W, height=H), device_scale_factor=r, is_mobile=True, has_touch=True); g = await c.new_page(); er = []
        g.on('pageerror', lambda e: er.append(str(e)[:300])); g.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' else None)
        await (await c.new_cdp_session(g)).send('Emulation.setSafeAreaInsetsOverride', dict(insets=INS))
        os.makedirs(RAW, exist_ok=True)
        await g.add_init_script("try { localStorage.clear(); } catch {} { let s = 4711 + 7919 * (+new URLSearchParams(location.search).get('dice') || 1); Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }")
        for k, s in enumerate(SHOTS):
            if pick and k not in pick: continue
            t = time.time(); await g.goto('about:blank'); await g.goto(f"http://localhost:8770/index.html?test=1&plank=256&calm=1&pet=1&dice={s.get('dice_tall' if tall and 'dice_tall' in s else 'dice', 1)}");      # the same dice every time, so that a good picture can be taken again
            await g.wait_for_function('window.ready===true||window.fail', timeout=200000); await g.evaluate(HELP); js = s['js'] + ';' + s.get('tall' if tall else 'wide', ''); still = 'T.quiet()' if s.get('still') and not tall else ''          # still: on an iPad, as it looks when nobody has touched it for a while
            try: said = await g.evaluate("async ([js, w, h]) => { const r = await (0, eval)('(async()=>{const {sim,look,cam,view,life}=app;' + js + '})()'); T.awake(); " + still + "; await document.fonts.ready; await new Promise(q => setTimeout(q, 700)); app.draw(w, h); await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); return r === undefined ? '' : String(r); }", [js, W * r, H * r])
            except Exception as e: print(k, s['name'], 'FAILED', str(e)[:400]); continue
            f = os.path.join('/tmp/i' if draft else RAW, f"{dev}-{k}.png"); await g.screenshot(path=f); print(k, s['name'], f'{time.time() - t:.0f} s', said, flush=True)
        print(er[:6]); await b.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8770'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try: asyncio.run(main())
finally: srv.terminate()
