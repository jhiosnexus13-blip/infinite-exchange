/* v163 (13 Dec 2026, preview only). IE_V163=false removes it.
   Solid seafront land train (Pleasure Beach to North Drive).
   Greater Anglia shuttle on the Wherry line out of the station, as far as the map.
   First 1C and 8, circulating, with a bell.
   Joyland and Pleasure Beach rides you can board. Town Hall pots.
   Gorleston cliff stairs, Ocean Rooms, arcade. Dirt track off Barnard Bridge. */
export function initV163({ T, S, warp, fx, P, LITE }) {
  const info = { errs: [], rides: [] }; window.__fx163 = info;
  if (window.IE_V163 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v163'; S.add(grp);
  const gAt = (x, z, yRef = 2) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, yRef); if (v != null) return v; } catch (e) {} } return 0; };
  /* v190: use yRef=14 except underpasses (mode===-1) so buses ALWAYS sit on Haven/Herring/Breydon/Jellicoe bridge decks */
  const roadY = (x, z, mode = 0) => gAt(x, z, mode === -1 ? 0.2 : 14);
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const BX = new T.BoxGeometry(1, 1, 1);
  const mat = c => new T.MeshBasicMaterial({ color: c });
  const box = (g, c, w, h, d, x, y, z, ry = 0) => { const m = new T.Mesh(BX, mat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const sign = (text, e, n, yaw, w = 4, h = 1.1, lift = 3) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext('2d'); g.fillStyle = '#14181c'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 6; g.strokeRect(4, 4, c.width - 8, c.height - 8);
    g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 58px Arial,sans-serif';
    const lines = String(text).split('\n'); lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + 0.5) / lines.length, c.width * 0.92));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const sg = new T.Group(); const sm = new T.MeshBasicMaterial({ map: t, side: T.FrontSide });
    const f = new T.Mesh(new T.PlaneGeometry(w, h), sm); f.position.z = 0.03; sg.add(f);
    const b = new T.Mesh(new T.PlaneGeometry(w, h), sm); b.position.z = -0.03; b.rotation.y = Math.PI; sg.add(b);
    /* v193: twin steel posts reaching the ground so no world sign floats */
    const postH = Math.max(0.4, lift - h * 0.45);
    for (const sx of [-w * 0.36, w * 0.36]) {
      const p = new T.Mesh(BX, mat(0x2d333b)); p.scale.set(0.11, postH, 0.11); p.position.set(sx, -h * 0.45 - postH * 0.5, 0); sg.add(p);
    }
    const [x, z] = W(e, n); sg.position.set(x, gAt(x, z) + lift, z); sg.rotation.y = yaw; grp.add(sg); return sg;
  };
  const ribbon = (pts, width, color, lift = 0.08) => { for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = W(pts[i][0], pts[i][1]), [x1, z1] = W(pts[i + 1][0], pts[i + 1][1]);
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz) || 0.1;
    const m = new T.Mesh(BX, mat(color)); m.scale.set(width, 0.07, len);
    m.position.set((x0 + x1) / 2, (gAt(x0, z0) + gAt(x1, z1)) / 2 + lift, (z0 + z1) / 2);
    m.rotation.y = Math.atan2(dx, dz); grp.add(m);
  } };
  function fromWorld(wpts) {
    const cum = [0];
    for (let i = 1; i < wpts.length; i++) cum.push(cum[i - 1] + Math.hypot(wpts[i].x - wpts[i - 1].x, wpts[i].z - wpts[i - 1].z, wpts[i].y - wpts[i - 1].y));
    const L = cum[cum.length - 1] || 1;
    const at = s => { s = ((s % L) + L) % L; let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      const a = wpts[lo], b = wpts[Math.min(hi, wpts.length - 1)], f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      const mode = (a.mode === -1 || b.mode === -1) ? -1 : (a.mode === 1 || b.mode === 1) ? 1 : 0;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, dx: b.x - a.x, dz: b.z - a.z, mode }; };
    return { L, at };
  }
  /* v190: insert smooth Catmull-Rom sub-samples at polyline corners so buses turn smoothly around bends & junctions */
  const enPath = (pts, modes) => {
    const raw = pts.map(([e, n, y], idx) => { const [x, z] = W(e, n); const mode = modes ? (modes[idx] || 0) : 0; return { x, z, y: y == null ? roadY(x, z, mode) : y, mode }; });
    if (raw.length < 4) return fromWorld(raw);
    const out = [raw[0]];
    const N = raw.length;
    for (let i = 0; i < N - 1; i++) {
      const p0 = raw[Math.max(0, i - 1)], p1 = raw[i], p2 = raw[i + 1], p3 = raw[Math.min(N - 1, i + 2)];
      const segL = Math.hypot(p2.x - p1.x, p2.z - p1.z);
      const v1x = p1.x - p0.x, v1z = p1.z - p0.z, v2x = p2.x - p1.x, v2z = p2.z - p1.z;
      const l1 = Math.hypot(v1x, v1z), l2 = segL;
      const sharp = (l1 > 0.5 && l2 > 0.5) ? ((v1x * v2x + v1z * v2z) / (l1 * l2) < 0.96) : false;
      const steps = sharp ? Math.min(6, Math.max(2, Math.ceil(segL / 4))) : (segL > 18 ? Math.min(4, Math.ceil(segL / 12)) : 1);
      for (let k = 1; k <= steps; k++) {
        const t = k / steps, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
        const z = 0.5 * ((2 * p1.z) + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);
        const mode = (p1.mode === -1 || p2.mode === -1) ? -1 : (p1.mode === 1 || p2.mode === 1) ? 1 : 0;
        out.push({ x, z, y: roadY(x, z, mode), mode });
      }
    }
    return fromWorld(out);
  };
  function loopPath(e, n, rx, rn, base, amp) {
    const [cx, cz] = W(e, n), pts = [];
    for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rn;
      pts.push({ x, z, y: gAt(x, z) + base + Math.max(0, Math.cos(a)) * amp }); }
    return fromWorld(pts);
  }
  function drawTrack(path, color, posts) {
    let prev = path.at(0);
    for (let i = 1; i <= 36; i++) { const q = path.at(path.L * i / 36), dx = q.x - prev.x, dz = q.z - prev.z, len = Math.hypot(dx, dz) || 0.2;
      const m = new T.Mesh(BX, mat(color)); m.scale.set(1.1, 0.22, len); m.position.set((prev.x + q.x) / 2, (prev.y + q.y) / 2, (prev.z + q.z) / 2); m.rotation.y = Math.atan2(dx, dz); grp.add(m);
      if (posts && i % 3 === 0) { const gy = gAt(q.x, q.z); box(grp, 0x6b5344, 0.25, Math.max(0.4, q.y - gy), 0.25, q.x, gy + (q.y - gy) / 2, q.z); }
      prev = q; }
  }
  const player = () => P || (window.__world && window.__world.player);
  const yawOf = q => Math.atan2(q.dx, q.dz);

  /* ---------- solid land train on the existing floors ---------- */
  function dressTrain() {
    const floors = fx.train && fx.train.api && fx.train.api.floor && fx.train.api.floor.children;
    if (!floors || floors.length < 4) return false;
    const wire = S.getObjectByName('seafront-train-wire'), rings = S.getObjectByName('seafront-train-stops');
    if (wire) wire.visible = false; if (rings) rings.visible = false;
    floors.forEach((fl, i) => {
      const g = new T.Group();
      box(g, 0x2a2a2a, 2.35, 0.28, i ? 6.0 : 4.4, 0, 0.22, 0);
      if (i === 0) { box(g, 0xc8102e, 2.15, 1.35, 2.4, 0, 1.05, 0.7); box(g, 0xf4efe4, 2.2, 0.9, 1.5, 0, 0.7, -0.9); box(g, 0x111, 1.5, 0.55, 0.08, 0, 1.15, 1.85); }
      else { box(g, 0xf7f3ea, 2.25, 0.9, 5.5, 0, 0.75, 0); box(g, 0xc8102e, 2.45, 0.12, 5.7, 0, 2.15, 0); for (const z of [-1.5, 0.2, 1.8]) box(g, 0x6a3a22, 1.9, 0.45, 0.1, 0, 0.85, z); }
      fl.add(g);
    });
    info.landTrain = 'solid, Pleasure Beach to North Drive'; return true;
  }

  /* ---------- Wherry line, station to the edge of the map ---------- */
  /* Wherry Lines, OSM, station throat then west across the north Breydon marshes toward Acle. Not through the town. */
  const railPts = [[-1070.8, 951.2], [-1074.6, 970.1], [-1077.8, 1003.6], [-1080.5, 1023.3], [-1085.6, 1041.1], [-1092.9, 1060.6], [-1101.6, 1080.8], [-1118.2, 1115.5], [-1138.0, 1153.6], [-1148.3, 1172.7], [-1160.8, 1194.7], [-1179.7, 1225.1], [-1194.8, 1248.5], [-1207.9, 1267.9], [-1237.9, 1311.0], [-1259.8, 1341.5], [-1291.3, 1383.2], [-1304.1, 1399.4], [-1327.8, 1429.7], [-1349.7, 1457.6], [-1419.0, 1535.3], [-1444.5, 1559.9], [-1470.4, 1581.0], [-1503.4, 1606.1], [-1542.3, 1633.1], [-1588.0, 1661.2], [-1637.3, 1689.3], [-1718.8, 1727.1], [-1785.0, 1751.0], [-1845.4, 1767.9], [-1910.0, 1782.3], [-1962.2, 1789.6], [-1991.2, 1790.1], [-2041.5, 1791.7], [-2106.0, 1789.4], [-2166.4, 1783.6], [-2237.3, 1771.7], [-2310.6, 1759.3], [-2382.5, 1745.0], [-2482.9, 1723.7], [-2506.9, 1717.5], [-2550.9, 1710.9], [-2582.8, 1706.0]];
  /* v193: twin standard-gauge steel rails (1.435 m) on crushed ballast + instanced sleepers along Wherry Line */
  function offsetPts(pts, off) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      const de = p1[0] - p0[0], dn = p1[1] - p0[1], L = Math.hypot(de, dn) || 1;
      out.push([pts[i][0] + (-dn / L) * off, pts[i][1] + (de / L) * off]);
    }
    return out;
  }
  ribbon(railPts, 3.4, 0x5c574f, 0.05);
  ribbon(offsetPts(railPts, -0.72), 0.11, 0xb2b8bf, 0.19);
  ribbon(offsetPts(railPts, 0.72), 0.11, 0xb2b8bf, 0.19);
  { /* Instanced sleepers on station approach (first ~240 m) */
    const sleepList = [];
    for (let i = 0; i < Math.min(10, railPts.length - 1); i++) {
      const [e0, n0] = railPts[i], [e1, n1] = railPts[i + 1];
      const segL = Math.hypot(e1 - e0, n1 - n0), cnt = Math.max(1, Math.floor(segL / (LITE ? 1.5 : 0.9)));
      const yaw = Math.atan2(e1 - e0, -(n1 - n0));
      for (let k = 0; k < cnt; k++) {
        const f = k / cnt;
        sleepList.push([e0 + (e1 - e0) * f, n0 + (n1 - n0) * f, yaw]);
      }
    }
    if (sleepList.length) {
      const slMat = new T.MeshStandardMaterial({ color: 0x3f362d, roughness: 0.92, metalness: 0.02 });
      const im = new T.InstancedMesh(BX, slMat, sleepList.length);
      const dm = new T.Object3D();
      sleepList.forEach(([e, n, yaw], i) => {
        const [x, z] = W(e, n);
        dm.position.set(x, gAt(x, z) + 0.11, z);
        dm.rotation.set(0, yaw, 0);
        dm.scale.set(2.35, 0.10, 0.22);
        dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
      });
      grp.add(im);
    }
  }
  const rail = enPath(railPts.concat(railPts.slice(1, -1).reverse()));
  const dmu = new T.Group(); dmu.name = 'v163-dmu'; if (window.IE_V188 !== false) dmu.visible = false;
  box(dmu, 0xf4f6f8, 2.7, 3.6, 20, 0, 2.2, -11); box(dmu, 0xf4f6f8, 2.7, 3.6, 20, 0, 2.2, 11); box(dmu, 0xc8102e, 2.72, 3.6, 1.1, 0, 2.2, -1.2); box(dmu, 0xc8102e, 2.72, 3.6, 1.1, 0, 2.2, 1.2); box(dmu, 0x1c242c, 2.4, 0.85, 14, 0, 2.7, -11); box(dmu, 0x1c242c, 2.4, 0.85, 14, 0, 2.7, 11);
  grp.add(dmu);
  const railBus = { s: 0, wait: 0, since: 20 };

  /* v193: Great Yarmouth (Vauxhall) Railway Station — 4 bay platforms, twin rails, buffer stops, waiting area, ticket counter & timetable sample departure boards */
  {
    const stGrp = new T.Group(); stGrp.name = 'v193-gy-station'; grp.add(stGrp);
    const sMat = (c, r = 0.85, m = 0.05) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const sBox = (c, w, h, d, e, n, y, ry = 0, r = 0.85, m = 0.05) => {
      const [x, z] = W(e, n);
      const mesh = new T.Mesh(BX, sMat(c, r, m));
      mesh.scale.set(w, h, d); mesh.position.set(x, gAt(x, z) + y, z); mesh.rotation.y = ry;
      stGrp.add(mesh); return mesh;
    };
    const sBoard = (w, h, e, n, y, ry, draw) => {
      const c = document.createElement('canvas'); c.width = 768; c.height = Math.max(192, Math.round(768 * h / w));
      const ctx = c.getContext('2d'); draw(ctx, c.width, c.height);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
      const [x, z] = W(e, n);
      const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
      mesh.position.set(x, gAt(x, z) + y, z); mesh.rotation.y = ry; stGrp.add(mesh); return mesh;
    };

    // Ballast yard & 4 parallel bay tracks (n=948..1006) + red/white buffer stops at south concourse end
    sBox(0x524d45, 25, 0.12, 62, -1073.5, 977, 0.04, 0, 0.96, 0.0);
    const trackEs = [-1065.4, -1070.8, -1076.6, -1082.0];
    for (const te of trackEs) {
      sBox(0xb2b8bf, 0.11, 0.14, 58, te - 0.72, 977, 0.16, 0, 0.4, 0.7);
      sBox(0xb2b8bf, 0.11, 0.14, 58, te + 0.72, 977, 0.16, 0, 0.4, 0.7);
      // Buffer stop at n=948.4
      sBox(0xc8102e, 2.2, 0.95, 0.55, te, 948.4, 0.58, 0, 0.6, 0.2);
      sBox(0xf5f5f2, 1.9, 0.28, 0.60, te, 948.4, 0.78, 0, 0.5, 0.1);
      for (const bx of [-0.72, 0.72]) sBox(0x2a2d32, 0.24, 0.24, 0.35, te + bx, 948.9, 0.76, 0, 0.4, 0.6);
    }

    // 3 raised concrete platforms serving Platforms 1-4 (east side, central island, west side)
    const plats = [
      { e: -1061.6, w: 3.6, label: 'Platform 1', edge: [-1] },
      { e: -1073.7, w: 3.4, label: 'Platforms 2 & 3', edge: [-1, 1] },
      { e: -1085.6, w: 3.4, label: 'Platform 4', edge: [1] },
    ];
    for (const pl of plats) {
      sBox(0x9ca1a6, pl.w, 0.92, 58, pl.e, 977, 0.46, 0, 0.88, 0.02);
      for (const side of pl.edge) {
        sBox(0xe4c636, 0.18, 0.03, 58, pl.e + side * (pl.w * 0.5 - 0.35), 977, 0.935, 0, 0.7, 0.0);
        sBox(0xd9dad6, 0.22, 0.06, 58, pl.e + side * (pl.w * 0.5 - 0.11), 977, 0.93, 0, 0.8, 0.0);
      }
      // Greater Anglia platform nameboards on twin steel posts
      for (const nn of [958, 984]) {
        sBox(0x222831, 0.09, 2.3, 0.09, pl.e - 0.7, nn, 2.05);
        sBox(0x222831, 0.09, 2.3, 0.09, pl.e + 0.7, nn, 2.05);
        sBoard(1.9, 0.55, pl.e, nn, 2.95, 0, (k, w, h) => {
          k.fillStyle = '#13264a'; k.fillRect(0, 0, w, h);
          k.fillStyle = '#c8102e'; k.fillRect(0, h - 22, w, 22);
          k.fillStyle = '#ffffff'; k.font = 'bold 58px Arial,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
          k.fillText('Great Yarmouth', w / 2, h * 0.36);
          k.fillStyle = '#ffd666'; k.font = 'bold 34px Arial,sans-serif';
          k.fillText(pl.label, w / 2, h * 0.72);
        });
      }
      // Platform waiting benches + lamp posts
      for (const nn of [965, 976, 992]) {
        sBox(0x4c3626, 0.52, 0.10, 1.9, pl.e, nn, 1.38);
        sBox(0x4c3626, 0.08, 0.44, 1.9, pl.e - 0.22, nn, 1.62);
        sBox(0x22262c, 0.48, 0.46, 0.10, pl.e, nn - 0.8, 1.15);
        sBox(0x22262c, 0.48, 0.46, 0.10, pl.e, nn + 0.8, 1.15);
      }
      for (const nn of [954, 972, 990]) {
        sBox(0x2a3038, 0.12, 3.8, 0.12, pl.e, nn, 2.82);
        sBox(0xfff1c4, 0.36, 0.14, 0.36, pl.e, nn, 4.74);
      }
    }

    // Glazed island platform waiting shelter (Platforms 2 & 3)
    sBox(0x2a313c, 2.6, 0.14, 9.5, -1073.7, 970, 3.45, 0, 0.5, 0.4);
    for (const dn of [-4.4, 0, 4.4]) {
      sBox(0x2a313c, 0.12, 2.55, 0.12, -1074.8, 970 + dn, 2.2);
      sBox(0x2a313c, 0.12, 2.55, 0.12, -1072.6, 970 + dn, 2.2);
    }
    const glsMat = new T.MeshBasicMaterial({ color: 0xaad2e8, transparent: true, opacity: 0.26, side: T.DoubleSide });
    { const [gx, gz] = W(-1073.7, 970); const gp = new T.Mesh(new T.PlaneGeometry(9.2, 2.2), glsMat); gp.position.set(gx, gAt(gx, gz) + 2.15, gz); gp.rotation.y = Math.PI / 2; stGrp.add(gp); }

    // South concourse & covered waiting area (n=934..948, e=-1087..-1059)
    sBox(0xb4b1a8, 28, 0.92, 14, -1073.5, 941, 0.46, 0, 0.88, 0.02);
    sBox(0x363e4a, 28.5, 0.24, 14.5, -1073.5, 941, 4.85, 0, 0.65, 0.3);
    for (const pe of [-1086.5, -1073.5, -1060.5]) for (const pn of [935, 947]) sBox(0x2e3540, 0.26, 3.9, 0.26, pe, pn, 2.9);

    // Ticket office counter & self-service ticket machines
    sBox(0x24344d, 7.2, 1.1, 1.2, -1064.5, 936.5, 1.48);
    sBox(0xd9d4c7, 7.3, 0.1, 1.35, -1064.5, 936.5, 2.06);
    sBox(0xc8102e, 0.78, 1.85, 0.65, -1069.5, 936.5, 1.84);
    sBox(0x13264a, 0.78, 1.85, 0.65, -1070.7, 936.5, 1.84);
    // Waiting area seating cluster
    for (const we of [-1078.5, -1082.5]) {
      sBox(0x4c3626, 2.4, 0.10, 0.55, we, 940.5, 1.38);
      sBox(0x4c3626, 2.4, 0.45, 0.08, we, 940.25, 1.62);
      sBox(0x22262c, 0.12, 0.46, 0.52, we - 1.0, 940.5, 1.15);
      sBox(0x22262c, 0.12, 0.46, 0.52, we + 1.0, 940.5, 1.15);
    }

    // Electronic LED Departure Boards mounted on concourse gantry (honestly labelled TIMETABLE SAMPLE)
    const drawDepartures = (k, w, h) => {
      k.fillStyle = '#090c12'; k.fillRect(0, 0, w, h);
      k.strokeStyle = '#c8102e'; k.lineWidth = 8; k.strokeRect(4, 4, w - 8, h - 8);
      k.fillStyle = '#13264a'; k.fillRect(8, 8, w - 16, 62);
      k.fillStyle = '#ffffff'; k.font = 'bold 30px ui-monospace, monospace'; k.textAlign = 'left'; k.textBaseline = 'middle';
      k.fillText('GREAT YARMOUTH · DEPARTURES', 22, 39);
      k.fillStyle = '#ffd166'; k.font = 'bold 20px ui-monospace, monospace'; k.textAlign = 'right';
      k.fillText('TIMETABLE SAMPLE (NOT LIVE)', w - 22, 39);
      k.textAlign = 'left';
      const rows = [
        ['1st', 'xx:17', 'Norwich (via Acle)',     'Plat 2', '35m · Greater Anglia'],
        ['2nd', 'xx:47', 'Norwich (via Reedham)',  'Plat 3', '42m · Greater Anglia'],
        ['3rd', 'xx:17', 'Norwich (via Acle)',     'Plat 2', '35m · Greater Anglia'],
      ];
      rows.forEach((r, i) => {
        const yy = 104 + i * 58;
        k.fillStyle = '#ffbe42'; k.font = 'bold 26px ui-monospace, monospace';
        k.fillText(r[0] + '  ' + r[1] + '  ' + r[2], 22, yy);
        k.fillStyle = '#7de2ff'; k.font = 'bold 22px ui-monospace, monospace';
        k.fillText(r[3] + '  ·  ' + r[4], 22, yy + 24);
      });
      k.fillStyle = '#8fa3c8'; k.font = '18px ui-monospace, monospace';
      k.fillText('Published Wherry Lines hourly service pattern · Not a live feed', 22, h - 22);
    };
    sBox(0x222831, 0.14, 3.6, 0.14, -1075.8, 946.4, 2.72);
    sBox(0x222831, 0.14, 3.6, 0.14, -1071.2, 946.4, 2.72);
    sBoard(4.6, 1.9, -1073.5, 946.4, 3.55, 0, drawDepartures);
    sign('GREAT YARMOUTH STATION\nGreater Anglia · Wherry Lines', -1054.5, 963, Math.PI / 2, 5.8, 1.5, 3.8);
  }
  const [stx, stz] = W(-1073.5, 952); info.station = true;

  /* ---------- First buses. The road line is loaded from the baked street path.
     Until it arrives, nothing runs, so a bus never cuts across the blocks. ---------- */
  const ROUTES = [];
  const buses = [];
  /* v193: outbound (0..L/2, start->end) and return (L/2..L, end->start) destinations match v170-bus-paths.json travel direction */
  const FALLBACK = [
    { id: '1',  name: '1 to Lowestoft',      out: '1 to Lowestoft',      ret: '1 to Martham',        open: false, speed: 8 },
    { id: '1A', name: '1A to Lowestoft',     out: '1A to Lowestoft',     ret: '1A to Hemsby',        open: false, speed: 8 },
    { id: '1C', name: '1C to Caister',       out: '1C to Caister',       ret: '1C to Pleasure Beach', open: true,  speed: 7 },
    { id: '2',  name: '2 to James Paget',    out: '2 to James Paget',    ret: '2 to Market Gates',   open: false, speed: 8 },
    { id: '3',  name: '3 to Burgh Castle',   out: '3 to Burgh Castle',   ret: '3 to Market Gates',   open: false, speed: 8 },
    { id: '7',  name: '7 to Norwich',        out: '7 to Norwich',        ret: '7 to Market Gates',   open: false, speed: 9 },
    { id: '8',  name: '8 to James Paget',    out: '8 to James Paget',    ret: '8 to Caister',        open: false, speed: 8 }
  ];
  function busDest(b) {
    const L = (b && b.route && b.route.path && b.route.path.L) || 1;
    const pos = ((b.s % L) + L) % L;
    return pos < L * 0.5 ? (b.route.out || b.route.name) : (b.route.ret || b.route.name);
  }
  function makeBus(open, id) {
    /* ADL Enviro200, the single-deck First uses here: 10.8 m long, 2.47 m wide, 2.86 m high.
       The shell is hollow. A solid box put the camera inside a red wall. */
    const g = new T.Group();
    const P = (c, rough) => new T.MeshStandardMaterial({ color: c, roughness: rough == null ? 0.62 : rough, metalness: 0.04 });
    const red = open ? 0xf4efe4 : 0xc8102e, roof = 0xf6f1e6;
    const add = (c, w, h, d, x, y, z) => { const m = new T.Mesh(BX, P(c)); m.scale.set(w, h, d); m.position.set(x, y, z); g.add(m); return m; };
    add(0x2a2e32, 2.3, 0.08, 10.2, 0, 0.46, 0);
    add(0x1c2024, 2.2, 0.04, 10.0, 0, 0.51, 0);
    add(red, 0.08, 0.62, 10.5, -1.2, 0.78, 0);
    add(red, 0.08, 0.62, 10.5, 1.2, 0.78, 0);
    add(red, 0.08, 0.42, 10.4, -1.2, 1.12, -0.15);
    add(red, 0.08, 0.42, 10.4, 1.2, 1.12, -0.15);
    add(red, 2.47, 0.16, 0.12, 0, 1.05, 5.28);
    add(red, 2.47, 0.7, 0.1, 0, 0.7, 5.3);
    add(red, 2.47, 1.5, 0.1, 0, 1.7, -5.35);
    if (open) add(roof, 2.47, 0.1, 2.4, 0, 2.55, -4.2);
    else { add(roof, 2.47, 0.1, 10.7, 0, 2.78, 0); add(0xe7e2d6, 2.15, 0.04, 9.6, 0, 2.55, -0.2); }
    for (let z = -4.2; z <= 3.6; z += 1.35) {
      add(red, 0.07, open ? 0.55 : 1.35, 0.07, -1.22, open ? 1.45 : 1.85, z);
      add(red, 0.07, open ? 0.55 : 1.35, 0.07, 1.22, open ? 1.45 : 1.85, z);
    }
    const seatC = 0x243656;
    for (const z of [2.6, 1.25, -0.1, -1.45, -2.8, -4.15]) for (const x of [-0.78, 0.78]) {
      add(seatC, 0.46, 0.08, 0.42, x, 0.78, z);
      add(seatC, 0.46, 0.48, 0.06, x, 1.05, z - 0.2);
    }
    add(0x111418, 0.55, 0.7, 0.5, 0.62, 1.15, 4.15);
    add(0xffe08a, 0.12, 0.08, 0.12, -0.28, 1.45, 1.55);
    const glass = new T.MeshBasicMaterial({ color: 0xb7d4e4, transparent: true, opacity: 0.18, depthWrite: false });
    for (const x of [-1.24, 1.24]) { const m = new T.Mesh(BX, glass); m.scale.set(0.02, 0.95, 8.6); m.position.set(x, 1.85, -0.3); g.add(m); }
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#111418'; ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 40px Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(id, 128, 32);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const blind = new T.Mesh(new T.PlaneGeometry(1.3, 0.32), new T.MeshBasicMaterial({ map: tex }));
    blind.position.set(0, 2.45, 5.36); g.add(blind);
    for (const z of [3.15, -2.55]) for (const x of [-1.02, 1.02]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.26, 16), P(0x1a1a1a, 0.9));
      w.rotation.z = Math.PI / 2; w.position.set(x, 0.46, z); g.add(w);
    }
    g.userData.seat = new T.Vector3(-0.78, 1.32, 1.25);
    g.userData.open = !!open;
    g.userData.routeId = id;
    g.name = 'v163-bus';
    if (window.IE_V188 !== false) g.visible = false;
    return g;
  }
  function layBuses(spec, paths) {
    if (buses.length) return;
    for (const s of spec) {
      const road = paths && paths[s.id];
      if (!road || !road.path || road.path.length < 2) continue;
      const r = { id: s.id, name: s.name, out: s.out || s.name, ret: s.ret || s.name, open: s.open, deck: !!(s.open || s.id === '1' || s.id === '1A' || s.id === '8' || s.id === 'X1'), speed: s.speed, stops: road.stops };
      const chain = road.path.concat(road.path.slice(1, -1).reverse());
      const mArr = Array.isArray(road.modes) ? road.modes.concat(road.modes.slice(1, -1).reverse()) : null;
      r.path = enPath(chain, mArr);
      r.worldStops = r.stops.map(([e, n, name]) => { const [x, z] = W(e, n); return { x, z, e, n, name }; });
      ROUTES.push(r);
      for (let k = 0; k < 2; k++) {
        const g = makeBus(r.open, r.id);
        grp.add(g);
        const phase = (k + (s.id === '1A' ? 0.25 : 0)) / 2;
        buses.push({ g, route: r, s: r.path.L * phase, wait: 0, since: 10, bell: false });
      }
    }
    const flags = new Map();
    for (const r of ROUTES) for (const s of r.worldStops) {
      const k = Math.round(s.e / 30) + ':' + Math.round(s.n / 30);
      const f = flags.get(k) || flags.set(k, { e: s.e, n: s.n, name: s.name.split('\n')[0], ids: [] }).get(k);
      if (!f.ids.includes(r.id)) f.ids.push(r.id);
    }
    for (const f of flags.values()) {
      const [x, z] = W(f.e, f.n);
      sign(f.name + '\n' + f.ids.join('  '), f.e + 5, f.n, 0.3, 4.2, 1.5, 2.8);
      box(grp, 0xd71920, 0.15, 2.6, 0.15, x, gAt(x, z) + 1.3, z);
    }
    info.buses = buses.length; info.busList = buses; info.busRoads = ROUTES.map(r => r.id).join(',');
  }
  fetch(new URL('../data/v170-bus-paths.json', import.meta.url)).then(r => r.json()).then(d => layBuses(FALLBACK, d)).catch(() => { info.busRoads = 'missing'; });

  /* ---------- rides ---------- */
  const cars = [];
  function addRide(name, path, speed, color, e, n) {
    drawTrack(path, color, name === 'Roller Coaster');
    const car = new T.Group(); car.name = 'v163-ride-car';
    const body = new T.Mesh(BX, mat(0xf2c14e)); body.scale.set(1.35, 0.55, 2.2); body.position.y = 0.05; car.add(body);
    const nose = new T.Mesh(BX, mat(0xc8102e)); nose.scale.set(1.2, 0.28, 0.35); nose.position.set(0, 0.22, 1.05); car.add(nose);
    for (const z of [-0.25, 0.45]) {
      const seat = new T.Mesh(BX, mat(0x243656)); seat.scale.set(0.9, 0.38, 0.42); seat.position.set(0, 0.42, z); car.add(seat);
      const back = new T.Mesh(BX, mat(0x243656)); back.scale.set(0.9, 0.42, 0.08); back.position.set(0, 0.7, z - 0.18); car.add(back);
    }
    const bar = new T.Mesh(BX, mat(0x22262c)); bar.scale.set(1.05, 0.08, 0.08); bar.position.set(0, 0.78, 0.55); car.add(bar);
    grp.add(car);
    const q = path.at(0); car.position.set(q.x, q.y + 0.7, q.z);
    const [x, z] = W(e, n); const spot = { x, z, name };
    cars.push({ name, path, car, speed, s: 0, spot }); info.rides.push(name);
  }
  addRide('Roller Coaster', loopPath(-18, -1090, 32, 18, 2, 11), 7, 0x6b5344, -18, -1072);
  addRide('Big Apple', loopPath(16, -1010, 12, 8, 1.2, 3), 4, 0x3a7d32, 16, -1010);
  if (window.IE_V164 === false) { // v164 replaces these with the Virginia Reel and the coaster coast
    addRide('Tyrolean Tubs', loopPath(78, 472, 14, 10, 0.6, 0.4), 3, 0x2f6b8a, 78, 472);
    addRide('Spook Express', loopPath(80, 489, 6, 5, 8, 1.2), 3.5, 0x4a3060, 80, 489);
  }
  const drop = { name: 'Sky Drop', s: 0, speed: 1 };
  { const [x, z] = W(28, -1100), y = gAt(x, z); box(grp, 0x2a2e34, 1.2, 22, 1.2, x, y + 11, z); drop.car = box(grp, 0xf2c14e, 2.2, 1.2, 2.2, x, y + 2, z); drop.x = x; drop.z = z; drop.base = y; info.rides.push('Sky Drop'); }
  const gallop = { name: 'Gallopers', a: 0 };
  { const [x, z] = W(24, -1055), y = gAt(x, z); gallop.root = new T.Group(); gallop.root.position.set(x, y, z); grp.add(gallop.root);
    box(gallop.root, 0x8a1e2a, 10, 0.4, 10, 0, 0.3, 0); gallop.arm = new T.Group(); gallop.root.add(gallop.arm);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; box(gallop.arm, 0xf4efe4, 0.5, 1.3, 1.1, Math.cos(a) * 3.6, 1.3, Math.sin(a) * 3.6); }
    info.rides.push('Gallopers'); }
  const spins = [];
  const shed = (name, e, n, spin) => { const [x, z] = W(e, n), y = gAt(x, z); box(grp, 0x3a4550, 7, 4, 8, x, y + 2, z); sign(name, e, n + 5, 0, 6, 1, 4.6);
    if (spin) { const a = new T.Group(); a.position.set(x, y, z); box(a, 0xf2c14e, 0.4, 0.4, 6, 0, 3.2, 0); grp.add(a); spins.push(a); } };
  /* v165: the grey shed blocks are gone. They were not the real park and they sat on top of the seafront. */
  sign('JOYLAND', 96, 500, -Math.PI / 2, 8, 1.4, 6);
  { const [x, z] = W(98, 500); const wheel = new T.Group(); wheel.position.set(x, gAt(x, z) + 5, z); wheel.rotation.y = Math.PI / 2; const ring = new T.Mesh(new T.TorusGeometry(4, 0.15, 6, 20), mat(0xf4f6f8)); wheel.add(ring); grp.add(wheel); spins.push(ring); }
  const pirate = new T.Group(); { const [x, z] = W(66, 506); pirate.position.set(x, gAt(x, z) + 2.2, z); box(pirate, 0x6b3a1e, 2, 1.4, 6, 0, 0, 0); grp.add(pirate); }
  box(grp, 0x1a4a6a, 6, 4, 3, ...(() => { const [x, z] = W(72, 489); return [x, gAt(x, z) + 2, z]; })());
  sign("NEPTUNE'S\nKINGDOM", 72, 486, Math.PI, 5, 1.4, 4.2);

  /* v165: Town Hall pots removed. The planted bed, railings and shelter from v139 are the real front.
     Gorleston boxes removed. The curved Ocean Rooms was already in the world and the new block was covering it. */
  info.pots = 'previous bed kept';
  info.gorleston = 'previous building kept';

  /* ---------- dirt track, Barnard Bridge to the old High School, behind Morrisons ---------- */
  /* v181: on OSM footway 156142990 (old M&GN railway, no surface tag — dirt is UNCERTAIN) from the field under Barnard Bridge to the High School end */
  if (window.IE_V181 !== false) ribbon([[-101.8, 2154.4], [-100.7, 2138.8], [-105.4, 2093.7], [-116.2, 1954.8], [-123.7, 1834.2], [-124.7, 1810.3], [-125.0, 1803.2]], 3.4, 0x8a7048, 0.05);
  else ribbon([[-60, 2210], [-78, 2080], [-100, 1960], [-125, 1860], [-148, 1832], [-140, 1802]], 3.4, 0x8a7048, 0.05);
  sign('THE GOLFERS', -180, 1836, 0.3, 4, 0.8, 3);
  sign('MORRISONS', -153, 1828, 0, 4, 0.8, 3.2);
  sign('GREAT YARMOUTH\nHIGH SCHOOL', -133, 1790, 0, 7, 1.5, 4);
  info.track = true;

  /* ---------- UI (v188 universal touch/key/gamepad) ---------- */
  const bar = document.createElement('div'); bar.id = 'v163-bar';
  bar.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:143;display:none;gap:8px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px)';
  const btnCss = 'min-height:44px;min-width:44px;padding:10px 16px;font:bold 15px Arial,sans-serif;background:#0b0e12;color:#ffe9a8;border:2px solid #ffcc66;border-radius:10px;cursor:pointer;touch-action:manipulation';
  const btn = document.createElement('button'); btn.type = 'button'; btn.style.cssText = btnCss;
  const btn2 = document.createElement('button'); btn2.type = 'button'; btn2.style.cssText = btnCss;
  const btnDeck = document.createElement('button'); btnDeck.type = 'button'; btnDeck.style.cssText = btnCss; btnDeck.style.display = 'none';
  bar.append(btn, btnDeck, btn2); document.body.appendChild(bar);
  ['pointerdown', 'touchstart'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  let seat = null, near = null;
  function bell() {
    try { const AC = window.AudioContext || window.webkitAudioContext; const ac = bell.ac || (bell.ac = new AC());
      [880, 1320].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        const t0 = ac.currentTime + i * 0.12; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35); o.start(t0); o.stop(t0 + 0.36); });
    } catch (e) { info.errs.push('bell ' + e); }
  }
  function alight() { const p = player(); if (!seat || !p) return; const s = seat; seat = null; info.seat = null;
    if (s.bus) { s.bus.bell = false; const v = new T.Vector3(-2.1, 0, 1); s.bus.g.updateMatrixWorld(true); const w = s.bus.g.localToWorld(v); p.pos.set(w.x, gAt(w.x, w.z) + 1.7, w.z); }
    else p.pos.y = gAt(p.pos.x, p.pos.z) + 1.7; }
  const isTyping = () => { const a = document.activeElement; return !!(a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)); };
  const hint = (a, fb) => (window.__ieInput && window.__ieInput.hint) ? window.__ieInput.hint(a) : fb;
  function toggleDeck() { if (!seat || !seat.bus || !seat.bus.route.deck) return false; seat.upper = !seat.upper; return true; }
  btn.onclick = (e) => { if (e) e.stopPropagation(); if (seat && seat.bus) { seat.bus.bell = true; bell(); info.bell = true; } else if (seat) alight(); else if (near) board(near); };
  btn2.onclick = (e) => { if (e) e.stopPropagation(); if (seat) alight(); };
  btnDeck.onclick = (e) => { if (e) e.stopPropagation(); toggleDeck(); };
  addEventListener('keydown', e => { if (isTyping() || window.__ieInside) return;
    if (e.code === 'Escape' && seat) { alight(); e.preventDefault(); e.stopPropagation(); return; }
    if (e.code === 'KeyC' && seat && seat.bus && seat.bus.route.deck) { toggleDeck(); e.preventDefault(); return; }
    if (e.code === 'KeyB' && seat && seat.bus) { seat.bus.bell = true; bell(); info.bell = true; e.preventDefault(); return; }
    if (e.code === 'KeyF') { if (!seat && near) { board(near); e.preventDefault(); } else if (seat) { alight(); e.preventDefault(); } }
  }, true);
  const h163 = {
    isActive: () => !!seat,
    isNear: () => !!near,
    exit: () => { if (!seat) return false; alight(); return true; },
    interact: () => { if (seat) { alight(); return true; } if (near) { board(near); return true; } return false; },
    bell: () => { if (seat && seat.bus) { seat.bus.bell = true; bell(); info.bell = true; return true; } return false; },
    toggleDeck
  };
  (window.__iePendingVehicles = window.__iePendingVehicles || []).push(['v163', h163]);
  if (window.__ieInput && window.__ieInput.registerVehicle) window.__ieInput.registerVehicle('v163', h163);
  function along(path, x, z) { let best = 0, bd = 1e18; const step = Math.max(2, path.L / 90); for (let s = 0; s <= path.L; s += step) { const q = path.at(s), d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; best = s; } } return best; }
  function board(n) { const p = player(); if (!p || seat) return; if (n.kind === 'bus' && n.snap != null) { n.bus.s = n.snap; n.bus.wait = 2; } seat = n.kind === 'bus' ? { bus: n.bus } : n.kind === 'rail' ? { rail: true } : { ride: n.ride }; info.seat = n.name; if (n.kind === 'rail') railBus.wait = 0; if (n.kind === 'bus') p.yaw = yawOf(n.bus.route.path.at(n.bus.s)); else if (n.kind === 'rail') p.yaw = yawOf(rail.at(railBus.s)); }

  const spins2 = spins;
  return { info, update(t, dt) {
    if (!info.dressed) info.dressed = dressTrain();
    if (!info.wheel && fx.wheelGrp) { fx.wheelGrp.rotation.y = Math.PI / 2; info.wheel = 'disk faces the beach and Marine Parade'; }
    if (window.IE_V164 === false) pirate.rotation.z = Math.sin(t * 0.8) * 0.35; else pirate.visible = false;
    spins2.forEach((a, i) => { a.rotation.y += dt * (0.4 + (i % 3) * 0.15); });
    gallop.a += dt * 0.6; gallop.arm.rotation.y = gallop.a;
    const q0 = drop.base + 2 + (1 - Math.abs(Math.sin(t * 0.35))) * 18; drop.car.position.y = q0;
    cars.forEach(c => { if (!(seat && seat.ride === c)) c.s += dt * c.speed; const q = c.path.at(c.s); c.car.position.set(q.x, q.y + 0.7, q.z); c.car.rotation.y = yawOf(q); });
    const rq = rail.at(railBus.s); dmu.position.set(rq.x, rq.y + 0.2, rq.z); dmu.rotation.y = yawOf(rq);
    if (railBus.wait > 0) railBus.wait -= dt; else railBus.s += dt * 9;
    buses.forEach(b => {
      const dtC = Math.min(dt, 0.08);
      if (b.wait > 0) b.wait -= dtC; else b.s += dtC * b.route.speed;
      const q = b.route.path.at(b.s);
      const qF = b.route.path.at(b.s + 4.5);
      const qR = b.route.path.at(b.s - 4.5);
      const dx = qF.x - qR.x, dz = qF.z - qR.z, dl = Math.hypot(dx, dz) || 1;
      const off = q.mode === -1 ? 0 : 1.5;
      const lx = (dz / dl) * off, lz = (-dx / dl) * off;
      const yF = roadY(qF.x + lx, qF.z + lz, qF.mode);
      const yC = roadY(q.x + lx, q.z + lz, q.mode);
      const yR = roadY(qR.x + lx, qR.z + lz, qR.mode);
      const targetY = Math.max(yC, (yF + yR) * 0.5);
      const targetYaw = Math.atan2(dx, dz);
      const targetPitch = Math.max(-0.22, Math.min(0.22, -Math.atan2(yF - yR, 9)));
      const kSmooth = 1 - Math.exp(-dtC * 7.5);
      if (b.smYaw == null) { b.smYaw = targetYaw; b.smPitch = targetPitch; b.smY = targetY; }
      else {
        let dy = targetYaw - b.smYaw;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        b.smYaw += dy * kSmooth;
        b.smPitch += (targetPitch - b.smPitch) * kSmooth;
        b.smY += (targetY - b.smY) * Math.min(1, 1 - Math.exp(-dtC * 12));
      }
      b.g.position.set(q.x + lx, b.smY, q.z + lz);
      b.g.rotation.order = 'YXZ';
      b.g.rotation.y = b.smYaw;
      b.g.rotation.x = b.smPitch;
      const curDest = busDest(b);
      if (b.dest !== curDest) {
        b.dest = curDest;
        b.g.userData.dest = curDest;
        if (typeof b.g.userData.setBlind === 'function') b.g.userData.setBlind(curDest);
      }
      b.since += dtC;
      if (b.wait <= 0) { const hit = b.route.worldStops.find(s => Math.hypot(s.x - q.x, s.z - q.z) < 7); if (hit && b.since > 12) { b.wait = 4; b.since = 0; b.at = hit.name; if (seat && seat.bus === b && b.bell) { b.bell = false; alight(); } } } });
    const p = player(); if (!p || window.__ieInside) { bar.style.display = 'none'; return; }
    if (seat) {
      window.__trainRiding = true;
      if (seat.bus) { const b = seat.bus; b.g.updateMatrixWorld(true); const v = b.g.userData.seat.clone(); if (b.route.deck) v.y = seat.upper === false ? 1.65 : 3.25; p.pos.copy(b.g.localToWorld(v));
        if (seat.busYaw == null) seat.busYaw = b.g.rotation.y; const look = p.yaw - seat.busYaw; p.yaw = b.g.rotation.y + look; seat.busYaw = b.g.rotation.y; }
      else if (seat.rail) { const q = rail.at(railBus.s); p.pos.set(q.x, q.y + 2.15, q.z); }
      else if (seat.ride === gallop) { const a = gallop.a, x = gallop.root.position.x + Math.cos(a) * 3.6, z = gallop.root.position.z + Math.sin(a) * 3.6; p.pos.set(x, gallop.root.position.y + 2.1, z); }
      else if (seat.ride && seat.ride.path) { const c = seat.ride; c.s += dt * c.speed; const q = c.path.at(c.s); c.car.position.set(q.x, q.y + 0.7, q.z); p.pos.set(q.x, q.y + 1.5, q.z); }
      else if (seat.ride === drop) { p.pos.set(drop.x, drop.car.position.y + 0.8, drop.z); }
      btn2.style.display = 'block'; btn2.textContent = 'GET OFF (' + hint('back', 'F/Esc') + ')';
      if (seat.bus) { btn.style.display = 'block'; btn.textContent = seat.bus.bell ? 'BELL RUNG' : 'BELL (' + hint('bell', 'B') + ')';
        if (seat.bus.route.deck) { btnDeck.style.display = 'block'; btnDeck.textContent = (seat.upper === false ? 'TOP DECK' : 'LOWER DECK') + ' (' + hint('deck', 'C') + ')'; } else btnDeck.style.display = 'none';
      } else { btn.style.display = 'none'; btnDeck.style.display = 'none'; }
      bar.style.display = 'flex'; return;
    }
    btn2.style.display = 'none'; btnDeck.style.display = 'none'; window.__trainRiding = false; near = null;
    for (const b of buses) { if (Math.hypot(b.g.position.x - p.pos.x, b.g.position.z - p.pos.z) < 7) { near = { kind: 'bus', bus: b, name: busDest(b) }; break; } }
    if (!near) for (const s of ROUTES.flatMap(r => r.worldStops.map(w => ({ w, r })))) { if (Math.hypot(s.w.x - p.pos.x, s.w.z - p.pos.z) < 9) {
      const b = buses.filter(x => x.route === s.r).sort((a, c) => Math.hypot(a.g.position.x - p.pos.x, a.g.position.z - p.pos.z) - Math.hypot(c.g.position.x - p.pos.x, c.g.position.z - p.pos.z))[0];
      if (b) near = { kind: 'bus', bus: b, name: busDest(b) + ' · ' + s.w.name, snap: along(s.r.path, s.w.x, s.w.z) }; break; } }
    if (!near && Math.hypot(stx - p.pos.x, stz - p.pos.z) < 14) near = { kind: 'rail', name: 'Greater Anglia' };
    if (!near) for (const c of cars) { const q = c.path.at(0); if (Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 5 || Math.hypot(c.car.position.x - p.pos.x, c.car.position.z - p.pos.z) < 3) { near = { kind: 'ride', ride: c, name: c.name }; break; } }
    if (!near && Math.hypot(gallop.root.position.x - p.pos.x, gallop.root.position.z - p.pos.z) < 6) near = { kind: 'ride', ride: gallop, name: 'Gallopers' };
    if (!near && Math.hypot(drop.x - p.pos.x, drop.z - p.pos.z) < 4) near = { kind: 'ride', ride: drop, name: 'Sky Drop' };
    if (near) { btn.style.display = 'block'; btn.textContent = 'RIDE ' + near.name + ' (' + hint('interact', 'F') + ')'; bar.style.display = 'flex'; } else bar.style.display = 'none';
  } };
}
