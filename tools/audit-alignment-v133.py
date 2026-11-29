#!/usr/bin/env python3
"""v133: list building footprints that overlap OSM carriageways, sit rotated
off their street frontage, or (for hand-placed blocks) miss their OSM outline.

Usage: python3 tools/audit-alignment-v133.py
Reads assets/data only; does not mutate the world.
"""
from __future__ import annotations
import json, math, collections
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CELL = 32
# overlap if a vertex or edge sample sits inside the carriageway (dist < hw)
# "on kerb" slack of 0.4 m ignores rounding
KERB = 0.4
# a frontage is "rotated off" if the best wall's heading differs from the
# road tangent by more than this (degrees), and the plot is close to a road
ROT_DEG = 25
NEAR_ROAD = 20  # m, for frontage tests


def dseg(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = dx * dx + dy * dy or 1
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L))
    qx, qy = a[0] + t * dx, a[1] + t * dy
    return math.hypot(p[0] - qx, p[1] - qy), t, (qx, qy), (dx, dy)


def flat_pts(coords):
    if not coords:
        return []
    if isinstance(coords[0], (list, tuple)):
        return [(float(a), float(b)) for a, b in coords]
    return list(zip(coords[0::2], coords[1::2]))


def centroid(pts):
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))


def bbox(pts):
    es, ns = [p[0] for p in pts], [p[1] for p in pts]
    return min(es), min(ns), max(es), max(ns)


def longest_edge(pts):
    best, ba, bb = -1, None, None
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L > best:
            best, ba, bb = L, a, b
    if ba is None:
        return 0, 0, 0
    return best, ba[0] - bb[0] if False else (bb[0] - ba[0]), (bb[1] - ba[1])


def ang_diff_deg(ax, ay, bx, by):
    # undirected (wall vs road): 0..90
    la, lb = math.hypot(ax, ay) or 1, math.hypot(bx, by) or 1
    c = abs((ax * bx + ay * by) / (la * lb))
    c = max(0, min(1, c))
    # parallel = 0, perpendicular = 90
    return math.degrees(math.acos(c))
    # wait: if we want heading difference of the wall to the ROAD (frontage
    # should be parallel to the road), parallel is good (0). acos(|dot|) gives
    # 0 when parallel, 90 when perpendicular. Good.


def heading_err(wall_dx, wall_dy, road_dx, road_dy):
    # 0 = wall parallel to road (correct frontage), 90 = wall faces along the road
    return ang_diff_deg(wall_dx, wall_dy, road_dx, road_dy)


