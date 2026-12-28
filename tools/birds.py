"""Sculpt the cormorant and the pelican: python3 tools/birds.py [assets] [--look]     (needs gcc, numpy, scipy, scikit-image, pyfqmr)

The same way of building as the gull (tools/gull.py), on the same eighteen bones, so that src/gulls.js can fly all three; only here every measure is taken
from a table for each kind. In metres, afloat with the wings shut: x forward, y up, z to its right, the middle of the body at 0.

  corm  Brandt's cormorant: 0.85 m from bill to tail, 1.2 m across the wings, black, a long neck, a hooked bill, legs set far back
  peli  brown pelican: 1.25 m, 2.1 m across, a bill of 0.31 m with a pouch under it

Writes assets/birds.mesh.txt: both kinds, three grades of fineness each, one after another (what lies where is in its head), then bones and weights.
"""
import base64, ctypes as ct, gzip, json, os, subprocess, sys, tempfile, time
import numpy as np
from scipy.interpolate import PchipInterpolator as Pch
from skimage import measure
import pyfqmr
args = [a for a in sys.argv[1:] if not a.startswith('-')]; OUT = args[0] if args else 'assets'; T0 = time.time(); log = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, k: a + (b - a) * k; nrm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
# body: along it from rump to breast, x, height of the middle, how far up, down and to the side. breast: a ball blended in. neck: places and radii from the
# shoulders to the skull. head: where, how big against the gull's, how much longer. wing: where the shut wing sits and its scale in x, y, z
KIND = dict(
  corm=dict(TR=[(-.300, .020, .012, .012, .016), (-.262, .016, .026, .026, .036), (-.205, .008, .046, .046, .058), (-.140, .000, .062, .062, .074), (-.070, -.006, .072, .072, .083), (.000, -.008, .076, .078, .087), (.070, -.004, .072, .076, .083), (.125, .006, .058, .062, .068), (.165, .020, .038, .042, .046), (.190, .030, .016, .018, .020)],
    breast=(.110, .004, .082, .066, .070), neck=[(.148, .026, .058), (.214, .074, .043), (.230, .138, .034), (.219, .200, .030), (.238, .248, .0275)], head=(.262, .262, .86, 1.28), wing=(-.040, -.004, 1.12, 1.08, 1.10), thigh=(-.075, .006, 1.05), leg=.92, legx=-.075,
    J=dict(neck=(.160, .034), head=(.232, .240), jaw=(.292, .2515), tail=(-.275, .016), sh=(.085, .052, .050), el=(.030, .052, .150), wr=(.098, .052, .262)), span=.612, chord=.97, wy=.050, tail=(.022, .155, .20, .020), lo=(-.420, -.125, -.125), hi=(.345, .325, .125),
    bill=dict(at=(.296, .2570), L=.074, dip=-.004, top=[(0, .0112), (.3, .0082), (.7, .0066), (.88, .0062), (1, -.0060)], bot=[(0, 0), (.8, 0), (.93, -.0040), (1, -.0110)], gon=[(0, -.0098), (.4, -.0066), (.8, -.0050), (1, -.0030)], w=[(0, .0098), (.4, .0064), (.85, .0046), (1, .0016)], low=.93)),
  peli=dict(TR=[(-.330, .036, .014, .014, .020), (-.290, .032, .034, .034, .046), (-.230, .022, .066, .066, .080), (-.150, .008, .096, .100, .112), (-.065, -.004, .112, .120, .130), (.020, -.010, .116, .128, .136), (.105, -.004, .108, .120, .126), (.175, .010, .086, .094, .100), (.225, .028, .054, .060, .064), (.258, .040, .022, .024, .028)],
    breast=(.150, .004, .120, .108, .112), neck=[(.200, .046, .086), (.290, .108, .058), (.312, .190, .046), (.290, .268, .041), (.306, .336, .039)], head=(.338, .356, 1.18, 1.30), wing=(-.040, -.012, 1.60, 1.72, 1.66), thigh=(-.030, -.020, 1.75), leg=1.42, legx=-.030,
    J=dict(neck=(.222, .056), head=(.300, .326), jaw=(.392, .3475), tail=(-.300, .036), sh=(.120, .082, .080), el=(.030, .082, .260), wr=(.150, .082, .455)), span=1.045, chord=1.62, wy=.080, tail=(.060, .125, .30, .030), lo=(-.500, -.215, -.200), hi=(.445, .440, .200),
    bill=dict(at=(.386, .3530), L=.315, dip=-.075, top=[(0, .0150), (.10, .0100), (.4, .0066), (.9, .0060), (1, -.0060)], bot=[(0, 0), (.9, 0), (.965, -.0050), (1, -.0130)], gon=[(0, -.0360), (.08, -.0440), (.25, -.0360), (.5, -.0200), (.8, -.0080), (1, -.0030)], w=[(0, .0190), (.08, .0165), (.35, .0125), (.75, .0140), (.92, .0120), (1, .0030)], low=.965)))
