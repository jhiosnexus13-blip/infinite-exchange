/* v147 — cemetery graves clipped to the real OSM polygons (preview only). IE_V147_GRAVES=false is the kill switch (v64's old unclipped headstone grid then returns).
   Areas (assets/data/v147-graves.json, baked by tools/build-v147-graves.py from OpenStreetMap, ODbL):
   - Great Yarmouth Old Cemetery, OSM way 175643707 (landuse=cemetery). This single polygon includes the St Nicholas' Minster churchyard side, and replaces v64's rectangular
     headstone grid, which spilled south over the housing streets (its rows 900..956 N sat partly outside the polygon, whose south edge runs ~906-913 N / 920-938 N).
   - Gorleston Cemetery, OSM way 219454768 (Magdalen Way / Crab Lane side) and Gorleston Crematorium grounds, OSM way 219457862 (Bradwell side, Bunnewell Ave/Oriel Ave).
   Rule for every grave: inside the polygon, >= 2.6 m from its edge (fences/hedges/roads), clear of every OSM footway/service/path (half-width + 1.3 m), the world's road centrelines
   (half-width + 2 m), every building footprint (+3 m), water (+4 m) and the v139 churchyard trees/benches. Plain stones + low earth mounds; no names, figures or labels.
   Plain Lambert meshes (instanced, per-instance colour), so every graphics layer shows them. Crematorium grounds are laid sparser (gardens of remembrance). */
export function initV147({ T, S, warp, fx, LITE }) {
  const info = { areas: {}, errs: [] }; fx.v147Info = info; window.__fx147 = info;
  if (window.IE_V147_GRAVES === false) { info.off = true; return { info, update() {} }; }
  let rnd = 147; const R = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
  const dLine = (x, y, pts, closed) => { let m = 1e9; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) m = Math.min(m, dSeg(x, y, pts[i], pts[(i + 1) % pts.length])); return m; };
  const CFG = { old: { dx: 4.3, dz: 2.7, skip: 0.07, yew: 0.012 }, gorleston_cemetery: { dx: 4.3, dz: 2.7, skip: 0.06, yew: 0.012 }, gorleston_crematorium: { dx: 6.2, dz: 3.6, skip: 0.42, yew: 0.02 } };
  fetch(new URL('../data/v147-graves.json?v=147', import.meta.url)).then(r => r.json()).then(D => {
    const stones = [], yews = [];
    for (const [key, A] of Object.entries(D.areas)) {
      const c = CFG[key], P = A.poly, [x0, x1, y0, y1] = A.bbox, kx = LITE ? 1.35 : 1, kz = LITE ? 1.5 : 1; let n = 0;
      const segs = [...A.paths.map(([w, pts]) => ({ pts, r: w >= 6 ? w / 2 + 2 : w / 2 + 1.3, bb: bbox(pts) })), ...A.blds.map(b => ({ pts: b, r: 3, closed: true, bb: bbox(b) })), ...(A.water || []).map(b => ({ pts: b, r: 4, closed: true, bb: bbox(b) }))];
      function bbox(pts) { let a = 1e9, b = -1e9, c2 = 1e9, d = -1e9; for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > b) b = p[0]; if (p[1] < c2) c2 = p[1]; if (p[1] > d) d = p[1]; } return [a, b, c2, d]; }
      const ok = (x, y) => {
        if (!inPoly(P, x, y) || dLine(x, y, P, true) < 2.6) return false;
        for (const s of segs) { if (x < s.bb[0] - s.r || x > s.bb[1] + s.r || y < s.bb[2] - s.r || y > s.bb[3] + s.r) continue; if (s.closed && inPoly(s.pts, x, y)) return false; if (dLine(x, y, s.pts, s.closed) < s.r) return false; }
        for (const q of A.pts || []) if (Math.hypot(x - q[0], y - q[1]) < 2.4) return false;
        return true; };
      const DX = c.dx * kx, DZ = c.dz * kz;
      for (let row = 0, x = x0 + 3; x < x1; row++, x += DX) { const off = (row % 2) * DZ * 0.5 + R() * 0.3;
        for (let y = y0 + 3 + off; y < y1; y += DZ) { const e = x + (R() - 0.5) * 0.4, nn = y + (R() - 0.5) * 0.3; if (R() < c.skip || !ok(e, nn)) continue;
          if (R() < c.yew && ok(e + 2, nn)) { yews.push([e, nn, 0.8 + R() * 0.5]); continue; }
          stones.push([e, nn, (R() - 0.5) * 0.08, 0.75 + R() * 0.5, 0.8 + R() * 0.45, R()]); n++; } }
      info.areas[key] = { graves: n, yewsCount: 0 };
    }
    const nS = stones.length, nY = yews.length; info.total = nS; info.yews = nY;
    const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Sc = new T.Vector3(), col = new T.Color(), E = new T.Euler(), grp = new T.Group(); grp.name = 'v147-graves'; S.add(grp);
    const mk = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, Math.max(n, 1)); m.frustumCulled = false; m.count = n; grp.add(m); return m; };
    const headG = new T.BoxGeometry(0.7, 1.0, 0.16), moundG = new T.BoxGeometry(1.0, 0.16, 2.0); headG.translate(0, 0.5, 0); moundG.translate(0, 0.08, 0);
    const heads = mk(headG, new T.MeshLambertMaterial({ color: 0xffffff }), nS), mounds = mk(moundG, new T.MeshLambertMaterial({ color: 0xffffff }), nS);
    const tones = [0x9a9a94, 0x7d7f7a, 0xb4b1a6, 0x6b6e6b, 0x8d8a82], moundTones = [0x4b6b3a, 0x547443, 0x445f35];
    stones.forEach(([e, n, yaw, h, w, r], i) => { const p = warp(e, n); E.set(0, Math.PI / 2 + yaw, 0); Q.setFromEuler(E);
      /* long axis of the mound runs east-west, stone stands at its west end facing east, like a typical churchyard row */
      V.set(p.x - 0.85, 0, p.z); Sc.set(w, h, 1); M.compose(V, Q, Sc); heads.setMatrixAt(i, M); col.setHex(tones[(r * 5) | 0]); heads.setColorAt(i, col);
      V.set(p.x, 0, p.z); Sc.set(1, 1, 1); M.compose(V, Q, Sc); mounds.setMatrixAt(i, M); col.setHex(moundTones[(r * 37 | 0) % 3]); mounds.setColorAt(i, col); });
    heads.instanceMatrix.needsUpdate = mounds.instanceMatrix.needsUpdate = true; if (heads.instanceColor) heads.instanceColor.needsUpdate = mounds.instanceColor.needsUpdate = true;
    if (nY) { const tg = new T.CylinderGeometry(0.15, 0.2, 1.0, 5), fg = new T.ConeGeometry(1.3, 4.6, 7); tg.translate(0, 0.5, 0); fg.translate(0, 3.0, 0);
      const tr = mk(tg, new T.MeshLambertMaterial({ color: 0x3b2a1e }), nY), fo = mk(fg, new T.MeshLambertMaterial({ color: 0x1f3a26 }), nY);
      yews.forEach(([e, n, s], i) => { const p = warp(e, n); V.set(p.x, 0, p.z); Q.identity(); Sc.set(s, s, s); M.compose(V, Q, Sc); tr.setMatrixAt(i, M); fo.setMatrixAt(i, M); }); tr.instanceMatrix.needsUpdate = fo.instanceMatrix.needsUpdate = true; }
    info.done = true;
  }).catch(e => { console.warn('v147 graves', e); info.errs.push(String(e)); });
  return { info, update() {} };
}
