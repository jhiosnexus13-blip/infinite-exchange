#!/usr/bin/env python3
"""Rebuild assets/data/v170-bus-paths.json from exact OSM road centre lines (gy-roads-v121.json + OSM tiles).
Emits 0.1 m precision 2D [e, n] paths plus parallel modes (0=ground, 1=bridge deck, -1=underpass)."""
import json, math, heapq, glob, xml.etree.ElementTree as ET
from collections import defaultdict
from shapely.geometry import LineString, Polygon, Point
from shapely.strtree import STRtree

REPO = "/workspace/ie-v187"
ROADS_PATH = f"{REPO}/assets/data/gy-roads-v121.json"
BUS_PATH = f"{REPO}/assets/data/v170-bus-paths.json"

MG_NORTH = [[-506.0, 409.0], [-505.5, 414.4], [-512.1, 482.6], [-513.7, 499.9], [-513.7, 509.1], [-506.6, 525.0]]
MG_SOUTH = [[-506.6, 525.0], [-503.1, 483.6], [-501.2, 460.1], [-500.4, 448.1], [-499.0, 433.6]]

C = math.cos(math.radians(52.6035))
def en(lat, lon):
    return ((lon - 1.7365) * C * 111320.0, (lat - 52.6035) * 110540.0)

def load_osm():
    nodes, ways = {}, {}
    for pat in ["/workspace/attachments/north-audit-2026-12-28/*.osm", "/workspace/seafront-sv/v188/*.osm"]:
        for f in sorted(glob.glob(pat)):
            r = ET.parse(f).getroot()
            for n in r.iter("node"):
                nodes[n.get("id")] = (float(n.get("lat")), float(n.get("lon")))
            for w in r.iter("way"):
                ways[w.get("id")] = ([nd.get("ref") for nd in w.iter("nd")], {t.get("k"): t.get("v") for t in w.iter("tag")})
    drive = {"motorway":5,"trunk":5,"primary":5,"secondary":4,"tertiary":3,"unclassified":2,"residential":2,"service":1,"living_street":1,"trunk_link":4,"primary_link":4,"secondary_link":4,"tertiary_link":3,"busway":4}
    blds, osm_roads = [], []
    for wid, (nds, t) in ways.items():
        pts = [en(*nodes[i]) for i in nds if i in nodes]
        if len(pts) < 2:
            continue
        hw = t.get("highway")
        if hw in drive:
            osm_roads.append((drive[hw], pts))
        elif "building" in t and len(pts) >= 4 and t.get("building") not in ("roof", "carport", "bridge"):
            if wid == "679011648" or (t.get("layer") == "1" and "Market Gates" in (t.get("name") or "")):
                continue
            try:
                p = Polygon(pts)
                if p.is_valid and p.area > 8:
                    blds.append(p)
            except Exception:
                pass
    return blds, STRtree(blds) if blds else None, osm_roads

def build_road_graph(blds, btree, osm_roads):
    rd = json.load(open(ROADS_PATH))
    polylines = []
    for r in rd["roads"]:
        cls = r[0]
        if cls < 1:
            continue
        coords = r[4]
        pts = [(coords[i], coords[i+1]) for i in range(0, len(coords), 2)]
        if len(pts) >= 2:
            polylines.append((cls, pts))
    polylines.extend(osm_roads)
    polylines.append((4, [(p[0], p[1]) for p in MG_NORTH]))
    polylines.append((4, [(p[0], p[1]) for p in MG_SOUTH]))

    CELL = 3.0
    grid = defaultdict(list)
    node_xy = []

    def get_node(x, y):
        gx, gy = int(math.floor(x / CELL)), int(math.floor(y / CELL))
        best_id, best_d = -1, 2.2
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for nid in grid[(gx + dx, gy + dy)]:
                    nx, ny = node_xy[nid]
                    d = math.hypot(nx - x, ny - y)
                    if d < best_d:
                        best_d = d
                        best_id = nid
        if best_id >= 0:
            return best_id
        nid = len(node_xy)
        node_xy.append((x, y))
        grid[(gx, gy)].append(nid)
        return nid

    adj = defaultdict(list)
    edge_seen = set()

    def seg_hits_building(ax, ay, bx, by):
        if btree is None:
            return False
        seg = LineString([(ax, ay), (bx, by)])
        for idx in btree.query(seg):
            if blds[idx].intersects(seg):
                if blds[idx].intersection(seg).length > 0.4:
                    return True
        return False

    for cls, pts in polylines:
        dense = [pts[0]]
        for i in range(len(pts) - 1):
            ax, ay = pts[i]; bx, by = pts[i+1]
            L = math.hypot(bx - ax, by - ay)
            if L < 0.05:
                continue
            steps = max(1, int(math.ceil(L / 10.0)))
            for k in range(1, steps + 1):
                f = k / steps
                dense.append((ax + (bx - ax) * f, ay + (by - ay) * f))
        nids = [get_node(x, y) for x, y in dense]
        for i in range(len(nids) - 1):
            u, v = nids[i], nids[i+1]
            if u == v:
                continue
            key = (u, v) if u < v else (v, u)
            if key in edge_seen:
                continue
            edge_seen.add(key)
            ax, ay = node_xy[u]; bx, by = node_xy[v]
            L = math.hypot(bx - ax, by - ay)
            hit = seg_hits_building(ax, ay, bx, by)
            cls_pen = 1.0 if cls >= 3 else (1.06 if cls == 2 else 1.45)
            w = L * cls_pen + (5000.0 if hit else 0.0)
            adj[u].append((v, w, L, hit))
            adj[v].append((u, w, L, hit))

    # Connect near-touching nodes (within 4.5 m) across T-junctions if no building in between
    for u, (ux, uy) in enumerate(node_xy):
        gx, gy = int(math.floor(ux / CELL)), int(math.floor(uy / CELL))
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                for v in grid[(gx + dx, gy + dy)]:
                    if v <= u:
                        continue
                    if (u, v) in edge_seen:
                        continue
                    vx, vy = node_xy[v]
                    L = math.hypot(vx - ux, vy - uy)
                    if L <= 4.5 and not seg_hits_building(ux, uy, vx, vy):
                        edge_seen.add((u, v))
                        adj[u].append((v, L * 1.1, L, False))
                        adj[v].append((u, L * 1.1, L, False))

    node_pts = [Point(x, y) for x, y in node_xy]
    ntree = STRtree(node_pts)
    return node_xy, adj, node_pts, ntree

