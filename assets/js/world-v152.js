/* v152 (Dec 2026, preview only). IE_V152=false disables (and restores the v151 room/lift pads).
   Tower viewpoint redo:
     - exactly TWO entry portals: seafront entrance to the tower complex (ground level, seafront side) and the car park deck. Each instantly puts the player INSIDE the top room.
     - inside the room TWO return pads: one back to the car park deck, one back to the seafront entrance.
     - windows genuinely see-through (opacity 0.1, depthWrite off); white-framed panes, dark-red skirting, cream band, dark ceiling, patterned carpet, round tables, chairs.
     - collision: window band (radial clamp + solids), furniture solids.
   Gasholder No.172 (Barrack Road / Admiralty Road, Grade II, Historic England 1096789): OSM way 201986059 centre e -418, n -1013; listing 52.59433, 1.7303.
   Plain meshes, no sprites. */
export function initV152({ T, S, warp, fx, LITE }) {
  const info = { built: [], errs: [] }; fx.v152Info = info; window.__fx152 = info;
  if (window.IE_V152 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v152 ' + k, e); info.errs.push(k + ': ' + e); } };
  const Ld = new T.Vector3(0.45, 0.75, 0.35).normalize(); const shaded = [];
  function Merge() { const P = [], Cc = [], UVs = [], col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); let uvOn = false;
    const W = v => { const p = warp(v[0], v[1]); return [p.x, v[2], p.z]; };
    const tri = (A, B, Cx, hex, ua, ub, uc) => { col.setHex(hex); const q = [W(A), W(B), W(Cx)]; a.set(...q[0]); b.set(...q[1]); c.set(...q[2]); const nn = b.sub(a).cross(c.sub(a)).normalize(); const f = 0.62 + 0.38 * Math.abs(nn.dot(Ld));
      for (const v of q) { P.push(v[0], v[1], v[2]); Cc.push(col.r * f, col.g * f, col.b * f); } if (ua) { UVs.push(...ua, ...ub, ...uc); } else UVs.push(0, 0, 0, 0, 0, 0); };
    const quad = (A, B, Cx, D, hex) => { tri(A, B, Cx, hex); tri(A, Cx, D, hex); };
    const quadUV = (A, B, Cx, D, hex, u0, v0, u1, v1) => { tri(A, B, Cx, hex, [u0, v0], [u1, v0], [u1, v1]); tri(A, Cx, D, hex, [u0, v0], [u1, v1], [u0, v1]); };
    return { tri, quad, quadUV, build(mat) { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UVs, 2)); g.computeBoundingSphere(); return new T.Mesh(g, mat); } }; }
  const basic = () => { const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); shaded.push(m); return m; };
  const grp = new T.Group(); grp.name = 'v152'; S.add(grp);
  const addMesh = (m, name) => { if (!m) return; m.name = name; grp.add(m); };
  const sign = (txt, w, h, e, n, y, face, bg, fg, fs = 0.5) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w)); const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(5, 5, c.width - 10, c.height - 10); g.fillStyle = fg; g.font = 'bold ' + Math.round(c.height * fs) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = txt.split('|'); lines.forEach((ln, i) => g.fillText(ln, c.width / 2, c.height * (i + 0.5) / lines.length, c.width - 24));
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide })); const p = warp(e, n); m.position.set(p.x, y, p.z); m.rotation.y = Math.atan2(face[0], -face[1]); grp.add(m); return m; };

  /* ---- tower frame (same numbers as v146/v149/v151) ---- */
  const C = { e: -23.5, n: 110.5 }, ROT = -5 * Math.PI / 180, cR = Math.cos(ROT), sR = Math.sin(ROT);
  const L2W = (x, z) => [C.e + x * cR + z * sR, C.n - (-x * sR + z * cR)];
  const W2L = (e, n) => { const dx = e - C.e, dn = n - C.n; return [dx * cR + dn * sR, dx * sR - dn * cR]; };
  const D0 = 36.2, D1 = 41.0, DR = 9.4, R8 = Math.PI / 8, FLOOR = D0 + 0.08, CEIL = D1 - 0.06;
  const lw = (x, z, y) => { const [e, n] = L2W(x, z); return [e, n, y]; };
  const oct = (r, i) => { const t = R8 + i / 8 * Math.PI * 2; return [Math.cos(t) * r, Math.sin(t) * r]; };
  const APO = 8.9 * Math.cos(Math.PI / 8); /* inner face of the window band (distance from centre to a side) */
  const groundAt = (e, n) => { let g = 0; for (const f of window.__groundParts || []) { const v = f(e, -n, 1.7); if (v != null) { g = v; break; } } return g; };

  /* ============ ROOM ============ */
  const furn = []; /* furniture collision circles: [lx, lz, r] */
  run('room', () => {
    const m = new Merge(), gl = new Merge();
    const lbox = (M, cx, cz, hl, hw, yaw, y0, y1, hex, top = true) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([a, b]) => [cx + a * c - b * s, cz + a * s + b * c]);
      for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; M.quad(lw(a[0], a[1], y0), lw(b[0], b[1], y0), lw(b[0], b[1], y1), lw(a[0], a[1], y1), hex); } if (top) M.quad(lw(P[0][0], P[0][1], y1), lw(P[1][0], P[1][1], y1), lw(P[2][0], P[2][1], y1), lw(P[3][0], P[3][1], y1), hex); };
    const cyl = (M, cx, cz, r, y0, y1, hex, N = 14) => { for (let i = 0; i < N; i++) { const t0 = i / N * Math.PI * 2, t1 = (i + 1) / N * Math.PI * 2, a = [cx + Math.cos(t0) * r, cz + Math.sin(t0) * r], b = [cx + Math.cos(t1) * r, cz + Math.sin(t1) * r];
      M.quad(lw(a[0], a[1], y0), lw(b[0], b[1], y0), lw(b[0], b[1], y1), lw(a[0], a[1], y1), hex); M.tri(lw(cx, cz, y1), lw(a[0], a[1], y1), lw(b[0], b[1], y1), hex); } };
    /* floor (carpet, textured) + dark ceiling */
    const carpet = new Merge();
    for (let i = 0; i < 8; i++) { const a = oct(DR - 0.05, i), b = oct(DR - 0.05, (i + 1) % 8);
      const uv = p => [(p[0] + DR) / (2 * DR) * 4, (p[1] + DR) / (2 * DR) * 4];
      carpet.tri(lw(0, 0, FLOOR), lw(a[0], a[1], FLOOR), lw(b[0], b[1], FLOOR), 0xffffff, uv([0, 0]), uv(a), uv(b));
      m.tri(lw(0, 0, CEIL), lw(b[0], b[1], CEIL), lw(a[0], a[1], CEIL), 0x2b2a2c); }
    /* window band on each side: inner wall at r ~ APO. skirting dark red 0..0.55, windows 0.55..3.95, cream above */
    const RED = 0x6e1f24, CREAM = 0xe6dcc2, WHITE = 0xf3f1ea;
    const SK = FLOOR + 0.55, WT = FLOOR + 3.95;
    for (let i = 0; i < 8; i++) {
      const a = oct(1, i), b = oct(1, i + 1); const tm = R8 + (i + 0.5) / 8 * Math.PI * 2; const nx = Math.cos(tm), nz = Math.sin(tm); /* outward normal of the side */
      const tx = -nz, tz = nx; const half = APO * Math.tan(Math.PI / 8);
      const P = (u, d, y) => lw(nx * (APO - d) + tx * u, nz * (APO - d) + tz * u, y); /* u along side, d inward */
      const yaw = Math.atan2(tz, tx) * 0 + Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      const seg = (u0, u1, y0, y1, d, hex) => { m.quad(P(u0, d, y0), P(u1, d, y0), P(u1, d, y1), P(u0, d, y1), hex); };
      seg(-half, half, FLOOR, SK, 0.0, RED);            /* skirting */
      seg(-half, half, WT, CEIL, 0.0, CREAM);           /* cream band above */
      /* frames: white surround + 3 panes per side (2 vertical mullions) + one horizontal transom */
      const fw = 0.12, NP = 3, pw = (2 * half) / NP;
      seg(-half, -half + 0.22, SK, WT, 0.02, WHITE); seg(half - 0.22, half, SK, WT, 0.02, WHITE);
      seg(-half, half, SK, SK + 0.1, 0.02, WHITE); seg(-half, half, WT - 0.1, WT, 0.02, WHITE);
      for (let k = 1; k < NP; k++) { const u = -half + k * pw; seg(u - 0.06, u + 0.06, SK, WT, 0.02, WHITE); }
      const mid = SK + (WT - SK) * 0.62; seg(-half, half, mid - 0.05, mid + 0.05, 0.02, WHITE);
      /* glass panes (transparent) */
      for (let k = 0; k < NP; k++) { const u0 = -half + k * pw + 0.06, u1 = -half + (k + 1) * pw - 0.06; gl.quad(P(u0, 0.0, SK + 0.1), P(u1, 0.0, SK + 0.1), P(u1, 0.0, WT - 0.1), P(u0, 0.0, WT - 0.1), 0xffffff); }
      /* corner posts */
      const cp = oct(APO / Math.cos(Math.PI / 8) - 0.02, i); lbox(m, cp[0] * 0.985, cp[1] * 0.985, 0.16, 0.16, tm, FLOOR, CEIL, WHITE);
      /* white inner linings over the exterior blue mullions (corners + two per side) so the frames read white from inside */
      const rr = DR * Math.cos(Math.PI / 8) - 0.02;
      for (const f of [-1, 0, 1]) { const u = f * (2 * half) / 3; const q = [nx * rr + tx * u, nz * rr + tz * u]; lbox(m, q[0] - nx * 0.36, q[1] - nz * 0.36, 0.05, f === 0 ? 0.36 : 0.4, Math.atan2(tz, tx), FLOOR, D1 - 0.02, WHITE); }
      /* CCTV sticker on one pane of every other side */
      if (i % 2 === 0) { const u = -half + pw * 1.5; const q = P(u, 0.03, SK + 1.25); const fc = [-nx, -nz]; sign('THIS VIEWING TOWER IS|MONITORED BY CCTV', 0.62, 0.3, q[0], q[1], q[2], fc, '#f4f4f0', '#222222', 0.34); }
    }
    /* furniture: round wooden tables on dark pedestals + wooden-armed chairs */
    const table = (x, z) => { cyl(m, x, z, 0.62, FLOOR + 0.7, FLOOR + 0.76, 0x7a4e2a); cyl(m, x, z, 0.09, FLOOR + 0.08, FLOOR + 0.7, 0x2a2420, 8); cyl(m, x, z, 0.32, FLOOR, FLOOR + 0.08, 0x2a2420, 10); furn.push([x, z, 0.7]); };
    const chair = (x, z, face) => { /* face = angle the chair faces */
      lbox(m, x, z, 0.27, 0.27, face, FLOOR + 0.4, FLOOR + 0.5, 0x3b2f3a); /* seat, dark patterned */
      const bx = x - Math.cos(face) * 0.25, bz = z - Math.sin(face) * 0.25; lbox(m, bx, bz, 0.05, 0.27, face, FLOOR + 0.5, FLOOR + 1.0, 0x3b2f3a); /* back */
      for (const s of [-1, 1]) { const ax = x - Math.sin(face) * 0.27 * s, az = z + Math.cos(face) * 0.27 * s; lbox(m, ax, az, 0.26, 0.035, face, FLOOR + 0.5, FLOOR + 0.66, 0x7a4e2a); }
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = x + Math.cos(face) * 0.22 * sx - Math.sin(face) * 0.22 * sz, lz = z + Math.sin(face) * 0.22 * sx + Math.cos(face) * 0.22 * sz; lbox(m, lx, lz, 0.03, 0.03, 0, FLOOR, FLOOR + 0.4, 0x5a3a20); }
      furn.push([x, z, 0.36]); };
    for (const [x, z] of [[-4.6, -3.4], [-4.6, 3.4], [4.3, -3.6], [4.3, 3.6]]) { table(x, z); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.5; chair(x + Math.cos(a) * 1.15, z + Math.sin(a) * 1.15, a + Math.PI); } }
    addMesh(m.build(basic()), 'v152-room');
    const ct = document.createElement('canvas'); ct.width = ct.height = 256; const cg = ct.getContext('2d');
    cg.fillStyle = '#2a2a30'; cg.fillRect(0, 0, 256, 256); cg.strokeStyle = '#c9a23a'; cg.fillStyle = '#b8902e'; cg.lineWidth = 3;
    for (let gx = 0; gx < 2; gx++) for (let gy = 0; gy < 2; gy++) { const cx = 64 + gx * 128, cy = 64 + gy * 128; cg.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const rr = k % 2 ? 22 : 46; const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; k ? cg.lineTo(px, py) : cg.moveTo(px, py); } cg.closePath(); cg.stroke(); cg.beginPath(); cg.arc(cx, cy, 9, 0, 7); cg.fill();
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; cg.beginPath(); cg.arc(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58, 5, 0, 7); cg.stroke(); } }
    cg.strokeStyle = '#8a6a22'; cg.lineWidth = 2; cg.strokeRect(2, 2, 252, 252);
    const tex = new T.CanvasTexture(ct); tex.wrapS = tex.wrapT = T.RepeatWrapping;
    const cm = new T.MeshBasicMaterial({ vertexColors: true, map: tex, side: T.DoubleSide }); shaded.push(cm); addMesh(carpet.build(cm), 'v152-carpet');
    const gm = new T.MeshBasicMaterial({ vertexColors: true, color: 0xbfe0f2, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false, fog: false });
    const gmesh = gl.build(gm); if (gmesh) { gmesh.renderOrder = 3; addMesh(gmesh, 'v152-glazing'); }
    info.furniture = furn.length; });

  /* ============ PORTALS ============ */
  const SEA = { e: -3.2, n: 109.2 };           /* seafront entrance to the tower complex, ground level, seafront side */
  const DECKP = L2W(9.6, 0);                   /* car park deck, east of the tower shaft */
  const RET_DECK = L2W(-3.6, -2.6), RET_SEA = L2W(-3.6, 2.6);
  const PORTALS = []; const gnd = [];
  const portal = (e, n, y, hex, label, to, kind) => { const g = new T.Group(); const p = warp(e, n); g.position.set(p.x, y, p.z);
    const disc = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 0.07, 24), new T.MeshBasicMaterial({ color: hex })); disc.position.y = 0.04; g.add(disc);
    const ring = new T.Mesh(new T.TorusGeometry(1.15, 0.07, 6, 28), new T.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.09; g.add(ring);
    const col = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 2.8, 18, 1, true), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false })); col.position.y = 1.45; g.add(col);
    grp.add(g); PORTALS.push({ e, n, y, to, kind, g }); return g; };
  run('portals', () => {
    portal(SEA.e, SEA.n, 0, 0x3de0ff, 'sea', 'room-sea', 'entry'); gnd.push([PORTALS[0].g, 0]);
    portal(DECKP[0], DECKP[1], 9.0, 0x3de0ff, 'deck', 'room-deck', 'entry');
    portal(RET_DECK[0], RET_DECK[1], FLOOR, 0xffb43d, 'rdeck', 'deck', 'ret');
    portal(RET_SEA[0], RET_SEA[1], FLOOR, 0x5dffc0, 'rsea', 'sea', 'ret');
    /* signs: posts at the outside portals, wall signs over the return pads */
    const post = (e, n, y, txt, bg) => { const pm = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.4, 6), new T.MeshBasicMaterial({ color: 0x3a3d42 })); const p = warp(e, n + 1.9); pm.position.set(p.x, y + 1.2, p.z); grp.add(pm); const sg = sign(txt, 3.0, 0.7, e, n + 1.9, y + 2.6, [1, 0], bg, '#ffffff'); if (y === 0) { gnd.push([pm, 1.2]); gnd.push([sg, 2.6]); } };
    post(SEA.e, SEA.n, 0, 'VIEWPOINT ROOM ▲|SEAFRONT ENTRANCE', '#0b3550'); post(DECKP[0], DECKP[1], 9.0, 'VIEWPOINT ROOM ▲|CAR PARK DECK', '#0b3550');
    for (const [lp, txt, bg, z] of [[RET_DECK, 'BACK TO|CAR PARK DECK', '#7a4a00', -1], [RET_SEA, 'BACK TO|SEAFRONT ENTRANCE', '#0b4a3a', 1]]) { const q = L2W(-7.9, z * 2.6); sign(txt, 2.6, 0.9, q[0], q[1], FLOOR + 2.2, [1, 0], bg, '#ffffff', 0.36); }
    info.portals = PORTALS.length; });

  /* walkable floor of the room */
  run('floor', () => { const gp = window.__groundParts = window.__groundParts || []; gp.unshift((x, z, y) => { if (y < D0 - 1.2) return null; const [lx, lz] = W2L(x, -z); return (lx * lx + lz * lz < 9.3 * 9.3) ? FLOOR : null; }); });

  /* ---------- toast ---------- */
  let toastEl = null, toastT = 0, tt = 0; const toast = txt => { try { if (!toastEl) { toastEl = document.createElement('div'); toastEl.style.cssText = 'position:fixed;left:50%;top:22%;transform:translateX(-50%);background:rgba(0,0,0,.62);color:#5dffc0;font:14px monospace;padding:8px 14px;border:1px solid #1f8f6f;border-radius:6px;z-index:60;pointer-events:none;transition:opacity .4s;opacity:0'; document.body.appendChild(toastEl); } toastEl.textContent = txt; toastEl.style.opacity = '1'; toastT = tt + 2.4; } catch (e) {} };
  let cool = 0, armed = {}, lastIn = null;
  const tp = (e, n, footY, yaw, P) => { const p = warp(e, n); P.pos.set(p.x, footY + 1.7, p.z); P.yaw = yaw; P.pitch = 0; cool = tt + 2.0; armed = {}; };
  const go = (to, P) => {
    if (to === 'room-sea' || to === 'room-deck') { const w = L2W(1.6, 0); tp(w[0], w[1], FLOOR, -Math.PI / 2 + ROT, P); toast('Viewpoint room. Pads: back to the car park deck or the seafront entrance.'); cameFrom = to; }
    else if (to === 'deck') { const w = L2W(11.6, 0); tp(w[0], w[1], 9.0, Math.PI / 2 + ROT, P); toast('Car park deck'); }
    else { const g = groundAt(SEA.e + 2.4, SEA.n); tp(SEA.e + 2.6, SEA.n, g, Math.PI / 2, P); toast('Seafront entrance'); } };
  let cameFrom = null;

  /* ============ GASHOLDER ============ */
  run('gasholder', () => {
    const GE = -418.3, GN = -1013.4, m = new Merge();
    const RT = 14.9, RF = 16.4, HT = 29.0; /* listing: ~29.8 m diameter, ~29 m high */
    const RUST = 0x7a4a2e, RUST2 = 0x8a5636, TANK = 0x3a3632, PALE = 0xb9b6aa;
    const ring = (r0, r1, y0, y1, hex, N = 40, top = false) => { for (let i = 0; i < N; i++) { const t0 = i / N * Math.PI * 2, t1 = (i + 1) / N * Math.PI * 2; const a0 = [GE + Math.cos(t0) * r0, GN + Math.sin(t0) * r0], b0 = [GE + Math.cos(t1) * r0, GN + Math.sin(t1) * r0];
      m.quad([a0[0], a0[1], y0], [b0[0], b0[1], y0], [b0[0], b0[1], y1], [a0[0], a0[1], y1], hex); if (top) { const a1 = [GE + Math.cos(t0) * r1, GN + Math.sin(t0) * r1], b1 = [GE + Math.cos(t1) * r1, GN + Math.sin(t1) * r1]; m.quad([a0[0], a0[1], y1], [b0[0], b0[1], y1], [b1[0], b1[1], y1], [a1[0], a1[1], y1], PALE); } } };
    const box = (cx, cz, sx, sz, y0, y1, yaw, hex) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = [[-sx / 2, -sz / 2], [sx / 2, -sz / 2], [sx / 2, sz / 2], [-sx / 2, sz / 2]].map(([a, b]) => [cx + a * c - b * s, cz + a * s + b * c]);
      for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; m.quad([a[0], a[1], y0], [b[0], b[1], y0], [b[0], b[1], y1], [a[0], a[1], y1], hex); } m.quad([P[0][0], P[0][1], y1], [P[1][0], P[1][1], y1], [P[2][0], P[2][1], y1], [P[3][0], P[3][1], y1], hex); };
    const bar = (a, b, w, hex) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); if (L < 1e-3) return; const yaw = Math.atan2(dy, dx); /* approximate: axis-aligned boxes rotated about vertical; diagonals drawn as thin boxes in the vertical plane */
      const hl = L / 2, cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, cy = (a[2] + b[2]) / 2; const ux = dx / L, uy = dy / L, uz = dz / L;
      const hx = -uy, hy = ux; const hl2 = Math.hypot(hx, hy) || 1; const px = hx / hl2, py = hy / hl2; /* horizontal perpendicular */
      const qx = uy * 0 - uz * py, qy = uz * px - ux * 0, qz = ux * py - uy * px;
      const V = (sa, sp, sq) => [cx + ux * hl * sa + px * w / 2 * sp + qx * w / 2 * sq, cz + uy * hl * sa + py * w / 2 * sp + qy * w / 2 * sq, cy + uz * hl * sa + qz * w / 2 * sq];
      const c = [V(-1,-1,-1), V(1,-1,-1), V(1,1,-1), V(-1,1,-1), V(-1,-1,1), V(1,-1,1), V(1,1,1), V(-1,1,1)];
      for (const f of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]]) m.quad(c[f[0]], c[f[1]], c[f[2]], c[f[3]], hex); };
    /* tank: dark riveted cylinder, flat pale top (bell lowered) */
    ring(RT, RT, 0, 8.6, TANK, 48); ring(RT + 0.05, RT - 0.6, 8.6, 8.6, PALE, 48, true);
    for (let i = 0; i < 48; i++) { const t0 = i / 48 * Math.PI * 2, t1 = (i + 1) / 48 * Math.PI * 2; m.quad([GE + Math.cos(t0) * (RT - 0.6), GN + Math.sin(t0) * (RT - 0.6), 8.62], [GE + Math.cos(t1) * (RT - 0.6), GN + Math.sin(t1) * (RT - 0.6), 8.62], [GE + Math.cos(t1) * 0.2, GN + Math.sin(t1) * 0.2, 8.62], [GE + Math.cos(t0) * 0.2, GN + Math.sin(t0) * 0.2, 8.62], PALE); }
    /* guide frame: 14 columns (listing), 3 tiers */
    const NC = 14, tiers = [[0, 9.6], [9.6, 19.2], [19.2, 27.6]];
    for (let i = 0; i < NC; i++) { const t = i / NC * Math.PI * 2, cx = GE + Math.cos(t) * RF, cz = GN + Math.sin(t) * RF;
      for (let k = 0; k < 3; k++) { const [y0, y1] = tiers[k]; const r = 0.42 - k * 0.05; box(cx, cz, r * 2, r * 2, y0, y1 - 0.5, t, k === 2 ? RUST2 : RUST); box(cx, cz, r * 2 + 0.35, r * 2 + 0.35, y0, y0 + 0.45, t, RUST2); box(cx, cz, r * 2 + 0.3, r * 2 + 0.3, y1 - 0.95, y1 - 0.5, t, RUST2); box(cx, cz, r * 2 + 0.5, r * 2 + 0.5, y1 - 0.5, y1, t, RUST2); /* base, capital, joint box */ }
      /* needle finial on moulded base */
      box(cx, cz, 0.7, 0.7, 27.6, 28.0, t, RUST2); const tip = 29.6; for (let k = 0; k < 6; k++) { const a0 = k / 6 * Math.PI * 2, a1 = (k + 1) / 6 * Math.PI * 2, rr = 0.22; m.tri([cx + Math.cos(a0) * rr, cz + Math.sin(a0) * rr, 28.0], [cx + Math.cos(a1) * rr, cz + Math.sin(a1) * rr, 28.0], [cx, cz, tip], RUST2); } }
    /* lattice girders: 3 tiers of curved box girders between columns, St Andrew's cross lattice */
    for (const yg of [9.0, 18.6, 27.0]) for (let i = 0; i < NC; i++) { const t0 = i / NC * Math.PI * 2, t1 = (i + 1) / NC * Math.PI * 2; const A = [GE + Math.cos(t0) * RF, GN + Math.sin(t0) * RF], B = [GE + Math.cos(t1) * RF, GN + Math.sin(t1) * RF];
      const H = 1.1; bar([A[0], A[1], yg], [B[0], B[1], yg], 0.22, RUST); bar([A[0], A[1], yg + H], [B[0], B[1], yg + H], 0.22, RUST);
      const NP = 4; for (let k = 0; k < NP; k++) { const f0 = k / NP, f1 = (k + 1) / NP; const p0 = [A[0] + (B[0] - A[0]) * f0, A[1] + (B[1] - A[1]) * f0], p1 = [A[0] + (B[0] - A[0]) * f1, A[1] + (B[1] - A[1]) * f1];
        bar([p0[0], p0[1], yg], [p1[0], p1[1], yg + H], 0.1, RUST2); bar([p0[0], p0[1], yg + H], [p1[0], p1[1], yg], 0.1, RUST2); bar([p1[0], p1[1], yg], [p1[0], p1[1], yg + H], 0.1, RUST); } }
    /* fence around the site */
    const RFc = 21.5; for (let i = 0; i < 64; i++) { const t0 = i / 64 * Math.PI * 2, t1 = (i + 1) / 64 * Math.PI * 2; if (i >= 6 && i <= 8) continue; /* gap for a gate on the west side */ const a = [GE + Math.cos(t0) * RFc, GN + Math.sin(t0) * RFc], b = [GE + Math.cos(t1) * RFc, GN + Math.sin(t1) * RFc];
      for (const yy of [0.9, 1.7]) m.quad([a[0], a[1], yy], [b[0], b[1], yy], [b[0], b[1], yy + 0.08], [a[0], a[1], yy + 0.08], 0x4a4d50);
      if (i % 2 === 0) box(a[0], a[1], 0.1, 0.1, 0, 1.9, 0, 0x4a4d50); }
    addMesh(m.build(basic()), 'v152-gasholder');
    if (fx.addSolid) { const poly = r => { const o = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; o.push([GE + Math.cos(t) * r, GN + Math.sin(t) * r]); } return o; }; fx.addSolid(poly(RF + 0.6)); }
    info.gasholder = { e: GE, n: GN, diameterM: 29.8, heightM: 29, columns: NC }; });

  /* ============ UPDATE ============ */
  let lastDay = -1, gs = 0;
  function update(t, dt) {
    tt = t; if (toastEl && t > toastT) toastEl.style.opacity = '0';
    const day = fx.env && fx.env.state ? fx.env.state.day : 1; if (Math.abs(day - lastDay) > 0.02) { lastDay = day; const night = Math.max(0, Math.min(1, (0.55 - day) / 0.35)), k = 1 - 0.62 * night; for (const mt of shaded) mt.color.setScalar(k); }
    const W = window.__world, P = W && W.player; if (!P) return;
    if (t > gs && gs < 40) { gs = gs ? gs + 15 : t + 4; const g = groundAt(SEA.e, SEA.n); for (const [o, dy] of gnd) o.position.y = g + dy; }
    const e = P.pos.x, n = -P.pos.z, foot = P.pos.y - 1.7;
    const [lx, lz] = W2L(e, n); let inRoom = foot > D0 - 1.5 && lx * lx + lz * lz < 12 * 12;
    /* fast steps can carry the player through the window band and drop them to the deck before the clamp runs: put them back */
    if (inRoom) lastIn = { x: P.pos.x, z: P.pos.z }; else if (lastIn && tt - cool > 0.3 && lx * lx + lz * lz < 22 * 22 && foot > 5 && foot < D0 - 1.5) { P.pos.x = lastIn.x; P.pos.z = lastIn.z; P.pos.y = FLOOR + 1.7; inRoom = true; } else if (!inRoom) lastIn = null;
    if (inRoom) {
      /* window band collision: keep inside the octagon (apothem minus body radius) */
      const r = Math.hypot(lx, lz); if (r > 0.01) { const ang = Math.atan2(lz, lx); let rel = ((ang - R8) % (Math.PI / 4) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8; const lim = (APO - 0.42) / Math.cos(rel); if (r > lim) { const k = lim / r; const w = L2W(lx * k, lz * k), p = warp(w[0], w[1]); P.pos.x = p.x; P.pos.z = p.z; } }
      /* furniture collision */
      const [cx2, cz2] = W2L(P.pos.x, -P.pos.z);
      for (const [fx0, fz0, fr] of furn) { const dx = cx2 - fx0, dz = cz2 - fz0, d = Math.hypot(dx, dz), rr = fr + 0.38; if (d < rr && d > 1e-4) { const k = rr / d; const w = L2W(fx0 + dx * k, fz0 + dz * k), p = warp(w[0], w[1]); P.pos.x = p.x; P.pos.z = p.z; } }
      if (foot < FLOOR + 0.35 && foot > FLOOR - 1.0) P.pos.y = FLOOR + 1.7; }
    /* portals: instant on stepping on (armed only after leaving, so arriving never bounces) */
    for (const pd of PORTALS) { const d = Math.hypot(e - pd.e, n - pd.n); const hok = pd.kind === 'ret' ? inRoom : (pd.to === 'room-sea' ? foot < 3 : foot > 7.5 && foot < 11);
      if (d < 1.15 && hok) { if (armed[pd.to] !== false && t > cool) { armed[pd.to] = false; go(pd.to, P); break; } } else if (d > 1.6) armed[pd.to] = true; }
  }
  info.S = S; info.dbg = { L2W, W2L, SEA, DECKP, RET_DECK, RET_SEA, FLOOR };
  console.info('[IE] v152 ready', info);
  return { info, update };
}
