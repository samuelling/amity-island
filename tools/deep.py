"""Sculpt what comes later on: python3 tools/deep.py [assets] [--only=orca,bull] [--look]     (needs gcc, numpy, scipy, scikit-image, pyfqmr)

A bull killer whale, a bull elephant seal, a tooth, and what comes up through the floor: a porpoise, a squid, a penguin. x forward, y up, z to its right; 1 is the whole length of each. Proportions follow photographs taken from the side and from
above. Bodies are solids blended into each other (tools/shapes.py); skin, scars and eyes are painted by the shader in src/deepgl.js from the place on the body at rest.
Each corner carries four numbers: which part it belongs to (in sixteenths), how far along that part it is, a second measure across it, and how open to the light it lies.
"""
import sys
import numpy as np
from shapes import Solid, ss, mix, nrm, turn, write
args = [a for a in sys.argv[1:] if not a.startswith('-')]; OUT = args[0] if args else 'assets'; ONLY = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None); KINDS, EXTRA = {}, {}
want = lambda k: ONLY is None or k in ONLY; attr = lambda part, a, b, ao: np.stack([np.broadcast_to(v, np.shape(ao)) for v in (np.asarray(part) / 16, a, b, ao)], 1)

# ---------------- killer whale, a grown male: a fin on its back as tall as a man, paddles for flippers ----------------
if want('orca'):
    s = Solid(.0028); s.barrel([(.500, -.010, .008, .010, .012), (.492, -.009, .022, .022, .028), (.470, -.007, .040, .037, .046), (.435, -.004, .058, .052, .063), (.385, .000, .076, .068, .080), (.310, .002, .093, .085, .095), (.215, .003, .103, .097, .103), (.110, .003, .106, .101, .104), (.005, .002, .099, .096, .097), (-.100, .001, .084, .082, .082), (-.205, .000, .064, .063, .059), (-.300, .000, .045, .045, .036), (-.375, .000, .030, .031, .020), (-.435, .000, .018, .019, .011), (-.478, .000, .010, .010, .008)], k=.02)
    s.ball((.440, .012, .038), (.050, .020, .016), k=.030, mir=True); s.ball((.452, -.034, 0), (.050, .016, .034), k=.022)
    s.fin((.030, .090, 0), (-.10, .995, 0), (1, 0, 0), .245, [(0, .064, -.066, .0155), (.12, .056, -.056, .0130), (.35, .038, -.044, .0100), (.60, .016, -.036, .0074), (.82, -.008, -.034, .0050), (.95, -.026, -.036, .0032), (1, -.036, -.039, .0022)], k=.026, g=1)
    s.fin((.245, -.058, .070), (-.46, -.44, .77), (1, 0, .55), .185, [(0, .044, -.036, .0165), (.18, .048, -.046, .0140), (.45, .052, -.058, .0110), (.72, .044, -.058, .0080), (.92, .022, -.040, .0050), (1, .000, -.016, .0030)], k=.026, g=2, mir=True)
    s.fin((-.452, .000, .002), (-.40, 0, .917), (1, 0, 0), .150, [(0, .050, -.030, .0125), (.25, .042, -.030, .0095), (.55, .022, -.026, .0065), (.82, -.004, -.022, .0042), (1, -.026, -.030, .0022)], k=.014, g=3, mir=True)
    lods = []
    for P, N, F in s.skin((-.545, -.215, -.235), (.515, .350, .235), .0024, [16000, 4000, 900]):
        d0 = s.at(P, 0); d = [s.at(P, g) for g in (1, 2, 3)]; b = np.clip(d0, 0, .02); part = np.zeros(len(P)); w = np.zeros(len(P)); c = np.zeros(len(P))
        q = ss(.010, .0, d[0] - b) * ss(.098, .120, P[:, 1]); part = np.where(q > .02, 1, part); w = np.where(q > .02, np.clip((P[:, 1] - .095) / .24, 0, 1), w)
        q = ss(.012, .0, d[1] - b) * ss(.082, .112, np.abs(P[:, 2]) - .35 * (P[:, 1] + .05)); part = np.where(q > .02, 2, part); w = np.where(q > .02, q, w); c = np.where(q > .02, np.clip((np.abs(P[:, 2]) - .07) / .15, 0, 1), c)
        q = ss(-.440, -.462, P[:, 0]) * ss(.006, .014, np.abs(P[:, 2])); part = np.where(q > .02, 3, part); w = np.where(q > .02, q, w); lods.append((P, N, attr(part, w, c, s.ao(P, N, (.008, .02, .045)))))
        lods[-1] = (*lods[-1], F)
    KINDS['orca'] = lods
