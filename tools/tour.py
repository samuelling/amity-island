#!/usr/bin/env python3
"""The voices, the sounds and the music of the welcome film.

    python3 tools/tour.py TAKES assets src

TAKES holds what came from ElevenLabs (flow "Amity Island welcome tour", 28 December 2026): two takes each of four texts, spoken by the library voices
"Celeste - Vintage Hollywood Accent" (Miss Herring) and "Andrew - Fifties Announcer", with the time of every word beside them; four sound effects; two pieces of music.
This cuts the takes into lines, gives them the sound of a classroom projector, lays them end to end in one file, and writes down for the page where each line is, what it
says and when, and how loud it is at every moment, so that her mouth can move with it (src/lines.js). APART is what Miss Herring says outside the film: before and after she has
minded a shark, and when one has got strong or sharp. It lies behind everything else, so that nothing in the film moves when a line is added."""
import json, subprocess, sys, os
import numpy as np
from scipy import signal
SR = 24000
raw, out, src = sys.argv[1:4]
# which take, which line of it, what the screen says ("|" where the next words come up), and whether the breath before it belongs to it
LINES = {
 'title':  ('v3b', 0, 'The Amity Island Shark Bureau presents: | So You’ve Got a Shark! | With Miss Herring.'),
 'hello':  ('v0b', 0, 'Well, hello there! I’m Miss Herring. | No, you heard right. | And you have got yourself a shark! | Let’s get you a keeper’s license.'),
 'touch':  ('v0b', 1, 'First, say hello. | Give your shark a little tap. | I’ll wait right here. | Nice and far away.'),
 'touched':('v0a', 2, 'There! A shark feels that all down its side. | My, what a lot of teeth. | Moving on!'),
 'moods':  ('v8a', 0, 'Next, learn to read your shark’s moods. | Happy! | Sad. | Madly in love! | And... hungry.'),
 'same':   ('v8a', 1, 'Did you spot the difference? | Nobody ever has! | When in doubt, it’s hungry.'),
 'feed':   ('v0b', 3, 'Dinner! Tap the water, just in front of that handsome snout, | and in goes a fish. | Nobody I know, I hope.'),
 'fed':    ('v0a', 4, 'Down in one! Six helpings is plenty. | Leftovers turn the water green. | And do vary the menu. Anything you like... | except herring.'),
 'play':   ('v1b', 0, 'A bored shark won’t eat, so play every day. | Drag the light through the water. | It’s just like a kitten with a ball of yarn. | Quite a large kitten.'),
 'played': ('v8a', 2, 'Marvelous! Just look at that joy! | Or sorrow. It’s the same face. | Do bring out a new toy now and then.'),
 'swim':   ('v1b', 2, 'Now, put yourself in your shark’s shoes. | Fins! | Steer through three hoops.'),
 'swum':   ('v1a', 3, 'My word, you swim exactly like a shark! | Would you mind staying over there?'),
 'gate':   ('v1a', 4, 'This gate leads to the sea. | Leave it open, and all sorts of neighbors drop by.'),
 'come':   ('v1b', 5, 'Ooh! Here come some now!'),
 'seals':  ('v1b', 6, 'Fur seals! They’ll live on the island. | Keep your shark well fed, | and they’ll go on living... | there.'),
 'ask':    ('v2a', 0, 'One question for your license! | A day for you is a week for your shark. | How long may you forget about dinner?'),
 'right':  ('v2a', 1, 'Correct!'),
 'wrong':  ('v2b', 2, 'Oh, heavens, no!'),
 'weeks':  ('v2b', 3, 'One to three weeks, and not a day more. | Then the reef throws a party, | and your shark is the buffet.'),
 'ring':   ('v2b', 4, 'And here’s something modern: | your telephone can ring when your shark is hungry!'),
 'sign':   ('v8b', 3, 'That’s everything! | Under personality, I’ve put... “none.” | Sign right here, please.'),
 'safe':   ('v2a', 6, 'Congratulations! | You know, I was nervous at first, | but now I feel perfectly sa'),
 'inside': ('v8a', 4, 'Hello? | I’m all right! It’s quite roomy in here! | I’ve looked everywhere for a personality. | Nothing so far!'),
 'end':    ('v3a', 1, 'Don’t worry, folks. | There are plenty more fish in the sea!'),
 'wait':   ('v2a', 8, 'Take your time, dear. | I’m in no hurry.'),
 'shy':    ('v2b', 9, 'Go on, don’t be shy!'),
}
# what she says apart from the film (December 28, later that day): when she looks after the shark for some days, and when training shows. They stand behind everything else in the
# file, so that a page which still has the old file on hand finds all of the film where it was
APART = {
 'away':   ('v9b', 0, 'Going away, dear? Don’t you worry about a thing! | I’ll look after your shark. | From over here. | How many days will you be gone?'),
 'deal':   ('v9a', 1, 'Splendid! Three meals a day, | and not one of them me. | Have a lovely trip!'),
 'minds':  ('v9b', 2, 'Back already? | Your shark is fed, and the tank is tidy. | You weren’t missed, dear. | It’s a shark.'),
 'report': ('v9b', 3, 'Welcome home, keeper! | Everyone’s alive! | I counted twice. | Here’s my report.'),
 'chat':   ('v9b', 4, 'I told your shark my whole life story. | Nothing. Not a blink. | Marvelous listener, though!'),
 'bye':    ('v9a', 5, 'Then I’ll be off! | Quickly. | Before dinner.'),
 'fit':    ('v9b', 6, 'My, my! Look at those muscles! | Oh, dear. | What have we done?'),
 'sharp':  ('v9a', 7, 'Straight to the fish, every time! | I do wish you hadn’t taught it that.'),
}
SOUND = {'chomp': ('x_chomp2', 0.0, 1.95, -9), 'stamp': ('x_stamp1', 0.53, 1.5, -11), 'pop': ('x_pop1', 0.0, 0.72, -13), 'reel': ('x_proj2', 0.03, 9.2, -30)}

