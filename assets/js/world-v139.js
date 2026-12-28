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
    /* ================= 2. Town Hall (v190 accurate Grade II* Queen Anne Revival rebuild) =================
       Refs: Oliv3r drone (03-town-centre-town-hall.png), Hall Quay Street View (hall-quay.png),
       FB group 1893 elevation & night drone (01/02/09-town-hall.png).
       Features: rusticated terracotta plinth, warm red brick, paired pilasters, pierced balustrade parapet,
       round-arched multi-pane Assembly Room windows, cylindrical conical-roofed stair turret,
       clock tower with Roman-numeral dials + open arched belfry + recessed lantern + ogee lead/copper cupola + weathervane,
       asymmetric shaped Dutch gables, clustered terracotta chimneys, entrance portico & balcony,
       and Hall Quay forecourt (two tall white flagpoles, raised flowerbed, barrel planters, bus shelter, railings). */
    run('townhall', () => {
      const P = [[-798, 282], [-798, 285], [-790, 289], [-789, 288], [-773, 298], [-750, 275], [-785, 253], [-803, 279]];
      const BR = 0x944331, BR_DARK = 0x763425, TERRA = 0xb16549, SLATE = 0x3b4048, LEAD = 0x5c6a66;
      const a = [-785, 253], b = [-803, 279], EAVE = 13.8;

      // Ground-floor rusticated dark-terracotta plinth (0..4.5 m) + main red-brick body (4.5..13.8 m)
      walls(P, 0, 4.5, BR_DARK);
      walls(P, 4.5, EAVE, BR);

      // Steep dark-slate hipped roof with flat ridge crown
      const ob = obbMin(P);
      { const [cx, cy, u, v, an] = ob, ca = Math.cos(an), sa = Math.sin(an);
        const R = (x, y, h) => W(cx + x * ca - y * sa, cy + x * sa + y * ca, h);
        const rim = [[-u / 2, -v / 2], [u / 2, -v / 2], [u / 2, v / 2], [-u / 2, v / 2]];
        const base = rim.map(([x, y]) => R(x, y, EAVE)), crown = rim.map(([x, y]) => R(x * 0.62, y * 0.30, 19.6));
        for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; ms.quad(base[j], base[k], crown[k], crown[j], SLATE); }
        ms.quad(...crown, SLATE);
      }

      // Reusable crisp multi-pane Queen Anne window texture (white glazing bars over deep dark glass)
      const winTex = (() => {
        const c = document.createElement('canvas'); c.width = 64; c.height = 128;
        const g = c.getContext('2d');
        g.fillStyle = '#1b242d'; g.fillRect(0, 0, 64, 128);
        g.fillStyle = '#25323e'; g.fillRect(4, 4, 56, 56);
        g.strokeStyle = '#efe9dc'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 124);
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, 44); g.lineTo(64, 44); g.moveTo(32, 0); g.lineTo(32, 128); g.stroke();
        g.lineWidth = 1.6;
        for (const y of [22, 66, 88, 108]) { g.beginPath(); g.moveTo(2, y); g.lineTo(62, y); g.stroke(); }
        for (const x of [16, 48]) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x, 126); g.stroke(); }
        const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
      })();
      const winMat = new T.MeshStandardMaterial({ map: winTex, roughness: 0.25, metalness: 0.15 });
      const clockTex = (() => {
        const c = document.createElement('canvas'); c.width = 128; c.height = 128;
        const g = c.getContext('2d');
        g.fillStyle = '#f5f0e0'; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#c8a24a'; g.lineWidth = 7; g.stroke();
        g.strokeStyle = '#22201d'; g.lineWidth = 2.5;
        for (let i = 0; i < 12; i++) {
          const an = i * Math.PI / 6;
          g.beginPath(); g.moveTo(64 + Math.cos(an) * 43, 64 + Math.sin(an) * 43);
          g.lineTo(64 + Math.cos(an) * 53, 64 + Math.sin(an) * 53); g.stroke();
        }
        g.lineWidth = 4.5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 28); g.stroke();
        g.lineWidth = 3.5; g.beginPath(); g.moveTo(64, 64); g.lineTo(90, 64); g.stroke();
        g.fillStyle = '#22201d'; g.beginPath(); g.arc(64, 64, 4, 0, Math.PI * 2); g.fill();
        const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
      })();
      const clockMat = new T.MeshStandardMaterial({ map: clockTex, roughness: 0.45, emissive: 0xffe8b0, emissiveIntensity: 0.25 });

      // All elevations: rustication bands, terracotta stringcourses, entablature cornice, pierced balustrade parapet, pilasters & multi-pane windows
      for (let i = 0; i < P.length; i++) {
        const p0 = P[i], p1 = P[(i + 1) % P.length], Le = len(p0, p1);
        if (Le < 3.5) continue;
        const nn = outN(P, p0, p1), r2 = ryN(nn[0], nn[1]), m = at(p0, p1, 0.5, 0.16, nn);
        // Rusticated ground-floor courses + main stringcourse + heavy cornice + pierced parapet
        for (const [y, h, col] of [[1.3, 0.14, TERRA], [2.7, 0.14, TERRA], [4.55, 0.42, TERRA], [12.7, 0.45, TERRA], [13.55, 0.55, TERRA]]) {
          I.tint.add(m[0], m[1], y, r2, Le + 0.35, h, 0.38, col);
        }
        // Parapet balustrade coping along eave
        I.tint.add(m[0], m[1], EAVE + 0.85, r2, Le + 0.2, 0.24, 0.30, TERRA);
        const nb = Math.max(2, Math.floor(Le / 1.1));
        for (let k = 0; k <= nb; k++) {
          const bq = at(p0, p1, k / nb, 0.14, nn);
          I.tint.add(bq[0], bq[1], EAVE + 0.42, r2, 0.18, 0.72, 0.18, TERRA);
        }
        const river = p0 === a;
        const bays = river ? 8 : Math.max(2, Math.round(Le / 3.4));
        for (let k = 0; k < bays; k++) {
          const t = (k + 0.5) / bays;
          // Ground floor sash window
          const gq = at(p0, p1, t, 0.18, nn), gw = warp(gq[0], gq[1]);
          const wm0 = new T.Mesh(new T.PlaneGeometry(1.35, 2.2), winMat);
          wm0.position.set(gw.x, 2.45, gw.z); wm0.rotation.y = r2; root.add(wm0);
          I.tint.add(gq[0], gq[1], 3.7, r2, 1.65, 0.28, 0.24, TERRA);
          // First floor tall Assembly Room round-arched window + keystone & pedimented hood
          const uq = at(p0, p1, t, 0.18, nn), uw = warp(uq[0], uq[1]);
          const wm1 = new T.Mesh(new T.PlaneGeometry(1.45, 4.1), winMat);
          wm1.position.set(uw.x, 8.35, uw.z); wm1.rotation.y = r2; root.add(wm1);
          I.archS.add(uq[0], uq[1], 6.4, r2, 1.85, 4.5, 0.32);
          I.tint.add(uq[0], uq[1], 11.2, r2, 2.0, 0.32, 0.32, TERRA);
          // Paired brick/terracotta pilasters between bays
          if (k < bays - 1) {
            const pq = at(p0, p1, (k + 1) / bays, 0.18, nn);
            I.tint.add(pq[0], pq[1], 8.6, r2, 0.52, 8.2, 0.28, TERRA);
          }
        }
      }

      // River elevation (SW, P[6]->P[7]) grand shaped Dutch gable over the Assembly Room (visible in Oliv3r drone 03-town-centre-town-hall.png)
      const dutchGableGeo = (() => {
        const s = new T.Shape();
        s.moveTo(-3.8, 0); s.lineTo(-3.8, 1.8); s.quadraticCurveTo(-3.8, 3.1, -2.5, 3.4);
        s.lineTo(-2.1, 5.2); s.quadraticCurveTo(-1.8, 6.6, 0, 6.9);
        s.quadraticCurveTo(1.8, 6.6, 2.1, 5.2); s.lineTo(2.5, 3.4);
        s.quadraticCurveTo(3.8, 3.1, 3.8, 1.8); s.lineTo(3.8, 0); s.closePath();
        return new T.ExtrudeGeometry(s, { depth: 0.75, bevelEnabled: false });
      })();
      { const rn = outN(P, a, b), rry = ryN(rn[0], rn[1]);
        const rq = at(a, b, 0.24, 0.2, rn), rw = warp(rq[0], rq[1]);
        const rg = new T.Mesh(dutchGableGeo, M(BR)); rg.position.set(rw.x, EAVE, rw.z); rg.rotation.y = rry + Math.PI; rg.scale.set(0.95, 0.92, 1); root.add(rg);
        I.tint.add(rq[0], rq[1], EAVE + 6.5, rry, 1.3, 0.4, 0.9, TERRA);
      }

      // NW Principal (Hall Plain / Hall Quay) elevation P[3]->P[4]
      const TF = window.IE_V144_TH_OLD === true ? [a, b] : [P[3], P[4]];
      { const fa = TF[0], fb = TF[1], fn = outN(P, fa, fb), fry = ryN(fn[0], fn[1]);
        const tx = -fn[1], ty = fn[0];

        // 1. Projecting Entrance Portico + First-Floor Balustraded Balcony (t = 0.56 along NW face)
        const eq = at(fa, fb, 0.56, 0.9, fn);
        I.archS.add(eq[0], eq[1], 0, fry, 3.6, 4.5, 1.4);
        I.archG.add(eq[0] + fn[0] * 0.15, eq[1] + fn[1] * 0.15, 0, fry, 2.5, 3.8, 1.1);
        // Balcony slab & balustrade above entrance
        I.tint.add(eq[0] + fn[0] * 0.45, eq[1] + fn[1] * 0.45, 4.65, fry, 4.4, 0.35, 1.6, TERRA);
        I.tint.add(eq[0] + fn[0] * 1.1, eq[1] + fn[1] * 1.1, 5.35, fry, 4.4, 0.18, 0.22, TERRA);
        for (let k = -3; k <= 3; k++) {
          I.tint.add(eq[0] + fn[0] * 1.1 + tx * k * 0.62, eq[1] + fn[1] * 1.1 + ty * k * 0.62, 5.02, fry, 0.14, 0.58, 0.14, TERRA);
        }

        // 2. Signature Cylindrical Stair Turret with Conical Slate Spire right beside the entrance & clock tower (matches 02-town-hall.png!)
        { const tq = at(fa, fb, 0.41, 1.15, fn), tw = warp(tq[0], tq[1]);
          const cyl = new T.Mesh(new T.CylinderGeometry(1.15, 1.25, 14.8, 14), M(BR)); cyl.position.set(tw.x, 7.4, tw.z); root.add(cyl);
          const band = new T.Mesh(new T.CylinderGeometry(1.32, 1.32, 0.35, 14), M(TERRA)); band.position.set(tw.x, 14.8, tw.z); root.add(band);
          const cone = new T.Mesh(new T.ConeGeometry(1.38, 4.4, 14), M(SLATE)); cone.position.set(tw.x, 17.1, tw.z); root.add(cone);
          const fin = new T.Mesh(new T.CylinderGeometry(0.06, 0.1, 1.0, 6), M(LEAD)); fin.position.set(tw.x, 19.6, tw.z); root.add(fin);
        }

        // 3. Asymmetric Clock Tower rising directly above the entrance bay (t = 0.56)
        const tc = at(fa, fb, 0.56, 0.85, fn), tw = warp(tc[0], tc[1]), TS = 6.2;
        { // Brick tower shaft (0..26.5 m) with paired terracotta corner pilasters & stringcourses
          const shaft = new T.Mesh(new T.BoxGeometry(TS, 26.5, TS), M(BR)); shaft.position.set(tw.x, 13.25, tw.z); shaft.rotation.y = fry; root.add(shaft);
          for (const su of [-1, 1]) for (const sv of [-1, 1]) {
            const cq = [tc[0] + fn[0] * su * (TS / 2) + tx * sv * (TS / 2), tc[1] + fn[1] * su * (TS / 2) + ty * sv * (TS / 2)];
            I.tint.add(cq[0], cq[1], 13.25, fry, 0.65, 26.5, 0.65, TERRA);
          }
          for (const [y, h] of [[14.0, 0.45], [19.4, 0.48], [24.2, 0.52], [26.6, 0.58]]) {
            I.tint.add(tc[0], tc[1], y, fry, TS + 0.65, h, TS + 0.65, TERRA);
          }
          // Upper tower window on front face below clock
          const ufq = at(fa, fb, 0.56, 0.85 + TS / 2 + 0.08, fn), ufw = warp(ufq[0], ufq[1]);
          const twm = new T.Mesh(new T.PlaneGeometry(1.75, 2.7), winMat); twm.position.set(ufw.x, 16.7, ufw.z); twm.rotation.y = fry; root.add(twm);

          // Clock Stage (y = 21.8 m): 4 Roman-numeral dials on all 4 faces
          const faceGeo = new T.CircleGeometry(1.38, 24);
          for (const [dx, dy] of [[fn[0], fn[1]], [-fn[0], -fn[1]], [tx, ty], [-tx, -ty]]) {
            const q = [tc[0] + dx * (TS / 2 + 0.08), tc[1] + dy * (TS / 2 + 0.08)], w = warp(q[0], q[1]), r = ryN(dx, dy);
            const f = new T.Mesh(faceGeo, clockMat); f.position.set(w.x, 21.8, w.z); f.rotation.y = r; root.add(f);
            // Open arched belfry stage directly ABOVE clock (y = 24.4..27.4 m, matches 02-town-hall.png!)
            const bq = [tc[0] + dx * (TS / 2 - 0.12), tc[1] + dy * (TS / 2 - 0.12)];
            I.archG.add(bq[0], bq[1], 24.4, r, 2.1, 2.6, 0.6);
          }
          // 4 Corner Urn Finials on the main tower cornice (y = 27.6 m)
          for (const su of [-1, 1]) for (const sv of [-1, 1]) {
            const uq = [tc[0] + fn[0] * su * (TS / 2 - 0.25) + tx * sv * (TS / 2 - 0.25), tc[1] + fn[1] * su * (TS / 2 - 0.25) + ty * sv * (TS / 2 - 0.25)];
            I.tint.add(uq[0], uq[1], 27.65, fry, 0.55, 1.5, 0.55, TERRA);
            I.stone.add(uq[0], uq[1], 28.55, fry, 0.42, 0.42, 0.42);
          }
          // Recessed Arched Lantern Stage (y = 26.8..32.0 m)
          const LS = 4.2;
          const lantern = new T.Mesh(new T.BoxGeometry(LS, 5.2, LS), M(BR)); lantern.position.set(tw.x, 29.4, tw.z); lantern.rotation.y = fry; root.add(lantern);
          I.tint.add(tc[0], tc[1], 32.05, fry, LS + 0.5, 0.42, LS + 0.5, TERRA);
          for (const [dx, dy] of [[fn[0], fn[1]], [-fn[0], -fn[1]], [tx, ty], [-tx, -ty]]) {
            const lq = [tc[0] + dx * (LS / 2 + 0.04), tc[1] + dy * (LS / 2 + 0.04)];
            I.archG.add(lq[0], lq[1], 27.8, ryN(dx, dy), 1.4, 3.0, 0.4);
          }
          // Authentic Weathered Lead/Copper Ogee Cupola Dome (LatheGeometry, y = 32.2..36.4 m) + Ball Finial + Weathervane
          const ogeePts = [
            new T.Vector2(2.15, 0.0), new T.Vector2(2.10, 0.55), new T.Vector2(1.85, 1.35),
            new T.Vector2(1.30, 2.30), new T.Vector2(0.70, 3.15), new T.Vector2(0.32, 3.85), new T.Vector2(0.08, 4.25)
          ];
          const cupola = new T.Mesh(new T.LatheGeometry(ogeePts, 12), new T.MeshStandardMaterial({ color: LEAD, roughness: 0.48, metalness: 0.35 }));
          cupola.position.set(tw.x, 32.2, tw.z); root.add(cupola);
          const ball = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), new T.MeshStandardMaterial({ color: 0xc9a244, roughness: 0.35, metalness: 0.65 }));
          ball.position.set(tw.x, 36.65, tw.z); root.add(ball);
          I.pole.add(tc[0], tc[1], 38.3, 0, 0.45, 2.9, 0.45);
          I.black.add(tc[0], tc[1], 39.2, fry + Math.PI / 2, 1.5, 0.09, 0.24);
        }

        // 4. Single Tall Ornate Shaped Dutch Gable immediately right (west) of the clock tower (t = 0.78, matches 02-town-hall.png!)
        { const gq = at(fa, fb, 0.78, 0.25, fn), gw = warp(gq[0], gq[1]);
          const dgMesh = new T.Mesh(dutchGableGeo, M(BR)); dgMesh.position.set(gw.x, EAVE, gw.z); dgMesh.rotation.y = fry + Math.PI; dgMesh.scale.set(0.88, 0.88, 1); root.add(dgMesh);
          const wq = at(fa, fb, 0.78, 0.42, fn), ww = warp(wq[0], wq[1]);
          const gwm = new T.Mesh(new T.PlaneGeometry(1.4, 2.2), winMat); gwm.position.set(ww.x, EAVE + 2.5, ww.z); gwm.rotation.y = fry; root.add(gwm);
          I.tint.add(gq[0], gq[1], EAVE + 6.4, fry, 1.35, 0.38, 0.95, TERRA);
          // Clustered chimney stack behind the Dutch gable
          I.tint.add(gq[0] - fn[0] * 1.4, gq[1] - fn[1] * 1.4, EAVE + 5.8, fry, 1.6, 5.2, 1.2, BR_DARK);
          I.tint.add(gq[0] - fn[0] * 1.4, gq[1] - fn[1] * 1.4, EAVE + 8.5, fry, 1.85, 0.35, 1.45, TERRA);
        }

        // Clustered ornate terracotta roof chimneys
        { const [cx, cy, lu, lv, an] = ob, ca = Math.cos(an), sa = Math.sin(an);
          for (const [u, v] of [[-0.32, -0.26], [0.30, -0.26], [-0.30, 0.26], [0.32, 0.26]]) {
            const e = cx + u * lu * ca - v * lv * sa, nn = cy + u * lu * sa + v * lv * ca;
            I.tint.add(e, nn, 20.4, an, 1.4, 5.8, 2.2, BR_DARK);
            I.tint.add(e, nn, 23.4, an, 1.65, 0.36, 2.45, TERRA);
          }
        }

        // 5. Authentic Hall Quay / Hall Plain Forecourt (matches hall-quay.png Sept 2024 & 09-drone-town-hall.png!)
        { const g = at(fa, fb, 0.52, 9.2, fn), gw = warp(g[0], g[1]);
          // Brick-edged raised seasonal flowerbed with red & yellow bedding flowers + wooden barrel planters
          I.tint.add(g[0], g[1], 0.32, fry, 9.2, 0.64, 4.2, 0x864738);
          I.tint.add(g[0], g[1], 0.66, fry, 8.8, 0.06, 3.8, 0x3b662c);
          const FLW = [0xd82828, 0xf5c818, 0xe84a20, 0xf5d642];
          for (let i = 0; i < 24; i++) {
            const u = (i % 12 - 5.5) * 0.72, v = (i < 12 ? -1.45 : 1.45);
            I.crown.add(g[0] + tx * u + fn[0] * v, g[1] + ty * u + fn[1] * v, 0.84, i, 0.32, 0.22, 0.32, FLW[i % 4]);
          }
          // Stacked wooden barrel planters in the centre of the flowerbed (visible in hall-quay.png!)
          for (const [bu, bv, bh] of [[-0.6, 0, 1.05], [0.6, 0, 1.05], [0, 0.45, 1.05], [0, 0, 1.75]]) {
            const bp = warp(g[0] + tx * bu + fn[0] * bv, g[1] + ty * bu + fn[1] * bv);
            const bar = new T.Mesh(new T.CylinderGeometry(0.32, 0.28, 0.72, 10), M(0x6d4a2e));
            bar.position.set(bp.x, bh, bp.z); root.add(bar);
          }
          // Two tall white civic flagpoles right beside the flowerbed (Union Jack + Civic blue/gold flag)
          for (const [fu, fcol, scol] of [[2.8, 0x1b3c88, 0xd82028], [4.6, 0x204882, 0xe5b828]]) {
            const fp = [g[0] + tx * fu - fn[0] * 1.2, g[1] + ty * fu - fn[1] * 1.2];
            I.white.add(fp[0], fp[1], 5.6, 0, 0.14, 11.2, 0.14);
            I.tint.add(fp[0] + tx * 0.85, fp[1] + ty * 0.85, 10.3, fry, 1.65, 1.0, 0.04, fcol);
            I.tint.add(fp[0] + tx * 0.85 + fn[0] * 0.03, fp[1] + ty * 0.85 + fn[1] * 0.03, 10.3, fry, 1.65, 0.22, 0.04, scol);
          }
          // Low grey metal pedestrian kerb guard-railings
          const c4 = [[-4.9, -2.35], [4.9, -2.35], [4.9, 2.35], [-4.9, 2.35]].map(([u, v]) => [g[0] + tx * u + fn[0] * v, g[1] + ty * u + fn[1] * v]);
          for (let i = 0; i < 4; i++) railing(c4[i], c4[(i + 1) % 4], 1.05, I.blueR, 0.35);
          // Dark-framed glass bus shelter
          const bs = at(fa, fb, 0.88, 9.8, fn);
          I.black.add(bs[0], bs[1], 2.5, fry, 4.2, 0.12, 1.6);
          for (const s of [-1, 1]) I.black.add(bs[0] + tx * s * 2, bs[1] + ty * s * 2, 1.25, fry, 0.08, 2.5, 0.08);
          { const gl = new T.Mesh(new T.PlaneGeometry(4, 2.1), new T.MeshBasicMaterial({ color: 0x9fc3d6, transparent: true, opacity: 0.32, side: T.DoubleSide }));
            const w = warp(bs[0] - fn[0] * 0.75, bs[1] - fn[1] * 0.75); gl.position.set(w.x, 1.35, w.z); gl.rotation.y = fry; root.add(gl); }
          for (const t of [0.06, 0.94]) { const q = at(fa, fb, t, 13, fn); signal(q[0], q[1], Math.atan2(-ty, -tx)); }
          const k0 = at(fa, fb, 1.0, 1, fn), k1 = at(fa, fb, 0.72, 1, fn), k2 = at(fa, fb, 0.72, 13, fn), k3 = at(fa, fb, 1.0, 13, fn);
          ms.quad(W(k0[0], k0[1], 0.06), W(k1[0], k1[1], 0.06), W(k2[0], k2[1], 0.06), W(k3[0], k3[1], 0.06), 0x7d7468);
          const sq = D.star && D.star.sq;
          if (sq) {
            const fm = at(fa, fb, 0.5, 0, fn); let best = null;
            for (const p of sq) { const dd = len(p, fm); if (!best || dd < best[0]) best = [dd, p]; }
            const c = best[1], ya = new Inst(unit, B(0xf2c21a), 16), H = 5;
            for (const [u, v, l, r] of [[0, -H, 2 * H, 0], [0, H, 2 * H, 0], [-H, 0, 2 * H, Math.PI / 2], [H, 0, 2 * H, Math.PI / 2], [0, 0, 2 * H * 1.41, Math.PI / 4], [0, 0, 2 * H * 1.41, -Math.PI / 4]]) ya.add(c[0] + u, c[1] + v, 0.1, r, l, 0.03, 0.15);
            ya.build(root);
          }
        }
      }
      solid(P);
      info.townhall = { v190: true, riverElevation: 'SW', principalEntrance: 'NW', towerFace: window.IE_V144_TH_OLD === true ? 'SW' : 'NW', towerModelHeight: 39.5 };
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
          if (s % 28 === 0) { const side = (lamp++ % 2) ? 1 : -1, p = q(side * (HW - 0.6)); I.blue.add(p[0], p[1], 0.5, 0); I.black.add(p[0], p[1], 3.2, 0, 0.13, 5.4, 0.13); I.black.add(p[0], p[1], 5.9, ry, 0.45, 0.3, 0.45); I.white.add(p[0], p[1], 5.7, ry, 0.32, 0.12, 0.32); }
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