# ---------------- a bull elephant seal: a neck like a barrel, and a nose that hangs over the mouth ----------------
if want('bull'):
    s = Solid(.0032); s.barrel([(.468, .014, .022, .026, .024), (.452, .014, .042, .042, .041), (.420, .014, .058, .054, .054), (.375, .012, .070, .066, .066), (.320, .008, .088, .088, .088), (.250, .002, .112, .114, .116), (.165, -.002, .129, .131, .138), (.060, -.005, .131, .133, .146), (-.060, -.006, .119, .122, .134), (-.180, -.005, .096, .099, .107), (-.285, -.002, .068, .071, .076), (-.365, .000, .044, .046, .050), (-.420, .002, .027, .029, .036), (-.452, .002, .016, .018, .026)], k=.03)
    s.ball((.470, .022, 0), (.040, .036, .032), k=.026, g=4); s.ball((.500, -.006, 0), (.027, .036, .026), k=.024, g=4); s.ball((.505, -.038, 0), (.020, .024, .021), k=.018, g=4); s.ball((.436, -.034, 0), (.038, .020, .034), k=.022); s.ball((.430, .046, .034), (.030, .016, .016), k=.022, mir=True)
    s.ball((.300, -.040, .070), (.070, .060, .050), k=.050, mir=True)                                    # the folds of its shield
    s.fin((.165, -.085, .098), (-.60, -.42, .68), (1, 0, .62), .165, [(0, .046, -.040, .0200), (.25, .044, -.050, .0160), (.55, .036, -.056, .0120), (.82, .018, -.050, .0085), (1, -.006, -.034, .0050)], k=.030, g=2, mir=True)
    s.fin((-.425, .000, .020), (-.955, .0, .297), (0, 1, 0), .120, [(0, .022, -.024, .0100), (.35, .038, -.040, .0080), (.70, .062, -.064, .0060), (.92, .070, -.072, .0045), (1, .058, -.060, .0030)], k=.016, g=3, mir=True)
    lods = []
    for P, N, F in s.skin((-.565, -.185, -.245), (.540, .150, .245), .0026, [16000, 4000, 900]):
        b = np.clip(s.at(P, 0), 0, .02); part = np.zeros(len(P)); w = np.zeros(len(P)); c = np.zeros(len(P)); q = ss(.012, .0, s.at(P, 2) - b) * ss(.110, .145, np.abs(P[:, 2]) - .4 * (P[:, 1] + .08)); part = np.where(q > .02, 2, part); w = np.where(q > .02, q, w); c = np.where(q > .02, np.clip((np.abs(P[:, 2]) - .1) / .13, 0, 1), c)
        q = ss(-.415, -.445, P[:, 0]); part = np.where(q > .02, 3, part); w = np.where(q > .02, q, w); q = ss(.010, .0, s.at(P, 4) - b) * ss(.455, .480, P[:, 0]); part = np.where(q > .02, 4, part); w = np.where(q > .02, q, w); lods.append((P, N, attr(part, w, c, s.ao(P, N, (.010, .025, .055))), F))
    KINDS['bull'] = lods