def load(name, sr=SR):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{raw}/{name}.mp3', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64).copy()

def take(name):
    """the lines of a take: for each its words with their times, and where a gasp before the first word begins"""
    W = json.load(open(f'{raw}/{name}.json')); L = [[]]; i = 0
    while i < len(W):
        w = W[i]; j = i; t = w['text']
        if t.startswith('['):
            while not t.rstrip().endswith(']'): j += 1; t += ' ' + W[j]['text']
            if 'long pause' in t: L.append([])
            else: L[-1].append((t, w['start'], W[j]['end'], True))
        else: L[-1].append((t, w['start'], w['end'], False))
        i = j + 1
    return L

def film(x, box=False):
    """what is left of a voice on the sound track of a 16 mm print. box: heard from inside somebody"""
    x = signal.sosfilt(signal.butter(2, 130, 'hp', fs=SR, output='sos'), x); x = signal.sosfilt(signal.butter(3, 950 if box else 7200, 'lp', fs=SR, output='sos'), x)
    if box:
        y = x.copy()
        for d, g in ((0.031, 0.42), (0.053, 0.34), (0.083, 0.24), (0.121, 0.15)): k = int(d * SR); y[k:] += g * x[:-k]
        x = y
    m = np.abs(x) > 0.004; r = np.sqrt((x[m] ** 2).mean()) if m.any() else 1; x = x * 0.125 / r; return np.tanh(1.25 * x) / 1.25

def fade(x, a=0.006, b=0.05): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x

track = [np.zeros(int(0.1 * SR))]; at = 0.1; cue = {}
def put(x):
    global at
    a = at; track.append(x); track.append(np.zeros(int(0.22 * SR))); at += len(x) / SR + int(0.22 * SR) / SR; return round(a, 3)
A = {n: load(n) for n in {v[0] for v in [*LINES.values(), *APART.values()]}}; T = {n: take(n) for n in A}
def line(key, n, i, text):
    L = T[n][i]; words = [w for w in L if not w[3]]; a = words[0][1] - 0.05; b = words[-1][2] + 0.28
    if L[0][3] and any(k in L[0][0] for k in ('gasps', 'laughs')): a = L[0][1] - 0.02
    if i + 1 < len(T[n]): b = min(b, T[n][i + 1][0][1] - 0.02)
    if key == 'safe': b = words[-1][1] + 0.20                                   # she does not get to the end of the word
    a = max(a, 0); x = fade(film(A[n][int(a * SR):int(b * SR)], key == 'inside'), b=0.012 if key == 'safe' else 0.06)
    says = [c.strip() for c in text.split('|')]; k = 0; C = []
    for c in says:
        C.append([round(max(0, words[k][1] - a - 0.04), 2) if k else 0, c]); k += len(c.split())
    assert k == len(words), (key, k, [w[0] for w in words])
    h = SR // 24; e = np.array([np.sqrt((x[j:j + h] ** 2).mean()) for j in range(0, len(x), h)]); e = np.clip((e / np.percentile(e, 93)) ** 0.8 * 9 - 0.9, 0, 9).round().astype(int)
    cue[key] = dict(a=put(x), d=round(len(x) / SR, 2), c=C, e=''.join(map(str, e)))
