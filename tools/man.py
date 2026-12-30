"""People for the tank: one body with three shapes to mix, a skeleton of 22 bones, a pair of board shorts, loose clothes, and hair.

  python3 tools/man.py DIR assets      DIR holds base.obj, default.mhskel, default_weights.mhw and targets.npz of MakeHuman (makehumancommunity.org), whose shapes are CC0
Writes assets/men.mesh.txt. Needs numpy, scipy, scikit-image and bpy (for its ray casting).
Here x is ahead, y up and z to the right, in meters, feet at y = 0; and the arms hang away from the body, as in the original."""
import sys, json, gzip, base64, heapq
import numpy as np
from scipy.spatial import cKDTree
SRC, OUT = sys.argv[1], sys.argv[2]
V, G, cur = [], {}, None
for l in open(f'{SRC}/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): cur = l.split()[1]
    elif l.startswith('f '): G.setdefault(cur, []).append([int(q.split('/')[0]) - 1 for q in l.split()[1:]])
V = np.array(V); Z = np.load(f'{SRC}/targets.npz', allow_pickle=True); M = 'targets/macrodetails/'
def morph(L):
    P = V.copy()
    for k, w in L.items():
        i = Z[k + '.index'].astype(int); P[i] += Z[k + '.vector'].astype(float) * 1e-3 * w
    return P
def shape(sex, old, muscle, weight, race='caucasian', height=0.0, extra=None):
    """old, muscle, weight, height: 0 to 1 (muscle, weight and height: 0.5 is average)"""
    T = {}; ages = {'young': 1 - old, 'old': old}; tri = lambda x: {'min': max(0, 1 - 2 * x), 'average': 1 - abs(2 * x - 1), 'max': max(0, 2 * x - 1)}
    for a, wa in ages.items():
        if wa <= 0: continue
        T[f'{M}{race}-{sex}-{a}'] = wa
        for m, wm in tri(muscle).items():
            for g, wg in tri(weight).items():
                w = wa * wm * wg
                if w <= 0: continue
                T[f'{M}universal-{sex}-{a}-{m}muscle-{g}weight'] = w
                for h, wh in (('maxheight', max(0, 2 * height - 1)), ('minheight', max(0, 1 - 2 * height))):
                    if wh > 0: T[f'{M}height/{sex}-{a}-{m}muscle-{g}weight-{h}'] = w * wh
    for k, w in (extra or {}).items(): T['targets/' + k] = w
    return morph(T)
S = [shape('male', 0.32, 0.50, 0.74, height=0.55, extra={'stomach/stomach-tone-decr': 0.6}), shape('male', 0.08, 0.74, 0.46, height=0.60), shape('female', 0.10, 0.55, 0.50, height=0.55)]
TALL = [1.79, 1.86, 1.69]; body = np.array([f if len(f) == 4 else f + [f[2]] for f in G['body']]); used = np.unique(body)
def mine(P, tall): Q = P[used]; k = tall / (Q[:, 1].max() - Q[:, 1].min()); y0 = Q[:, 1].min(); return np.stack([P[:, 2] * k, (P[:, 1] - y0) * k, -P[:, 0] * k], 1)
S = [mine(P, t) for P, t in zip(S, TALL)]
if __name__ == '__main__' and '--look' in sys.argv:
    np.savez('/home/claude/mh/out/shapes.npz', S=np.array(S), body=body); print([p[used].min(0).round(2).tolist() + p[used].max(0).round(2).tolist() for p in S]); sys.exit()

# ---------------- bones ----------------
SK = json.load(open(f'{SRC}/default.mhskel')); WT = json.load(open(f'{SRC}/default_weights.mhw'))['weights']; BN = ['pelvis', 'belly', 'chest', 'neck', 'head', 'jaw', 'clavL', 'armL', 'foreL', 'handL', 'fingL', 'clavR', 'armR', 'foreR', 'handR', 'fingR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR']; IX = {k: i for i, k in enumerate(BN)}
def kin(b, a):
    while b:
        if b == a: return True
        b = SK['bones'][b]['parent']
    return False
def mybone(b):
    s = b[-1] if b[-2:] in ('.L', '.R') else ''
    if kin(b, 'jaw'): return 'jaw'
    if kin(b, 'head'): return 'head'
    if b.startswith('neck'): return 'neck'
    if b.startswith('finger') and b[6] != '1': return 'fing' + s
    if b.startswith(('wrist', 'metacarpal', 'finger')): return 'hand' + s
    if b.startswith('lowerarm'): return 'fore' + s
    if b.startswith('upperarm'): return 'arm' + s
    if b.startswith(('clavicle', 'shoulder')): return 'clav' + s
    if b.startswith(('foot', 'toe')): return 'foot' + s
    if b.startswith('lowerleg'): return 'shin' + s
    if b.startswith('upperleg'): return 'thigh' + s
    if b in ('spine04', 'spine03'): return 'belly'
    if b in ('spine02', 'spine01') or b.startswith('breast'): return 'chest'
    return 'pelvis'
W = np.zeros((len(V), len(BN)))
for b, L in WT.items():
    a = np.array(L)
    if len(a): W[a[:, 0].astype(int), IX[mybone(b)]] += a[:, 1]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
def joint(P, name): return P[np.array(SK['joints'][name])].mean(0)
HEAD_ = {'pelvis': 'spine05', 'belly': 'spine04', 'chest': 'spine02', 'neck': 'neck01', 'head': 'head', 'jaw': 'jaw'}
def joints(P):
    J = []
    for k in BN:
        s = k[-1]; r = k[:-1]
        if k in HEAD_: J.append(joint(P, HEAD_[k] + '____head'))
        elif r == 'fing': J.append(np.mean([joint(P, f'finger{i}-1.{s}____head') for i in (2, 3, 4, 5)], 0))
        else: J.append(joint(P, {'clav': 'clavicle', 'arm': 'upperarm01', 'fore': 'lowerarm01', 'hand': 'wrist', 'thigh': 'upperleg01', 'shin': 'lowerleg01', 'foot': 'foot'}[r] + f'.{s}____head'))
    return np.array(J)
JT = [joints(P) for P in S]; FACE = {k: joint(S[0], v) for k, v in dict(eyeL='eye.L____head', eyeR='eye.R____head', lip='oris05____tail', lip2='oris01____tail', brow='oculi01.L____tail').items() if v in SK['joints']}

# ---------------- fewer points, all of them still where one was: collapse whichever edge matters least in all three shapes ----------------
def thin(F, Ps, goal, care):
    F = [list(t) for t in F]; n = len(Ps[0]); Q = np.zeros((len(Ps), n, 4, 4)); VF = [set() for _ in range(n)]; alive = np.ones(len(F), bool)
    for i, t in enumerate(F):
        for v in t: VF[v].add(i)
    for s, P in enumerate(Ps):
        T = np.array(F); N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); A = np.linalg.norm(N, axis=1); N /= A[:, None] + 1e-15; p = np.concatenate([N, -(N * P[T[:, 0]]).sum(1)[:, None]], 1); K = np.einsum('i,ij,ik->ijk', A, p, p)
        for c in range(3): np.add.at(Q[s], T[:, c], K)
        E = {}
        for i, t in enumerate(F):
            for a in range(3): e = tuple(sorted((t[a], t[(a + 1) % 3]))); E.setdefault(e, []).append(i)
        for (a, b), L in E.items():       # an open edge is held in place by a wall that stands on it
            if len(L) == 1: d = P[b] - P[a]; m = np.cross(d, N[L[0]]); m /= np.linalg.norm(m) + 1e-15; q = np.append(m, -m @ P[a]); k = 6 * (d @ d) * np.outer(q, q); Q[s, a] += k; Q[s, b] += k
    H1 = [np.concatenate([P, np.ones((n, 1))], 1) for P in Ps]
    def cost(a, b): return sum(float(H1[s][b] @ (Q[s, a] + Q[s, b]) @ H1[s][b]) for s in range(len(Ps))) * care[a] + 1e-9 * sum(float(((P[a] - P[b]) ** 2).sum()) for P in Ps)
    heap, ver = [], np.zeros(n, int); nb = lambda v: {w for i in VF[v] for w in F[i] if w != v}
    def push(a):
        for b in nb(a): heapq.heappush(heap, (cost(a, b), a, b, ver[a], ver[b])); heapq.heappush(heap, (cost(b, a), b, a, ver[b], ver[a]))
    for a in range(n):
        for b in nb(a): heapq.heappush(heap, (cost(a, b), a, b, 0, 0))
    left = len(F)
    while left > goal and heap:
        c, a, b, va, vb = heapq.heappop(heap)
        if ver[a] != va or ver[b] != vb or not VF[a] or not VF[b]: continue
        both = VF[a] & VF[b]
        if not both or len(nb(a) & nb(b)) > 2: continue
        bad = False
        for i in VF[a] - both:
            t = F[i]; u = [b if v == a else v for v in t]
            for P in Ps:
                n0 = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); n1 = np.cross(P[u[1]] - P[u[0]], P[u[2]] - P[u[0]]); l = np.linalg.norm(n0) * np.linalg.norm(n1)
                if n0 @ n1 < 0.25 * l or l == 0: bad = True; break
            if bad: break
        if bad: continue
        for i in both:
            alive[i] = False; left -= 1
            for v in F[i]: VF[v].discard(i)
        for i in list(VF[a]): F[i] = [b if v == a else v for v in F[i]]; VF[b].add(i)
        VF[a].clear(); Q[:, b] += Q[:, a]; ver[a] += 1; ver[b] += 1; push(b)
    return np.array([t for i, t in enumerate(F) if alive[i]])