# ---------------- harbor porpoise: small, round, and no beak ----------------
if want('porp'):
    s = Solid(.0030); s.barrel([(.500, -.012, .006, .008, .010), (.494, -.011, .018, .018, .022), (.478, -.009, .034, .031, .036), (.450, -.005, .049, .045, .048), (.410, -.001, .063, .060, .060), (.345, .002, .080, .078, .078), (.255, .003, .094, .093, .094), (.150, .003, .098, .098, .098), (.040, .002, .090, .092, .089), (-.070, .001, .074, .079, .073), (-.180, .000, .053, .062, .053), (-.280, .000, .034, .045, .034), (-.365, .000, .019, .030, .020), (-.425, .000, .011, .019, .012), (-.470, .000, .007, .011, .008)], k=.02)
    s.ball((.452, .006, 0), (.042, .038, .035), k=.028); s.ball((.462, -.026, 0), (.034, .012, .026), k=.018)
    s.fin((-.020, .080, 0), (-.35, .94, 0), (1, 0, 0), .088, [(0, .062, -.058, .0110), (.3, .042, -.052, .0088), (.65, .014, -.045, .0062), (.92, -.016, -.040, .0040), (1, -.026, -.034, .0026)], k=.022, g=1)
    s.fin((.265, -.050, .062), (-.62, -.42, .66), (1, 0, .6), .120, [(0, .030, -.026, .0110), (.25, .030, -.032, .0090), (.6, .020, -.034, .0066), (.9, .004, -.024, .0044), (1, -.008, -.014, .0028)], k=.020, g=2, mir=True)
    s.fin((-.452, .000, .002), (-.40, 0, .917), (1, 0, 0), .128, [(0, .040, -.024, .0100), (.25, .034, -.022, .0080), (.55, .018, -.021, .0058), (.82, -.004, -.018, .0040), (1, -.022, -.025, .0024)], k=.012, g=3, mir=True)
    lods = []
    for P, N, F in s.skin((-.530, -.160, -.160), (.515, .190, .160), .0026, [9000, 2600, 700]):
        d0 = s.at(P, 0); d = [s.at(P, g) for g in (1, 2, 3)]; b = np.clip(d0, 0, .02); part = np.zeros(len(P)); w = np.zeros(len(P)); c = np.zeros(len(P))
        q = ss(.010, .0, d[0] - b) * ss(.084, .098, P[:, 1]); part = np.where(q > .02, 1, part); w = np.where(q > .02, np.clip((P[:, 1] - .08) / .09, 0, 1), w)
        q = ss(.010, .0, d[1] - b) * ss(.072, .092, np.abs(P[:, 2]) - .35 * (P[:, 1] + .05)); part = np.where(q > .02, 2, part); w = np.where(q > .02, q, w); c = np.where(q > .02, np.clip((np.abs(P[:, 2]) - .06) / .08, 0, 1), c)
        q = ss(-.440, -.458, P[:, 0]) * ss(.005, .012, np.abs(P[:, 2])); part = np.where(q > .02, 3, part); w = np.where(q > .02, q, w); lods.append((P, N, attr(part, w, c, s.ao(P, N, (.008, .02, .045))), F))
    KINDS['porp'] = lods
