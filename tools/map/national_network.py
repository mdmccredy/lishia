#!/usr/bin/env python3
"""Lishia national map layer: autorodas, national and regional roads, the Rivo Arrena and
other rivers, mountains and forests, and street networks for every city.

Re-runnable. It starts from the clean traced base (tools/map/base_data.js, the outline,
neighbors and cities with no roads) and writes map/data.js. Same seed = same map.

Units: 7.5 map units = 1 km.
Usage: python3 tools/map/national_network.py
"""
import bisect
import json
import math
import pathlib
import random
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
BASE = ROOT / "tools" / "map" / "base_data.js"
OUT = ROOT / "map" / "data.js"
KM = 7.5
rng = random.Random(2026)

# ---------------------------------------------------------------- canon names
RIVER = ("Arrena River", "Rivo Arrena")   # canon 12/18/2026
BAY = ("Gascua Bay", "Baia de Gascua")    # canon 12/18/2026


# ---------------------------------------------------------------- basics
def load():
    src = BASE.read_text(encoding="utf-8")
    a, b = src.index("{"), src.rindex("}") + 1
    return src, a, b, json.loads(src[a:b])


def polys(d):
    out, cur = [], []
    for cmd, x, y in re.findall(r"([MLZ]?)\s*(-?[\d.]+)[ ,](-?[\d.]+)", d):
        if cmd == "M" and cur:
            out.append(cur)
            cur = []
        cur.append((float(x), float(y)))
    if cur:
        out.append(cur)
    return out