tri = lambda Q4: np.concatenate([Q4[:, [0, 1, 2]], Q4[:, [0, 2, 3]][Q4[:, 2] != Q4[:, 3]]])
def pack(F): u, r = np.unique(F, return_inverse=True); return u, r.reshape(-1, 3)
def normals(P, F): N = np.zeros_like(P); f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); [np.add.at(N, F[:, c], f) for c in range(3)]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
def shade(P, N, tree, n=40, far=0.30):
    k = np.arange(n) + 0.5; ph = np.arccos(1 - k / n); th = np.pi * (1 + 5 ** 0.5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); out = np.zeros(len(P))
    for i in range(len(P)):
        z = N[i]; x = np.cross(z, [0.3, 0.9, 0.2]); x /= np.linalg.norm(x) + 1e-9; y = np.cross(z, x); o = Vector(P[i] + z * 0.002); s = 0
        for d in D:
            h = tree.ray_cast(o, Vector(d[0] * x + d[1] * y + d[2] * z), far); s += 1 if h[0] is None else (h[3] / far) ** 0.7
        out[i] = s / n
    return out
FB = tri(body); u0, F0 = pack(FB); Ps = [P[u0] for P in S]; W0 = W[u0]; y = Ps[0][:, 1]; x = Ps[0][:, 0]; hd = W0[:, IX['head']] + W0[:, IX['jaw']]; face = hd * (x > 0.02); care = 1 + 7 * face; care[(hd > 0.5) & (x < 0.02)] = 1.5; care[W0[:, [IX['handL'], IX['handR'], IX['fingL'], IX['fingR']]].sum(1) > 0.5] = 1.6
if '--bones' in sys.argv:
    print({k: v.round(3).tolist() for k, v in FACE.items()}); [print(k, *[j[i].round(3).tolist() for j in JT]) for i, k in enumerate(BN)]; sys.exit()