# ---------------- a jumbo squid, on its way: the tip of the mantle goes first, the arms trail in a bundle ----------------
if want('squid'):
    s = Solid(.0030); s.barrel([(.500, .000, .004, .004, .004), (.486, .000, .015, .014, .014), (.440, .000, .030, .027, .027), (.360, .000, .048, .043, .043), (.260, .000, .062, .056, .056), (.140, .000, .069, .062, .062), (.030, .000, .067, .060, .060), (-.012, .000, .063, .056, .056), (-.024, .000, .052, .046, .046)], k=.006)
    s.ball((-.070, .002, 0), (.050, .041, .049), k=.012, g=3); s.ball((-.072, .004, .044), (.022, .021, .012), k=.008, g=3, mir=True)
    s.fin((.372, .014, .022), (0, .02, 1), (1, 0, 0), .165, [(0, .128, -.160, .0075), (.35, .086, -.124, .0056), (.75, .018, -.062, .0040), (1, -.018, -.034, .0026)], k=.016, g=1, mir=True)
    for i in range(8):
        a = (i + .5) / 8 * 2 * np.pi; c, z = np.cos(a), np.sin(a); s.rod((-.100, .024 * c, .027 * z), .0150, (-.270, .030 * c, .036 * z), .0100, k=.006, g=2); s.rod((-.270, .030 * c, .036 * z), .0100, (-.440 - .03 * (i % 2), .019 * c, .024 * z), .0032, k=.004, g=2)
    for z in (-1, 1): s.rod((-.110, .000, .010 * z), .0070, (-.500, -.006, .010 * z), .0040, k=.003, g=2); s.rod((-.455, -.006, .010 * z), .0040, (-.520, -.006, .012 * z), .0075, k=.004, g=2)
    lods = []
    for P, N, F in s.skin((-.545, -.080, -.205), (.515, .080, .205), .0024, [6500, 1700, 420]):
        d0 = s.at(P, 0); d = [s.at(P, g) for g in (1, 2, 3)]; part = np.zeros(len(P)); w = np.zeros(len(P)); c = np.zeros(len(P)); o = np.argmin(np.stack([d0, d[0], d[1], d[2]]), 0)
        q = (o == 1) & (np.abs(P[:, 2]) > .030); part = np.where(q, 1, part); w = np.where(q, np.clip((np.abs(P[:, 2]) - .03) / .15, 0, 1), w); q = (o == 2) | (P[:, 0] < -.125); part = np.where(q, 2, part); w = np.where(q, np.clip((-.105 - P[:, 0]) / .40, 0, 1), w); c = np.where(q, (np.arctan2(P[:, 2], P[:, 1]) / (2 * np.pi)) % 1, c); q = (o == 3) & (P[:, 0] > -.125); part = np.where(q, 3, part); lods.append((P, N, attr(part, w, c, s.ao(P, N, (.006, .016, .035))), F))
    KINDS['squid'] = lods
# ---------------- a penguin, flying under water ----------------
if want('peng'):
    s = Solid(.0034); s.barrel([(.444, .006, .010, .012, .010), (.430, .006, .029, .031, .027), (.396, .007, .045, .047, .041), (.350, .005, .049, .051, .046), (.305, .002, .052, .052, .052), (.250, -.002, .064, .060, .066), (.170, -.005, .086, .078, .088), (.070, -.006, .099, .090, .102), (-.040, -.005, .098, .090, .103), (-.150, -.003, .086, .080, .092), (-.250, .000, .064, .060, .070), (-.330, .003, .040, .038, .046), (-.395, .005, .020, .020, .024), (-.430, .006, .010, .010, .012)], k=.02)
    s.rod((.420, .003, 0), .0165, (.488, -.006, 0), .0068, k=.010, g=4); s.ball((.490, -.010, 0), (.009, .009, .006), k=.006, g=4)
    s.fin((-.385, .006, 0), (-1, .05, 0), (0, 0, 1), .085, [(0, .022, -.022, .0068), (.6, .022, -.022, .0050), (1, .012, -.012, .0034)], k=.012, g=5)
    s.ball((-.372, -.034, .036), (.048, .011, .020), k=.012, g=3, mir=True); s.ball((-.345, -.026, .034), (.026, .018, .018), k=.018, g=3, mir=True)
    s.fin((.175, .000, .080), (-.45, -.10, .885), (1, 0, .5), .275, [(0, .034, -.028, .0120), (.2, .037, -.034, .0098), (.55, .029, -.034, .0072), (.85, .013, -.026, .0050), (1, -.004, -.014, .0032)], k=.018, g=2, mir=True)
    lods = []
    for P, N, F in s.skin((-.500, -.130, -.360), (.515, .115, .360), .0030, [6500, 1700, 420]):
        d0 = s.at(P, 0); d = [s.at(P, g) for g in (2, 3, 4, 5)]; b = np.clip(d0, 0, .02); part = np.zeros(len(P)); w = np.zeros(len(P)); c = np.zeros(len(P)); q = ss(.010, .0, d[0] - b) * ss(.094, .118, np.abs(P[:, 2]) + .25 * np.abs(P[:, 0] - .17)); part = np.where(q > .02, 2, part); w = np.where(q > .02, q, w); c = np.where(q > .02, np.clip((np.abs(P[:, 2]) - .08) / .24, 0, 1), c)
        for g, i in ((3, 1), (4, 2), (5, 3)): q = d[i] < d0 - .001; part = np.where(q, g, part); w = np.where(q, 1, w)
        lods.append((P, N, attr(part, w, c, s.ao(P, N, (.008, .02, .045))), F))
    KINDS['peng'] = lods
