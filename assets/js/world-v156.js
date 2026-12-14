/* v156: Joe's v155 review, measured from the Google satellite (registered to the Esri World Imagery z19 tiles and the OSM community-centre
   footprint, about 3.83 px/m), heights scaled from the parked car in his Street View (52.6253657, 1.7349015, heading 165, looking SOUTH).
   Kill switch IE_V156=false (also restores the v154 bungalow row, the v155 wall/grass/bollards and the old Beatty Close north-side bungalows).
   1. Low curved brick wall (1.25 m with brick coping): west leg along the alley edge e -112.3 from n 2409.6, curved corner, then east along
      n 2405 to the centre's original west wall (e -95). Paved parking bay e -112.1..-106 inside it, grass e -106..-95.2 (the "small green").
   2. Two pale concrete bollards, 0.9 m (bonnet height), on the alley just west of that wall, left (west) of where the white car parks:
      (-114.3, 2407.9) and (-113.3, 2407.2), from the two white dots with north shadows in the satellite.
   3. Bungalow row 1 directly south of the centre: two blocks e -118..-95.8 and -93.2..-77.5, n 2391.2..2400.5, rear gardens to n 2379.
      Row 2 facing Bill's flats: straight terrace e -120..-78.3, n 2355..2364.3, plus the angled west wing along the close.
      Single storey (2.4 m eaves, ridge +2.1 m), brick walls in the same brick texture as the v109 flats skin, brown tiled roofs. No labels, no numbers. */
