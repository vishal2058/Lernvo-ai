"""Sculpts the game's characters from smooth shapes and writes them, with bones, to public/hackers/models.
Run: python3 scripts/hackers/models/sculpt.py   (needs numpy, scikit-image, fast-simplification)"""
import gzip, json, os, struct, sys
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/hackers/models")
F = np.float32
V = lambda *a: np.array(a, F)

# ---------------------------------------------------------------- shapes (distance to surface)
def ell(p, c, r):
    r = np.array(r, F); q = (p - np.array(c, F)) / r
    k = np.linalg.norm(q, axis=1); g = np.linalg.norm(q / r, axis=1) + 1e-9
    return k * (k - 1) / g
def cone(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb
    a = np.array(a, F); b = np.array(b, F); ba = b - a
    t = np.clip((p - a) @ ba / (ba @ ba + 1e-12), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * ba, axis=1) - (ra + (rb - ra) * t)
def box(p, c, h, r=0.0):
    q = np.abs(p - np.array(c, F)) - np.array(h, F) + r
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def torus(p, c, R, r, ax=1, sc=(1, 1, 1)):
    q = (p - np.array(c, F)) / np.array(sc, F); o = [i for i in range(3) if i != ax]
    return np.hypot(np.hypot(q[:, o[0]], q[:, o[1]]) - R, q[:, ax]) - r
def su(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25
def ss(a, b, k):  # a without b
    return -su(-a, b, k)
def rot(p, ax, ang, c=(0, 0, 0)):
    c_, s_ = np.cos(ang), np.sin(ang); i, j = [(1, 2), (2, 0), (0, 1)][ax]
    q = p - np.array(c, F); o = q.copy(); o[:, i] = c_ * q[:, i] + s_ * q[:, j]; o[:, j] = -s_ * q[:, i] + c_ * q[:, j]
    return o
def noise(p, f, seed=0):
    r = np.random.RandomState(seed); out = 0
    for i in range(5):
        d = r.normal(size=3); d /= np.linalg.norm(d)
        out = out + np.sin(p @ (d * f * (1 + i * 0.43)).astype(F) + r.rand() * 6.28)
    return out / 5
def mix(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[:, None]
def sm(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
hexc = lambda h: np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], F)

# ---------------------------------------------------------------- skeleton: arms rest away from the body
ARM = 0.62
SH, UP, FO = (0.182, 1.385, -0.008), 0.265, 0.245
def arm_point(side, d, off=(0, 0)):
    """Point d metres down the resting arm."""
    s, c = np.sin(ARM), np.cos(ARM)
    return (side * (SH[0] + s * d + c * off[0]), SH[1] - c * d + s * off[0], SH[2] + off[1])
HEAD = (0, 1.455, -0.005)
def bones():
    b = [("hips", -1, (0, 0.92, 0)), ("body", 0, (0, 1.0, 0)), ("head", 1, HEAD)]
    for side, n in ((-1, "L"), (1, "R")):
        i = len(b)
        b += [("arm" + n, 1, (side * SH[0], SH[1], SH[2])), ("fore" + n, i, arm_point(side, UP)), ("hand" + n, i + 1, arm_point(side, UP + FO))]
    for side, n in ((-1, "L"), (1, "R")):
        i = len(b)
        b += [("thigh" + n, 0, (side * 0.095, 0.9, 0)), ("shin" + n, i, (side * 0.1, 0.49, 0.005)), ("foot" + n, i + 1, (side * 0.102, 0.085, -0.01))]
    return b
BONES = bones(); BI = {b[0]: i for i, b in enumerate(BONES)}
def segs():
    e = {"hips": ((0, 0.92, 0), (0, 0.98, 0)), "body": ((0, 1.05, 0), (0, 1.36, 0)), "head": ((0, 1.47, 0), (0, 1.7, 0))}
    for s, n in ((-1, "L"), (1, "R")):
        e["arm" + n] = (arm_point(s, 0.03), arm_point(s, UP)); e["fore" + n] = (arm_point(s, UP), arm_point(s, UP + FO)); e["hand" + n] = (arm_point(s, UP + FO + 0.02), arm_point(s, UP + FO + 0.17))
        e["thigh" + n] = ((s * 0.095, 0.86, 0), (s * 0.1, 0.49, 0)); e["shin" + n] = ((s * 0.1, 0.49, 0), (s * 0.102, 0.1, 0)); e["foot" + n] = ((s * 0.102, 0.06, 0), (s * 0.108, 0.04, 0.13))
    return e
SEG = segs()
def weights(p, allowed):
    w = np.zeros((len(p), len(BONES)), F)
    for n in allowed:
        a, b = SEG[n]; r = {"body": 0.11, "hips": 0.09, "head": 0.08}.get(n, 0.03)
        w[:, BI[n]] = 1 / np.maximum(cone(p, a, b, r), 0.004) ** 3.2
    idx = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, idx, 1); ww /= ww.sum(1, keepdims=True)
    return idx.astype(np.uint8), ww
UPPER = ["hips", "body", "armL", "armR", "foreL", "foreR"]
LEGS = ["hips", "thighL", "thighR", "shinL", "shinR"]

# ---------------------------------------------------------------- body pieces
def local_arm(p, side):
    """Arm space: y runs down the arm, x points outward, z forward."""
    q = p - np.array((side * SH[0], SH[1], SH[2]), F); s, c = np.sin(ARM), np.cos(ARM)
    x = q[:, 0] * side
    return np.stack([x * c + q[:, 1] * s, x * s - q[:, 1] * c, q[:, 2]], 1)
def hand(p, claw=0.0, fat=1.0):
    d = 1e9
    for side in (-1, 1):
        q = local_arm(p, side); w = UP + FO
        # palm faces the body; thumb points forward
        h = ell(q, (0, w + 0.05, 0.002), (0.017 * fat, 0.052, 0.04 * fat))
        h = su(h, cone(q, (0, w - 0.02, 0), (0, w + 0.03, 0), 0.024 * fat, 0.024 * fat), 0.03)
        for i in range(4):
            z = 0.031 - i * 0.0205; L = [0.036, 0.041, 0.038, 0.03][i] * (1 + claw * 0.5); y0 = w + 0.088 - abs(i - 1.2) * 0.004
            a = (0.0, y0, z); b = (-0.012 - claw * .012, y0 + L, z * 1.08); c = (-0.036 - claw * .02, y0 + L * 1.62, z * 1.1)
            f = su(cone(q, a, b, 0.0105 * fat, 0.0095 * fat), cone(q, b, c, 0.0095 * fat, 0.0075 * (1 - claw * 0.55)), 0.006)
            h = su(h, f, 0.012)
        t = su(cone(q, (0, w + 0.03, 0.03), (-0.008, w + 0.062, 0.056), 0.0135 * fat, 0.0115), cone(q, (-0.008, w + 0.062, 0.056), (-0.016, w + 0.094, 0.062), 0.0115, 0.009), 0.008)
        d = np.minimum(d, su(h, t, 0.016))
    return d
EX = 0.0425
def face(p, z=0.0, eye=1.0):
    """z: 0 is alive, 1 is a zombie."""
    d = ell(p, (0, 1.64, -0.018), (0.108, 0.117, 0.127))
    d = su(d, ell(p, (0, 1.565, 0.03), (0.077, 0.1, 0.084)), 0.045)
    d = su(d, ell(p, (0, 1.478 - z * .012, 0.07), (0.03, 0.022, 0.026)), 0.04)
    for s in (-1, 1):
        d = su(d, ell(p, (s * (0.05 + z * .008), 1.527, 0.01), (0.027, 0.034, 0.036)), 0.05)
        d = su(d, ell(p, (s * (0.05 + z * .007), 1.557 + z * .015, 0.062), (0.029, 0.026 - z * .012, 0.03)), 0.04)
        d = su(d, cone(p, (s * 0.017, 1.628, 0.111), (s * 0.066, 1.633, 0.088), 0.006 + z * .008, 0.004 + z * .006), 0.02)
        if z: d = ss(d, ell(p, (s * 0.063, 1.535, 0.078), (0.022, 0.03, 0.024)), 0.03)
        ec = (s * EX, 1.596, 0.0835)
        if z:
            d = ss(d, ell(p, (ec[0], ec[1], 0.115), (0.029, 0.023, 0.034)), 0.012)
        else:
            d = su(d, ell(p, ec, (0.0315 * eye, 0.0295 * eye, 0.031 * eye)), 0.008)
            o = rot(p, 2, s * 0.1, ec)
            d = ss(d, ell(o, (s * 0.001, -0.0015, 0.034), (0.0272 * eye, 0.0182 * eye, 0.034)), 0.004)
        e = ell(rot(p, 1, -s * 0.35, (s * 0.109, 1.58, -0.012)), (0, 0, 0), (0.011, 0.034, 0.022))
        e = ss(e, ell(rot(p, 1, -s * 0.35, (s * 0.119, 1.583, -0.006)), (0, 0, 0), (0.008, 0.021, 0.012)), 0.006)
        d = su(d, e, 0.01)
    if z < 1:
        d = su(d, cone(p, (0, 1.612, 0.105), (0, 1.563, 0.124), 0.0065, 0.0095), 0.016)
        for s in (-1, 1): d = su(d, ell(p, (s * 0.0095, 1.558, 0.113), (0.0072, 0.0062, 0.0095)), 0.007)
        d = ss(d, ell(p, (0, 1.548, 0.121), (0.006, 0.006, 0.006)), 0.01)
        d = su(d, ell(p, (0, 1.5255, 0.1015), (0.021, 0.0052, 0.0085)), 0.008)
        d = su(d, ell(p, (0, 1.5155, 0.0995), (0.0175, 0.006, 0.0095)), 0.008)
        d = ss(d, ell(p, (0, 1.5212 , 0.111), (0.026, 0.0024, 0.012)), 0.003)
    else:
        d = su(d, cone(p, (0, 1.612, 0.105), (0, 1.575, 0.12), 0.0085, 0.009), 0.012)
        for s in (-1, 1): d = ss(d, ell(p, (s * 0.006, 1.565, 0.125), (0.005, 0.009, 0.012)), 0.004)
        d = ss(d, ell(p, (0, 1.508, 0.1), (0.032, 0.03, 0.045)), 0.012)
    d = su(d, cone(p, (0, 1.38, -0.018), (0, 1.52, -0.02), 0.052 - z * .008, 0.047 - z * .008), 0.03)
    return d
def teeth(p):
    d = 1e9
    for i in range(7):
        x = (i - 3) * 0.0083; dz = -abs(i - 3) ** 2 * 0.0014
        d = np.minimum(d, box(p, (x, 1.5305 - (i % 3 == 1) * .002, 0.1 + dz), (0.0034, 0.008, 0.0035), 0.002))
        if i not in (1, 4): d = np.minimum(d, box(p, (x, 1.486 + (i % 2) * .003, 0.092 + dz), (0.0034, 0.007, 0.0035), 0.002))
    return d
def lock_set(style, seed):
    r = np.random.RandomState(seed); L = []
    c = np.array((0, 1.64, -0.018))
    def lock(az, el, length, sweep, r0=0.021, droop=0.4, lift=0.6):
        d = np.array((np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)))
        a = c + d * np.array((0.102, 0.112, 0.12)); v = d * lift + np.array(sweep); v /= np.linalg.norm(v); pts = [a]
        for i in range(4):
            v = v + np.array((0, -droop * 0.45, 0)); v /= np.linalg.norm(v); pts.append(pts[-1] + v * length / 4)
        L.append((pts, r0))
    def flow(d, length, r0, side=0.0, droop=0.5, lift=0.28, curl=0.35, fwd=0.0):
        """A lock that lies along the head, running away from the crown."""
        a = c + d * np.array((0.103, 0.113, 0.12)); crown = np.array((-0.15, 0.93, -0.33))
        v = d - crown * 0.9; v -= d * (v @ d); v /= np.linalg.norm(v) + 1e-6
        v = v + d * lift + np.array((side, 0, fwd)) + r.normal(size=3) * 0.16; v /= np.linalg.norm(v); pts = [a]; tw = r.normal(size=3) * curl
        for i in range(4):
            v = v + np.array((0, -droop * 0.3, 0)) + tw * (0.5 if i < 2 else -0.6); v /= np.linalg.norm(v); q = pts[-1] + v * length / 4
            e = (q - c) / np.array((0.119, 0.128, 0.137)); k = np.linalg.norm(e)
            if k < 1: q = c + (q - c) / k
            pts.append(q)
        L.append((pts, r0))
    def cover(n, lo, face):
        for i in range(n):
            y = 1 - (i + 0.5) / n * (1 - lo); az = i * 2.39996; k = np.sqrt(max(0, 1 - y * y)); d = np.array((np.sin(az) * k, y, np.cos(az) * k))
            if d[2] > 0.45 and d[1] < face: continue
            yield d
    if style == "messy":
        for d in cover(120, -0.32, 0.55):
            flow(d, r.uniform(0.075, 0.115), r.uniform(0.02, 0.029), 0.18, 0.55 if d[1] > .2 else .25, r.uniform(0.2, 0.55) if d[1] > .3 else .12)
        for i in range(15):  # fringe swept to one side
            az = -0.98 + i * 0.14; d = np.array((np.sin(az) * .72, .69, np.cos(az) * .72)); flow(d, r.uniform(0.095, 0.14), r.uniform(0.017, 0.024), 0.5 - az * .15, 0.95, 0.42, .4, .25)
        for s in (-1, 1):
            for k in range(5): flow(np.array((s * .97, .12 - k * .05, .22 - k * .1)), 0.075, 0.017, 0, 0.7, 0.06, .15, .15)
    elif style == "long":
        for d in cover(95, -0.35, 0.6):
            flow(d, r.uniform(0.2, 0.3) if d[1] < .55 else r.uniform(.12, .18), r.uniform(0.02, 0.027), 0, 1.1, 0.1, .1)
        for i in range(17):
            az = -1.1 + i * 0.1375; d = np.array((np.sin(az) * .74, .67, np.cos(az) * .74)); flow(d, r.uniform(0.12, 0.17), 0.019, np.sign(az + .25) * .55, 0.95, 0.3, .15, .1)
    else:  # thin, patchy
        for i in range(26):
            az = r.uniform(0.9, 2 * np.pi - 0.9); lock(az, r.uniform(0.0, 1.1), r.uniform(0.05, 0.12), (r.normal() * .3, -.5, -.2), r.uniform(0.009, 0.015), 0.9, 0.4)
    return L
