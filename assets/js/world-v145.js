/* v145 — Seatrax Christmas tree (preview only). IE_V145=false is the kill switch; IE_V145_SEATRAX=false drops just this landmark.
   Seatrax UK yard, Portland Wharf, Southtown Road, Great Yarmouth (NR31 0JJ), west (Southtown/Gorleston) bank of the River Yare, south of Haven Bridge.
   Real-life facts used: a crane at the Seatrax yard has six lit strings hung from the jib that fan out to the ground, star on top (Great Yarmouth Mercury, Dec).
   UNCERTAIN: the exact spot. The OSM water in yarmouth-geo.json puts the west bank at e≈-719 near n≈-457 (world metres from origin 52.6035N 1.7365E);
   the tree is centred ~23 m inland of that bank (e=-742, n=-457). Nominatim only gives the postcode centroid (52.6010N 1.7235E ≈ e-880 n-271). Nudge SITE below if Joe knows better.
   Anchors "on pipes" and the lorries/portacabin are from Joe's photo (pipes on the ground, crane, trailers); lorry/cab colours are generic, not Seatrax livery.
   Seasonal: tree lights + star + glows show 1 Dec - 31 Jan (visitor's local date, months 12 and 1). Outside that the crane, lorries, pipes and cabin stay as an ordinary yard.
   Overrides: window.IE_V145_XMAS = true|false, or ?xmas=1 / ?xmas=0 in the URL (for previews out of season). Everything is plain meshes / Points / basic materials, no sprites,
   no HDR or shadow dependence, so it renders in Neon, Realistic and every other graphics layer. One merged lit mesh + one merged emissive mesh + a few Points. */