# ---------------- the body, in two grades ----------------
def log(*a): print(*a, flush=True)
tree = BVHTree.FromPolygons([Vector(p) for p in Ps[0]], [tuple(map(int, t)) for t in F0]); parts = []           # each part: name, three sets of places, triangles, weights, colour
GOAL = [15000, 3400]; F1 = thin(F0, Ps, GOAL[0], care); log('body', len(F1)); F2 = thin(F1, Ps, GOAL[1], care); log('body', len(F2)); N0 = normals(Ps[0], F0); AO = None
lipw = np.zeros(len(V))
for b, L in WT.items():
    if b.startswith('oris'):
        a = np.array(L); lipw[a[:, 0].astype(int)] += a[:, 1]
lipw = lipw[u0]
def part(name, F, places, weights, extra, nrm=None, ao=None, tr=tree):
    u, T = pack(F); P = [p[u] for p in places]; n = [normals(p, T) for p in P] if nrm is None else [normals(p, F)[u] for p in places]; a = shade(P[0], n[0], tr) if ao is None else ao[u]; parts.append((name, P, n, T, weights[u], np.stack([a, extra[u]], 1))); log(name, len(u), 'points', len(T), 'triangles')
AO = shade(Ps[0], N0, tree); part('body', F1, Ps, W0, lipw, ao=AO); part('body1', F2, Ps, W0, lipw, ao=AO)
# the eyes: two balls, each going with the head
E = np.concatenate([tri(np.array([f if len(f) == 4 else f + [f[2]] for f in G[g]])) for g in ('helper-l-eye', 'helper-r-eye')]); ue, Te = pack(E); We = np.zeros((len(ue), len(BN))); We[:, IX['head']] = 1; part('eyes', Te, [P[ue] for P in S], We, np.zeros(len(ue)), ao=np.full(len(ue), 0.8))

