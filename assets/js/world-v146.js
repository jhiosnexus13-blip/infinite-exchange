/* v146 — Atlantis Tower (the "Arena tower") rebuilt (preview only). IE_V146=false is the kill switch (restores the v69/v107 tower, its inland flatblock and the world-fx stand-in boxes).
   Real building: Atlantis Tower (OSM name "Oasis Tower", way 176937091; also "The Tower Complex", 32 Marine Parade, Great Yarmouth NR30 2EN). Built 1965 on the old coastguard site.
   Sources: Great Yarmouth Mercury (Apr 2026: built 1965, antennas to 26.3 m), EDP (2016: "Atlantis tower - now known as the Tower Complex", "panoramic Oasis Tower"), SIA sale particulars (former hotel on four floors + car-park floor above the leisure complex),
   OSM way 176937091 (octagonal footprint, ~13 m across).
   Position: OSM octagon centre e=-23.5 n=110.5 (world metres from 52.6035N 1.7365E). The old model sat at e=-25 n=107 (postcode centroid), ~3.5 m south and unrotated.
   Orientation: the octagon's edges run at ~11 deg to the world axes (edge bearings -21.8 / 68.2 deg), and the complex outline (way 176937085) is skewed the same way, so the shaft is turned to match.
   v147 heights: hotel roof ~20.5 m = ESTIMATE from planning 06/22/0520/F + 06/26/0084/F (antennas on the hotel roof, tops 25.0-26.3 m AGL, less ~5 m of steelwork/antennas). Tower: no published height; ESTIMATE ~2x the hotel roof: shaft top 34 m, drum 36-41 m, roof apex ~44 m, spire tip ~55 m. Old (v69) tower was ~70 m.
   (v146 note) UNCERTAIN: overall height (no published figure found; the 26.3 m antenna figure is on an unknown roof). Model: shaft top 30 m, drum top ~37 m, roof apex ~40 m, spire tip ~50 m (old model was ~70 m to the spire tip).
   Attached block: Joe's photo says it is on the left (south) as seen from the sea. Modelled as a 6-storey grey/brown block with balconies on the south side of the shaft, over the OSM complex footprint. Its exact extent, height and balcony layout are UNCERTAIN.
   Old tower parts are skipped in world-v69.js / world-fx.js behind the same flag. Plain Lambert/Basic materials, no sprites, so it shows in every graphics layer. Night glow follows fx.env.state.day. */
