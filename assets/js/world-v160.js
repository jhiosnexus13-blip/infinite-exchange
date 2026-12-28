/* v160 (13 Dec 2026, preview only).
   Racecourse turf between the OSM rails, cemetery lawns with far fewer graves
   and more than one kind of stone, Bure Park, the academy field and the
   ground that joins it toward Fisher Avenue.
   IE_V160=false puts the old packed headstones back and removes this grass.
   Does not touch the viewpoint room. */
export function initV160({ T, S, warp, LITE }) {
  const info = { errs: [] }; window.__fx160 = info;
  if (window.IE_V160 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v160-grounds'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const mat = (hex, off) => new T.MeshStandardMaterial({ color: hex, roughness: 0.97, metalness: 0, envMapIntensity: 0.03, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const bureTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#3c7430'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453) % 1; const y = (Math.sin(i * 78.233) * 43758.5453) % 1; const px = ((x + 1) % 1) * 128, py = ((y + 1) % 1) * 128; g.fillStyle = (i % 3 === 0) ? 'rgba(84,132,58,0.22)' : (i % 3 === 1 ? 'rgba(42,88,34,0.22)' : 'rgba(104,138,68,0.14)'); g.fillRect(px, py, 3 + (i % 5), 2 + (i % 4)); } const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(0.04, 0.04); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const bureMat = mat(0xffffff, -2); bureMat.map = bureTex;
  const GRASS = { track: mat(0x6d9440, -2), infield: mat(0x3f7a32, -3), bure: bureMat, putt: mat(0x4e8638, -3), field: mat(0x3e8a34, -3), fisher: mat(0x468038, -3), yard: mat(0x3a6b30, -2) };
  const snaps = [];
  let waterHoles = [];
  function lay(pts, material, lift, cutWater) {
    const sh = new T.Shape(pts.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); }));
    if (cutWater && waterHoles.length) {
      let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
      for (const [e, n] of pts) { if (e < minE) minE = e; if (e > maxE) maxE = e; if (n < minN) minN = n; if (n > maxN) maxN = n; }
      const ptIn = (pe, pn) => { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if (((yi > pn) !== (yj > pn)) && (pe < (xj - xi) * (pn - yi) / (yj - yi + 1e-12) + xi)) ins = !ins; } return ins; };
      for (const wp of waterHoles) {
        if (wp.minE > maxE || wp.maxE < minE || wp.minN > maxN || wp.maxN < minN) continue;
        if (!wp.pts.every(([e, n]) => ptIn(e, n))) continue;
        const hp = new T.Path(wp.pts.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); }));
        sh.holes.push(hp);
      }
    }
    let g = new T.ShapeGeometry(sh);
    if (!g.index || g.index.count < 3) { g.dispose(); const r = pts.slice().reverse(); const sh2 = new T.Shape(r.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); })); g = new T.ShapeGeometry(sh2); }
    g.rotateX(Math.PI / 2);
    const m = new T.Mesh(g, material); m.userData.lift = lift; grp.add(m); snaps.push(m); return m;
  }
  function hug() { for (const m of snaps) { const p = m.geometry.attributes.position, lift = m.userData.lift; for (let i = 0; i < p.count; i++) p.setY(i, gAt(p.getX(i), p.getZ(i)) + lift); p.needsUpdate = true; } }
  const dropClose = pts => (pts.length > 2 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) ? pts.slice(0, -1) : pts;
  function grassCourse(rc) {
    const outer = dropClose(rc.outer[0]), inner = dropClose(rc.inner[0]);
    lay(outer, GRASS.track, 0.07);
    lay(inner, GRASS.infield, 0.09);
    info.racecourse = true;
  }
  function grassNamed(data) {
    for (const it of data.items) { lay(it.p, GRASS[it.role] || GRASS.bure, it.role === 'bure' ? 0.05 : 0.08, it.role === 'bure'); info[it.role] = it.id; }
  }
  /* graves: hide the packed v147 grid and lay a much thinner, mixed set on the same OSM yards */
  let rnd = 160; const R = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
  const dLine = (x, y, pts, closed) => { let m = 1e9; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) m = Math.min(m, dSeg(x, y, pts[i], pts[(i + 1) % pts.length])); return m; };
  const CFG = { old: { dx: 16, dz: 11, skip: 0.62, yew: 0.22 }, gorleston_cemetery: { dx: 14, dz: 10, skip: 0.58, yew: 0.16 }, gorleston_crematorium: { dx: 20, dz: 14, skip: 0.74, yew: 0.2 } };
  const stones = [[], [], [], [], []], yews = [];
  function planGraves(D) {
    info.areas = {};
    for (const [key, A] of Object.entries(D.areas)) {
      lay(A.poly, GRASS.yard, 0.04);
      const c = CFG[key]; if (!c) continue;
      const P = A.poly, [x0, x1, y0, y1] = A.bbox, kx = LITE ? 1.4 : 1, kz = LITE ? 1.45 : 1;
      const bb = pts => { let a = 1e9, b = -1e9, c2 = 1e9, d = -1e9; for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > b) b = p[0]; if (p[1] < c2) c2 = p[1]; if (p[1] > d) d = p[1]; } return [a, b, c2, d]; };
      const segs = [...A.paths.map(([w, pts]) => ({ pts, r: w >= 6 ? w / 2 + 2 : w / 2 + 1.3, bb: bb(pts) })), ...A.blds.map(b => ({ pts: b, r: 3, closed: true, bb: bb(b) })), ...(A.water || []).map(b => ({ pts: b, r: 4, closed: true, bb: bb(b) }))];
      const ok = (x, y) => {
        if (!inPoly(P, x, y) || dLine(x, y, P, true) < 3.2) return false;
        for (const s of segs) { if (x < s.bb[0] - s.r || x > s.bb[1] + s.r || y < s.bb[2] - s.r || y > s.bb[3] + s.r) continue; if (s.closed && inPoly(s.pts, x, y)) return false; if (dLine(x, y, s.pts, s.closed) < s.r) return false; }
        return true;
      };
      let n = 0;
      for (let row = 0, x = x0 + 6; x < x1; row++, x += c.dx * kx) {
        const off = (row % 2) * c.dz * 0.45;
        for (let y = y0 + 6 + off; y < y1; y += c.dz * kz) {
          const e = x + (R() - 0.5) * 1.2, nn = y + (R() - 0.5) * 0.8;
          if (R() < c.skip || !ok(e, nn)) continue;
          if (R() < c.yew) { yews.push([e, nn, 0.7 + R() * 0.6]); continue; }
          const kind = R() < 0.42 ? 0 : R() < 0.62 ? 1 : R() < 0.78 ? 2 : R() < 0.9 ? 3 : 4;
          stones[kind].push([e, nn, (R() - 0.5) * 0.4, 0.55 + R() * 0.7, R()]); n++;
        }
      }
      info.areas[key] = n;
    }
    info.graves = stones.reduce((s, a) => s + a.length, 0); info.yews = yews.length;
  }
  function buildGraves() {
    const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Sc = new T.Vector3(), E = new T.Euler(), col = new T.Color();
    const stoneMat = new T.MeshLambertMaterial({ color: 0xffffff });
    const tones = [0x9a9a94, 0xb7b3a8, 0x6e726e, 0x8a8178, 0xc4bfb4, 0x5e625e];
    const put = (mesh, list, place) => { list.forEach((g, i) => { const p = warp(g[0], g[1]); const y = gAt(p.x, p.z); place(mesh, i, p.x, y, p.z, g); }); mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; };
    const mk = (geo, n) => { const m = new T.InstancedMesh(geo, stoneMat, Math.max(n, 1)); m.count = n; m.frustumCulled = false; grp.add(m); return m; };
    const headG = new T.BoxGeometry(0.62, 0.9, 0.14); headG.translate(0, 0.5, 0);
    const crossV = new T.BoxGeometry(0.14, 1.15, 0.12); crossV.translate(0, 0.58, 0);
    const crossH = new T.BoxGeometry(0.55, 0.12, 0.12); crossH.translate(0, 0.82, 0);
    const ledger = new T.BoxGeometry(0.7, 0.12, 1.7); ledger.translate(0, 0.08, 0.2);
    const tomb = new T.BoxGeometry(0.85, 0.55, 1.8); tomb.translate(0, 0.28, 0.15);
    const round = new T.CylinderGeometry(0.28, 0.32, 0.7, 8); round.translate(0, 0.35, 0);
    const heads = mk(headG, stones[0].length), cvs = mk(crossV, stones[1].length), chs = mk(crossH, stones[1].length);
    const leds = mk(ledger, stones[2].length), tombs = mk(tomb, stones[3].length), rnds = mk(round, stones[4].length);
    const paint = (mesh, i, g) => { col.setHex(tones[(g[4] * tones.length) | 0]); mesh.setColorAt(i, col); };
    const stand = (mesh, i, x, y, z, g, sc) => { E.set(0, g[2], 0); Q.setFromEuler(E); V.set(x, y, z); Sc.set(sc[0], g[3], sc[2] || 1); M.compose(V, Q, Sc); mesh.setMatrixAt(i, M); paint(mesh, i, g); };
    put(heads, stones[0], (m, i, x, y, z, g) => stand(m, i, x, y, z, g, [0.85 + g[4] * 0.4, 0, 1]));
    put(cvs, stones[1], (m, i, x, y, z, g) => stand(m, i, x, y, z, g, [1, 0, 1]));
    put(chs, stones[1], (m, i, x, y, z, g) => stand(m, i, x, y, z, g, [1, 0, 1]));
    put(leds, stones[2], (m, i, x, y, z, g) => stand(m, i, x, y, z, g, [1, 0, 1]));
    put(tombs, stones[3], (m, i, x, y, z, g) => stand(m, i, x, y, z, g, [1, 0, 1]));
    put(rnds, stones[4], (m, i, x, y, z, g) => stand(m, i, x, y, z, g, [1, 0, 1]));
    if (yews.length) {
      const tg = new T.CylinderGeometry(0.12, 0.18, 1, 5), fg = new T.ConeGeometry(1.1, 3.8, 6); tg.translate(0, 0.5, 0); fg.translate(0, 2.6, 0);
      const tr = mk(tg, yews.length), fo = mk(fg, yews.length);
      const ym = new T.MeshLambertMaterial({ color: 0x1e3a24 }); tr.material = ym; fo.material = ym;
      yews.forEach((g, i) => { const p = warp(g[0], g[1]); V.set(p.x, gAt(p.x, p.z), p.z); Q.identity(); Sc.set(g[2], g[2], g[2]); M.compose(V, Q, Sc); tr.setMatrixAt(i, M); fo.setMatrixAt(i, M); });
      tr.instanceMatrix.needsUpdate = fo.instanceMatrix.needsUpdate = true;
    }
    info.gravesDone = true;
  }
  let hid = false;
  function hidePacked() { const g = S.getObjectByName('v147-graves'); if (!g) return false; g.visible = false; hid = true; return true; }
  fetch('/assets/data/newtown-extra.json?v=161').then(r => r.json()).then(X => { if (X.racecourse) grassCourse(X.racecourse); hug(); }).catch(e => info.errs.push('race ' + e));
  Promise.all([
    fetch('/assets/data/v160-greens.json?v=161').then(r => r.json()),
    fetch('/assets/data/v188-water-harbour.json?v=188').then(r => r.json()).catch(() => null)
  ]).then(([D, WH]) => {
    if (WH && WH.waterPolys) {
      for (const w of WH.waterPolys) {
        const pts = []; let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
        for (let i = 0; i < w.pts.length; i += 2) { const e = w.pts[i], n = w.pts[i + 1]; pts.push([e, n]); if (e < minE) minE = e; if (e > maxE) maxE = e; if (n < minN) minN = n; if (n > maxN) maxN = n; }
        if (pts.length >= 3 && maxE > -1300 && minE < -450 && maxN > 2400 && minN < 3400) waterHoles.push({ pts, minE, maxE, minN, maxN });
      }
    }
    grassNamed(D); hug();
  }).catch(e => info.errs.push('green ' + e));
  fetch(new URL('../data/v147-graves.json?v=161', import.meta.url)).then(r => r.json()).then(D => { planGraves(D); buildGraves(); hug(); }).catch(e => info.errs.push('graves ' + e));
  let n = 0;
  return { info, update() { hidePacked(); if (n++ < 10) hug(); } };
}