# ---------------- things worn: a surface that keeps its distance from the skin ----------------
from skimage import measure
def dist(X):
    out = np.zeros(len(X)); C = np.zeros((len(X), 3)); idx = np.zeros(len(X), int)
    for i, q in enumerate(X):
        c, n, k, d = tree.find_nearest(Vector(q)); out[i] = d if (Vector(q) - c).dot(n) > 0 else -d; C[i] = c; idx[i] = k
    return out, C, idx
rng = np.random.default_rng(4); KN = rng.normal(size=(14, 3)); KP = rng.uniform(0, 6.28, 14)
def folds(X, f): return sum(np.sin(X @ (k / np.linalg.norm(k) * f * (0.6 + 0.8 * i / 14)) + p) for i, (k, p) in enumerate(zip(KN, KP))) / 14 ** 0.5
def wear(name, lo, hi, step, field, goal, trim=None):
    ax = [np.arange(lo[i], hi[i] + step, step) for i in range(3)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1); sh = g.shape[:3]; X = g.reshape(-1, 3); d, _, _ = dist(X); f = field(X, d).reshape(sh); v, F, _, _ = measure.marching_cubes(f, 0.0); v = v * step + np.array(lo); F = F[:, ::-1]
    import trimesh
    m = trimesh.Trimesh(v, F, process=True); m.fix_normals(); cs = m.split(only_watertight=False); m = max(cs, key=lambda c: len(c.faces)); trimesh.smoothing.filter_taubin(m, iterations=6); v, F = np.array(m.vertices), np.array(m.faces); c = v[F].mean(1); _, C, _ = dist(c[::7]); fn = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])[::7]
    if ((c[::7] - C) * fn).sum() < 0: F = F[:, ::-1]
    m = trimesh.Trimesh(v, F, process=False)
    if trim is not None: n = m.face_normals; c = v[F].mean(1); F = F[~trim(c, n)]
    # where each point goes in the other two shapes: along with the bit of skin it hangs over
    d, C, k = dist(v); T = F0[k]; a, b, c = (Ps[0][T[:, i]] for i in range(3)); v0, v1, v2 = b - a, c - a, C - a; d00, d01, d11, d20, d21 = (v0 * v0).sum(1), (v0 * v1).sum(1), (v1 * v1).sum(1), (v2 * v0).sum(1), (v2 * v1).sum(1); den = d00 * d11 - d01 * d01 + 1e-15; vv = (d11 * d20 - d01 * d21) / den; ww = (d00 * d21 - d01 * d20) / den; B = np.stack([1 - vv - ww, vv, ww], 1); at = lambda A: sum(B[:, i, None] * A[T[:, i]] for i in range(3)); places = [v] + [v + at(Ps[s]) - at(Ps[0]) for s in (1, 2)]; w = at(W0)
    # cloth does not follow every bone at once: its weights are those of its surroundings
    adj = [set() for _ in v]
    for t in F:
        for i in range(3): adj[t[i]] |= {t[(i + 1) % 3], t[(i + 2) % 3]}
    for _ in range(6): w = np.array([(w[i] + w[list(adj[i])].sum(0)) / (1 + len(adj[i])) if adj[i] else w[i] for i in range(len(v))])
    F = thin(F, places, goal, np.ones(len(v))); full = BVHTree.FromPolygons([Vector(p) for p in v], [tuple(map(int, t)) for t in F]); part(name, F, places, w, np.clip(d * 12, 0, 1), tr=full); return places
crotch = 0.845; waist, hem = 1.035, 0.60
def shorts(X, d):
    t = np.clip((waist - X[:, 1]) / (waist - hem), 0, 1); off = 0.007 + 0.026 * t ** 1.3 + 0.0045 * folds(X * [1, 0.35, 1], 34) * t; return np.maximum(d - off, np.maximum(X[:, 1] - waist - 0.012 * (X[:, 0] < 0) , hem + 0.02 * np.abs(folds(X, 9)) * 0.6 - X[:, 1]))
wear('shorts', [-0.24, 0.55, -0.33], [0.26, 1.08, 0.33], 0.0105, shorts, 2400, lambda c, n: (n[:, 1] < -0.75) & (c[:, 1] < hem + 0.05) | (n[:, 1] > 0.75) & (c[:, 1] > waist - 0.03))
def loose(X, d):
    y = X[:, 1]; r = np.abs(X[:, 2]); arm = np.clip((r - 0.20) / 0.08, 0, 1); leg = np.clip((0.95 - y) / 0.3, 0, 1); off = 0.016 + 0.006 * arm + 0.010 * leg + 0.0065 * folds(X * [1, 0.45, 1], 30) + 0.012 * np.exp(-((y - 0.93) / 0.03) ** 2) * (r < 0.24); wrist = r - 0.475; return np.maximum.reduce([d - off, y - 1.535, 0.075 - y, wrist])
