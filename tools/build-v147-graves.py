#!/usr/bin/env python3
"""v147: bake cemetery polygons + keep-clear data for world-v147.js (OSM, ODbL, fetched 11 Dec 2026 via api.openstreetmap.org).
Areas: Great Yarmouth Old Cemetery (way 175643707, includes St Nicholas' Minster churchyard), Gorleston Cemetery (way 219454768), Gorleston Crematorium (way 219457862).
Coordinates are metres east/north of 52.6035N 1.7365E like every other world data file. Needs /tmp/gc.osm /tmp/cr.osm (OSM API map calls) for the Gorleston paths."""
import json, math, xml.etree.ElementTree as ET, urllib.request
def en(lat, lon): return ((lon - 1.7365) * math.cos(52.6035 * math.pi / 180) * 111320, (lat - 52.6035) * 110540)
def way_poly(w):
    d = json.load(urllib.request.urlopen(f'https://api.openstreetmap.org/api/0.6/way/{w}/full.json'))['elements']
    nd = {e['id']: (e['lat'], e['lon']) for e in d if e['type'] == 'node'}; wy = [e for e in d if e['type'] == 'way'][0]
    return [[round(v, 1) for v in en(*nd[n])] for n in wy['nodes'][:-1]]
def inpoly(p, x, y):
    c = False; j = len(p) - 1
    for i in range(len(p)):
        if (p[i][1] > y) != (p[j][1] > y) and x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]: c = not c
        j = i
    return c
def osm_feats(fn, bb):
    r = ET.parse(fn).getroot(); nodes = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.findall('node')}; paths = []; blds = []; water = []
    for w in r.findall('way'):
        t = {x.get('k'): x.get('v') for x in w.findall('tag')}; pts = [[round(v, 1) for v in en(*nodes[n.get('ref')])] for n in w.findall('nd') if n.get('ref') in nodes]
        if len(pts) < 2 or not any(bb[0] - 30 < p[0] < bb[1] + 30 and bb[2] - 30 < p[1] < bb[3] + 30 for p in pts): continue
        if t.get('highway'): paths.append([3.0 if t['highway'] in ('footway', 'path', 'pedestrian', 'cycleway') else 7.0, pts])
        elif 'building' in t: blds.append(pts[:-1])
        elif t.get('natural') == 'water': water.append(pts[:-1])
    return paths, blds, water
G = json.load(open('assets/data/yarmouth-geo.json')); R = json.load(open('assets/data/gy-roads-v121.json')); V = json.load(open('assets/data/v139.json'))
areas = {}
for key, way, fn in (('old', 175643707, None), ('gorleston_cemetery', 219454768, '/tmp/gc.osm'), ('gorleston_crematorium', 219457862, '/tmp/cr.osm')):
    poly = way_poly(way); xs = [p[0] for p in poly]; ys = [p[1] for p in poly]; bb = (min(xs), max(xs), min(ys), max(ys))
    paths, blds, water = osm_feats(fn, bb) if fn else ([], [], [])
    for r in R['roads']:   # world road centrelines (width in r[1])
        c = r[4]; pts = [[c[i], c[i + 1]] for i in range(0, len(c), 2)]
        if any(bb[0] - 25 < p[0] < bb[1] + 25 and bb[2] - 25 < p[1] < bb[3] + 25 for p in pts): paths.append([r[1] or 5, pts])
    for b in G['buildings']:   # world building footprints
        p = b[1]
        if len(p) < 6: continue
        pts = [[p[i], p[i + 1]] for i in range(0, len(p), 2)]
        if any(bb[0] - 5 < q[0] < bb[1] + 5 and bb[2] - 5 < q[1] < bb[3] + 5 for q in pts): blds.append(pts)
    if key == 'old':   # v139 modelled landmarks (Minster, hall etc.) whose geo footprints were emptied
        for f in V['F']:
            pts = f['p']
            if any(bb[0] - 5 < q[0] < bb[1] + 5 and bb[2] - 5 < q[1] < bb[3] + 5 for q in pts): blds.append(pts)
        blds.append(V['min']); paths.extend([[2.0, V['ring']]] if V.get('ring') and isinstance(V['ring'][0][0], (int, float)) else [])
        for pp in V.get('gpaths', []): paths.append([2.0, pp[1]])
    pts = [[q[0], q[1]] for q in V['ytrees']] + [[q[0], q[1]] for q in V['benches']] if key == 'old' else []
    # keep only features that touch the cemetery bbox, round to 0.1
    areas[key] = {'poly': poly, 'bbox': [round(v) for v in bb], 'paths': paths, 'blds': blds, 'water': water, 'pts': pts}
    print(key, len(poly), 'paths', len(paths), 'blds', len(blds), 'water', len(water))
json.dump({'src': 'OpenStreetMap contributors (ODbL), baked 11 Dec 2026 by tools/build-v147-graves.py; world roads/footprints from yarmouth-geo.json + gy-roads-v121.json + v139.json', 'areas': areas}, open('assets/data/v147-graves.json', 'w'), separators=(',', ':'))
