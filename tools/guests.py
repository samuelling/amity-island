"""Sculpt the animals that move into the tank: python3 tools/guests.py [assets] [--only=turtle,ray] [--look]     (needs gcc, numpy, scipy, scikit-image, pyfqmr)

Sevengill shark, bat ray, ocean sunfish, green turtle, octopus, sea nettle, spiny lobster and sunflower star. x forward, y up, z to its right. Sizes are in shares of one measure
of each animal, which src/beasts.js calls L: the whole length of the sevengill, the wingspan of the ray, the length of the sunfish, of the turtle's
shell, of the octopus' mantle and head, the width of the nettle's bell. Proportions follow photographs and field guides.

Bodies are solids blended into each other (tools/shapes.py). What is finer than a few millimetres (gill slits, scutes, scales, spots, eyes) is painted by
the shader from the place on the body at rest, so it stays sharp however close one comes. Each corner carries four numbers: which part it belongs to
(in sixteenths), how much or how far along that part it is, a second measure across it, and how open to the light it lies.
"""
import sys
import numpy as np
from shapes import Solid, ss, mix, nrm, turn, write
args = [a for a in sys.argv[1:] if not a.startswith('-')]; OUT = args[0] if args else 'assets'; ONLY = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None); KINDS, EXTRA = {}, {}
want = lambda k: ONLY is None or k in ONLY; attr = lambda part, a, b, ao: np.stack([np.broadcast_to(v, np.shape(ao)) for v in (np.asarray(part) / 16, a, b, ao)], 1)

# ---------------- sevengill shark ----------------
if want('seven'):
    s = Solid(.0024); s.barrel([(.500, -.014, .004, .004, .006), (.496, -.013, .010, .009, .017), (.486, -.011, .018, .015, .030), (.466, -.007, .028, .022, .045), (.430, -.002, .038, .031, .060), (.375, .000, .045, .043, .070), (.300, .001, .055, .054, .071), (.220, .002, .062, .061, .068), (.120, .002, .064, .063, .062), (.020, .003, .058, .057, .054), (-.080, .004, .048, .046, .044), (-.160, .006, .036, .033, .033), (-.225, .008, .026, .022, .022), (-.290, .012, .019, .015, .0145), (-.370, .027, .014, .011, .0085), (-.450, .048, .009, .007, .0050), (-.500, .062, .004, .003, .0030)])
    s.ball((.446, .010, .046), (.040, .012, .0095), k=.024, mir=True)                                                       # the ridge over the eye
    s.fin((-.143, .034, 0), (-.42, .91, 0), (1, 0, 0), .058, [(0, .040, -.036, .0075), (.35, .026, -.026, .0056), (.70, .010, -.022, .0038), (.92, -.006, -.020, .0026), (1, -.016, -.020, .0018)], k=.014, g=1)
    s.fin((-.205, -.012, 0), (-.50, -.86, 0), (1, 0, 0), .040, [(0, .030, -.026, .0060), (.45, .016, -.022, .0042), (.85, -.002, -.018, .0028), (1, -.012, -.017, .0018)], k=.012, g=1)
    s.fin((.205, -.036, .040), (-.30, -.34, .90), (1, 0, .33), .150, [(0, .050, -.040, .0110), (.25, .040, -.046, .0085), (.55, .018, -.046, .0060), (.85, -.012, -.036, .0038), (1, -.032, -.036, .0022)], k=.020, g=2, mir=True)
    s.fin((-.085, -.032, .022), (-.38, -.50, .78), (1, 0, .3), .068, [(0, .038, -.034, .0080), (.5, .018, -.036, .0052), (.9, -.010, -.028, .0030), (1, -.020, -.027, .0020)], k=.016, g=3, mir=True)
    s.fin((-.225, .006, 0), (-.982, .190, 0), (.190, .982, 0), .290, [(0, .010, -.014, .0060), (.10, .010, -.072, .0050), (.20, .012, -.070, .0042), (.38, .013, -.045, .0036), (.62, .013, -.036, .0032), (.76, .012, -.031, .0028), (.815, .012, -.012, .0026), (.87, .012, -.037, .0026), (.95, .009, -.032, .0022), (1, .002, -.012, .0018)], k=.010, g=4)
    lods = []
    for P, N, F in s.skin((-.535, -.115, -.200), (.515, .115, .200), .0019, [15000, 3600, 800]): x = P[:, 0]; w = ss(.012, .0, s.at(P, 2) - s.at(P, 0) + .004) * ss(.040, .075, np.abs(P[:, 2])); lods.append((P, N, attr(np.where(w > .02, 1, 0), w, ss(.05, .19, np.abs(P[:, 2])), s.ao(P, N, (.004, .012, .030))), F))
    KINDS['seven'] = lods
