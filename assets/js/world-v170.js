/* v170: the Rows and the other town-centre footways (OSM), named, plus a board at the
   edge of each bus route saying where it goes once it leaves the modelled ground.
   IE_V170=false removes it. */
export function initV170({ T, S, warp }) {
  const info = { paths: 0 }; window.__fx170 = info;
  if (window.IE_V170 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v170'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const board = (text, e, n, yaw) => {
    const lines = String(text).split('\n'), w = 3.2, h = 0.42 * lines.length + 0.3;
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext('2d'); g.fillStyle = '#1c1914'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#c4bba8'; g.lineWidth = 8; g.strokeRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = '#f4efe4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 42px Georgia,serif';
    lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + 0.5) / lines.length, c.width * 0.9));
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
    const [x, z] = W(e, n); m.position.set(x, gAt(x, z) + 1.7, z); m.rotation.y = yaw; grp.add(m);
  };
  fetch(new URL('../data/v170-footways.json', import.meta.url)).then(r => r.json()).then(D => {
    const V = [], I = [], EV = [], EI = [];
    const named = new Map();
    const pushQ = (A, B, ax, az, ay, bx, bz, by, cx, cz, cy, dx2, dz2, dy) => { const k = A.length / 3; A.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx2, dy, dz2); B.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    for (const way of D.ways) {
      const pts = way.pts; if (!pts || pts.length < 2) continue;
      for (let i = 0; i < pts.length - 1; i++) {
        const [sx0, sz0] = W(pts[i][0], pts[i][1]), [sx1, sz1] = W(pts[i + 1][0], pts[i + 1][1]);
        const mxF = (sx0 + sx1) / 2, mzF = (sz0 + sz1) / 2;
        if (mxF > -838 && mxF < -772 && mzF > -338 && mzF < -292) continue; /* v190d: stray footway strips across the Hall Quay forecourt */
        const sdx = sx1 - sx0, sdz = sz1 - sz0, sL = Math.hypot(sdx, sdz); if (sL < 0.4 || sL > 80) continue;
        const steps = Math.max(1, Math.ceil(sL / 5));
        const ux = -sdz / sL, uz = sdx / sL;
        for (let st = 0; st < steps; st++) {
          const t0 = st / steps, t1 = (st + 1) / steps;
          const x0 = sx0 + sdx * t0, z0 = sz0 + sdz * t0, x1 = sx0 + sdx * t1, z1 = sz0 + sdz * t1;
          const hw = 0.72, ek = 0.84;
          const aL = [x0 + ux * hw, z0 + uz * hw], bL = [x1 + ux * hw, z1 + uz * hw];
          const bR = [x1 - ux * hw, z1 - uz * hw], aR = [x0 - ux * hw, z0 - uz * hw];
          pushQ(V, I, aL[0], aL[1], gAt(aL[0], aL[1]) + 0.12, bL[0], bL[1], gAt(bL[0], bL[1]) + 0.12, bR[0], bR[1], gAt(bR[0], bR[1]) + 0.12, aR[0], aR[1], gAt(aR[0], aR[1]) + 0.12);
          for (const sg of [1, -1]) {
            const p0 = [x0 + ux * hw * sg, z0 + uz * hw * sg], p1 = [x1 + ux * hw * sg, z1 + uz * hw * sg];
            const q1 = [x1 + ux * ek * sg, z1 + uz * ek * sg], q0 = [x0 + ux * ek * sg, z0 + uz * ek * sg];
            pushQ(EV, EI, p0[0], p0[1], gAt(p0[0], p0[1]) + 0.15, p1[0], p1[1], gAt(p1[0], p1[1]) + 0.15, q1[0], q1[1], gAt(q1[0], q1[1]) + 0.15, q0[0], q0[1], gAt(q0[0], q0[1]) + 0.15);
          }
        }
      }
      if (way.name) {
        const prev = named.get(way.name);
        if (!prev || way.pts.length > prev.pts.length) named.set(way.name, way);
      }
      info.paths++;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(V, 3)); geo.setIndex(I);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xbcb3a0, roughness: 0.96, metalness: 0, envMapIntensity: 0.06, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    mesh.name = 'v170-rows'; mesh.renderOrder = 2; grp.add(mesh);
    if (EV.length) { const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(EV, 3)); eg.setIndex(EI); eg.computeVertexNormals();
      const em = new T.Mesh(eg, new T.MeshStandardMaterial({ color: 0x9b968c, roughness: 0.96, metalness: 0, envMapIntensity: 0.05, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      em.name = 'v170-rows-edging'; em.renderOrder = 2; grp.add(em); }
    for (const way of named.values()) {
      const a = way.pts[0], b = way.pts[Math.floor(way.pts.length / 2)];
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      board(way.name, b[0], b[1], yaw);
    }
    info.named = named.size;
  }).catch(e => { info.err = String(e); });
  const notes = [
    [-720, -3400, '1 and 1A continue south to Lowestoft.\nNorthbound, 1A leaves the map\nthrough Hemsby and Martham.'],
    [-1000, 4300, '7 continues to Filby, Acle\nand Norwich.'],
    [-1600, -1930, '2 continues to Bradwell and\nthe James Paget Hospital.\n3 continues to Burgh Castle.'],
    [-1400, -3100, '8 continues to the\nJames Paget Hospital.']
  ];
  for (const [e, n, text] of notes) board(text, e, n + 12, 0);
  return { info, update() {} };
}