CODE = r'''
#include <math.h>
typedef float F; static F TB[4][1025], X0, X1, BR[5], NK[32][3], HD[4], WG[5], TH[3], BL; static int NN; void sizes(const F *b, const F *n, int m, const F *h, const F *w, const F *t, F bl) { for (int i = 0; i < 5; i++) BR[i] = b[i], WG[i] = w[i]; for (int i = 0; i < 3 * m; i++) ((F *)NK)[i] = n[i]; NN = m; for (int i = 0; i < 4; i++) HD[i] = h[i]; for (int i = 0; i < 3; i++) TH[i] = t[i]; BL = bl; } void tables(const F *t, F a, F b) { for (int i = 0; i < 4 * 1025; i++) ((F *)TB)[i] = t[i]; X0 = a; X1 = b; }
static inline F cl(F x, F a, F b) { return x < a ? a : x > b ? b : x; } static inline F ss(F a, F b, F x) { F t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); } static inline F tab(int k, F x) { F u = cl((x - X0) / (X1 - X0), 0, 1) * 1024; int i = u; if (i > 1023) i = 1023; return TB[k][i] + (TB[k][i + 1] - TB[k][i]) * (u - i); }
static inline F mn(F a, F b, F k) { F h = cl(.5f + .5f * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); } static inline F mx(F a, F b, F k) { return -mn(-a, -b, k); }
static inline F ell(F x, F y, F z, F a, F b, F c) { F k0 = sqrtf(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)), k1 = sqrtf(x * x / (a * a * a * a) + y * y / (b * b * b * b) + z * z / (c * c * c * c)); return k1 < 1e-6f ? -fminf(a, fminf(b, c)) : k0 * (k0 - 1) / k1; }
static inline F cap(F x, F y, F z, F x0, F y0, F z0, F r0, F x1, F y1, F z1, F r1) { F dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, t = cl(((x - x0) * dx + (y - y0) * dy + (z - z0) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), a = x - x0 - dx * t, b = y - y0 - dy * t, c = z - z0 - dz * t; return sqrtf(a * a + b * b + c * c) - (r0 + (r1 - r0) * t); }
static F barrel(F x, F y, F z) { F xc = cl(x, X0, X1), dy = y - tab(0, xc), h = dy > 0 ? tab(1, xc) : tab(2, xc), w = tab(3, xc), r = sqrtf(dy * dy / (h * h) + z * z / (w * w)), l = sqrtf(dy * dy + z * z), d = r < 1e-4f ? -fminf(h, w) : l * (1 - 1 / r), ax = x - xc; return ax != 0 ? (d > 0 ? sqrtf(d * d + ax * ax) : fabsf(ax) + d * .3f) : d; }
static F trunk(F x, F y, F z) { return mn(barrel(x, y, z), ell(x - BR[0], y - BR[1], z, BR[2], BR[3], BR[4]), .022f * BL); }
static F headd(F x, F y, F z) { F hs = HD[2]; x = (x - HD[0]) / (hs * HD[3]) + .198f; y = (y - HD[1]) / hs + .148f; z /= hs; F az = fabsf(z), d = ell(x - .1980f, y - .1480f, z, .0365f, .0315f, .0275f); d = mn(d, ell(x - .2200f, y - .1450f, z, .0255f, .0200f, .0165f), .014f); d = mn(d, ell(x - .1800f, y - .1560f, z, .0290f, .0210f, .0205f), .014f); d = mn(d, ell(x - .1950f, y - .1370f, az - .0100f, .0260f, .0190f, .0160f), .012f);
  F ex = x - .2090f, ey = y - .1525f, ez = az - .0255f, r = sqrtf(ex * ex + ey * ey + ez * ez); d = mx(d, -(r - .0058f), .0024f); F br = ell(x - .2090f, y - .1615f, az - .0215f, .0130f, .0030f, .0050f); d = mn(d, br, .006f); return d * hs; }
static F neck(F x, F y, F z) { F d = 9; for (int i = 0; i + 1 < NN; i++) { F e = cap(x, y, z, NK[i][0], NK[i][1], 0, NK[i][2], NK[i + 1][0], NK[i + 1][1], 0, NK[i + 1][2]); d = i ? mn(d, e, .004f) : e; } return d; }
// the shut wing: a long flat shell on each side, its quills reaching over the tail
static F wing(F x, F y, F z) { F ws = fminf(WG[2], fminf(WG[3], WG[4])); x = (x - WG[0]) / WG[2] - .0f; y = (y - WG[1]) / WG[3]; z /= WG[4]; F az = fabsf(z), t = cl((.095f - x) / .26f, 0, 1); F cy = .030f + .018f * t, cz = .0665f - .030f * t * t, c = .940f, s = .342f, dy = y - cy, dz = az - cz, u = dy * c - dz * s, v = dy * s + dz * c; F d = ell(x + .030f, u, v - .002f, .140f, .046f * (1 - .25f * t), .0155f);
  F q = cap(x, y * 1.35f, az, -.110f, .0585f * 1.35f, .0400f, .0165f, -.250f, .0560f * 1.35f, .0165f, .0095f); q = mn(q, cap(x, y * 1.5f, az, -.200f, .0560f * 1.5f, .0230f, .0120f, -.338f, .0510f * 1.5f, .0060f, .0040f), .012f); return mn(d, q, .022f) * ws; }
static F thigh(F x, F y, F z) { F k = TH[2]; x = (x - TH[0]) / k; y = (y - TH[1]) / k; z /= k; F az = fabsf(z); return cap(x, y, az, -.012f, -.040f, .0330f, .0290f, .004f, -.0820f, .0345f, .0130f) * k; }
static F all(F x, F y, F z) { F d = trunk(x, y, z); d = mn(d, neck(x, y, z), .034f * BL); d = mn(d, headd(x, y, z), .018f * BL); d = mn(d, thigh(x, y, z), .020f * BL); return mn(d, wing(x, y, z), .010f * BL); }
void field(int nx, int ny, int nz, const F *lo, F H, F *o) {
#pragma omp parallel for schedule(dynamic, 2)
  for (int i = 0; i < nx; i++) for (int j = 0; j < ny; j++) for (int k = 0; k < nz; k++) o[(i * ny + j) * nz + k] = all(lo[0] + i * H, lo[1] + j * H, lo[2] + k * H); }
void at(int n, const F *P, F *o) { for (int i = 0; i < n; i++) o[i] = all(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); }
void parts(int n, const F *P, F *o) { for (int i = 0; i < n; i++) { F x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], *q = o + i * 4; q[0] = mn(trunk(x, y, z), neck(x, y, z), .034f * BL); q[1] = headd(x, y, z); q[2] = wing(x, y, z); q[3] = thigh(x, y, z); } }
'''
tmp = tempfile.mkdtemp(); open(f'{tmp}/s.c', 'w').write(CODE); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', '-o', f'{tmp}/s.so', f'{tmp}/s.c', '-lm'], check=True); L = ct.CDLL(f'{tmp}/s.so'); f4 = np.ctypeslib.ndpointer(np.float32, flags='C'); it, fl = ct.c_int, ct.c_float
L.tables.argtypes = [f4, fl, fl]; L.field.argtypes = [it] * 3 + [f4, fl, f4]; L.at.argtypes = [it, f4, f4]; L.parts.argtypes = [it, f4, f4]; L.sizes.argtypes = [f4, f4, it, f4, f4, f4, fl]; a4 = lambda a: np.ascontiguousarray(a, np.float32)
def d_at(P): o = np.empty(len(P), np.float32); L.at(len(P), a4(P), o); return o
def grad(P, e=4e-4): return nrm(np.stack([d_at(P + np.eye(3)[i] * e) - d_at(P - np.eye(3)[i] * e) for i in range(3)], 1).astype(float))

