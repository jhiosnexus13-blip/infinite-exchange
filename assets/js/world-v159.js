import {grassSurface,metricSurfaceUV} from './world-surface-palette.js?v=198f';
/* v159 (13 Dec 2026, preview only). Greens and pitches from OSM footprints.
   Beaconsfield, the Wellesley / Sandown cluster (Great Yarmouth Town FC pitch,
   East Stand area, athletics runways), Barnard Bridge playing field, Charter
   Academy fields, and the greyhound infield. Touchlines follow the mapped
   polygon. A halfway line and a 9.15 m centre circle are drawn only on clean
   four-sided soccer pitches; penalty boxes are not invented.
   IE_V159=false removes this pass. Does not touch the viewpoint room. */
export function initV159({ T, S, warp, LITE, fx }) {
  const info = { pitches: 0, grounds: 0, errs: [] }; window.__fx159 = info;
  if (window.IE_V159 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v159-greens'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const COL = { ground: 0x4c7836, soccer: 0x3e8a34, infield: 0x467832, tartan: 0x8c342c, sand: 0xcbb48a, line: 0xf3f4ee };
  const mat = (hex, off) => new T.MeshStandardMaterial({ color: hex, roughness: 0.97, metalness: 0, envMapIntensity: 0.03, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const M = { ground: mat(COL.ground, -1), soccer: mat(COL.soccer, -2), infield: mat(COL.infield, -2), tartan: mat(COL.tartan, -3), sand: mat(COL.sand, -3), line: mat(COL.line, -6) };
  grassSurface(T,fx,M.ground,0xc9d2bf,LITE);grassSurface(T,fx,M.soccer,0xb7cba8,LITE);grassSurface(T,fx,M.infield,0xc2cbad,LITE);
  const meshes = [];
  function snap(m) {
    if(m.userData.terrainConformed)return;
    if(m.userData.absoluteSurface&&fx.earth?.conformSurface){const aligned=fx.earth.conformSurface(m.geometry,m.userData.lift);if(aligned){m.geometry.dispose();m.geometry=aligned;m.position.y=0;m.userData.terrainConformed=true;return;}}
    const s = m.userData.samples; let y = 0;
    for (const [x, z] of s) y += gAt(x, z);
    m.position.y = y / s.length + m.userData.lift;
  }
  function addPoly(pts, key, lift) {
    const sh = new T.Shape(pts.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); }));
    let g = new T.ShapeGeometry(sh);
    if (!g.index || g.index.count < 3) { const r = pts.slice().reverse(); const sh2 = new T.Shape(r.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); })); g.dispose(); g = new T.ShapeGeometry(sh2); }
    g.rotateX(Math.PI / 2);
    metricSurfaceUV(T,g,key==='soccer'?10:5);
    const m = new T.Mesh(g, M[key]);m.userData.absoluteSurface=true;
    m.name='v159-surface-'+key;
    m.userData.samples = pts.filter((_, i) => i % 3 === 0).slice(0, 8).map(([e, n]) => W(e, n));
    if (!m.userData.samples.length) m.userData.samples = [W(pts[0][0], pts[0][1])];
    m.userData.lift = lift;
    snap(m); grp.add(m); meshes.push(m); return m;
  }
  const linePos = [];
  function edge(a, b, w) {
    const [x0, z0] = W(a[0], a[1]), [x1, z1] = W(b[0], b[1]);
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2, nz = dx / L * w / 2;
    const i = linePos.length / 3;
    linePos.push(x0 + nx, 0, z0 + nz, x0 - nx, 0, z0 - nz, x1 - nx, 0, z1 - nz, x1 + nx, 0, z1 + nz);
    lineIdx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const lineIdx = [];
  function outline(pts, w) { for (let i = 0; i < pts.length; i++) edge(pts[i], pts[(i + 1) % pts.length], w); }
  function soccerMarks(pts) {
    if (pts.length !== 4) return;
    const len = i => Math.hypot(pts[(i + 1) % 4][0] - pts[i][0], pts[(i + 1) % 4][1] - pts[i][1]);
    const L = [0, 1, 2, 3].map(len);
    if (Math.abs(L[0] - L[2]) > L[0] * 0.18 || Math.abs(L[1] - L[3]) > L[1] * 0.18) return;
    const mid = i => [(pts[i][0] + pts[(i + 1) % 4][0]) / 2, (pts[i][1] + pts[(i + 1) % 4][1]) / 2];
    const along = L[0] >= L[1] ? 0 : 1;
    edge(mid(along), mid((along + 2) % 4), 0.12);
    const width = Math.min(L[0], L[1]);
    if (width < 32 || 9.15 > width / 2 - 1) return;
    const c = pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]).map(v => v / 4);
    const [x, z] = W(c[0], c[1]);
    const ring = new T.Mesh(new T.RingGeometry(9.15 - 0.08, 9.15 + 0.04, LITE ? 24 : 40), M.line);
    ring.rotation.x = -Math.PI / 2;
    ring.userData.samples = [[x, z]]; ring.userData.lift = 0.14;
    snap(ring); grp.add(ring); meshes.push(ring);
  }
  function build(data) {
    for (const it of data.items) {
      try {
        const lift = it.role === 'ground' ? 0.05 : it.role === 'soccer' || it.role === 'infield' ? 0.08 : 0.1;
        addPoly(it.p, it.role, lift);
        if (it.role === 'soccer') { outline(it.p, 0.14); soccerMarks(it.p); info.pitches++; }
        else if (it.role === 'infield') { outline(it.p, 0.35); info.grounds++; }
        else if (it.role === 'ground') info.grounds++;
        else if (it.role === 'tartan' || it.role === 'sand') outline(it.p, 0.08);
      } catch (e) { info.errs.push(it.id + ': ' + e); }
    }
    if (linePos.length) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(linePos, 3));
      g.setIndex(lineIdx);
      const m = new T.Mesh(g, M.line);m.userData.absoluteSurface=true;
      const sample = [];
      for (let i = 0; i < linePos.length && sample.length < 12; i += 30) sample.push([linePos[i], linePos[i + 2]]);
      m.userData.samples = sample.length ? sample : [[linePos[0], linePos[2]]];
      m.userData.lift = 0.13; snap(m); grp.add(m); meshes.push(m);
    }
    info.ready = true;
  }
  fetch('/assets/data/v159-greens.json?v=160').then(r => r.json()).then(build).catch(e => { info.errs.push(String(e)); });
  let last=-Infinity,done=false;
  return { info, update(t) { if(!info.ready||done||t-last<1)return;last=t;for(const m of meshes)snap(m);if(fx.earth?.info?.terrain)done=true; } };
}