export function initV146({ T, S, warp, fx, LITE, LOW, P }) {
  const info = { built: [], errs: [] }; fx.v146Info = info; window.__fx146 = info;
  if (window.IE_V146 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v146 ' + k, e); info.errs.push(k + ': ' + e); } };
  const C = { e: -23.5, n: 110.5 }, ROT = -5 * Math.PI / 180; /* local +x = east-ish (sea), +z = south-ish */
  const root = new T.Group(); root.name = 'v146-atlantis'; { const w = warp(C.e, C.n); root.position.set(w.x, 0, w.z); } root.rotation.y = ROT; S.add(root);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  function Merge() { const P = [], C2 = [], col = new T.Color();
    const tri = (a, b, c, hex) => { col.setHex(hex); for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); C2.push(col.r, col.g, col.b); } };
    const quad = (a, b, c, d, hex) => { tri(a, b, c, hex); tri(a, c, d, hex); };
    const boxA = (c, ux, uy, uz, hx, hy, hz, hex) => { const p = (sx, sy, sz) => [c[0] + ux[0] * hx * sx + uy[0] * hy * sy + uz[0] * hz * sz, c[1] + ux[1] * hx * sx + uy[1] * hy * sy + uz[1] * hz * sz, c[2] + ux[2] * hx * sx + uy[2] * hy * sz * 0 + uz[2] * hz * sz];
      const v = [p(-1, -1, -1), p(1, -1, -1), p(1, 1, -1), p(-1, 1, -1), p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)];
      for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]) quad(v[f[0]], v[f[1]], v[f[2]], v[f[3]], hex); };
    const box = (x, y, z, sx, sy, sz, hex) => boxA([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], sx / 2, sy / 2, sz / 2, hex);
    const bar = (a, b, w, hex) => { const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]); if (L < 1e-3) return; const dn = mul(d, 1 / L), h = Math.abs(dn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], ux = nrm(cross(dn, h)), uz = cross(dn, ux); boxA(lerp(a, b, 0.5), ux, dn, uz, w / 2, L / 2, w / 2, hex); };
    /* polygon prism / frustum between y0 and y1, radii r0..r1, N sides, rotated by rot */
    const prism = (cx, cz, y0, y1, r0, r1, N, rot, hex, top, bot) => { const a = [], b = []; for (let i = 0; i < N; i++) { const t = rot + i / N * Math.PI * 2; a.push([cx + Math.cos(t) * r0, y0, cz + Math.sin(t) * r0]); b.push([cx + Math.cos(t) * r1, y1, cz + Math.sin(t) * r1]); }
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; quad(a[i], a[j], b[j], b[i], hex); if (top) tri([cx, y1, cz], b[i], b[j], top); if (bot) tri([cx, y0, cz], a[j], a[i], bot); } };
    return { tri, quad, box, boxA, bar, prism, build(mat) { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C2, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return new T.Mesh(g, mat); } }; }
  const V149 = window.IE_V149 !== false; /* v149: tower on the car-park deck; cream shaft, BLUE glazing, tan/gold cap, blue-grey struts; block + deck are in world-v149.js */
  const BEIGE = 0xdccfae, BEIGE_D = 0xc9bb99, CREAM = 0xe8dfc8, GLASS = V149 ? 0x2f6db3 : 0x1d2b3a, GLASS2 = V149 ? 0x3d86c8 : 0x2a3d52, BLUE = 0x2b6fb5, TEAL = V149 ? 0x5d7488 : 0x1f6f6a, ROOF = V149 ? 0xc8a45e : 0xd5d9dc, ROOF_E = V149 ? 0xb08a48 : 0xbfc4c8, GREY = 0x8d8a82, GREYB = 0x7a756c, RAIL = 0xd9d6cc, WHITE = 0xf0eee6;
  const solid = new Merge(), glow = new Merge(), drumFrame = new Merge();
  const R8 = Math.PI / 8; /* octagon with flat faces on the axes */
  const SHAFT = 5.6, TOP = 34, BLOCK_H = 20.5;
  /* ---------- 1. podium + shaft ---------- */
  run('shaft', () => {
    solid.box(0, 4.6, 0, 13.6, 9.2, 13.6, BEIGE_D); /* base of the tower inside the complex, rises above the OSM podium (~9 m) */
    solid.box(0, 9.4, 0, 14.0, 0.5, 14.0, CREAM);
    solid.box(0, (9.6 + TOP) / 2, 0, SHAFT * 2, TOP - 9.6, SHAFT * 2, BEIGE);
    /* vertical dark glazing strips: 3 per face, full height, with thin beige piers */
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx;
      for (const o of [-3.3, 0, 3.3]) { const cx = nx * (SHAFT + 0.06) + tx * o, cz = nz * (SHAFT + 0.06) + tz * o; solid.boxA([cx, (10.4 + TOP - 1.2) / 2, cz], [tx, 0, tz], [0, 1, 0], [nx, 0, nz], 1.15, (TOP - 1.2 - 10.4) / 2, 0.06, GLASS); }
      /* big arched window at the top of the shaft (seen in the reference frames) */
      const cx = nx * (SHAFT + 0.08), cz = nz * (SHAFT + 0.08), w = 3.4, y0 = 20.0, y1 = 27.5;
      solid.boxA([cx, (y0 + y1) / 2, cz], [tx, 0, tz], [0, 1, 0], [nx, 0, nz], w / 2 + 0.25, (y1 - y0) / 2 + 0.2, 0.05, BLUE);
      solid.boxA([nx * (SHAFT + 0.12) + tx * 0, (y0 + y1) / 2, nz * (SHAFT + 0.12)], [tx, 0, tz], [0, 1, 0], [nx, 0, nz], w / 2, (y1 - y0) / 2, 0.05, GLASS2);
      const N = 10; for (let i = 0; i < N; i++) { const t0 = Math.PI * i / N, t1 = Math.PI * (i + 1) / N, p = t => [nx * (SHAFT + 0.12) + tx * Math.cos(t) * w / 2, y1 + Math.sin(t) * w / 2, nz * (SHAFT + 0.12) + tz * Math.cos(t) * w / 2];
        solid.tri([nx * (SHAFT + 0.12), y1, nz * (SHAFT + 0.12)], p(t0), p(t1), GLASS2); }
      for (let k = -1; k <= 1; k++) solid.boxA([nx * (SHAFT + 0.14) + tx * k * w / 3, (y0 + y1) / 2 + 0.6, nz * (SHAFT + 0.14) + tz * k * w / 3], [tx, 0, tz], [0, 1, 0], [nx, 0, nz], 0.07, (y1 - y0) / 2 + 0.6, 0.04, BLUE); /* mullions */
      solid.boxA([nx * (SHAFT + 0.14), y0 + (y1 - y0) * 0.45, nz * (SHAFT + 0.14)], [tx, 0, tz], [0, 1, 0], [nx, 0, nz], w / 2, 0.07, 0.04, BLUE);
      /* night: warm glow in the glazing strips */
      for (const o of [-3.3, 0, 3.3]) glow.boxA([nx * (SHAFT + 0.1) + tx * o, (10.4 + TOP - 1.2) / 2, nz * (SHAFT + 0.1) + tz * o], [tx, 0, tz], [0, 1, 0], [nx, 0, nz], 1.0, (TOP - 1.2 - 10.4) / 2, 0.03, 0xffd79a);
    }
    /* corner pilasters */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) solid.box(sx * SHAFT, (9.6 + TOP) / 2, sz * SHAFT, 0.7, TOP - 9.6, 0.7, CREAM);
  });
  /* ---------- 2. observation drum, brackets, roof, spire ---------- */
  const D0 = 36.2, D1 = 41.0, DR = 9.4;
  run('drum', () => {
    solid.prism(0, 0, TOP, D0 - 1.4, SHAFT * 1.25, 7.0, 8, R8, BEIGE); /* splayed cream neck under the drum */
    solid.prism(0, 0, D0 - 1.4, D0, 7.0, DR + 0.3, 8, R8, CREAM, null, CREAM); /* flared underside / cantilever */
    if (window.IE_V151 === false) solid.prism(0, 0, D0, D1, DR, DR, 8, R8, GLASS); /* window band (v151: transparent glazing + enterable viewpoint room in world-v151.js) */
    solid.prism(0, 0, D0, D0 + 0.9, DR + 0.35, DR + 0.35, 8, R8, CREAM); /* cream sill band under the windows */
    solid.prism(0, 0, D1 - 0.35, D1, DR + 0.2, DR + 0.2, 8, R8, BLUE); /* head rail */
    for (let i = 0; i < 8; i++) { const t = R8 + i / 8 * Math.PI * 2, x = Math.cos(t) * (DR + 0.08), z = Math.sin(t) * (DR + 0.08); drumFrame.bar([x, D0 + 0.9, z], [x, D1, z], 0.55, BLUE); /* corner mullions */
      const tm = R8 + (i + 0.5) / 8 * Math.PI * 2, rr = DR * Math.cos(Math.PI / 8) + 0.06; for (const f of [-1 / 6, 1 / 6]) { const tt = tm + f * Math.PI / 4 * 1.0; const mx = Math.cos(tt) * rr / Math.cos(f * Math.PI / 4), mz = Math.sin(tt) * rr / Math.cos(f * Math.PI / 4); drumFrame.bar([mx, D0 + 0.9, mz], [mx, D1, mz], 0.28, BLUE); } }
    /* curved teal iron brackets under the drum, one under each corner */
    for (let i = 0; i < 8; i++) { const t = R8 + i / 8 * Math.PI * 2, dx = Math.cos(t), dz = Math.sin(t), seg = 7, pts = [];
      for (let k = 0; k <= seg; k++) { const u = k / seg, r = 5.9 + (DR - 0.6 - 5.9) * u, y = (D0 - 6.2) + 4.8 * Math.pow(u, 1.7); pts.push([dx * r, y, dz * r]); }
      for (let k = 0; k < seg; k++) solid.bar(pts[k], pts[k + 1], 0.32, TEAL);
      solid.bar([dx * 5.9, D0 - 6.2, dz * 5.9], [dx * 7.6, D0 - 1.6, dz * 7.6], 0.18, TEAL); /* diagonal strut */
      solid.bar([dx * 6.6, D0 - 4.6, dz * 6.6], [dx * 6.6, D0 - 1.5, dz * 6.6], 0.16, TEAL); }
    /* broad overhanging shallow roof: octagonal pyramid, thin spire */
    solid.prism(0, 0, D1, D1 + 0.5, DR + 2.4, DR + 2.4, 8, R8, ROOF_E, null, 0xa9adb1); /* eaves */
    solid.prism(0, 0, D1 + 0.5, D1 + 3.3, DR + 2.4, 0.6, 8, R8, ROOF, ROOF);
    solid.bar([0, D1 + 3.2, 0], [0, D1 + 13.5, 0], 0.22, 0xdfe3e6); solid.box(0, D1 + 13.7, 0, 0.4, 0.4, 0.4, 0xcc3333);
    /* night glow: warm band in the drum windows */
    if (window.IE_V151 === false) glow.prism(0, 0, D0 + 1.1, D1 - 0.5, DR + 0.04, DR + 0.04, 8, R8, 0xffd27a);
  });
  /* ---------- 3. attached 6-storey block on the south side ---------- */
  if (!V149) run('block', () => {
    /* v147: the block sits WEST (inland) of the shaft, over the OSM wing way 176937093 (e -56..-21, n 99..121, ~35 x 22 m, tower at its east end) inside the complex way 176937085.
       v146 put it on the south side from the photo's "left of the tower", but that wing is centred on the tower north-south and runs inland; from a south-east viewpoint it reads as "left". */
    const X0 = -33, X1 = 0, Z0 = -10.5, Z1 = 11.5, H = BLOCK_H, FH = H / 6; /* local x+ = seaward, z+ = south */
    solid.box((X0 + X1) / 2, H / 2, (Z0 + Z1) / 2, X1 - X0, H, Z1 - Z0, GREY);
    solid.box((X0 + X1) / 2, H + 0.25, (Z0 + Z1) / 2, X1 - X0 + 0.6, 0.5, Z1 - Z0 + 0.6, GREYB);
    solid.box((X0 + X1) / 2, 1.6, (Z0 + Z1) / 2, X1 - X0 + 0.2, 3.2, Z1 - Z0 + 0.2, 0x6b665e);
    const face = (fixed, horiz, a0, a1, out) => {
      for (let fl = 1; fl < 6; fl++) { const y = fl * FH; const n = Math.floor((a1 - a0) / 3.4);
        for (let k = 0; k < n; k++) { const a = a0 + (k + 0.5) * (a1 - a0) / n; const px = horiz === 'x' ? a : fixed + out * 0.06, pz = horiz === 'x' ? fixed + out * 0.06 : a;
          const sx = horiz === 'x' ? 2.0 : 0.08, sz = horiz === 'x' ? 0.08 : 2.0; solid.box(px, y + 1.55, pz, sx, 2.0, sz, GLASS2); glow.box(px + (horiz === 'x' ? 0 : out * 0.03), y + 1.55, pz + (horiz === 'x' ? out * 0.03 : 0), sx * 0.9 + (horiz === 'x' ? 0 : 0.02), 1.8, sz * 0.9 + (horiz === 'x' ? 0.02 : 0), 0xffd9a0);
          const bx = horiz === 'x' ? a : fixed + out * 0.75, bz = horiz === 'x' ? fixed + out * 0.75 : a; solid.box(bx, y + 0.45, bz, horiz === 'x' ? 2.8 : 1.5, 0.18, horiz === 'x' ? 1.5 : 2.8, 0xbdb8ab);
          const rx = horiz === 'x' ? a : fixed + out * 1.45, rz = horiz === 'x' ? fixed + out * 1.45 : a; solid.box(rx, y + 1.0, rz, horiz === 'x' ? 2.8 : 0.08, 0.95, horiz === 'x' ? 0.08 : 2.8, RAIL);
          for (const sg of [-1, 1]) { const ex = horiz === 'x' ? a + sg * 1.4 : fixed + out * 0.75, ez = horiz === 'x' ? fixed + out * 0.75 : a + sg * 1.4; solid.box(ex, y + 1.0, ez, horiz === 'x' ? 0.08 : 1.5, 0.95, horiz === 'x' ? 1.5 : 0.08, RAIL); } } } };
    face(Z1, 'x', X0 + 0.6, X1 - 0.6, 1); /* south face */
    face(Z0, 'x', X0 + 0.6, X1 - 0.6, -1); /* north face */
    face(X0, 'z', Z0 + 0.6, Z1 - 0.6, -1); /* west (inland) end */
    for (const [x, z, w, h] of [[-26, -3, 3, 1.6], [-20, 5, 2.4, 1.2], [-12, -4, 3.2, 1.8], [-28, 7, 2, 1.1]]) solid.box(x, H + 0.5 + h / 2, z, w, h, w * 0.8, 0x9a9c9e);
    if (fx.addSolid) { const c = Math.cos(ROT), s = Math.sin(ROT); fx.addSolid([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]].map(([x, z]) => [C.e + x * c + z * s, C.n - (-x * s + z * c)])); }
  });
  run('solids', () => { if (fx.addSolid) { const pts = []; for (const [x, z] of [[-7, -7], [7, -7], [7, 7], [-7, 7]]) { const c = Math.cos(ROT), s = Math.sin(ROT); pts.push([C.e + x * c + z * s, C.n - (-x * s + z * c)]); } fx.addSolid(pts); } });
  const solidMesh = solid.build(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); if (solidMesh) { solidMesh.name = 'v146-atlantis-solid'; root.add(solidMesh); }
  // Separate only the bulky exterior drum mouldings. Viewed from the street these
  // are fully solid/opaque. In the occupied panoramic room the slim interior trim
  // owns the view instead; floor, sill, roof, brackets and collision remain unchanged.
  const drumFrameMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:false,opacity:1,depthWrite:true,toneMapped:false});
  const drumFrameMesh=drumFrame.build(drumFrameMat);
  if(drumFrameMesh){drumFrameMesh.name='v146-exterior-drum-frame';root.add(drumFrameMesh);}
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  const glowMesh = glow.build(glowMat); if (glowMesh) { glowMesh.name = 'v146-atlantis-glow'; glowMesh.renderOrder = 2; root.add(glowMesh); }
  /* ---------- 4. label: real name ---------- */
  run('label', () => { let k = 0; const fix = () => { const L = fx.landmarks && fx.landmarks.tower_complex; let best = null, bd = 1e9;
      if (L) S.traverse(o => { if (!o.isSprite) return; const d = Math.hypot(o.position.x - L.pos.x, o.position.z - L.pos.z); if (d < bd) { bd = d; best = o; } });
      if (best && bd < 3) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, 512, 128); g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5dffc0'; g.fillText('ATLANTIS TOWER', 256, 66);
        best.material.map = new T.CanvasTexture(c); best.material.needsUpdate = true; best.position.y = Math.max(best.position.y, 62); info.label = 'ATLANTIS TOWER'; return; }
      if (++k < 40) setTimeout(fix, 700); }; fix(); });
  let last = -9;
  function update(t) {
    if(drumFrameMesh){const pos=P?.pos;const inView=!!(pos&&window.IE_V152!==false&&fx.v152&&pos.y>=D0+.6&&pos.y<D1&&Math.hypot(pos.x-root.position.x,pos.z-root.position.z)<9.1);drumFrameMesh.visible=!inView;info.panoramicInterior=inView;}
    if (t - last < 0.5) return; last = t; const day = fx.env && fx.env.state ? fx.env.state.day : 1; const night = Math.max(0, Math.min(1, (0.55 - day) / 0.35)); glowMat.opacity = night * 0.85; drumFrameMat.color.setScalar(1-.40*night); if (glowMesh) glowMesh.visible = night > 0.02; }
  info.site = { e: C.e, n: C.n, rotDeg: -5 }; console.info('[IE] v146 ready', info);
  return { info, update };
}