# ---------------- bones ----------------
BONES = ['body', 'neck', 'head', 'jaw', 'tail', 'armR', 'foreR', 'handR', 'armL', 'foreL', 'handL', 'thighR', 'shankR', 'footR', 'thighL', 'shankL', 'footL', 'shut']; PAR = [-1, 0, 1, 2, 0, 0, 5, 6, 0, 8, 9, 0, 11, 12, 0, 14, 15, 0]
def use(k):                                                                     # everything below is about this kind from here on
    global K, J, TR, NK; K = KIND[k]; TR = np.array(K['TR']); n_ = np.array(K['neck']); l_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(n_[:, :2], axis=0), axis=1))]); from scipy.interpolate import CubicSpline; NK = np.stack([(CubicSpline(l_, n_[:, i]) if i < 2 else Pch(l_, n_[:, i]))(np.linspace(0, l_[-1], 22)) for i in range(3)], 1); j = K['J']; s = K['leg']; lx = K['legx']; q = np.linspace(TR[0, 0], TR[-1, 0], 1025); L.tables(a4(np.stack([Pch(TR[:, 0], TR[:, k])(q) for k in (1, 2, 3, 4)])), float(TR[0, 0]), float(TR[-1, 0])); L.sizes(a4(K['breast']), a4(NK.ravel()), len(NK), a4(K['head']), a4(K['wing']), a4(K['thigh']), 1.0 if k == 'corm' else 1.6)
    ty = K['thigh'][1]; J = np.array([[0, 0, 0], [*j['neck'], 0], [*j['head'], 0], [*j['jaw'], 0], [*j['tail'], 0], *[[j['sh'][0] + (x - .070) * K['chord'], K['wy'], z * K['span'] / .700] for x, z in ((.070, .045), (.020, .150), (.092, .285))], [0] * 3, [0] * 3, [0] * 3, [lx - .004 * s, ty - .045 * s, .033 * s], [lx + .004 * s, ty - .092 * s, .0345 * s], [lx - .006 * s, ty - .168 * s, .0350 * s], [0] * 3, [0] * 3, [0] * 3, [0, .035, 0]], float)
    for r, l in ((5, 8), (6, 9), (7, 10), (11, 14), (12, 15), (13, 16)): J[l] = J[r] * [1, 1, -1]