# ---------------- bat ray ----------------
if want('ray'):
    s = Solid(.0030); s.ball((.045, .002, 0), (.270, .058, .120), k=.03); s.ball((.140, .008, 0), (.180, .054, .098), k=.03); s.ball((.268, .012, 0), (.074, .040, .062), k=.040); s.ball((.318, -.010, 0), (.040, .015, .058), k=.016); s.ball((.276, .030, .054), (.028, .017, .014), k=.012, mir=True)
    s.fin((.000, .000, -.010), (0, 0, 1), (1, 0, 0), .510, [(0, .222, -.236, .050, 0), (.11, .218, -.235, .047, 0), (.23, .204, -.226, .036, -.001), (.40, .164, -.194, .024, -.003), (.575, .096, -.150, .0155, -.004), (.75, .014, -.110, .0095, -.002), (.89, -.054, -.092, .0060, .003), (.965, -.088, -.098, .0042, .007), (1, -.102, -.106, .0032, .009)], k=.040, mir=True)
    s.fin((-.205, .000, .040), (-.93, -.05, .36), (.36, 0, .93), .082, [(0, .034, -.030, .010), (.6, .032, -.026, .006), (1, .010, -.010, .003)], k=.016, g=1, mir=True)
    s.rod((-.180, .004, 0), .0165, (-.330, .006, 0), .0090, k=.022, g=2); s.rod((-.330, .006, 0), .0090, (-.640, .002, 0), .0052, k=.004, g=2); s.rod((-.640, .002, 0), .0052, (-1.000, -.004, 0), .0024, k=.004, g=2); s.fin((-.262, .010, 0), (-.55, .83, 0), (1, 0, 0), .034, [(0, .020, -.018, .0042), (.6, .008, -.014, .0030), (1, -.006, -.010, .0018)], k=.008, g=3); s.rod((-.290, .016, 0), .0034, (-.375, .024, 0), .0012, k=.004, g=3)
    lods = []
    for P, N, F in s.skin((-1.01, -.075, -.515), (.375, .085, .515), .0024, [14000, 3400, 800], 9e-4): z = np.abs(P[:, 2]); t = (P[:, 0] < -.235) & (z < .03); lods.append((P, N, attr(np.where(t, 2, 0), np.where(t, np.clip((-.2 - P[:, 0]) / .8, 0, 1), np.clip(z / .5, 0, 1)), ss(.05, .28, z), s.ao(P, N, (.005, .014, .034))), F))
    KINDS['ray'] = lods
# ---------------- ocean sunfish ----------------
if want('mola'):
    s = Solid(.0042); s.barrel([(.500, -.020, .018, .018, .016), (.488, -.019, .048, .046, .042), (.460, -.016, .090, .084, .066), (.400, -.010, .152, .143, .088), (.300, -.004, .218, .208, .106), (.170, .000, .264, .256, .112), (.030, .001, .286, .280, .108), (-.110, .001, .284, .278, .096), (-.230, .001, .260, .256, .076), (-.320, .000, .228, .226, .052), (-.390, .000, .200, .198, .030), (-.440, .000, .182, .180, .014), (-.455, .000, .176, .174, .010)])
    s.ball((.512, -.020, 0), (.020, .013, .013), k=.010, cut=True); s.ball((.330, .062, .086), (.052, .022, .020), k=.030, mir=True); s.ball((.360, -.125, 0), (.060, .040, .050), k=.040)
    sc = [(u, .040, -.034 - .013 * abs(np.sin(u * np.pi * 5)) - .020 * np.sin(np.pi * u), .012 - .006 * abs(2 * u - 1) ** 2) for u in np.linspace(0, 1, 41)]; s.fin((-.436, -.205, 0), (0, 1, 0), (1, 0, 0), .410, sc, k=.018, g=1)
    fin = [(0, .110, -.086, .030), (.12, .092, -.084, .024), (.35, .058, -.074, .0165), (.60, .020, -.066, .0115), (.82, -.014, -.064, .0075), (.95, -.040, -.066, .0048), (1, -.054, -.068, .0030)]
    s.fin((-.262, .205, 0), (-.20, .98, 0), (1, 0, 0), .470, fin, k=.030, g=2); s.fin((-.262, -.200, 0), (-.20, -.98, 0), (1, 0, 0), .455, fin, k=.030, g=3)
    s.fin((.150, -.020, .096), (-.62, .34, .71), (.42, .90, -.13), .125, [(0, .026, -.026, .008), (.45, .042, -.042, .005), (.85, .028, -.030, .0036), (1, .008, -.010, .0024)], k=.012, g=4, mir=True)
    lods = []
    for P, N, F in s.skin((-.545, -.665, -.190), (.520, .690, .190), .0034, [13000, 3200, 800], 1e-3):
        y = np.abs(P[:, 1]); d0 = s.at(P, 0); pe = ss(.010, .0, s.at(P, 4) - np.minimum(d0, .02) + .002) * ss(.112, .125, np.abs(P[:, 2])); part = np.where(pe > .05, 2, 0); lods.append((P, N, attr(part, np.where(part == 2, pe, ss(.235, .690, y) * (P[:, 0] < .02)), ss(-.36, -.47, P[:, 0]), s.ao(P, N, (.006, .018, .045))), F))
    KINDS['mola'] = lods
