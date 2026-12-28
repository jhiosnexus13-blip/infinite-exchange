/* v138 — real-life pass (preview only). Sources: OpenStreetMap (ODbL, Overpass), Historic England list entries, press for Havenbridge House.
   1. Havenbridge House (OSM way 175551041, North Quay): 1973 seven-storey office block, 2014-16 re-clad; not in the baked OSM extract, built here from the OSM footprint.
   2. North Quay frontage: the OSM buildings along the quay re-drawn as 2-3 storey houses; the five Historic England listed ones (51, 55, 56-57, 80, 81-82) use their listed storeys/materials.
   3. Town Hall (Hall Plain) + Star Hotel (24 Hall Quay): facade pass over the existing footprints (brick/terracotta, sashes; flint ground floor + half-timbered upper floors + canted gabled bay).
   4. Market Gates: Regent Boulevard / Temple Road PSV lanes run under the centre; walkable undercroft + moving First-style buses; collision corridor (fx.corr).
   5. St George's Park + Bure Park: OSM paths, plus capped instanced trees, benches, bins, lamps. Flag IE_V138=false disables. */
export function initV138({ T, S, warp, fx, LITE, LOW, CAM }) {
  const info = { houses: 0, trees: 0, buses: 0, errs: [] };
  fx.v138Info = info; window.__fx138 = info;
  const upd = [];
  const M = c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
  const B = c => new T.MeshBasicMaterial({ color: c });
  const d = new T.Object3D();
  const W = (e, n, y = 0) => { const w = warp(e, n); return [w.x, y, w.z]; };
  const run = (k, f) => { try { f(); } catch (e) { console.warn('v138 ' + k, e); info.errs.push(k + ': ' + e); } };

  /* ---------- tiny batching helpers ---------- */
  function Mesher() { const P = [], C = []; const col = new T.Color();
    const tri = (a, b, c, hex) => { col.setHex(hex); for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); C.push(col.r, col.g, col.b); } };
    const quad = (a, b, c, e, hex) => { tri(a, b, c, hex); tri(a, c, e, hex); };
    const build = () => { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); return m; };
    return { tri, quad, build }; }
  function Inst(geo, mat, cap) { const A = []; return { add(e, n, y, ry, sx = 1, sy = 1, sz = 1, hex) { if (A.length < cap) A.push([e, n, y, ry, sx, sy, sz, hex]); },
    build(parent) { if (!A.length) return null; const m = new T.InstancedMesh(geo, mat, A.length); const c = new T.Color();
      A.forEach((a, i) => { const w = warp(a[0], a[1]); d.position.set(w.x, a[2], w.z); d.rotation.set(0, a[3], 0); d.scale.set(a[4], a[5], a[6]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (a[7] != null) { c.setHex(a[7]); m.setColorAt(i, c); } });
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; parent.add(m); return m; } }; }
  const unit = new T.BoxGeometry(1, 1, 1);
  /* world rotation about Y for a box whose local +z should point along the outward normal (nE, nN) */
  const ryN = (nx, ny) => Math.atan2(nx, -ny);

  fetch('/assets/data/v138.json?v=179').then(r => r.json()).then(D => {
    const root = new T.Group(); root.name = 'v138'; S.add(root);

    /* ======== 1. Havenbridge House ======== */
    run('hbh', () => {
      const pts = D.hh, FL = 3.6, N = 7, H = FL * N, g = new T.Group(); g.name = 'havenbridge-house';
      const sh = new T.Shape(); pts.forEach(([e, n], i) => { const w = warp(e, n); i ? sh.lineTo(w.x, -w.z) : sh.moveTo(w.x, -w.z); });
      const eg = new T.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false }); eg.rotateX(-Math.PI / 2);
      g.add(new T.Mesh(eg, M(0xd6d9dd)));
      const glass = new Inst(unit, B(0x2a3d57), 220), band = new Inst(unit, B(0xf3f3f0), 160), dark = new Inst(unit, M(0x4a4d52), 40);
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 5) continue;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
        /* outward normal: the polygon is wound so test with a probe point */
        let nx = ty, ny = -tx; const inside = (x, y) => { let c = false; for (let p = 0, q = pts.length - 1; p < pts.length; q = p++) { const [xi, yi] = pts[p], [xj, yj] = pts[q]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
        if (inside(mx + nx * 0.6, my + ny * 0.6)) { nx = -nx; ny = -ny; }
        const ry = ryN(nx, ny);
        for (let k = 0; k < N; k++) { glass.add(mx + nx * 0.1, my + ny * 0.1, k * FL + 1.95, ry, L - 1.4, 1.5, 0.2); band.add(mx + nx * 0.14, my + ny * 0.14, k * FL + 0.55, ry, L, 0.22, 0.28); }
        band.add(mx + nx * 0.14, my + ny * 0.14, H + 0.4, ry, L, 0.8, 0.3); }
      glass.build(g); band.build(g);
      /* plant room + the Coastguard radio mast still on the roof */
      let cx = 0, cy = 0; pts.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
      const pr = new T.Mesh(new T.BoxGeometry(11, 3, 5), M(0xc4c8cc)); const w0 = warp(cx - 3, cy + 3); pr.position.set(w0.x, H + 1.5, w0.z); pr.rotation.y = -0.74; g.add(pr);
      const mast = new T.Mesh(new T.CylinderGeometry(0.1, 0.18, 13, 6), M(0x9a9ea3)); mast.position.set(w0.x + 2, H + 3 + 6.5, w0.z + 1); g.add(mast);
      for (const y of [9, 11.5]) { const arm = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 0.08), M(0x9a9ea3)); arm.position.set(w0.x + 2, H + 3 + y, w0.z + 1); g.add(arm); }
      const red = new T.Mesh(new T.SphereGeometry(0.28, 6, 4), B(0xff2a2a)); red.position.set(w0.x + 2, H + 3 + 13.2, w0.z + 1); g.add(red);
      root.add(g); if (fx.addSolid) fx.addSolid(pts.map(p => [p[0], p[1]])); info.hbh = { storeys: N, h: H };
    });

    /* ======== 2. North Quay frontage ======== */
    run('nq', () => {
      const ms = Mesher(), glass = new Inst(unit, B(0x26303c), 700), frame = new Inst(unit, B(0xf1ede2), 700), door = new Inst(unit, M(0x2c4a3a), 80), shopG = new Inst(unit, B(0x1c2a35), 20), dorm = new Inst(unit, M(0x6a6d70), 30);
      const tri = (a, b, c, hex) => ms.tri(a, b, c, hex);
      for (const h of D.houses) {
        const p = h.p, n = p.length, eave = h.eave, ridge = h.ridge;
        for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; ms.quad(W(a[0], a[1], 0), W(b[0], b[1], 0), W(b[0], b[1], eave), W(a[0], a[1], eave), h.wall); }
        const [cx, cy, lu, lv, ang] = h.obb, flat = ridge - eave < 1.5, ca = Math.cos(ang), sa = Math.sin(ang);
        if (flat) { const tr = T.ShapeUtils.triangulateShape(p.map(([e, nn]) => { const w = warp(e, nn); return new T.Vector2(w.x, -w.z); }), []);
          for (const f of tr) { const q = f.map(i => W(p[i][0], p[i][1], eave + 0.25)); ms.tri(q[0], q[1], q[2], 0x6d7075); } }
        else { const hu = lu / 2 + 0.35, hv = lv / 2 + 0.35, P = (u, v, y) => W(cx + u * ca - v * sa, cy + u * sa + v * ca, y);
          if (lu >= lv) { ms.quad(P(-hu, -hv, eave), P(hu, -hv, eave), P(hu, 0, ridge), P(-hu, 0, ridge), h.roof); ms.quad(P(-hu, hv, eave), P(hu, hv, eave), P(hu, 0, ridge), P(-hu, 0, ridge), h.roof); tri(P(-hu + 0.35, -hv + 0.35, eave), P(-hu + 0.35, hv - 0.35, eave), P(-hu + 0.35, 0, ridge - 0.05), h.wall); tri(P(hu - 0.35, -hv + 0.35, eave), P(hu - 0.35, hv - 0.35, eave), P(hu - 0.35, 0, ridge - 0.05), h.wall); }
          else { ms.quad(P(-hu, -hv, eave), P(-hu, hv, eave), P(0, hv, ridge), P(0, -hv, ridge), h.roof); ms.quad(P(hu, -hv, eave), P(hu, hv, eave), P(0, hv, ridge), P(0, -hv, ridge), h.roof); tri(P(-hu + 0.35, -hv + 0.35, eave), P(hu - 0.35, -hv + 0.35, eave), P(0, -hv + 0.35, ridge - 0.05), h.wall); tri(P(-hu + 0.35, hv - 0.35, eave), P(hu - 0.35, hv - 0.35, eave), P(0, hv - 0.35, ridge - 0.05), h.wall); } }
        if (h.f) { const [ax, ay, bx, by, nx, ny] = h.f, L = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / L, ty = (by - ay) / L, ry = ryN(nx, ny), fh = eave / h.fl, bays = Math.max(1, Math.round(L / 2.6)), shop = h.listed === '55' || h.listed === '56-57';
          for (let k = 0; k < bays; k++) { const t = (k + 0.5) / bays * L, ex = ax + tx * t + nx * 0.2, ey = ay + ty * t + ny * 0.2, mid = k === Math.floor(bays / 2) && !shop;
            for (let fl = 0; fl < h.fl; fl++) { if (fl === 0 && shop) continue; if (fl === 0 && mid) { door.add(ex, ey, 1.05, ry, 1.1, 2.1, 0.18); continue; } const y = fl * fh + fh * 0.58;
              frame.add(ex, ey, y, ry, 1.2, 1.65, 0.12); glass.add(ex + nx * 0.05, ey + ny * 0.05, y, ry, 0.9, 1.35, 0.14); } }
          if (shop) { const mxp = ax + tx * L / 2 + nx * 0.22, myp = ay + ty * L / 2 + ny * 0.22; shopG.add(mxp, myp, 1.35, ry, L * 0.8, 2.3, 0.16); frame.add(mxp + nx * 0.05, myp + ny * 0.05, 3.0, ry, L * 0.84, 0.5, 0.3); }
          if (h.fl === 2 && !flat && (h.listed === '51' || h.listed === '55')) for (const t of [0.3, 0.7]) dorm.add(ax + tx * L * t + nx * -0.9, ay + ty * L * t + ny * -0.9, eave + 1.0, ry, 1.3, 1.5, 1.3); }
        info.houses++; }
      const m = ms.build(); if (m) root.add(m); glass.build(root); frame.build(root); door.build(root); shopG.build(root); dorm.build(root);
      /* quay-side kerb: bollards + lamps */
      const bol = new Inst(new T.CylinderGeometry(0.18, 0.22, 0.75, 6), M(0x1d2226), 60), lp = new Inst(new T.CylinderGeometry(0.06, 0.08, 4.4, 5), M(0x2b2f33), 20), lh = new Inst(unit, B(0xffe6a8), 20);
      for (const [e, n] of D.bolls) bol.add(e, n, 0.38, 0); for (const [e, n] of D.lamps) { lp.add(e, n, 2.2, 0); lh.add(e, n, 4.45, 0, 0.5, 0.14, 0.26); }
      bol.build(root); lp.build(root); lh.build(root);
    });

    /* ======== 3. Town Hall + Star Hotel facades ======== */
    run('civic', () => {
      const ms = Mesher(), gl = new Inst(unit, B(0x242a35), 400), fr = new Inst(unit, B(0xe6dcc6), 400), bands = new Inst(unit, M(0xc9825a), 80), tim = new Inst(unit, M(0x2b1d14), 260), por = new Inst(unit, M(0xe3d8c3), 12), drk = new Inst(unit, B(0x1b1b1d), 12);
      const skin = (a, b, n, y0, y1, hex) => ms.quad(W(a[0] + n[0] * 0.07, a[1] + n[1] * 0.07, y0), W(b[0] + n[0] * 0.07, b[1] + n[1] * 0.07, y0), W(b[0] + n[0] * 0.07, b[1] + n[1] * 0.07, y1), W(a[0] + n[0] * 0.07, a[1] + n[1] * 0.07, y1), hex);
      const along = (a, b, t, o, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o]; };
      /* Town Hall (OSM way/relation 2344635; Hall Plain, 1882, J. B. Pearce, Grade II*): red brick + terracotta, three window storeys on the two street fronts */
      for (const [a, b, n] of (window.IE_V139_TOWNHALL_OLD === true ? [[[-750, 275], [-773, 298], [0.7071, 0.7071]], [[-785, 253], [-750, 275], [0.5322, -0.8466]]] : [])) { /* v139 rebuilds the Town Hall */
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = ryN(n[0], n[1]); skin(a, b, n, 0, 17, 0x9a4632);
        const bays = Math.round(L / 3.6);
        for (let k = 0; k < bays; k++) { const q = along(a, b, (k + 0.5) / bays, 0.18, n); for (const y of [2.7, 8.0, 13.2]) { fr.add(q[0], q[1], y, ry, 1.5, 2.55, 0.14); gl.add(q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, y, ry, 1.1, 2.2, 0.16); } }
        for (const y of [5.3, 10.6, 16.2]) { const q = along(a, b, 0.5, 0.2, n); bands.add(q[0], q[1], y, ry, L, 0.38, 0.34); }
        if (n[0] > 0.7) { const q = along(a, b, 0.5, 1.0, n); por.add(q[0], q[1], 2.3, ry, 4.6, 4.6, 2.1); const q2 = along(a, b, 0.5, 2.1, n); drk.add(q2[0], q2[1], 1.4, ry, 2.2, 2.9, 0.1); } }
      /* Star Hotel (24 Hall Quay, Grade II, mid-C17 raised c1890): flint ground floor, half-timbered upper floors, central canted bay, tiled gable */
      if (window.IE_V139_STAR_OLD === true) { const a = [-813, 353], b = [-793, 368], n = [-0.6, 0.8], L = 25, ry = ryN(n[0], n[1]); /* v139 rebuilds the Star Hotel row */ skin(a, b, n, 0, 4.2, 0x7b7f82); skin(a, b, n, 4.2, 15, 0xe6dcc4);
        for (let k = 0; k < 6; k++) { const q = along(a, b, (k + 0.5) / 6, 0.2, n); fr.add(q[0], q[1], 2.1, ry, 1.5, 1.7, 0.14); gl.add(q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, 2.1, ry, 1.1, 1.35, 0.16); if (k !== 2 && k !== 3) for (const y of [6.3, 10.5]) { fr.add(q[0], q[1], y, ry, 1.3, 1.9, 0.14); gl.add(q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, y, ry, 0.95, 1.6, 0.16); } }
        for (let k = 0; k <= 22; k++) { const q = along(a, b, k / 22, 0.22, n); tim.add(q[0], q[1], 8.4, ry, 0.16, 8.4, 0.12); }
        for (const y of [4.2, 8.4, 12.6, 14.9]) { const q = along(a, b, 0.5, 0.24, n); tim.add(q[0], q[1], y, ry, L, 0.2, 0.14); }
        { const q = along(a, b, 0.5, 0.9, n); fr.add(q[0], q[1], 8.4, ry, 6.2, 8.6, 1.5); const g2 = new T.Shape(); g2.moveTo(-3.3, 0); g2.lineTo(3.3, 0); g2.lineTo(0, 3.2); g2.closePath(); const pg = new T.ExtrudeGeometry(g2, { depth: 1.6, bevelEnabled: false }); const pm = new T.Mesh(pg, M(0x8a4b32)); const w = warp(q[0], q[1]); pm.position.set(w.x, 12.7, w.z); pm.rotation.y = ry; root.add(pm);
          for (const s of [-1, 0, 1]) { const qq = along(a, b, 0.5 + s * 0.08, 1.7, n); gl.add(qq[0], qq[1], 8.4, ry, 1.0, 5.2, 0.12); } }
        { const sh = new T.Shape(); sh.moveTo(-12.5, 0); sh.lineTo(12.5, 0); sh.lineTo(12.5, 0.2); sh.lineTo(0, 3.6); sh.lineTo(-12.5, 0.2); sh.closePath(); const rg = new T.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: false }); const rm = new T.Mesh(rg, M(0x8a4b32)); const mid = along(a, b, 0.5, -5, n), w = warp(mid[0], mid[1]); rm.position.set(w.x, 15, w.z); rm.rotation.y = ry; rm.scale.set(1, 0.9, 1); root.add(rm); } }
      const m = ms.build(); if (m) root.add(m); for (const x of [gl, fr, bands, tim, por, drk]) x.build(root);
    });

    /* ======== 5. Parks ======== */
    const parkGroups = [];
    run('parks', () => {
      const k = LITE ? 0.5 : LOW ? 0.7 : 1;
      const trunkG = new T.CylinderGeometry(0.12, 0.2, 2.4, 5), crownG = new T.IcosahedronGeometry(1, 0);
      for (const key of ['sgp', 'bure']) { const P = D.parks[key], g = new T.Group(); g.name = 'v138-' + key;
        /* path ribbons */
        const pm = Mesher(), WD = { footway: 1.8, path: 1.5, cycleway: 2.6, track: 3, service: 3.2, steps: 1.8, pedestrian: 3 }; let segs = 0;
        for (const [kind, pts] of P.paths) { const w = (WD[kind] || 1.8) / 2, hex = (kind === 'cycleway' || kind === 'track' || kind === 'service') ? 0x6f7276 : 0xb6a888;
          for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.2) continue; const nx = -(b[1] - a[1]) / L * w, ny = (b[0] - a[0]) / L * w;
            const steps = Math.max(1, Math.ceil(L / 5));
            for (let st = 0; st < steps; st++) {
              const t0 = st / steps, t1 = (st + 1) / steps;
              const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0];
              const p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
              pm.quad(W(p0[0] + nx, p0[1] + ny, 0.14), W(p0[0] - nx, p0[1] - ny, 0.14), W(p1[0] - nx, p1[1] - ny, 0.14), W(p1[0] + nx, p1[1] + ny, 0.14), hex);
              const ex = nx * 1.12, ey = ny * 1.12;
              pm.quad(W(p0[0] + ex, p0[1] + ey, 0.16), W(p0[0] + nx, p0[1] + ny, 0.16), W(p1[0] + nx, p1[1] + ny, 0.16), W(p1[0] + ex, p1[1] + ey, 0.16), 0x8e8a80);
              pm.quad(W(p0[0] - nx, p0[1] - ny, 0.16), W(p0[0] - ex, p0[1] - ey, 0.16), W(p1[0] - ex, p1[1] - ey, 0.16), W(p1[0] - nx, p1[1] - ny, 0.16), 0x8e8a80);
            } segs++; } }
        const pmesh = pm.build(); if (pmesh) { pmesh.material.polygonOffset = true; pmesh.material.polygonOffsetFactor = -3; pmesh.material.polygonOffsetUnits = -3; g.add(pmesh); }
        /* trees: OSM nodes first (type 0), then the scatter, capped for phones */
        const nT = Math.round(P.trees.length * k), tr = new Inst(trunkG, M(0x5a4332), nT), cr = new Inst(crownG, M(0xffffff), nT), GR = [0x3f6b34, 0x4a7a3a, 0x37602f, 0x5a8442, 0x6a8a3c, 0x7a5a2a];
        P.trees.slice(0, nT).forEach(([e, n, t], i) => { if (key === 'bure' && Math.hypot(e - (-789), n - 2838) < 22) return; const r = ((Math.sin(i * 12.9898 + e * 0.37) * 43758.5453) % 1 + 1) % 1, s = (t ? 1.35 : 1.6) + r * 0.9; tr.add(e, n, 1.2, 0); cr.add(e, n, 1.95 + s * 0.65, r * 6, s, s * (1.0 + r * 0.25), s, GR[Math.floor(r * 5.99)]); });
        tr.build(g); cr.build(g); info.trees += nT;
        /* benches, bins, lamps */
        const seat = new Inst(unit, M(0x7a5a3a), 20), back = new Inst(unit, M(0x6a4c30), 20), leg = new Inst(unit, M(0x2b2f33), 20), bin = new Inst(new T.CylinderGeometry(0.28, 0.25, 0.95, 8), M(0x20352a), 20), lid = new Inst(new T.CylinderGeometry(0.3, 0.3, 0.08, 8), M(0x15221b), 20),
          lp = new Inst(new T.CylinderGeometry(0.06, 0.08, 4.4, 5), M(0x2b2f33), 20), lh = new Inst(unit, B(0xffe6a8), 20);
        for (const [e, n, a] of P.benches) { const vx = Math.cos(a), vz = -Math.sin(a), ry = Math.atan2(vx, vz); /* back sits behind the seat */
          seat.add(e, n, 0.46, ry, 1.7, 0.07, 0.5); back.add(e - vx * 0.22, n + vz * 0.22, 0.78, ry, 1.7, 0.42, 0.06); leg.add(e, n, 0.22, ry, 1.5, 0.42, 0.3); }
        for (const [e, n] of P.bins) { bin.add(e, n, 0.48, 0); lid.add(e, n, 0.97, 0); }
        P.lamps.slice(0, Math.round(P.lamps.length * (LITE ? 0.6 : 1))).forEach(([e, n]) => { lp.add(e, n, 2.2, 0); lh.add(e, n, 4.45, 0, 0.5, 0.14, 0.26); });
        for (const x of [seat, back, leg, bin, lid, lp, lh]) x.build(g);
        root.add(g); parkGroups.push([g, P]); info[key] = { path: segs, trees: nT, benches: P.benches.length, bins: P.bins.length, lamps: P.lamps.length }; }
    });
    let acc = 0; upd.push((t, dt) => { acc += dt; if (acc < 1.5 || !CAM) return; acc = 0; for (const [g, P] of parkGroups) { const c = P.poly[0], w = warp(c[0], c[1]); g.visible = Math.hypot(CAM.position.x - w.x, CAM.position.z - w.z) < 1300; } });
  }).catch(e => { console.warn('v138 data', e); info.errs.push('data: ' + e); });

  /* ======== 4. Market Gates: bus lanes under the centre ======== */
  /* v147: rebuilt from OSM (api 0.6, Dec 2026). Covered lanes under the centre, all covered=yes, maxheight 16'6" (5.03 m):
       Regent Boulevard (way 37804063 + 59556935) PSV-only (access=no psv=yes foot=yes), one-way NORTH (-506,409)->(-514,500)->(-507,525);
       Temple Road (way 37804186) PSV-only, foot=yes, one-way SOUTH (-507,525)->(-503,484)->(-501,460);
       Temple Road (way 37804178) general traffic, one lane, one-way SOUTH (-507,525)->(-499,516)->(-494,488)->(-489,461).
     Pedestrians are allowed on the PSV lanes (foot=yes), so the whole undercroft is walkable; collision is kept only on real pillars (fx.corrSolid) and the
     OSM mall footprints outside the corridor. Buses follow a Catmull-Rom spline of the PSV loop with eased heading (axle-based yaw). */
  run('mg', () => {
    const NORTH = [[-506.0, 409.0], [-505.5, 414.4], [-512.1, 482.6], [-513.7, 499.9], [-513.7, 509.1], [-506.6, 525.0]];
    const SOUTH = [[-506.6, 525.0], [-503.1, 483.6], [-501.2, 460.1]];
    const GEN = [[-506.6, 525.0], [-499, 516], [-495, 507], [-494, 488], [-489, 461]];
    const UND = [NORTH, SOUTH, GEN];
    const ROUTE = [[-511.1, 401.6], [-507.5, 406.6], [-505.9, 409.2], [-505.5, 414.4], [-512.1, 482.6], [-513.7, 499.9], [-513.7, 509.1], [-506.6, 525.0], [-503.1, 483.6], [-501.2, 460.1], [-500.4, 448.1], [-499, 433.6], [-491, 415.1], [-491.2, 406.7], [-490.5, 398.3], [-500, 399.5]];
    const HW = 6.2;
    const rect = (a, b, hw) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * hw, ny = (b[0] - a[0]) / L * hw; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; };
    const disc = (c, r) => { const o = []; for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; o.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); } return o; };
    fx.corr = fx.corr || [];
    const addCorr = pl => { for (let i = 0; i < pl.length - 1; i++) fx.corr.push(rect(pl[i], pl[i + 1], HW)); for (let i = 1; i < pl.length - 1; i++) fx.corr.push(disc(pl[i], HW)); }; /* v147: a disc at every bend closes the outer-corner wedges that were invisible walls */
    for (const pl of UND) addCorr(pl);
    /* mouths past the footprint edge: Regent Road end (under the curved glass), the south apron end, the north end */
    for (const pl of [[[-511.1, 396.0], [-507.5, 406.6], [-505.5, 414.4]], [[-501.2, 463.5], [-500.6, 450.0], [-499, 433.6]], [[-489, 461], [-489.5, 448]], [[-506.6, 525.0], [-506.9, 542.0]]]) addCorr(pl);
    /* real collision inside the undercroft: pillars only. Rows down the two medians between the three lanes, every ~11 m, 0.9 m square. */
    const pillars = [];
    const xAt = (pl, n) => { for (let i = 0; i < pl.length - 1; i++) { const a = pl[i], b = pl[i + 1]; if ((a[1] - n) * (b[1] - n) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]); } return null; };
    for (let n = 468; n <= 508; n += 10) { const xn = xAt(NORTH, n), xs = xAt(SOUTH, n), xg = xAt(GEN, n); if (xn != null && xs != null && Math.abs(xn - xs) > 5) pillars.push([(xn + xs) / 2, n]); if (xg != null && xs != null && Math.abs(xg - xs) > 5) pillars.push([(xg + xs) / 2, n]); }
    const PH = 0.55; const psolid = pillars.map(([e, n]) => [[e - PH, n - PH], [e + PH, n - PH], [e + PH, n + PH], [e - PH, n + PH]]);
    fx.corrSolid = (e, n, r) => { for (const q of psolid) { if (e < q[0][0] - r || e > q[1][0] + r || n < q[0][1] - r || n > q[2][1] + r) continue; if (inP(q, e, n)) return true; for (let i = 0; i < 8; i++) { const a = i * 0.7853981633974483; if (inP(q, e + Math.cos(a) * r, n + Math.sin(a) * r)) return true; } } return false; };
    function inP(p, e, n) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > n) !== (yj > n) && e < (xj - xi) * (n - yi) / (yj - yi) + xi) c = !c; } return c; }
    /* undercroft shell: one ceiling slab per lane at the OSM clearance (16'6" = 5.03 m), outer side walls only, columns on the pillar grid, strip lights */
    const CL = 5.35, g = new T.Group(); g.name = 'v138-undercroft'; S.add(g); const lights = new Inst(unit, B(0xfff0c0), 60), cols = new Inst(unit, M(0x8a8d92), 40);
    UND.forEach((pl, li) => { for (let i = 0; i < pl.length - 1; i++) { const a = pl[i], b = pl[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ry = Math.atan2(tx, -ty);
      const w = warp(mx, my), mk = (sx, sy, sz, ox, oy, col) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), M(col)); m.position.set(w.x + Math.cos(ry) * ox, oy, w.z - Math.sin(ry) * ox); m.rotation.y = ry; g.add(m); };
      mk(HW * 2, 0.5, L + 0.8, 0, CL + 0.25 + li * 0.01, 0x4a4d52);
      for (let t = 4; t < L; t += 9) lights.add(a[0] + tx * t, a[1] + ty * t, CL - 0.1, ry, 0.5, 0.1, 2.2); } });
    /* outer walls: west side of the north lane, east side of the general lane (the lanes' outer edges); the gap between lanes stays open */
    const wall = (pl, side) => { for (let i = 0; i < pl.length - 1; i++) { const a = pl[i], b = pl[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ry = Math.atan2(tx, -ty), w = warp(mx, my);
      if (my < 428 || my > 522) continue; const m = new T.Mesh(new T.BoxGeometry(0.5, CL - 0.1, L + 0.8), M(0x6d7075)); m.position.set(w.x + Math.cos(ry) * side * HW, (CL - 0.1) / 2, w.z - Math.sin(ry) * side * HW); m.rotation.y = ry; g.add(m); } };
    if (window.IE_V151 === false) { wall(NORTH, -1); wall(GEN, 1); } /* v151: these grey side walls read as blocking the openings; the lanes + bus stops are open (pillars stay) */
    for (const [e, n] of pillars) cols.add(e, n, CL / 2, 0, 1.1, CL, 1.1, 0x8a8d92); lights.build(g); cols.build(g);
    /* buses: First-style single-deckers (no logos) around the real PSV loop, on a smoothed closed Catmull-Rom spline */
    const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map(k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)); };
    const N = ROUTE.length, dense = []; for (let i = 0; i < N; i++) { const p0 = ROUTE[(i + N - 1) % N], p1 = ROUTE[i], p2 = ROUTE[(i + 1) % N], p3 = ROUTE[(i + 2) % N], L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), SEG = Math.max(2, Math.ceil(L / 1.5)); for (let k = 0; k < SEG; k++) dense.push(cr(p0, p1, p2, p3, k / SEG)); }
    const pts = dense.concat([dense[0]]), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const TOT = cum[cum.length - 1];
    const at = s => { s = ((s % TOT) + TOT) % TOT; let lo = 1, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < s) lo = m + 1; else hi = m; } const i = lo, f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; };
    /* v190: old Market Gates block buses removed at source; real 3D buses on real routes serve Market Gates */
    const buses = []; const NB = 0;
    for (let k = 0; k < NB; k++) { const b = new T.Group(); const body = new T.Mesh(new T.BoxGeometry(2.5, 2.5, 11.4), M(0x5b2a86)); body.position.y = 1.65; b.add(body);
      const win = new T.Mesh(new T.BoxGeometry(2.54, 0.85, 10.6), B(0x1b2733)); win.position.y = 2.15; b.add(win); const roof = new T.Mesh(new T.BoxGeometry(2.3, 0.15, 11), M(0xe8e8ea)); roof.position.y = 2.95; b.add(roof);
      const skirt = new T.Mesh(new T.BoxGeometry(2.52, 0.5, 11.4), M(0x2a2030)); skirt.position.y = 0.55; b.add(skirt);
      for (const [x, z, col] of [[-0.8, 5.72, 0xfff1b0], [0.8, 5.72, 0xfff1b0], [-0.8, -5.72, 0xff3030], [0.8, -5.72, 0xff3030]]) { const l = new T.Mesh(new T.BoxGeometry(0.4, 0.2, 0.05), B(col)); l.position.set(x, 0.9, z); b.add(l); }
      g.add(b); buses.push({ g: b, s: k * TOT / NB, v: 5.5, yaw: null }); }
    info.buses = NB; info.loopM = Math.round(TOT); info.smooth = 'catmull-rom';
    upd.push((t, dt) => { dt = Math.min(dt, 0.1); for (const u of buses) { u.s += u.v * dt; const f = at(u.s + 4.5), r = at(u.s - 4.5), c = at(u.s), wc = warp(c[0], c[1]), wf = warp(f[0], f[1]), wr = warp(r[0], r[1]);
        /* yaw from the front and rear axle points (the body swings through bends like a real bus), then eased */
        const target = Math.atan2(wf.x - wr.x, wf.z - wr.z); if (u.yaw == null) u.yaw = target; let d = target - u.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); u.yaw += d * (1 - Math.exp(-dt * 7));
        u.g.position.set(wc.x, 0, wc.z); u.g.rotation.y = u.yaw; } });
  });

  return { info, update(t, dt) { for (const f of upd) { try { f(t, dt); } catch (e) { info.errs.push(String(e)); } } } };
}