# what a corner is made of, for the shader. x: kind; y and z: place on that kind of thing; w: how open to the light it is
# kinds in steps of 1/16: 0 plumage (y: grey of the back, z: black of the quills), 1 open wing from above and below (y: which quill, z: how far along it),
# 2 tail, 3 upper bill, 4 lower bill, 5 eye, 6 leg and foot
def body(n, H):
    lo = np.array(K['lo']); hi = np.array(K['hi']); m = np.ceil((hi - lo) / H).astype(int) + 1; v = np.empty(m, np.float32); L.field(*map(int, m), a4(lo), H, v); P, F, _, _ = measure.marching_cubes(v, 0, spacing=(H,) * 3); P = P + lo
    s = pyfqmr.Simplify(); s.setMesh(P, F); s.simplify_mesh(target_count=n, aggressiveness=4, preserve_border=True, verbose=0); P, F, _ = s.getMesh()
    for _ in range(3): P = P - grad(P) * np.clip(d_at(P), -.002, .002)[:, None] * .8
    N = grad(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); F = F if (fn * N[F[:, 0]]).sum() > 0 else F[:, ::-1]; o = np.empty((len(P), 4), np.float32); L.parts(len(P), a4(P), o)
    ao = np.ones(len(P))
    for h in (.003, .008, .018, .036): ao -= .30 * np.clip(1 - d_at(P + N * h) / h, 0, 1)
    x, y, z = P.T; w = ss(.0035, -.0015, o[:, 2] - np.minimum(o[:, 0], o[:, 3])); wx, wy, sx, sy, sz = K['wing']; X = (x - wx) / sx; Y = (y - wy) / sy; back = ss(.030, .046, Y) * ss(.105, .070, X) * ss(-.175, -.135, X) * ss(.4, .75, N[:, 1])
    # how far up the neck a corner lies: 0 at the shoulders, 1 at the skull, from the nearest place on the line through it
    A_, B_ = NK[:-1, :2], NK[1:, :2]; l_ = np.linalg.norm(B_ - A_, axis=1); s0 = np.concatenate([[0], np.cumsum(l_)[:-1]]); best = np.full(len(P), 9.); t = np.zeros(len(P))
    for i in range(len(A_)): d = B_[i] - A_[i]; u = np.clip(((P[:, :2] - A_[i]) @ d) / (d @ d), 0, 1); e = np.hypot(np.linalg.norm(P[:, :2] - A_[i] - u[:, None] * d, axis=1), z); m_ = e < best; best[m_] = e[m_]; t[m_] = ((s0[i] + u * l_[i]) / l_.sum())[m_]
    isneck = ss(.004, -.004, np.minimum(o[:, 1], best - np.interp(t, np.linspace(0, 1, len(NK)), NK[:, 2]) * 1.25) - o[:, 2] * 0 - .002) * (1 - w) * ss(.10, .22, t); head_ = ss(.006, -.004, o[:, 1]) * (1 - w); t = np.maximum(t * isneck, head_)
    grey = np.clip(np.maximum(w * ss(-.012, -.004, Y), back * (1 - isneck)), 0, 1); dark = np.clip(t, 0, 1)
    W = np.zeros((len(P), 18)); shut = w * ss(.060, .015, X); a = ss(.10, .42, t); b = ss(.80, .97, t); W[:, 17] = shut; W[:, 1] = (1 - shut) * a * (1 - b); W[:, 2] = (1 - shut) * a * b; W[:, 0] = (1 - shut) * (1 - a)
    k_ = K['thigh'][2]; th = ss(.004, -.004, o[:, 3] - np.minimum(o[:, 0], o[:, 2])) * ss(-.050, -.075, (y - K['thigh'][1]) / k_); r = z >= 0; W *= (1 - th)[:, None]; W[r, 11] += th[r]; W[~r, 14] += th[~r]
    return P, N, np.stack([grey * 0, grey, dark, np.clip(ao, .15, 1)], 1), F, W
