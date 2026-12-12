/* v151 (Dec 2026, preview only). IE_V151=false disables all of it (and the gated edits in v69/v77/v80/v81/v138/v146/v149/world-fx).
   1+2  Arena/Atlantis Tower car park: ramp rule relaxed + per-frame snapping + a hard region clamp so walking/running up and down is reliable at any speed,
        and nobody can leave the deck / ramp edge (clamp + collision); visible concrete coping, posts and a landing end wall on top of the v149 parapets.
   4    Enterable viewpoint room in the tower drum (transparent glazing, floor, ceiling, rail, benches, binoculars). Lift pads: street front -> room, deck -> room,
        and two down pads inside (deck / street). Walk onto a glowing pad and wait ~0.7 s.
   3    Wellington Pier arcade + Wellington Bowl rebuilt on their OSM footprints (arcade 175660991, Bowl 175661506, pier 175661466). Look from Wikimedia aerial photo 2026
        (cream render, pale-green barrel roofs, twin corner towers on the Bowl). HEIGHTS, WINDOWS, KIOSK COLOURS and SIGNS are ESTIMATES (marked uncertain in the changelog).
   5    Market Gates: see the gated edits in world-v69.js (skin walls across the lane mouths) + world-v138.js (grey side walls).
   Plain meshes (no sprites): shows in every graphics layer. */
