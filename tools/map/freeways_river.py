#!/usr/bin/env python3
"""Add Lishia's autorodas (freeways) and the river through Jagréce to map/data.js.

Re-runnable: it replaces M.roads, M.shields, M.rivers and its own water labels each run.
Units: 7.5 map units = 1 km (PX_PER_KM in app.js).

Usage: python3 tools/map/freeways_river.py
"""
import json
import math
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / "map" / "data.js"
KM = 7.5

# ---------- names (placeholders until Max names them) ----------
RIVER = {"en": "Arrena River", "li": "Rivo Arrena"}          # [Claude's choice]
BAY = {"en": "Gascua Bay", "li": "Baia de Gascua"}           # [Claude's choice]

# ---------- routes: (number, description, waypoints) [Claude's choice] ----------
T = None  # filled with town coords at load


def routes(t):
    J, P, A = t["Jagréce"], t["Pradéce"], t["Aléscheva"]
    O, Mv, Mr, B = t["Ôregua"], t["Malanévua"], t["Marréca"], t["Baratoja"]
    D, Pr, S, R = t["Daucert"], t["Pradaise"], t["Sauvréce"], t["Rimausa"]
    return [
        ("A1", "Jagréce – Pradéce – Aléscheva (Autoroda del Nord)", [J, (16880, 31950), P, (16600, 31200), A]),
        ("A2", "Jagréce – Ôregua (Atlantic)", [J, (16560, 32470), (16250, 32330), (16000, 32150), O]),
        ("A3", "Jagréce – Daucert – France", [J, (17300, 32470), D, (18120, 32690)]),
        ("A4", "Jagréce – Rimausa – Spain", [J, (16760, 32900), R, (16690, 33740)]),
        ("A5", "Atlantic coast: Aléscheva – Baratoja – Ôregua – Malanévua – Marréca",
         [A, (16230, 31100), (16170, 31330), B, (15950, 31700), O, (15700, 32250), Mv, (15560, 32800), Mr]),
        ("A6", "Pradaise – Daucert – Sauvréce – Spain", [Pr, (17450, 31800), (17700, 32250), D, (17760, 33050), S, (17535, 33505)]),
    ]


def river_path(t):
    J, O = t["Jagréce"], t["Ôregua"]
    # source in the eastern mountains -> Jagréce -> Seine-style loops -> estuary at Ôregua
    return [(17640, 32040), (17420, 32200), (17150, 32300), J, (16640, 32280),
            (16420, 32160), (16200, 32230), (16010, 32090), O, (15726, 32008)]


# ---------- geometry ----------
def catmull(pts, n=10):
    out = []
    P = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            s = k / n
            s2, s3 = s * s, s * s * s
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3) for j in (0, 1)))
    out.append(tuple(pts[-1]))
    return out


def meander(path, amp_fn, wave):
    """Push points sideways with a sine wave (river loops)."""
    out, dist = [], 0.0
    for i, p in enumerate(path):
        if i:
            dist += math.dist(path[i - 1], p)
        a = path[max(0, i - 1)]
        b = path[min(len(path) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        off = amp_fn(i / (len(path) - 1)) * math.sin(dist / wave * 2 * math.pi)
        out.append((p[0] + nx * off, p[1] + ny * off))
    return out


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


def inside(poly, x, y):
    ins = False
    j = len(poly) - 1
    for i in range(len(poly)):
        a, b = poly[i], poly[j]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]:
            ins = not ins
        j = i
    return ins


def r1(p):
    return [round(p[0], 1), round(p[1], 1)]


def main():
    src = DATA.read_text(encoding="utf-8")
    start, end = src.index("{"), src.rindex("}") + 1
    M = json.loads(src[start:end])
    land = polys(M["state"])[0]
    t = {k: tuple(v) for k, v in M["towns"].items()}

    problems = []

    # river
    base = catmull(river_path(t), 60)
    riv = meander(base, lambda f: 6 if f < 0.35 else 34 * math.sin(min(1, (f - 0.35) / 0.15) * math.pi / 2), 115)
    riv[-1] = base[-1]
    for p in riv[:-3]:
        if not inside(land, *p):
            problems.append(("river", r1(p)))
    M["rivers"] = [{"n": RIVER["en"], "p": [r1(p) for p in riv], "mouth": 0.12}]

    # freeways
    roads, shields = [], []
    for num, desc, wps in routes(t):
        p = catmull(wps, 8)
        for q in p[1:-1]:
            if not inside(land, *q):
                problems.append((num, r1(q)))
        roads.append({"c": "i", "n": num, "d": desc, "p": [r1(q) for q in p]})
        # shields every ~60 km along the route
        L = sum(math.dist(p[i - 1], p[i]) for i in range(1, len(p)))
        step, acc, nxt = 60 * KM, 0.0, 25 * KM
        for i in range(1, len(p)):
            acc += math.dist(p[i - 1], p[i])
            if acc >= nxt and acc < L - 10 * KM:
                shields.append(["a", num, r1(p[i])])
                nxt += step
    M["roads"] = roads
    M["shields"] = shields

    # water labels
    M["waters"] = [w for w in M.get("waters", []) if w.get("kind") not in ("river", "bay")]
    mid = riv[int(len(riv) * 0.62)]
    M["waters"].append({"n": RIVER["en"], "p": r1((mid[0], mid[1] - 12)), "kind": "river"})
    M["waters"].append({"n": BAY["en"], "p": [17650.0, 31130.0], "kind": "bay"})
    li = M.setdefault("names_li", {})
    li[RIVER["en"]] = RIVER["li"]
    li[BAY["en"]] = BAY["li"]

    DATA.write_text(src[:start] + json.dumps(M, ensure_ascii=False, separators=(",", ":")) + src[end:], encoding="utf-8")
    total = sum(sum(math.dist(r["p"][i - 1], r["p"][i]) for i in range(1, len(r["p"]))) for r in roads) / KM
    print(f"{len(roads)} autorodas, {total:.0f} km; {len(shields)} shields; river {len(riv)} pts")
    for pr in problems:
        print("OFF LAND:", pr)


if __name__ == "__main__":
    main()
