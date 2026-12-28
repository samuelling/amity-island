"""A small language of solid shapes, for sculpting animals: balls, rods, a barrel that follows an outline, and fins, blended into each other.
Used by tools/guests.py. The distances are worked out in C, the skin is laid over them by marching cubes, thinned out to a wanted number of triangles
and pulled back onto the true surface.     (needs gcc, numpy, scipy, scikit-image, pyfqmr)

Every shape can belong to a group g; Solid.near() says how far each place on the skin is from each group, by which a flipper knows that it is one.
"""
import base64, ctypes as ct, gzip, json, os, subprocess, tempfile
import numpy as np
from scipy.interpolate import PchipInterpolator as Pch
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from skimage import measure
import pyfqmr
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); mix = lambda a, b, k: a + (b - a) * k; nrm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
CODE = r'''
#include <math.h>
typedef float F; enum { NT = 257 };
static inline F cl(F x, F a, F b) { return x < a ? a : x > b ? b : x; } static inline F mn(F a, F b, F k) { if (k <= 0) return fminf(a, b); F h = cl(.5f + .5f * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }
static inline F tab(const F *t, int k, F u) { u = cl(u, 0, 1) * (NT - 1); int i = u; if (i > NT - 2) i = NT - 2; t += k * NT; return t[i] + (t[i + 1] - t[i]) * (u - i); }
// a ball squeezed along three axes of its own: v = middle, radii, three rows of its turn
static inline F ball(const F *v, F x, F y, F z) { x -= v[0]; y -= v[1]; z -= v[2]; F a = (x * v[6] + y * v[7] + z * v[8]), b = (x * v[9] + y * v[10] + z * v[11]), c = (x * v[12] + y * v[13] + z * v[14]); F A = a / v[3], B = b / v[4], C = c / v[5], k0 = sqrtf(A * A + B * B + C * C); A /= v[3]; B /= v[4]; C /= v[5]; F k1 = sqrtf(A * A + B * B + C * C); return k1 < 1e-6f ? -fminf(v[3], fminf(v[4], v[5])) : k0 * (k0 - 1) / k1; }
static inline F rod(const F *v, F x, F y, F z) { F dx = v[4] - v[0], dy = v[5] - v[1], dz = v[6] - v[2], t = cl(((x - v[0]) * dx + (y - v[1]) * dy + (z - v[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), a = x - v[0] - dx * t, b = y - v[1] - dy * t, c = z - v[2] - dz * t; return sqrtf(a * a + b * b + c * c) - (v[3] + (v[7] - v[3]) * t); }
// a barrel lying along x: v = from, to; its tables: height of the middle, how far up, down and to the side, and how square it is
static inline F barrel(const F *v, const F *t, F x, F y, F z) { F xc = cl(x, v[0], v[1]), u = (xc - v[0]) / (v[1] - v[0]), dy = y - tab(t, 0, u), h = dy > 0 ? tab(t, 1, u) : tab(t, 2, u), w = tab(t, 3, u), p = tab(t, 4, u), a = fabsf(dy) / h, b = fabsf(z) / w, r = p == 2 ? sqrtf(a * a + b * b) : powf(powf(a, p) + powf(b, p), 1 / p), l = sqrtf(dy * dy + z * z), d = r < 1e-4f ? -fminf(h, w) : l * (1 - 1 / r), ax = x - xc; return ax != 0 ? (d > 0 ? sqrtf(d * d + ax * ax) : fabsf(ax) + d * .3f) : d; }
// a fin: v = root, along the span, along the chord (forward), across, how long, how round its edges are; its tables over the span: leading edge, trailing edge, half its thickness, how far it is bent across
static inline F fin(const F *v, const F *t, F x, F y, F z) { x -= v[0]; y -= v[1]; z -= v[2]; F s = x * v[3] + y * v[4] + z * v[5], c = x * v[6] + y * v[7] + z * v[8], n = x * v[9] + y * v[10] + z * v[11], u = cl(s / v[12], 0, 1), r = v[13], a = tab(t, 0, u), b = tab(t, 1, u), h = fmaxf((a - b) * .5f - r, r * .3f), e = c - (a + b) * .5f, w = fabsf(n - tab(t, 3, u)), q = cl(e / h, -1, 1), T = fmaxf(tab(t, 2, u) * (1 + .40f * q) - r, 0), k = 2 * T * q / h, in = (w - T * (1 - q * q)) / sqrtf(1 + k * k), o = s < 0 ? s : s > v[12] ? s - v[12] : 0, g = fabsf(e) - h, d = (g > 0 ? sqrtf(g * g + w * w) : in) - r; return o != 0 ? (d > 0 ? sqrtf(d * d + o * o) : fabsf(o)) : d; }
static F one(int ty, const F *v, const F *T, F x, F y, F z) { return ty == 0 ? ball(v, x, y, z) : ty == 1 ? rod(v, x, y, z) : ty == 2 ? barrel(v, T, x, y, z) : fin(v, T, x, y, z); }
static F all(int n, const int *I, const F *V, const F *T, F x, F y, F z, int g) { F d = 1e3f; int first = 1; for (int i = 0; i < n; i++, I += 5) { if (g >= 0 && I[3] != g) continue; F e = one(I[0], V + i * 16, T + I[4] * 5 * NT, x, y, I[1] ? fabsf(z) : z), k = V[i * 16 + 15]; if (I[2]) d = -mn(-d, e, k); else if (first) { d = e; first = 0; } else d = mn(d, e, k); } return d; }
void field(int n, const int *I, const F *V, const F *T, int nx, int ny, int nz, const F *lo, F H, F *o) {
#pragma omp parallel for schedule(dynamic, 2)
  for (int i = 0; i < nx; i++) for (int j = 0; j < ny; j++) for (int k = 0; k < nz; k++) o[(i * ny + j) * nz + k] = all(n, I, V, T, lo[0] + i * H, lo[1] + j * H, lo[2] + k * H, -1); }
void at(int n, const int *I, const F *V, const F *T, int m, const F *P, int g, F *o) {
#pragma omp parallel for
  for (int i = 0; i < m; i++) o[i] = all(n, I, V, T, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], g); }
'''
_t = tempfile.mkdtemp(); open(f'{_t}/s.c', 'w').write(CODE); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', '-o', f'{_t}/s.so', f'{_t}/s.c', '-lm'], check=True); L = ct.CDLL(f'{_t}/s.so'); f4, i4 = np.ctypeslib.ndpointer(np.float32, flags='C'), np.ctypeslib.ndpointer(np.int32, flags='C'); it, fl = ct.c_int, ct.c_float; NT = 257
L.field.argtypes = [it, i4, f4, f4, it, it, it, f4, fl, f4]; L.at.argtypes = [it, i4, f4, f4, it, f4, it, f4]; a4 = lambda a: np.ascontiguousarray(a, np.float32)
turn = lambda yaw=0, pitch=0, roll=0: (lambda a, b, c, d, e, f: np.array([[a * c, d, b * c], [-a * d * e + b * f, c * e, -b * d * e - a * f], [-a * d * f - b * e, c * f, -b * d * f + a * e]]))(np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch), np.cos(roll), np.sin(roll))      # rows: its own x, y and z