export function initV151({ T, S, warp, fx, LITE }) {
  const info = { built: [], errs: [] }; fx.v151Info = info; window.__fx151 = info;
  if (window.IE_V151 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v151 ' + k, e); info.errs.push(k + ': ' + e); } };
  const Ld = new T.Vector3(0.45, 0.75, 0.35).normalize();
  const shaded = [];
  function Merge() { const P = [], Cc = [], col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    const W = v => { const p = warp(v[0], v[1]); return [p.x, v[2], p.z]; };
    const tri = (A, B, Cx, hex) => { col.setHex(hex); const q = [W(A), W(B), W(Cx)]; a.set(...q[0]); b.set(...q[1]); c.set(...q[2]); const nn = b.sub(a).cross(c.sub(a)).normalize(); const f = 0.62 + 0.38 * Math.abs(nn.dot(Ld));
      for (const v of q) { P.push(v[0], v[1], v[2]); Cc.push(col.r * f, col.g * f, col.b * f); } };
    const quad = (A, B, Cx, D, hex) => { tri(A, B, Cx, hex); tri(A, Cx, D, hex); };
    return { tri, quad, build(mat) { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.computeBoundingSphere(); return new T.Mesh(g, mat); } }; }
  const basic = () => { const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); shaded.push(m); return m; };
  const grp = new T.Group(); grp.name = 'v151'; S.add(grp);
  const addMesh = (m, name) => { if (!m) return; m.name = name; grp.add(m); };
  /* ---- canvas-texture sign (plane, no sprite). face = [dx, dn] world direction the sign faces (east, north) ---- */
  const sign = (txt, w, h, e, n, y, face, bg, fg) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w)); const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(5, 5, c.width - 10, c.height - 10); g.fillStyle = fg; g.font = 'bold ' + Math.round(c.height * 0.5) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, c.width / 2, c.height / 2 + 2, c.width - 24);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide })); const p = warp(e, n); m.position.set(p.x, y, p.z); m.rotation.y = Math.atan2(face[0], -face[1]); grp.add(m); return m; };
  const inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
  const dEdge = (p, x, y) => { let m = 1e9; for (let i = 0; i < p.length; i++) m = Math.min(m, dSeg(x, y, p[i], p[(i + 1) % p.length])); return m; };

  /* =================== car park / tower frame (same numbers as world-v149) =================== */
  const DECK = 9.0, C = { e: -23.5, n: 110.5 }, ROT = -5 * Math.PI / 180, cR = Math.cos(ROT), sR = Math.sin(ROT);
  const L2W = (x, z) => [C.e + x * cR + z * sR, C.n - (-x * sR + z * cR)];
  const W2L = (e, n) => { const dx = e - C.e, dn = n - C.n; return [dx * cR + dn * sR, dx * sR - dn * cR]; };
  const POLY = [[-57.1, 136.2], [-61.1, 89.8], [-53.1, 89.3], [-38.9, 88.1], [-9.6, 86.1], [-6.1, 132.3]];
  const cen = POLY.reduce((a, p) => [a[0] + p[0] / POLY.length, a[1] + p[1] / POLY.length], [0, 0]);
  const outN = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let nx = dy / l, ny = -dx / l; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) { nx = -nx; ny = -ny; } return [nx, ny]; };
  const A = POLY[1], Bn = POLY[0], LE = Math.hypot(Bn[0] - A[0], Bn[1] - A[1]), U = [(Bn[0] - A[0]) / LE, (Bn[1] - A[1]) / LE], O = [-U[1], U[0]];
  const EP = (s, d) => [A[0] + U[0] * s + O[0] * d, A[1] + U[1] * s + O[1] * d];
  const sd = (e, n) => [(e - A[0]) * U[0] + (n - A[1]) * U[1], (e - A[0]) * O[0] + (n - A[1]) * O[1]];
  const LAND = 6.5, LR = LE - LAND, RD0 = 0.35, RD1 = 4.0, rampH = sN => DECK * Math.max(0, Math.min(1, sN / LR));
  const D0 = 36.2, D1 = 41.0, DR = 9.4, R8 = Math.PI / 8, FLOOR = D0 + 0.08;
  const CONC = 0xc9c6bd, POST = 0x9a978f;

  /* ---------- 2. visible concrete coping, posts, landing end wall on top of the v149 parapets ---------- */
  run('parapets', () => { const m = new Merge();
    const prism = (pts, y0, y1, hex) => { const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; m.quad([a[0], a[1], y0], [b[0], b[1], y0], [b[0], b[1], y1], [a[0], a[1], y1], hex); } m.quad(...pts.map(p => [p[0], p[1], y1]), hex); };
    for (let i = 0; i < POLY.length; i++) { const a = POLY[i], b = POLY[(i + 1) % POLY.length], nn = outN(a, b), east = i === 4, ins = east ? 0.55 : 0.12, th = 0.3, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      const s1 = i === 0 ? len - LAND : len; const pt = (s, d) => [a[0] + ux * s - nn[0] * d, a[1] + uy * s - nn[1] * d]; /* d = distance in from the edge */
      prism([pt(0, ins - 0.05), pt(s1, ins - 0.05), pt(s1, ins + th + 0.05), pt(0, ins + th + 0.05)], DECK + 1.1, DECK + 1.4, CONC);
      for (let s = 0.2; s <= s1; s += 3.2) prism([pt(s, ins - 0.09), pt(s + 0.5, ins - 0.09), pt(s + 0.5, ins + th + 0.09), pt(s, ins + th + 0.09)], DECK, DECK + 1.55, POST); }
    const surf = []; const N = 24; for (let k = 0; k <= N; k++) { const sN = LR * k / N; surf.push({ s: LE - sN, h: rampH(sN) }); }
    for (let k = 0; k < N; k++) { const a = surf[k], b = surf[k + 1], d0 = RD1 - 0.36, d1 = RD1 + 0.06, q = (s, d, y) => [...EP(s, d), y];
      m.quad(q(a.s, d0, a.h + 1.1), q(b.s, d0, b.h + 1.1), q(b.s, d1, b.h + 1.1), q(a.s, d1, a.h + 1.1), CONC); m.quad(q(a.s, d0, a.h + 1.1), q(b.s, d0, b.h + 1.1), q(b.s, d0, b.h + 1.42), q(a.s, d0, a.h + 1.42), CONC);
      m.quad(q(a.s, d1, a.h + 1.1), q(b.s, d1, b.h + 1.1), q(b.s, d1, b.h + 1.42), q(a.s, d1, a.h + 1.42), CONC); m.quad(q(a.s, d0, a.h + 1.42), q(b.s, d0, b.h + 1.42), q(b.s, d1, b.h + 1.42), q(a.s, d1, a.h + 1.42), CONC);
      if (k % 3 === 0) prism([EP(a.s, RD1 - 0.42), EP(a.s - 0.5, RD1 - 0.42), EP(a.s - 0.5, RD1 + 0.12), EP(a.s, RD1 + 0.12)], a.h, a.h + 1.55, POST); }
    prism([EP(LAND, RD1 - 0.36), EP(0, RD1 - 0.36), EP(0, RD1 + 0.06), EP(LAND, RD1 + 0.06)], DECK + 1.1, DECK + 1.42, CONC); /* landing outer coping */
    prism([EP(0.3, 0), EP(0, 0), EP(0, RD1 + 0.06), EP(0.3, RD1 + 0.06)], DECK - 0.3, DECK + 1.45, CONC); /* landing end wall: the south end of the landing had no parapet */
    for (const k of [0.5, 2.4]) prism([EP(0.3, k), EP(0.3, k + 0.5), EP(0.8, k + 0.5), EP(0.8, k)], DECK, DECK + 1.1, POST);
    addMesh(m.build(basic()), 'v151-parapets');
    if (fx.addSolid) fx.addSolid([EP(0.35, -0.1), EP(-0.15, -0.1), EP(-0.15, RD1 + 0.1), EP(0.35, RD1 + 0.1)], DECK - 3, 60); });

  /* ---------- 1/2. walkability: relaxed ramp/deck ground rule (also edited in v149 under the flag) + per-frame snap + region clamp ---------- */
  const okDeck = (e, n) => { if (!inPoly(POLY, e, n)) return false; const [s, d] = sd(e, n); if (s >= 0.4 && s <= LAND + 0.1 && d > -1.2) return true; return dEdge(POLY, e, n) >= 0.5; };
  const okRamp = (e, n) => { const [s, d] = sd(e, n); if (s < 0.4 || s > LE + 6) return false; return d >= (s <= LAND + 0.1 ? -0.3 : 0.25) && d <= RD1 - 0.42; };
  const okOn = (e, n) => okDeck(e, n) || okRamp(e, n);
  let last = null, cool = 0, tt = 0;
  fx.v151Ramp = (e, n) => { const [s, d] = sd(e, n); return s >= -0.5 && s <= LE + 6 && d >= -0.5 && d <= RD1 + 0.3; };

  /* =================== 4. viewpoint room =================== */
  const lw = (x, z, y) => { const [e, n] = L2W(x, z); return [e, n, y]; };
  const rim = [], rimIn = []; for (let i = 0; i < 8; i++) { const t = R8 + i / 8 * Math.PI * 2; rim.push([Math.cos(t) * DR, Math.sin(t) * DR]); rimIn.push([Math.cos(t) * 8.45, Math.sin(t) * 8.45]); }
  const room = new Merge(), glass = [];
  run('room', () => { if (window.IE_V152 !== false) return; /* v152: old drum room + lift pads replaced by the viewpoint room in world-v152.js */
    const lbox = (cx, cz, hl, hw, yaw, y0, y1, hex) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([a, b]) => [cx + a * c - b * s, cz + a * s + b * c]);
      for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; room.quad(lw(a[0], a[1], y0), lw(b[0], b[1], y0), lw(b[0], b[1], y1), lw(a[0], a[1], y1), hex); } room.quad(lw(P[0][0], P[0][1], y1), lw(P[1][0], P[1][1], y1), lw(P[2][0], P[2][1], y1), lw(P[3][0], P[3][1], y1), hex); };
    for (let i = 0; i < 8; i++) { const a = rim[i], b = rim[(i + 1) % 8]; /* floor + ceiling + night light strips */
      room.tri(lw(0, 0, FLOOR), lw(a[0] * 0.99, a[1] * 0.99, FLOOR), lw(b[0] * 0.99, b[1] * 0.99, FLOOR), i % 2 ? 0x8a6c49 : 0x7d6446); room.tri(lw(0, 0, D1 - 0.04), lw(a[0] * 0.99, a[1] * 0.99, D1 - 0.04), lw(b[0] * 0.99, b[1] * 0.99, D1 - 0.04), 0xe9e2cf); }
    /* handrail ring (octagon r 8.45), posts, lower rail */
    for (let i = 0; i < 8; i++) { const a = rimIn[i], b = rimIn[(i + 1) % 8], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), hl = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
      lbox(mx, mz, hl, 0.05, yaw, FLOOR + 1.02, FLOOR + 1.1, 0xb08a48); lbox(mx, mz, hl, 0.025, yaw, FLOOR + 0.5, FLOOR + 0.54, 0xb08a48); lbox(a[0], a[1], 0.04, 0.04, 0, FLOOR, FLOOR + 1.1, 0xb08a48); lbox(mx, mz, 0.04, 0.04, 0, FLOOR, FLOOR + 1.1, 0xb08a48); }
    /* benches on the diagonals, binocular posts on the sea (east) side */
    for (const [x, z, yaw] of [[5.3, 5.3, -Math.PI / 4], [5.3, -5.3, Math.PI / 4], [-5.3, 5.3, Math.PI / 4], [-5.3, -5.3, -Math.PI / 4]]) { lbox(x, z, 1.1, 0.26, yaw, FLOOR, FLOOR + 0.45, 0x6a4b2c); lbox(x, z, 1.1, 0.05, yaw, FLOOR + 0.45, FLOOR + 0.55, 0x4e3a22); }
    for (const z of [-2.8, 2.8]) { lbox(7.0, z, 0.07, 0.07, 0, FLOOR, FLOOR + 1.35, 0x3a3d42); lbox(7.0, z, 0.22, 0.14, 0, FLOOR + 1.3, FLOOR + 1.6, 0x23262b); lbox(7.28, z - 0.07, 0.07, 0.05, 0, FLOOR + 1.34, FLOOR + 1.52, 0x14161a); lbox(7.28, z + 0.07, 0.07, 0.05, 0, FLOOR + 1.34, FLOOR + 1.52, 0x14161a); }
    /* pads (visual) inside */
    for (const [x, z, hex] of [[0, -6.0, 0x3de0ff], [0, 6.0, 0x5dffc0]]) lbox(x, z, 0.95, 0.95, 0, FLOOR, FLOOR + 0.05, hex);
    const rm = room.build(basic()); addMesh(rm, 'v151-room');
    /* transparent glazing: 8 panes above the cream sill band (D0..D0+0.9) up to the blue head rail */
    const gm = new Merge(); for (let i = 0; i < 8; i++) { const a = rim[i], b = rim[(i + 1) % 8]; gm.quad(lw(a[0], a[1], D0 + 0.9), lw(b[0], b[1], D0 + 0.9), lw(b[0], b[1], D1 - 0.35), lw(a[0], a[1], D1 - 0.35), 0xffffff); }
    const gmesh = gm.build(new T.MeshBasicMaterial({ vertexColors: true, color: 0x9fd4f2, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); if (gmesh) { gmesh.renderOrder = 3; addMesh(gmesh, 'v151-glazing'); glass.push(gmesh.material); }
    /* night ceiling lights (always lit) */
    const lm = new Merge(); for (let i = 0; i < 8; i++) { const t = R8 + (i + 0.5) / 8 * Math.PI * 2, x = Math.cos(t) * 5.5, z = Math.sin(t) * 5.5; for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) { /* tiny square */ } lm.quad(lw(x - 0.4, z - 0.4, D1 - 0.06), lw(x + 0.4, z - 0.4, D1 - 0.06), lw(x + 0.4, z + 0.4, D1 - 0.06), lw(x - 0.4, z + 0.4, D1 - 0.06), 0xfff1c8); }
    addMesh(lm.build(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })), 'v151-lights');
    const ev = L2W(-8.7, 0); sign('ATLANTIS TOWER VIEWPOINT', 6.2, 0.8, ev[0], ev[1], FLOOR + 2.7, [1, 0], '#16324a', '#ffd27a');
    for (const [z, txt, bg] of [[-6.0, 'LIFT DOWN: CAR PARK DECK', '#0b3550'], [6.0, 'LIFT DOWN: STREET', '#0b4a3a']]) { const e = L2W(0, z * 0.82); sign(txt, 3.3, 0.55, e[0], e[1], FLOOR + 1.7, [0, z < 0 ? -1 : 1], bg, '#bff6ff'); }
    sign('SEA', 1.8, 0.5, L2W(8.4, 0)[0], L2W(8.4, 0)[1], D1 - 0.9, [-1, 0], '#0b3550', '#bff6ff'); });

  /* ---------- lift pads + signs ---------- */
  const PADS = [], gnd = []; /* street-level meshes that follow the terrain once it has loaded: [object, dy] */
  const padVis = (e, n, y, hex, label, face) => { const g = new T.Group(); const p = warp(e, n); g.position.set(p.x, y, p.z); const disc = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 0.06, 20), new T.MeshBasicMaterial({ color: hex })); disc.position.y = 0.04; g.add(disc);
    const ring = new T.Mesh(new T.TorusGeometry(0.95, 0.05, 6, 24), new T.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; g.add(ring);
    const col = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 2.6, 16, 1, true), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); col.position.y = 1.35; g.add(col); grp.add(g); return g; };
  const gnd0 = (o, dy) => { gnd.push([o, dy]); return o; };
  run('lifts', () => { if (window.IE_V152 !== false) return; /* v152: replaced by the two entry portals */
    const groundAt = (e, n) => { let g = 0; for (const f of window.__groundParts || []) { const v = f(e, -n, 1.7); if (v != null) { g = v; break; } } return g; };
    const GP = { e: -6.5, n: 109.5 }; const DP = L2W(8.4, 0);
    PADS.push({ e: GP.e, n: GP.n, f0: -3, f1: 2.5, to: 'room', label: 'Viewpoint lift', g: gnd0(padVis(GP.e, GP.n, 0, 0x3de0ff, 'VIEWPOINT LIFT', [1, 0]), 0) });
    PADS.push({ e: DP[0], n: DP[1], f0: DECK - 1.5, f1: DECK + 2.5, to: 'room', label: 'Viewpoint lift', g: padVis(DP[0], DP[1], DECK, 0x3de0ff, 'VIEWPOINT LIFT', [1, 0]) });
    const RP1 = L2W(0, -6.0), RP2 = L2W(0, 6.0);
    PADS.push({ e: RP1[0], n: RP1[1], f0: D0 - 1, f1: D0 + 4, to: 'deck', label: 'Car park deck' }); PADS.push({ e: RP2[0], n: RP2[1], f0: D0 - 1, f1: D0 + 4, to: 'street', label: 'Street' });
    /* signs on posts at the two outside lifts */
    for (const [e, n, y] of [[GP.e + 0.0, GP.n + 1.7, 0], [DP[0], DP[1] + 1.7, DECK]]) { const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.3, 6), new T.MeshBasicMaterial({ color: 0x3a3d42 })); const p = warp(e, n); post.position.set(p.x, y + 1.15, p.z); grp.add(post); const sg = sign('VIEWPOINT LIFT  ▲', 2.6, 0.6, e, n, y + 2.45, [1, 0], '#0b3550', '#bff6ff'); if (y === 0) { gnd0(post, 1.15); gnd0(sg, 2.45); } }
    info.pads = PADS.length; info.groundAt = groundAt; });

  /* ---------- toast ---------- */
  let toastEl = null, toastT = 0; const toast = txt => { try { if (!toastEl) { toastEl = document.createElement('div'); toastEl.style.cssText = 'position:fixed;left:50%;top:22%;transform:translateX(-50%);background:rgba(0,0,0,.62);color:#5dffc0;font:14px monospace;padding:8px 14px;border:1px solid #1f8f6f;border-radius:6px;z-index:60;pointer-events:none;transition:opacity .4s;opacity:0'; document.body.appendChild(toastEl); } toastEl.textContent = txt; toastEl.style.opacity = '1'; toastT = tt + 2.2; } catch (e) {} };
  const tp = (x, z, footY, yaw, P) => { P.pos.set(x, footY + 1.7, z); P.yaw = yaw; P.pitch = 0; last = null; cool = tt + 2.5; };
  const go = (to, P, groundAt) => { if (to === 'room') { const w = L2W(2.4, 0), p = warp(w[0], w[1]); tp(p.x, p.z, FLOOR, -Math.PI / 2 + ROT, P); toast('Atlantis Tower viewpoint. Step on a pad to ride down.'); }
    else if (to === 'deck') { const w = L2W(10.2, 0), p = warp(w[0], w[1]); tp(p.x, p.z, DECK, Math.PI / 2 + ROT, P); toast('Car park deck'); }
    else { const e = -4.4, n = 109.5, p = warp(e, n); const g = groundAt ? groundAt(e, n) : 0; tp(p.x, p.z, g, Math.PI / 2, P); toast('Street level'); } };

  /* ---------- walk rule in the room (floor) ---------- */
  run('roomfloor', () => { if (window.IE_V152 !== false) return; const gp = window.__groundParts = window.__groundParts || []; gp.unshift((x, z, y) => { if (y < D0 - 1.2) return null; const [lx, lz] = W2L(x, -z); return (lx * lx + lz * lz < 9.3 * 9.3) ? FLOOR : null; }); });

  /* =================== 3. Wellington Pier arcade + Wellington Bowl =================== */
  run('wellington', () => {
    const m = new Merge(), CREAM = 0xeee6d0, GRN = 0x7fb59d, ROOFG = 0x9fd0bd, WHITE = 0xf4f1ea, DARK = 0x25394a, GREY = 0xbab8b0;
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const mapQ = (c, a, b) => lerp(lerp(c[0], c[1], a), lerp(c[3], c[2], a), b);
    /* axis-free wall prism over a polygon (flat roof coloured roofHex) */
    const prism = (pts, y0, y1, hex, roofHex, band) => { const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if (band) { m.quad([a[0], a[1], y0], [b[0], b[1], y0], [b[0], b[1], y1 - band], [a[0], a[1], y1 - band], hex); m.quad([a[0], a[1], y1 - band], [b[0], b[1], y1 - band], [b[0], b[1], y1], [a[0], a[1], y1], GRN); } else m.quad([a[0], a[1], y0], [b[0], b[1], y0], [b[0], b[1], y1], [a[0], a[1], y1], hex); }
      if (roofHex != null) { const tr = T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(p[0], p[1])), []); for (const q of tr) m.tri([...pts[q[0]], y1], [...pts[q[1]], y1], [...pts[q[2]], y1], roofHex); } };
    const rect = (e0, e1, n0, n1) => [[e0, n0], [e1, n0], [e1, n1], [e0, n1]];
    /* barrel (parabolic) roof over the quad c between a0..a1, wall top yW, rise R; ends closed with cream gable fill */
    const barrel = (c, a0, a1, yW, R, hex, capHex) => { const K = 12, yb = b => yW + R * (1 - (2 * b - 1) * (2 * b - 1));
      for (let k = 0; k < K; k++) { const b0 = k / K, b1 = (k + 1) / K; m.quad([...mapQ(c, a0, b0), yb(b0)], [...mapQ(c, a1, b0), yb(b0)], [...mapQ(c, a1, b1), yb(b1)], [...mapQ(c, a0, b1), yb(b1)], hex);
        for (const a of [a0, a1]) m.quad([...mapQ(c, a, b0), yW], [...mapQ(c, a, b1), yW], [...mapQ(c, a, b1), yb(b1)], [...mapQ(c, a, b0), yb(b0)], capHex); }
      return yb; };
    const ribs = (c, as, yW, R, wA, hex) => { const K = 12, yb = b => yW + R * (1 - (2 * b - 1) * (2 * b - 1)); for (const a of as) for (let k = 0; k < K; k++) { const b0 = k / K, b1 = (k + 1) / K; m.quad([...mapQ(c, a - wA, b0), yb(b0) + 0.1], [...mapQ(c, a + wA, b0), yb(b0) + 0.1], [...mapQ(c, a + wA, b1), yb(b1) + 0.1], [...mapQ(c, a - wA, b1), yb(b1) + 0.1], hex); } };
    /* quad wall segment between map points (a,b)->(a2,b2) from y0..y1 */
    const wallM = (c, A0, B0, A1, B1, y0, y1, hex, band) => { const p = mapQ(c, A0, B0), q = mapQ(c, A1, B1); if (band) { m.quad([...p, y0], [...q, y0], [...q, y1 - band], [...p, y1 - band], hex); m.quad([...p, y1 - band], [...q, y1 - band], [...q, y1], [...p, y1], GRN); } else m.quad([...p, y0], [...q, y0], [...q, y1], [...p, y1], hex); };
    const solids = [];
    /* ---- ARCADE: front strip (west, on the promenade), hall (barrel roof), pier gateway between them ---- */
    const Y0 = -0.4, FH = 6.2, HW = 7.2;
    const FS_S = rect(-23, -7, -483, -473), FS_N = rect(-22, -7, -461, -446);
    for (const r of [FS_S, FS_N]) { prism(r, Y0, FH, CREAM, GREY, 0.9); solids.push(r); }
    prism(rect(-23, -7, -473, -461), 4.6, FH, CREAM, GREY, 0.9); /* lintel over the pier gateway (tunnel clearance 5 m) */
    /* gateway canopy + columns + sign (front, facing Marine Parade) */
    prism(rect(-28, -23, -473.6, -460.4), 5.2, 5.7, GRN, 0x6fae94); for (const nn of [-473.3, -460.7]) prism(rect(-27.8, -27.2, nn - 0.3, nn + 0.3), Y0, 5.2, CREAM, null);
    sign('WELLINGTON PIER', 11, 1.4, -23.1, -467, 5.35, [-1, 0], '#2f6b5a', '#f2ecd8');
    /* kiosks flanking the entrance (colours/size ESTIMATED) */
    for (const [n0, hex] of [[-481.5, 0xe9b3c0], [-457.5, 0x9fd0e0]]) { const r = rect(-27.5, -23, n0, n0 + 4.5); prism(r, Y0, 3.3, hex, WHITE); prism(rect(-27.9, -22.6, n0 - 0.3, n0 + 4.8), 3.3, 3.7, GRN, 0x6fae94); solids.push(r); }
    /* hall */
    const HQ = [[-7, -484], [43, -489], [47, -450], [-7, -452]], b1 = 0.37, b2 = 0.72;
    for (const [bA, bB] of [[0, b1], [b2, 1]]) { /* two blocks either side of the pier gateway; same wall + fascia */
      wallM(HQ, 0, bA, 1, bA, Y0, HW, CREAM, 0.9); wallM(HQ, 0, bB, 1, bB, Y0, HW, CREAM, 0.9); wallM(HQ, 1, bA, 1, bB, Y0, HW, CREAM, 0.9); wallM(HQ, 0, bA, 0, bB, Y0, HW, CREAM, 0.9);
      solids.push([mapQ(HQ, 0.02, bA), mapQ(HQ, 1, bA), mapQ(HQ, 1, bB), mapQ(HQ, 0.02, bB)]); }
    barrel(HQ, 0, 1, HW, 4.8, ROOFG, CREAM); ribs(HQ, [0.1, 0.25, 0.4, 0.55, 0.7, 0.85], HW, 4.8, 0.006, 0xd8ecdf);
    for (let a = 0.07; a < 0.95; a += 0.1) { const o = n => n; for (const b of [0, 1]) { const p0 = mapQ(HQ, a, b), p1 = mapQ(HQ, a + 0.06, b), sgn = b ? 0.06 : -0.06; m.quad([p0[0], p0[1] + sgn, 2.3], [p1[0], p1[1] + sgn, 2.3], [p1[0], p1[1] + sgn, 4.5], [p0[0], p0[1] + sgn, 4.5], DARK); } }
    /* ---- WELLINGTON BOWL on the pier head: OSM quad ---- */
    const BQ = [[77, -483], [107, -485], [110, -459], [79, -456]], by = 1.45, BH = 6.2, AN = 0.8; /* c = [SW, SE, NE, NW] */
    wallM(BQ, 0, 0, 1, 0, by, by + BH, CREAM, 0.9); wallM(BQ, 0, 1, 1, 1, by, by + BH, CREAM, 0.9); wallM(BQ, 0, 0, 0, 1, by, by + BH, CREAM, 0.9); wallM(BQ, 1, 0, 1, 1, by, by + BH, CREAM, 0.9);
    barrel(BQ, 0, AN, by + BH, 4.4, ROOFG, CREAM); ribs(BQ, [0.1, 0.24, 0.38, 0.52, 0.66], by + BH, 4.4, 0.012, WHITE);
    { const r = [mapQ(BQ, AN, 0), mapQ(BQ, 1, 0), mapQ(BQ, 1, 1), mapQ(BQ, AN, 1)]; /* lower seaward annex with green flat roof */ const tr = T.ShapeUtils.triangulateShape(r.map(p => new T.Vector2(p[0], p[1])), []); for (const q of tr) m.tri([...r[q[0]], by + BH - 0.9], [...r[q[1]], by + BH - 0.9], [...r[q[2]], by + BH - 0.9], ROOFG); }
    for (const b of [0, 1]) for (let a = 0.12; a < 0.78; a += 0.14) { const p0 = mapQ(BQ, a, b), p1 = mapQ(BQ, a + 0.09, b), sg = b ? 0.06 : -0.06; m.quad([p0[0], p0[1] + sg, by + 1.2], [p1[0], p1[1] + sg, by + 1.2], [p1[0], p1[1] + sg, by + 3.9], [p0[0], p0[1] + sg, by + 3.9], DARK); }
    /* twin corner towers at the landward (west) end, small green caps (as in the 2026 aerial photo) */
    for (const b of [0.1, 0.9]) { const c0 = mapQ(BQ, 0.05, b), r = rect(c0[0] - 1.7, c0[0] + 1.7, c0[1] - 1.7, c0[1] + 1.7); prism(r, by, by + 13.2, CREAM, null);
      const TT = by + 13.2; for (let i = 0; i < 4; i++) { const a = r[i], c = r[(i + 1) % 4]; m.tri([a[0], a[1], TT], [c[0], c[1], TT], [c0[0], c0[1], TT + 2.4], ROOFG); } m.quad([r[0][0], r[0][1], TT - 0.5], [r[1][0], r[1][1], TT - 0.5], [r[1][0], r[1][1], TT], [r[0][0], r[0][1], TT], GRN); }
    solids.push(BQ);
    addMesh(m.build(basic()), 'v151-wellington');
    sign('WELLINGTON BOWL', 9, 1.1, mapQ(BQ, 0.5, 0)[0], mapQ(BQ, 0.5, 0)[1] - 0.12, by + 5.1, [0, -1], '#f4f1ea', '#2f6b5a');
    sign('WELLINGTON BOWL', 7, 0.9, mapQ(BQ, 0, 0.5)[0] - 0.12, mapQ(BQ, 0, 0.5)[1], by + 5.2, [-1, 0], '#f4f1ea', '#2f6b5a');
    if (fx.addSolid) for (const s of solids) fx.addSolid(s);
    info.wellington = { arcadeOSM: 175660991, bowlOSM: 175661506, pierOSM: 175661466, estimated: ['heights', 'windows', 'kiosk colours', 'sign positions', 'gateway through the hall'] }; });

  /* =================== update =================== */
  let lastDay = -1, groundSet = 0;
  function update(t, dt) {
    dt = Math.min(Math.max(dt || 0.016, 0.001), 0.1); tt = t;
    if (toastEl && t > toastT) toastEl.style.opacity = '0';
    const day = fx.env && fx.env.state ? fx.env.state.day : 1; if (Math.abs(day - lastDay) > 0.02) { lastDay = day; const night = Math.max(0, Math.min(1, (0.55 - day) / 0.35)), k = 1 - 0.62 * night; for (const mt of shaded) mt.color.setScalar(k); for (const gm of glass) gm.opacity = 0.16 + 0.1 * night; }
    const W = window.__world, P = W && W.player; if (!P) return;
    if (PADS.length && t > groundSet && groundSet < 40) { groundSet = groundSet ? groundSet + 15 : t + 4; const g = info.groundAt(PADS[0].e, PADS[0].n); for (const [o, dy] of gnd) o.position.y = g + dy; }
    const e = P.pos.x, n = -P.pos.z, foot = P.pos.y - 1.7;
    /* tower room: radial clamp + floor snap */
    const [lx, lz] = W2L(e, n);
    if (window.IE_V152 === false && foot > D0 - 1.5 && lx * lx + lz * lz < 12 * 12) { const r = Math.hypot(lx, lz); if (r > 8.0) { const k = 8.0 / r, nx = lx * k, nz = lz * k, w = L2W(nx, nz), p = warp(w[0], w[1]); P.pos.x = p.x; P.pos.z = p.z; } if (foot < FLOOR + 0.35) P.pos.y = FLOOR + 1.7; }
    else {
      /* car park ramp/deck: snap + keep inside the walkable region at any speed */
      const near = e > -72 && e < 0 && n > 78 && n < 146, g = window.__groundNow || 0;
      if (near) { const on = g > 1.5 && foot > g - 1.6;
        if (on && okOn(e, n)) { last = { x: P.pos.x, z: P.pos.z, y: P.pos.y }; if (P.pos.y < 1.7 + g - 0.02) P.pos.y = 1.7 + g; }
        else if (last && foot > 1.0 && (on || window.__groundNow > 1.5 || foot > 1.6) && !okOn(e, n)) { P.pos.x = last.x; P.pos.z = last.z; P.pos.y = last.y; }
        else if (!on && foot < 1.0) last = null; } else last = null; }
    /* lift pads */
    if (window.IE_V152 === false && t > cool) for (const pd of PADS) { if (Math.hypot(e - pd.e, n - pd.n) < 1.05 && foot >= pd.f0 && foot <= pd.f1) { if (pd.t0 == null) pd.t0 = t; if (t - pd.t0 > 0.7) { pd.t0 = null; go(pd.to, P, info.groundAt); break; } } else pd.t0 = null; }
  }
  info.dbg = { okOn, okDeck, okRamp, sd, W2L, L2W }; info.S = S;
  console.info('[IE] v151 ready', info);
  return { info, update };
}
