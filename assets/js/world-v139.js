/* v139 — real-life pass 2 (preview only). Sources: OpenStreetMap (ODbL, Overpass), Historic England, Joe's Street View notes.
   1. Great Yarmouth Minster (St Nicholas, OSM way 175607632): flint + stone, three parallel pale-green copper roofs, central tower with
      clock + corner pinnacles, west turret spire, traceried pointed windows, buttresses; churchyard, Church Plain railings, Fuller's Hill green,
      signals/crossings from OSM, Georgian red-brick terraces on Church Plain / Priory Plain (unlabelled).
   2. Town Hall (rel 2344635) rebuilt: SW river elevation, NW principal entrance, slate roof.
   3. Hall Quay row: former bank (Baroque faience), Star Hotel (black-and-white, three gables), Georgian block, red-brick gabled; reservation.
   4. Heritage/civic set from OSM footprints: King Henry's Tower + town walls/towers, Covered Market, Tolhouse, Elizabethan House, Time & Tide,
      Row 111 House, Merchant's House, Old Meeting, Greyfriars Cloister, Library, St George's Theatre, Christchurch, Police, Fire, station,
      Beach Coach Station, Post Office, Sainsbury's / Aldi / Lidl (plain text signs, no logos). Flag IE_V139=false disables. */