wear('suit', [-0.26, 0.04, -0.52], [0.30, 1.56, 0.52], 0.0155, loose, 5200, lambda c, n: (n[:, 1] < -0.75) & (c[:, 1] < 0.11) | (n[:, 1] > 0.8) & (c[:, 1] > 1.51) | (np.abs(c[:, 2]) > 0.465) & (np.abs(n[:, 2]) > 0.8))
# hair: thick on top and at the back, short at the sides, with an edge that is not a line
def mop(X, d):
    x, y, r = X[:, 0], X[:, 1], np.abs(X[:, 2]); line = 1.735 - 0.055 * np.clip((0.10 - x) / 0.06, 0, 1) - 0.050 * np.clip((0.03 - x) / 0.05, 0, 1); ear = np.exp(-(((x - 0.045) / 0.028) ** 2 + ((y - 1.665) / 0.038) ** 2)); off = 0.010 + 0.022 * np.clip((y - line) / 0.05, 0, 1) + 0.0060 * folds(X, 62) + 0.0050 * folds(X + 3, 28) - 0.03 * ear * (r > 0.055); return np.maximum(d - off, (line - y) * 0.8 + 0.004 * folds(X, 90))
wear('hair', [-0.11, 1.55, -0.13], [0.21, 1.86, 0.13], 0.0062, mop, 2600, lambda c, n: (n[:, 1] < -0.85) & (c[:, 1] < 1.70))
# ---------------- written down ----------------
def octa(n):
    n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9); xy = n[:, :2].copy(); neg = n[:, 2] < 0; xy[neg] = (1 - np.abs(n[neg][:, 1::-1])) * np.where(n[neg][:, :2] >= 0, 1, -1); return np.clip(np.round(xy * 127), -127, 127).astype(np.int8)
planes = lambda a: np.frombuffer(a.tobytes(), np.uint8).reshape(-1, a.itemsize).T.tobytes(); knuck = lambda s: joint(S[0], f'finger2-1.{s}____head') - joint(S[0], f'finger5-1.{s}____head'); head = dict(knuckle=[(knuck(s) / np.linalg.norm(knuck(s))).round(4).tolist() for s in 'LR'], bones=BN, joints=[j.round(4).tolist() for j in JT], face={k: v.round(4).tolist() for k, v in FACE.items()}, parts=[], tall=TALL); blob = b''
for name, P, N, T, w, c in parts:
    flat = T.reshape(-1); _, first = np.unique(flat, return_index=True); perm = flat[np.sort(first)]; seen = np.full(len(P[0]), -1); seen[perm] = np.arange(len(perm)); P = [p[perm] for p in P]; N = [n[perm] for n in N]; w = w[perm]; c = c[perm]; flat = seen[flat]; h = dict(name=name, n=len(perm), m=len(flat), lo=[], hi=[]); b = b''
    for p, n in zip(P, N): lo, hi = p.min(0), p.max(0); h['lo'].append(lo.round(5).tolist()); h['hi'].append(hi.round(5).tolist()); b += planes(np.round((p - lo) / (hi - lo) * 65535).astype(np.uint16).T.reshape(-1)) + octa(n).T.tobytes()
    k = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, k, 1); ww /= ww.sum(1, keepdims=True); q = np.floor(ww * 255 + 0.5).astype(int); q[:, 0] += 255 - q.sum(1); k = np.where(q > 0, k, 0); b += k.astype(np.uint8).T.tobytes() + q.astype(np.uint8).T.tobytes() + np.round(np.clip(c, 0, 1) * 255).astype(np.uint8).T.tobytes(); d = np.diff(np.concatenate([[0], flat])).astype(np.int64); b += planes(((d << 1) ^ (d >> 63)).astype(np.uint32)); h['at'] = len(blob); blob += b; head['parts'].append(h)
hb = json.dumps(head, separators=(',', ':')).encode(); hb += b' ' * (-len(hb) % 4); txt = base64.b64encode(gzip.compress(np.uint32(len(hb)).tobytes() + hb + blob, 9)).decode(); open(f'{OUT}/men.mesh.txt', 'w').write(txt); log('wrote', f'{len(txt) / 1e6:.2f} MB')