def sheet(Pts, u, v, kind, bone, thick, flip=False, side=1):                    # a thin blade: a grid of places, upper and lower skin
    nu, nv = len(u), len(v); P, N, A, F, W = [], [], [], [], []
    du, dv = np.gradient(Pts, axis=0), np.gradient(Pts, axis=1); n = nrm(np.cross(du, dv)); n *= np.sign(n[..., 1].mean() or 1)
    for up in (1, -1):
        o = len(P)
        for i in range(nu):
            for j in range(nv): P.append(Pts[i, j] + n[i, j] * thick[i, j] * .5 * up); N.append(n[i, j] * up); A.append([kind / 16, u[i], v[j], 1]); W.append(bone(i, j))
        for i in range(nu - 1):
            for j in range(nv - 1): a, b, c, d = o + i * nv + j, o + i * nv + j + 1, o + (i + 1) * nv + j, o + (i + 1) * nv + j + 1; F += [[a, b, c], [b, d, c]]
    P, N, A, F, W = map(np.array, (P, N, A, F, W)); P = P * [1, 1, side]; N = N * [1, 1, side]; fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); bad = (fn * N[F[:, 0]]).sum(1) < 0; F[bad] = F[bad][:, ::-1]; return P, N, A, F, W
def onehot(b, k=None, b2=0): w = np.zeros(18); w[b] = 1 if k is None else 1 - k; w[b2] += 0 if k is None else k; return w
# the open wing. Every quill is a strip from the arm to its tip: twenty along the forearm, ten on the hand that spread like fingers. u counts quills from the body out
def openwing(nu, nv, side):
    sh, el, wr = J[5], J[6], J[7]; U = np.linspace(0, 1, nu); V = np.linspace(0, 1, nv); le = Pch([0, .10, .24, .40, .47, .55, .70, .85, 1], [.090, .098, .108, .122, .126, .118, .082, .030, -.052]); zz = Pch([0, .10, .24, .40, .47, .55, .70, .85, 1], [.030, .085, .160, .246, .286, .344, .470, .594, .700]); te = Pch([0, .10, .24, .40, .47, .55, .70, .85, 1], [-.092, -.088, -.074, -.066, -.070, -.078, -.082, -.080, -.064]); tz = Pch([0, .10, .24, .40, .47, .55, .70, .85, 1], [.030, .080, .150, .232, .276, .346, .484, .604, .700])
    G = np.zeros((nu, nv, 3)); T = np.zeros((nu, nv))
    for i, u in enumerate(U):
        a, b = np.array([le(u), 0, zz(u)]), np.array([te(u), 0, tz(u)]); c = np.linalg.norm(a - b); camber = .085 * (1 - .55 * u) * c
        for j, v in enumerate(V): p = a + (b - a) * v; p[1] = camber * 4 * (v ** .75) * (1 - v) * .8 - .010 * v + .012 * np.sin(u * 3.1) - .020 * u * u; G[i, j] = p; T[i, j] = max(.0012, (.026 * (1 - ss(.0, .62, u)) + .010 * (1 - u)) * (1 - ss(0, .42, v)) * (v / .10 if v < .10 else 1) ** .5 + .0014)
    Z = G[:, :, 2].copy(); cs, zs = K['chord'], K['span'] / .700; G = np.stack([J[5][0] + (G[:, :, 0] - .070) * cs, K['wy'] + G[:, :, 1] * cs, Z * zs], 2); T = T * (.5 + .5 * cs)
    b5, b6, b7 = (5, 6, 7) if side > 0 else (8, 9, 10)
    def bone(i, j):
        u = U[i]; z = Z[i, j]; a = ss(.115, .175, z); h = ss(.262, .318, z); w = np.zeros(18); r = 1 - ss(.034, .064, z); w[0] = r * .6; w[b5] = (1 - w[0]) * (1 - a); w[b6] = (1 - w[0]) * a * (1 - h); w[b7] = (1 - w[0]) * a * h; return w
    return sheet(G, U, V, 1, bone, T, side=side)