def nearest_node(ntree, node_xy, adj, x, y, max_r=60.0):
    p = Point(x, y)
    cands = []
    for idx in ntree.query(p.buffer(max_r)):
        if not adj[idx]:
            continue
        nx, ny = node_xy[idx]
        d = math.hypot(nx - x, ny - y)
        if d <= max_r:
            cands.append((d, idx))
    if cands:
        cands.sort()
        return cands[0][1]
    return int(ntree.nearest(p))

def astar(node_xy, adj, start, goal, guide_line=None, max_expand=60000):
    gx, gy = node_xy[goal]
    pq = [(math.hypot(node_xy[start][0] - gx, node_xy[start][1] - gy), 0.0, start)]
    g_score = {start: 0.0}
    parent = {}
    expanded = 0
    while pq and expanded < max_expand:
        f, g, u = heapq.heappop(pq)
        if u == goal:
            path = [u]
            while u in parent:
                u = parent[u]
                path.append(u)
            path.reverse()
            return path
        if g > g_score.get(u, 1e18):
            continue
        expanded += 1
        for v, w, L, hit in adj[u]:
            extra = 0.0
            if guide_line is not None:
                vx, vy = node_xy[v]
                d = guide_line.distance(Point(vx, vy))
                if d > 10.0:
                    extra = (d - 10.0) * 4.0
            ng = g + w + extra
            if ng < g_score.get(v, 1e18):
                g_score[v] = ng
                parent[v] = u
                h = math.hypot(node_xy[v][0] - gx, node_xy[v][1] - gy)
                heapq.heappush(pq, (ng + h, ng, v))
    return None

def clean_raw_path(rid, raw):
    pts = [tuple(p[:2]) for p in raw]
    if rid == "8":
        pts = [p for p in pts if not (abs(p[0] - (-40.0)) < 15 and abs(p[1] - 2480.0) < 15)]
    cleaned = []
    for p in pts:
        if len(cleaned) >= 2:
            a, b = cleaned[-2], cleaned[-1]
            v1 = (b[0]-a[0], b[1]-a[1])
            v2 = (p[0]-b[0], p[1]-b[1])
            l1, l2 = math.hypot(*v1), math.hypot(*v2)
            if l1 > 1 and l2 > 1 and (v1[0]*v2[0] + v1[1]*v2[1]) / (l1*l2) < -0.9 and l1 < 50 and l2 < 50:
                cleaned.pop()
        if not cleaned or math.hypot(p[0]-cleaned[-1][0], p[1]-cleaned[-1][1]) > 1.0:
            cleaned.append(p)
    return cleaned

def is_bridge_pt(rid, x, y):
    if -965 <= x <= -895 and 330 <= y <= 380:
        return True
    if rid in ("2", "3") and -810 <= x <= -610 and -1190 <= y <= -1140:
        return True
    if -140 <= x <= -70 and 2110 <= y <= 2160:
        return True
    return False

