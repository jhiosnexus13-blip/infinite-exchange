/* v155: Joe's v154 review (preview only). Kill switch IE_V155=false (also restores the v154 wing, long wall, 3 bollards and the v109 Beatty skins).
   1. Beatty Close: the tall L-shaped brick wall was two misplaced v109 facade skins (beatty-flats-front at n 2348, beatty-flats-gable at e -162),
      hidden in world-v109-facades.js. The brick material itself is untouched.
   2. Community centre back on its OSM footprint (v154 west wing, long wall and 3 bollards skipped). The area west of it, e -111.5..-95, is grass.
   3. Low curved red-brick wall with brick coping, 1.1 m, around the small paved bay south of the centre's east half (satellite), about e -99..-84.
   4. Two low pale concrete bollards on the alley just west of the parked white van, west of the centre (estimated from the satellite).
   5. Bungalows: v154 row south of the centre kept; second row = the existing north-side Beatty Close bungalows facing the flats. */
export function initV155({ T, S, warp, fx }) {
  const info = { built: [], errs: [] }; fx.v155Info = info; window.__fx155 = info;
  if (window.IE_V155 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v155 ' + k, e); info.errs.push(k + ': ' + e); } };
  const Ld = new T.Vector3(0.45, 0.75, 0.35).normalize();
  const P = [], Cc = [], col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const W = v => { const p = warp(v[0], v[1]); return [p.x, v[2], p.z]; };
  const tri = (A, B, C, hex) => { col.setHex(hex); const q = [W(A), W(B), W(C)]; a.set(...q[0]); b.set(...q[1]); c.set(...q[2]); const nn = b.sub(a).cross(c.sub(a)).normalize(); const f = 0.62 + 0.38 * Math.abs(nn.dot(Ld));
    for (const v of q) { P.push(v[0], v[1], v[2]); Cc.push(col.r * f, col.g * f, col.b * f); } };
  const quad = (A, B, C, D, hex) => { tri(A, B, C, hex); tri(A, C, D, hex); };
  const grp = new T.Group(); grp.name = 'v155'; S.add(grp);
  const flat = (e0, n0, e1, n1, y, hex) => quad([e0, n0, y], [e1, n0, y], [e1, n1, y], [e0, n1, y], hex);
  const BRK = 0x8f4630, COPE = 0x9c5540;

  /* wall segment between two ground points */
  function seg(ax, ay, bx, by, th, h, hex) {
    const L = Math.hypot(bx - ax, by - ay); if (L < 0.05) return; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy * th / 2, ny = ux * th / 2;
    const a0 = [ax + nx, ay + ny], a1 = [ax - nx, ay - ny], b0 = [bx + nx, by + ny], b1 = [bx - nx, by - ny];
    quad([...a0, 0], [...b0, 0], [...b0, h], [...a0, h], hex); quad([...b1, 0], [...a1, 0], [...a1, h], [...b1, h], hex);
    quad([...a0, h], [...b0, h], [...b1, h], [...a1, h], COPE);
    quad([...a1, 0], [...a0, 0], [...a0, h], [...a1, h], hex); quad([...b0, 0], [...b1, 0], [...b1, h], [...b0, h], hex);
    if (fx.addSolid) fx.addSolid([[a0[0] - nx, a0[1] - ny], [b0[0] - nx, b0[1] - ny], [b1[0] + nx, b1[1] + ny], [a1[0] + nx, a1[1] + ny]], -9, h + 0.2);
  }

  if (window.IE_V156 === false) run('grass-west-of-centre', () => { flat(-111.5, 2403, -95.3, 2411, 0.03, 0x4f7d3a); flat(-111.5, 2411, -95.3, 2412.2, 0.03, 0x4f7d3a); });

  if (window.IE_V156 === false) run('low-curved-wall', () => {
    /* bay: paved, south of the centre, e -99..-84, n 2396.5..2402.6; wall curves along its south edge and turns up at both ends */
    flat(-99, 2396.5, -84, 2402.8, 0.035, 0x8f8f8a);
    const pts = [[-99.2, 2402.4], [-99.2, 2399.0], [-98.4, 2397.6], [-96.5, 2396.8], [-91.5, 2396.6], [-86.5, 2396.8], [-84.6, 2397.6], [-83.8, 2399.0], [-83.8, 2402.4]];
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.24, 1.1, BRK);
    info.wallPts = pts;
  });

  if (window.IE_V156 === false) run('bollards', () => {
    const B = [[-119.9, 2405.6], [-120.5, 2404.2]]; info.bollards = B;
    for (const [e, n] of B) {
      const r = 0.16, N = 10, pts = [...Array(N)].map((_, i) => [e + Math.cos(i / N * 6.2832) * r, n + Math.sin(i / N * 6.2832) * r]);
      for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], 0.6], [p[0], p[1], 0.6], 0xd6d4cc); }
      for (let i = 1; i + 1 < N; i++) tri([pts[0][0], pts[0][1], 0.6], [pts[i][0], pts[i][1], 0.6], [pts[i + 1][0], pts[i + 1][1], 0.6], 0xe2e0d8);
    }
  });

  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3));
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); mesh.name = 'v155-mesh'; grp.add(mesh);
  return { info, update() {} };
}
