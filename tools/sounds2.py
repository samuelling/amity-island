"""The second lot of sounds: python3 tools/sounds2.py [assets]     (made in the same way as the first, see sounds.py)

Iron that has not moved for years, somebody knocking under it, a killer whale, a bull elephant seal, a heart, people in the water, and what comes to look for them.
Writes assets/sounds2.mp3 and assets/sounds2.json.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sounds as s
from sounds import tt, n_, shaped, hump, ad, tone, warm, end, level, voice, clk, bub, sizes, D, SR, pi
rng = s.rng; rng.bit_generator.state = np.random.default_rng(77).bit_generator.state; U = rng.uniform; MODES = (143, 231, 347, 512, 803, 1210, 1890, 2740)
def far(y, T=.5, g=.35, k=5): out = np.concatenate([y, np.zeros(n_(T))]); [out.__setitem__(slice(i, i + len(y)), out[i:i + len(y)] + y * g * .72 ** j) for j in range(k) for i in [n_(T * (j + 1) / (k + 1) * U(.85, 1.15))]]; return out          # the same again off the walls, fainter each time
def groan(T, lo, hi, up):                                                       # stick and slip: each slip rings the whole plate
    t = [0.]; 
    while t[-1] < T - .15: u = t[-1] / T; r = lo + (hi - lo) * np.sin(pi * min(1, u * 1.08)) ** 1.6; t.append(t[-1] + (1 / r) * U(.72, 1.35))
    t = np.array(t[1:]); y = np.zeros(n_(T)); e = np.sin(pi * np.clip(t / T, 0, 1)) ** .7
    for i, m in enumerate(MODES): clk(y, t, e * U(.5, 1., len(t)) / (1 + .42 * i), .0012, m * (1 + up * (t / T) ** 1.4) * U(.995, 1.005, len(t)), 11 + 3 * i)
    x = tt(T); y /= np.abs(y).max(); y += tone(x, 74, 58, .3, .02, .7) * .5; return end(warm(y, 1.5), .2)
def knock(f, gaps): T = gaps[-1] + .8; x = tt(T); y = np.zeros(len(x)); [y.__iadd__((tone(x, f * 1.3, f, .02, .001, .13, g) + .45 * tone(x, f * 2.71, f * 2.66, .02, .0008, .09, g) + .25 * tone(x, f * 5.4, f * 5.3, .02, .0006, .05, g)) * k) for g, k in zip(gaps, (1, .82, .95, .7))]; return end(warm(y / np.abs(y).max(), 1.3), .2)
def call(q, T):                                                                 # a pulsed call: two notes at once, one far above the other
    a = voice(T, [(0, 560 * q), (.12, 820 * q), (.42, 1180 * q), (.70, 1330 * q), (.86, 1020 * q), (1, 640 * q)], [(0, 0), (.06, .7), (.3, 1), (.8, .9), (1, 0)], [([(0, 1700), (.5, 2900), (1, 1900)], 620, 1.), ([(0, 4600), (.5, 6100), (1, 5000)], 900, .6)], .45, .12, .02, .10, (21., .010), 9500.); x = tt(T); u = x / T; hi = np.sin(2 * pi * np.cumsum(np.interp(u, [0, .3, .7, 1], [5200, 6400, 7600, 6000]) * q) / SR) * np.sin(pi * np.clip(u, 0, 1)) ** .8 * .16; return far(a * .8 + hi, .7, .32)
def look():                                                                     # clicks sent out to see what comes back: faster and faster
    T = 1.7; t = [.02]
    while t[-1] < T - .1: t.append(t[-1] + 1 / (11 + 62 * (t[-1] / T) ** 2.2))
    t = np.array(t); y = np.zeros(n_(T)); clk(y, t, .5 + .5 * t / T, .00012, U(5200, 8600, len(t)), 3.4); return far(y, .35, .28, 4)
def roar(q):                                                                    # not a roar: a row of claps, from a throat as wide as a drum
    y = np.zeros(n_(2.4)); at = .02
    for k in range(7): T = U(.19, .23); v = voice(T, [(0, 74 * q), (.3, 92 * q), (1, 58 * q)], [(0, 0), (.05, 1), (.35, .75), (1, 0)], [([(0, 260), (.3, 420), (1, 240)], 120, 1.), ([(0, 760), (1, 640)], 170, .7), ([(0, 1650), (1, 1400)], 300, .28)], .35, 1.25, .30, .8, (0, 0), 4200.); i = n_(at); y[i:i + len(v)] += v * (.75 + .25 * np.sin(k)); at += U(.27, .33)
    return far(warm(y / np.abs(y).max(), 1.7), .5, .25)
def heart(): T = .95; x = tt(T); y = tone(x, 78, 46, .05, .012, .085) + .72 * tone(x, 92, 56, .04, .010, .060, .29) + .12 * shaped(len(x), hump(60, 240)) * (ad(x, .01, .05) + ad(x, .01, .04, .29)); return end(warm(y, 1.6), .2)
MAN = lambda q: (([(0, 520), (.18, 820 * q), (.7, 860 * q), (1, 640)], 105, 1.), ([(0, 1000), (.18, 1290 * q), (.7, 1340 * q), (1, 1080)], 130, .62), ([(0, 2500 * q), (1, 2650 * q)], 200, .34), ([(0, 3500), (1, 3600)], 280, .16))      # a mouth wide open
def yell(p, T, q=1.): return far(voice(T, p, [(0, 0), (.06, .8), (.25, 1), (.75, .9), (1, 0)], MAN(q), .35, .30, .07, .08, (6.5, .022)), .22, .16, 3)
def horn(): T = 2.5; x = tt(T); y = sum(np.tanh(3 * np.sin(2 * pi * f * x + .4 * np.sin(2 * pi * 4.1 * x + j)) * .8) * a for j, (f, a) in enumerate(((146.8, 1.), (185., .8), (147.6, .5)))); Y = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); y = np.fft.irfft(Y / np.sqrt(1 + (f / 900) ** 4), len(y)); return far(y * np.interp(x, [0, .09, T - .35, T], [0, 1, .95, 0]), .8, .22)
def shutter(): T = .4; x = tt(T); return end(shaped(len(x), hump(1700, 7800)) * (ad(x, .0004, .012) + .8 * ad(x, .0004, .016, .085)) + .5 * tone(x, 900, 620, .01, .0006, .02) + .4 * tone(x, 700, 520, .01, .0006, .02, .085), .1)
def winch(): T = 1.7; y = np.zeros(n_(T)); t = np.arange(.02, T - .1, .068) + U(-.004, .004, len(np.arange(.02, T - .1, .068))); clk(y, t, U(.6, 1., len(t)), .0008, U(780, 940, len(t)), 6); clk(y, t + .02, U(.2, .4, len(t)), .0005, U(2100, 2700, len(t)), 9); return end(y + .05 * shaped(len(y), hump(180, 900)), .1)
def squelch(): T = .55; x = tt(T); y = shaped(len(x), hump(300, 2400)) * (ad(x, .004, .05) + .6 * ad(x, .010, .05, .13)) * .6 + tone(x, 210, 88, .05, .003, .07) * .8; t = rng.gamma(1.5, .05, 40); bub(y, t, sizes(40, 1.2, 7, 1.3), U(.1, .5, 40) * np.exp(-t / .12), .06); return end(warm(y, 1.4), .1)
def motor(T=4.):                                                                # an outboard, from under the water
    N = n_(T); x = np.arange(N) / SR; f = round(56 * T) / T; j = 1 + .10 * shaped(N, hump(3, 20)); y = sum(np.sin(2 * pi * f * k * x + k * k) * k ** -.8 for k in range(1, 22)); y = y / np.abs(y).max() * j; g = round(28 * T) / T; return y * .55 + shaped(N, hump(700, 6500)) * (.55 + .45 * np.sin(2 * pi * g * x)) ** 2 * .22 + shaped(N, hump(120, 420)) * .12
def heli(T=3.): N = n_(T); x = np.arange(N) / SR; f = round(16.7 * T) / T; p = (x * f) % 1; b = np.exp(-p / .16) * (1 - np.exp(-p / .01)); return shaped(N, hump(60, 760)) * b * 1.0 + np.sin(2 * pi * p) * b * .5 + sum(np.sin(2 * pi * round(q * T) / T * x) for q in (1133, 1700)) * .02 + shaped(N, hump(900, 4200)) * .05
LOOPS = dict(motor=(motor, .11), heli=(heli, .10))
ONCE = dict(groan=([lambda: groan(2.7, 17, 58, .10), lambda: groan(1.9, 24, 74, -.08)], .85), knock=([lambda: knock(88, (0, .36, .74)), lambda: knock(81, (0, .52))], .8), orca=([lambda: call(1., 1.25), lambda: call(1.14, .95), lambda: call(.88, 1.45)], .7), look=([look], .55), roar=([lambda: roar(1.), lambda: roar(.9)], .9), heart=([heart], .9), yell=([lambda: yell([(0, 250), (.15, 430), (.55, 505), (.85, 440), (1, 300)], 1.15), lambda: yell([(0, 170), (.2, 318), (.6, 352), (1, 205)], .95, .93), lambda: yell([(0, 380), (.12, 640), (.6, 705), (1, 470)], .9, 1.12), lambda: yell([(0, 190), (.3, 262), (.5, 402), (.8, 330), (1, 180)], 1.35, .95)], .75), horn=([horn], .7), shutter=([shutter], .5), winch=([winch], .5), squelch=([squelch, squelch], .7))
if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('-')]; OUT = args[0] if args else 'assets'; out = [np.zeros(n_(.10)), np.array([0, .9, -.9, 0]), np.zeros(n_(.15) - 4)]; at = sum(map(len, out)); idx = dict(mark=.10 + 1 / SR, loops={}, once={}); pad = n_(.20); gap = np.zeros(n_(.06))
    for k, (f, r) in LOOPS.items(): y = np.clip(level(f(), rms=r), -.98, .98); y = np.concatenate([y[-pad:], y, y[:pad]]); idx['loops'][k] = [round((at + pad) / SR, 5), round((at + len(y) - pad) / SR, 5)]; out += [y, gap]; at += len(y) + len(gap)
    for k, (fs, p) in ONCE.items():
        idx['once'][k] = []
        for f in fs: y = level(np.nan_to_num(f()), peak=p); idx['once'][k].append([round(at / SR, 5), round(len(y) / SR, 4)]); out += [y, gap]; at += len(y) + len(gap)
        print(k, len(fs), [round(len(o) / SR, 2) for o in out[-2 * len(fs)::2]], flush=True)
    x = np.concatenate(out).astype(np.float32); idx['length'] = round(len(x) / SR, 3); x.tofile(f'{s.tmp}/x.f32'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', f'{s.tmp}/x.f32', '-c:a', 'libmp3lame', '-b:a', '72k', '-map_metadata', '-1', f'{OUT}/sounds2.mp3'], check=True)
    open(f'{OUT}/sounds2.json', 'w').write(json.dumps(idx, separators=(',', ':'))); print(f'{len(x) / SR:.0f} s in all, {os.path.getsize(f"{OUT}/sounds2.mp3") / 1024:.0f} kB'); np.save('/tmp/sounds2.npy', x)
