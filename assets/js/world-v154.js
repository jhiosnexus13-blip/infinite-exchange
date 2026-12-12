/* v154: Joe's v153 review (preview only).
   1. Bollards: the v153 pair flanking a guessed gate behind 23 is removed (world-v153.js, IE_V154 gate). The one mapped bollard near the
      back of 23 / community centre is OSM node 9066153701 at e -117.14, n 2405.3, on the service alley 231810662 beside the west end of the
      centre. Placed there: 3 dark steel posts, 0.9 m, 1.0 m apart along the alley (count/spacing/colour are a best estimate; the satellite
      cannot separate single posts).
   2. Community centre west wing: Google satellite shows the centre running west to about e -111.5, where the alley passes (OSM footprint only
      covers e -95..-83). Extension e -111.5..-95, n 2403..2411, same brick and pitched roof. The OOPS! tag and grated window are moved from the
      old west wall (e -95, now inside) onto the new west wall.
   3. Wall joining the community centre: brick wall, 1.2 m, along the north side of the elderly bungalow plot, from the new west corner of the
      centre (e -111.5, n 2403) east to e -71, about 1.3 m south of the centre's south wall (pale line in the satellite).
   4. Bungalow plot south of the centre (not in OSM): long single-storey row e -124.5..-81.5 (west end trimmed clear of the alley (v155: -122.0)), n 2384.5..2394.5 from satellite proportions,
      pitched roof, low front walls and gardens to the south. No labels, no numbers.
   5. Beatty Close: the v153 Sturdee rear boundary (17 brick segments, n 2471 down to 2368) is the long brick wall; v153 now draws it as
      brown close-board timber, as in the Street View. */