class Roads:
    def __init__(self, roads, names):
        self.grid = collections.defaultdict(list)
        self.segs = []  # (e0,n0,e1,n1,hw,name,cls)
        for r in roads:
            cls, width, flags, ni, coords = r
            pts = flat_pts(coords)
            hw = (width or 5.5) * 0.5
            name = names[ni] if 0 <= ni < len(names) else ''
            for a, b in zip(pts, pts[1:]):
                rec = (a[0], a[1], b[0], b[1], hw, name, cls)
                self.segs.append(rec)
                x0, x1 = int(min(a[0], b[0]) // CELL), int(max(a[0], b[0]) // CELL)
                y0, y1 = int(min(a[1], b[1]) // CELL), int(max(a[1], b[1]) // CELL)
                for i in range(x0, x1 + 1):
                    for j in range(y0, y1 + 1):
                        self.grid[(i, j)].append(rec)

    def nearby(self, e, n, pad=40):
        x0, x1 = int((e - pad) // CELL), int((e + pad) // CELL)
        y0, y1 = int((n - pad) // CELL), int((n + pad) // CELL)
        out, seen = [], set()
        for i in range(x0, x1 + 1):
            for j in range(y0, y1 + 1):
                for rec in self.grid.get((i, j), ()):
                    if id(rec) in seen:
                        continue
                    seen.add(id(rec))
                    out.append(rec)
        return out

    def nearest(self, e, n, pad=80):
        best = (1e9, None, None, None)  # dist, rec, q, (dx,dy)
        for rec in self.nearby(e, n, pad):
            e0, n0, e1, n1, hw, name, cls = rec
            d, t, q, tan = dseg((e, n), (e0, n0), (e1, n1))
            if d < best[0]:
                best = (d, rec, q, tan)
        return best


def overlap_depth(pts, roads: Roads):
    """Return (max_penetration, street, rec) where penetration = hw - dist.
    Positive => inside the carriageway."""
    worst, street, wrec = -1e9, '', None
    # sample vertices + edge midpoints
    samples = list(pts)
    for i, a in enumerate(pts):
        b = pts[(i + 1) % len(pts)]
        samples.append(((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5))
    for p in samples:
        d, rec, q, tan = roads.nearest(p[0], p[1], pad=40)
        if rec is None:
            continue
        hw = rec[4]
        pen = hw - d
        if pen > worst:
            worst, street, wrec = pen, rec[5], rec
    return worst, street, wrec


def frontage(pts, roads: Roads):
    c = centroid(pts)
    d, rec, q, tan = roads.nearest(c[0], c[1], pad=40)
    if rec is None or d > NEAR_ROAD:
        return None
    L, wdx, wdy = 0, 0, 0
    # use the edge closest to the road as the frontage (not necessarily longest)
    n = len(pts)
    best_edge = None
    best_d = 1e9
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        mid = ((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5)
        dd, _, _, _ = roads.nearest(mid[0], mid[1], pad=40)
        elen = math.hypot(b[0] - a[0], b[1] - a[1])
        if elen < 3:
            continue
        if dd < best_d:
            best_d = dd
            best_edge = (b[0] - a[0], b[1] - a[1], elen)
    if not best_edge:
        return None
    err = heading_err(best_edge[0], best_edge[1], tan[0], tan[1])
    return err, d, rec[5], rec[4]


def load():
    G = json.loads((ROOT / 'assets/data/yarmouth-geo.json').read_text())
    R = json.loads((ROOT / 'assets/data/gy-roads-v121.json').read_text())
    fill = json.loads((ROOT / 'assets/data/newtown-v130-fill.json').read_text())
    X = json.loads((ROOT / 'assets/data/newtown-streets.json').read_text())
    return G, R, fill, X


def custom_blocks():
    """Hand-placed / custom blocks from world-v131.js and world-streets / v116.
    Rectangles or polygons in (e, n)."""
    blocks = []
    # Cunningham flats v132: east of N–S avenue, ef=-90, D=9, n=2494..2540
    ef, D, n0, n1 = -90.0, 9, 2494, 2540
    blocks.append(('custom', 'Cunningham Avenue flats',
                   [(ef, n0), (ef + D, n0), (ef + D, n1), (ef, n1)]))
    # Community centre: e -96..-70, n 2400..2413 (from v131 / streets)
    blocks.append(('custom', 'Newtown Community Centre',
                   [(-95, 2403), (-70, 2403), (-70, 2411), (-95, 2411)]))
    # Barnard terraces: frontE=-96, backE=-86, rowN0=2142, houseN=7.2, 4 houses + 1m gap
    frontE, backE, rowN0, houseN, gap = -96, -86, 2142, 7.2, 1.0
    for i in range(4):
        n = rowN0 + i * (houseN + gap)
        blocks.append(('custom', f'Barnard west terrace {i + 1}',
                       [(frontE, n), (backE, n), (backE, n + houseN), (frontE, n + houseN)]))
    # Beatty Close flats (world-streets): x0=-143, x1=-86, nf=2341, D=9, block south of close
    x0, x1, nf, Dd = -143, -86, 2341, 9
    nc = nf - Dd / 2
    blocks.append(('custom', 'Beatty Close flats',
                   [(x0, nf - Dd), (x1, nf - Dd), (x1, nf), (x0, nf)]))
    # Iron Duke OSM way (world-v116)
    duke = [[113, 2696], [122, 2695], [122, 2704], [133, 2704], [135, 2702], [134, 2696],
            [130, 2695], [130, 2683], [127, 2682], [122, 2684], [120, 2679], [115, 2681],
            [113, 2679], [111, 2681]]
    blocks.append(('custom', 'Iron Duke', [(p[0], p[1]) for p in duke]))
    # Sturdee curve row: approximate by walking the same polyline as v132
    # (exact houses computed below in sturdee_houses)
    return blocks


def sturdee_houses():
    ST = [(-132.1, 2620.4), (-131.5, 2468.1), (-135.4, 2447.4), (-142.7, 2428.2),
          (-154.7, 2412.0), (-165.8, 2400.8)]
    HW, HD, OFF, STEP = 2.95, 4.05, 6.2, 5.9
    ICON = (-130.54, 2431.35)
    samples = []
    acc = 0
    i = 0
    while i < len(ST) - 1:
        a, b = ST[i], ST[i + 1]
        L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        te, tn = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        ne, nn = -tn, te
        if ne < 0:
            ne, nn = -ne, -nn
        s = 0
        while s < L:
            samples.append((a[0] + te * s, a[1] + tn * s, te, tn, ne, nn, acc + s))
            s += 0.4
        acc += L
        i += 1

    def at_s(s):
        lo, hi = samples[0], samples[-1]
        for q in samples:
            if q[6] <= s:
                lo = q
            if q[6] >= s and q[6] < hi[6]:
                hi = q
        if hi[6] == lo[6]:
            return lo
        a = (s - lo[6]) / (hi[6] - lo[6])
        te = lo[2] + (hi[2] - lo[2]) * a
        tn = lo[3] + (hi[3] - lo[3]) * a
        l = math.hypot(te, tn) or 1
        ne = lo[4] + (hi[4] - lo[4]) * a
        nn = lo[5] + (hi[5] - lo[5]) * a
        ln = math.hypot(ne, nn) or 1
        return (lo[0] + (hi[0] - lo[0]) * a, lo[1] + (hi[1] - lo[1]) * a,
                te / l, tn / l, ne / ln, nn / ln, s)

    win = [q for q in samples if 2414 <= q[1] <= 2472]
    houses = []
    if not win:
        return houses
    s = win[0][6] + STEP / 2
    s_end = win[-1][6] - STEP / 2
    if s > s_end:
        s, s_end = s_end, s
    while s <= s_end + 0.01:
        q = at_s(s)
        c = (q[0] + q[4] * (OFF + HD), q[1] + q[5] * (OFF + HD))
        if 2415 <= c[1] <= 2473:
            back = (c[0] + q[4] * HD, c[1] + q[5] * HD)
            if not (back[0] > -108 and back[0] < -66 and 2419 < back[1] < 2452):
                houses.append((c, q[2], q[3], q[4], q[5]))
        s += STEP
    # snap icon
    if houses:
        mid_i = min(range(len(houses)), key=lambda i: math.hypot(houses[i][0][0] - ICON[0], houses[i][0][1] - ICON[1]))
        c, te, tn, ne, nn = houses[mid_i]
        houses[mid_i] = (ICON, -0.35538791648674556, -0.9347189036363873,
                          0.9347189036363873, -0.35538791648674556)
    out = []
    for i, (c, te, tn, ne, nn) in enumerate(houses):
        pts = [(-HW, -HD), (HW, -HD), (HW, HD), (-HW, HD)]
        poly = [(c[0] + te * u + ne * v, c[1] + tn * u + nn * v) for u, v in pts]
        out.append(('custom', f'Sturdee curve terrace {i + 1}', poly))
    return out


def osm_index(buildings):
    grid = collections.defaultdict(list)
    recs = []
    for item in buildings:
        h, coords = item[0], item[1]
        pts = flat_pts(coords)
        if len(pts) < 3:
            continue
        c = centroid(pts)
        recs.append((c, pts, h))
        i, j = int(c[0] // CELL), int(c[1] // CELL)
        grid[(i, j)].append(len(recs) - 1)
    return grid, recs


def nearest_osm(e, n, grid, recs, pad=40):
    best, bid = 1e9, None
    x0, x1 = int((e - pad) // CELL), int((e + pad) // CELL)
    y0, y1 = int((n - pad) // CELL), int((n + pad) // CELL)
    for i in range(x0, x1 + 1):
        for j in range(y0, y1 + 1):
            for k in grid.get((i, j), ()):
                c, pts, h = recs[k]
                d = math.hypot(c[0] - e, c[1] - n)
                if d < best:
                    best, bid = d, k
    if bid is None:
        return None
    c, pts, h = recs[bid]
    return best, c, pts, h


def main():
    G, R, fill, X = load()
    roads = Roads(R['roads'], R['names'])
    items = []  # (layer, label, pts)

    for item in G['buildings']:
        pts = flat_pts(item[1])
        if len(pts) >= 3:
            items.append(('osm', 'OSM building', pts))

    for b in fill.get('buildings') or []:
        pts = flat_pts(b.get('pts') or [])
        if len(pts) >= 3:
            items.append(('fill', f"fill:{b.get('road') or '?'}", pts))

    for f in X.get('buildings') or []:
        pts = flat_pts(f)
        if len(pts) >= 3:
            items.append(('newtown-osm', 'newtown-streets building', pts))

    if X.get('centre') and X['centre'].get('poly'):
        items.append(('custom', 'Newtown Community Centre (streets.json)', flat_pts(X['centre']['poly'])))

    items.extend(custom_blocks())
    items.extend(sturdee_houses())

    # also Beatty bungalows? skip — part of streets.js; main flats is enough

    grid, recs = osm_index(G['buildings'])

    overlap = collections.defaultdict(list)  # street -> list of (pen, layer, label, c)
    rotated = collections.defaultdict(list)
    custom_miss = []
    # systematic bias: for OSM buildings near a road, vector from closest vertex
    # to the nearest point ON the road centreline, only when close
    bias = []

    n_by = collections.Counter()
    ov_by_layer = collections.Counter()
    rot_by_layer = collections.Counter()

    for layer, label, pts in items:
        n_by[layer] += 1
        c = centroid(pts)
        pen, street, rec = overlap_depth(pts, roads)
        if pen > KERB:  # clearly inside carriageway
            overlap[street or '(unnamed)'].append((pen, layer, label, c))
            ov_by_layer[layer] += 1
        fr = frontage(pts, roads)
        if fr:
            err, d, sname, hw = fr
            # only flag if close to a road and clearly not parallel
            if d < NEAR_ROAD and err > ROT_DEG:
                rotated[sname or '(unnamed)'].append((err, d, layer, label, c))
                rot_by_layer[layer] += 1
        if layer == 'osm':
            # closest vertex to any road, record centreline offset vector (p - q)
            # only within 30 m
            d, rec, q, tan = roads.nearest(c[0], c[1], pad=40)
            if rec and d < 30:
                # vector from road point q to centroid, in road-normal frame
                # unsigned towards building
                lx, ly = rec[2] - rec[0], rec[3] - rec[1]
                L = math.hypot(lx, ly) or 1
                nx, ny = -ly / L, lx / L
                # sign so that "to the right of the segment" is +
                # use closest vertex for penetration already; here use centroid
                bias.append((c[0] - q[0], c[1] - q[1], d, rec[5]))

        if layer == 'custom':
            hit = nearest_osm(c[0], c[1], grid, recs, pad=50)
            if hit:
                dist, oc, opts, h = hit
                custom_miss.append((dist, label, c, oc, len(opts)))
            else:
                custom_miss.append((None, label, c, None, 0))

    print('=== v133 alignment audit ===')
    print(f"roads: {len(roads.segs)} segments  buildings: " +
          ', '.join(f'{k}={v}' for k, v in n_by.items()))
    print()
    print(f"OVERLAP carriageway (penetration > {KERB} m past kerb):")
    total_ov = sum(len(v) for v in overlap.values())
    print(f"  total {total_ov}  by layer: {dict(ov_by_layer)}")
    # top streets
    streets_sorted = sorted(overlap.items(), key=lambda kv: -len(kv[1]))
    print(f"  streets with overlaps: {len(streets_sorted)}")
    for s, lst in streets_sorted[:15]:
        lst.sort(key=lambda x: -x[0])
        layers = collections.Counter(x[1] for x in lst)
        ex = lst[0]
        print(f"  {s or '(unnamed)'}: {len(lst)}  layers={dict(layers)}  "
              f"worst +{ex[0]:.1f}m  {ex[1]} {ex[2]} at ({ex[3][0]:.1f},{ex[3][1]:.1f})")

    print()
    print(f"ROTATED off frontage (>{ROT_DEG}° from road tangent, within {NEAR_ROAD} m):")
    total_rot = sum(len(v) for v in rotated.values())
    print(f"  total {total_rot}  by layer: {dict(rot_by_layer)}")
    rot_sorted = sorted(rotated.items(), key=lambda kv: -len(kv[1]))
    for s, lst in rot_sorted[:12]:
        lst.sort(key=lambda x: -x[0])
        layers = collections.Counter(x[2] for x in lst)
        ex = lst[0]
        print(f"  {s or '(unnamed)'}: {len(lst)}  layers={dict(layers)}  "
              f"worst {ex[0]:.0f}° at d={ex[1]:.1f}m  {ex[2]} {ex[3]} at ({ex[4][0]:.1f},{ex[4][1]:.1f})")

    print()
    print('CUSTOM vs nearest OSM footprint:')
    for dist, label, c, oc, npts in sorted(custom_miss, key=lambda x: -(x[0] or -1)):
        if dist is None:
            print(f"  {label} at ({c[0]:.1f},{c[1]:.1f}): no OSM footprint within 50 m")
        else:
            print(f"  {label} at ({c[0]:.1f},{c[1]:.1f}): nearest OSM centroid "
                  f"({oc[0]:.1f},{oc[1]:.1f})  {dist:.1f} m apart  ({npts} pts)")

    print()
    if bias:
        mx = sum(v[0] for v in bias) / len(bias)
        my = sum(v[1] for v in bias) / len(bias)
        md = sum(v[2] for v in bias) / len(bias)
        print(f"SYSTEMATIC OSM-building vs road-centre offset (n={len(bias)} within 30 m):")
        print(f"  mean centroid−road = ({mx:.2f}, {my:.2f}) m   mean |dist|={md:.2f} m")
        # also mean of unit directions — if consistently one way
        # split by quadrant / signed east and north
        print(f"  mean east {mx:.2f}  mean north {my:.2f}")
        # if this is ~0, no global origin slip
    else:
        print('SYSTEMATIC offset: no nearby OSM buildings to test')

    # G.roads vs gy-roads discrepancy (map uses G.roads, 3D uses gy-roads)
    if G.get('roads'):
        devs = []
        # sample midpoints of G.roads
        for cls, coords in G['roads']:
            pts = flat_pts(coords)
            for a, b in zip(pts, pts[1:]):
                mid = ((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5)
                d, rec, q, tan = roads.nearest(mid[0], mid[1], pad=30)
                if rec:
                    devs.append(d)
        if devs:
            devs.sort()
            print()
            print(f"G.roads (map / old layer, 1 m bake) vs gy-roads-v121 (visible 3D):")
            print(f"  n={len(devs)}  mean={sum(devs)/len(devs):.2f}  p50={devs[len(devs)//2]:.2f}  "
                  f"p95={devs[int(len(devs)*0.95)]:.2f}  max={devs[-1]:.2f} m")

    # CORE warp shear: how many buildings sit past CORE
    CORE = 5500
    past = 0
    for layer, label, pts in items:
        c = centroid(pts)
        if math.hypot(c[0], c[1]) > CORE:
            past += 1
    print()
    print(f"Buildings with r>CORE ({CORE} m): {past}  (radial warp would shear these vs unwarped data)")


if __name__ == '__main__':
    main()
