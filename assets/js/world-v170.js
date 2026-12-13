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
    const V = [], I = [];
    const named = new Map();
    for (const way of D.ways) {
      const pts = way.pts; if (!pts || pts.length < 2) continue;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = W(pts[i][0], pts[i][1]), [x1, z1] = W(pts[i + 1][0], pts[i + 1][1]);
        const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < 0.4 || L > 80) continue;
        const nx = -dz / L * 0.45, nz = dx / L * 0.45, y0 = gAt(x0, z0) + 0.04, y1 = gAt(x1, z1) + 0.04;
        const k = V.length / 3;
        V.push(x0 + nx, y0, z0 + nz, x1 + nx, y1, z1 + nz, x1 - nx, y1, z1 - nz, x0 - nx, y0, z0 - nz);
        I.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      if (way.name) {
        const prev = named.get(way.name);
        if (!prev || way.pts.length > prev.pts.length) named.set(way.name, way);
      }
      info.paths++;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(V, 3)); geo.setIndex(I);
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xc4bba8, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    mesh.name = 'v170-rows'; grp.add(mesh);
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