export function initV154({ T, S, warp, fx }) {
  const info = { built: [], errs: [] }; fx.v154Info = info; window.__fx154 = info;
  if (window.IE_V154 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v154 ' + k, e); info.errs.push(k + ': ' + e); } };
  const Ld = new T.Vector3(0.45, 0.75, 0.35).normalize();
  const mat = () => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  function Merge() {
    const P = [], Cc = [], col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    const W = v => { const p = warp(v[0], v[1]); return [p.x, v[2], p.z]; };
    const tri = (A, B, C, hex) => { col.setHex(hex); const q = [W(A), W(B), W(C)]; a.set(...q[0]); b.set(...q[1]); c.set(...q[2]); const nn = b.sub(a).cross(c.sub(a)).normalize(); const f = 0.62 + 0.38 * Math.abs(nn.dot(Ld));
      for (const v of q) { P.push(v[0], v[1], v[2]); Cc.push(col.r * f, col.g * f, col.b * f); } };
    const quad = (A, B, C, D, hex) => { tri(A, B, C, hex); tri(A, C, D, hex); };
    return { tri, quad, build() { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); return new T.Mesh(g, mat()); } };
  }
  const grp = new T.Group(); grp.name = 'v154'; S.add(grp);
  const m = Merge();
  const solidBox = (e0, n0, e1, n1, h) => { if (fx.addSolid) fx.addSolid([[e0, n0], [e1, n0], [e1, n1], [e0, n1]], -9, h); };
  /* axis-aligned box e0..e1, n0..n1, y0..y1 */
  function box(e0, n0, e1, n1, y0, y1, hex, top) {
    const A = [e0, n0], B = [e1, n0], C = [e1, n1], D = [e0, n1];
    m.quad([A[0], A[1], y0], [B[0], B[1], y0], [B[0], B[1], y1], [A[0], A[1], y1], hex);
    m.quad([C[0], C[1], y0], [D[0], D[1], y0], [D[0], D[1], y1], [C[0], C[1], y1], hex);
    m.quad([B[0], B[1], y0], [C[0], C[1], y0], [C[0], C[1], y1], [B[0], B[1], y1], hex);
    m.quad([D[0], D[1], y0], [A[0], A[1], y0], [A[0], A[1], y1], [D[0], D[1], y1], hex);
    m.quad([A[0], A[1], y1], [B[0], B[1], y1], [C[0], C[1], y1], [D[0], D[1], y1], top == null ? hex : top);
  }
  /* pitched roof, ridge along E-W */
  function roofEW(e0, n0, e1, n1, ye, hr, hex, gable) {
    const nm = (n0 + n1) / 2;
    m.quad([e0, n0, ye], [e1, n0, ye], [e1, nm, ye + hr], [e0, nm, ye + hr], hex);
    m.quad([e0, n1, ye], [e1, n1, ye], [e1, nm, ye + hr], [e0, nm, ye + hr], hex);
    m.tri([e0, n0, ye], [e0, n1, ye], [e0, nm, ye + hr], gable); m.tri([e1, n0, ye], [e1, n1, ye], [e1, nm, ye + hr], gable);
  }
  const flat = (e0, n0, e1, n1, y, hex) => m.quad([e0, n0, y], [e1, n0, y], [e1, n1, y], [e0, n1, y], hex);

  const BRICK = 0x9a3f2a, ROOFC = 0x6a5344, GRASS = 0x4d7c39, PATH = 0x9a9a94, CONC = 0xa8a49c;

  if (window.IE_V155 === false) run('centre-west-wing', () => {
    box(-111.5, 2403, -95.02, 2411, 0, 3.2, BRICK, 0x8a3824);
    roofEW(-111.4, 2402.6, -95.0, 2411.4, 3.2, 2.4, ROOFC, BRICK);
    solidBox(-111.5, 2403, -95, 2411, 6);
  });

  if (window.IE_V155 === false) run('tags-moved', () => {
    /* cover the old OOPS! / grated window on the old west wall e -95 (it now sits inside the wing, but hide anything poking through) */
    const S0 = window.__fx152 && window.__fx152.S ? window.__fx152.S : S; let hidden = 0;
    S0.traverse(o => { if (!o.isMesh) return; const p = o.position; const wp = warp(-95, 2405.6);
      const d = Math.hypot(p.x - wp.x, p.z - wp.z);
      if (d < 2.2 && p.y > 0.5 && p.y < 3.2 && ((o.geometry && o.geometry.parameters && (Math.abs((o.geometry.parameters.width || 0) - 3.2) < 0.01 && Math.abs((o.geometry.parameters.height || 0) - 3.2) < 0.01)) || (o.geometry && o.geometry.parameters && (o.geometry.parameters.width || 9) < 1.5 && (o.geometry.parameters.depth || 9) < 0.2))) { o.visible = false; hidden++; } });
    info.hiddenOld = hidden;
    /* grated window + OOPS! on the new west wall */
    box(-111.09, 2404.9, -111.01, 2406.3, 1.15, 2.25, 0x1a2832);
    for (const dy of [-0.35, 0, 0.35]) box(-111.13, 2404.92, -111.09, 2406.28, 1.7 + dy - 0.02, 1.7 + dy + 0.02, 0x4a4a4e);
    for (const dn of [-0.45, 0, 0.45]) box(-111.13, 2405.6 + dn - 0.02, -111.09, 2405.6 + dn + 0.02, 1.17, 2.23, 0x4a4a4e);
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
    g.font = 'bold 92px Impact,Arial Black,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#f4f4f0'; g.strokeStyle = '#d8d8d4'; g.lineWidth = 2; g.fillText('OOPS!', 40, 300); g.strokeText('OOPS!', 40, 300);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const pl = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true }));
    const p = warp(-111.15, 2405.6); pl.position.set(p.x, 1.15, p.z); pl.rotation.y = -Math.PI / 2; pl.name = 'v154-oops'; grp.add(pl);
  });

  if (window.IE_V155 === false) run('wall', () => {
    /* brick wall in front of the bungalow plot, joining the centre's new south-west corner */
    const n0 = 2401.5, n1 = 2401.72;
    box(-111.5, n0, -71, n1, 0, 1.2, 0x8f4630, CONC);
    box(-111.62, n0 - 0.06, -111.3, n1 + 0.06, 0, 1.32, 0x8a4230, CONC);
    solidBox(-111.7, n0 - 0.1, -71, n1 + 0.1, 1.4);
    /* strip between the wall and the centre: paving */
    flat(-111.5, n1, -71, 2402.98, 0.04, PATH);
  });

  if (window.IE_V156 === false) run('bungalows', () => { /* v156: rebuilt on satellite footprints in world-v156.js */
    const e0 = -122.0, e1 = -81.5, s = 2384.5, nth = 2394.5, H = 2.6;
    box(e0, s, e1, nth, 0, H, 0xb0794f, 0xa06e48);
    roofEW(e0 - 0.3, s - 0.3, e1 + 0.3, nth + 0.3, H, 1.9, 0x7a4a3a, 0xb0794f);
    solidBox(e0, s, e1, nth, 5);
    /* 6 units: doors and windows on the south (garden) side */
    const W = (e1 - e0) / 6;
    for (let i = 0; i < 6; i++) { const a = e0 + i * W;
      box(a + 1.0, s - 0.06, a + 1.9, s - 0.01, 0, 2.05, 0x3d4a3a);
      box(a + 2.6, s - 0.06, a + 4.2, s - 0.01, 0.9, 2.0, 0xdfe8f0);
      box(a + 5.0, s - 0.06, a + 6.3, s - 0.01, 0.9, 2.0, 0xdfe8f0);
      box(a + 2.4, nth + 0.01, a + 4.0, nth + 0.06, 1.0, 2.0, 0xdfe8f0);
      if (i) box(a - 0.12, s + 1, a + 0.12, s + 1.2, H, H + 1.4, BRICK); /* party chimney bases */
    }
    /* plot: gardens south, low front walls between units, shared lawn strip north up to the wall */
    flat(e0 - 1.5, 2374.5, e1 + 1.5, s - 0.01, 0.035, GRASS);
    flat(e0 - 1.5, nth + 0.01, -111.3, 2401.5, 0.03, PATH);
    for (let i = 1; i < 6; i++) { const a = e0 + i * W; box(a - 0.06, 2375.5, a + 0.06, s - 0.2, 0, 0.9, 0x7a5a38); }
    box(e0 - 1.5, 2374.4, e1 + 1.5, 2374.6, 0, 1.0, 0x7a5a38);
  });

  if (window.IE_V155 === false) run('bollards', () => {
    const B = [-117.14, 2405.3];
    /* alley direction at the node: from (-106.63,2424.64) to (-118.41,2402.95) */
    const ux = (-118.41 + 106.63) / 24.67, uy = (2402.95 - 2424.64) / 24.67;
    info.bollards = [];
    for (const k of [-1, 0, 1]) {
      const e = B[0] + ux * k, n = B[1] + uy * k; info.bollards.push([+e.toFixed(2), +n.toFixed(2)]);
      const r = 0.075, N = 8, pts = [...Array(N)].map((_, i) => [e + Math.cos(i / N * 6.2832) * r, n + Math.sin(i / N * 6.2832) * r]);
      for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N];
        m.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 0.78], [a[0], a[1], 0.78], 0x2b2d30);
        m.quad([a[0], a[1], 0.78], [b[0], b[1], 0.78], [b[0], b[1], 0.9], [a[0], a[1], 0.9], 0xe8e8e4); }
      m.quad([pts[0][0], pts[0][1], 0.9], [pts[2][0], pts[2][1], 0.9], [pts[4][0], pts[4][1], 0.9], [pts[6][0], pts[6][1], 0.9], 0x2b2d30);
    }
    info.bollardNote = 'no collision (alley stays walkable)';
  });

  const mesh = m.build(); if (mesh) { mesh.name = 'v154-mesh'; grp.add(mesh); }
  return { info, update() {} };
}