class Solid:
    def __init__(s, edge=.003): s.I, s.V, s.T, s.edge = [], [], [np.zeros((5, NT))], edge          # edge: no blade is thinner than this, or the grid would see holes in it
    def _add(s, ty, v, k, g, mir, cut, t=0): v = list(np.asarray(v, float).ravel()); s.I.append([ty, int(mir), int(cut), g, t]); s.V.append(v + [0] * (15 - len(v)) + [k]); return s
    def ball(s, at, r, rot=None, k=.02, g=0, mir=False, cut=False): return s._add(0, [*at, *(r if np.ndim(r) else (r, r, r)), *np.ravel(np.eye(3) if rot is None else rot)], k, g, mir, cut)
    def rod(s, a, ra, b, rb, k=.02, g=0, mir=False, cut=False): return s._add(1, [*a, ra, *b, rb], k, g, mir, cut)
    def barrel(s, rows, k=.02, g=0): r = np.array([list(q) + [2] * (6 - len(q)) for q in rows], float); r = r[np.argsort(r[:, 0])]; u = np.linspace(r[0, 0], r[-1, 0], NT); s.T.append(np.stack([Pch(r[:, 0], r[:, j])(u) for j in (1, 2, 3, 4, 5)])); return s._add(2, [r[0, 0], r[-1, 0]], k, g, False, False, len(s.T) - 1)
    # rows: how far along the span, leading edge, trailing edge, half the thickness, bend
    def fin(s, root, span, chord, length, rows, k=.02, g=0, mir=False): S = nrm(np.array(span, float)); C = np.array(chord, float); C = nrm(C - S * (C @ S)); r = np.array([list(q) + [0] * (5 - len(q)) for q in rows], float); u = np.linspace(0, 1, NT); s.T.append(np.concatenate([np.stack([Pch(r[:, 0], r[:, j])(u) for j in (1, 2, 3, 4)]), np.zeros((1, NT))])); return s._add(3, [*root, *S, *C, *np.cross(C, S), length, s.edge], k, g, mir, False, len(s.T) - 1)
    def _go(s): s.i, s.v, s.t = np.ascontiguousarray(np.array(s.I), np.int32), a4(np.array(s.V)), a4(np.stack(s.T))
    def at(s, P, g=-1): s._go(); o = np.empty(len(P), np.float32); L.at(len(s.I), s.i, s.v, s.t, len(P), a4(P), g, o); return o.astype(float)
    def grad(s, P, e=6e-4): return nrm(np.stack([s.at(P + np.eye(3)[i] * e) - s.at(P - np.eye(3)[i] * e) for i in range(3)], 1))
    # the skin, in as many finenesses as there are numbers of triangles
    def skin(s, lo, hi, H, tris, e=6e-4):
        s._go(); lo, hi = np.array(lo, float), np.array(hi, float); m = np.ceil((hi - lo) / H).astype(int) + 1; v = np.empty(m, np.float32); L.field(len(s.I), s.i, s.v, s.t, *map(int, m), a4(lo), H, v); P0, F0, _, _ = measure.marching_cubes(v, 0, spacing=(H,) * 3); P0 = P0 + lo; out = []; n = len(P0); lab = connected_components(coo_matrix((np.ones(len(F0) * 2), (np.r_[F0[:, 0], F0[:, 1]], np.r_[F0[:, 1], F0[:, 2]])), (n, n)), directed=False)[1]; big = np.bincount(lab[F0[:, 0]]).argmax(); F0 = F0[lab[F0[:, 0]] == big]; use = np.unique(F0); re = np.full(n, -1); re[use] = np.arange(len(use)); P0, F0 = P0[use], re[F0]      # the body alone, without stray crumbs
        for n in tris:
            q = pyfqmr.Simplify(); q.setMesh(P0 / H, F0); q.simplify_mesh(target_count=n, aggressiveness=7, preserve_border=False, verbose=0, max_iterations=300); P, F, _ = q.getMesh(); P = P * H      # in steps of the grid: the order in which edges go depends on the size of the numbers
            for _ in range(3): P = P - s.grad(P, e) * np.clip(s.at(P), -H * .6, H * .6)[:, None] * .8
            N = s.grad(P, e); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); F = F if (fn * N[F[:, 0]]).sum() > 0 else F[:, ::-1]; out.append((P, N, F))
        return out
    def ao(s, P, N, hs, k=.30): o = np.ones(len(P)); [o.__isub__(k * np.clip(1 - s.at(P + N * h) / h, 0, 1)) for h in hs]; return np.clip(o, .12, 1)