for key, v in LINES.items(): line(key, *v)
for key, (n, a, d, db) in SOUND.items():
    x = load(n)[int(a * SR):int((a + d) * SR)]; x = fade(x, b=0.08); x *= 10 ** (db / 20) / np.sqrt(np.sort(x ** 2)[-len(x) // 5:].mean()); x = np.tanh(x); cue[key] = dict(a=put(x), d=round(len(x) / SR, 2))
for key, v in APART.items(): line(key, *v)
def mp3(x, path, sr, rate): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, path], input=x.astype(np.float32).tobytes(), check=True)
X = np.concatenate(track); mp3(X, f'{out}/tour.mp3', SR, '56k')

# the music: the title, and a bed that goes round. Where it joins is looked for: two bars alike, a whole number of bars apart, and as alike as any in it
M = 32000; t = load('m4a', M); t = t[:int(9.35 * M)]; t[-int(0.3 * M):] *= np.linspace(1, 0, int(0.3 * M)); b = load('m5a', M)
def feat(x):
    f, _, S = signal.stft(x, M, nperseg=2048, noverlap=2048 - 512); S = np.log1p(30 * np.abs(S[f < 6000])); return S / (np.linalg.norm(S, axis=0) + 1e-6)
F = feat(b); fr = M / 512; best = (-9, 0, 0); w = int(2.2 * fr)
for i in range(int(1.0 * fr), int(9 * fr), 2):
    P = F[:, i:i + w]
    for j in range(int(47 * fr), F.shape[1] - w - int(1.6 * fr)):
        c = float((P * F[:, j:j + w]).sum() / w)
        if c > best[0]: best = (c, i, j)
c, i, j = best; p, q = int(i * 512), int(j * 512); seg = b[p - M:p + M // 2]; r = signal.correlate(b[q - M - 800:q + M // 2 + 800], seg, 'valid'); q += int(np.argmax(r)) - 800
n = int(0.09 * M); u = np.sqrt(np.linspace(0, 1, n)); loop = b[p:q].copy(); loop[:n] = loop[:n] * u + b[q:q + n] * u[::-1]          # what would have come next fades out under the beginning
g = 0.11 / np.sqrt((loop ** 2).mean()); t *= 0.16 / np.sqrt((t ** 2).mean()); Y = np.concatenate([np.zeros(M // 20), np.tanh(t), np.zeros(M // 5), loop * g, loop[:M // 4] * g]); mp3(Y, f'{out}/tour-music.mp3', M, '64k')
o = len(t) / M + 0.05 + 0.2; cue['tune'] = dict(a=0.05, d=round(len(t) / M, 2)); cue['bed'] = dict(a=round(o, 3), d=round(len(loop) / M, 4))
J = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(f'{src}/lines.js', 'w').write('// Written by tools/tour.py: what is said in the welcome film. a: where it is in assets/tour.mp3 (tune and bed: in tour-music.mp3), d: how long it takes, both in seconds;\n// c: what the screen says, and when; e: how loud it is, 0 to 9, twenty-four times a second\nexport const CUE = {\n' + ',\n'.join(f'  {k}: {J(v)}' for k, v in cue.items()) + '\n};\n')
print(f'{len(X) / SR:.1f} s of voices and sounds, {os.path.getsize(out + "/tour.mp3") // 1000} kB; music {len(Y) / M:.1f} s, {os.path.getsize(out + "/tour-music.mp3") // 1000} kB; the bed goes round after {len(loop) / M:.2f} s, alike {c:.3f}')
print('  '.join(f"{k} {v['d']}" for k, v in cue.items()))