export function initV156({ T, S, warp, fx }) {
  const info = { built: [], errs: [] }; fx.v156Info = info; window.__fx156 = info;
  /* debug-only top-down snapshot for headless checks (no effect on play) */
  if (/[?&]dbg=1/.test(location.search)) info.top = (e, n, h) => { /* v178: debug camera only with ?dbg=1 */ const R = fx.renderer; if (!R) return null; let root = S; while (root.parent) root = root.parent; const c = new T.PerspectiveCamera(50, R.domElement.width / R.domElement.height, 0.5, 2000); c.position.set(e, h, -n); c.up.set(0, 0, -1); c.lookAt(e, 0, -n); c.updateMatrixWorld(); R.render(root, c); return R.domElement.toDataURL('image/jpeg', 0.9); };
  if (window.IE_V156 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v156 ' + k, e); info.errs.push(k + ': ' + e); } };
  const grp = new T.Group(); grp.name = 'v156'; S.add(grp);

  /* brick texture: same recipe as world-v109-facades.js brickCanvas (Joe: that brick look is the one he wants) */
  function brickTex(base = '#8e5a40', mortar = '#c9b8a6') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const k = c.getContext('2d');
    k.fillStyle = mortar; k.fillRect(0, 0, 256, 256); const bw = 28, bh = 14;
    for (let y = 0, row = 0; y < 256; y += bh + 2, row++) { const ox = (row % 2) * (bw / 2);
      for (let x = -bw; x < 256; x += bw + 2) { const shade = ((Math.sin(x * 0.17 + y) + 1) * 0.5) * 18; k.fillStyle = base; k.fillRect(x + ox, y, bw, bh); k.fillStyle = `rgba(0,0,0,${0.04 + shade / 400})`; k.fillRect(x + ox, y, bw, bh); } }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; return tx;
  }
  const BT = brickTex(), BT2 = brickTex('#9a4b33');
  const brickMat = new T.MeshBasicMaterial({ map: BT, side: T.DoubleSide }), wallMat = new T.MeshBasicMaterial({ map: BT2, side: T.DoubleSide });
  const TILE_W = 2.0, TILE_H = 1.2; /* one texture repeat = 9 bricks x 16 courses, about 2.0 m x 1.2 m */
  const M = {}; const col = hex => M[hex] || (M[hex] = new T.MeshBasicMaterial({ color: hex, side: T.DoubleSide }));
  /* box of size L (along u) x th (across) x h, centred on map point (e,n), long axis at angle a (radians, map frame e->n), base y0 */
  function tbox(mat, e, n, L, th, h, a, y0) {
    const g = new T.BoxGeometry(L, h, th); const uv = g.attributes.uv;
    const dims = [[th, h], [th, h], [L, th], [L, th], [L, h], [L, h]];
    if (mat.map) for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / TILE_W, uv.getY(i) * dims[f][1] / TILE_H); }
    const m = new T.Mesh(g, mat); const p = warp(e, n), q = warp(e + Math.cos(a), n + Math.sin(a));
    m.position.set(p.x, y0 + h / 2, p.z); m.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); grp.add(m); return m;
  }
  const solidSeg = (ax, ay, bx, by, th, h) => { if (!fx.addSolid) return; const L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L * th / 2, ny = (bx - ax) / L * th / 2;
    fx.addSolid([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], -9, h); };
  const solidPoly = (pts, h) => { if (fx.addSolid) fx.addSolid(pts, -9, h); };
  function flat(pts, y, hex) { const sh = new T.Shape(pts.map(([e, n]) => { const p = warp(e, n); return new T.Vector2(p.x, p.z); })); const g = new T.ShapeGeometry(sh); g.rotateX(Math.PI / 2);
    const m = new T.Mesh(g, col(hex)); m.position.y = y; grp.add(m); return m; }
  const rect = (e0, n0, e1, n1, y, hex) => flat([[e0, n0], [e1, n0], [e1, n1], [e0, n1]], y, hex);

  /* ---- 1. low curved wall, bay, grass ---- */
  run('bay-wall', () => {
    const R = 1.6, cx = -112.3 + R, cy = 2405.0 + R; const pts = [[-112.3, 2409.6], [-112.3, cy]];
    for (let i = 1; i <= 6; i++) { const t = Math.PI + i / 6 * Math.PI / 2; pts.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]); }
    pts.push([-95.06, 2405.0]); info.wallPts = pts.map(p => p.map(v => +v.toFixed(2)));
    for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      tbox(wallMat, (ax + bx) / 2, (ay + by) / 2, L + 0.02, 0.23, 1.13, a, 0); tbox(col(0x8a4632), (ax + bx) / 2, (ay + by) / 2, L + 0.06, 0.32, 0.12, a, 1.13);
      solidSeg(ax, ay, bx, by, 0.3, 1.45); }
    rect(-112.18, 2405.14, -106, 2412.6, 0.035, 0x8f8e88);       /* paved bay */
    rect(-106, 2405.14, -95.2, 2412.6, 0.035, 0x55803c);          /* small green west of the centre */
    rect(-103, 2411.1, -70, 2424, 0.035, 0x55803c);               /* lawn in front (north) of the centre, as Street View/satellite */
    rect(-118, 2400.6, -95.2, 2404.86, 0.03, 0x9a9890);           /* path strip north of bungalow row 1 */
  });

  /* ---- 2. two concrete bollards ---- */
  run('bollards', () => { info.bollards = [[-114.3, 2407.9], [-113.3, 2407.2]];
    for (const [e, n] of info.bollards) { const g = new T.CylinderGeometry(0.12, 0.14, 0.9, 12); const m = new T.Mesh(g, col(0xcfccc4)); const p = warp(e, n); m.position.set(p.x, 0.45, p.z); grp.add(m);
      const t = new T.Mesh(new T.SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), col(0xdad7cf)); t.position.set(p.x, 0.9, p.z); grp.add(t); }
  });

  /* ---- 3. bungalows ---- */
  const H = 2.4, RISE = 2.1, ROOF = 0x7a4a3a, DOOR = 0x3d4a3a, WIN = 0xdfe8f0;
  /* block along an axis: origin o (front-left corner on the FRONT side), axis angle a, length L, depth D (front -> back), units k, frontIsLeftNormal */
  function block(o, a, L, D, k, label) {
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux; /* v = to the back */
    const at = (u, v) => [o[0] + ux * u + vx * v, o[1] + uy * u + vy * v];
    const c = at(L / 2, D / 2); tbox(brickMat, c[0], c[1], L, D, H, a, 0);
    /* pitched roof, ridge along the long axis, 0.3 m overhang, brown tiles */
    const sh = new T.Shape([new T.Vector2(-(D / 2 + 0.3), 0), new T.Vector2(D / 2 + 0.3, 0), new T.Vector2(0, RISE)]);
    const rg = new T.ExtrudeGeometry(sh, { depth: L + 0.5, bevelEnabled: false }); rg.translate(0, 0, -(L + 0.5) / 2);
    const rm = new T.Mesh(rg, col(ROOF)); const p = warp(c[0], c[1]), q = warp(c[0] + ux, c[1] + uy); rm.position.set(p.x, H, p.z); rm.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x) + Math.PI / 2; grp.add(rm);
    /* gable infill is covered by the extrude caps; doors + windows on the front, small windows at the back */
    const W = L / k;
    for (let i = 0; i < k; i++) { const u0 = i * W;
      let d = at(u0 + W * 0.18, -0.03); tbox(col(DOOR), d[0], d[1], 0.95, 0.06, 2.0, a, 0);
      d = at(u0 + W * 0.5, -0.03); tbox(col(WIN), d[0], d[1], 1.5, 0.06, 1.1, a, 0.9);
      d = at(u0 + W * 0.8, -0.03); tbox(col(WIN), d[0], d[1], 1.1, 0.06, 1.1, a, 0.9);
      d = at(u0 + W * 0.5, D + 0.03); tbox(col(WIN), d[0], d[1], 1.2, 0.06, 0.9, a, 1.1); }
    solidPoly([at(0, 0), at(L, 0), at(L, D), at(0, D)], 5);
    (info.blocks || (info.blocks = [])).push([label, at(0, 0).map(v => +v.toFixed(1)), at(L, D).map(v => +v.toFixed(1))]);
  }
  run('row1', () => {
    /* axis east, v = north: front (doors) on the south/garden side */
    block([-118, 2391.2], 0, 22.2, 9.3, 3, 'row1-west');
    block([-93.2, 2391.2], 0, 15.7, 9.3, 2, 'row1-east');
    rect(-118, 2379, -77.5, 2391.15, 0.03, 0x4d7c39);                 /* rear (south) gardens */
    const TIMB = 0x7a5a38;
    for (const e of [-110.6, -103.2, -95.8, -93.2, -85.35, -77.5, -118]) { tbox(col(TIMB), e, 2385.1, 12.1, 0.06, 1.5, Math.PI / 2, 0); solidSeg(e, 2379.05, e, 2391.1, 0.2, 1.6); }
    tbox(col(TIMB), -97.75, 2379, 40.5, 0.06, 1.6, 0, 0); solidSeg(-118, 2379, -77.5, 2379, 0.2, 1.7);
  });
  run('row2', () => {
    /* front (doors) faces SOUTH to Bill's flats; front gardens down to the close, rear gardens north to the yard behind row 1's fences */
    block([-120, 2355], 0, 20.5, 9.3, 3, 'row2-west');
    block([-99.5, 2355], 0, 21.2, 9.3, 3, 'row2-east');
    const A = [-139.5, 2361.0], B = [-121.5, 2356.0], a = Math.atan2(B[1] - A[1], B[0] - A[0]);
    block(A, a, Math.hypot(B[0] - A[0], B[1] - A[1]), 9.3, 3, 'row2-wing');
    rect(-120, 2349.8, -78.3, 2354.95, 0.03, 0x55803c);              /* front gardens */
    rect(-120, 2364.35, -78.3, 2374, 0.03, 0x4d7c39);                /* rear gardens */
    rect(-120, 2374, -77.5, 2379, 0.03, 0x8f8e88);                   /* paved yard between the two rows' back fences */
    const TIMB = 0x7a5a38;
    for (const e of [-113.17, -106.33, -99.5, -92.43, -85.37, -78.3, -120]) { tbox(col(TIMB), e, 2369.2, 9.6, 0.06, 1.5, Math.PI / 2, 0); solidSeg(e, 2364.4, e, 2374, 0.2, 1.6); }
    tbox(col(TIMB), -99.15, 2374, 41.7, 0.06, 1.6, 0, 0); solidSeg(-120, 2374, -78.3, 2374, 0.2, 1.7);
  });
  return { info, update() {} };
}