# ---------------- a tooth of a great white: a flat saw-edged blade on a rough root. 1 is its height ----------------
if want('tooth'):
    def blade(nu, nv):
        U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); half = .46 * (1 - ss(.0, 1.0, V) * .0) * np.clip(1 - np.clip((V - .24) / .76, 0, 1) ** 1.06, 0, 1) + .0; half = np.where(V < .24, .46 + .05 * np.sin(np.pi * V / .24), half); saw = np.where(V > .25, .010 * np.abs(((V * 46) % 1) - .5) * 2, 0); lean = -.05 * np.clip(V - .24, 0, 1) ** 1.4; x = U * (half + saw * (np.abs(U) > .98)) + lean; notch = .13 * np.exp(-(U / .42) ** 2) * ss(.20, .0, V); y = V + notch * (1 - V / .24).clip(0, 1); lens = np.clip(1 - np.abs(U) ** 2.2, 0, 1)
        root = ss(.30, .20, V); th = (.075 * lens * np.clip(1 - (V - .2), .06, 1) ** .8) * (1 - root) + root * (.105 * np.clip(1 - np.abs(U) ** 3.4, 0, 1) ** .7 * (.55 + .45 * np.sin(np.pi * np.clip(V / .30, 0, 1)) ** .6)); P, N, A, F = [], [], [], []; o = 0
        for sd in (1, -1):
            z = sd * th * (1. if sd > 0 else .55); p = np.stack([x, y, z], -1); du = np.gradient(p, axis=0); dv = np.gradient(p, axis=1); n = nrm(np.cross(du, dv)) * sd; n = np.where((n[..., 2:] * sd) < 0, -n, n); i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij'); a = (i * nv + j).ravel(); b, c, d = a + nv, a + 1, a + nv + 1; f = np.concatenate([np.stack([a, b, c], 1), np.stack([b, d, c], 1)]); f = f if sd > 0 else f[:, ::-1]
            P.append(p.reshape(-1, 3)); N.append(n.reshape(-1, 3)); A.append(attr(np.where(V < .27, 1, 0).ravel(), V.ravel(), np.abs(U).ravel(), (.72 + .28 * ss(.0, .3, V)).ravel())); F.append(f + o); o += nu * nv
        return tuple(map(np.concatenate, (P, N, A, F)))
    KINDS['tooth'] = [blade(33, 90), blade(13, 28), blade(7, 10)]
if '--look' in sys.argv:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    for k, l in KINDS.items():
        P, N, A, F = l[0]; fig, ax = plt.subplots(1, 3, figsize=(18, 6)); L_ = nrm(np.array([.3, .8, .5]))
        for a, (i, j, d) in zip(ax, ((0, 1, 2), (0, 2, 1), (2, 1, 0))): T = P[F]; n = N[F].mean(1); vis = n[:, d] > 0; T = T[vis]; sh = np.clip(n[vis] @ L_, 0, 1) * .8 + .2; o = np.argsort(T[:, :, d].mean(1)); from matplotlib.collections import PolyCollection; a.add_collection(PolyCollection(T[o][:, :, [i, j]], facecolors=np.repeat(sh[o][:, None], 3, 1), linewidths=0)); a.autoscale(); a.set_aspect('equal'); a.axis('off')
        fig.savefig(f'/tmp/deep-{k}.png', dpi=60, bbox_inches='tight'); plt.close(fig)
write(f'{OUT}/deep.mesh.txt', KINDS, EXTRA)
