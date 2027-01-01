"""A line of text over each picture: python3 store/frame.py [iphone|ipad ...] [k,k,...]
Takes store/raw/DEVICE-k.png (store/shots.py makes them) and the words in store/scenes.json, and writes
store/DEVICE/k-name.jpg at the sizes App Store Connect asks for (the iPhone's also in 6.3 inches). The colour behind is the picture's own, darkened."""
import asyncio, base64, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); SHOTS = json.load(open(os.path.join(here, 'scenes.json')))
devs = [a for a in sys.argv[1:] if a in ('iphone', 'ipad')] or ['iphone', 'ipad']; pick = [int(k) for a in sys.argv[1:] if a[0].isdigit() for k in a.split(',')]
#        width height  scale  top  cap  sub  round
SIZE = {'iphone': (1320, 2868, .800, 512, 104, 47, 88), 'ipad': (2752, 2064, .806, 348, 112, 50, 44)}
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()

def tones(f):      # the colour of the picture above its middle, as a dark ground for white letters
    im = Image.open(f).convert('RGB'); w, h = im.size; r, g, b = im.crop((0, int(h * .10), w, int(h * .55))).resize((1, 1), Image.BOX).getpixel((0, 0)); r, g, b = (.55 * c + .45 * m for c, m in zip((r, g, b), (16, 92, 148)))      # and a little of the sea in each
    dark = lambda y: 'rgb(%d,%d,%d)' % tuple(round(c * min(1, y / max(1, .3 * r + .6 * g + .1 * b))) for c in (r, g, b))
    return dark(52), dark(18)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); head, text = (b64(os.path.join(root, 'assets', f + '.woff2')) for f in ('ranchers', 'jost'))
        for dev in devs:
            W, H, k, top, cap, sub, rad = SIZE[dev]; g = await (await b.new_context(viewport=dict(width=W, height=H))).new_page(); os.makedirs(os.path.join(here, dev), exist_ok=True)
            for i, s in enumerate(SHOTS):
                f = os.path.join(here, 'raw', f'{dev}-{i}.png')
                if pick and i not in pick or not os.path.exists(f): continue
                a, z = tones(f); await g.set_content(f'''<!doctype html><style>@font-face{{font-family:H;src:url(data:font/woff2;base64,{head}) format("woff2");size-adjust:122%}}@font-face{{font-family:A;src:url(data:font/woff2;base64,{text}) format("woff2");font-weight:100 900;size-adjust:104%}}
*{{box-sizing:border-box;margin:0}}body{{width:{W}px;height:{H}px;overflow:hidden;background:linear-gradient({a},{z});font-family:A;color:#fff;position:relative}}
header{{position:absolute;left:0;right:0;top:{round(top * .08)}px;height:{round(top * .90)}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:{round(sub * .55)}px}}
h1{{font-size:{cap}px;line-height:1.06;font-family:H;font-weight:400;letter-spacing:.012em;word-spacing:.12em;max-width:{round(W * .92)}px;text-wrap:balance}}p{{font-size:{sub}px;line-height:1.3;font-weight:500;color:rgba(255,255,255,.80);max-width:{round(W * .80)}px;text-wrap:balance}}
img{{position:absolute;left:{round(W * (1 - k) / 2)}px;top:{top}px;width:{round(W * k)}px;height:{round(H * k)}px;border-radius:{rad}px;box-shadow:0 0 0 3px rgba(255,255,255,.14),0 40px 110px rgba(0,0,0,.45)}}</style>
<header><h1>{s["cap"]}</h1><p>{s.get("sub_" + dev, s["sub"])}</p></header><img src="data:image/png;base64,{b64(f)}">'''); await g.evaluate('document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode())))')
                out = os.path.join(here, dev, f'{i + 1}-{s["name"]}.jpg'); await g.screenshot(path=out, type='jpeg', quality=91)
                if dev == 'iphone': os.makedirs(os.path.join(here, 'iphone-6.3'), exist_ok=True); Image.open(out).resize((1206, 2622), Image.LANCZOS).save(os.path.join(here, 'iphone-6.3', os.path.basename(out)), quality=92)      # the phones of the usual size have a slot of their own
                print(os.path.relpath(out, root), Image.open(out).size, os.path.getsize(out) // 1024, 'KB', flush=True)
        await b.close()
asyncio.run(main())
