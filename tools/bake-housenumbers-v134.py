#!/usr/bin/env python3
"""Bake OSM addr:housenumber points for the GY town (v134).

Nodes and closed ways that already carry addr:housenumber, projected to
local metres (same origin as gy-roads-v121). Missing numbers are skipped;
nothing is guessed. © OpenStreetMap contributors (ODbL).
"""
import json, math, osmium
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PBF = Path('/workspace/osm/norfolk.osm.pbf')
OUT = ROOT / 'assets' / 'data' / 'gy-housenumbers-v134.json'

OLAT, OLON = 52.6035, 1.7365
KX = math.cos(math.radians(OLAT)) * 111320
KY = 110540
E0, N0, E1, N1 = -2000, -4300, 400, 5600

def P(lon, lat):
    return ((lon - OLON) * KX, (lat - OLAT) * KY)

def inbb(e, n):
    return E0 <= e <= E1 and N0 <= n <= N1

def clean(num):
    if num is None:
        return None
    s = ' '.join(str(num).strip().split())
    if not s or s.lower() in ('none', 'null', 'nan', '-') or len(s) > 12:
        return None
    if not any(c.isdigit() for c in s):
        return None
    return s

class H(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.rows = []

    def node(self, n):
        num = clean(n.tags.get('addr:housenumber'))
        if not num:
            return
        try:
            e, nn = P(n.location.lon, n.location.lat)
        except Exception:
            return
        if not inbb(e, nn):
            return
        rec = {'e': round(e, 2), 'n': round(nn, 2), 'num': num}
        st = n.tags.get('addr:street')
        if st:
            rec['s'] = st
        self.rows.append(rec)

    def way(self, w):
        num = clean(w.tags.get('addr:housenumber'))
        if not num:
            return
        try:
            pts = [P(nd.lon, nd.lat) for nd in w.nodes]
        except Exception:
            return
        if len(pts) < 2:
            return
        e = sum(p[0] for p in pts) / len(pts)
        nn = sum(p[1] for p in pts) / len(pts)
        if not inbb(e, nn):
            return
        rec = {'e': round(e, 2), 'n': round(nn, 2), 'num': num}
        st = w.tags.get('addr:street')
        if st:
            rec['s'] = st
        self.rows.append(rec)

def main():
    h = H()
    h.apply_file(str(PBF), locations=True)
    seen, out = set(), []
    for r in h.rows:
        k = (r['num'], round(r['e'], 1), round(r['n'], 1))
        if k in seen:
            continue
        seen.add(k)
        out.append(r)
    out.sort(key=lambda r: (r['n'], r['e'], r['num']))
    payload = {
        'src': 'OpenStreetMap contributors (ODbL), Geofabrik Norfolk extract; addr:housenumber nodes and ways only; v134',
        'origin': {'lat': OLAT, 'lon': OLON},
        'bbox': [E0, N0, E1, N1],
        'count': len(out),
        'points': out,
    }
    OUT.write_text(json.dumps(payload, separators=(',', ':')))
    print('wrote', OUT, 'count', len(out))

if __name__ == '__main__':
    main()
