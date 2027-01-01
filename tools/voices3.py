#!/usr/bin/env python3
"""What is said while you are busy with something else: Miss Herring at the edge of the raft, over the pictures of the night camera and further on, and whoever talks back to her.

    python3 tools/voices3.py TAKES assets src

TAKES holds what came from ElevenLabs (from December 31, 2026): two takes of each group of tools/acts.json, G0.mp3, G1.mp3 and so on, spoken by "Celeste - Vintage Hollywood Accent", and the
groups whose names begin with R, D and T by others (tools/acts.json says who under "voices"). Beside each lies the time of every word (G0.json). Of each line the livelier take is used, unless
PICK says otherwise. No projector this time: she stands next to you. All lines lie end to end in assets/acts.mp3; where each is, and how loud, goes into src/times3.js. What is said is written
in src/lines3.js, and tools/acts.json is made from that."""
import json, subprocess, sys, os
import numpy as np
from scipy import signal
SR = 24000
raw, out, src = sys.argv[1:4]; here = os.path.dirname(os.path.abspath(__file__)); TEXT = {k: v for k, v in json.load(open(f'{here}/acts.json')).items() if k != 'voices'}
PICK = {'mh_cards_all': 1}                                                                       # a line: which take, where the ear disagrees with the rule
GONE = {'rem_ski_1', 'rem_ski_2', 'mh_ski'}                                                         # was said once, and is not any more

def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{raw}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64).copy()
def take(n, L):
    """for each line, when each of its captions begins and ends"""
    if os.path.exists(f'{raw}/{n}.json'):
        W = json.load(open(f'{raw}/{n}.json')); Q = []; i = 0
        while i < len(W):
            j = i; t = W[i]['text']
            if t.startswith('['):
                while not t.rstrip().endswith(']'): j += 1; t += ' ' + W[j]['text']
            else: Q.append((W[i]['start'], W[i]['end']))
            i = j + 1
        R = []; k = 0
        for _, text in L:
            C = []
            for c in text.split('|'): m = len(c.split()); C.append((Q[k][0], Q[k + m - 1][1])); k += m
            R.append(C)
        assert k == len(Q), (n, k, len(Q)); return R
    # by its pauses. Every gap in the sound is a place where one caption may end and the next begin; between two lines there is a long one
    x = load(n); h = SR // 100; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); e = np.convolve(e, np.ones(3) / 3, 'same'); th = 0.045 * np.percentile(e, 95); on = e > th; G = []; i = 0
    while i < len(on):
        if on[i]: i += 1; continue
        j = i
        while j < len(on) and not on[j]: j += 1
        if (j - i) >= 7: G.append((i / 100, j / 100))
        i = j
    if not G or G[0][0] > 0: G.insert(0, (0, 0))
    if G[-1][1] < len(on) / 100: G.append((len(on) / 100, len(on) / 100))
    caps = [(li, ci, c.strip()) for li, (_, t) in enumerate(L) for ci, c in enumerate(t.split('|'))]; M, N = len(caps), len(G); cps = sum(len(c) for *_, c in caps) / sum(G[i + 1][0] - G[i][1] for i in range(N - 1)); INF = 1e18
    D = np.full((M + 1, N), INF); B = np.zeros((M + 1, N), int); D[0, 0] = 0
    for m in range(M):
        li, ci, c = caps[m]; want = 0.12 + len(c) / cps; brk = m + 1 == M or caps[m + 1][0] != li
        for a in range(N):
            if D[m, a] >= INF: continue
            for b in range(a + 1, min(N, a + 14)):
                d = G[b][0] - G[a][1]; g = G[b][1] - G[b][0] if b < N - 1 else 2; v = D[m, a] + ((d - want) / (0.22 + 0.30 * want)) ** 2 + (2.2 * max(0, np.log(0.95 / max(g, 0.05))) if brk else 1.1 * max(0, np.log(0.42 / max(g, 0.05))) + 1.5 * max(0, np.log(max(g, 0.05) / 0.9)))
                if v < D[m + 1, b]: D[m + 1, b] = v; B[m + 1, b] = a
    b = N - 1; ends = []
    for m in range(M, 0, -1): a = B[m, b]; ends.append((G[a][1], G[b][0])); b = a
    ends.reverse(); R = [[] for _ in L]
    for (li, *_), q in zip(caps, ends): R[li].append(q)
    print(f'   {n} by its pauses, cost {D[M, N - 1] / M:.2f} a caption'); return R