# ---------------- green turtle: 1 is the length of its shell ----------------
if want('turtle'):
    s = Solid(.0052); s.barrel([(.500, .030, .016, .020, .070), (.470, .026, .058, .034, .190), (.390, .016, .108, .036, .305), (.260, .006, .146, .038, .378), (.100, .000, .166, .040, .402), (-.080, -.004, .162, .040, .384), (-.240, -.010, .134, .038, .322), (-.370, -.017, .092, .032, .230), (-.460, -.026, .050, .024, .120), (-.505, -.034, .016, .012, .046)])       # the shell above, its rim
    s.ball((.000, -.030, 0), (.430, .062, .300), k=.030, g=1); s.ball((.340, -.012, .150), (.130, .070, .140), k=.050, g=1, mir=True); s.ball((-.330, -.040, .120), (.110, .050, .090), k=.040, g=1, mir=True)
    s.rod((.400, .000, 0), .085, (.585, .018, 0), .066, k=.050, g=2); s.ball((.685, .030, 0), (.108, .070, .065), k=.040, g=2); s.ball((.755, .012, 0), (.050, .040, .040), k=.026, g=2); s.ball((.785, .004, 0), (.022, .030, .024), k=.016, g=2); s.ball((.712, .058, .044), (.034, .018, .020), k=.018, g=2, mir=True); s.ball((.660, .000, .036), (.070, .048, .042), k=.030, g=2, mir=True)
    s.fin((.330, -.020, .215), (-.12, -.06, 1), (1, 0, .1), .640, [(0, .072, -.070, .042), (.10, .066, -.068, .038), (.22, .068, -.078, .031), (.34, .066, -.092, .025), (.46, .050, -.096, .020), (.60, .018, -.100, .0155), (.75, -.034, -.112, .0120), (.90, -.104, -.142, .0085), (1, -.156, -.170, .0056)], k=.034, g=3, mir=True)
    s.fin((-.375, -.040, .115), (-.80, -.06, .60), (.6, 0, .8), .330, [(0, .050, -.046, .026), (.3, .060, -.060, .018), (.7, .074, -.070, .0115), (.92, .044, -.044, .0080), (1, .014, -.014, .0050)], k=.030, g=4, mir=True); s.rod((-.440, -.040, 0), .026, (-.590, -.060, 0), .008, k=.024, g=5)
    lods = []
    for P, N, F in s.skin((-.690, -.130, -.880), (.830, .190, .880), .0040, [16000, 3800, 900], 1.2e-3):
        x, y, z = P.T; az = np.abs(z); b = np.minimum(s.at(P, 0), s.at(P, 1)); f, h, hd = s.at(P, 3), s.at(P, 4), s.at(P, 2); wf = ss(.03, -.004, f - b * .6) * ss(.235, .335, az) * (x > -.1); wh = ss(.03, -.004, h - b * .6) * ss(.12, .24, .6 * (az - .115) - .8 * (x + .375) + .06) * (x < -.2); wd = ss(.46, .60, x); part = np.select([wf > .02, wh > .02, wd > .02], [1, 2, 3], 0); shell = ss(.004, -.004, s.at(P, 0) - s.at(P, 1) * 1 - .000) * (part == 0)
        lods.append((P, N, attr(part, np.select([part == 1, part == 2, part == 3], [wf, wh, wd], shell), np.select([part == 1, part == 2], [np.clip((az - .215) / .64, 0, 1), np.clip((az - .115) / .2, 0, 1)], ss(.02, .10, np.abs(x) * 0 + y)), s.ao(P, N, (.008, .024, .060))), F))
    KINDS['turtle'] = lods