def hair(style, seed, brows=False):
    locks = lock_set(style, seed)
    def f(p):
        if style == "thin": d = np.full(len(p), 0.05, F)
        else:
            d = ell(p, (0, 1.652, -0.026), (0.116, 0.121, 0.13))
            d = ss(d, ell(p, (0, 1.555, 0.095), (0.098, 0.122, 0.11)), 0.02)
            d = np.maximum(d, 1.55 - .045 * sm(-p[:, 2], -.02, .06) - p[:, 1])
        for pts, r0 in locks:
            a = np.min(pts, 0) - 0.045; b = np.max(pts, 0) + 0.045
            m = np.all((p > a) & (p < b), 1)
            if not m.any(): continue
            q = p[m]; e = 1e9; rr = [.9, 1.05, .92, .62, .12]
            for i in range(4): e = np.minimum(e, cone(q, pts[i], pts[i + 1], r0 * rr[i], r0 * rr[i + 1]))
            # grooves along each lock read as strands
            d[m] = su(d[m], e, 0.0045)
        if brows:
            for s in (-1, 1): d = np.minimum(d, su(cone(p, (s * .02, 1.629, .1075), (s * .046, 1.641, .1035), .0042, .0046), cone(p, (s * .046, 1.641, .1035), (s * .071, 1.633, .083), .0046, .0018), .004))
        return d
    return f
