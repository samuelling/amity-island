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
def cut(P, F, top, eps=1.6, grow=0, box=None, dec=1):                                   # P: corners, F: triangles
    q = np.stack([P[:, 0], -P[:, 2] * -1 if top else -P[:, 1]], 1); lo, hi = (q.min(0), q.max(0)) if box is None else box; k = S / (hi - lo).max(); X = np.round(((q - lo) * k + 20) * 16).astype(np.int32); im = np.zeros((int((hi - lo)[1] * k) + 41, int((hi - lo)[0] * k) + 41), np.uint8)
    for t in X[F]: cv2.fillConvexPoly(im, t, 255, cv2.LINE_8, 4)
    if grow: im = cv2.dilate(im, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow)))
    im = cv2.morphologyEx(im, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); cs, _ = cv2.findContours(im, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cs = [c for c in cs if cv2.contourArea(c) > S * S * .0006]; W = max(c[:, 0, 0].max() for c in cs) - min(c[:, 0, 0].min() for c in cs); x0 = min(c[:, 0, 0].min() for c in cs); y0, y1 = min(c[:, 0, 1].min() for c in cs), max(c[:, 0, 1].max() for c in cs); f = 100 / max(W, y1 - y0); d = ''
    for c in cs: c = cv2.approxPolyDP(c, eps, True)[:, 0]; d += 'M' + ' '.join(f'{(x - x0) * f:.{dec}f},{(y - y0) * f:.{dec}f}' for x, y in c) + 'Z'
    return dict(d=d, w=round(float(W * f), 1), h=round(float((y1 - y0) * f), 1))
O, G, Fi = {}, 'assets/guests.mesh.txt', 'assets/fish.mesh.txt'
h, P, A, I = read('assets/shark.mesh.txt'); O['white'] = cut(P, I.reshape(-1, 3), True); O['side'] = cut(P, I.reshape(-1, 3), False)
for k, t in (('seven', True), ('leop', True), ('horn', True), ('ray', True), ('turtle', True), ('mola', False)): P, F, _ = kind(G, k); O[k] = cut(P, F, t, 1.4 if k == 'turtle' else 1.6)
P, F, A = kind(G, 'jelly'); keep = (P[:, 0] > -1.35); F = F[keep[F].all(1)]; Q = np.stack([P[:, 1], P[:, 0] * 1.0, P[:, 2]], 1); O['jelly'] = cut(Q, F, False, 1.6, 7)
# the octopus from above: its sac and head, and eight arms in curves
P, F, _ = kind(G, 'octo'); Ps, Fs = [P], [F]; n = len(P)
for i in range(8):
    a = (i + .5) / 8 * 2 * np.pi; u = np.linspace(0, 1, 40); r = .12 + 1.15 * u * (1.0 + .18 * np.sin(i * 2.1)); th = a + .55 * np.sin(u * 4.4 + i * 1.7) * u + (1.3 if i % 2 else -1.3) * np.clip(u - .6, 0, 1) ** 1.2; c = np.stack([.08 + r * np.cos(th), r * np.sin(th)], 1); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); w = (.085 * (1 - u) ** .9 + .008)[:, None]; m = np.stack([-t[:, 1], t[:, 0]], 1); L, R = c + m * w, c - m * w; p = np.concatenate([L, R]); Ps.append(np.stack([p[:, 0], 0 * p[:, 0], p[:, 1]], 1)); j = np.arange(39); Fs.append(np.concatenate([np.stack([j, j + 40, j + 1], 1), np.stack([j + 1, j + 40, j + 41], 1)]) + n); n += 80
O['octo'] = cut(np.concatenate(Ps), np.concatenate(Fs), True)
for k in ('smith', 'sen', 'gar', 'opal', 'head', 'bass', 'goby', 'mack', 'pilo', 'remo', 'tree', 'blue', 'perch', 'giga'): P, F, _ = kind(Fi, k); P = P * [1, 1, 1]; O[k] = cut(P[:, [0, 1, 2]], F, False)
js = "import('./src/sea.js').then(S=>{const o={crab:S.crab(),star:S.star(),urchin:S.urchin(3),lobster:S.lobster(),sun:S.star(0,20)};process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(o).map(([k,m])=>[k,{p:[...m.p],i:[...m.i]}]))))})"
for k, m in json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout).items(): O[k] = cut(np.array(m['p']).reshape(-1, 3), np.array(m['i']).reshape(-1, 3), True, 1.6, 3 if k == 'urchin' else 0)
# what grows on the reef, from the side
js = "import('./src/sea.js').then(S=>{const o={jointed:S.sprig(5,true),comb:S.feather(1),fork:S.tuft(2,40,.8,.7),chain:S.chain(2),lettuce:S.frill(21,11),towel:S.frill(1,12),palm:S.palm(1),boa:S.boa(2),codium:S.fingers(1),irid:S.frill(11,9),surf:S.grass(5,20,1.6),eel:S.grass(1,13),duster:S.duster(1),jewel:S.clump(1,20,1),cup:S.clump(3,7,1),green:S.bloom(1,60),rose:S.bloom(3,60),tube:S.bloom(5,60,true),puff:S.mound(1),pipe:S.pipes(1),cobalt:S.mound(4),goldfan:S.fan(1,130),redfan:S.fan(2,130),plume:S.plumose(1,70),hydro:S.hydrocoral(1,5),mussel:S.mussels(1,16),abalone:S.abalone(1),cuke:S.cucumber(1),shawl:S.slug(1,true),squirt:S.squirts(1),pen:S.pen(1),devil:S.feather(11,9,13)};process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(o).map(([k,m])=>[k,{p:[...m.p],i:[...m.i]}]))))})"
FLAT = {'jewel', 'cup', 'puff', 'cobalt', 'mussel', 'abalone'}
for k, m in json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout).items():
    P = np.array(m['p']).reshape(-1, 3); P = P[:, [0, 2, 1]] * [1, -1, 1] if k in FLAT else P; O[k] = cut(P, np.array(m['i']).reshape(-1, 3), False, 3.6, 5, dec=0)