def is_underpass_pt(rid, x, y):
    if -525 <= x <= -485 and 405 <= y <= 530:
        return True
    if rid in ("1", "1A", "8") and -785 <= x <= -750 and -1190 <= y <= -1140:
        return True
    return False

def resample_path(rid, pts):
    out_pts, out_modes = [], []
    for i in range(len(pts) - 1):
        ax, ay = pts[i]; bx, by = pts[i+1]
        L = math.hypot(bx - ax, by - ay)
        if L < 0.2:
            continue
        mx, my = (ax + bx) / 2, (ay + by) / 2
        step = 3.0 if is_bridge_pt(rid, mx, my) else 8.0
        nseg = max(1, int(math.ceil(L / step)))
        for k in range(nseg):
            f = k / nseg
            x = round(ax + (bx - ax) * f, 1)
            y = round(ay + (by - ay) * f, 1)
            if out_pts and math.hypot(x - out_pts[-1][0], y - out_pts[-1][1]) < 0.4:
                continue
            m = -1 if is_underpass_pt(rid, x, y) else (1 if is_bridge_pt(rid, x, y) else 0)
            out_pts.append([x, y])
            out_modes.append(m)
    lx, ly = round(pts[-1][0], 1), round(pts[-1][1], 1)
    if not out_pts or math.hypot(lx - out_pts[-1][0], ly - out_pts[-1][1]) > 0.4:
        m = -1 if is_underpass_pt(rid, lx, ly) else (1 if is_bridge_pt(rid, lx, ly) else 0)
        out_pts.append([lx, ly])
        out_modes.append(m)
    return out_pts, out_modes

def remove_reversals(pts):
    res = list(pts)
    changed = True
    while changed:
        changed = False
        i = 1
        while i < len(res) - 1:
            a, b, c = res[i-1], res[i], res[i+1]
            v1 = (b[0]-a[0], b[1]-a[1])
            v2 = (c[0]-b[0], c[1]-b[1])
            l1, l2 = math.hypot(*v1), math.hypot(*v2)
            if l1 > 0.2 and l2 > 0.2:
                dot = (v1[0]*v2[0] + v1[1]*v2[1]) / (l1*l2)
                if dot < -0.88:
                    res.pop(i)
                    changed = True
                    continue
            i += 1
    return res

def match_route(rid, raw_pts, node_xy, adj, ntree):
    pts = clean_raw_path(rid, raw_pts)
    line = LineString(pts)
    anchors = []
    d = 0.0
    while d < line.length:
        p = line.interpolate(d)
        anchors.append((p.x, p.y))
        d += 110.0
    anchors.append(pts[-1])

    anchor_nodes = []
    for ax, ay in anchors:
        nid = nearest_node(ntree, node_xy, adj, ax, ay, max_r=80.0)
        if not anchor_nodes or anchor_nodes[-1] != nid:
            anchor_nodes.append(nid)

    full_nodes = [anchor_nodes[0]]
    for i in range(len(anchor_nodes) - 1):
        u, v = anchor_nodes[i], anchor_nodes[i+1]
        if u == v:
            continue
        sub = astar(node_xy, adj, u, v, guide_line=line)
        if sub is None:
            sub = astar(node_xy, adj, u, v, guide_line=None)
        if sub is None:
            print(f"  WARN {rid}: disconnected {u}->{v} ({node_xy[u]} -> {node_xy[v]})")
            full_nodes.append(v)
        else:
            full_nodes.extend(sub[1:])

    dedup = []
    for nid in full_nodes:
        if len(dedup) >= 2 and dedup[-2] == nid:
            dedup.pop()
        elif not dedup or dedup[-1] != nid:
            dedup.append(nid)

    xy = [node_xy[nid] for nid in dedup]
    xy = remove_reversals(xy)
    return resample_path(rid, xy)

def main():
    blds, btree, osm_roads = load_osm()
    print(f"Loaded {len(blds)} non-underpass buildings, {len(osm_roads)} OSM driveable ways")
    node_xy, adj, node_pts, ntree = build_road_graph(blds, btree, osm_roads)
    print(f"Graph: {len(node_xy)} nodes, {sum(len(v) for v in adj.values())//2} edges")

    bus = json.load(open(BUS_PATH))
    out = {}
    for rid, r in bus.items():
        new_pts, new_modes = match_route(rid, r["path"], node_xy, adj, ntree)
        out[rid] = dict(r)
        out[rid]["path"] = new_pts
        out[rid]["modes"] = new_modes
        b_cnt = sum(1 for m in new_modes if m == 1)
        u_cnt = sum(1 for m in new_modes if m == -1)
        print(f"Route {rid}: {len(r['path'])} -> {len(new_pts)} pts (bridge={b_cnt}, underpass={u_cnt})")

    with open(BUS_PATH, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("Wrote", BUS_PATH)

if __name__ == "__main__":
    main()