def tail(nu, nv):
    U, V = np.linspace(-1, 1, nu), np.linspace(0, 1, nv); G = np.zeros((nu, nv, 3)); T = np.zeros((nu, nv))
    for i, u in enumerate(U):
        for j, v in enumerate(V): _, tl, fa, th_ = K['tail']; a = u * fa * (1 + .35 * v); l = .32 * tl + tl * v * (1 - .16 * u * u); G[i, j] = [J[4][0] + .42 * tl - l * np.cos(a), J[4][1] - .05 * tl * v - .10 * tl * (u * v) ** 2, l * np.sin(a) * 1.25]; T[i, j] = .55 * th_ * (1 - v) ** 2 + .0016
    return sheet(G, U * .5 + .5, V, 2, lambda i, j: onehot(4), T)
def bill(k, n, upper):
    B = K['bill']; pc = lambda q: Pch(*zip(*q)); X = np.linspace(0, 1, n) ** .85; P, N, A, F, W = [], [], [], [], []; top, bot, gon, wd = (pc(B[q]) for q in ('top', 'bot', 'gon', 'w')); ang = np.arctan2(B['dip'], B['L'])
    for i, t in enumerate(X):
        x = B['at'][0] + B['L'] * t * (1 if upper else B['low']); y0 = B['at'][1] + B['dip'] * t; hi, lo = (top(t), bot(t)) if upper else (0. - .0004, gon(t)); c, h, w = (hi + lo) / 2, (hi - lo) / 2, wd(t) * (1 if upper else .90)
        for j in range(k): a = j / k * 2 * np.pi; ca, sa = np.cos(a), np.sin(a); e = .75; P.append([x, y0 + c + h * np.sign(sa) * abs(sa) ** e, w * np.sign(ca) * abs(ca) ** e]); N.append([.12, sa / max(h, 1e-4) * .004, ca / max(w, 1e-4) * .004]); A.append([(3 if upper else 4) / 16, t, .5 + .5 * sa, 1]); W.append(onehot(2 if upper else 3))
    for i in range(n - 1):
        for j in range(k): a, b, c, d = i * k + j, i * k + (j + 1) % k, (i + 1) * k + j, (i + 1) * k + (j + 1) % k; F += [[a, b, c], [b, d, c]]
    return fix(P, N, A, F, W)