def torso(p, fat=1.0, grow=0.0):
    d = ell(p, (0, 1.265, -0.004), (0.172 * fat, 0.18, 0.112 * fat))
    d = su(d, ell(p, (0, 1.06, 0.0), (0.146 * fat, 0.16, 0.104 * fat)), 0.09)
    d = su(d, ell(p, (0, 0.94, 0), (0.15, 0.09, 0.108)), 0.07)
    for s in (-1, 1): d = su(d, ell(p, (s * 0.142, 1.366, -0.008), (0.062 * fat, 0.05 * fat, 0.058 * fat)), 0.07)
    return d - grow
def sleeves(p, r=(0.066, 0.054, 0.053, 0.043), end=UP + FO - 0.01):
    d = 1e9
    for s in (-1, 1):
        q = local_arm(p, s)
        a = su(cone(q, (0, .012, 0), (0, UP, 0), r[0] * .88, r[1]), cone(q, (0, UP, 0), (0, end, 0), r[2], r[3]), 0.03)
        d = np.minimum(d, a)
    return d
def folds(p, amp):
    """Creases gather at the elbows, waist and knees."""
    out = 0.0
    for s in (-1, 1):
        q = local_arm(p, s); y = q[:, 1]; near = np.exp(-((y - UP) / 0.085) ** 2) + .55 * np.exp(-((y - UP - FO + .05) / 0.05) ** 2) + .5 * np.exp(-((y - .06) / .06) ** 2)
        on = np.exp(-(np.hypot(q[:, 0], q[:, 2]) / 0.09) ** 4)
        out = out + near * on * np.sin(y * 150 + np.sin(q[:, 0] * 40 + q[:, 2] * 33) * 2.2)
    waist = np.exp(-((p[:, 1] - 1.0) / 0.075) ** 2)
    out = out + waist * np.sin(p[:, 1] * 135 + np.sin(p[:, 0] * 22) * 2 + p[:, 2] * 18)
    knee = np.exp(-((p[:, 1] - .49) / .08) ** 2) + np.exp(-((p[:, 1] - .15) / .06) ** 2) + .5 * np.exp(-((p[:, 1] - .82) / .06) ** 2)
    return amp * (out + knee * np.sin(p[:, 1] * 125 + np.sin(p[:, 0] * 45 + p[:, 2] * 30) * 2.4))