# ---------------- octopus: the mantle, the head with its raised eyes, and the skirt from which the arms go out ----------------
def grid(P, nu, nv, wrap, o): i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv if wrap else nv - 1), indexing='ij'); a = i * nv + j; b = i * nv + (j + 1) % nv; c, d = a + nv, b + nv; return np.concatenate([np.stack([a, c, b], -1).reshape(-1, 3), np.stack([b, c, d], -1).reshape(-1, 3)]) + o
if want('octo'):
    s = Solid(); T = turn(0, .32); s.ball((-.310, .270, 0), (.310, .185, .190), T, k=.06); s.ball((-.490, .215, 0), (.130, .120, .125), T, k=.08); s.rod((-.120, .240, 0), .120, (.080, .170, 0), .115, k=.07, g=1); s.ball((.120, .150, 0), (.125, .100, .125), k=.05, g=1); s.ball((.090, .242, .072), (.056, .046, .042), k=.032, g=2, mir=True); s.ball((.092, .272, .080), (.034, .016, .022), k=.026, g=2, mir=True); s.ball((.115, .070, 0), (.215, .058, .215), k=.070, g=3); s.rod((-.060, .130, .080), .038, (.050, .115, .125), .020, k=.03, g=4)
    lods = []
    for P, N, F in s.skin((-.68, -.01, -.27), (.36, .50, .27), .0052, [9000, 2600, 700], 1e-3): lods.append((P, N, attr(0, ss(-.02, -.16, P[:, 0] - .3 * (P[:, 1] - .2)), ss(.02, -.004, s.at(P, 2) - np.minimum(s.at(P, 0), s.at(P, 1))), s.ao(P, N, (.008, .024, .06))), F))
    # one arm, along x from 0 to 1, y up, suckers below in two rows; the page lays it on the ground. a: along it, b: round it, and part 1 skin, 2 suckers. Eight of them are drawn
    def arm(nu, nv, ns, seg):
        P, N, A, F = [], [], [], []; u = np.linspace(0, 1, nu) ** 1.15; ph = np.linspace(0, 2 * np.pi, nv, endpoint=False); U, Q = np.meshgrid(u, ph, indexing='ij'); r = np.ones_like(U); y, z = np.sin(Q), np.cos(Q); y = np.where(y < 0, y * .72, y); P.append(np.stack([U, y * r, z * r], -1).reshape(-1, 3)); N.append(nrm(np.stack([0 * U, np.where(y < 0, y / .72 ** 2, y), z], -1)).reshape(-1, 3)); A.append(attr(1, U.ravel(), (Q / (2 * np.pi)).ravel(), np.ones(U.size))); F.append(grid(None, nu, nv, True, 0)[:, ::-1]); o = nu * nv
        for i in range(ns):
            for sd in (1, -1):
                c = .045 + .93 * ((i + .25 * sd + .5) / ns) ** 1.12; prof = np.array([(1.0, 0.), (1.06, -.55), (.82, -.80), (.45, -.42), (.0, -.36)]); a = np.linspace(0, 2 * np.pi, seg, endpoint=False); k = len(prof)
                R, An = np.meshgrid(np.arange(k), a, indexing='ij'); rr, hh = prof[R, 0], prof[R, 1]; q = np.stack([np.full(R.shape, c), hh, rr], -1); P.append(np.stack([np.cos(An) * rr, hh, np.sin(An) * rr], -1).reshape(-1, 3)); tn = np.array([(1., 0.), (.9, -.5), (.0, -1.), (-.5, -.85), (0., -1.)])[R]; N.append(nrm(np.stack([np.cos(An) * tn[..., 0], tn[..., 1], np.sin(An) * tn[..., 0]], -1)).reshape(-1, 3)); A.append(attr(2 if sd > 0 else 3, np.full(R.size, c), (R / (k - 1)).ravel(), np.ones(R.size))); F.append(grid(None, k, seg, True, o)[:, ::-1]); o += k * seg
        return tuple(map(np.concatenate, (P, N, A, F)))
    KINDS['octo'] = lods; KINDS['arm'] = [arm(64, 14, 30, 9), arm(30, 8, 16, 5), arm(14, 5, 0 or 1, 3)]
