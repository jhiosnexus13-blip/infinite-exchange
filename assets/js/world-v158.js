/* v158 (13 Dec 2026, preview only). Viewpoint room:
   - window panes opaque from inside only (street side of the tower unchanged)
   - the frame outside those panes (blue mullions, cream sill, head rail, white surround)
     is opaque from inside only
   Keeps the v152 interior: gold carpet, round tables, wooden-armed chairs, portals.
   IE_V158=false leaves the v152 see-through panes (opacity 0.1).
   Does not touch Newtown, the airstrip, the pier, or the gasholder. */
export function initV158({ T, S, warp }) {
  const info = { applied: false, frame: false, misses: 0 }; window.__fx158 = info;
  if (window.IE_V158 === false) { info.off = true; return { info, update() {} }; }
  const BLUE = 0x2f6db3, BLUEF = 0x2b6fb5, CREAM = 0xe8dfc8, WHITE = 0xf3f1ea;
  function applyGlass() {
    if (info.applied) return;
    const g = S.getObjectByName('v152-glazing');
    if (!g) { info.misses++; return; }
    const prev = g.material;
    /* panes are wound with the normal pointing out of the room, so BackSide is the inside face only */
    g.material = new T.MeshBasicMaterial({ color: BLUE, side: T.BackSide, fog: false });
    g.renderOrder = 1;
    if (prev && prev.dispose) prev.dispose();
    info.applied = true;
  }
  function buildFrame() {
    if (info.frame || !warp) return;
    if (!S.getObjectByName('v152-room')) return;
    const C = { e: -23.5, n: 110.5 }, ROT = -5 * Math.PI / 180, cR = Math.cos(ROT), sR = Math.sin(ROT);
    const L2W = (x, z) => [C.e + x * cR + z * sR, C.n + x * sR - z * cR];
    const W = (x, z, y) => { const [e, n] = L2W(x, z); const p = warp(e, n); return [p.x, y, p.z]; };
    const D0 = 36.2, D1 = 41.0, DR = 9.4, R8 = Math.PI / 8;
    const FLOOR = D0 + 0.08, CEIL = D1 - 0.06;
    const APO = 8.9 * Math.cos(Math.PI / 8);
    const P = [], Cc = [], col = new T.Color();
    const tri = (a, b, c, hex) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const mid = W(0, 0, (a[1] + b[1] + c[1]) / 3);
      const inward = (mid[0] - a[0]) * nx + (mid[1] - a[1]) * ny + (mid[2] - a[2]) * nz;
      const pts = inward > 0 ? [a, b, c] : [a, c, b];
      col.setHex(hex);
      for (const p of pts) { P.push(p[0], p[1], p[2]); Cc.push(col.r, col.g, col.b); }
    };
    const quad = (a, b, c, d, hex) => { tri(a, b, c, hex); tri(a, c, d, hex); };
    const face = (nx, nz, u0, u1, y0, y1, d, hex) => {
      const tx = -nz, tz = nx;
      const q = (u, y) => W(nx * (APO - d) + tx * u, nz * (APO - d) + tz * u, y);
      quad(q(u0, y0), q(u1, y0), q(u1, y1), q(u0, y1), hex);
    };
    /* white surround, mullions and transom — a few centimetres inside the panes, room side only */
    const SK = FLOOR + 0.55, WT = FLOOR + 3.95, d = 0.06;
    for (let i = 0; i < 8; i++) {
      const tm = R8 + (i + 0.5) / 8 * Math.PI * 2, nx = Math.cos(tm), nz = Math.sin(tm);
      const half = APO * Math.tan(Math.PI / 8), NP = 3, pw = (2 * half) / NP;
      face(nx, nz, -half, half, FLOOR, SK, d, 0x6e1f24);
      face(nx, nz, -half, half, WT, CEIL, d, CREAM);
      face(nx, nz, -half, -half + 0.22, SK, WT, d, WHITE);
      face(nx, nz, half - 0.22, half, SK, WT, d, WHITE);
      face(nx, nz, -half, half, SK, SK + 0.12, d, WHITE);
      face(nx, nz, -half, half, WT - 0.12, WT, d, WHITE);
      for (let k = 1; k < NP; k++) { const u = -half + k * pw; face(nx, nz, u - 0.07, u + 0.07, SK, WT, d, WHITE); }
      const mid = SK + (WT - SK) * 0.62; face(nx, nz, -half, half, mid - 0.06, mid + 0.06, d, WHITE);
      /* blue outer mullions, on their room-facing side, just outside the white frame */
      const rIn = DR * Math.cos(Math.PI / 8) - 0.04;
      const bar = (x, z, w, y0, y1, hex) => {
        const ang = Math.atan2(z, x), tx = -Math.sin(ang), tz = Math.cos(ang);
        const sc = rIn / Math.hypot(x, z);
        const cx = x * sc, cz = z * sc;
        quad(W(cx - tx * w, cz - tz * w, y0), W(cx + tx * w, cz + tz * w, y0), W(cx + tx * w, cz + tz * w, y1), W(cx - tx * w, cz - tz * w, y1), hex);
      };
      const t = R8 + i / 8 * Math.PI * 2;
      bar(Math.cos(t) * (DR + 0.08), Math.sin(t) * (DR + 0.08), 0.32, D0 + 0.85, D1 - 0.02, BLUEF);
      for (const f of [-1 / 6, 1 / 6]) {
        const tt = tm + f * Math.PI / 4, rr = DR * Math.cos(Math.PI / 8) + 0.06;
        const mx = Math.cos(tt) * rr / Math.cos(f * Math.PI / 4), mz = Math.sin(tt) * rr / Math.cos(f * Math.PI / 4);
        bar(mx, mz, 0.16, D0 + 0.9, D1 - 0.05, BLUEF);
      }
    }
    /* cream sill and blue head, room-facing only, across each outer face */
    for (let i = 0; i < 8; i++) {
      const tm = R8 + (i + 0.5) / 8 * Math.PI * 2, nx = Math.cos(tm), nz = Math.sin(tm);
      const tx = -nz, tz = nx, half = (DR + 0.2) * Math.tan(Math.PI / 8), r = DR * Math.cos(Math.PI / 8) - 0.02;
      const q = (u, y) => W(nx * r + tx * u, nz * r + tz * u, y);
      quad(q(-half, D0), q(half, D0), q(half, D0 + 0.9), q(-half, D0 + 0.9), CREAM);
      quad(q(-half, D1 - 0.35), q(half, D1 - 0.35), q(half, D1), q(-half, D1), BLUEF);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3));
    g.computeBoundingSphere();
    const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.FrontSide, fog: false }));
    mesh.name = 'v158-inner-frame'; mesh.renderOrder = 2;
    S.add(mesh);
    info.frame = true;
  }
  return { info, update() { applyGlass(); buildFrame(); } };
}
