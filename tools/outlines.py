"""Cut the silhouettes for the tank's chart and its log out of the models themselves: python3 tools/outlines.py     (needs numpy, opencv, node)

Each animal is laid flat, seen from above or from the side, filled in black, and its edge drawn as a path 100 units long, nose to the right.
Writes src/outlines.js. Run it again when a model has changed.
"""
import base64, gzip, json, subprocess
import cv2, numpy as np
def read(path):
    b = gzip.decompress(base64.b64decode(open(path).read())); hl = int(np.frombuffer(b, np.uint32, 1)[0]); h = json.loads(b[4:4 + hl]); o = 4 + hl; n, m = h['n'], h['m']; q = np.frombuffer(b, np.uint8, 6 * n, o).reshape(2, 3, n); P = (q[0].astype(int) | q[1].astype(int) << 8).T / 65535 * (np.array(h['hi']) - h['lo']) + h['lo']; o += 6 * n + (4 if h.get('nb') == 16 else 2) * n; A = np.frombuffer(b, np.uint8, 4 * n, o).reshape(4, n).T / 255.; o += 4 * n; u = np.frombuffer(b, np.uint8, 4 * m, o).reshape(4, m).astype(np.uint32); zz = u[0] | u[1] << 8 | u[2] << 16 | u[3] << 24; return h, P, A, np.cumsum((zz >> 1).astype(np.int64) ^ -(zz & 1).astype(np.int64))
def kind(path, k, lv=0): h, P, A, I = read(path); o, n, io, il = h['kinds'][k]['lod'][lv][:4]; return P[o:o + n], I[io:io + il].reshape(-1, 3), A[o:o + n]
S = 900
def cut(P, F, top, eps=1.6, grow=0, box=None):                                   # P: corners, F: triangles
    q = np.stack([P[:, 0], -P[:, 2] * -1 if top else -P[:, 1]], 1); lo, hi = (q.min(0), q.max(0)) if box is None else box; k = S / (hi - lo).max(); X = np.round(((q - lo) * k + 20) * 16).astype(np.int32); im = np.zeros((int((hi - lo)[1] * k) + 41, int((hi - lo)[0] * k) + 41), np.uint8)
    for t in X[F]: cv2.fillConvexPoly(im, t, 255, cv2.LINE_8, 4)
    if grow: im = cv2.dilate(im, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow)))
    im = cv2.morphologyEx(im, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); cs, _ = cv2.findContours(im, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cs = [c for c in cs if cv2.contourArea(c) > S * S * .0006]; W = max(c[:, 0, 0].max() for c in cs) - min(c[:, 0, 0].min() for c in cs); x0 = min(c[:, 0, 0].min() for c in cs); y0, y1 = min(c[:, 0, 1].min() for c in cs), max(c[:, 0, 1].max() for c in cs); f = 100 / max(W, y1 - y0); d = ''
    for c in cs: c = cv2.approxPolyDP(c, eps, True)[:, 0]; d += 'M' + ' '.join(f'{(x - x0) * f:.1f},{(y - y0) * f:.1f}' for x, y in c) + 'Z'
    return dict(d=d, w=round(float(W * f), 1), h=round(float((y1 - y0) * f), 1))
O, G, Fi = {}, 'assets/guests.mesh.txt', 'assets/fish.mesh.txt'
h, P, A, I = read('assets/shark.mesh.txt'); O['white'] = cut(P, I.reshape(-1, 3), True); O['side'] = cut(P, I.reshape(-1, 3), False)
for k, t in (('seven', True), ('ray', True), ('turtle', True), ('mola', False)): P, F, _ = kind(G, k); O[k] = cut(P, F, t, 1.4 if k == 'turtle' else 1.6)
P, F, A = kind(G, 'jelly'); keep = (P[:, 0] > -1.35); F = F[keep[F].all(1)]; Q = np.stack([P[:, 1], P[:, 0] * 1.0, P[:, 2]], 1); O['jelly'] = cut(Q, F, False, 1.6, 7)
# the octopus from above: its sac and head, and eight arms in curves
P, F, _ = kind(G, 'octo'); Ps, Fs = [P], [F]; n = len(P)
for i in range(8):
    a = (i + .5) / 8 * 2 * np.pi; u = np.linspace(0, 1, 40); r = .12 + 1.15 * u * (1.0 + .18 * np.sin(i * 2.1)); th = a + .55 * np.sin(u * 4.4 + i * 1.7) * u + (1.3 if i % 2 else -1.3) * np.clip(u - .6, 0, 1) ** 1.2; c = np.stack([.08 + r * np.cos(th), r * np.sin(th)], 1); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); w = (.085 * (1 - u) ** .9 + .008)[:, None]; m = np.stack([-t[:, 1], t[:, 0]], 1); L, R = c + m * w, c - m * w; p = np.concatenate([L, R]); Ps.append(np.stack([p[:, 0], 0 * p[:, 0], p[:, 1]], 1)); j = np.arange(39); Fs.append(np.concatenate([np.stack([j, j + 40, j + 1], 1), np.stack([j + 1, j + 40, j + 41], 1)]) + n); n += 80
O['octo'] = cut(np.concatenate(Ps), np.concatenate(Fs), True)
for k in ('smith', 'sen', 'gar', 'opal', 'head', 'bass', 'goby', 'mack', 'pilo', 'remo'): P, F, _ = kind(Fi, k); P = P * [1, 1, 1]; O[k] = cut(P[:, [0, 1, 2]], F, False)
js = "import('./src/sea.js').then(S=>{const o={crab:S.crab(),star:S.star(),urchin:S.urchin(3),lobster:S.lobster(),sun:S.star(0,20)};process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(o).map(([k,m])=>[k,{p:[...m.p],i:[...m.i]}]))))})"
for k, m in json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout).items(): O[k] = cut(np.array(m['p']).reshape(-1, 3), np.array(m['i']).reshape(-1, 3), True, 1.6, 3 if k == 'urchin' else 0)
for k, p in (('gull', 'assets/gull.mesh.txt'),):
    h, P, A, I = read(p); o, n, io, il = h['lods'][0][:4]; O[k] = cut(P[o:o + n], I[io:io + il].reshape(-1, 3), False)
open('src/outlines.js', 'w').write('// Silhouettes for the chart and the log, cut out of the models by tools/outlines.py. d: the path, 100 units along its longer side; w, h: its size\nexport const OUT = {\n' + ',\n'.join(f"  {k}: {{ w: {v['w']}, h: {v['h']}, d: '{v['d']}' }}" for k, v in O.items()) + ' };\n'); print({k: (v['w'], v['h'], len(v['d'])) for k, v in O.items()})
svg = ''.join(f'<g transform="translate({20 + (i % 7) * 125},{20 + i // 7 * 120})"><path d="{v["d"]}"/><text y="112" font-size="11">{k}</text></g>' for i, (k, v) in enumerate(O.items())); open('/tmp/i/out.html', 'w').write(f'<body style="margin:0;background:#f3f5f4"><svg width="900" height="500" fill="#0f1719">{svg}</svg>')