export function initV145({ T, S, warp, fx, LITE, LOW }) {
  const info = { built: [], errs: [], xmas: false, site: null }; fx.v145Info = info; window.__fx145 = info;
  if (window.IE_V145 === false || window.IE_V145_SEATRAX === false) { info.off = true; return { info, update() {} }; }
  const SITE = { e: -742, n: -457 }; info.site = { e: SITE.e, n: SITE.n, lat: 52.6035 + SITE.n / 110540, lon: 1.7365 + SITE.e / (Math.cos(52.6035 * Math.PI / 180) * 111320), uncertain: true };
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v145 ' + k, e); info.errs.push(k + ': ' + e); } };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  /* merged vertex-coloured mesh builder (boxes, bars, prisms, quads) */
  function Merge() { const P = [], C = [], col = new T.Color();
    const tri = (a, b, c, hex) => { col.setHex(hex); for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); C.push(col.r, col.g, col.b); } };
    const quad = (a, b, c, d, hex) => { tri(a, b, c, hex); tri(a, c, d, hex); };
    const boxA = (c, ux, uy, uz, hx, hy, hz, hex) => { const p = (sx, sy, sz) => [c[0] + ux[0] * hx * sx + uy[0] * hy * sy + uz[0] * hz * sz, c[1] + ux[1] * hx * sx + uy[1] * hy * sy + uz[1] * hz * sz, c[2] + ux[2] * hx * sx + uy[2] * hy * sy + uz[2] * hz * sz];
      const v = [p(-1, -1, -1), p(1, -1, -1), p(1, 1, -1), p(-1, 1, -1), p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)];
      for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]) quad(v[f[0]], v[f[1]], v[f[2]], v[f[3]], hex); };
    const bar = (a, b, w, hex) => { const d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]); if (L < 1e-3) return; const dn = mul(d, 1 / L), h = Math.abs(dn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], ux = nrm(cross(dn, h)), uz = cross(dn, ux);
      boxA(lerp(a, b, 0.5), ux, dn, uz, w / 2, L / 2, w / 2, hex); };
    const prism = (a, b, r, seg, hex, capHex) => { const d = sub(b, a), dn = nrm(d), h = Math.abs(dn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], ux = nrm(cross(dn, h)), uz = cross(dn, ux), ra = [], rb = [];
      for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2, o = add(mul(ux, Math.cos(t) * r), mul(uz, Math.sin(t) * r)); ra.push(add(a, o)); rb.push(add(b, o)); }
      for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; quad(ra[i], ra[j], rb[j], rb[i], hex); tri(a, ra[j], ra[i], capHex ?? hex); tri(b, rb[i], rb[j], capHex ?? hex); } };
    const box = (F, x, y, z, sx, sy, sz, hex) => { const o = F(x, y, z), ux = sub(F(x + 1, y, z), o), uy = [0, 1, 0], uz = sub(F(x, y, z + 1), o); boxA(o, ux, uy, uz, sx / 2, sy / 2, sz / 2, hex); }; /* F is a Y-rotation + translate: axes come from its unit steps */
    return { tri, quad, bar, prism, box, boxA, count: () => P.length / 9, build(mat) { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.matrixAutoUpdate = true; return m; } }; }
  const F0 = (ox, oz, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return (x, y, z) => [x * c + z * s + ox, y, -x * s + z * c + oz]; };
  const root = new T.Group(); root.name = 'v145-seatrax'; root.position.set(SITE.e, 0, -SITE.n); S.add(root);
  const xmasG = new T.Group(); xmasG.name = 'v145-xmas'; root.add(xmasG);
  const solid = pts => { if (fx.addSolid) fx.addSolid(pts.map(([x, z]) => [SITE.e + x, SITE.n - z])); };
  const rectSolid = (F, x0, x1, z0, z1) => solid([F(x0, 0, z0), F(x1, 0, z0), F(x1, 0, z1), F(x0, 0, z1)].map(p => [p[0], p[2]]));
  const Y = 0xe3b10a, YD = 0xc99700, GRN = 0x2f9e4a, DK = 0x2a2c2e, GREY = 0x6d7176, STEEL = 0x56636f, RUST = 0xb4601c, WHITE = 0xeeeeea, GLASS = 0x172431, TYRE = 0x141414;
  const lit = new Merge(), glow = new Merge(); /* lit: Lambert; glow: Basic (emissive look, season-gated) */
  const TIP = [0, 41.2, 0]; /* v148: Joe's photo - the light cone is very narrow (base spread ~1/4-1/3 of its height), tree ~4-5x the 3-4 storey terraces across the river. Star ~43 m = ESTIMATE from the photo (was ~30 m). */ /* v147: star top ~30 m. Mercury (Dec 2025): 'believed to be among the tallest artificial trees in the UK', vs Cheshire Oaks ~27 m (90 ft) and Liverpool ONE 30 m; no published Seatrax figure, so this is an ESTIMATE (tree about 27-30 m to the star) */
  /* ---------------- 1. crane ---------------- */
  run('crane', () => {
    const base = [-5.2, 0, -3.9], fwd = nrm([TIP[0] - base[0], 0, TIP[2] - base[2]]), ry = Math.atan2(-fwd[2], fwd[0]), F = F0(base[0], base[2], ry);
    /* crawler tracks + carbody */
    for (const z of [-2.15, 2.15]) { lit.box(F, 0, 0.75, z, 8.4, 1.5, 1.5, DK); lit.box(F, 0, 1.52, z, 8.0, 0.08, 1.38, 0x3b3d40); for (const x of [-3.5, 3.5]) lit.prism(F(x, 0.75, z - 0.77), F(x, 0.75, z + 0.77), 0.78, 10, 0x1d1e20, 0x55575a); }
    lit.box(F, 0, 1.75, 0, 5.4, 0.7, 3.0, GREY);
    /* slewing house, engine hood, counterweight */
    lit.box(F, -0.4, 3.35, 0, 5.8, 2.0, 3.3, Y); lit.box(F, -0.4, 4.45, 0, 5.8, 0.2, 3.4, YD); lit.box(F, -1.2, 4.8, -0.6, 2.6, 0.8, 1.6, Y);
    lit.box(F, -3.9, 3.0, 0, 2.2, 2.2, 3.1, 0x3a3c3f); lit.box(F, -3.9, 4.2, 0, 2.2, 0.25, 3.1, 0x4a4c50);
    for (let i = 0; i < 4; i++) lit.box(F, -0.4 + (i - 1.5) * 0.9, 3.4, -1.68, 0.6, 1.0, 0.06, GRN); /* green vent panel */
    lit.box(F, 1.1, 4.5, -0.2, 0.7, 0.9, 0.7, DK); /* exhaust stack */
    /* cab (front, left) with glass, wipers, roof lamp */
    lit.box(F, 2.0, 4.35, 1.1, 1.9, 1.9, 1.5, Y); lit.box(F, 2.98, 4.55, 1.1, 0.06, 1.2, 1.2, GLASS); lit.box(F, 2.0, 4.55, 1.86, 1.4, 1.2, 0.06, GLASS); lit.box(F, 2.0, 5.38, 1.1, 2.1, 0.12, 1.7, YD);
    glow.box(F, 2.0, 5.55, 1.1, 0.3, 0.16, 0.5, 0xfff0b0); /* roof beacon (always on, dim) */
    /* boom pivot + A-frame gantry + pendants */
    const piv = F(1.7, 3.9, 0), apex = F(-0.7, 10.8, 0), back = F(-4.2, 4.3, 0);
    for (const z of [-0.95, 0.95]) lit.bar(F(-1.7, 4.6, z), apex, 0.22, Y);
    lit.bar(F(-1.7, 4.6, -0.95), F(-1.7, 4.6, 0.95), 0.16, YD); lit.bar(F(-1.15, 7.8, -0.5), F(-1.15, 7.8, 0.5), 0.12, YD);
    lit.bar(apex, TIP, 0.08, 0x202020); lit.bar(apex, back, 0.08, 0x202020); lit.bar(apex, lerp(piv, TIP, 0.55), 0.05, 0x202020);
    /* lattice boom: yellow chords, green bracing */
    const N = 15, d = nrm(sub(TIP, piv)), side = nrm(cross(d, [0, 1, 0])), up = cross(side, d), st = [];
    for (let i = 0; i <= N; i++) { const t = i / N, c = lerp(piv, TIP, t), w = 0.95 - 0.68 * t, cs = []; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) cs.push(add(c, add(mul(side, a * w), mul(up, b * w)))); st.push(cs); }
    for (let i = 0; i <= N; i++) { for (let k = 0; k < 4; k++) { lit.bar(st[i][k], st[i][(k + 1) % 4], 0.07, GRN); if (i < N) { lit.bar(st[i][k], st[i + 1][k], 0.13, Y); lit.bar(st[i][k], st[i + 1][(k + (i % 2 ? 3 : 1)) % 4], 0.06, GRN); } } }
    /* boom foot + tip sheave block + short star mast */
    lit.box(F, 1.7, 3.9, 0, 0.9, 0.9, 1.9, DK); lit.bar(TIP, add(TIP, [0, 0.9, 0]), 0.16, Y);
    lit.boxA(add(TIP, [0, -0.1, 0]), side, [0, 1, 0], up, 0.45, 0.22, 0.45, DK);
    rectSolid(F, -5, 4.2, -3.2, 3.2);
    info.crane = { base: [SITE.e + base[0], SITE.n - base[2]], tipH: TIP[1], boomLen: Math.round(Math.hypot(...sub(TIP, piv))) };
  });
  /* ---------------- 2. anchor pipes, ballast, long pipe stack ---------------- */
  const ANCH = []; /* 6 anchors, 60 deg apart, offset so none sits on the crane side */
  run('pipes', () => {
    const R = 6.0, a0 /* v148: tight anchor ring, base spread ~12 m vs ~41 m cone height (~0.29) */ = Math.atan2(-7.2, -9.5) + Math.PI / 6;
    for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3, x = Math.cos(a) * R, z = Math.sin(a) * R, tx = -Math.sin(a), tz = Math.cos(a);
      lit.box(F0(x, z, -Math.atan2(tz, tx)), 0, 0.12, 0, 6.4, 0.24, 2.0, 0xa9a69d); /* ballast block */
      const p0 = [x - tx * 2.6, 0.95, z - tz * 2.6], p1 = [x + tx * 2.6, 0.95, z + tz * 2.6]; lit.prism(p0, p1, 0.72, 12, k % 2 ? STEEL : 0x3f5f7a, RUST);
      lit.bar([x - tx * 1.6, 0.25, z - tz * 1.6], [x - tx * 1.6, 1.0, z - tz * 1.6], 0.08, 0x1b1b1b); lit.bar([x + tx * 1.6, 0.25, z + tz * 1.6], [x + tx * 1.6, 1.0, z + tz * 1.6], 0.08, 0x1b1b1b);
      lit.box(F0(x, z, -Math.atan2(tz, tx)), 0, 1.72, 0, 0.5, 0.3, 0.5, Y); /* shackle block the rope clips to */
      ANCH.push([x, 1.95, z]); }
    /* long pipe stack (3-2-1) to the south side, and two loose pipes */
    const S0 = [-4, 0, 13.5];
    [[0, 0.62], [1.3, 0.62], [2.6, 0.62], [0.65, 1.8], [1.95, 1.8], [1.3, 2.98]].forEach(([dx, y], i) => lit.prism([S0[0] - 6.5, y, S0[2] + dx], [S0[0] + 6.5, y, S0[2] + dx], 0.62, 12, i % 2 ? 0x3f5f7a : STEEL, i % 3 ? RUST : 0x8d949b));
    for (const z of [-0.05, 1.35, 2.75]) lit.bar([S0[0] - 5, 0.05, S0[2] + z], [S0[0] - 5, 0.4, S0[2] + z], 0.3, 0x6b4a2b); /* timber dunnage */
    lit.prism([8, 0.55, 12.5], [20, 0.55, 14.2], 0.55, 12, 0x3f5f7a, RUST); lit.prism([9, 0.55, 15.2], [21, 0.55, 16.6], 0.55, 12, STEEL, RUST);
    solid([[-11, 12.2], [3, 12.2], [3, 17.2], [-11, 17.2]]);
  });
  /* ---------------- 3. lorries (flatbed + artic) carrying lattice crane sections, portacabin ---------------- */
  function sectionBars(F, x0, y, z, len, w, h) { const n = Math.max(3, Math.round(len / 1.25)), cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i <= n; i++) { const x = x0 + len * i / n; for (let k = 0; k < 4; k++) { const [a, b] = cs[k], [c, e] = cs[(k + 1) % 4]; lit.bar(F(x, y + h / 2 + b * h / 2, z + a * w / 2), F(x, y + h / 2 + e * h / 2, z + c * w / 2), 0.06, GRN);
        if (i < n) { lit.bar(F(x, y + h / 2 + b * h / 2, z + a * w / 2), F(x + len / n, y + h / 2 + b * h / 2, z + a * w / 2), 0.11, Y); lit.bar(F(x, y + h / 2 + b * h / 2, z + a * w / 2), F(x + len / n, y + h / 2 + (i % 2 ? e : b) * h / 2, z + (i % 2 ? c : a) * w / 2), 0.05, GRN); } } } }
  function wheel(F, x, z, r, wd) { lit.prism(F(x, r, z - wd / 2), F(x, r, z + wd / 2), r, 12, TYRE, 0x2a2a2a); lit.prism(F(x, r, z - wd / 2 - 0.02), F(x, r, z + wd / 2 + 0.02), r * 0.5, 10, 0x9a9da1, 0xb7babd); }
  function cab(F, x, y, h) { lit.box(F, x, y + h / 2, 0, 2.3, h, 2.5, WHITE); lit.box(F, x + 1.16, y + h * 0.66, 0, 0.06, h * 0.38, 2.2, GLASS); lit.box(F, x, y + h * 0.66, 1.26, 1.6, h * 0.34, 0.05, GLASS); lit.box(F, x, y + h * 0.66, -1.26, 1.6, h * 0.34, 0.05, GLASS);
    lit.box(F, x + 1.17, y + 0.5, 0, 0.1, 0.35, 2.4, GRN); lit.box(F, x, y + h + 0.1, 0, 2.2, 0.2, 2.4, 0xd9d9d4); glow.box(F, x + 1.17, y + 0.9, 0.85, 0.08, 0.22, 0.4, 0xfff5d0); glow.box(F, x + 1.17, y + 0.9, -0.85, 0.08, 0.22, 0.4, 0xfff5d0); }
  run('lorries', () => {
    /* A: rigid flatbed, carrying two boom sections side by side */
    { const ry = 0.06, F = F0(-26, 5.5, ry); lit.box(F, -0.3, 0.75, 0, 9.4, 0.3, 1.0, DK); lit.box(F, -0.3, 1.0, 0, 9.6, 0.18, 2.5, 0x7a7770); cab(F, 4.7, 0.9, 2.1); lit.box(F, 4.0, 1.3, 0, 0.18, 1.0, 2.5, 0x5a5a5a);
      for (const x of [4.2, -2.6, -4.2]) { wheel(F, x, 1.2, 0.52, 0.32); wheel(F, x, -1.2, 0.52, 0.32); }
      sectionBars(F, -4.9, 1.1, -0.62, 8.4, 0.9, 0.9); sectionBars(F, -4.9, 1.1, 0.62, 8.4, 0.9, 0.9); for (const x of [-3, 0, 2.6]) lit.box(F, x, 2.05, 0, 0.1, 0.07, 2.5, 0x1b1b1b);
      rectSolid(F, -5.2, 5.9, -1.3, 1.3); }
    /* B: tractor + low-loader trailer with two sections and a track block */
    { const ry = -0.04, F = F0(-18.5, 18.6, ry); lit.box(F, 5.8, 0.85, 0, 5.4, 0.3, 1.0, DK); cab(F, 6.6, 0.95, 2.5); lit.box(F, 4.9, 1.2, 0, 1.2, 0.16, 1.9, 0x3a3a3a);
      for (const x of [7.0, 4.6, 3.4]) { wheel(F, x, 1.2, 0.52, 0.34); wheel(F, x, -1.2, 0.52, 0.34); }
      lit.box(F, -3.2, 1.2, 0, 15.0, 0.22, 2.5, 0x5f636a); lit.box(F, -3.2, 1.0, 0, 15.0, 0.2, 1.2, DK); for (const x of [-7.2, -8.6, -10.0]) { wheel(F, x, 1.2, 0.52, 0.34); wheel(F, x, -1.2, 0.52, 0.34); }
      sectionBars(F, -10.4, 1.35, -0.6, 11.5, 1.0, 1.0); sectionBars(F, -10.4, 1.35, 0.6, 11.5, 1.0, 1.0); lit.box(F, -1.0, 2.2, 0, 3.6, 0.9, 1.5, 0xcaa006); lit.box(F, -1.0, 2.7, 0, 3.6, 0.1, 1.6, DK);
      for (const x of [-9, -5.5, -2.5, 1.5]) lit.box(F, x, 2.35, 0, 0.1, 0.07, 2.5, 0x1b1b1b);
      rectSolid(F, -10.8, 8.2, -1.3, 1.3); }
    /* portacabin (green site office on blocks) */
    { const F = F0(-22.5, -9.6, 0.03); lit.box(F, 0, 0.18, 0, 6.2, 0.26, 2.5, 0x4a4a4a); lit.box(F, 0, 1.6, 0, 6.0, 2.5, 2.5, 0x2e7d4f); lit.box(F, 0, 2.95, 0, 6.3, 0.2, 2.8, 0x23603d);
      lit.box(F, -1.2, 1.2, 1.26, 0.95, 1.9, 0.06, WHITE); lit.box(F, -1.2, 1.2, 1.3, 0.8, 1.75, 0.04, 0xd8d8d2);
      for (const x of [0.6, 2.0]) { lit.box(F, x, 1.75, 1.26, 0.95, 0.8, 0.06, GLASS); lit.box(F, x, 1.75, 1.24, 1.05, 0.9, 0.04, WHITE); }
      glow.box(F, 1.3, 1.75, 1.3, 0.8, 0.6, 0.03, 0xffe7a0); /* office light, always on */
      lit.box(F, -1.2, 0.4, 2.0, 1.4, 0.12, 1.0, 0x777777); lit.box(F, -1.2, 0.22, 2.0, 1.4, 0.2, 1.0, 0x666666); rectSolid(F, -3.2, 3.2, -1.3, 2.6); }
  });
  const litMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), glowBasic = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const yard = lit.build(litMat); if (yard) { yard.name = 'v145-yard'; root.add(yard); }
  const yardGlow = glow.build(glowBasic); if (yardGlow) root.add(yardGlow);
  /* ---------------- 4. tree: six green light ropes, bulbs, star, glows (seasonal group) ---------------- */
  const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); return t; })();
  let ropeMat, ptsA, ptsB, starM, starHalo, gGlow, wGlow, wTex;
  run('tree', () => {
    const rope = new Merge(), bulbs = [], STEP = LITE ? 1.7 : 1.0, top = add(TIP, [0, -0.25, 0]);
    ANCH.forEach((an, k) => { rope.bar(top, an, 0.07, 0x4dff7e); const L = Math.hypot(...sub(an, top)), n = Math.floor(L / STEP);
      for (let i = 1; i < n; i++) { const t = i / n, p = lerp(top, an, t); const warm = (i + k) % 7 === 0; rope.boxA(p, [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.1, 0.1, 0.1, warm ? 0xfff0b8 : ((i + k) % 2 ? 0x2bff63 : 0x7dff9c)); bulbs.push(p); } });
    rope.boxA(top, [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.28, 0.28, 0.28, 0xb6ffc8); /* hub where all six meet */
    ropeMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); const rm = rope.build(ropeMat); if (rm) xmasG.add(rm);
    const mk = (arr, size, color, op) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr.flat(), 3)); const p = new T.Points(g, new T.PointsMaterial({ size, map: blob, color, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true })); p.frustumCulled = false; xmasG.add(p); return p; };
    ptsA = mk(bulbs, 1.5, 0x44ff80, 0.85); ptsB = mk(bulbs.filter((_, i) => i % 3 === 0), 3.4, 0x33ff77, 0.4); starHalo = mk([[0, TIP[1] + 1.9, 0]], 17, 0xffd15a, 0.6);
    /* eight-point gold star, emissive, slow spin */
    const R = 2.7, r = 1.15, th = 0.32, P = [], C = [], pt = (a, rad) => [Math.sin(a) * rad, Math.cos(a) * rad], ring = []; for (let i = 0; i < 16; i++) ring.push(pt(i * Math.PI / 8, i % 2 ? r : R));
    const push = (v, hex) => { const c = new T.Color(hex); P.push(...v); C.push(c.r, c.g, c.b); };
    for (let i = 0; i < 16; i++) { const a = ring[i], b = ring[(i + 1) % 16], hexO = i % 2 ? 0xffc21a : 0xffdd55;
      for (const z of [th, -th]) { push([0, 0, z], 0xfff7c8); push([a[0], a[1], z], hexO); push([b[0], b[1], z], i % 2 ? 0xffdd55 : 0xffc21a); }
      push([a[0], a[1], th], 0xd89a00); push([b[0], b[1], th], 0xd89a00); push([b[0], b[1], -th], 0xd89a00); push([a[0], a[1], th], 0xd89a00); push([b[0], b[1], -th], 0xd89a00); push([a[0], a[1], -th], 0xd89a00); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); starM = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); starM.position.set(0, TIP[1] + 1.9, 0); starM.frustumCulled = false; xmasG.add(starM);
    /* glows: green pool on the quay, green reflection streaks on the river (east of the bank) */
    const gm = new T.MeshBasicMaterial({ map: blob, color: 0x2bff6a, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    gGlow = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), gm); gGlow.position.set(0, 0.18, 0); gGlow.renderOrder = 3; gGlow.raycast = () => {}; xmasG.add(gGlow);
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(70,255,130,0.9)'); gr.addColorStop(1, 'rgba(70,255,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.25 + (i % 5) * 0.12) + ')'; g.fillRect(((i * 53) % 128), 0, 2 + (i % 4), 256); }
    wTex = new T.CanvasTexture(c); wTex.wrapS = wTex.wrapT = T.RepeatWrapping;
    wGlow = new T.Mesh(new T.PlaneGeometry(22, 52).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ map: wTex, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    wGlow.position.set(24 + 26, 0.22, 0); wGlow.renderOrder = 3; wGlow.raycast = () => {}; xmasG.add(wGlow); /* x≈24 is the bank; the plane runs east over the water towards the viewer across the river */
    info.ropes = ANCH.length; info.bulbs = bulbs.length;
  });
  /* ---------------- 5. seasonal switch ---------------- */
  const season = () => { const o = window.IE_V145_XMAS; if (o === true || o === false) return o; const q = /[?&]xmas=([01])/.exec(location.search); if (q) return q[1] === '1'; const m = new Date().getMonth(); return m === 11 || m === 0; };
  let last = -99; const apply = () => { const on = season(); info.xmas = on; xmasG.visible = on; };
  apply();
  function update(t) {
    if (t - last > 5) { last = t; apply(); } if (!xmasG.visible) return;
    const p = 0.5 + 0.5 * Math.sin(t * 2.2); if (ptsA) ptsA.material.opacity = 0.7 + 0.25 * p; if (ptsB) ptsB.material.opacity = 0.25 + 0.3 * (1 - p); if (ropeMat) ropeMat.color.setScalar(0.88 + 0.12 * p);
    if (starM) { starM.rotation.y = t * 0.6; const s = 1 + 0.05 * Math.sin(t * 3); starM.scale.setScalar(s); } if (starHalo) starHalo.material.opacity = 0.45 + 0.2 * Math.sin(t * 1.7);
    if (gGlow) gGlow.material.opacity = 0.4 + 0.12 * p; if (wTex) wTex.offset.y = (t * 0.05) % 1;
  }
  console.info('[IE] v145 ready', info);
  return { info, update };
}