# ---------------- sea nettle: made of sheets. The bell, 24 tentacles and four frilled arms hang along -x; 1 is the width of the bell ----------------
if want('jelly'):
    def nettle(nr, nth, nt, st, sa, wa):
        P, N, A, F = [], [], [], []; o = 0
        def put(p, n, a, f):
            nonlocal o
            P.append(p); N.append(n); A.append(a); F.append(f + o); o += len(p)
        q = np.linspace(0, 1, nr); th = np.linspace(0, 2 * np.pi, nth, endpoint=False); Q, H = np.meshgrid(q, th, indexing='ij'); lap = 1 + .035 * np.cos(H * 32) * ss(.86, 1, Q)
        for side in (1, 0):                                                     # outside, inside
            an = Q * 1.72; r = .5 * np.sin(np.minimum(an, 1.5708)) * lap * (1 - .02 * ss(1.5708, 1.72, an)) - (0 if side else .030 * (1 - Q ** 3)); x = .36 * np.cos(an) - (0 if side else .034 * (1 - Q ** 4)); p = np.stack([x, r * np.cos(H), r * np.sin(H)], -1); n = np.stack([np.cos(an) * 1.2, np.sin(an) * np.cos(H), np.sin(an) * np.sin(H)], -1) * (1 if side else -1); f = grid(None, nr, nth, True, 0); put(p.reshape(-1, 3), nrm(n).reshape(-1, 3), attr(0 if side else 1, Q.ravel(), (H / (2 * np.pi)).ravel(), np.ones(Q.size)), f if side else f[:, ::-1])
        for i in range(nt):                                                     # tentacles: thin threads with three sides. a: how far down, b: which
            h = 2 * np.pi * (i + .5) / nt; s_ = np.linspace(0, 1, st); S_, G = np.meshgrid(s_, np.arange(3) * 2.0944, indexing='ij'); rr = .0052 * (1 - .72 * S_); c = np.array([np.cos(h), np.sin(h)]); p = np.stack([-.05 - S_ * 3.6, .478 * c[0] + rr * np.cos(G), .478 * c[1] + rr * np.sin(G)], -1); put(p.reshape(-1, 3), nrm(np.stack([0 * S_, np.cos(G), np.sin(G)], -1)).reshape(-1, 3), attr(2, S_.ravel(), np.full(S_.size, (i + .5) / nt), np.ones(S_.size)), grid(None, st, 3, True, 0))
        for i in range(4):                                                      # the arms round the mouth: long ribbons, ruffled at both edges
            h = np.pi / 2 * i + .4; s_ = np.linspace(0, 1, sa); v = np.linspace(-1, 1, wa); S_, V = np.meshgrid(s_, v, indexing='ij'); w = .115 * ss(0, .07, S_) * (1 - .80 * S_ ** .8); ruf = V ** 2 * np.sin(S_ * 118 + i * 1.7 + V * .9) * (.030 + .030 * np.sin(S_ * 31 + i)) * (1 - .5 * S_); tw = h + S_ * 5.5 + .5 * np.sin(S_ * 9 + i); cx = .055 * np.cos(h), .055 * np.sin(h); a_ = V * w; p = np.stack([.12 - S_ * 3.1 + .02 * V * np.sin(S_ * 60), cx[0] + a_ * np.cos(tw) - ruf * np.sin(tw), cx[1] + a_ * np.sin(tw) + ruf * np.cos(tw)], -1); du, dv = np.gradient(p, axis=0), np.gradient(p, axis=1); n = nrm(np.cross(du, dv)); put(p.reshape(-1, 3), n.reshape(-1, 3), attr(3, S_.ravel(), (V * .5 + .5).ravel(), np.ones(S_.size)), grid(None, sa, wa, False, 0))
        return tuple(map(np.concatenate, (P, N, A, F)))
    KINDS['jelly'] = [nettle(18, 64, 24, 30, 130, 7), nettle(10, 32, 12, 14, 50, 4), nettle(6, 14, 6, 6, 14, 3)]
write(f'{OUT}/guests.mesh.txt', KINDS, EXTRA)
