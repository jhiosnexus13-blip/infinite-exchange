/* v176 (preview only). IE_V176=false removes this module.
   First colours on the real buses (wordmark drawn here, not a ripped logo file).
   Yarmouth Stadium from OSM way 207467577 (the stand) and the mapped greyhound inner rail 1232404809.
   KFC / McDonald's locked: 114a east, 114 west. House ridges and the longer ground blend live in v69 and v114. */
export function initV176({ T, S, warp, fx, P, LITE }) {
  const info = { livery: 0, stadium: false, shops: "McDonald's 114 (west), KFC 114a (east)" };
  window.__fx176 = info;
  if (window.IE_V176 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v176'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {} } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const ORG = { lat: 52.6035, lon: 1.7365 };
  const ME = 111320 * Math.cos(ORG.lat * Math.PI / 180), MN = 110540;
  const en = (lon, lat) => [(lon - ORG.lon) * ME, (lat - ORG.lat) * MN];

  const board = (text, w, h, bg, fg) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w));
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(text).split('\n');
    lines.forEach((l, i) => { let s = Math.floor(c.height * 0.72 / lines.length); g.font = `bold ${s}px Arial,sans-serif`;
      while (g.measureText(l).width > c.width * 0.9 && s > 10) g.font = `bold ${--s}px Arial,sans-serif`;
      g.fillText(l, c.width / 2, c.height * (i + 0.5) / lines.length); });
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  };

  const painted = new Set();
  function paintBus(root, open) {
    root.traverse(m => {
      if (!m.isMesh || !m.material || painted.has(m.material.uuid)) return;
      const n = m.material.name || '';
      let col = null;
      if (open) {
        if (n === 'Livery_Tour' || n === 'White_Gloss') col = 0xf4efe4;
        else if (n === 'Red_Deep') col = 0xc8102e;
      } else if (n === 'Livery_City' || n === 'Roof_White') col = 0x5c2d86;
      if (col == null) return;
      painted.add(m.material.uuid);
      m.material.color.setHex(col);
      m.material.map = null;
      m.material.metalness = 0.04;
      m.material.roughness = 0.55;
      m.material.needsUpdate = true;
    });
  }
  function dress(bus) {
    if (!bus.userData || !bus.userData.realBusV175 || bus.userData.v176livery) return;
    bus.userData.v176livery = true;
    const open = !!bus.userData.open || bus.userData.routeId === '1C';
    paintBus(bus, open);
    const id = bus.userData.routeId || '';
    const side = board(open ? 'first\nCoastal Clipper' : 'first', open ? 4.2 : 3.4, open ? 1.15 : 0.7, open ? '#c8102e' : '#5c2d86', '#ffffff');
    side.position.set(-1.52, open ? 1.55 : 1.72, open ? 0.2 : 0.4);
    side.rotation.y = -Math.PI / 2;
    bus.add(side);
    const front = board(open ? '1C' : id, 1.15, 0.42, '#111418', '#ffe08a');
    front.position.set(0, open ? 2.15 : 2.55, open ? 5.52 : 6.22);
    bus.add(front);
    info.livery++;
  }
  let tries = 0;
  const hunt = () => {
    const root = S.getObjectByName('v163');
    if (root) root.traverse(o => { if (o.userData && o.userData.realBusV175) dress(o); });
    if (info.livery < 2 && ++tries < 40) setTimeout(hunt, 700);
  };
  setTimeout(hunt, 1200);

  const plate = (title, sub, e, n) => {
    const [x, z] = W(e, n);
    const m = board(title + '\n' + sub, 3.2, 1.15, title[0] === 'K' ? '#c8102e' : '#1f3d2b', title[0] === 'K' ? '#ffffff' : '#ffc72c');
    m.position.set(x, gAt(x, z) + 4.15, z - 0.6);
    grp.add(m);
  };
  /* nodes sit on the north face of OSM 175506364. McDonald's lon is west of KFC. */
  const mcd = en(1.7288927, 52.6069484), kfc = en(1.7290291, 52.6069671);
  plate("McDonald's", '114 Regent Road', mcd[0], mcd[1] + 1.2);
  plate('KFC', '114a Regent Road', kfc[0], kfc[1] + 1.2);
  info.kfcE = Math.round(kfc[0]), info.mcdE = Math.round(mcd[0]);

  function outward(ring) {
    let a = 0;
    for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; a += p[0] * q[1] - q[0] * p[1]; }
    const sgn = a >= 0 ? 1 : -1; /* CCW: outward is right of travel, which is -sign of left normal */
    const o = [];
    for (let i = 0; i < ring.length; i++) {
      const p = ring[(i + ring.length - 1) % ring.length], c = ring[i], q = ring[(i + 1) % ring.length];
      const e1x = c[0] - p[0], e1y = c[1] - p[1], e2x = q[0] - c[0], e2y = q[1] - c[1];
      const n1 = Math.hypot(e1x, e1y) || 1, n2 = Math.hypot(e2x, e2y) || 1;
      let nx = (e1y / n1 + e2y / n2) * sgn, ny = -(e1x / n1 + e2x / n2) * sgn;
      const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      o.push([c[0] + nx * 7, c[1] + ny * 7]);
    }
    return o;
  }
  function ribbon(a, b, y0, col, h) {
    const geo = new T.BufferGeometry(); const pos = [], idx = [];
    const yAt = (e, n) => { const [x, z] = W(e, n); return gAt(x, z); };
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      const y = (yAt(a[i][0], a[i][1]) + yAt(b[i][0], b[i][1])) / 2 + y0;
      for (const p of [a[i], b[i], b[j], a[j]]) { const [x, z] = W(p[0], p[1]); pos.push(x, y + (h || 0), z); }
      const k = i * 4; idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: col, roughness: 0.9, metalness: 0, side: T.DoubleSide }));
    grp.add(m); return m;
  }
  fetch('/assets/data/v176-stadium.json?v=177').then(r => r.json()).then(D => {
    const inner = D.inner.ll.map(([lon, lat]) => en(lon, lat));
    const stand = D.stand.ll.map(([lon, lat]) => en(lon, lat));
    const outer = outward(inner);
    ribbon(inner, outer, 0.06, 0xc4a574, 0);
    for (let i = 0; i < outer.length; i++) {
      if (i % 4) continue;
      const [x, z] = W(outer[i][0], outer[i][1]);
      const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.1, 6), new T.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.6 }));
      post.position.set(x, gAt(x, z) + 0.55, z); grp.add(post);
    }
    const ys = stand.map(p => { const [x, z] = W(p[0], p[1]); return gAt(x, z); });
    const base = ys.reduce((s, v) => s + v, 0) / ys.length;
    const sh = new T.Shape(stand.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); }));
    const roof = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: 0x4e565e, roughness: 0.8, side: T.DoubleSide }));
    roof.geometry.rotateX(Math.PI / 2); roof.position.y = base + 8.2; grp.add(roof);
    for (let i = 0; i < stand.length; i++) {
      const a = stand[i], b = stand[(i + 1) % stand.length];
      const [x0, z0] = W(a[0], a[1]), [x1, z1] = W(b[0], b[1]);
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz) || 0.2;
      const wall = new T.Mesh(new T.BoxGeometry(0.35, 8, len), new T.MeshStandardMaterial({ color: 0x9a4634, roughness: 0.82 }));
      wall.position.set((x0 + x1) / 2, base + 4, (z0 + z1) / 2);
      wall.rotation.y = Math.atan2(dx, dz); grp.add(wall);
    }
    let west = stand[0];
    for (const p of stand) if (p[0] < west[0]) west = p;
    const sign = board('YARMOUTH STADIUM\ngreyhounds', 14, 2.4, '#1a120c', '#f4efe4');
    const [sx, sz] = W(west[0] - 0.4, (stand.reduce((s, p) => s + p[1], 0) / stand.length));
    sign.position.set(sx, base + 6.2, sz); sign.rotation.y = -Math.PI / 2; grp.add(sign);
    info.stadium = true; info.stand = 'OSM 207467577'; info.rail = 'OSM 1232404809';
    const addJump = () => {
      if (!window.__rideStops) return setTimeout(addJump, 800);
      if (window.__rideStops.some(s => s.k === 'yarmouth_stadium')) return;
      const ce = stand.reduce((s, p) => s + p[0], 0) / stand.length, cn = stand.reduce((s, p) => s + p[1], 0) / stand.length;
      window.__rideStops.push({ k: 'yarmouth_stadium', name: 'Yarmouth Stadium', go() {
        const q = P || (window.__world && window.__world.player); if (!q) return;
        const [x, z] = W(ce + 18, cn); q.pos.set(x, gAt(x, z) + 1.7, z); q.yaw = -Math.PI / 2; if (fx) fx.cullT = 0;
      } });
    };
    addJump();
  }).catch(e => { info.stadiumErr = String(e); });

  return { info, update() {} };
}
