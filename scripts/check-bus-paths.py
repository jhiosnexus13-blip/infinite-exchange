#!/usr/bin/env python3
"""Check all bus paths in assets/data/v170-bus-paths.json against OSM roads and buildings.
Fails (exit 1) if any sampled point is >6 m from a road, inside a non-underpass building,
has a jump >40 m, or doubles back mid-street (180-deg reversal)."""
import json, glob, math, sys, xml.etree.ElementTree as ET
from shapely.geometry import LineString, Polygon, Point
from shapely.strtree import STRtree

REPO = "/workspace/ie-v187"
BUS_PATH = f"{REPO}/assets/data/v170-bus-paths.json"
ROADS_PATH = f"{REPO}/assets/data/gy-roads-v121.json"

C = math.cos(math.radians(52.6035))
def en(lat, lon):
    return ((lon - 1.7365) * C * 111320.0, (lat - 52.6035) * 110540.0)

def main():
    roads = []
    rd = json.load(open(ROADS_PATH))
    for r in rd["roads"]:
        if r[0] < 1:
            continue
        c = r[4]
        pts = [(c[i], c[i+1]) for i in range(0, len(c), 2)]
        if len(pts) >= 2:
            roads.append(LineString(pts))

    nodes, ways = {}, {}
    for pat in ["/workspace/attachments/north-audit-2026-12-28/*.osm", "/workspace/seafront-sv/v188/*.osm"]:
        for f in sorted(glob.glob(pat)):
            r = ET.parse(f).getroot()
            for n in r.iter("node"):
                nodes[n.get("id")] = (float(n.get("lat")), float(n.get("lon")))
            for w in r.iter("way"):
                ways[w.get("id")] = ([nd.get("ref") for nd in w.iter("nd")], {t.get("k"): t.get("v") for t in w.iter("tag")})

    drive = {"motorway","trunk","primary","secondary","tertiary","unclassified","residential","service","living_street","trunk_link","primary_link","secondary_link","tertiary_link","busway"}
    blds, bmeta = [], []
    for wid, (nds, t) in ways.items():
        pts = [en(*nodes[i]) for i in nds if i in nodes]
        if len(pts) < 2:
            continue
        if t.get("highway") in drive:
            roads.append(LineString(pts))
        elif "building" in t and len(pts) >= 4 and t.get("building") not in ("roof", "carport", "bridge"):
            is_underpass = (wid == "679011648") or (t.get("layer") == "1" and "Market Gates" in (t.get("name") or ""))
            if is_underpass:
                continue
            try:
                p = Polygon(pts)
                if p.is_valid and p.area > 8:
                    blds.append(p)
                    bmeta.append((t.get("name") or t.get("building"), wid))
            except Exception:
                pass

    rtree = STRtree(roads)
    btree = STRtree(blds) if blds else None

    bus = json.load(open(BUS_PATH))
    total_fail = 0
    for rid, r in bus.items():
        pts = r["path"]
        L = LineString(pts)
        jumps = [(i, round(math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1]), 1))
                 for i in range(len(pts)-1)
                 if math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1]) > 40.0]
        revs = []
        for i in range(1, len(pts)-1):
            v1 = (pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])
            v2 = (pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1])
            l1, l2 = math.hypot(*v1), math.hypot(*v2)
            if l1 > 2 and l2 > 2 and (v1[0]*v2[0] + v1[1]*v2[1]) / (l1*l2) < -0.92:
                revs.append((i, pts[i]))

        d = 0.0
        n_samples = 0
        off_road, in_bld = [], []
        max_off = 0.0
        while d <= L.length:
            p = L.interpolate(d)
            d += 3.0
            n_samples += 1
            ri = rtree.nearest(p)
            dist = roads[ri].distance(p)
            if dist > max_off:
                max_off = dist
            if dist > 6.0:
                off_road.append((round(p.x, 1), round(p.y, 1), round(dist, 1)))
            if btree is not None:
                for bi in btree.query(p):
                    if blds[bi].contains(p):
                        in_bld.append((round(p.x, 1), round(p.y, 1), bmeta[bi]))
                        break

        ok = (len(off_road) == 0 and len(in_bld) == 0 and len(jumps) == 0 and len(revs) == 0)
        status = "PASS" if ok else "FAIL"
        if not ok:
            total_fail += 1
        print(f"[{status}] Route {rid}: samples={n_samples}, max_off={max_off:.2f}m, >6m={len(off_road)}, in_bld={len(in_bld)}, jumps={len(jumps)}, revs={len(revs)}")
        if off_road: print(f"   sample >6m: {off_road[:5]}")
        if in_bld: print(f"   sample in_bld: {in_bld[:5]}")
        if jumps: print(f"   jumps: {jumps[:5]}")
        if revs: print(f"   revs: {revs[:5]}")

    sys.exit(1 if total_fail else 0)

if __name__ == "__main__":
    main()