# giant kelp: a stalk, and along it floats with a blade each, longest in the middle
Ps, Fs, n = [], [], 0
def poly(q):
    global n
    q = np.array(q, float); Ps.append(np.c_[q, 0 * q[:, 0]]); m = len(q); Fs.append(np.stack([np.full(m - 2, n), n + np.arange(1, m - 1), n + np.arange(2, m)], 1)); n += m
sx = lambda y: .035 * np.sin(y * 5.5) + .05 * y; ys = np.linspace(0, 1, 30); [poly([(sx(a) - .008, a), (sx(a) + .008, a), (sx(b) + .008, b), (sx(b) - .008, b)]) for a, b in zip(ys[:-1], ys[1:])]
for i, y in enumerate(np.linspace(.10, .985, 15)):
    s = 1 if i % 2 else -1; L = .30 * np.sin(np.pi * (.16 + .74 * i / 14)) ** .8; x0 = sx(y); u = np.linspace(0, 1, 12); cx = x0 + s * (.03 + L * u); cy = y + .035 + L * (.42 * u - .62 * u * u); w = .021 * np.sin(np.pi * np.clip(.10 + .90 * u, 0, 1)) ** .7 + .001; w[0] = .003; a = np.linspace(0, 2 * np.pi, 10); poly(np.c_[x0 + s * .024 + .015 * np.cos(a), y + .026 + .019 * np.sin(a)]); poly([(x0, y - .004), (x0, y + .008), (x0 + s * .03, y + .034), (x0 + s * .03, y + .022)])
    for j in range(11): poly([(cx[j], cy[j] - w[j]), (cx[j], cy[j] + w[j]), (cx[j + 1], cy[j + 1] + w[j + 1]), (cx[j + 1], cy[j + 1] - w[j + 1])])
O['kelp'] = cut(np.concatenate(Ps), np.concatenate(Fs), False, 1.6)
# a fur seal, sitting up as it does on the rock: its bones are set by the same code that sets them in the tank
js = "Promise.all([import('./src/sealrig.js'),import('./src/mesh.js'),import('node:fs')]).then(async([{SealRig},M,fs])=>{const m=M.readMesh(await M.unpack(fs.readFileSync('assets/seal.mesh.txt','latin1'))),R=new SealRig(m.head,m),s={L:1.4,st:'deck',t:0,p:[0,.161,0],v:[0,0,0],f:[1,0,0],u:[0,1,0],n:[0,1,0],bend:[0,0],ph:0,rate:1,sub:0};R.step(s,.02);for(let i=0;i<400;i++){s.rig.act='up';s.rig.left=9;s.rig.look=[0,.06];s.rig.lookT=9;R.step(s,.02)}const[o,n,io,il]=m.head.lods[1],P=[];for(let i=o;i<o+n;i++){const q=[0,0,0];for(let k=0;k<4;k++){const w=m.wt[i*4+k]/255,b=m.bone[i*4+k]*12;if(w)for(let j=0;j<3;j++)q[j]+=w*(s.rig.out[b+j*4]*m.pos[i*3]+s.rig.out[b+j*4+1]*m.pos[i*3+1]+s.rig.out[b+j*4+2]*m.pos[i*3+2]+s.rig.out[b+j*4+3])}P.push(...q)}process.stdout.write(JSON.stringify({p:P,i:[...m.idx.subarray(io,io+il)]}))})"
m = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, check=True).stdout); O['seal'] = cut(np.array(m['p']).reshape(-1, 3), np.array(m['i']).reshape(-1, 3), False, 1.6, 3)
for k, p in (('gull', 'assets/gull.mesh.txt'),):
    h, P, A, I = read(p); o, n, io, il = h['lods'][0][:4]; O[k] = cut(P[o:o + n], I[io:io + il].reshape(-1, 3), False)
open('src/outlines.js', 'w').write('// Silhouettes for the chart and the log, cut out of the models by tools/outlines.py. d: the path, 100 units along its longer side; w, h: its size\nexport const OUT = {\n' + ',\n'.join(f"  {k}: {{ w: {v['w']}, h: {v['h']}, d: '{v['d']}' }}" for k, v in O.items()) + ' };\n'); print({k: (v['w'], v['h'], len(v['d'])) for k, v in O.items()})
svg = ''.join(f'<g transform="translate({20 + (i % 9) * 125},{20 + i // 9 * 120})"><path d="{v["d"]}"/><text y="112" font-size="11">{k}</text></g>' for i, (k, v) in enumerate(O.items())); open('/tmp/i/out.html', 'w').write(f'<body style="margin:0;background:#f3f5f4"><svg width="1160" height="900" fill="#0f1719">{svg}</svg>')