def fix(P, N, A, F, W): P, N, A, F, W = map(np.array, (P, N, A, F, W)); N = nrm(N.astype(float)); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); bad = (fn * N[F[:, 0]]).sum(1) < 0; F[bad] = F[bad][:, ::-1]; return P, N, A, F, W
def eyes(nu, nv):
    P, N, A, F, W = [], [], [], [], []
    for sg in (1, -1):
        hx, hy, hs, hl = K['head']; c = np.array([hx + .011 * hs * hl, hy + .0045 * hs, .0232 * hs]); m = nrm(np.array([.30, .06, 1.])); a = nrm(np.cross([0, 1, 0], m)); b = np.cross(m, a); o = len(P)
        for i in range(nv + 1):
            th = i / nv * 1.45
            for j in range(nu): ph = j / nu * 2 * np.pi; n = np.sin(th) * (np.cos(ph) * a + np.sin(ph) * b) + np.cos(th) * m; P.append((c + n * .0056 * hs) * [1, 1, sg]); N.append(n * [1, 1, sg]); A.append([5 / 16, th / 1.45, 0, 1]); W.append(onehot(2))
        for i in range(nv):
            for j in range(nu): p, q_, r, t = o + i * nu + j, o + i * nu + (j + 1) % nu, o + (i + 1) * nu + j, o + (i + 1) * nu + (j + 1) % nu; F += [[p, r, q_], [q_, r, t]]
    return fix(P, N, A, F, W)
def legs(k, fine):
    P, N, A, F, W = [], [], [], [], []
    LS = K['leg']; lx, ty = K['legx'], K['thigh'][1]
    def tube(path, rad, kind, bones):
        o = len(P); path = np.array(path, float); u = None
        for i, p in enumerate(path):
            t = nrm(path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]); u = nrm(np.cross(t, [0, 0, 1.])) if u is None else nrm(u - t * (u @ t)); w = np.cross(t, u)
            for j in range(k): a = j / k * 2 * np.pi; d = np.cos(a) * u + np.sin(a) * w; P.append(p + d * rad[i] * LS); N.append(d); A.append([6 / 16, i / (len(path) - 1), kind, 1]); W.append(onehot(*bones[i]))
        for i in range(len(path) - 1):
            for j in range(k): a, b, c, d = o + i * k + j, o + i * k + (j + 1) % k, o + (i + 1) * k + j, o + (i + 1) * k + (j + 1) % k; F.extend([[a, b, c], [b, d, c]])
    for sg, (t, s, f) in ((1, (11, 12, 13)), (-1, (14, 15, 16))):
        M = np.array([1, 1, sg]); hip, ank, toe = J[11] * M * [1, 1, sg] * 1, J[12], J[13]; ank, toe = ank * M, toe * M; hip = np.array([lx + .002 * LS, ty - .076 * LS, .0342 * LS * sg])
        tube([hip, mix(hip, ank, .55), ank], [.0095, .0068, .0072], 0, [(t,), (t,), (t, .5, s)]); tube([ank, mix(ank, toe, .12), mix(ank, toe, .5), mix(ank, toe, .92), toe], [.0072, .0052, .0044, .0050, .0056], 0, [(t, .5, s), (s,), (s,), (s,), (s, .5, f)])
        tips = [toe + np.array([.046, -.005, .030 * sg]) * LS, toe + np.array([.066, -.005, .004 * sg]) * LS, toe + np.array([.052, -.005, -.022 * sg]) * LS, toe + np.array([.012, -.004, -.036 * sg]) * LS]
        for tp in tips: tube([toe, mix(toe, tp, .35) + [0, .0015, 0], mix(toe, tp, .72) + [0, .0006, 0], tp], [.0050, .0036, .0030, .0012], .25, [(f,)] * 4)
        
        for a, b in ((0, 1), (1, 2), (2, 3)):                                           # the web between the toes
            for up in (1, -1):
                o = len(P); m = fine
                for i in range(m + 1):
                    for j in range(m + 1): u, v = i / m, j / m; r = u * (1 - .16 * np.sin(np.pi * v)); p = toe + (mix(tips[a], tips[b], v) - toe) * r; P.append(p + [0, .0006 * up, 0]); N.append([0, up, 0]); A.append([6 / 16, u, 1., 1]); W.append(onehot(f))
                for i in range(m):
                    for j in range(m): p, q_, r, s_ = o + i * (m + 1) + j, o + i * (m + 1) + j + 1, o + (i + 1) * (m + 1) + j, o + (i + 1) * (m + 1) + j + 1; F.extend([[p, q_, r], [q_, s_, r]])
    return fix(P, N, A, F, W)