class Land:
    """Point-in-polygon with a row index so millions of tests stay fast."""

    def __init__(self, poly, cell=40.0):
        self.edges = [(poly[i], poly[i - 1]) for i in range(len(poly))]
        ys = [p[1] for p in poly]
        self.y0, self.cell = min(ys), cell
        self.rows = {}
        for e in self.edges:
            lo, hi = sorted((e[0][1], e[1][1]))
            for r in range(int((lo - self.y0) // cell), int((hi - self.y0) // cell) + 1):
                self.rows.setdefault(r, []).append(e)

    def inside(self, x, y):
        ins = False
        for a, b in self.rows.get(int((y - self.y0) // self.cell), ()):
            if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]:
                ins = not ins
        return ins


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def length(p):
    return sum(dist(p[i - 1], p[i]) for i in range(1, len(p)))


def catmull(pts, step):
    """Smooth curve through pts, sampled about every `step` units."""
    out = []
    P = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        n = max(2, int(dist(p1, p2) / step))
        for k in range(n):
            s = k / n
            s2, s3 = s * s, s * s * s
            out.append(tuple(0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3) for j in (0, 1)))
    out.append(tuple(pts[-1]))
    return out


class Noise:
    """Smooth, irregular 1-D value noise (not a sine wave): random values on a lattice,
    smoothstep-blended, summed over octaves. Each octave is (amplitude, wavelength)."""

    def __init__(self, octaves, seed):
        r = random.Random(seed)
        self.o = [(amp, wl, [r.uniform(-1, 1) for _ in range(4096)], r.uniform(0, 1000)) for amp, wl in octaves]

    def __call__(self, d):
        v = 0.0
        for amp, wl, tab, sh in self.o:
            x = d / wl + sh
            i = math.floor(x)
            f = x - i
            f = f * f * (3 - 2 * f)
            a, b = tab[i % 4096], tab[(i + 1) % 4096]
            v += amp * (a + (b - a) * f)
        return v


class Loop:
    """Periodic noise around a closed loop (no seam where it starts and ends)."""

    def __init__(self, amp, seed, kmax=9):
        r = random.Random(seed)
        self.t = [(amp * r.uniform(0.3, 1) / k ** 0.9, k, r.uniform(0, 2 * math.pi)) for k in range(2, kmax)]

    def __call__(self, t):
        return sum(a * math.sin(k * t + ph) for a, k, ph in self.t)


def wiggle(path, octaves, seed, taper=1.0, keep=()):
    """Offset a dense path sideways with smooth noise; zero at the ends and at `keep` points."""
    nz = Noise([(a * KM, wl * KM) for a, wl in octaves], seed)   # octaves in km
    out, d = [], 0.0
    L = length(path) or 1
    keepd = []
    acc = 0.0
    for i, p in enumerate(path):
        if i:
            acc += dist(path[i - 1], p)
        if any(dist(p, k) < 1.0 for k in keep):
            keepd.append(acc)
    for i, p in enumerate(path):
        if i:
            d += dist(path[i - 1], p)
        a = path[max(0, i - 1)]
        b = path[min(len(path) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        t = min(d, L - d) / (taper * KM * 4)
        f = min(1.0, t)
        for kd in keepd:
            f = min(f, abs(d - kd) / (taper * KM * 3))
        off = nz(d) * f
        out.append((p[0] + nx * off, p[1] + ny * off))
    return out


def simplify(p, tol):
    """Douglas-Peucker."""
    if len(p) < 3:
        return p
    keep = [False] * len(p)
    keep[0] = keep[-1] = True
    stack = [(0, len(p) - 1)]
    while stack:
        i, j = stack.pop()
        a, b = p[i], p[j]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1e-9
        best, bi = 0, -1
        for k in range(i + 1, j):
            d = abs(dy * (p[k][0] - a[0]) - dx * (p[k][1] - a[1])) / L
            if d > best:
                best, bi = d, k
        if best > tol:
            keep[bi] = True
            stack += [(i, bi), (bi, j)]
    return [q for q, k in zip(p, keep) if k]


def r1(p):
    return [round(p[0], 2), round(p[1], 2)]


def rp(path, tol=0.08):
    if len(path) > 4 and dist(path[0], path[-1]) < 1e-6:      # closed loop: simplify each half
        h = len(path) // 2
        a, b = simplify(path[:h + 1], tol), simplify(path[h:], tol)
        return [r1(q) for q in a[:-1] + b]
    return [r1(q) for q in simplify(path, tol)]


# ---------------------------------------------------------------- terrain
RANGES = [  # (polyline of the crest, half-width units, peak height m)
    ([(17180, 31620), (17420, 31800), (17640, 32000), (17800, 32250), (17930, 32520)], 120, 1850),   # main range NE-E
    ([(16300, 33600), (16700, 33560), (17100, 33500), (17450, 33430)], 70, 1250),                      # southern foothills
]


def seg_dist(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy or 1)))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def elevation(p):
    e = 40 + 30 * math.sin(p[0] / 300) * math.cos(p[1] / 260)
    for crest, hw, h in RANGES:
        d = min(seg_dist(p, crest[i], crest[i + 1]) for i in range(len(crest) - 1))
        if d < hw * 2.2:
            e = max(e, h * math.exp(-(d / hw) ** 2) * (0.75 + 0.25 * math.sin(p[0] / 37 + p[1] / 53)))
    return e


# ---------------------------------------------------------------- rivers
def river_halfwidth(f):
    """Rivo Arrena half-width in units along its length (f = 0 source, 1 mouth)."""
    w = 0.02 + 0.09 * f          # 40 m at the source to ~200 m wide below Jagrèce
    if f > 0.82:                 # estuary flares to ~6 km at the mouth
        w += 3.0 * ((f - 0.82) / 0.18) ** 2.2
    return w * KM


def ribbon(center, hw_fn):
    left, right = [], []
    n = len(center)
    for i, p in enumerate(center):
        a = center[max(0, i - 1)]
        b = center[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        w = hw_fn(i / (n - 1))
        left.append((p[0] + nx * w, p[1] + ny * w))
        right.append((p[0] - nx * w, p[1] - ny * w))
    return left + right[::-1]


class SegIndex:
    """Grid of polyline segments for fast distance-to-line tests."""

    def __init__(self, cell=8.0):
        self.cell, self.g = cell, {}

    def add(self, path, w_fn=None):
        n = len(path)
        for i in range(1, n):
            a, b = path[i - 1], path[i]
            w = w_fn(i / (n - 1)) if w_fn else 0
            x0, x1 = sorted((a[0], b[0]))
            y0, y1 = sorted((a[1], b[1]))
            for gx in range(int((x0 - w) // self.cell), int((x1 + w) // self.cell) + 1):
                for gy in range(int((y0 - w) // self.cell), int((y1 + w) // self.cell) + 1):
                    self.g.setdefault((gx, gy), []).append((a, b, w))

    def hit(self, p, pad=0.0):
        for a, b, w in self.g.get((int(p[0] // self.cell), int(p[1] // self.cell)), ()):
            if seg_dist(p, a, b) < w + pad:
                return True
        return False


# ---------------------------------------------------------------- roads
def road(wps, octaves, seed, step=0.8, land=None, tries=4):
    base = catmull(wps, step)
    amp = 1.0
    for _ in range(tries):
        oc = [(a * amp, wl) for a, wl in octaves]
        p = wiggle(base, oc, seed, keep=wps[1:-1])
        if land is None or all(land.inside(*q) for q in p[2:-2]):
            return p
        amp *= 0.5
    return base


def main():
    src, S0, S1, M = load()
    land_poly = polys(M["state"])[0]
    land = Land(land_poly)
    T = {k: tuple(v) for k, v in M["towns"].items()}
    report = []

    # ---------------- terrain: peaks and forests [Claude's choice]
    peaks = []
    for crest, hw, h in RANGES:
        c = catmull(crest, 30)
        for i in range(3, len(c) - 2, 7):
            p = (c[i][0] + rng.uniform(-25, 25), c[i][1] + rng.uniform(-25, 25))
            if land.inside(*p):
                peaks.append({"x": round(p[0], 1), "y": round(p[1], 1), "n": "", "e": int(round(elevation(p), -1))})
    M["peaks"] = peaks

    def blob(cx, cy, r, seed):
        nz = Noise([(0.25, 1.3), (0.1, 0.45)], seed)
        pts = []
        for k in range(48):
            t = k / 48 * 2 * math.pi
            rr = r * (1 + nz(t * 3))
            pts.append((cx + rr * math.cos(t), cy + rr * math.sin(t)))
        return pts

    forests = []
    for crest, hw, h in RANGES:                                   # forested slopes
        for p in catmull(crest, 45)[::2]:
            for _ in range(2):
                q = (p[0] + rng.uniform(-hw, hw), p[1] + rng.uniform(-hw, hw))
                if land.inside(*q):
                    forests.append(blob(q[0], q[1], rng.uniform(25, 60), rng.random()))
    for _ in range(26):                                           # Landasa pine forest, sandy southeast
        q = (rng.uniform(16900, 17600), rng.uniform(32800, 33350))
        if land.inside(*q):
            forests.append(blob(q[0], q[1], rng.uniform(35, 80), rng.random()))
    for _ in range(40):                                           # scattered woods
        q = (rng.uniform(15400, 18200), rng.uniform(30700, 34000))
        if land.inside(*q) and min(dist(q, t) for t in T.values()) > 60:
            forests.append(blob(q[0], q[1], rng.uniform(10, 28), rng.random()))
    M["forest_land"] = "".join("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in f) + "Z" for f in forests)

    # ---------------- Rivo Arrena (Seine-like) + tributaries + coastal rivers
    J, O = T["Jagrèce"], T["Ôregua"]
    arr_w = [(17640, 32040), (17470, 32170), (17260, 32250), (17050, 32330), J, (16700, 32300),
             (16560, 32210), (16420, 32170), (16260, 32230), (16130, 32150), (16010, 32080), O, (15726, 32008)]
    base = catmull(arr_w, 0.25)
    L = length(base)
    nz1, nz2, nz3 = Noise([(1, 1)], 11), Noise([(1, 1)], 12), Noise([(1, 1)], 13)
    arr, d = [], 0.0
    for i, p in enumerate(base):
        if i:
            d += dist(base[i - 1], p)
        f = d / L
        q0 = base[max(0, i - 1)]
        q1 = base[min(len(base) - 1, i + 1)]
        dx, dy = q1[0] - q0[0], q1[1] - q0[1]
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        # big Seine loops in the lowlands, tight wiggles everywhere, calm in the estuary
        big = 0 if f < 0.33 else 38 * math.sin(min(1, (f - 0.33) / 0.1) * math.pi / 2) * (1 if f < 0.8 else max(0, (0.9 - f) / 0.1))
        off = big * math.sin(d / 120 * 2 * math.pi) + 9 * nz1(d / (2.5 * KM)) + 2.0 * nz2(d / (0.7 * KM)) + 0.25 * nz3(d / (0.25 * KM))
        if dist(p, J) < 25:
            off *= dist(p, J) / 25
        arr.append((p[0] + nx * off, p[1] + ny * off))
    arr[-1] = base[-1]
    rivers = []

    # islands in Jagrèce (like Île de la Cité and Île Saint-Louis): widen the river around them
    ji = min(range(len(arr)), key=lambda i: dist(arr[i], J))
    isl_at = [ji + 4, ji + 13]
    na = len(arr)

    def arr_hw(f):
        i = f * (na - 1)
        w = river_halfwidth(f)
        for c in isl_at:
            if abs(i - c) < 5:
                w += 1.1 * math.cos((i - c) / 5 * math.pi / 2)
        return w

    islands = []
    for c, ln, wd in [(isl_at[0], 4, 0.55), (isl_at[1], 3, 0.4)]:
        seg = arr[c - ln:c + ln + 1]
        islands.append([r1(p) for p in ribbon(seg, lambda f: wd * math.sin(max(0.05, min(0.95, f)) * math.pi) ** 0.6)])
    rivers.append({"n": RIVER[0], "p": rp(arr, 0.05), "poly": rp(ribbon(arr, arr_hw), 0.04), "islands": islands, "w": 2.6})

    widx = SegIndex(10)          # water index used to keep streets out of rivers
    widx.add(arr, arr_hw)

    def tributary(wps, seed, hw0, hw1, name=""):
        c = catmull(wps, 0.5)
        c = wiggle(c, [(1.6, 5), (0.5, 1.5), (0.12, 0.4), (0.03, 0.12)], seed)
        c[-1] = wps[-1]
        if not all(land.inside(*q) for q in c[1:-2]):
            report.append(("river off land", name or seed))
        hw = lambda f: (hw0 + (hw1 - hw0) * f) * KM
        rivers.append({"n": name, "p": rp(c, 0.05), "poly": rp(ribbon(c, hw), 0.04), "islands": [], "w": 1.6})
        widx.add(c, hw)

    def on_arr(fr):
        return arr[int(fr * (len(arr) - 1))]

    tributary([(17350, 31760), (17150, 31950), (16990, 32150), on_arr(0.37)], 21, 0.01, 0.04)   # from the northern range
    tributary([(17860, 32600), (17600, 32520), (17400, 32420), on_arr(0.17)], 22, 0.01, 0.035)  # from the eastern range
    tributary([(16900, 33350), (16800, 33000), (16700, 32650), on_arr(0.5)], 23, 0.01, 0.045)   # from the south
    tributary([(16500, 31500), (16420, 31800), (16300, 32050), on_arr(0.64)], 24, 0.01, 0.035)  # from the north
    # coastal rivers (unnamed until Max names them)
    tributary([(16600, 31000), (16400, 31150), (16180, 31240), (16050, 31310)], 31, 0.01, 0.05)
    tributary([(16500, 32700), (16200, 32640), (15900, 32540), (15650, 32470)], 32, 0.01, 0.06)
    tributary([(16300, 33350), (16000, 33250), (15700, 33230), (15420, 33205)], 33, 0.01, 0.06)
    tributary([(17000, 31600), (17100, 31450), (17180, 31330)], 34, 0.01, 0.04)
    M["rivers"] = rivers

    # ---------------- autorodas [Claude's choice routes]
    A, P, B = T["Aléscheva"], T["Pradéce"], T["Baratoja"]
    Mv, Mr, D, Pr, S, R = T["Malanuéva"], T["Marréca"], T["Daucert"], T["Pradaise"], T["Sauvréce"], T["Rimausa"]
    FWY = [(1.6, 18), (0.5, 6), (0.08, 1.6)]
    auto = [
        ("A1", "Jagrèce – Pradéce – Aléscheva", [J, (16790, 32080), P, (16450, 31240), A]),
        ("A2", "Jagrèce – Ôregua, along the Arrena", [J, (16560, 32470), (16250, 32340), (16000, 32170), O]),
        ("A3", "Jagrèce – Daucert – French border", [J, (17150, 32400), D, (17800, 32500), (18189, 32731)]),
        ("A4", "Jagrèce – Rimausa – Spanish border", [J, (16660, 32590), R, (16470, 33280), (16715, 33793)]),
        ("A5", "Atlantic coast: Aléscheva – Baratoja – Ôregua – Malanuéva – Marréca",
         [A, (16290, 30860), (16230, 31100), (16170, 31330), B, (15950, 31700), O, (15700, 32250), Mv, (15560, 32800), Mr]),
        ("A6", "Pradaise – Daucert – Sauvréce – Spanish border",
         [Pr, (17330, 31760), D, (17400, 32870), S, (17215, 33690)]),
    ]
    roads, shields, exits = [], [], []
    for i, (num, desc, wps) in enumerate(auto):
        # autorodas start at the ring road, not the city center
        w = list(wps)
        if w[0] == J:
            ang = math.atan2(w[1][1] - J[1], w[1][0] - J[0])
            w[0] = (J[0] + 40 * math.cos(ang), J[1] + 40 * math.sin(ang))
        p = road(w, FWY, 100 + i, 0.6, land)
        roads.append({"c": "i", "n": num, "d": desc, "p": rp(p, 0.06)})

    # Jagrèce rings: A10 inner ring (like the Périphérique) and A11 outer bypass
    for num, desc, r, seed in [("A10", "Jagrèce inner ring", 40, 141), ("A11", "Jagrèce outer ring", 105, 142)]:
        nz = Loop(0.12, seed)
        ring = [(J[0] + r * (1 + nz(t)) * math.cos(t) * 1.15, J[1] + r * (1 + nz(t)) * math.sin(t))
                for t in [k / 360 * 2 * math.pi for k in range(361)]]
        roads.append({"c": "i", "n": num, "d": desc, "p": rp(ring, 0.05), "ring": 1})

    # ---------------- national roads (N) [Claude's choice]
    NAT = [(1.8, 9), (0.6, 3), (0.15, 0.8), (0.03, 0.2)]
    nat = [
        ("N1", [J, (17100, 31900), Pr]), ("N2", [A, (16640, 31130), P]), ("N3", [B, (16310, 31580), P]),
        ("N4", [O, (16200, 31860), P]), ("N5", [Mv, (16000, 32520), (16400, 32560), J]),
        ("N6", [Mr, (15900, 33060), R]), ("N7", [R, (16800, 33170), S]), ("N8", [J, (17080, 32850), S]),
        ("N9", [D, (17720, 32120), (17620, 31780), Pr]), ("N10", [O, (15800, 31700), B]),
        ("N11", [Mr, (15600, 33450), (16100, 33650), (16400, 33760)]), ("N12", [R, (16020, 32710), Mv]),
        ("N13", [D, (17880, 32640), (17760, 33080), S]), ("N14", [J, (16360, 31960), B]), ("N15", [A, (16800, 30950), Pr]),
    ]
    for i, (num, wps) in enumerate(nat):
        wps = list(wps)
        for e in (0, -1):
            if wps[e] == J:
                nb_ = wps[1] if e == 0 else wps[-2]
                ang = math.atan2(nb_[1] - J[1], nb_[0] - J[0])
                wps[e] = (J[0] + 46 * math.cos(ang), J[1] + 40 * math.sin(ang))
        p = road(wps, NAT, 300 + i, 0.4, land)
        roads.append({"c": "u", "n": num, "d": "National road", "p": rp(p, 0.12)})

    # ---------------- regional roads: villages joined by a Gabriel graph
    pts = [v for k, v in T.items() if k != "Jagrèce"]   # roads into the capital end at its rings
    tries = 0
    while tries < 20000:
        tries += 1
        q = (rng.uniform(15300, 18370), rng.uniform(30480, 34170))
        if not land.inside(*q):
            continue
        near = min(dist(q, t) for t in T.values())
        sp = 115 if near > 220 else 80          # denser around cities
        if all(dist(q, o) > sp for o in pts):
            pts.append(q)
    edges = []
    for i in range(len(pts)):
        for j in range(i + 1, len(pts)):
            dij = dist(pts[i], pts[j])
            if dij > 230:
                continue
            m = ((pts[i][0] + pts[j][0]) / 2, (pts[i][1] + pts[j][1]) / 2)
            if all(dist(m, pts[k]) >= dij / 2 for k in range(len(pts)) if k not in (i, j)):
                edges.append((i, j))
    REG = [(1.2, 5), (0.4, 1.6), (0.1, 0.45), (0.025, 0.12)]
    reg = 0
    for e, (i, j) in enumerate(edges):
        p = road([pts[i], pts[j]], REG, 1000 + e, 0.3, land, tries=3)
        if all(land.inside(*q) for q in p[1:-1]):
            roads.append({"c": "s", "p": rp(p, 0.22)})
            reg += 1
    M["villages"] = [r1(q) for q in pts[len(T) - 1:]]

    # ---------------- exits and interchanges on autorodas
    def nearest_town(p):
        n, t = min(T.items(), key=lambda kv: dist(p, kv[1]))
        return n, dist(p, t)

    for r in roads:
        if r["c"] != "i" or r.get("ring"):
            continue
        p, acc, nxt, no = r["p"], 0.0, rng.uniform(6, 12) * KM, 1
        Lr = length(p)
        for k in range(1, len(p)):
            acc += dist(p[k - 1], p[k])
            if acc >= nxt and acc < Lr - 4 * KM:
                town, dd = nearest_town(p[k])
                exits.append({"n": f"Exit {no}", "hwy": r["n"], "p": p[k], "to": town if dd < 20 * KM else ""})
                no += 1
                nxt += rng.uniform(9, 18) * KM
        # shields every ~45 km
        acc, nxt = 0.0, 18 * KM
        for k in range(1, len(p)):
            acc += dist(p[k - 1], p[k])
            if acc >= nxt and acc < Lr - 6 * KM:
                shields.append(["a", r["n"], p[k]])
                nxt += 45 * KM
    for r in roads:
        if r["c"] == "u":
            p = r["p"]
            shields.append(["n", r["n"], p[len(p) // 2]])
        if r.get("ring"):
            p = r["p"]
            shields.append(["a", r["n"], p[len(p) // 8]])
            shields.append(["a", r["n"], p[5 * len(p) // 8]])

    def seg_x(a, b, c, d):
        den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
        if abs(den) < 1e-9:
            return None
        t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den
        u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den
        if 0 <= t <= 1 and 0 <= u <= 1:
            return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
        return None

    fw = [r for r in roads if r["c"] == "i"]
    for i in range(len(fw)):
        for j in range(i + 1, len(fw)):
            p, q = fw[i]["p"], fw[j]["p"]
            for k in range(1, len(p)):
                for m in range(1, len(q)):
                    x = seg_x(p[k - 1], p[k], q[m - 1], q[m])
                    if x and all(dist(x, e["p"]) > 8 for e in exits if e.get("sys")):
                        exits.append({"n": f"{fw[i]['n']} / {fw[j]['n']}", "hwy": fw[i]["n"], "p": r1(x),
                                      "to": f"Interchange with {fw[j]['n']}", "sys": 1})
    M["roads"], M["shields"], M["exits"] = roads, shields, exits

    # ---------------- city streets
    road_idx = SegIndex(10)
    for r in roads:
        if r["c"] == "i":
            road_idx.add(r["p"], lambda f: 0.6)

    majors, arts, tiles = [], [], {}

    def add_tile(path, k):
        c = (int(path[0][0] // 150), int(path[0][1] // 150), k)
        tiles.setdefault(c, []).append(path)

    def clipped_runs(samples, ok):
        runs, cur = [], []
        for q in samples:
            if ok(q):
                cur.append(q)
            else:
                if len(cur) > 1:
                    runs.append(cur)
                cur = []
        if len(cur) > 1:
            runs.append(cur)
        return runs

    CITY = {  # name: (radius km, radials, rings, block km)
        "Jagrèce": (8.0, 12, [0.3, 0.55, 0.85], 0.11), "Ôregua": (4.5, 8, [0.45, 0.85], 0.17),
        "Daucert": (3.8, 7, [0.5, 0.9], 0.18), "Pradéce": (3.0, 6, [0.6], 0.18), "Rimausa": (2.8, 6, [0.6], 0.18),
        "Aléscheva": (2.5, 6, [0.6], 0.19), "Sauvréce": (2.5, 6, [0.6], 0.19), "Pradaise": (2.2, 5, [0.6], 0.2),
        "Marréca": (2.2, 5, [0.6], 0.2), "Malanuéva": (2.0, 5, [0.6], 0.2), "Baratoja": (1.8, 5, [0.6], 0.2),
    }
    street_count = 0
    for ci, (name, (Rkm, nrad, rings, blk)) in enumerate(CITY.items()):
        C = T[name]
        R = Rkm * KM
        nzr = Loop(0.3, 500 + ci, 12)
        edge = lambda t: R * (1 + nzr(t))
        water_ok = lambda q: land.inside(*q) and not widx.hit(q, 0.15)
        in_city = lambda q: dist(q, C) < edge(math.atan2(q[1] - C[1], q[0] - C[0]))

        # radial avenues (main roads)
        ang0 = rng.uniform(0, 2 * math.pi)
        rad_angles = sorted((ang0 + k * 2 * math.pi / nrad + rng.uniform(-0.18, 0.18)) % (2 * math.pi) for k in range(nrad))
        for k, t in enumerate(rad_angles):
            end = (C[0] + 1.02 * edge(t) * math.cos(t), C[1] + 1.02 * edge(t) * math.sin(t))
            st = (C[0] + rings[0] * R * math.cos(t), C[1] + rings[0] * R * math.sin(t))
            p = wiggle(catmull([st, end], 0.25), [(0.08, 1.5), (0.02, 0.4)], 600 + ci * 20 + k)
            for run in clipped_runs(p, lambda q: land.inside(*q)):
                majors.append({"n": "", "p": rp(run, 0.05)})
        # ring boulevards (arterials)
        for k, fr in enumerate(rings):
            rr = fr * R
            ring = [(C[0] + rr * (1 + 0.6 * nzr(t)) * math.cos(t), C[1] + rr * (1 + 0.6 * nzr(t)) * math.sin(t))
                    for t in [m / 240 * 2 * math.pi for m in range(241)]]
            for run in clipped_runs(ring, water_ok):
                arts.append({"n": "", "p": rp(run, 0.04)})
        # local streets: a grid per wedge, each wedge turned to face the center (organic, Paris-like)
        sp = blk * KM
        bounds = [0.0] + [fr * R for fr in rings] + [R * 1.3]
        for k in range(nrad):
            t0, t1 = rad_angles[k], rad_angles[(k + 1) % nrad]
            if t1 <= t0:
                t1 += 2 * math.pi
            for b in range(len(bounds) - 1):
                if b == 0 and k > 0:
                    continue                       # the old core gets one grid of its own
                r0, r1_ = bounds[b], bounds[b + 1]
                tm = (t0 + t1) / 2
                rm = (r0 + r1_) / 2
                o = C if b == 0 else (C[0] + rm * math.cos(tm), C[1] + rm * math.sin(tm))
                th = tm + rng.uniform(-0.35, 0.35) + (math.pi / 4 if rng.random() < 0.3 else 0)
                ux, uy = math.cos(th), math.sin(th)
                vx, vy = -uy, ux
                half = (r1_ + sp) if b == 0 else max(r1_ - r0, (t1 - t0) * r1_) * 0.75 + sp
                s_here = sp * (1 + 0.6 * (rm / R))          # bigger blocks toward the edge

                def in_wedge(q, t0=t0, t1=t1, r0=r0, r1_=r1_):
                    dd = dist(q, C)
                    if not (r0 + 0.12 * s_here < dd < r1_ - 0.12 * s_here):
                        return False
                    if r0 == 0:
                        return in_city(q)
                    a = math.atan2(q[1] - C[1], q[0] - C[0]) % (2 * math.pi)
                    if a < t0:
                        a += 2 * math.pi
                    marg = 0.12 * s_here / max(dd, 1)
                    return t0 + marg < a < t1 - marg and in_city(q)

                for dirn in (0, 1):
                    ax, ay = (ux, uy) if dirn == 0 else (vx, vy)
                    bx, by = (vx, vy) if dirn == 0 else (ux, uy)
                    n = int(half / s_here)
                    for m in range(-n, n + 1):
                        off = m * s_here + rng.uniform(-0.15, 0.15) * s_here
                        base_pt = (o[0] + bx * off, o[1] + by * off)
                        samples = [(base_pt[0] + ax * s, base_pt[1] + ay * s)
                                   for s in [h * s_here * 0.25 - half for h in range(int(2 * half / (s_here * 0.25)) + 1)]]
                        for run in clipped_runs(samples, lambda q: in_wedge(q) and water_ok(q) and not road_idx.hit(q)):
                            if rng.random() < 0.06:        # a few dead ends and missing links, like a real city
                                continue
                            if length(run) < s_here * 0.6:
                                continue
                            add_tile([run[0], run[-1]], 6 if Rkm >= 4 else 7)
                            street_count += 1
    M["majors_land"] = majors
    M["arts_land"] = arts
    M["majors"], M["arts"] = [], []
    M["street_tiles"] = [{"k": k, "d": "".join(f"M{p[0][0]:.2f},{p[0][1]:.2f}L{p[1][0]:.2f},{p[1][1]:.2f}" for p in paths)}
                         for (_, _, k), paths in tiles.items()]

    # ---------------- labels, translations, stats
    M["waters"] = [w for w in M.get("waters", []) if w.get("kind") not in ("river", "bay")]
    lm = arr[int(len(arr) * 0.6)]
    M["waters"].append({"n": RIVER[0], "p": [round(lm[0], 1), round(lm[1] - 14, 1)], "kind": "river"})
    M["waters"].append({"n": BAY[0], "p": [17650.0, 31130.0], "kind": "bay"})
    li = M.setdefault("names_li", {})
    li[RIVER[0]], li[BAY[0]] = RIVER[1], BAY[1]

    fw_km = sum(length(r["p"]) for r in roads if r["c"] == "i") / KM
    n_km = sum(length(r["p"]) for r in roads if r["c"] == "u") / KM
    s_km = sum(length(r["p"]) for r in roads if r["c"] == "s") / KM
    out = src[:S0] + json.dumps(M, ensure_ascii=False, separators=(",", ":")) + src[S1:]
    OUT.write_text(out, encoding="utf-8")
    print(f"autorodas {fw_km:.0f} km, national {n_km:.0f} km, regional {s_km:.0f} km ({reg} roads), "
          f"{len(exits)} exits, {len(M['peaks'])} peaks, {len(forests)} forests, {len(rivers)} rivers, "
          f"{len(majors)} avenues, {len(arts)} boulevards, {street_count} streets; data.js {len(out)/1e6:.1f} MB")
    for r in report:
        print("CHECK:", r)


if __name__ == "__main__":
    main()
