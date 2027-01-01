/* v177 (14 Dec 2026, preview only). Kill switch IE_V177=false.
   1. Jellicoe Road rebuilt from OSM (ways 1328334015, 458706433, 29992269, 1327498331; pelican crossing node 12288278761 at the Caister Road end)
      + Esri z19 imagery + Joe's drone photo (looking west: terraces/semis with low brick garden walls on the left/south, the single-storey
      pantile terrace behind a green railing and the blue-grey metal-roof building on the right/north):
      12.8 m carriageway (OSM width / satellite ~13-15 m): central hatched median 2.4 m with chevrons and solid edges, one 3.4 m lane each way,
      1.8 m advisory cycle lanes with dashed lines and bike symbols, kerbs, 2.2 m pavements, tall grey lamp columns (south side), low red-brick
      garden walls (south), green railing (north, e -350..-280), zebra crossing with Belisha beacons and a buff block-paved apron.
      ambientCG CC0 asphalt / concrete / brick (assets/textures/cc0, credited in LICENSE.txt).
   2. North Denes airfield infield: mown grass (ambientCG Grass) over the satellite-visible grassland instead of the blurry aerial ground.
   Visual only: no collision added, nothing earlier removed. */
export function initV177R({ T, S, warp, fx, LITE }) {
  const info = { built: [], errs: [] }; fx.v177rInfo = info; window.__fx177r = info;
  /* debug-only: render from an arbitrary camera (drone shots in headless checks); no effect on play */
  if (/[?&]dbg=1/.test(location.search)) info.shot = (e, n, h, yaw, pitch) => { /* v178: debug camera only with ?dbg=1 */ const R = fx.renderer; if (!R) return null; let root = S; while (root.parent) root = root.parent; const c = new T.PerspectiveCamera(60, R.domElement.width / R.domElement.height, 0.3, 4000); const p = warp(e, n); c.position.set(p.x, h, p.z); c.rotation.set(pitch, yaw, 0, 'YXZ'); c.updateMatrixWorld(); R.render(root, c); return R.domElement.toDataURL('image/jpeg', 0.88); };
  if (window.IE_V177R === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v177 ' + k, e); info.errs.push(k + ': ' + e); } };
  const grp = new T.Group(); grp.name = 'v177'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const TL = new T.TextureLoader();
  const tex = (u, srgb = true) => { const t = TL.load(u); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  const P = '/assets/textures/cc0/';
  const std = (base, color, off) => new T.MeshStandardMaterial({ map: tex(P + base + '-color.jpg'), normalMap: tex(P + base + '-normal.jpg', false), envMapIntensity: 0.03, color, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const ASPH = std('asphalt', 0xffffff, -5), CONC = std('concrete', 0xe6e2da, -5), BRICK = std('brick', 0xffffff, 0), BUFF = std('brick', 0xe8c89a, -6), GRASS = std('grass', 0xd8e8c8, -1);
  const paint = (c = 0xf7f7f2) => new T.MeshBasicMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9 });
  const WHITE = paint(), BLACK = paint(0x161616);
  const solidM = h => new T.MeshStandardMaterial({ color: h, roughness: 0.7, metalness: 0.2 });
  /* polyline helpers in map e/n */
  function resample(pts, step) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / step)); for (let j = 0; j < k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } o.push(pts[pts.length - 1]); return o; }
  function frame(pts) { /* cumulative s, unit tangent, left normal */ const S2 = resample(pts, 4); let s = 0; return S2.map((p, i) => { const q = S2[Math.min(i + 1, S2.length - 1)], o = S2[Math.max(i - 1, 0)]; const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1; if (i) s += Math.hypot(p[0] - S2[i - 1][0], p[1] - S2[i - 1][1]); return { p, s, t: [dx / L, dy / L], nrm: [-dy / L, dx / L] }; }); }
  function at(F, s) { let i = 1; while (i < F.length - 1 && F[i].s < s) i++; const a = F[i - 1], b = F[i], u = Math.max(0, Math.min(1, (s - a.s) / ((b.s - a.s) || 1))); return { p: [a.p[0] + (b.p[0] - a.p[0]) * u, a.p[1] + (b.p[1] - a.p[1]) * u], t: b.t, nrm: b.nrm }; }
  /* strip between offsets o0..o1 (left-normal metres) from s0..s1; world-space UVs (tile m); lift above ground */
  function strip(F, o0, o1, s0, s1, mat, tile, lift) {
    const pos = [], uv = [], idx = []; let k = 0; const step = 4;
    for (let s = s0; ; s = Math.min(s1, s + step)) {
      const f = at(F, s); for (const o of [o0, o1]) { const [x, z] = W(f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o); pos.push(x, gAt(x, z) + lift, z); uv.push(x / tile, z / tile); }
      if (k) { const b = k * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } k++; if (s >= s1) break; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal) { const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); }
    const m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; m.receiveShadow = true; grp.add(m); return m; }
  /* flat painted quad centred at map point, size L (along a) x w, angle a (map frame), y lift */
  const quads = new Map();
  function mark(mat, e, n, L, w, a, lift = 0.075) { const [x, z] = W(e, n); const y = gAt(x, z) + lift; const c = Math.cos(a), s = Math.sin(a);
    const pts = [[-L / 2, -w / 2], [L / 2, -w / 2], [L / 2, w / 2], [-L / 2, w / 2]].map(([u, v]) => { const [xx, zz] = W(e + u * c - v * s, n + u * s + v * c); return [xx, y, zz]; });
    if (!quads.has(mat)) quads.set(mat, []); quads.get(mat).push(pts); }
  function flushMarks() { for (const [mat, list] of quads) { const pos = [], idx = []; list.forEach((q, i) => { for (const p of q) pos.push(...p); const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; grp.add(m); } quads.clear(); }
  const box = (mat, e, n, y0, L, h, w, a) => { const [x, z] = W(e, n); const m = new T.Mesh(new T.BoxGeometry(L, h, w), mat); m.position.set(x, gAt(x, z) + y0 + h / 2, z); m.rotation.y = a; grp.add(m); return m; };
  const angOf = t => Math.atan2(t[1], t[0]);

  /* ---------- 1. Jellicoe Road ---------- */
  const JEL = [[-572, 2675.4], [-568.6, 2675.2], [-539.0, 2674.0], [-480.1, 2673.0], [-383.7, 2671.4], [-337.1, 2670.3], [-240, 2667.4]];
  const HALF = 6.4, MED = 1.2, LANE = 3.4, CYC = 1.8; /* MED + LANE + CYC = 6.4 */
  const JUNC = [{ s: -474, side: -1 }, { s: -447, side: 1 }, { s: -388, side: -1 }]; /* side roads (e of mouth; -1 south, +1 north) from OSM give-way nodes / imagery */
  function buildAll() {
  /* v178: Grok Build's v177 (world-v177.js, from Joe's drone photo) owns Jellicoe Road; this older 12.8 m version only runs if that is off */
  if (window.IE_V177 === false) run('jellicoe', () => {
    const F = frame(JEL), L = F[F.length - 1].s; info.jelLen = +L.toFixed(1);
    const sOfE = e => { let best = 0, bd = 1e9; for (const f of F) { const d = Math.abs(f.p[0] - e); if (d < bd) { bd = d; best = f.s; } } return best; };
    strip(F, -HALF, HALF, 0, L, ASPH, 6, 0.06);
    /* kerbs + pavements, broken at side-road mouths (9 m) */
    for (const side of [1, -1]) { const gaps = JUNC.filter(j => j.side === side).map(j => sOfE(j.s)); let s0 = 0; const segs = []; for (const g of gaps.sort((a, b) => a - b)) { segs.push([s0, g - 4.5]); s0 = g + 4.5; } segs.push([s0, L]);
      for (const [a, b] of segs) { if (b - a < 1) continue; strip(F, side * HALF, side * (HALF + 0.16), a, b, CONC, 1.2, 0.17); strip(F, side * (HALF + 0.16), side * (HALF + 2.36), a, b, CONC, 2.0, 0.15);
        const ff = at(F, a), fb = at(F, b); /* kerb faces */ } }
    /* median: solid edges + chevrons every 6 m (pointing west, direction of the drone shot); breaks of 12 m at the side-road right-turn mouths */
    const medGaps = JUNC.map(j => sOfE(j.s));
    for (let s = 3; s < L - 3; s += 0.5) { if (medGaps.some(g => Math.abs(g - s) < 6)) continue; const f = at(F, s), a = angOf(f.t);
      for (const o of [MED - 0.05, -MED + 0.05]) mark(WHITE, f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o, 0.52, 0.1, a); }
    for (let s = 6; s < L - 6; s += 6) { if (medGaps.some(g => Math.abs(g - s) < 7)) continue; const f = at(F, s), a = angOf(f.t);
      for (const sg of [1, -1]) { const o = sg * MED / 2; const cx = f.p[0] + f.nrm[0] * o + f.t[0] * 0.55, cy = f.p[1] + f.nrm[1] * o + f.t[1] * 0.55; mark(WHITE, cx, cy, 1.55, 0.4, a + sg * 0.75); } }
    /* cycle-lane lines (1 m dash, 1.5 m gap), edge-of-lane, bike symbols every 40 m */
    for (const side of [1, -1]) { const o = side * (MED + LANE); for (let s = 1; s < L - 1; s += 2.5) { const f = at(F, s); mark(WHITE, f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o, 1.0, 0.1, angOf(f.t)); } }
    flushMarks();
    const bikeC = document.createElement('canvas'); bikeC.width = 128; bikeC.height = 256; { const k = bikeC.getContext('2d'); k.strokeStyle = '#fff'; k.lineWidth = 9; k.beginPath(); k.arc(64, 60, 34, 0, 7); k.stroke(); k.beginPath(); k.arc(64, 196, 34, 0, 7); k.stroke();
      k.beginPath(); k.moveTo(64, 60); k.lineTo(64, 120); k.lineTo(40, 150); k.lineTo(64, 196); k.moveTo(64, 120); k.lineTo(90, 160); k.lineTo(64, 196); k.moveTo(46, 110); k.lineTo(82, 110); k.stroke(); }
    const bikeT = new T.CanvasTexture(bikeC); const BIKE = new T.MeshBasicMaterial({ map: bikeT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -10 });
    for (const side of [1, -1]) for (let s = 20; s < L - 10; s += 40) { const f = at(F, s), o = side * (MED + LANE + CYC / 2); const [x, z] = W(f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o);
      const m = new T.Mesh(new T.PlaneGeometry(1.0, 1.8), BIKE); m.rotation.x = -Math.PI / 2; m.rotation.z = angOf(f.t) - Math.PI / 2 + (side > 0 ? Math.PI : 0); m.position.set(x, gAt(x, z) + 0.085, z); grp.add(m); }
    /* zebra crossing + Belisha beacons + buff block-paved apron (photo foreground) */
    const sZ = sOfE(-262), fz = at(F, sZ), az = angOf(fz.t);
    for (let o = -HALF + 0.5; o <= HALF - 0.4; o += 1.0) { if (Math.abs(o) < MED + 0.05 && false) continue; mark(WHITE, fz.p[0] + fz.nrm[0] * o, fz.p[1] + fz.nrm[1] * o, 2.4, 0.5, az + Math.PI / 2 + Math.PI / 2, 0.09); }
    for (const sg of [1, -1]) for (let o = -HALF + 0.3; o < HALF; o += 0.9) { const c = [fz.p[0] + fz.t[0] * sg * 2.2 + fz.nrm[0] * o, fz.p[1] + fz.t[1] * sg * 2.2 + fz.nrm[1] * o]; mark(WHITE, c[0], c[1], 0.2, 0.45, az, 0.09); }
    flushMarks();
    for (const side of [1, -1]) { const o = side * (HALF + 1.26); strip(F, side * (HALF + 0.16), side * (HALF + 2.36), sZ - 2, sZ + 2, BUFF, 0.9, 0.16);
      const bx = fz.p[0] + fz.nrm[0] * (side * (HALF + 0.6)) + fz.t[0] * 1.6, by = fz.p[1] + fz.nrm[1] * (side * (HALF + 0.6)) + fz.t[1] * 1.6; const [x, z] = W(bx, by), y = gAt(x, z) + 0.15;
      for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.36, 10), solidM(i % 2 ? 0x111111 : 0xf2f2f2)); c.position.set(x, y + 0.18 + i * 0.36, z); grp.add(c); }
      const glob = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), new T.MeshBasicMaterial({ color: 0xffb020 })); glob.position.set(x, y + 2.75, z); grp.add(glob); }
    /* lamp columns (tall grey, south side, ~32 m) */
    const LAMP = solidM(0x8d9196), HEAD = new T.MeshBasicMaterial({ color: 0xf5f0dc });
    for (let s = 10; s < L - 5; s += 32) { const f = at(F, s), o = -(HALF + 0.6); const [x, z] = W(f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o), y = gAt(x, z) + 0.15;
      const col = new T.Mesh(new T.CylinderGeometry(0.07, 0.11, 8, 8), LAMP); col.position.set(x, y + 4, z); grp.add(col);
      const [ax, az2] = W(f.p[0] + f.nrm[0] * (o + 0.9), f.p[1] + f.nrm[1] * (o + 0.9)); const arm = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 1.0), LAMP); arm.position.set((x + ax) / 2, y + 7.95, (z + az2) / 2); arm.lookAt(ax, y + 7.95, az2); grp.add(arm);
      const hd = new T.Mesh(new T.BoxGeometry(0.28, 0.1, 0.6), HEAD); hd.position.set(ax, y + 7.88, az2); hd.lookAt(x, y + 7.88, z); grp.add(hd); }
    /* south: low red-brick garden walls at the back of the pavement (0.9 m, 1 m gate gaps every ~7.5 m); north: green railing e -350..-280 */
    for (let s = 2; s < L - 2; s += 7.5) { if (JUNC.some(j => j.side === -1 && Math.abs(sOfE(j.s) - s) < 8)) continue; if (Math.abs(s - sZ) < 3) continue; const f = at(F, s + 3.25), o = -(HALF + 2.5); box(BRICK, f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o, 0.1, 6.5, 0.9, 0.23, -angOf(f.t)); box(solidM(0x9a8a7a), f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o, 1.0, 6.6, 0.07, 0.3, -angOf(f.t)); }
    const GRN = solidM(0x1f5a32); const s0 = sOfE(-350), s1 = sOfE(-280);
    for (let s = s0; s < s1; s += 2.0) { const f = at(F, s), o = HALF + 2.5; const [x, z] = W(f.p[0] + f.nrm[0] * o, f.p[1] + f.nrm[1] * o), y = gAt(x, z) + 0.15; const post = new T.Mesh(new T.BoxGeometry(0.06, 1.1, 0.06), GRN); post.position.set(x, y + 0.55, z); grp.add(post);
      for (let b = 0.2; b < 2.0; b += 0.13) { const g2 = at(F, s + b), [bx, bz] = W(g2.p[0] + g2.nrm[0] * o, g2.p[1] + g2.nrm[1] * o); const bar = new T.Mesh(new T.BoxGeometry(0.025, 1.0, 0.025), GRN); bar.position.set(bx, y + 0.5, bz); grp.add(bar); } }
    { const fa = at(F, (s0 + s1) / 2), o = HALF + 2.5; for (const yy of [0.15, 1.05]) box(GRN, fa.p[0] + fa.nrm[0] * o, fa.p[1] + fa.nrm[1] * o, yy, s1 - s0, 0.05, 0.05, -angOf(fa.t)); }
  });

  /* ---------- 2. airfield infield grass (Esri z18 outline of the mown grassland) ---------- */
  run('airfield-grass', () => {
    const PTS = fx.earth?.airfieldInfield || [[-1034.0, 3604.7], [-1012.3, 3658.7], [-830.9, 3719.9], [-816.4, 3755.9], [-751.1, 3777.5], [-693.1, 3752.3], [-711.2, 3640.7], [-711.2, 3493.2], [-601.7, 3482.4], [-601.7, 3316.8], [-743.9, 3316.8], [-787.4, 3360.0], [-816.4, 3406.8], [-903.4, 3403.2], [-997.7, 3406.8], [-1142.8, 3428.4], [-1251.6, 3432.0], [-1251.6, 3482.4], [-1142.8, 3482.4], [-1034.0, 3482.4]];
    // Use the actual infield outline, not a centre-sampled 8m tile boundary. The terrain owner triangulates it
    // exactly on the rendered grid. Keep the historical grid only as the no-terrain/debug fallback.
    if(fx.earth?.conformSurface){
      const shape=new T.Shape(PTS.map(([e,n])=>{const [x,z]=W(e,n);return new T.Vector2(x,z);}));
      const exact=new T.ShapeGeometry(shape);exact.rotateX(Math.PI/2);const p=exact.attributes.position,uv=exact.attributes.uv;
      for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/6,p.getZ(i)/6);
      const aligned=fx.earth.conformSurface(exact,.035);exact.dispose();
      if(aligned){const m=new T.Mesh(aligned,GRASS);m.material.side=T.DoubleSide;m.name='v177-airfield-infield';grp.add(m);return;}
    }
    /* terrain-following fallback: sampled grid when the terrain owner is unavailable */
    const inside = (x, z) => { let c = false; for (let i = 0, j = PTS.length - 1; i < PTS.length; j = i++) { const [xi, zi] = W(...PTS[i]), [xj, zj] = W(...PTS[j]); if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) c = !c; } return c; };
    const xs = PTS.map(q => W(...q)[0]), zs = PTS.map(q => W(...q)[1]); const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs), G = 8;
    const pos = [], uvs = [], idx = []; const nx = Math.ceil((X1 - X0) / G) + 1, nz = Math.ceil((Z1 - Z0) / G) + 1;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = X0 + i * G, z = Z0 + j * G; pos.push(x, gAt(x, z) + 0.035, z); uvs.push(x / 6, z / 6); }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const cx = X0 + (i + 0.5) * G, cz = Z0 + (j + 0.5) * G; if (!inside(cx, cz)) continue; const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); gg.setIndex(idx); gg.computeVertexNormals();
    const conformed=fx.earth?.conformSurface?.(gg,.035);if(conformed)gg.dispose();const m=new T.Mesh(conformed||gg,GRASS);m.material.side=T.DoubleSide;m.name='v177-airfield-infield';grp.add(m);
  });
  }
  let done = false;
  return { info, update(t) { if (done) return; const gq = window.__groundParts; if (gq && (gq.__terr || t > 25)) { done = true; buildAll(); } } };
}