LV = [(8200, .0031, (40, 14), (15, 7), (14, 16), (14, 6), (10, 4)), (2200, .0056, (22, 8), (9, 4), (8, 8), (8, 3), (6, 2)), (460, .0098, (12, 4), (5, 3), (5, 5), (5, 2), (3, 1))]
P, N, A, F, I, Wt, heads, no, io = [], [], [], [], [], [], {}, 0, 0
for kind in KIND:
  use(kind); lods = []
  for nb, H, w, tl, bl, ey, lg in LV:
    ps = [body(nb, H * (1 if kind == 'corm' else 1.55)), openwing(*w, 1), openwing(*w, -1), tail(*tl), bill(*bl, True), bill(*bl, False), eyes(*ey), legs(*lg)]; k = np.cumsum([0] + [len(p[0]) for p in ps]); p, n, a, W = (np.concatenate([np.asarray(x[i], float) for x in ps]) for i in (0, 1, 2, 4)); f = np.concatenate([x[3] + k[i] for i, x in enumerate(ps)])
    i_ = np.argsort(-W, 1)[:, :4]; w_ = np.take_along_axis(W, i_, 1); w_ /= w_.sum(1, keepdims=True); fr = f.ravel(); _, first = np.unique(fr, return_index=True); perm = fr[np.sort(first)]; seen = np.full(len(p), -1); seen[perm] = np.arange(len(perm)); f = seen[fr]
    P.append(p[perm]); N.append(n[perm]); A.append(a[perm]); F.append(f); I.append(i_[perm]); Wt.append(w_[perm]); lods.append([no, len(perm), io, len(f)]); no += len(perm); io += len(f); log(kind, len(perm), 'corners', len(f) // 3, 'triangles')
  B = K['bill']; heads[kind] = dict(lods=lods, joints=np.round(J, 5).tolist(), tip=[B['at'][0] + B['L'], B['at'][1] + B['dip']], foot=round(-J[13][1] + .005 * K['leg'], 4))
P, N, A, F, I, Wt = map(np.concatenate, (P, N, A, F, I, Wt)); wq = np.floor(Wt * 255 + .5).astype(int); wq[:, 0] += 255 - wq.sum(1)
def oct16(n): n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9); xy = n[:, :2].copy(); g = n[:, 2] < 0; xy[g] = (1 - np.abs(n[g][:, 1::-1])) * np.where(n[g][:, :2] >= 0, 1, -1); return np.clip(np.round(xy * 127), -127, 127).astype(np.int8)
planes = lambda a: np.frombuffer(a.tobytes(), np.uint8).reshape(-1, a.itemsize).T.tobytes(); lo, hi = P.min(0), P.max(0); q = np.round((P - lo) / (hi - lo) * 65535).astype(np.uint16); dd = np.diff(np.concatenate([[0], F])); zz = ((dd << 1) ^ (dd >> 63)).astype(np.uint32)
head = json.dumps(dict(n=len(P), m=len(F), lo=lo.tolist(), hi=hi.tolist(), kinds=heads, parents=PAR, bones=BONES)).encode(); head += b' ' * (-len(head) % 4)
blob = np.uint32(len(head)).tobytes() + head + planes(q.T.reshape(-1)) + oct16(N).T.tobytes() + np.clip(np.round(A * 255), 0, 255).astype(np.uint8).T.tobytes() + planes(zz) + I.astype(np.uint8).T.tobytes() + wq.astype(np.uint8).T.tobytes(); t = base64.b64encode(gzip.compress(blob, 9, mtime=0)).decode(); open(f'{OUT}/birds.mesh.txt', 'w').write(t); log(len(P), 'corners', len(F) // 3, 'triangles', len(t), 'bytes', lo, hi)