def film(x, bare):
    x = signal.sosfilt(signal.butter(2, 90 if bare else 130, 'hp', fs=SR, output='sos'), x); x = signal.sosfilt(signal.butter(3, 10500 if bare else 7200, 'lp', fs=SR, output='sos'), x)
    m = np.abs(x) > 0.004; r = np.sqrt((x[m] ** 2).mean()) if m.any() else 1; x = x * 0.13 / r; return np.tanh(1.2 * x) / 1.2
def fade(x, a=0.006, b=0.06): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def lively(x):
    """how much the voice moves, in semitones"""
    n = int(0.04 * SR); F = []
    for i in range(0, len(x) - n, n // 2):
        s = x[i:i + n]; s = s - s.mean()
        if (s ** 2).mean() < 1e-5: continue
        c = signal.correlate(s, s)[n - 1:]; lo, hi = int(SR / 600), int(SR / 120); k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > 0.5 * c[0]: F.append(SR / k)
    F = np.array(F or [200.]); return float(np.std(12 * np.log2(F / np.median(F))))
track = [np.zeros(int(0.1 * SR))]; at = 0.1; T = {}
for g, L in TEXT.items():
    A = [(load(f'{g}{t}'), take(f'{g}{t}', L)) for t in (0, 1) if os.path.exists(f'{raw}/{g}{t}.mp3')]
    for i, (key, text) in enumerate(L):
        if key in GONE: continue
        best = None
        for t, (x, q) in enumerate(A):
            C = q[i]; a = max(0, C[0][0] - 0.06); b = C[-1][1] + 0.24
            if i + 1 < len(q): b = min(b, q[i + 1][0][0] - 0.03)
            y = x[int(a * SR):int(b * SR)]; v = lively(y) + (99 if PICK.get(key) == t else 0)
            if best is None or v > best[0]: best = (v, t, a, y, C)
        v, t, a, y, C = best; c = [round(max(0, p - a - 0.04), 2) if k else 0 for k, (p, _) in enumerate(C)]
        y = fade(film(y, True)); h = SR // 24; e = np.array([np.sqrt((y[j:j + h] ** 2).mean()) for j in range(0, len(y), h)]); e = np.clip((e / np.percentile(e, 93)) ** 0.8 * 9 - 0.9, 0, 9).round().astype(int)
        T[key] = dict(a=round(at, 3), d=round(len(y) / SR, 2), t=c, e=''.join(map(str, e))); track += [y, np.zeros(int(0.22 * SR))]; at += len(y) / SR + int(0.22 * SR) / SR; print(f'{key:10} take {t} moves {v % 99:4.1f}  {len(y) / SR:5.2f} s  {c}')
X = np.concatenate(track); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-write_id3v1', '0', f'{out}/acts.mp3'], input=X.astype(np.float32).tobytes(), check=True)
# every frame stands by itself and is as long as the next, 24 ms in 168 bytes, so that the page can cut one line out of the file and decode nothing else (aside.js)
B = open(f'{out}/acts.mp3', 'rb').read(); assert len(B) % 168 == 0 and all(B[i:i + 2] == b'\xff\xf3' for i in range(0, len(B), 168)), 'the frames are not alike'
J = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(f'{src}/times3.js', 'w').write('// Written by tools/voices3.py: where each line is in assets/acts.mp3, how long it takes, when each caption comes, and how loud it is\nexport const TIMES = {\n' + ',\n'.join(f'  {k}: {J(v)}' for k, v in T.items()) + '\n};\n')
print(f'{len(X) / SR:.0f} s, {os.path.getsize(out + "/acts.mp3") // 1000} kB')