def legs(p, r=(0.082, 0.063, 0.06, 0.05), low=0.1):
    d = ell(p, (0, 0.915, -0.004), (0.15, 0.085, 0.112))
    for s in (-1, 1):
        a = su(cone(p, (s * 0.088, 0.87, 0), (s * 0.1, 0.49, 0.006), r[0], r[1]), cone(p, (s * 0.1, 0.49, 0.006), (s * 0.102, low, -0.008), r[2], r[3]), 0.03)
        d = su(d, a, 0.035)
    return d
def shoes(p):
    d = 1e9
    for s in (-1, 1):
        a = ell(p, (s * 0.106, 0.052, 0.045), (0.049, 0.046, 0.115)); a = su(a, ell(p, (s * 0.103, 0.085, -0.018), (0.047, 0.062, 0.055)), 0.04)
        d = np.minimum(d, np.maximum(a, 0.012 - p[:, 1]))
    return d
def soles(p):
    d = 1e9
    for s in (-1, 1): d = np.minimum(d, np.maximum(ell(p, (s * 0.107, 0.015, 0.04), (0.056, 0.03, 0.125)), np.maximum(-p[:, 1], p[:, 1] - .027)))
    return d

# ---------------------------------------------------------------- meshing
def build(name, parts):
    allf = [q["f"] for q in parts if q.get("ao", True)]
    out = dict(p=[], n=[], c=[], i=[], bi=[], bw=[], g=[]); base = 0
    for q in parts:
        lo, hi = np.array(q["box"][0], F), np.array(q["box"][1], F); h = q["res"]
        ax = [np.arange(lo[k], hi[k] + h, h, F) for k in range(3)]
        G = np.stack(np.meshgrid(*ax, indexing="ij"), -1).reshape(-1, 3)
        D = np.concatenate([q["f"](G[i:i + 400000]) for i in range(0, len(G), 400000)]).reshape([len(a) for a in ax])
        v, t, *_ = marching_cubes(D, 0, spacing=(h, h, h)); v = v.astype(F) + lo; t = t[:, ::-1]
        if len(t) > q["tris"]: v, t = fast_simplification.simplify(v, t.astype(np.int32), target_count=q["tris"], agg=3); v = v.astype(F)
        e = 0.0016; n = np.stack([q["f"](v + np.eye(3, dtype=F)[k] * e) - q["f"](v - np.eye(3, dtype=F)[k] * e) for k in range(3)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        # keep triangles facing outward
        fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); flip = (fn * n[t].mean(1)).sum(1) < 0; t[flip] = t[flip][:, ::-1]
        ao = np.ones(len(v), F)
        if q.get("ao", True):
            for s, w in ((0.012, .3), (0.03, .35), (0.065, .35)):
                x = v + n * s; m = np.min([f(x) for f in allf], 0); ao -= w * np.clip(1 - m / s, 0, 1)
        col = q["col"](v, n) if callable(q["col"]) else np.repeat(hexc(q["col"])[None], len(v), 0)
        col = np.clip(col, 0, 1) ** 2.2 * (0.28 + 0.72 * ao)[:, None] if q["g"] != 2 else col ** 2.2
        bi, bw = (np.tile(np.array([[BI[q["bone"]], 0, 0, 0]], np.uint8), (len(v), 1)), np.tile(V(1, 0, 0, 0)[None], (len(v), 1))) if "bone" in q else weights(v, q["w"])
        order = q["g"]; out["g"].append((order, len(t) * 3))
        out["p"].append(v); out["n"].append(n); out["c"].append(col ** (1 / 2.2)); out["i"].append(t + base); out["bi"].append(bi); out["bw"].append(bw); base += len(v)
        print(f"  {name}/{q['name']}: {len(v)} points, {len(t)} triangles")
    P = np.concatenate(out["p"]); lo, hi = P.min(0), P.max(0)
    # merge pieces that share a material
    gs = []; idx = []; start = 0
    for g in sorted({g for g, _ in out["g"]}):
        a = np.concatenate([t.reshape(-1) for t, (k, _) in zip(out["i"], out["g"]) if k == g]); gs.append([int(start), int(len(a)), int(g)]); idx.append(a); start += len(a)
    I = np.concatenate(idx).astype(np.uint32 if base > 65535 else np.uint16)
    bw = np.round(np.concatenate(out["bw"]) * 255).astype(int); bw[:, 0] += 255 - bw.sum(1)
    blobs = [np.round((P - lo) / (hi - lo) * 65535).astype(np.uint16), np.round(np.concatenate(out["n"]) * 127).astype(np.int8), np.round(np.clip(np.concatenate(out["c"]), 0, 1) * 255).astype(np.uint8), np.concatenate(out["bi"]), bw.astype(np.uint8), I]
    head = dict(count=int(base), index=int(len(I)), wide=bool(base > 65535), lo=[round(float(x), 5) for x in lo], hi=[round(float(x), 5) for x in hi], groups=gs, bones=[[n, p, [round(float(x), 5) for x in c]] for n, p, c in BONES])
    j = json.dumps(head, separators=(",", ":")).encode(); j += b" " * (-(len(j) + 4) % 4)
    os.makedirs(OUT, exist_ok=True); path = os.path.join(OUT, name + ".bin")
    raw = struct.pack("<I", len(j)) + j + b"".join(d + b"\0" * (-len(d) % 4) for d in (b.tobytes() for b in blobs))
    with open(path, "wb") as f: f.write(gzip.compress(raw, 9, mtime=0))
    print(name, base, "points", len(I) // 3, "triangles", os.path.getsize(path) // 1024, "KB")

# materials: 0 cloth, 1 skin, 2 glowing, 3 hair, 4 hard and shiny
HB = ((-0.2, 1.36, -0.21), (0.2, 1.84, 0.21)); BB = ((-0.62, 0.8, -0.26), (0.62, 1.52, 0.2)); LB = ((-0.26, 0.03, -0.17), (0.26, 1.03, 0.2)); NB = ((-0.68, 0.72, -0.12), (0.68, 1.06, 0.13))

def person(name, cfg):
    skin = hexc(cfg["skin"]); cloth = hexc(cfg["cloth"]); lip = hexc(cfg.get("lip", 0xb5604f)); glove = cfg.get("glove")
    def skin_col(p, n):
        c = np.repeat(skin[None], len(p), 0)
        blush = sum(np.exp(-(((p[:, 0] - s * .058) / .026) ** 2 + ((p[:, 1] - 1.557) / .02) ** 2)) for s in (-1, 1)) * (p[:, 2] > .04)
        c = mix(c, skin * V(1.05, .8, .76), blush * .28 + np.exp(-(((p[:, 1] - 1.562) / .014) ** 2 + (p[:, 0] / .016) ** 2)) * .2 * (p[:, 2] > .1))
        c = mix(c, lip, sm(-(((p[:, 0]) / .025) ** 2 + ((p[:, 1] - 1.5195) / .0105) ** 2), -1.2, -.6) * (p[:, 2] > .085) * cfg.get('lips', .45))
        for s in (-1, 1):  # lash line on the upper lid
            r = np.hypot((p[:, 0] - s * EX) / (.0305 * EYE), (p[:, 1] - 1.594) / (.0212 * EYE)); up = sm(p[:, 1], 1.597, 1.606)
            c = mix(c, V(.09, .05, .045), np.exp(-((r - 1.0) / .13) ** 2) * up * (p[:, 2] > .07))
        return c
    EYE = cfg.get('eye', 1.2)
    def neck_cut(p, d):
        return np.maximum(d, -ell(p, (0, 1.43, 0.045), (0.066, 0.085, 0.085))) if cfg.get("hood") else np.maximum(d, -ell(p, (0, 1.45, 0.0), (0.075, 0.05, 0.075)))
    def top(p):
        d = su(torso(p, 1, 0.012), sleeves(p), 0.045)
        if cfg.get("hood"):
            h = torus(rot(p, 0, -0.42, (0, 1.43, -0.045)), (0, 0, 0), 0.092, 0.034, 1, (1, 1, .95)); d = su(d, h, 0.03)
            d = su(d, ell(p, (0, 1.375, -0.125), (0.098, 0.082, 0.05)), 0.035)
            d = su(d, ell(p, (0, 1.05, 0.1), (0.1, 0.05, 0.022)), 0.02)
        d = np.maximum(d, 0.905 - p[:, 1]); d = neck_cut(p, d)
        # ribbed hem and cuffs
        d = d - .006 * np.exp(-((p[:, 1] - .925) / .02) ** 2)
        return d + folds(p, 0.0042)
    def top_col(p, n):
        c = np.repeat(cloth[None], len(p), 0) * (1 + .1 * noise(p, 30)[:, None])
        c = mix(c, cloth * 1.7 + .02, np.exp(-((p[:, 0] / .004) ** 2)) * (p[:, 2] > .05) * (p[:, 1] < 1.36) * .8)
        return c
    parts = [
        dict(name="head", f=lambda p: face(p, 0, EYE), box=HB, res=.0042, tris=11000, col=skin_col, g=1, bone="head"),
        dict(name="hair", f=hair(cfg["hair"], cfg.get("seed", 3), True), box=((-.25, 1.25 if cfg["hair"] == "long" else 1.45, -.27), (.25, 1.9, .24)), res=.0046, tris=cfg.get("hairn", 17000), g=3, bone="head",
             col=lambda p, n: hexc(cfg["hairc"])[None] * (0.72 + .5 * sm(p[:, 1], 1.55, 1.8) + .22 * noise(p, 260, 4))[:, None]),
        dict(name="top", f=top, box=BB, res=.0082, tris=11000, col=top_col, g=0, w=UPPER),
        dict(name="legs", f=lambda p: np.maximum(legs(p) + folds(p, .004), p[:, 1] - .965), box=LB, res=.0085, tris=5500, col=lambda p, n: hexc(cfg["pants"])[None] * (1 + .12 * noise(p, 45))[:, None], g=0, w=LEGS),
    ]
    def hand_col(p, n):
        c = np.repeat(skin[None], len(p), 0)
        if glove: 
            y = np.where(p[:, 0] < 0, local_arm(p, -1)[:, 1], local_arm(p, 1)[:, 1]); c = mix(c, hexc(glove), sm(-y, -(UP + FO + .112), -(UP + FO + .104)))
        return c
    parts.append(dict(name="hands", f=hand, box=NB, res=.0046, tris=6500, col=hand_col, g=1, w=["foreL", "handL", "foreR", "handR"]))
    parts.append(dict(name="shoes", f=shoes, box=((-.2, 0, -.1), (.2, .16, .19)), res=.005, tris=2600, col=cfg["shoe"], g=0, w=["footL", "footR"]))
    parts.append(dict(name="soles", f=soles, box=((-.2, -.01, -.11), (.2, .04, .19)), res=.005, tris=1400, col=0xe8ecf4, g=0, w=["footL", "footR"], ao=False))
    if cfg.get("hood"):
        parts.append(dict(name="tee", f=lambda p: np.maximum(torso(p, .97, .002), -ell(p, (0, 1.47, 0.02), (0.066, 0.06, 0.07))), box=((-.13, 1.2, -.05), (.13, 1.46, .14)), res=.006, tris=1600, col=0xc9d3e2, g=0, w=["body"]))
    if cfg.get("gear"):
        def pack(p):
            d = box(p, (0, 1.2, -0.185), (0.135, 0.185, 0.07), 0.05); d = su(d, box(p, (0, 1.13, -0.262), (0.1, 0.09, 0.022), 0.02), .012)
            d = ss(d, torus(p, (0, 1.2, -0.19), 0.2, 0.0035, 1, (.72, 1, .4)), .004)
            for s in (-1, 1):
                pts = [(s * .085, 1.36, -.15), (s * .1, 1.435, -.05), (s * .108, 1.40, .06), (s * .112, 1.28, .112), (s * .128, 1.13, .09), (s * .15, 1.06, -.03), (s * .11, 1.05, -.14)]
                for a, b in zip(pts, pts[1:]): d = np.minimum(d, cone(p, a, b, .0165))
            return d
        parts.append(dict(name="pack", f=pack, box=((-.2, .98, -.3), (.2, 1.47, .15)), res=.0065, tris=6000, col=lambda p, n: hexc(0x20242f)[None] * (1 + .15 * noise(p, 50))[:, None], g=0, w=["body"]))
        def phones(p):
            q = rot(p, 0, 0.3, (0, 1.425, .015)); d = torus(q, (0, 0, 0), .088, .0115, 1, (1, 1, 1.05)); d = np.maximum(d, q[:, 2] - .035)
            for s in (-1, 1):
                c = (s * .083, 1.392, .068); r = rot(p, 1, s * .75, c); d = np.minimum(d, np.maximum(np.hypot(r[:, 1], r[:, 0]) - .042, np.abs(r[:, 2]) - .02) - .006)
            return d
        parts.append(dict(name="phones", f=phones, box=((-.16, 1.32, -.12), (.16, 1.5, .15)), res=.005, tris=4200, col=0x14161f, g=4, bone="body"))
        def glow(p):
            d = np.full(len(p), 9., F)
            for s in (-1, 1):
                c = (s * .083, 1.392, .068); r = rot(p, 1, s * .75, c); d = np.minimum(d, np.hypot(np.hypot(r[:, 0], r[:, 1]) - .031, r[:, 2] - .027) - .0036)
                d = np.minimum(d, cone(p, (s * .042, 1.335, .121), (s * .05, 1.18, .13), .0036))
                a = local_arm(p, s); 
            a = local_arm(p, -1); d = np.minimum(d, box(a, (.045, UP + FO - .022, 0), (.0035, .012, .012), .002))
            return d
        parts.append(dict(name="glow", f=glow, box=((-.66, .86, -.05), (.17, 1.45, .17)), res=.0035, tris=2600, col=0x35e6ff, g=2, w=["body", "foreL"], ao=False))
        parts.append(dict(name="watch", f=lambda p: np.minimum(torus(local_arm(p, -1), (0, UP + FO - .022, 0), .041, .009, 1), box(local_arm(p, -1), (.042, UP + FO - .022, 0), (.006, .017, .017), .004)), box=((-.56, .9, -.07), (-.4, 1.05, .07)), res=.004, tris=1500, col=0x11131b, g=4, bone="foreL"))
    build(name, parts)

def zombie(name, cfg):
    fat = cfg.get("fat", .9); skin = hexc(cfg["skin"]); cloth = hexc(cfg["cloth"]); sd = cfg["seed"]
    def flesh(p):
        a = tuple(x * cfg.get("arm", .8) for x in (0.06, 0.044, 0.045, 0.032))
        d = su(torso(p, fat, -.012), sleeves(p, a, UP + FO), .04)
        ribs = np.exp(-((p[:, 1] - 1.24) / .085) ** 2) * (np.abs(p[:, 0]) > .018) * (p[:, 2] > 0) * cfg.get("ribs", 1)
        d = d + ribs * .0055 * np.sin(p[:, 1] * 165 + np.abs(p[:, 0]) * 40)
        d = ss(d, ell(p, (0, 1.09, .125 * fat), (.075, .06, .04)), .05) if cfg.get("ribs", 1) else d
        return d + .003 * noise(p, 55, sd)
    def mottled(p, n):
        c = np.repeat(skin[None], len(p), 0); c = mix(c, skin * V(.62, .5, .52), sm(noise(p, 32, sd), .05, .6)); c = mix(c, skin * V(1.25, 1.2, 1.05), sm(noise(p, 60, sd + 1), .3, .8) * .5)
        for s in (-1, 1): c = mix(c, V(.05, .03, .04), sm(-(((p[:, 0] - s * .0405) / .034) ** 2 + ((p[:, 1] - 1.6) / .028) ** 2), -1.1, -.3) * (p[:, 2] > .055))
        c = mix(c, V(.14, .03, .035), sm(-((p[:, 0] / .036) ** 2 + ((p[:, 1] - 1.508) / .034) ** 2), -1.1, -.5) * (p[:, 2] > .05))
        return c
    def shirt(p):
        d = su(torso(p, fat, .006), sleeves(p, tuple(x * max(1, fat) for x in (.066, .06, .06, .06)), .17), .045)
        d = np.maximum(d, -(torso(p, fat, -.004)))
        hem = .95 + .05 * noise(p * V(1, .1, 1), 60, sd); d = np.maximum(d, hem - p[:, 1])
        for s in (-1, 1): y = local_arm(p, s)[:, 1]; d = np.where(p[:, 0] * s > .2, np.maximum(d, y - .14 - .03 * noise(p, 60, sd + 2)), d)
        hole = noise(p, 17, sd + 3) + .55 * np.exp(-(((p[:, 0] - .05) / .07) ** 2 + ((p[:, 1] - 1.2) / .09) ** 2)) * (p[:, 2] > 0) * 1.5
        d = np.maximum(d, (hole - .5) * .035); d = np.maximum(d, -ell(p, (0, 1.46, .02), (.085, .075, .085)))
        return d + folds(p, .003)
    def jeans(p):
        d = legs(p, (.078, .058, .058, .056), .12) + folds(p, .004); d = np.maximum(d, p[:, 1] - .955)
        return np.maximum(d, np.where(p[:, 0] > 0, .2 + .06 * noise(p, 45, sd), .1) - p[:, 1])
    grime = lambda base: (lambda p, n: mix(np.repeat(base[None], len(p), 0) * (1 + .18 * noise(p, 30, sd))[:, None], base * .35, sm(noise(p, 14, sd + 5), .1, .7) * .8))
    parts = [
        dict(name="head", f=lambda p: face(p, 1) + .0022 * noise(p, 90, sd), box=((-.17, 1.36, -.18), (.17, 1.79, .17)), res=.0052, tris=6500, col=mottled, g=1, bone="head"),
        dict(name="flesh", f=flesh, box=BB, res=.0098, tris=4500, col=mottled, g=1, w=UPPER),
        dict(name="hands", f=lambda p: hand(p, .8, max(.9, fat)), box=((-.72, .66, -.12), (.72, 1.06, .13)), res=.0062, tris=3600, col=mottled, g=1, w=["foreL", "handL", "foreR", "handR"]),
        dict(name="shirt", f=shirt, box=BB, res=.0085, tris=6000, col=grime(cloth), g=0, w=UPPER),
        dict(name="jeans", f=jeans, box=LB, res=.0095, tris=4500, col=grime(hexc(cfg["pants"])), g=0, w=LEGS),
        dict(name="shin", f=lambda p: np.maximum(legs(p, (.05, .04, .043, .032), .09), p[:, 1] - .35), box=((-.2, .05, -.1), (.2, .4, .1)), res=.009, tris=900, col=mottled, g=1, w=["shinL", "shinR"]),
        dict(name="feet", f=shoes, box=((-.2, 0, -.1), (.2, .16, .19)), res=.0075, tris=1200, col=lambda p, n: skin[None] * .55 * np.ones((len(p), 1), F), g=1, w=["footL", "footR"]),
        dict(name="teeth", f=teeth, box=((-.04, 1.46, .07), (.04, 1.55, .115)), res=.0024, tris=900, col=0xcdbf96, g=4, bone="head", ao=False),
        dict(name="eyes", f=lambda p: np.minimum(ell(p, (-EX, 1.598, .092), (.0165, .0135, .013)), ell(p, (EX, 1.598, .092), (.0165, .0135, .013))), box=((-.06, 1.58, .07), (.06, 1.62, .115)), res=.0028, tris=500, col=0xff6a1f, g=2, bone="head", ao=False),
    ]
    if cfg.get("hair"): parts.append(dict(name="hair", f=hair("thin", sd), box=((-.22, 1.38, -.24), (.22, 1.86, .2)), res=.005, tris=3500, col=0x2a211f, g=3, bone="head"))
    build(name, parts)

def yeti(name="yeti"):
    fur = lambda p, a=.016: a * noise(p * V(1, .42, 1), 75, 4) + a * .6 * noise(p * V(1, .5, 1), 150, 5)
    white = lambda p, n: mix(np.repeat(hexc(0xdfeaf5)[None], len(p), 0), hexc(0x8ba6c4), sm(noise(p * V(1, .42, 1), 75, 4), -.1, .6))
    def body(p): return su(su(torso(p, 1.42, .02), sleeves(p, (.115, .098, .1, .088), UP + FO + .03), .07), ell(p, (0, 1.4, -.07), (.2, .12, .14)), .08) + fur(p)
    def horns(p):
        d = np.full(len(p), 9., F)
        for s in (-1, 1): d = np.minimum(d, su(cone(p, (s * .085, 1.7, 0), (s * .16, 1.75, .01), .026, .021), cone(p, (s * .16, 1.75, .01), (s * .175, 1.85, .05), .021, .004), .015))
        return d
    def head_col(p, n):
        blue = np.repeat(hexc(0x6d86a3)[None], len(p), 0); blue = mix(blue, V(.03, .04, .08), sm(-((p[:, 0] / .036) ** 2 + ((p[:, 1] - 1.508) / .034) ** 2), -1.1, -.5) * (p[:, 2] > .05)); return blue
    def mane(p):
        d = ell(p, (0, 1.63, -.05), (.145, .165, .15)); d = su(d, ell(p, (0, 1.44, .06), (.085, .085, .06)), .05); return ss(d, ell(p, (0, 1.58, .13), (.088, .095, .11)), .03) + fur(p, .012)
    build(name, [
        dict(name="head", f=lambda p: face(p, 1), box=((-.17, 1.36, -.18), (.17, 1.79, .17)), res=.0055, tris=6000, col=head_col, g=1, bone="head"),
        dict(name="mane", f=mane, box=((-.22, 1.3, -.26), (.22, 1.85, .18)), res=.007, tris=6000, col=white, g=0, bone="head"),
        dict(name="body", f=body, box=((-.72, .75, -.3), (.72, 1.6, .26)), res=.0095, tris=13000, col=white, g=0, w=UPPER),
        dict(name="legs", f=lambda p: legs(p, (.125, .1, .1, .09), .09) + fur(p), box=((-.3, .02, -.22), (.3, 1.05, .22)), res=.0095, tris=7000, col=white, g=0, w=LEGS),
        dict(name="hands", f=lambda p: hand(p, 1, 1.5), box=((-.76, .62, -.14), (.76, 1.06, .15)), res=.0065, tris=4000, col=0x5b6f8a, g=1, w=["foreL", "handL", "foreR", "handR"]),
        dict(name="feet", f=shoes, box=((-.2, 0, -.1), (.2, .16, .19)), res=.0075, tris=1200, col=0x5b6f8a, g=1, w=["footL", "footR"]),
        dict(name="horns", f=horns, box=((-.22, 1.66, -.05), (.22, 1.88, .09)), res=.005, tris=1200, col=0x3a3430, g=4, bone="head"),
        dict(name="teeth", f=teeth, box=((-.04, 1.46, .07), (.04, 1.55, .115)), res=.0024, tris=900, col=0xf2ead2, g=4, bone="head", ao=False),
        dict(name="eyes", f=lambda p: np.minimum(ell(p, (-EX, 1.598, .092), (.0165, .0135, .013)), ell(p, (EX, 1.598, .092), (.0165, .0135, .013))), box=((-.06, 1.58, .07), (.06, 1.62, .115)), res=.0028, tris=500, col=0x3ad8ff, g=2, bone="head", ao=False),
    ])

def snake(name="snake"):
    """Rigid head pieces: 0 upper head, 1 lower jaw. The body is made in the game."""
    def up(p):
        d = ell(p, (0, .05, .1), (.2, .115, .34)); d = su(d, ell(p, (0, .02, -.16), (.23, .13, .2)), .12); d = su(d, ell(p, (0, .04, .36), (.12, .085, .13)), .08)
        for s in (-1, 1):
            d = su(d, cone(p, (s * .11, .135, .02), (s * .1, .115, .24), .035, .02), .05); d = ss(d, ell(p, (s * .165, .1, .15), (.04, .035, .05)), .02); d = ss(d, ell(p, (s * .045, .075, .47), (.012, .012, .02)), .01)
        d = np.maximum(d, -.012 + -p[:, 1] - .02 * np.cos(p[:, 2] * 6)); d = ss(d, ell(p, (0, -.03, .16), (.13, .05, .28)), .03)
        sc = np.sin(p[:, 0] * 95 + p[:, 2] * 95) * np.sin(p[:, 0] * 95 - p[:, 2] * 95); return d - .004 * sc * (p[:, 1] > .03)
    def low(p):
        d = ell(p, (0, .0, .08), (.17, .06, .33)); d = su(d, ell(p, (0, 0, -.15), (.19, .08, .16)), .08); d = np.maximum(d, p[:, 1] - .012); return ss(d, ell(p, (0, .03, .12), (.115, .045, .28)), .02)
    def fangs(p):
        d = np.full(len(p), 9., F)
        for s in (-1, 1): d = np.minimum(d, su(cone(p, (s * .072, -.0, .37), (s * .07, -.09, .385), .017, .012), cone(p, (s * .07, -.09, .385), (s * .068, -.16, .35), .012, .002), .01))
        return d
    G = [0x4d6b2a, 0x9aa24a]
    def col(p, n):
        c = np.repeat(hexc(0x55702c)[None], len(p), 0); c = mix(c, hexc(0x1d2412), sm(noise(p, 16, 9), .0, .3)); c = mix(c, hexc(0xd8c98a), sm(-p[:, 1], -.02, .02)); return c * (1 + .25 * (np.sin(p[:, 0] * 95 + p[:, 2] * 95) * np.sin(p[:, 0] * 95 - p[:, 2] * 95))[:, None])
    global BONES, BI
    keep = BONES, BI; BONES = [("top", -1, (0, 0, 0)), ("jaw", 0, (0, 0, -.2))]; BI = {"top": 0, "jaw": 1}
    build(name, [dict(name="upper", f=up, box=((-.3, -.1, -.42), (.3, .24, .54)), res=.011, tris=9000, col=col, g=1, bone="top"), dict(name="lower", f=low, box=((-.25, -.12, -.36), (.25, .05, .46)), res=.011, tris=4000, col=lambda p, n: mix(np.repeat(hexc(0xd8c98a)[None], len(p), 0), hexc(0x8a2b35), sm(n[:, 1], .2, .8)), g=1, bone="jaw", ao=False),
        dict(name="fangs", f=fangs, box=((-.12, -.2, .3), (.12, .04, .42)), res=.006, tris=900, col=0xf6edd0, g=4, bone="top", ao=False),
        dict(name="eyes", f=lambda p: np.minimum(ell(p, (-.158, .1, .15), (.026, .026, .032)), ell(p, (.158, .1, .15), (.026, .026, .032))), box=((-.2, .06, .1), (.2, .14, .2)), res=.006, tris=600, col=0xffd21f, g=2, bone="top", ao=False)])
    BONES, BI = keep

JOBS = {
    "hero": lambda: person("hero", dict(skin=0xe0a27a, cloth=0x1a2238, pants=0x232a3a, hairc=0x4a2d1e, hair="messy", shoe=0x181c28, glove=0x14161f, hood=True, gear=True)),
    "victim": lambda: person("victim", dict(skin=0xc98a62, cloth=0xe0a021, pants=0x33506e, hairc=0x1f1716, hair="long", shoe=0xb8453a, lip=0xb84a4e, seed=5, eye=1.24, lips=.75, hairn=8000)),
    "zombie": lambda: zombie("zombie", dict(skin=0x8c8476, cloth=0x5b4a3e, pants=0x39404e, seed=2, hair=True)),
    "brute": lambda: zombie("brute", dict(skin=0x7d8a78, cloth=0x3d3438, pants=0x2f3038, seed=8, fat=1.32, arm=1.5, ribs=0)),
    "snake": snake,
    "yeti": yeti,
}
if __name__ == "__main__":
    for j in sys.argv[1:] or JOBS: JOBS[j]()