# several bodies in one file: kinds = {name: [(P, N, A, F), ...]}, finest first. A: four numbers from 0 to 1 at every corner
def write(path, kinds, extra=None):
    P, N, A, F, off, il, heads = [], [], [], [], 0, 0, {}
    for k, lods in kinds.items():
        l = []
        for p, n, a, f in lods:                                                 # corners in the order in which the triangles call for them: smaller to send, quicker to draw
            f = np.asarray(f); _, first = np.unique(f, return_index=True); perm = f.ravel()[np.sort(first)]; seen = np.full(len(p), -1); seen[perm] = np.arange(len(perm)); l.append([off, len(perm), il, f.size]); P.append(p[perm]); N.append(n[perm]); A.append(a[perm]); F.append(seen[f].ravel()); off += len(perm); il += f.size
        heads[k] = {'lod': l, **((extra or {}).get(k, {}))}; print(k, [q[1] for q in l], [q[3] // 3 for q in l])
    P, N, A, F = map(np.concatenate, (P, N, A, F))
    def oct16(n): n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9); xy = n[:, :2].copy(); g = n[:, 2] < 0; xy[g] = (1 - np.abs(n[g][:, 1::-1])) * np.where(n[g][:, :2] >= 0, 1, -1); return np.clip(np.round(xy * 127), -127, 127).astype(np.int8)
    planes = lambda a: np.frombuffer(a.tobytes(), np.uint8).reshape(-1, a.itemsize).T.tobytes(); lo, hi = P.min(0), P.max(0); q = np.round((P - lo) / (hi - lo) * 65535).astype(np.uint16); dd = np.diff(np.concatenate([[0], F])).astype(np.int64); zz = ((dd << 1) ^ (dd >> 63)).astype(np.uint32)
    head = json.dumps(dict(n=len(P), m=len(F), lo=lo.tolist(), hi=hi.tolist(), kinds=heads)).encode(); head += b' ' * (-len(head) % 4); blob = np.uint32(len(head)).tobytes() + head + planes(q.T.reshape(-1)) + oct16(N).T.tobytes() + np.clip(np.round(A * 255), 0, 255).astype(np.uint8).T.tobytes() + planes(zz)
    t = base64.b64encode(gzip.compress(blob, 9, mtime=0)).decode(); open(path, 'w').write(t); print(path, len(P), 'corners', len(F) // 3, 'triangles', len(t), 'bytes')