export function initV139({ T, S, warp, fx, LITE, LOW }) {
  const info = { built: [], errs: [] }; fx.v139Info = info; window.__fx139 = info;
  const M = c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }), B = c => new T.MeshBasicMaterial({ color: c });
  const d = new T.Object3D(), unit = new T.BoxGeometry(1, 1, 1);
  const W = (e, n, y = 0) => { const w = warp(e, n); return [w.x, y, w.z]; };
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v139 ' + k, e); info.errs.push(k + ': ' + e); } };
  const ryN = (nx, ny) => Math.atan2(nx, -ny);
  function Mesher() { const P = [], C = [], col = new T.Color();
    const tri = (a, b, c, hex) => { col.setHex(hex); for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); C.push(col.r, col.g, col.b); } };
    return { tri, quad: (a, b, c, e, hex) => { tri(a, b, c, hex); tri(a, c, e, hex); }, build() { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); } }; }
  function Inst(geo, mat, cap) { const A = []; return { add(e, n, y, ry, sx = 1, sy = 1, sz = 1, hex, rx = 0) { if (A.length < cap) A.push([e, n, y, ry, sx, sy, sz, hex, rx]); },
    build(par) { if (!A.length) return null; const m = new T.InstancedMesh(geo, mat, A.length), c = new T.Color();
      const anyC = A.some(a => a[7] != null); A.forEach((a, i) => { const w = warp(a[0], a[1]); d.position.set(w.x, a[2], w.z); d.rotation.set(a[8], a[3], 0, 'YXZ'); d.scale.set(a[4], a[5], a[6]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (anyC) { c.setHex(a[7] != null ? a[7] : 0xffffff); m.setColorAt(i, c); } });
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; par.add(m); return m; } }; }
  /* shared batches (one draw call each) */
  const root = new T.Group(); root.name = 'v139'; S.add(root);
  const ms = Mesher();
  const arch = (() => { const s = new T.Shape(), w = 1, h = 1; s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.62); s.quadraticCurveTo(0.5, 0.9, 0, 1); s.quadraticCurveTo(-0.5, 0.9, -0.5, 0.62); s.closePath(); return new T.ShapeGeometry(s, 6); })();
  const I = {
    glass: new Inst(unit, B(0x26303c), 1600), sash: new Inst(unit, B(0xf1ede2), 1600), door: new Inst(unit, M(0x3a2a20), 120), band: new Inst(unit, M(0xc9825a), 400), stone: new Inst(unit, M(0xd3c9b2), 900),
    flint: new Inst(unit, M(0x7f786c), 1400), tint: new Inst(unit, M(0xffffff), 400), dark: new Inst(unit, B(0x1b1d20), 300), black: new Inst(unit, M(0x16181a), 1600), white: new Inst(unit, B(0xf4f4f0), 700), red: new Inst(unit, M(0xb01e1e), 60),
    archG: new Inst(arch, new T.MeshBasicMaterial({ color: 0x2a3344, side: T.DoubleSide }), 140), archS: new Inst(arch, new T.MeshLambertMaterial({ color: 0xd3c9b2, side: T.DoubleSide }), 140),
    trunk: new Inst(new T.CylinderGeometry(0.16, 0.28, 3, 5), M(0x5a4332), 160), crown: new Inst(new T.IcosahedronGeometry(1, 0), M(0xffffff), 160), cone: new Inst(new T.ConeGeometry(1, 1, 8), M(0x9a9488), 40),
    pole: new Inst(new T.CylinderGeometry(0.07, 0.09, 1, 6), M(0x2b2f33), 200), lampR: new Inst(new T.SphereGeometry(0.12, 6, 4), B(0xff2a2a), 40), lampA: new Inst(new T.SphereGeometry(0.12, 6, 4), B(0xffb020), 40), lampG: new Inst(new T.SphereGeometry(0.12, 6, 4), B(0x30e060), 40)
  };
  const GR = [0x3f6b34, 0x4a7a3a, 0x37602f, 0x5a8442, 0x2f5a2a];
  const tree = (e, n, s, k) => { I.trunk.add(e, n, 1.5, 0, s * 0.5, 1, s * 0.5); I.crown.add(e, n, 3 + s * 1.3, k, s * 1.6, s * 1.8, s * 1.6, GR[k % 5]); };
  /* edge helpers: a,b = [e,n]; nrm = outward unit [nx,ny] */
  const at = (a, b, t, o, nrm) => [a[0] + (b[0] - a[0]) * t + nrm[0] * o, a[1] + (b[1] - a[1]) * t + nrm[1] * o];
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const walls = (p, y0, y1, hex) => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; ms.quad(W(a[0], a[1], y0), W(b[0], b[1], y0), W(b[0], b[1], y1), W(a[0], a[1], y1), hex); } };
  const cap = (p, y, hex) => { const tr = T.ShapeUtils.triangulateShape(p.map(([e, n]) => new T.Vector2(e, n)), []); for (const f of tr) ms.tri(W(p[f[0]][0], p[f[0]][1], y), W(p[f[1]][0], p[f[1]][1], y), W(p[f[2]][0], p[f[2]][1], y), hex); };
  /* gable / hip roof over an oriented box [cx,cy,lu,lv,ang] */
  const gable = (ob, eave, ridge, roofHex, wallHex, ov = 0.3, alongLong = true) => { const [cx, cy, lu, lv, ang] = ob, ca = Math.cos(ang), sa = Math.sin(ang), P = (u, v, y) => W(cx + u * ca - v * sa, cy + u * sa + v * ca, y);
    let hu = lu / 2 + ov, hv = lv / 2 + ov; if ((lu >= lv) === alongLong) { ms.quad(P(-hu, -hv, eave), P(hu, -hv, eave), P(hu, 0, ridge), P(-hu, 0, ridge), roofHex); ms.quad(P(-hu, hv, eave), P(hu, hv, eave), P(hu, 0, ridge), P(-hu, 0, ridge), roofHex); for (const s of [-1, 1]) ms.tri(P(s * (hu - ov), -hv + ov, eave), P(s * (hu - ov), hv - ov, eave), P(s * (hu - ov), 0, ridge), wallHex); }
    else { ms.quad(P(-hu, -hv, eave), P(-hu, hv, eave), P(0, hv, ridge), P(0, -hv, ridge), roofHex); ms.quad(P(hu, -hv, eave), P(hu, hv, eave), P(0, hv, ridge), P(0, -hv, ridge), roofHex); for (const s of [-1, 1]) ms.tri(P(-hu + ov, s * (hv - ov), eave), P(hu - ov, s * (hv - ov), eave), P(0, s * (hv - ov), ridge), wallHex); } };
  /* windows in a row along an edge */
  const winRow = (a, b, nrm, y, bays, w, h, frame = I.sash, glass = I.glass, skip) => { const ry = ryN(nrm[0], nrm[1]); for (let k = 0; k < bays; k++) { if (skip && skip(k)) continue; const q = at(a, b, (k + 0.5) / bays, 0.16, nrm); frame.add(q[0], q[1], y, ry, w + 0.25, h + 0.25, 0.12); glass.add(q[0] + nrm[0] * 0.05, q[1] + nrm[1] * 0.05, y, ry, w, h, 0.14); } };
  /* plain text sign board */
  const signs = [];
  const sign = (text, bg, fg, e, n, y, ry, wd, ht) => { if (typeof document === 'undefined') return; const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 512, 96); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = 60; x.font = `bold ${fs}px Arial, sans-serif`; while (x.measureText(text).width > 480 && fs > 20) { fs -= 4; x.font = `bold ${fs}px Arial, sans-serif`; } x.fillText(text, 256, 50);
    const m = new T.Mesh(new T.PlaneGeometry(wd, ht), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide })); const w = warp(e, n); m.position.set(w.x, y, w.z); m.rotation.y = ry; root.add(m); signs.push(m); };
  const solid = p => { if (fx.addSolid) fx.addSolid(p.map(q => [q[0], q[1]])); };
  const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const outN = (p, a, b) => { const L = len(a, b); let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (inside(p, m[0] + nx * 0.6, m[1] + ny * 0.6)) { nx = -nx; ny = -ny; } return [nx, ny]; };
  const obbOf = p => { let cx = 0, cy = 0; p.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= p.length; cy /= p.length; let bl = 0, ang = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = len(a, b); if (L > bl) { bl = L; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
    const ca = Math.cos(ang), sa = Math.sin(ang); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, y] of p) { const u = (x - cx) * ca + (y - cy) * sa, v = -(x - cx) * sa + (y - cy) * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    return [cx + (u0 + u1) / 2 * ca - (v0 + v1) / 2 * sa, cy + (u0 + u1) / 2 * sa + (v0 + v1) / 2 * ca, u1 - u0, v1 - v0, ang]; };
  /* minimum-area box over the edge directions, long axis first */
  const obbMin = p => { let best = null; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (len(a, b) < 1) continue; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ca = Math.cos(ang), sa = Math.sin(ang); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [x, y] of p) { const u = x * ca + y * sa, v = -x * sa + y * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const A = (u1 - u0) * (v1 - v0);
      if (!best || A < best[0]) { const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2; best = [A, [uc * ca - vc * sa, uc * sa + vc * ca, u1 - u0, v1 - v0, ang]]; } }
    const o = best[1]; if (o[3] > o[2]) return [o[0], o[1], o[3], o[2], o[4] + Math.PI / 2]; return o; };
  const ribbon = (pts, w, y, hex) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = len(a, b); if (L < 0.2) continue; const nx = -(b[1] - a[1]) / L * w / 2, ny = (b[0] - a[0]) / L * w / 2; ms.quad(W(a[0] + nx, a[1] + ny, y), W(a[0] - nx, a[1] - ny, y), W(b[0] - nx, b[1] - ny, y), W(b[0] + nx, b[1] + ny, y), hex); } };
  const along = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const railing = (a, b, h, inst, step, cap = true) => { const L = len(a, b), th = along(a, b); for (let t = 0; t <= L; t += step) { const q = at(a, b, t / L, 0, [0, 0]); inst.add(q[0], q[1], h / 2, 0, 0.05, h, 0.05); } if (cap) { const m = at(a, b, 0.5, 0, [0, 0]); inst.add(m[0], m[1], h - 0.03, th, L, 0.05, 0.05); inst.add(m[0], m[1], 0.12, th, L, 0.05, 0.05); } };
  const bench = (e, n, a) => { const fx_ = Math.cos(a), fy = Math.sin(a), ry = ryN(fx_, fy); I.door.add(e, n, 0.46, ry, 1.7, 0.07, 0.5); I.door.add(e - fx_ * 0.22, n - fy * 0.22, 0.78, ry, 1.7, 0.42, 0.06); I.black.add(e, n, 0.22, ry, 1.5, 0.42, 0.3); };
  const signal = (e, n, a) => { const fx_ = Math.cos(a), fy = Math.sin(a), ry = ryN(fx_, fy); I.pole.add(e, n, 1.6, 0, 1, 3.2, 1); I.black.add(e, n, 3.6, ry, 0.35, 1.0, 0.3); I.lampR.add(e + fx_ * 0.17, n + fy * 0.17, 3.92, 0); I.lampA.add(e + fx_ * 0.17, n + fy * 0.17, 3.6, 0); I.lampG.add(e + fx_ * 0.17, n + fy * 0.17, 3.28, 0); };
  const house = (h, sashes = true) => { walls(h.p, 0, h.eave, h.wall); gable(h.obb, h.eave, h.ridge, h.roof, h.wall); if (!h.f) return; const [ax, ay, bx, by, nx, ny] = h.f, a = [ax, ay], b = [bx, by], L = len(a, b), bays = Math.max(1, Math.round(L / 2.6)), fh = h.eave / h.fl;
    for (let f = 0; f < h.fl; f++) winRow(a, b, [nx, ny], f * fh + fh * 0.58, bays, 0.95, 1.5, I.sash, I.glass, k => f === 0 && k === Math.floor(bays / 2));
    const q = at(a, b, (Math.floor(bays / 2) + 0.5) / bays, 0.18, [nx, ny]); I.door.add(q[0], q[1], 1.05, ryN(nx, ny), 1.0, 2.1, 0.16); };

  fetch('/assets/data/v139.json?v=179').then(r => r.json()).then(D => {
    /* ================= 1. Great Yarmouth Minster ================= */
    run('minster', () => {
      const p = D.min; let [cx, cy, lu, lv, ang] = obbMin(p); if (Math.cos(ang) < 0) ang += Math.PI; const ca = Math.cos(ang), sa = Math.sin(ang), U = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
      const EAVE = 10.5, FLC = 0x847c6e, COP = 0x8fbfa6, WB = Math.min(lv, 36);
      walls(p, 0, EAVE, FLC);
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = len(a, b); if (L < 2) continue; const nrm = outN(p, a, b), ry = ryN(nrm[0], nrm[1]), m = at(a, b, 0.5, 0.15, nrm);
        I.stone.add(m[0], m[1], EAVE + 0.3, ry, L + 0.3, 0.6, 0.5);
        if (L < 6) continue; const nW = Math.max(1, Math.floor(L / 6.5));
        for (let k = 0; k < nW; k++) { const q = at(a, b, (k + 0.5) / nW, 0.1, nrm); I.archS.add(q[0], q[1], 1.6, ry, 3.9, 7.6, 1); I.archG.add(q[0] + nrm[0] * 0.06, q[1] + nrm[1] * 0.06, 1.9, ry, 3.2, 7.0, 1);
          for (const s of [-1, 1]) { const mq = at(a, b, (k + 0.5) / nW + s * 0.55 / L, 0.18, nrm); I.stone.add(mq[0], mq[1], 5.0, ry, 0.13, 6.0, 0.16); } I.stone.add(q[0] + nrm[0] * 0.08, q[1] + nrm[1] * 0.08, 5.4, ry, 3.1, 0.13, 0.16); }
        for (let k = 0; k <= nW; k++) { const q = at(a, b, k / nW, 0.55, nrm); I.flint.add(q[0], q[1], 4.6, ry, 1.0, 9.2, 1.1); I.stone.add(q[0], q[1], 9.4, ry, 1.1, 0.4, 1.25); } }
      /* three parallel copper roofs (aisle, nave, aisle) + transept */
      const u0 = -lu / 2 + 2, u1 = lu / 2 - 3, uc = -lu * 0.08;
      [[-WB / 3, 17], [0, 20.5], [WB / 3, 17]].forEach(([v, rdg]) => { const c = U((u0 + u1) / 2, v); gable([c[0], c[1], u1 - u0, WB / 3, ang], EAVE, rdg, COP, FLC, 0.4); });
      { const c = U(uc, 0); gable([c[0], c[1], 14, lv - 2, ang], EAVE, 19.5, COP, FLC, 0.4); }
      /* west front: big traceried windows in each gable */
      for (const [v, w, h] of [[-WB / 3, 5, 8.5], [0, 6.5, 10.5], [WB / 3, 5, 8.5]]) { const q = U(-lu / 2 + 2 - 0.25, v), nrm = [-ca, -sa], ry = ryN(nrm[0], nrm[1]); I.archS.add(q[0], q[1], 2.2, ry, w + 0.8, h + 0.8, 1); I.archG.add(q[0] + nrm[0] * 0.06, q[1] + nrm[1] * 0.06, 2.6, ry, w, h, 1);
        for (const s of [-1, 0, 1]) { const mq = [q[0] - sa * s * w / 4 + nrm[0] * 0.12, q[1] + ca * s * w / 4 + nrm[1] * 0.12]; I.stone.add(mq[0], mq[1], 2.6 + h * 0.4, ry, 0.15, h * 0.8, 0.16); } }
      { const q = U(lu / 2 - 3 + 0.25, 0), nrm = [ca, sa], ry = ryN(ca, sa); I.archS.add(q[0], q[1], 2.4, ry, 7.2, 10.8, 1); I.archG.add(q[0] + ca * 0.06, q[1] + sa * 0.06, 2.8, ry, 6.4, 10, 1); }
      /* central tower: flint with stone bands, clock, belfry, parapet + four corner pinnacles */
      const tc = U(uc, 0), TW = 10.5, TH = 37;
      { const t = new T.Mesh(new T.BoxGeometry(TW, TH, TW), M(0x8b8476)); const w = warp(tc[0], tc[1]); t.position.set(w.x, TH / 2, w.z); t.rotation.y = ang; root.add(t);
        for (const y of [21, 29, TH]) I.stone.add(tc[0], tc[1], y, ang, TW + 0.5, 0.5, TW + 0.5);
        const face = new T.CircleGeometry(1.6, 24), fm = B(0xf2efe4), hm = B(0x111111);
        for (const [dx, dy] of [[ca, sa], [-ca, -sa], [-sa, ca], [sa, -ca]]) { const ry = ryN(dx, dy), q = [tc[0] + dx * (TW / 2 + 0.05), tc[1] + dy * (TW / 2 + 0.05)], wq = warp(q[0], q[1]);
          const f = new T.Mesh(face, fm); f.position.set(wq.x, 25, wq.z); f.rotation.y = ry; root.add(f); I.black.add(q[0] + dx * 0.04, q[1] + dy * 0.04, 25.35, ry, 0.12, 1.2, 0.03); I.black.add(q[0] + dx * 0.04, q[1] + dy * 0.04, 25, ry, 0.9, 0.1, 0.03);
          for (const s of [-1, 0, 1]) { const o = [q[0] - dy * s * 2.1 + dx * 0.03, q[1] + dx * s * 2.1 + dy * 0.03]; I.archG.add(o[0], o[1], 30.2, ry, 1.6, 4.4, 1); }
          for (let k = -2; k <= 2; k++) { const o = [q[0] - dy * k * 2.1 + dx * 0.2, q[1] + dx * k * 2.1 + dy * 0.2]; I.stone.add(o[0], o[1], TH + 0.75, ry, 1.0, 1.0, 0.5); } }
        for (const su of [-1, 1]) for (const sv of [-1, 1]) { const q = [tc[0] + (su * ca - sv * sa) * (TW / 2 - 0.4), tc[1] + (su * sa + sv * ca) * (TW / 2 - 0.4)]; I.stone.add(q[0], q[1], TH + 2, ang, 1.2, 4, 1.2); I.cone.add(q[0], q[1], TH + 5.5, 0, 0.75, 3, 0.75); } }
      /* west turrets: the tall slender spire + a lower one */
      for (const [v, h, sp] of [[-WB / 2 + 1.6, 24, 12], [WB / 2 - 1.6, 19, 5]]) { const q = U(-lu / 2 + 2.2, v), w = warp(q[0], q[1]); const c = new T.Mesh(new T.CylinderGeometry(1.6, 1.8, h, 8), M(0x9a9386)); c.position.set(w.x, h / 2, w.z); root.add(c);
        const s = new T.Mesh(new T.ConeGeometry(1.7, sp, 8), M(0xa8a294)); s.position.set(w.x, h + sp / 2, w.z); root.add(s); I.stone.add(q[0], q[1], h, 0, 3.8, 0.5, 3.8); }
      solid(p); info.minster = { len: Math.round(lu), wid: Math.round(lv), tower: TH + 7 };
      /* churchyard, Church Plain railings, Fuller's Hill green, signals, crossings */
      cap(D.yard, 0.04, 0x6a9a4c); ribbon(D.ring, 2.0, 0.08, 0xb6a888);
      D.ytrees.forEach(([e, n], i) => tree(e, n, 1.6 + (i * 37 % 10) / 10, i));
      D.benches.forEach(([e, n, a]) => bench(e, n, a));
      D.rail.forEach(([a, b], i) => { railing(a, b, 1.5, I.black, 0.22); if (i === 0) { for (const s of [-1, 1]) { const q = at(a, b, 0.5 + s * 1.6 / len(a, b), 0, [0, 0]); I.stone.add(q[0], q[1], 1.1, along(a, b), 0.6, 2.2, 0.6); } } });
      D.greens.forEach(g => { cap(g, 0.05, 0x5f8f45); for (let i = 0; i < g.length; i++) railing(g[i], g[(i + 1) % g.length], 0.9, I.black, 2.2); });
      D.gtrees.forEach(([e, n], i) => tree(e, n, 2.2 + (i % 4) * 0.2, i + 3));
      D.gpaths.forEach(([k, pts]) => ribbon(pts, k === 'cycleway' ? 2.6 : 1.8, 0.09, k === 'cycleway' ? 0x6f7276 : 0xb6a888));
      D.sig.forEach(([e, n, a]) => signal(e, n, a));
      D.cro.forEach(([e, n, a]) => { const ry = ryN(Math.cos(a), Math.sin(a)); for (let k = -2; k <= 2; k++) I.white.add(e + Math.cos(a) * k, n + Math.sin(a) * k, 0.1, ry, 6, 0.03, 0.5); });
      D.terr.forEach(h => house(h));
      info.minsterSetting = { trees: D.ytrees.length + D.gtrees.length, terraces: D.terr.length, signals: D.sig.length, crossings: D.cro.length };
    });
    /* ================= 2. Town Hall (v190b accurate Grade II* Queen Anne Revival rebuild) =================
       Refs: Hall Quay Street View (hall-quay.png), 1893 elevation (02-town-hall.png),
       Oliv3r night drone (09/11-drone-town-hall.png, 03-town-centre-town-hall.png).
       Warm Norfolk red-orange brick with buff-terracotta stone dressings, polygon-exact slate roof
       (zero overhang), integrated ornate gabled clock tower + open belfry + lantern + ogee cupola,
       cylindrical conical stair turret, properly scaled multi-pane Queen Anne windows, and
       full Hall Quay forecourt (large planted island, fountain, barrels, flagpoles, bus shelter, trees, railings). */
    run('townhall', () => {
      const P = [[-798, 282], [-798, 285], [-790, 289], [-789, 288], [-773, 298], [-750, 275], [-785, 253], [-803, 279]];
      const BR = 0xc46342, BR_PLINTH = 0xa65035, STONE = 0xd8ad84, TERRA = 0xc7815a, SLATE = 0x4b525c, LEAD = 0x5d726c;
      const EAVE = 13.6;

      // Exact OSM footprint walls: rusticated plinth (0..4.4 m) + warm red-orange brick body (4.4..13.6 m)
      walls(P, 0, 4.4, BR_PLINTH);
      walls(P, 4.4, EAVE, BR);
      // Polygon-exact flat slate base cap so zero roof ever overhangs outside P
      cap(P, EAVE, SLATE);

      // Two strictly inset pitched hipped slate roofs inside P (Main SW block + NE North Wing)
      const insetHip = (c0, c1, c2, c3, y0, y1, sx = 0.58, sy = 0.28) => {
        const cx = (c0[0] + c1[0] + c2[0] + c3[0]) * 0.25, cy = (c0[1] + c1[1] + c2[1] + c3[1]) * 0.25;
        const B4 = [c0, c1, c2, c3].map(p => W(p[0], p[1], y0));
        const T4 = [c0, c1, c2, c3].map(p => W(cx + (p[0] - cx) * sx, cy + (p[1] - cy) * sy, y1));
        for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; ms.quad(B4[j], B4[k], T4[k], T4[j], SLATE); }
        ms.quad(T4[0], T4[1], T4[2], T4[3], SLATE);
      };
      // Main SW Assembly Room block roof (strictly inside P)
      insetHip([-801.0, 278.0], [-785.0, 255.0], [-771.0, 264.5], [-787.0, 287.5], EAVE, 18.8, 0.55, 0.24);
      // NE North Wing roof (strictly inside P)
      insetHip([-787.0, 287.5], [-772.5, 296.5], [-752.5, 276.0], [-769.0, 265.5], EAVE, 17.6, 0.52, 0.26);

      // Reusable crisp multi-pane Queen Anne window textures (rectangular & arched)
      const makeWinTex = (arched) => {
        const c = document.createElement('canvas'); c.width = 96; c.height = 160;
        const g = c.getContext('2d');
        // Warm buff-stone surround frame
        g.fillStyle = '#d8ad84'; g.fillRect(0, 0, 96, 160);
        // Dark slate-blue glass opening
        g.fillStyle = '#1b2633';
        if (arched) {
          g.beginPath(); g.moveTo(8, 152); g.lineTo(8, 44); g.quadraticCurveTo(8, 10, 48, 10); g.quadraticCurveTo(88, 10, 88, 44); g.lineTo(88, 152); g.closePath(); g.fill();
          g.fillStyle = '#263648';
          g.beginPath(); g.moveTo(12, 74); g.lineTo(12, 44); g.quadraticCurveTo(12, 16, 48, 16); g.quadraticCurveTo(84, 16, 84, 44); g.lineTo(84, 74); g.closePath(); g.fill();
        } else {
          g.fillRect(8, 8, 80, 144);
          g.fillStyle = '#263648'; g.fillRect(12, 12, 72, 62);
        }
        // Crisp white glazing bars (mullions & transoms)
        g.strokeStyle = '#f3eee2'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(48, 10); g.lineTo(48, 152); g.moveTo(8, 54); g.lineTo(88, 54); g.stroke();
        g.lineWidth = 2;
        for (const y of [32, 78, 102, 126]) { g.beginPath(); g.moveTo(10, y); g.lineTo(86, y); g.stroke(); }
        for (const x of [28, 68]) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x, 150); g.stroke(); }
        const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
      };
      const rectWinMat = new T.MeshStandardMaterial({ map: makeWinTex(false), roughness: 0.32, metalness: 0.08 });
      const archWinMat = new T.MeshStandardMaterial({ map: makeWinTex(true), roughness: 0.30, metalness: 0.08 });

      // High-contrast 256x256 Roman-numeral clock dial texture (crisp day & soft warm night glow)
      const clockTex = (() => {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.clearRect(0, 0, 256, 256);
        g.fillStyle = '#faf5e6'; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#4a3a22'; g.lineWidth = 14; g.stroke();
        g.strokeStyle = '#b98f46'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = '#181614'; g.fillStyle = '#181614';
        for (let i = 0; i < 12; i++) {
          const an = i * Math.PI / 6;
          g.lineWidth = (i % 3 === 0) ? 8 : 5;
          g.beginPath(); g.moveTo(128 + Math.cos(an) * 78, 128 + Math.sin(an) * 78);
          g.lineTo(128 + Math.cos(an) * 100, 128 + Math.sin(an) * 100); g.stroke();
        }
        // Bold hour & minute hands (10:10 classic readable pose)
        g.lineCap = 'round';
        g.lineWidth = 11; g.beginPath(); g.moveTo(128, 128); g.lineTo(86, 94); g.stroke();
        g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 80); g.stroke();
        g.beginPath(); g.arc(128, 128, 10, 0, Math.PI * 2); g.fill();
        const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
      })();
      const clockMat = new T.MeshStandardMaterial({
        map: clockTex, emissiveMap: clockTex, emissive: 0xffe6b0, emissiveIntensity: 0.35,
        roughness: 0.42, metalness: 0.05, transparent: true
      });

      const addBox = (e, n, y, ry, sx, sy, sz, hex) => I.tint.add(e, n, y, ry, sx, sy, sz, hex);
      const addWin = (e, n, y, ry, wd, ht, arched) => {
        const m = new T.Mesh(new T.PlaneGeometry(wd, ht), arched ? archWinMat : rectWinMat);
        const w = warp(e, n); m.position.set(w.x, y, w.z); m.rotation.y = ry; root.add(m);
      };

      // Dress all perimeter edges with rusticated stone bands, cornices, pierced balustrade, paired pilasters & properly scaled windows
      for (let i = 0; i < P.length; i++) {
        const p0 = P[i], p1 = P[(i + 1) % P.length], Le = len(p0, p1);
        if (Le < 3.5) continue;
        const nn = outN(P, p0, p1), r2 = ryN(nn[0], nn[1]), m = at(p0, p1, 0.5, 0.14, nn);
        // Plinth water-table & rusticated horizontal courses + main stone stringcourse + entablature cornice
        addBox(m[0], m[1], 0.55, r2, Le + 0.25, 0.45, 0.28, STONE);
        addBox(m[0], m[1], 2.25, r2, Le + 0.18, 0.16, 0.20, STONE);
        addBox(m[0], m[1], 4.45, r2, Le + 0.32, 0.42, 0.34, STONE);
        addBox(m[0], m[1], 11.9, r2, Le + 0.34, 0.36, 0.38, TERRA);
        addBox(m[0], m[1], 13.35, r2, Le + 0.55, 0.55, 0.58, STONE);
        // Pierced balustrade parapet (y = 13.6..14.65 m)
        addBox(m[0], m[1], 14.62, r2, Le + 0.30, 0.20, 0.30, STONE);
        const nBal = Math.max(4, Math.floor(Le / 1.45));
        for (let k = 0; k <= nBal; k++) {
          const bq = at(p0, p1, k / nBal, 0.15, nn);
          addBox(bq[0], bq[1], 14.1, r2, (k % 3 === 0) ? 0.34 : 0.14, 0.92, 0.24, STONE);
        }

        const isSW = (i === 6);   // SW River / Hall Quay facade (31.6 m, 6 bays)
        const isNWMain = (i === 1); // NW Entrance & Clock Tower block (8.9 m)
        const isNWWing = (i === 3); // NW North Wing (18.9 m, 4 bays)
        const nBays = isSW ? 6 : isNWMain ? 2 : isNWWing ? 4 : Math.max(2, Math.round(Le / 5.2));
        for (let k = 0; k < nBays; k++) {
          const t = (k + 0.5) / nBays;
          const q = at(p0, p1, t, 0.22, nn);
          // Skip ground-floor window right at the NW main entrance portico
          if (!(isNWMain && k === 0)) {
            addWin(q[0], q[1], 2.35, r2, 1.55, 2.25, false);
          }
          // First-floor tall Assembly Room windows (arched on SW & NW main, pedimented rectangular on NE wing)
          const arched = isSW || isNWMain;
          addWin(q[0], q[1], 8.2, r2, 1.95, 4.1, arched);
          // Pediment cap above each first-floor window
          addBox(q[0], q[1], 10.55, r2, 2.35, 0.26, 0.32, STONE);
        }
        // Paired buff-stone pilasters between bays
        for (let k = 0; k <= nBays; k++) {
          const pq = at(p0, p1, k / nBays, 0.22, nn);
          addBox(pq[0], pq[1], 8.8, r2, 0.58, 8.6, 0.34, STONE);
          addBox(pq[0], pq[1], 13.0, r2, 0.76, 0.38, 0.44, STONE);
        }
      }

      // ===== NW PRINCIPAL ENTRANCE, STAIR TURRET, INTEGRATED CLOCK TOWER & DUTCH GABLE =====
      // NW front direction along [-803, 279] -> [-773, 298]
      const nwA = [-802.0, 280.5], nwB = [-773.5, 297.8];
      const nwL = len(nwA, nwB);
      const nwTx = (nwB[0] - nwA[0]) / nwL, nwTy = (nwB[1] - nwA[1]) / nwL;
      // Outward normal facing NNW (toward Hall Quay forecourt)
      let nwNx = -nwTy, nwNy = nwTx;
      if (inside(P, (nwA[0] + nwB[0]) * 0.5 + nwNx * 2, (nwA[1] + nwB[1]) * 0.5 + nwNy * 2)) { nwNx = -nwNx; nwNy = -nwNy; }
      const nwRy = ryN(nwNx, nwNy);
      const nwPt = (t, out) => [nwA[0] + (nwB[0] - nwA[0]) * t + nwNx * out, nwA[1] + (nwB[1] - nwA[1]) * t + nwNy * out];

      // 1. Arched Main Entrance Portico & Projecting Stone Balcony (t = 0.27)
      {
        const ep = nwPt(0.27, 0.55);
        addBox(ep[0], ep[1], 2.2, nwRy, 4.4, 4.4, 1.3, STONE);
        addBox(ep[0] + nwNx * 0.22, ep[1] + nwNy * 0.22, 1.9, nwRy, 2.5, 3.6, 1.15, 0x261d17);
        // Projecting balcony & stone balusters above entrance
        addBox(ep[0] + nwNx * 0.45, ep[1] + nwNy * 0.45, 4.55, nwRy, 5.4, 0.34, 1.75, STONE);
        addBox(ep[0] + nwNx * 1.15, ep[1] + nwNy * 1.15, 5.45, nwRy, 5.4, 0.16, 0.22, STONE);
        for (let b2 = -4; b2 <= 4; b2++) {
          addBox(ep[0] + nwTx * (b2 * 0.56) + nwNx * 1.15, ep[1] + nwTy * (b2 * 0.56) + nwNy * 1.15, 5.0, nwRy, 0.14, 0.85, 0.16, STONE);
        }
      }

      // 2. Signature Cylindrical Stair Turret with Conical Slate Spire (t = 0.43, right beside entrance & clock tower)
      {
        const tp = nwPt(0.43, 0.15), tw = warp(tp[0], tp[1]);
        const turCyl = new T.Mesh(new T.CylinderGeometry(1.38, 1.48, 14.8, 16), M(BR));
        turCyl.position.set(tw.x, 7.4, tw.z); root.add(turCyl);
        for (const bandY of [4.45, 9.4, 13.5, 14.7]) {
          const ring = new T.Mesh(new T.CylinderGeometry(1.56, 1.56, 0.32, 16), M(STONE));
          ring.position.set(tw.x, bandY, tw.z); root.add(ring);
        }
        const spire = new T.Mesh(new T.ConeGeometry(1.62, 5.0, 16), M(SLATE));
        spire.position.set(tw.x, 17.3, tw.z); root.add(spire);
        const fin = new T.Mesh(new T.CylinderGeometry(0.05, 0.10, 1.5, 8), M(0xd8b45c));
        fin.position.set(tw.x, 20.4, tw.z); root.add(fin);
      }

      // 3. Integrated Attic Storey + Ornate Clock Tower + Open Belfry + Lantern + Ogee Cupola (t = 0.27)
      {
        const ct = nwPt(0.28, -2.0);
        // Attic storey seamlessly rising from the facade (y = 13.6..18.2 m, spans entrance & right bay)
        const att = nwPt(0.22, -1.8);
        addBox(att[0], att[1], 15.9, nwRy, 10.6, 4.6, 5.4, BR);
        addBox(att[0], att[1], 18.25, nwRy, 11.0, 0.42, 5.8, STONE);
        // Two attic multi-pane windows on the NW front
        for (const tW of [0.15, 0.30]) {
          const wq = nwPt(tW, 0.96);
          addWin(wq[0], wq[1], 15.9, nwRy, 1.75, 2.5, false);
        }
        // Shaped Dutch gable + twin chimney stack immediately right (west) of the clock tower (t = 0.14)
        const dg = nwPt(0.14, 0.72);
        addBox(dg[0], dg[1], 19.5, nwRy, 4.4, 2.2, 0.65, BR);
        addBox(dg[0], dg[1], 20.8, nwRy, 3.0, 1.2, 0.65, BR);
        addBox(dg[0], dg[1], 21.55, nwRy, 3.4, 0.32, 0.78, STONE);
        addBox(dg[0], dg[1], 22.15, nwRy, 1.6, 0.95, 0.65, STONE);
        addBox(dg[0] - nwNx * 1.1, dg[1] - nwNy * 1.1, 21.8, nwRy, 2.1, 4.4, 1.1, BR);
        addBox(dg[0] - nwNx * 1.1, dg[1] - nwNy * 1.1, 24.1, nwRy, 2.4, 0.32, 1.3, STONE);

        // Square Clock Stage (y = 18.2..24.0 m, 5.0 x 5.0 m)
        addBox(ct[0], ct[1], 21.1, nwRy, 5.0, 5.8, 5.0, BR);
        addBox(ct[0], ct[1], 24.05, nwRy, 5.6, 0.48, 5.6, STONE);
        // Stone corner pilasters & corner urns on clock stage
        for (const sx of [-2.35, 2.35]) for (const sz of [-2.35, 2.35]) {
          const ce = ct[0] + nwTx * sx + nwNx * sz, cn = ct[1] + nwTy * sx + nwNy * sz;
          addBox(ce, cn, 21.1, nwRy, 0.56, 5.8, 0.56, STONE);
          addBox(ce, cn, 24.65, nwRy, 0.44, 0.78, 0.44, STONE);
        }
        // Crisp Roman-numeral clock dials on all 4 faces (proud by 0.18 m -> zero z-fighting)
        const cw = warp(ct[0], ct[1]);
        const dialGeo = new T.CircleGeometry(1.22, 24);
        const dirs = [
          [nwNx, nwNy, nwRy],
          [-nwNx, -nwNy, nwRy + Math.PI],
          [nwTx, nwTy, ryN(nwTx, nwTy)],
          [-nwTx, -nwTy, ryN(-nwTx, -nwTy)],
        ];
        for (const [dx, dy, ry] of dirs) {
          const dm = new T.Mesh(dialGeo, clockMat);
          const dw = warp(ct[0] + dx * 2.68, ct[1] + dy * 2.68);
          dm.position.set(dw.x, 21.3, dw.z); dm.rotation.y = ry; root.add(dm);
        }

        // Open Arched Belfry Stage (y = 24.2..27.4 m, 4.3 x 4.3 m)
        addBox(ct[0], ct[1], 25.8, nwRy, 3.0, 3.0, 3.0, 0x1a2028);
        for (const sx of [-1.75, 1.75]) for (const sz of [-1.75, 1.75]) {
          const be = ct[0] + nwTx * sx + nwNx * sz, bn = ct[1] + nwTy * sx + nwNy * sz;
          addBox(be, bn, 25.8, nwRy, 0.85, 3.2, 0.85, BR);
          addBox(be, bn, 27.9, nwRy, 0.48, 0.85, 0.48, STONE);
        }
        addBox(ct[0], ct[1], 27.45, nwRy, 4.8, 0.46, 4.8, STONE);

        // Recessed Glazed Lantern (y = 27.6..30.6 m, 2.8 x 2.8 m, soft blue night accent)
        const lanM = new T.MeshStandardMaterial({ color: 0x3b6ca8, emissive: 0x1a4a9e, emissiveIntensity: 0.45, roughness: 0.35 });
        const lanBox = new T.Mesh(new T.BoxGeometry(2.35, 2.7, 2.35), lanM);
        lanBox.position.set(cw.x, 29.0, cw.z); lanBox.rotation.y = nwRy; root.add(lanBox);
        for (const sx of [-1.25, 1.25]) for (const sz of [-1.25, 1.25]) {
          addBox(ct[0] + nwTx * sx + nwNx * sz, ct[1] + nwTy * sx + nwNy * sz, 29.0, nwRy, 0.42, 2.9, 0.42, STONE);
        }
        addBox(ct[0], ct[1], 30.55, nwRy, 3.2, 0.36, 3.2, STONE);

        // Curved Ogee Lead/Copper Cupola Dome + Spire + Golden Weathervane (y = 30.7..36.0 m)
        const dome1 = new T.Mesh(new T.SphereGeometry(1.55, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M(LEAD));
        dome1.position.set(cw.x, 30.7, cw.z); dome1.scale.set(1.0, 1.45, 1.0); root.add(dome1);
        const dome2 = new T.Mesh(new T.ConeGeometry(0.62, 1.6, 12), M(LEAD));
        dome2.position.set(cw.x, 33.4, cw.z); root.add(dome2);
        const vane = new T.Mesh(new T.CylinderGeometry(0.04, 0.07, 2.0, 8), M(0xd8b45c));
        vane.position.set(cw.x, 35.0, cw.z); root.add(vane);
        addBox(ct[0], ct[1], 35.4, nwRy, 0.95, 0.14, 0.08, 0xd8b45c);
      }

      // 4. Clustered Brick Chimneys across both roof blocks (matches 02-town-hall.png & drone refs)
      for (const [ce, cn, ch] of [[-781, 291, 20.6], [-774, 286, 19.8], [-792, 267, 21.4], [-779, 259, 20.8]]) {
        addBox(ce, cn, ch - 2.2, nwRy, 1.9, 4.4, 1.05, BR);
        addBox(ce, cn, ch + 0.1, nwRy, 2.2, 0.30, 1.25, STONE);
        for (const ox of [-0.55, 0, 0.55]) addBox(ce + nwTx * ox, cn + nwTy * ox, ch + 0.55, nwRy, 0.24, 0.65, 0.24, TERRA);
      }

      // 5. Authentic Hall Quay Forecourt (large planted island, fountain, barrels, 2 white flagpoles, bus shelter, trees, railings)
      {
        // Forecourt centre out in front of the NW facade (between Hall Quay road and Town Hall)
        const fc = nwPt(0.38, 12.5);
        // Dark tarmac Hall Plain forecourt & parking apron (matches Oliv3r drone & Hall Quay SV; covers pale base ground & stray kerb seams)
        const apC = nwPt(0.42, 8.5);
        addBox(apC[0], apC[1], 0.06, nwRy, 34.0, 0.08, 18.0, 0x3b3e44);
        // Stone-paved footpath along Town Hall entrance front & framing the planted island
        const fpFront = nwPt(0.45, 2.1);
        addBox(fpFront[0], fpFront[1], 0.09, nwRy, 33.5, 0.08, 4.2, 0x7e7a72);
        addBox(fc[0], fc[1], 0.09, nwRy, 14.2, 0.08, 7.6, 0x7e7a72);
        // Large raised planted island (11.5 m x 5.2 m) with stone kerb, dark soil, and rich red/yellow/orange flowerbeds
        addBox(fc[0], fc[1], 0.28, nwRy, 11.8, 0.56, 5.4, STONE);
        addBox(fc[0], fc[1], 0.58, nwRy, 11.2, 0.10, 4.8, 0x3b2c20);
        const FLW = [0xd93025, 0xf2b705, 0xe86a17, 0x457b3b, 0xf5d033];
        for (let ix = -5; ix <= 5; ix++) {
          for (let iz = -2; iz <= 2; iz++) {
            if (Math.abs(ix) <= 1 && Math.abs(iz) <= 1) continue; // reserve centre for barrels & fountain
            const fe = fc[0] + nwTx * (ix * 0.96) + nwNx * (iz * 0.92);
            const fn = fc[1] + nwTy * (ix * 0.96) + nwNy * (iz * 0.92);
            I.crown.add(fe, fn, 0.84, ix * 7 + iz, 0.48, 0.26, 0.48, FLW[Math.abs(ix * 3 + iz) % FLW.length]);
          }
        }
        // Central ornamental stone fountain basin + stacked wooden barrel planters (matches hall-quay.png!)
        const fntW = warp(fc[0] - nwTx * 1.1, fc[1] - nwTy * 1.1);
        const basin = new T.Mesh(new T.CylinderGeometry(1.15, 0.95, 0.55, 14), M(STONE));
        basin.position.set(fntW.x, 0.88, fntW.z); root.add(basin);
        const waterDisc = new T.Mesh(new T.CylinderGeometry(0.98, 0.98, 0.08, 14), M(0x3a7ca5));
        waterDisc.position.set(fntW.x, 1.14, fntW.z); root.add(waterDisc);
        const pedestal = new T.Mesh(new T.CylinderGeometry(0.24, 0.36, 1.15, 10), M(STONE));
        pedestal.position.set(fntW.x, 1.55, fntW.z); root.add(pedestal);
        const bowl = new T.Mesh(new T.CylinderGeometry(0.68, 0.28, 0.26, 12), M(STONE));
        bowl.position.set(fntW.x, 2.08, fntW.z); root.add(bowl);

        const barGeo = new T.CylinderGeometry(0.38, 0.35, 0.82, 10), barM = M(0x6b4226);
        for (const [bx, bz, by] of [[0.7, 0.3, 0.95], [1.45, 0.15, 0.95], [1.05, -0.45, 0.95], [1.05, 0.0, 1.65]]) {
          const bw = warp(fc[0] + nwTx * bx + nwNx * bz, fc[1] + nwTy * bx + nwNy * bz);
          const bm = new T.Mesh(barGeo, barM); bm.position.set(bw.x, by, bw.z); root.add(bm);
          I.crown.add(fc[0] + nwTx * bx + nwNx * bz, fc[1] + nwTy * bx + nwNy * bz, by + 0.52, bx * 10, 0.42, 0.24, 0.42, 0xd93025);
        }

        // Two tall white flagpoles behind the island (Union Jack & Great Yarmouth borough flag)
        const fpGeo = new T.CylinderGeometry(0.055, 0.085, 11.2, 8), fpM = M(0xf0eee8);
        const flagCols = [0x1c3f8a, 0xb8242a];
        for (let fi = 0; fi < 2; fi++) {
          const fp = [fc[0] + nwTx * (-0.8 + fi * 2.8) - nwNx * 2.4, fc[1] + nwTy * (-0.8 + fi * 2.8) - nwNy * 2.4];
          const fw = warp(fp[0], fp[1]);
          const pole = new T.Mesh(fpGeo, fpM); pole.position.set(fw.x, 5.6, fw.z); root.add(pole);
          addBox(fp[0] + nwTx * 0.9, fp[1] + nwTy * 0.9, 10.1, nwRy, 1.85, 1.05, 0.05, flagCols[fi]);
        }

        // Glass-and-steel bus shelter & bench to the left (NE) of the planted island
        const sh = [fc[0] + nwTx * 8.6 + nwNx * 1.2, fc[1] + nwTy * 8.6 + nwNy * 1.2];
        addBox(sh[0], sh[1], 2.55, nwRy, 4.8, 0.14, 1.9, 0x2a2f35);
        for (const sx of [-2.2, 0, 2.2]) addBox(sh[0] + nwTx * sx - nwNx * 0.75, sh[1] + nwTy * sx - nwNy * 0.75, 1.25, nwRy, 0.10, 2.5, 0.10, 0x2a2f35);
        addBox(sh[0] - nwNx * 0.75, sh[1] - nwNy * 0.75, 1.35, nwRy, 4.4, 2.0, 0.05, 0x7a96aa);
        bench(sh[0] - nwNx * 0.35, sh[1] - nwNy * 0.35, nwRy);

        // Dark-green leafy forecourt trees flanking the bus shelter (matches hall-quay.png!)
        tree(sh[0] + nwTx * 4.2 + nwNx * 0.6, sh[1] + nwTy * 4.2 + nwNy * 0.6, 2.3, 1);
        tree(sh[0] - nwTx * 3.8 - nwNx * 3.2, sh[1] - nwTy * 3.8 - nwNy * 3.2, 1.9, 2);

        // Low metal pedestrian railings along the Hall Quay kerb in front of the island
        const rL = [fc[0] - nwTx * 6.4 + nwNx * 3.2, fc[1] - nwTy * 6.4 + nwNy * 3.2];
        const rR = [fc[0] + nwTx * 6.4 + nwNx * 3.2, fc[1] + nwTy * 6.4 + nwNy * 3.2];
        railing(rL, rR, 0.95, I.black, 1.6);
      }

      solid(P);
      info.townhall = { v190b: true, riverElevation: 'SW', principalEntrance: 'NW', towerHeight: 36.0 };
    });

    /* ================= 3. Hall Quay row: bank, Star Hotel, Georgian block, red-brick gabled ================= */
    run('hallquay', () => { const SR = D.star; if (!SR) return;
      const F = k => { const o = SR[k], [ax, ay, bx, by, nx, ny] = o.f; return { p: o.p, a: [ax, ay], b: [bx, by], n: [nx, ny], L: len([ax, ay], [bx, by]), ry: ryN(nx, ny), ob: o.obb }; };
      const skin = (f, y0, y1, hex, o = 0.07) => { const a = at(f.a, f.b, 0, o, f.n), b = at(f.a, f.b, 1, o, f.n); ms.quad(W(a[0], a[1], y0), W(b[0], b[1], y0), W(b[0], b[1], y1), W(a[0], a[1], y1), hex); };
      /* No. 23, former National Westminster Bank; verify finish and roof against the listing. */
      { const f = F('bank'); walls(f.p, 0, 9.5, 0x9b4a3a); cap(f.p, 9.5, 0x6d7075); skin(f, 0, 9.5, 0xe3d6b8);
        const q = at(f.a, f.b, 0.5, 0.12, f.n); I.archS.add(q[0], q[1], 0.5, f.ry, 4.6, 4.8, 1); I.archG.add(q[0] + f.n[0] * 0.05, q[1] + f.n[1] * 0.05, 0.6, f.ry, 3.8, 4.3, 1);
        const bq = at(f.a, f.b, 0.5, 0.6, f.n); I.stone.add(bq[0], bq[1], 4.75, f.ry, f.L * 0.85, 0.25, 1.1); I.stone.add(bq[0] + f.n[0] * 0.45, bq[1] + f.n[1] * 0.45, 5.85, f.ry, f.L * 0.85, 0.12, 0.2);
        for (let t = 0.1; t <= 0.9; t += 0.035) { const r = at(f.a, f.b, t, 1.05, f.n); I.stone.add(r[0], r[1], 5.35, f.ry, 0.12, 0.85, 0.12); }
        winRow(f.a, f.b, f.n, 7.0, 2, 1.3, 2.6, I.stone, I.glass); I.stone.add(q[0], q[1], 9.3, f.ry, f.L + 0.2, 0.5, 0.5);
        const pd = (() => { const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(-3.6, 0); s.quadraticCurveTo(-3.4, 1.6, -0.5, 1.9); s.closePath(); const h1 = new T.Shape(); h1.moveTo(0.5, 0); h1.lineTo(3.6, 0); h1.quadraticCurveTo(3.4, 1.6, 0.5, 1.9); h1.closePath(); return new T.ExtrudeGeometry([s, h1], { depth: 0.5, bevelEnabled: false }); })();
        const pm = new T.Mesh(pd, M(0xe3d6b8)); const w = warp(q[0], q[1]); pm.position.set(w.x, 9.5, w.z); pm.rotation.y = f.ry + Math.PI; pm.scale.set(Math.min(1, f.L / 8), 1, 1); root.add(pm); I.stone.add(q[0], q[1], 10.2, f.ry, 0.5, 1.4, 0.5); solid(f.p); }
      /* Star Hotel: dominant central canted bay and two smaller flanking bays. */
      { const f = F('star'), E = 11, WH = 0xf2efe6; walls(f.p, 0, E, WH); gable(f.ob, E, 15.5, 0x704e43, WH, 0.35); skin(f, 0, 3.6, 0x5a1414);
        for (let t = 0; t <= 1.0001; t += 0.05) { const q = at(f.a, f.b, t, 0.12, f.n); I.black.add(q[0], q[1], 7.3, f.ry, 0.15, 7.4, 0.1); }
        for (const y of [3.6, 7.3, 11]) { const q = at(f.a, f.b, 0.5, 0.14, f.n); I.black.add(q[0], q[1], y, f.ry, f.L, 0.22, 0.12); }
        for (const y of [5.4, 9.1]) winRow(f.a, f.b, f.n, y, 9, 0.85, 1.4, I.sash, I.glass, k => k === 4);
        for (let k = 0; k < 9; k++) for (const y of [5.4, 9.1]) { if (k === 4) continue; const q = at(f.a, f.b, (k + 0.5) / 9, 0.24, f.n); I.sash.add(q[0], q[1], y, f.ry, 0.05, 1.4, 0.04); I.sash.add(q[0], q[1], y, f.ry, 0.85, 0.05, 0.04); }
        const oq = at(f.a, f.b, 0.5, 0.6, f.n); I.white.add(oq[0], oq[1], 7.3, f.ry, 3.2, 6.6, 1.1); { const g = at(f.a, f.b, 0.5, 1.18, f.n); I.glass.add(g[0], g[1], 7.3, f.ry, 2.6, 5.6, 0.04); for (const y of [5.4, 9.1]) I.black.add(g[0], g[1], y + 0.8, f.ry, 2.8, 0.1, 0.05); }
        const bargeG = new T.BoxGeometry(0.35, 5.7, 0.14), bargeM = M(0x16181a), gableM = M(WH);
        const gg = (() => { const s = new T.Shape(); s.moveTo(-2.9, 0); s.lineTo(2.9, 0); s.lineTo(0, 4.8); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }); })();
        for (const t of [1 / 6, 0.5, 5 / 6]) { const q = at(f.a, f.b, t, 0.45, f.n), w = warp(q[0], q[1]); const g = new T.Mesh(gg, gableM); g.position.set(w.x, E, w.z); g.rotation.y = f.ry + Math.PI; root.add(g); const scale = t === 0.5 ? 1 : 0.76; g.scale.set(scale, scale, 1);
          const tx = -f.n[1], ty = f.n[0];
          for (const s of [-1, 1]) { const m = [q[0] + tx * s * 1.45 * scale + f.n[0] * 0.12, q[1] + ty * s * 1.45 * scale + f.n[1] * 0.12], w2 = warp(m[0], m[1]); const bb = new T.Mesh(bargeG, bargeM); bb.position.set(w2.x, E + 2.4 * scale, w2.z); bb.scale.set(scale, scale, 1); bb.rotation.set(0, f.ry, s * 0.543, 'YXZ'); root.add(bb); }
          I.black.add(q[0] + f.n[0] * 0.1, q[1] + f.n[1] * 0.1, E + 2.0 * scale, f.ry, 0.14, 3.8 * scale, 0.12); const wq = at(f.a, f.b, t, 0.55, f.n); I.sash.add(wq[0], wq[1], E + 1.6, f.ry, 1.3, 1.2, 0.1); I.glass.add(wq[0] + f.n[0] * 0.04, wq[1] + f.n[1] * 0.04, E + 1.6, f.ry, 1.0, 0.95, 0.12); }
        for (let k = 0; k < 6; k++) { const q = at(f.a, f.b, (k + 0.5) / 6, 0.15, f.n); I.glass.add(q[0], q[1], 1.6, f.ry, 1.8, 2.2, 0.1); I.black.add(q[0], q[1], 1.6, f.ry, 0.12, 2.6, 0.14); }
        const sg = at(f.a, f.b, 0.5, 0.3, f.n); sign('STAR HOTEL', '#141414', '#d4af37', sg[0], sg[1], 3.15, f.ry, 6.5, 0.75);
        { const st = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.22 : 0.55, an = Math.PI / 2 + i * Math.PI / 5; i ? st.lineTo(Math.cos(an) * r, Math.sin(an) * r) : st.moveTo(Math.cos(an) * r, Math.sin(an) * r); } st.closePath(); const sm = new T.Mesh(new T.ShapeGeometry(st), new T.MeshBasicMaterial({ color: 0xd4af37, side: T.DoubleSide })); const sq = at(f.a, f.b, 0.5 + 4 / f.L, 0.32, f.n), w = warp(sq[0], sq[1]); sm.position.set(w.x, 3.15, w.z); sm.rotation.y = f.ry; root.add(sm); }
        solid(f.p); }
      /* tall red-brick Georgian block: 4 storeys, white sashes, stone parapet, dormers */
      { const f = F('georgian'), E = 13.5; walls(f.p, 0, E, 0x9b4a3a); gable(f.ob, E, 17, 0x4b4f55, 0x9b4a3a, 0.1);
        for (let i = 0; i < f.p.length; i++) { const a = f.p[i], b = f.p[(i + 1) % f.p.length], Le = len(a, b); if (Le < 2) continue; const nn = outN(f.p, a, b), m = at(a, b, 0.5, 0.1, nn); I.stone.add(m[0], m[1], E + 0.45, ryN(nn[0], nn[1]), Le, 0.9, 0.35); }
        for (const y of [1.9, 5.3, 8.6, 11.8]) winRow(f.a, f.b, f.n, y, 6, 1.0, y < 3 ? 2.1 : 1.8);
        for (const t of [0.2, 0.4, 0.6, 0.8]) { const q = at(f.a, f.b, t, -1.2, f.n); I.tint.add(q[0], q[1], E + 1.4, f.ry, 1.4, 1.6, 1.4, 0x4b4f55); const g = at(f.a, f.b, t, -0.48, f.n); I.sash.add(g[0], g[1], E + 1.35, f.ry, 0.9, 1.0, 0.06); }
        solid(f.p); }
      /* red-brick gabled building beyond */
      { const f = F('gabled'), E = 9; walls(f.p, 0, E, 0xa5553f); gable(f.ob, E, 14, 0x7a4a38, 0xa5553f, 0.3, false); for (const y of [1.9, 5.0, 7.8]) winRow(f.a, f.b, f.n, y, 4, 1.0, 1.6); solid(f.p); }
      /* in front: grassed central reservation with low blue-grey railings, quay-side parking bays, blue direction sign */
      const mid = SR.resv.filter(r => r[1] >= 332 && r[1] <= 362).map(r => [r[0], r[1]]); if (mid.length > 1) { ribbon(mid, 4, 0.14, 0x5f8f45); const bg = new Inst(unit, M(0x6f8496), 200);
        for (const s of [-1, 1]) for (let i = 0; i < mid.length - 1; i++) { const a = mid[i], b = mid[i + 1], L = len(a, b), nx = -(b[1] - a[1]) / L * 1.8 * s, ny = (b[0] - a[0]) / L * 1.8 * s; railing([a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], 0.8, bg, 2.0); }
        bg.build(root); const sp = mid[0]; I.pole.add(sp[0], sp[1], 1.5, 0, 1, 3, 1); sign('TOWN CENTRE', '#1f4fa0', '#ffffff', sp[0], sp[1], 3.1, ryN(-0.74, -0.67), 2.4, 0.7); }
      const sq = SR.sq; for (let i = 0; i < sq.length - 1; i++) { const a = sq[i], b = sq[i + 1], L = len(a, b); if (L < 3 || a[1] < 318 || b[1] > 392) continue; const nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, o = nx < 0 ? 5.5 : -5.5, ry = ryN((b[0] - a[0]) / L, (b[1] - a[1]) / L);
        for (let t = 0; t < L; t += 2.6) { const q = at(a, b, t / L, o, [nx, ny]); I.white.add(q[0], q[1], 0.1, ry, 2.2, 0.03, 0.1); } }
      info.hallQuay = ['bank', 'star', 'georgian', 'gabled'];
    });
    /* ================= 4. heritage / civic / shops from OSM footprints ================= */
    run('landmarks', () => {
      for (const f of D.F) { const p = f.p, h = f.h, [ax, ay, bx, by, nx, ny] = f.f, a = [ax, ay], b = [bx, by], n = [nx, ny], L = len(a, b), ry = ryN(nx, ny);
        if (f.x === 'ruin') { for (let i = 0; i < p.length; i++) { const p0 = p[i], p1 = p[(i + 1) % p.length], Le = len(p0, p1); if (Le < 1.5) continue; const hh = 2.6 + (i * 7 % 5) * 0.45;
            const m0 = at(p0, p1, 0.32, 0, [0, 0]), m1 = at(p0, p1, 0.68, 0, [0, 0]); ms.quad(W(p0[0], p0[1], 0), W(m0[0], m0[1], 0), W(m0[0], m0[1], hh), W(p0[0], p0[1], hh), f.wall); ms.quad(W(m1[0], m1[1], 0), W(p1[0], p1[1], 0), W(p1[0], p1[1], hh - 0.8), W(m1[0], m1[1], hh - 0.8), f.wall);
            const mm = at(p0, p1, 0.5, 0, [0, 0]); I.flint.add(mm[0], mm[1], hh - 0.4, ryN(...outN(p, p0, p1)), Le * 0.36, 0.8, 0.6); } solid(p); continue; }
        if (f.x === 'market') {
          /* Open larch-clad canopy; preserve mapped envelope and approximate roof height. */
          gable(f.obb, h, f.ridge, f.rc, f.wall, 0.25);
          const [cx, cy, lu, lv, an] = f.obb, ca = Math.cos(an), sa = Math.sin(an);
          for (let k = 0; k <= 12; k++) {
            const u = (k / 12 - 0.5) * (lu - 1.2);
            for (const side of [-1, 1]) {
              const v = side * (lv / 2 - 0.6);
              I.tint.add(cx + u * ca - v * sa, cy + u * sa + v * ca, h / 2, 0, 0.28, h, 0.28, f.wall);
            }
          }
          continue;
        }
        walls(p, 0, h, f.wall);
        if (f.k === 'elizabethan') {
          const p0 = at(a, b, 0, 0.03, n), p1 = at(a, b, 1, 0.03, n);
          ms.quad(W(p0[0], p0[1], 0), W(p1[0], p1[1], 0), W(p1[0], p1[1], h), W(p0[0], p0[1], h), 0xb6a98b);
        }
        if (f.roof === 'gable') gable(f.obb, h, f.ridge, f.rc, f.wall);
        else cap(p, h, f.roof === 'none' ? 0x6f6a60 : f.rc);
        if (f.x === 'crenel') for (let i = 0; i < p.length; i++) { const p0 = p[i], p1 = p[(i + 1) % p.length], Le = len(p0, p1), nn = outN(p, p0, p1); for (let t = 0.8; t < Le; t += 1.7) { const q = at(p0, p1, t / Le, -0.4, nn); I.flint.add(q[0], q[1], h + 0.5, ryN(nn[0], nn[1]), 0.85, 1.0, 0.8); } }
        if (f.x === 'crenel') { for (let k = 0; k < 3; k++) { const q = at(a, b, (k + 0.5) / 3, 0.06, n); I.dark.add(q[0], q[1], 3 + k * 2.2, ry, 0.25, 1.3, 0.1); } solid(p); continue; }
        if (f.win) { const [rows, bay] = f.win, bays = Math.max(1, Math.round(L / bay)), fh = h / rows;
          for (let r = 0; r < rows; r++) { const y = r * fh + fh * 0.55;
            if (f.x === 'ribbon') { const q = at(a, b, 0.5, 0.12, n); I.glass.add(q[0], q[1], y, ry, L - 2, Math.min(1.5, fh * 0.5), 0.14); continue; }
            if (f.x === 'arched') { for (let k = 0; k < bays; k++) { const q = at(a, b, (k + 0.5) / bays, 0.1, n); I.archS.add(q[0], q[1], 1.2, ry, 1.9, h - 2.4, 1); I.archG.add(q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, 1.4, ry, 1.5, h - 2.9, 1); } break; }
            winRow(a, b, n, y, bays, 1.0, Math.min(1.8, fh * 0.55), I.sash, I.glass, k => r === 0 && k === Math.floor(bays / 2)); }
          if (f.x !== 'stair') { const dq = at(a, b, (Math.floor(bays / 2) + 0.5) / bays, 0.16, n); I.door.add(dq[0], dq[1], 1.15, ry, 1.4, 2.3, 0.16); } }
        if (f.x === 'shopfront') { const q = at(a, b, 0.5, 0.12, n); I.glass.add(q[0], q[1], 1.5, ry, Math.min(L * 0.5, 24), 2.8, 0.14); I.stone.add(q[0], q[1], h - 1.1, ry, Math.min(L * 0.9, 60), 1.6, 0.3); }
        if (f.x === 'canopy') { const q = at(a, b, 0.5, 2.2, n); I.stone.add(q[0], q[1], 3.6, ry, L * 0.9, 0.3, 4.2); for (let t = 0.1; t <= 0.9; t += 0.2) { const r = at(a, b, t, 4, n); I.pole.add(r[0], r[1], 1.8, 0, 1, 3.6, 1); } }
        if (f.x === 'fire') { for (let k = 0; k < 4; k++) { const q = at(a, b, 0.15 + k * 0.14, 0.12, n); I.red.add(q[0], q[1], 2.2, ry, 3.6, 4.4, 0.12); } const [cx, cy, lu, lv, an] = f.obb, tq = [cx + Math.cos(an) * lu * 0.4, cy + Math.sin(an) * lu * 0.4]; I.tint.add(tq[0], tq[1], 5.5, an, 3.6, 11, 3.6, 0x9b4a3a); }
        if (f.x === 'louvre') { const [cx, cy, lu, lv, an] = f.obb; I.dark.add(cx, cy, f.ridge + 0.5, an, (lu >= lv ? lu : lv) * 0.6, 0.9, 0.9); if (lu < lv) { /* ridge along v */ } }
        if (f.x === 'turret') { const [cx, cy] = f.obb; I.stone.add(cx, cy, f.ridge + 1.4, 0, 1.4, 2.8, 1.4); I.cone.add(cx, cy, f.ridge + 3.8, 0, 1.0, 2.0, 1.0); }
        if (f.x === 'cupola') { const [cx, cy, lu, lv, an] = f.obb, ca = Math.cos(an), sa = Math.sin(an), u = (lu >= lv ? lu : lv) / 2 - 2.6, q = lu >= lv ? [cx - ca * u, cy - sa * u] : [cx + sa * u, cy - ca * u], w = warp(q[0], q[1]);
          I.tint.add(q[0], q[1], (h + 6) / 2, an, 5, h + 6, 5, 0xa0553f); I.stone.add(q[0], q[1], h + 6.2, an, 5.4, 0.4, 5.4); const c = new T.Mesh(new T.CylinderGeometry(1.8, 2.1, 3.2, 8), M(0xe9e2cf)); c.position.set(w.x, h + 8, w.z); root.add(c);
          const dm = new T.Mesh(new T.SphereGeometry(1.9, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(0x5d6b6e)); dm.position.set(w.x, h + 9.6, w.z); root.add(dm); I.pole.add(q[0], q[1], h + 12.2, 0, 0.5, 2.4, 0.5); }
        if (f.x === 'stair') { for (let k = 0; k < 6; k++) { const q = at(a, b, 0.2 + k * 0.05, 0.8, n); I.stone.add(q[0], q[1], 0.3 + k * 0.6, ry, 0.9, 0.6, 1.4); } }
        if (f.sign) { const [tx_, bg, fg] = f.sign, big = f.x === 'shopfront', sq = at(a, b, 0.5, big ? 0.35 : 0.22, n); sign(tx_, bg, fg, sq[0], sq[1], big ? h - 1.1 : Math.min(h - 0.9, 3.4), ry, big ? Math.min(L * 0.5, 14) : Math.min(L * 0.75, tx_.length * 0.42 + 1.2), big ? 1.6 : 0.75); }
        solid(p); }
      info.landmarks = D.F.map(f => f.k);
    });
    /* town walls (OSM barrier=city_wall) */
    run('walls', () => { let segs = 0; for (const w of D.walls) for (let i = 0; i < w.length - 1; i++) { const a = w[i], b = w[i + 1], L = len(a, b); if (L < 0.5) continue; const m = at(a, b, 0.5, 0, [0, 0]), th = along(a, b);
        I.flint.add(m[0], m[1], 3.5, th, L + 0.3, 7, 1.8); if (!LITE) for (let t = 1; t < L; t += 2.4) { const q = at(a, b, t / L, 0, [0, 0]); I.flint.add(q[0], q[1], 7.5, th, 1.1, 1.0, 1.9); }
        const nx = -(b[1] - a[1]) / L * 0.9, ny = (b[0] - a[0]) / L * 0.9; if (fx.addSolid) fx.addSolid([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]); segs++; } info.wallSegs = segs; });
    /* Post Office sign + Beach Coach Station shelter */
    run('signs', () => { for (const s of D.signs) { const [ax, ay, bx, by, nx, ny] = s.f, a = [ax, ay], b = [bx, by], n = [nx, ny], ry = ryN(nx, ny);
        if (s.k === 'post') { const q = at(a, b, 0.5, 0.25, n); sign(s.sign[0], s.sign[1], s.sign[2], q[0], q[1], 3.4, ry, 5, 0.8); }
        else { const c = s.site.reduce((o, p) => [o[0] + p[0] / s.site.length, o[1] + p[1] / s.site.length], [0, 0]); const th = along(a, b);
          I.stone.add(c[0], c[1], 3.2, th, 12, 0.25, 4); for (const u of [-5.5, 5.5]) for (const v of [-1.6, 1.6]) I.pole.add(c[0] + Math.cos(th) * u - Math.sin(th) * v, c[1] + Math.sin(th) * u + Math.cos(th) * v, 1.55, 0, 1, 3.1, 1);
          const q = [c[0] + n[0] * 2.05, c[1] + n[1] * 2.05]; sign(s.sign[0], s.sign[1], s.sign[2], q[0], q[1], 3.6, ry, 7, 0.7); } } });
    /* v139 steering 13:48 — Regent Road paving + furniture (OSM ways 239758611, 958898775, 1447132039 centreline) */
    I.blue = new Inst(new T.CylinderGeometry(0.22, 0.26, 1, 8), M(0x2f5fa8), 60); I.blueR = new Inst(unit, M(0x3d6fb0), 260);
    I.bin = new Inst(new T.CylinderGeometry(0.3, 0.27, 1, 8), M(0x8c9196), 30); I.orn = new Inst(new T.OctahedronGeometry(0.5, 0), M(0xb8bcc2), 90);
    I.cyl = new Inst(new T.CylinderGeometry(1, 1, 1, 12), M(0xffffff), 40); I.tint2 = new Inst(unit, M(0xffffff), 700);
    run('regent', () => {
      const RL = [[-473.5, 406.3], [-436, 416], [-400, 421], [-370, 428], [-330, 438], [-300, 445], [-256, 455.7], [-235.3, 459.7], [-217.8, 464.4], [-166.5, 476.2], [-116.7, 487.7], [-94.5, 492.8], [-8.6, 512.6], [7.1, 516.3]];
      const RED = 0x9a4d3c, GRY = 0x8a8987, HW = 5.2; let s = 0, k = 0, lamp = 0, bins = 0, wires = 0;
      for (let i = 0; i < RL.length - 1; i++) { const a = RL[i], b = RL[i + 1], L = len(a, b), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, nx = -dy, ny = dx;
        for (let t = 0; t < L; t += 2, k++) { const t1 = Math.min(L, t + 2);
          for (let j = 0; j < 4; j++) { const o0 = -HW + j * HW / 2, o1 = o0 + HW / 2, c = j === 0 || j === 3 ? GRY : ((k + j) % 2 ? RED : (k % 3 ? RED : GRY)), P = (tt, o) => W(a[0] + dx * tt + nx * o, a[1] + dy * tt + ny * o, 0.09);
            ms.quad(P(t, o0), P(t1, o0), P(t1, o1), P(t, o1), c); } }
        const ry = Math.atan2(dy, dx);
        for (let t = 6; t < L; t += 2) { s += 2; const q = (o) => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o];
          if (s % 28 === 0) { const side = (lamp++ % 2) ? 1 : -1, p = q(side * (HW - 0.6)); I.blue.add(p[0], p[1], 0.5, 0); I.black.add(p[0], p[1], 3.2, 0, 0.13, 5.4, 0.13); I.black.add(p[0], p[1], 5.9, ry, 0.45, 0.3, 0.45); I.white.add(p[0], p[1], 5.7, ry, 0.32, 0.12, 0.32); (window.__ieLampRegistry ||= []).push({src:'v139 Regent Street',ver:139,owner:()=>(root),base:W(p[0], p[1], 0.5),head:W(p[0], p[1], 5.7),parts:()=>{const out=[],w=W(p[0],p[1],0);root.traverse(o=>{if(!o.isInstancedMesh||!o.material?.color)return;const c=o.material.color.getHexString();if(c!=='16181a'&&c!=='f4f4f0')return;for(let i=0;i<o.count;i++){const a=o.instanceMatrix.array,k=i*16;if(Math.hypot(a[k+12]-w[0],a[k+14]-w[2])<.2&&a[k+13]>=3&&a[k+13]<=6)out.push({o,i});}});return out;}}); window.__ieLampChanged?.(); }
          if (s % 54 === 0) { const p = q((bins++ % 2 ? 1 : -1) * (HW - 1.2)); I.bin.add(p[0], p[1], 0.5, 0); I.black.add(p[0], p[1], 1.02, 0, 0.5, 0.05, 0.5); }
          if (s % 40 === 0 && !(LITE && s % 80)) { const p = q(0); I.black.add(p[0], p[1], 7.0, ry + Math.PI / 2, 2 * HW + 1, 0.03, 0.03); for (const o of [-2.4, 0, 2.4]) { const r = q(o); I.orn.add(r[0], r[1], 6.3 - Math.abs(o) * 0.1, ry + o, 0.5 + (wires % 3) * 0.15, 1.2, 0.35, null, 0.6 * o); } wires++; }
          if (s === 90 || s === 330) { const p = q(HW - 1.8); I.cyl.add(p[0], p[1], 1.4, 0, 0.62, 2.8, 0.62, 0xe8e2cf); I.cyl.add(p[0], p[1], 3.0, 0, 0.72, 0.4, 0.72, 0x2e4a3c); I.cyl.add(p[0], p[1], 0.1, 0, 0.72, 0.2, 0.72, 0x2e4a3c); } } }
      /* blue tubular railings at the Market Gates end and the Alexandra Rd / Regent St crossings */
      for (const [i, t0, side] of [[0, 1, 1], [0, 1, -1], [5, 3, 1], [5, 3, -1], [9, 6, -1]]) { const a = RL[i], b = RL[i + 1], L = len(a, b), nn = [-(b[1] - a[1]) / L * side, (b[0] - a[0]) / L * side];
        railing(at(a, b, t0 / L, HW, nn), at(a, b, (t0 + 9) / L, HW, nn), 1.0, I.blueR, 1.5); }
      info.regent = { lamps: lamp, bins, wires }; });
    /* Market Gates: bridge facade over the bus lanes (v65 footprint south edge), curved glass entrance, parked double-decker */
    run('marketgates', () => {
      const a = [-506.1, 462.3], b = [-470, 466.1], L = len(a, b), nn = [0.105, -0.994], ry = ryN(nn[0], nn[1]), m = at(a, b, 0.5, 0.35, nn);
      I.tint2.add(m[0], m[1], 9.9, ry, L + 0.6, 4.6, 0.4, 0xa24a36); I.stone.add(m[0], m[1], 12.3, ry, L + 0.9, 0.3, 0.6); I.stone.add(m[0], m[1], 7.55, ry, L + 0.7, 0.25, 0.55);
      for (let t = 0.4; t < L; t += 0.8) { const q = at(a, b, t / L, 0.4, nn); I.tint2.add(q[0], q[1], 6.15, ry, 0.42, 2.6, 0.3, (Math.round(t / 0.8) % 2) ? 0x8f969c : 0x7b8288); }
      I.tint2.add(m[0], m[1], 5.35, ry, L + 0.6, 0.3, 1.2, 0xb9b6ae);
      for (const e of [-495, -482, -472.5]) { const t = (e - a[0]) / (b[0] - a[0]), q = at(a, b, t, 0.6, nn); I.tint2.add(q[0], q[1], 2.525, ry, 0.7, 5.05, 0.7, 0xb3b0a8); }
      const sq = at(a, b, 0.62, 0.62, nn); sign('market gates', '#a24a36', '#ffffff', sq[0], sq[1], 10.2, ry, 9, 1.4);
      /* curved glass entrance at the SE corner (Regent Road end), overhanging the street */
      { const c = [-503.2, 409.6], w = warp(c[0], c[1]), th0 = Math.atan2(0.6, 0.8) - 0.95, g = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 6.2, 14, 1, true, th0, 1.9), new T.MeshLambertMaterial({ color: 0x86b4cf, transparent: true, opacity: 0.6, side: T.DoubleSide }));
        g.position.set(w.x, 8.5, w.z); root.add(g); const lid = new T.Mesh(new T.CylinderGeometry(7.0, 7.0, 0.35, 14, 1, false, th0, 1.9), M(0xd8d8d4)); lid.position.set(w.x, 11.75, w.z); root.add(lid);
        const sof = lid.clone(); sof.position.y = 5.425; root.add(sof); for (let k = 0; k <= 6; k++) { const th = th0 + k * 1.9 / 6; I.black.add(c[0] + Math.sin(th) * 6.55, c[1] - Math.cos(th) * 6.55, 8.5, 0, 0.1, 6.2, 0.1); } }
      /* v190: removed old Market Gates parked double-decker block bus & collider at (-494.5, 452) at source */
    });
    /* Troll Cart (OSM 175596035): 3 storeys, orange-red / yellow brick banding, dark-grey first-floor bays, slate mansard with dormers, planters + seating on the west (bus apron) front */
    const inset = (p, dd) => p.map((v, i) => { const pr = p[(i + p.length - 1) % p.length], nx = p[(i + 1) % p.length], n1 = outN(p, pr, v), n2 = outN(p, v, nx); let bx = n1[0] + n2[0], by = n1[1] + n2[1]; const dot = bx * n1[0] + by * n1[1]; if (dot < 0.3) { bx = n1[0]; by = n1[1]; return [v[0] - bx * dd, v[1] - by * dd]; } return [v[0] - bx / dot * dd, v[1] - by / dot * dd]; });
    run('trollcart', () => {
      const p = [[-462.9, 413.2], [-475.1, 412.1], [-475.5, 412.1], [-477.4, 432.9], [-479.4, 455.1], [-466.7, 456.2], [-465.5, 443.2], [-460.1, 443.4], [-458.0, 419.6], [-463.4, 419.2], [-463.0, 415.2]], G = 3.8, E = 10.2, R = 13.2;
      walls(p, 0, G, 0x3b2e28); for (let y = G, k = 0; y < E - 0.01; y += 0.64, k++) walls(p, y, Math.min(E, y + 0.64), k % 2 ? 0xd4a44e : 0xc2532f);
      const q2 = inset(p, 1.3); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = q2[(i + 1) % p.length], d2 = q2[i]; ms.quad(W(a[0], a[1], E), W(b[0], b[1], E), W(c[0], c[1], R), W(d2[0], d2[1], R), 0x4d5258); }
      cap(q2, R, 0x5a5f66);
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = len(a, b); if (L < 4) continue; const n = outN(p, a, b), ry = ryN(n[0], n[1]), front = n[0] < -0.8 || n[1] < -0.8, bays = Math.max(1, Math.round(L / 3.4));
        const mq = at(a, b, 0.5, 0.06, n); I.stone.add(mq[0], mq[1], E + 0.1, ry, L, 0.3, 0.35);
        for (let k = 0; k < bays; k++) { const t = (k + 0.5) / bays, q = at(a, b, t, 0.12, n);
          if (front) { I.black.add(q[0], q[1], 1.75, ry, Math.min(2.9, L / bays - 0.3), 2.9, 0.14); I.glass.add(q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, 1.8, ry, Math.min(2.6, L / bays - 0.6), 2.6, 0.14); }
          if (front && k % 2 === 0) { const b2 = at(a, b, t, 0.55, n); I.tint2.add(b2[0], b2[1], 5.6, ry, 2.4, 2.4, 0.9, 0x4a4f55); I.glass.add(b2[0] + n[0] * 0.46, b2[1] + n[1] * 0.46, 5.6, ry, 1.9, 1.8, 0.06); }
          else { I.white.add(q[0], q[1], 5.6, ry, 1.15, 1.75, 0.1); I.glass.add(q[0] + n[0] * 0.04, q[1] + n[1] * 0.04, 5.6, ry, 0.95, 1.55, 0.12); }
          I.white.add(q[0], q[1], 8.3, ry, 1.1, 1.5, 0.1); I.glass.add(q[0] + n[0] * 0.04, q[1] + n[1] * 0.04, 8.3, ry, 0.9, 1.3, 0.12);
          if (front) { const dq = at(a, b, t, -0.35, n); I.tint2.add(dq[0], dq[1], 11.7, ry, 1.5, 1.6, 1.3, 0x4d5258); I.glass.add(dq[0] + n[0] * 0.66, dq[1] + n[1] * 0.66, 11.6, ry, 0.9, 1.0, 0.05); I.tint2.add(dq[0], dq[1], 12.6, ry, 1.7, 0.2, 1.5, 0x3d4248); } }
        if (n[0] < -0.8) for (let t = 1.5; t < L - 1; t += 3.2) { const pl = at(a, b, t / L, 2.6, n); I.tint2.add(pl[0], pl[1], 0.4, ry, 2.2, 0.8, 0.6, 0x7a5232); I.crown.add(pl[0], pl[1], 1.0, 0, 0.9, 0.45, 0.25, 0x4a7a3a); const tb = at(a, b, (t + 1.6) / L, 1.4, n); I.door.add(tb[0], tb[1], 0.74, ry, 0.9, 0.06, 0.9); I.black.add(tb[0], tb[1], 0.36, ry, 0.12, 0.72, 0.12); } }
      solid(p); });
    /* KFC / McDonald's corner (OSM 175506364): red-brick commercial block over the v86 shopfronts */
    run('kfcblock', () => {
      const p = [[-522, 385], [-502, 389], [-498, 386], [-491, 361], [-504, 358], [-506, 366], [-516, 364]], H = 10;
      walls(p, 0, H, 0x9b4a3a); cap(p, H + 0.01, 0x5b5550);
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = len(a, b); if (L < 3) continue; const n = outN(p, a, b), ry = ryN(n[0], n[1]), mq = at(a, b, 0.5, 0.1, n);
        I.stone.add(mq[0], mq[1], H + 0.25, ry, L + 0.3, 0.5, 0.45); I.stone.add(mq[0], mq[1], 3.9, ry, L, 0.22, 0.3);
        const bays = Math.max(1, Math.round(L / 3)); winRow(a, b, n, 5.6, bays, 1.1, 1.6); winRow(a, b, n, 8.2, bays, 1.1, 1.4); }
      solid(p); });
    info.instances = {};
    for (const k in I) info.instances[k] = I[k].build(root)?.count ?? 0;
    const m = ms.build(); if (m) root.add(m);
    info.triangles = 0;
    root.traverse(obj => {
      if (!obj.isMesh) return;
      const geo = obj.geometry, count = obj.isInstancedMesh ? obj.count : 1;
      info.triangles += Math.floor((geo.index ? geo.index.count : geo.attributes.position.count) / 3) * count;
    });
  }).catch(e => { console.warn('v139 data', e); info.errs.push('data: ' + e); });
  return { info, update() {} };
}
