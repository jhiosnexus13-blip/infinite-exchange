/* v148 — Marine Parade ground-floor frontages by the Atlantis Tower, rebuilt from Joe's seafront photo (preview only). IE_V148=false is the kill switch.
   Camera in the photo: elevated, seafront side, looking inland at dusk, so photo LEFT = SOUTH and RIGHT = NORTH. Fronts face east to the sea.
   Placed on the OSM east edges (OpenStreetMap, ODbL), world metres from 52.6035N 1.7365E. South -> north:
     n  -18.. -5  no. 24 "Fish & Grill" (OSM bar)                          -> photo 1: Victorian red brick, white-trimmed arched windows, ornate gables, orange shop awning   [which building = UNCERTAIN]
     n    5.. 19  unnamed building way 176982453 (east of Maritime House)  -> photo 2: light-blue 4-storey hotel-style, white sashes, slate roof                        [name UNCERTAIN]
     n   21.. 49  Silver Slipper, 26-30 Marine Parade (OSM way 176982594)  -> photo 3: blue fascia "SILVER ..." + lit pink "SILVER SLIPPER" over an open lit arcade      [CONFIRMED: OSM + visitgreatyarmouth]
     n   49.. 61  Mission (OSM bar, way 176982598)                         -> photo 3 left blue fascia, text left as "SILVER ..." (unreadable)                          [UNCERTAIN]
     n   67.. 86  The Mint, 31 Marine Parade (OSM way 176938953)           -> photo 4: tall plain terracotta windowless block with warm uplights above the arcade       [which unit = UNCERTAIN]
     n   86..132  Tower complex ground floor, 32 Marine Parade (way 176937085) -> photo 5: teal/blue frontage, white stylised sign (unreadable, drawn as strokes), lit arcade entrance + canopy [name UNCERTAIN; Favorite Chicken is listed at "The Atlantis Tower, 33 Marine Parade"]
     n  132..151  Caesar's Palace, 33 Marine Parade (OSM way 176938399)    -> photo 6: long arcade, ~5 cream stepped pointed gables, pink/purple neon tubes, glass front, canopy [which unit = UNCERTAIN]
     n  151..159  unnamed strip way 1069605810                             -> photo 7a: green lit fascia, red round logo (no text)                                       [name UNCERTAIN]
     n  159..190  Gold Rush, 35 Marine Parade (OSM way 176938397)          -> photo 7b: cream ornate building with gothic pinnacles                                   [which unit = UNCERTAIN]
   Viper Room panel (world-fx viperPanel) is not touched. Plain Lambert + Basic materials, canvas-texture sign boards (no sprites), so every graphics layer shows it.
   Neon/lit interiors use Basic materials and brighten at dusk/night (fx.env.state.day). Existing OSM building skins stay behind the new frontage shells (shells sit ~0.35 m proud). */
export function initV148({ T, S, warp, fx, LITE }) {
  const info = { built: [], errs: [], names: {} }; fx.v148Info = info; window.__fx148 = info;
  if (window.IE_V148 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v148 ' + k, e); info.errs.push(k + ': ' + e); } };
  const V149 = window.IE_V149 !== false; /* v149: Gold Rush = low yellow arcade, Caesar's = red/white gables (Street View, Apr 2018); the old 12 m gothic/stepped-gable blocks are gone */
  const grp = new T.Group(); grp.name = 'v148-fronts'; S.add(grp);
  /* merged vertex-coloured geometry: world (e, n, y) */
  function Merge() { const P = [], C = [], col = new T.Color();
    const W = (e, n, y) => { const p = warp(e, n); return [p.x, y, p.z]; };
    const tri = (a, b, c, hex) => { col.setHex(hex); for (const v of [a, b, c]) { const q = W(v[0], v[1], v[2]); P.push(q[0], q[1], q[2]); C.push(col.r, col.g, col.b); } };
    const quad = (a, b, c, d, hex) => { tri(a, b, c, hex); tri(a, c, d, hex); };
    return { tri, quad, W, build(mat) { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return new T.Mesh(g, mat); } }; }
  const solid = new Merge(), glow = new Merge(), signs = [];
  /* a frontage frame: A = south end, B = north end of the east face. u runs south->north (photo left->right), o points east (to the sea). */
  function Front(A, B) { const de = B[0] - A[0], dn = B[1] - A[1], L = Math.hypot(de, dn), u = [de / L, dn / L]; let o = [u[1], -u[0]]; if (o[0] < 0) o = [-o[0], -o[1]];
    const P = (s, d, y) => [A[0] + u[0] * s + o[0] * d, A[1] + u[1] * s + o[1] * d, y];
    /* box in frame coords: s0..s1 along, d0..d1 depth (outward +), y0..y1 */
    const box = (M, s0, s1, d0, d1, y0, y1, hex, top) => { const c = [[s0, d0], [s1, d0], [s1, d1], [s0, d1]].map(([s, d]) => P(s, d, 0));
      const lo = c.map(p => [p[0], p[1], y0]), hi = c.map(p => [p[0], p[1], y1]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(lo[i], lo[j], hi[j], hi[i], hex); }
      M.quad(hi[0], hi[1], hi[2], hi[3], top ?? hex); };
    /* flat panel on the outward face at depth d */
    const panel = (M, s0, s1, d, y0, y1, hex) => { M.quad(P(s0, d, y0), P(s1, d, y0), P(s1, d, y1), P(s0, d, y1), hex); };
    /* vertical strip / tube */
    const tube = (M, s, d, y0, y1, w, hex) => box(M, s - w / 2, s + w / 2, d - w / 2, d + w / 2, y0, y1, hex);
    const sign = (s0, s1, d, y0, y1, draw) => signs.push({ P, s0, s1, d, y0, y1, draw });
    return { L, P, box, panel, tube, sign, u, o }; }
  const BRICK = 0x9c4332, BRICK_D = 0x7e3527, WHITE = 0xf1eee6, CREAM = 0xe9e0c8, ORANGE = 0xe8812a, LBLUE = 0xa9c9dc, SLATE = 0x4d5560, BLUE = 0x1f4fa3, PINK = 0xff3fa4, MAG = 0xff2f9a,
    TERRA = 0xb5563a, TERRA_D = 0x9c4830, TEAL = 0x1f7f86, TEAL_D = 0x17656b, PURPLE = 0xc04cff, GREEN = 0x1f8a45, RED = 0xd3272c, DARK = 0x1a1c22, GLASS = 0x2b3a4a, WARM = 0xffc978, GOLD = 0xd9b25a, BLACK = 0x17181b, GREY = 0x6b6f75, PAV = 0xb9b3a6;
  const glassFront = (F, s0, s1, d, y0, y1, lit) => { d = Math.max(d, 0.42); /* proud of the 0.35 m frontage shell */ F.panel(lit ? glow : solid, s0, s1, d, y0, y1, lit ? 0xffdca0 : GLASS); /* open lit arcade interior seen through the front */
    const n = Math.max(2, Math.round((s1 - s0) / 2.2)); for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; F.tube(solid, s, d + 0.04, y0, y1, 0.12, DARK); }
    /* prize machines inside: small lit cabinets */
    const m = Math.max(2, Math.floor((s1 - s0) / 1.6)); for (let i = 0; i < m; i++) { const s = s0 + 0.8 + i * 1.6; if (s > s1 - 0.5) break; F.box(glow, s - 0.45, s + 0.45, d - 1.3, d - 0.7, 0.2, 1.9, i % 2 ? 0x4fd0ff : 0xff6ad5); F.box(solid, s - 0.5, s + 0.5, d - 1.4, d - 1.25, 0.1, 2.0, 0x22252c); } };
  const canopy = (F, s0, s1, y, hex, depth = 2.2) => { F.box(solid, s0, s1, 0.1, depth, y, y + 0.22, hex, hex); F.box(solid, s0, s1, depth - 0.12, depth, y - 0.35, y + 0.22, hex); };
  const textSign = (text, bg, fg, font = 'bold 150px Arial, sans-serif', glowCol) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (glowCol) { g.shadowColor = glowCol; g.shadowBlur = 28; } g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 4, w * 0.92); };
  const strokeSign = (bg, fg) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = h * 0.09; g.lineCap = 'round'; g.beginPath(); /* unreadable white stylised script: abstract strokes only, no invented words */
    g.moveTo(w * .08, h * .68); g.bezierCurveTo(w * .14, h * .15, w * .24, h * .2, w * .22, h * .62); g.bezierCurveTo(w * .3, h * .3, w * .38, h * .25, w * .4, h * .6); g.bezierCurveTo(w * .47, h * .18, w * .56, h * .2, w * .55, h * .66);
    g.bezierCurveTo(w * .64, h * .36, w * .72, h * .3, w * .76, h * .62); g.bezierCurveTo(w * .84, h * .28, w * .92, h * .34, w * .9, h * .6); g.stroke(); };
  const logoRound = (g, w, h) => { g.fillStyle = '#1f8a45'; g.fillRect(0, 0, w, h); g.fillStyle = '#d3272c'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.36, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = h * 0.05; g.stroke(); };

  /* ---------- 1. Victorian red brick (south) ---------- */
  run('victorian', () => { const F = Front([-18.0, -17.2], [-17.1, -6.3]), L = F.L, H = 12.5;
    F.box(solid, 0, L, -0.3, 0.35, 0, H, BRICK);
    for (let f = 0; f < 3; f++) { const y = 4.6 + f * 2.6; for (let s = 1.2; s < L - 1.4; s += 2.3) { F.panel(solid, s - 0.15, s + 1.25, 0.37, y - 0.1, y + 2.0, WHITE); F.panel(solid, s, s + 1.1, 0.39, y, y + 1.8, 0x3a4a5c);
        /* arched head */ F.box(solid, s - 0.15, s + 1.25, 0.36, 0.42, y + 1.8, y + 2.05, WHITE); } }
    /* ornate gables */
    for (const s of [L * 0.25, L * 0.72]) { const a = F.P(s - 2.2, 0.36, H), b = F.P(s + 2.2, 0.36, H), c = F.P(s, 0.36, H + 3.2); solid.tri(a, b, c, BRICK_D); const a2 = F.P(s - 1.6, 0.38, H + 0.2), b2 = F.P(s + 1.6, 0.38, H + 0.2), c2 = F.P(s, 0.38, H + 2.5); solid.tri(a2, b2, c2, 0xb8604a);
      F.box(solid, s - 0.15, s + 0.15, 0.3, 0.45, H + 3.0, H + 3.9, WHITE); }
    F.box(solid, 0, L, 0.3, 0.6, H - 0.4, H + 0.2, WHITE);
    /* ground floor shop: glass, warm light, orange awning */
    glassFront(F, 0.6, L - 0.6, 0.38, 0.3, 3.3, true); F.box(glow, 0.6, L - 0.6, 0.3, 0.36, 0.3, 3.3, 0xffb35c);
    F.box(solid, 0.2, L - 0.2, 0.35, 2.0, 3.35, 3.6, ORANGE); for (let s = 0.2; s < L - 0.4; s += 1.2) F.box(solid, s, s + 0.6, 0.35, 2.0, 3.3, 3.62, 0xf4efe2);
    F.box(solid, 0.2, L - 0.2, 1.9, 2.0, 3.0, 3.36, ORANGE);
    info.names.victorian = 'no. 24 Marine Parade (OSM "Fish & Grill") - identity UNCERTAIN'; });

  /* ---------- 2. light-blue 4-storey hotel-style ---------- */
  run('bluehotel', () => { const F = Front([-19.8, 4.9], [-18.8, 17.9]), L = F.L, H = 13.2;
    F.box(solid, 0, L, -0.3, 0.35, 0, H, LBLUE);
    for (let f = 0; f < 3; f++) { const y = 4.4 + f * 2.8; for (let s = 1.3; s < L - 1.5; s += 2.6) { F.panel(solid, s - 0.12, s + 1.22, 0.37, y - 0.12, y + 2.1, WHITE); F.panel(solid, s, s + 1.1, 0.39, y, y + 1.0, 0x33455a); F.panel(solid, s, s + 1.1, 0.39, y + 1.05, y + 2.0, 0x33455a); F.box(solid, s - 0.2, s + 1.3, 0.35, 0.55, y - 0.22, y - 0.08, WHITE); } }
    F.box(solid, -0.2, L + 0.2, -0.4, 0.7, H, H + 0.35, WHITE); /* cornice */
    /* slate roof: two slopes */
    { const a = F.P(0, 0.7, H + 0.35), b = F.P(L, 0.7, H + 0.35), c = F.P(L, -4.5, H + 3.2), d = F.P(0, -4.5, H + 3.2); solid.quad(a, b, c, d, SLATE); }
    glassFront(F, 0.6, L - 0.6, 0.38, 0.3, 3.4, false); F.box(solid, 0.3, L - 0.3, 0.35, 0.6, 3.4, 4.1, WHITE);
    info.names.bluehotel = 'unnamed OSM building (way 176982453) - identity UNCERTAIN'; });

  /* ---------- 3. Silver Slipper ---------- */
  run('slipper', () => { const F = Front([-14.8, 23.1], [-12.9, 49.2]), L = F.L;
    F.box(solid, 0, L, -0.3, 0.35, 3.2, 4.3, BLUE);
    /* open arcade front, brightly lit */
    glassFront(F, 0.4, L - 0.4, 0.2, 0.2, 3.2, true); F.box(glow, 0.4, L - 0.4, 0.12, 0.18, 0.2, 3.2, 0xffe2a8);
    /* big lit pink/magenta fascia SILVER SLIPPER */
    F.box(solid, 0, L, 0.3, 0.75, 4.3, 7.0, 0x3a1030); F.sign(0.4, L - 0.4, 0.78, 4.45, 6.85, textSign('SILVER SLIPPER', '#d4147f', '#ffffff', 'bold 170px Arial, sans-serif', '#ff7ad0'));
    F.box(glow, 0, L, 0.76, 0.8, 4.3, 4.45, PINK); F.box(glow, 0, L, 0.76, 0.8, 6.85, 7.0, PINK);
    for (let s = 0.5; s < L; s += 1.5) F.box(glow, s, s + 0.25, 0.78, 0.84, 4.32, 4.44, 0xfff0ff);
    canopy(F, 0, L, 3.25, 0x243a7a, 2.4);
    info.names.slipper = 'Silver Slipper, 26-30 Marine Parade - CONFIRMED'; });
  run('mission', () => { const F = Front([-12.9, 49.2], [-12.1, 59.2]), L = F.L;
    F.box(solid, 0, L, -0.3, 0.35, 0, 4.3, BLUE); glassFront(F, 0.5, L - 0.5, 0.3, 0.3, 3.1, true);
    F.box(solid, 0, L, 0.3, 0.7, 3.2, 4.4, BLUE); F.sign(0.3, L - 0.3, 0.73, 3.3, 4.3, textSign('SILVER ...', '#1f4fa3', '#ffffff', 'bold 150px Arial, sans-serif'));
    info.names.mission = 'Mission (OSM bar) - blue "SILVER ..." fascia, UNCERTAIN'; });

  /* ---------- 4. terracotta windowless block above The Mint ---------- */
  run('terracotta', () => { const F = Front([-10.9, 68.4], [-9.6, 86.1]), L = F.L;
    F.box(solid, 0, L, -0.3, 0.35, 0, 4.4, TERRA_D); glassFront(F, 0.5, L - 0.5, 0.3, 0.3, 3.2, true); canopy(F, 0, L, 3.3, 0x5a2a20, 2.2);
    F.box(solid, 0, L, -0.3, 0.4, 4.4, 17.5, TERRA); F.box(solid, -0.2, L + 0.2, -0.4, 0.6, 17.5, 18.0, TERRA_D);
    for (let s = 1.5; s < L - 1; s += 3.2) { F.box(solid, s - 0.25, s + 0.25, 0.4, 0.8, 4.5, 4.8, 0x333333); F.panel(glow, s - 1.1, s + 1.1, 0.42, 4.9, 12.5, 0xffb060); /* warm uplight wash */ }
    info.names.terracotta = 'The Mint, 31 Marine Parade (CONFIRMED name; photo match UNCERTAIN)'; });

  /* ---------- 5. teal frontage under the tower complex ---------- */
  run('teal', () => { const F = Front([-9.6, 86.1], [-6.1, 132.3]), L = F.L;
    F.box(solid, 0, L, -0.3, 0.35, 0, 8.6, TEAL);
    glassFront(F, 0.6, L * 0.45, 0.3, 0.3, 3.4, true); glassFront(F, L * 0.55, L - 0.6, 0.3, 0.3, 3.4, true);
    /* lit arcade entrance with canopy in the middle */
    F.box(glow, L * 0.45, L * 0.55, 0.28, 0.34, 0.2, 3.3, 0xfff1c0); canopy(F, L * 0.4, L * 0.6, 3.5, TEAL_D, 3.0); canopy(F, 0, L, 3.45, TEAL_D, 2.0);
    F.box(solid, L * 0.18, L * 0.82, 0.3, 0.7, 4.4, 7.6, TEAL_D); F.sign(L * 0.19, L * 0.81, 0.73, 4.55, 7.45, strokeSign('#1b6f76', '#ffffff'));
    F.box(solid, 0, L, 0.3, 0.55, 8.2, 8.7, WHITE);
    info.names.teal = 'Tower complex ground floor, 32 Marine Parade - business name UNCERTAIN'; });

  /* ---------- 6. Caesar's Palace ---------- */
  run('gables', () => { const F = Front([-6.1, 132.3], [-4.6, 150.9]), L = F.L, N = V149 ? 3 : 5, bw = L / N, RED = 0xb3262b, RW = 0xf4f0e6, H = V149 ? 9.0 : 7.2;
    F.box(solid, 0, L, -0.3, 0.35, 0, H, CREAM);
    for (let i = 0; i < N; i++) { const s0 = i * bw, c = s0 + bw / 2;
      glassFront(F, s0 + 0.5, s0 + bw - 0.5, 0.3, 0.3, 3.4, true);
      if (V149) { /* ornate red-and-white stepped gable, small turret pinnacles either side */
        const hw = bw / 2 - 0.35; for (let k = 0; k < 5; k++) { const w = hw * (1 - k / 5.4); F.box(solid, c - w, c + w, 0.28, 0.62, H + k * 0.8, H + (k + 1) * 0.8, k % 2 ? RW : RED); }
        { const p1 = F.P(c - 0.9, 0.64, H + 4.0), p2 = F.P(c + 0.9, 0.64, H + 4.0), p3 = F.P(c, 0.64, H + 5.4); solid.tri(p1, p2, p3, RED); }
        F.box(solid, c - 0.5, c + 0.5, 0.3, 0.6, H + 1.0, H + 3.0, RW); F.panel(solid, c - 0.4, c + 0.4, 0.64, H + 1.3, H + 2.6, 0x3a2a2a);
        for (const sg of [-1, 1]) { const tx = c + sg * (bw / 2 - 0.15); F.box(solid, tx - 0.28, tx + 0.28, 0.3, 0.86, H, H + 2.2, RW); const a = F.P(tx - 0.34, 0.3, H + 2.2), b = F.P(tx + 0.34, 0.3, H + 2.2), d = F.P(tx - 0.34, 0.9, H + 2.2), e2 = F.P(tx + 0.34, 0.9, H + 2.2), t = F.P(tx, 0.6, H + 3.6);
          solid.tri(a, b, t, RED); solid.tri(d, e2, t, RED); solid.tri(a, d, t, 0x8f1c20); solid.tri(b, e2, t, 0x8f1c20); }
        for (const sg of [-1, 1]) { const sx = c + sg * 1.3; F.panel(solid, sx - 0.5, sx + 0.5, 0.37, 5.0, 7.4, WHITE); F.panel(solid, sx - 0.4, sx + 0.4, 0.39, 5.15, 7.2, 0x3a4a5c); } }
      else { const steps = [[0.0, 0.9, 7.2, 8.0], [0.9, 1.7, 8.0, 8.8], [1.7, 2.3, 8.8, 9.6]];
        for (const [a, b, y0, y1] of steps) { F.box(solid, c - bw / 2 + a, c - bw / 2 + b, 0.3, 0.6, y0, y1, CREAM); F.box(solid, c + bw / 2 - b, c + bw / 2 - a, 0.3, 0.6, y0, y1, CREAM); }
        F.box(solid, c - bw / 2 + 2.3, c + bw / 2 - 2.3, 0.3, 0.6, 7.2, 10.6, CREAM);
        { const p1 = F.P(c - (bw / 2 - 2.3), 0.62, 10.6), p2 = F.P(c + (bw / 2 - 2.3), 0.62, 10.6), p3 = F.P(c, 0.62, 12.0); solid.tri(p1, p2, p3, CREAM); } }
      F.tube(glow, s0 + 0.25, 0.5, 3.8, 7.0, 0.16, i % 2 ? PINK : PURPLE); F.tube(glow, s0 + bw - 0.25, 0.5, 3.8, 7.0, 0.16, i % 2 ? PURPLE : PINK); }
    canopy(F, 0, L, 3.5, 0xd8d0bc, 2.4);
    info.names.gables = "Caesar's Palace, 33 Marine Parade (CONFIRMED name; photo match UNCERTAIN)"; });

  /* ---------- 7a. green fascia, red round logo ---------- */
  run('green', () => { const F = Front([-4.6, 150.9], [-3.8, 159.3]), L = F.L;
    F.box(solid, 0, L, -0.3, 0.35, 0, 7.5, 0xd9d3c4); glassFront(F, 0.5, L - 0.5, 0.3, 0.3, 3.3, true);
    F.box(glow, 0, L, 0.3, 0.7, 3.6, 5.4, GREEN); F.sign(L / 2 - 1.6, L / 2 + 1.6, 0.73, 3.65, 5.35, logoRound);
    canopy(F, 0, L, 3.4, GREEN, 2.0); info.names.green = 'unnamed OSM strip (way 1069605810) - name UNCERTAIN'; });

  /* ---------- 7b. Gold Rush ---------- */
  run('gothic', () => { const F = Front([-3.8, 159.3], [-1.4, 189.3]), L = F.L;
    if (!V149) { const H = 12; F.box(solid, 0, L, -0.3, 0.35, 0, H, CREAM); glassFront(F, 0.6, L - 0.6, 0.3, 0.3, 3.6, true); F.box(solid, -0.2, L + 0.2, -0.4, 0.7, H, H + 0.9, 0xf2ead6); info.names.gothic = 'Gold Rush, 35 Marine Parade (v148 gothic)'; return; }
    /* Street View Apr 2018: low single-storey wide flat arcade box, bright yellow fascia "GOLD RUSH", red/yellow "CASINO" badge at the end; cream 3-storey Victorian building rises behind with sash windows and a two-storey corner bay + balcony */
    const YEL = 0xf5c400, FH = 4.7;
    F.box(solid, 0, L, -0.3, 0.7, 0, 3.2, 0xd9d3c4); glassFront(F, 0.5, L - 0.5, 0.74, 0.3, 3.1, true);
    F.box(solid, -0.15, L + 0.15, 0.1, 1.0, 3.2, FH, YEL); F.box(glow, 0, L, 0.98, 1.03, 3.25, 3.4, 0xfff2a0); F.box(glow, 0, L, 0.98, 1.03, FH - 0.2, FH - 0.05, 0xfff2a0);
    F.sign(0.5, L - 5.2, 1.06, 3.4, FH - 0.25, textSign('GOLD RUSH', '#f5c400', '#b3121a', 'bold 190px Arial, sans-serif'));
    F.sign(L - 4.9, L - 0.4, 1.06, 3.4, FH - 0.25, textSign('CASINO', '#c9141c', '#ffd200', 'bold 150px Arial, sans-serif', '#ffd200'));
    F.box(solid, -0.15, L + 0.15, -0.3, 1.1, FH, FH + 0.2, 0xe9e2cf); /* flat roof edge */
    const CR = 0xe9dfc2, HV = 9.4; /* cream rendered 3-storey Victorian behind (sits on the OSM footprint's rear/upper volume) */
    F.box(solid, 0, L, -0.3, 0.25, FH, HV, CR);
    for (let f = 0; f < 2; f++) { const y = 5.5 + f * 2.0; for (let s = 1.6; s < L - 7.2; s += 3.0) { F.panel(solid, s - 0.12, s + 1.22, 0.28, y - 0.08, y + 1.6, WHITE); F.panel(solid, s, s + 1.1, 0.3, y, y + 0.8, 0x39485a); F.panel(solid, s, s + 1.1, 0.3, y + 0.85, y + 1.5, 0x39485a); } }
    F.box(solid, L - 6.8, L - 1.6, 0.25, 1.7, FH + 0.3, HV - 0.4, CR); /* two-storey corner bay */
    for (let f = 0; f < 2; f++) { const y = 5.6 + f * 2.0; for (const s of [L - 6.1, L - 4.2, L - 2.3]) { F.panel(solid, s - 0.05, s + 1.1, 1.72, y, y + 1.5, WHITE); F.panel(solid, s + 0.05, s + 1.0, 1.74, y + 0.1, y + 1.4, 0x39485a); } }
    F.box(solid, L - 7.4, L - 1.0, 0.25, 2.4, FH + 0.3, FH + 0.55, 0x8d9096); for (let s = L - 7.3; s < L - 1.0; s += 0.5) F.box(solid, s, s + 0.06, 2.3, 2.4, FH + 0.55, FH + 1.35, 0x1b1b1b); F.box(solid, L - 7.4, L - 1.0, 2.3, 2.4, FH + 1.3, FH + 1.4, 0x1b1b1b); /* balcony */
    F.box(solid, -0.2, L + 0.2, -0.4, 0.5, HV, HV + 0.35, 0xf6f1e2);
    info.names.gothic = 'Gold Rush, 35 Marine Parade (CONFIRMED name; low yellow arcade + cream Victorian per Street View Apr 2018)'; });

  /* ---------- 8. street furniture along the west pavement and promenade ---------- */
  run('furniture', () => { const road = [[-6.6, 8.6], [-1.7, 62.2], [-1.0, 72.2], [2.0, 112.9], [5.6, 157.0], [8.3, 195.4]];
    const at = n => { for (let i = 0; i < road.length - 1; i++) { const a = road[i], b = road[i + 1]; if (n >= a[1] && n <= b[1]) return a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]); } return road[road.length - 1][0]; };
    const box = (e, n, y, sx, sy, sz, hex, M = solid) => { const x0 = e - sx / 2, x1 = e + sx / 2, z0 = n - sz / 2, z1 = n + sz / 2, lo = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => [p[0], p[1], y - sy / 2]), hi = lo.map(p => [p[0], p[1], y + sy / 2]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(lo[i], lo[j], hi[j], hi[i], hex); } M.quad(hi[0], hi[1], hi[2], hi[3], hex); };
    const cols = [0xff4fb0, 0x3f8cff, 0x3fdc7a]; let k = 0;
    for (let n = -8; n <= 188; n += 22, k++) { const e = at(n) - 9.2; /* lamp posts on the building-side pavement */
      box(e, n, 4.0, 0.22, 8.0, 0.22, 0x2b2d31); box(e, n, 8.1, 0.5, 0.5, 0.5, 0xfff1c8, glow); (window.__ieLampRegistry ||= []).push({src:'v148 seafront',ver:148,owner:()=>(grp),base:[warp(e,n).x,0,warp(e,n).z],head:[warp(e,n).x,8.1,warp(e,n).z],merged:()=>grp.children.filter(o=>o.name==='v148-solid'||o.name==='v148-glow')}); window.__ieLampChanged?.();
      const c = cols[k % 3]; /* diamond / teardrop banner */
      const q = (de, y) => [e + 0.75 + de, n, y]; solid.quad(q(0, 6.9), q(0.55, 6.1), q(0, 4.9), q(-0.55, 6.1), c); glow.quad(q(0, 6.7), q(0.4, 6.1), q(0, 5.2), q(-0.4, 6.1), c);
      box(e + 2.6, n + 4, 0.5, 0.18, 1.0, 0.18, 0x222428); /* bollard */
      if (k % 2 === 0) { box(e + 1.2, n + 8, 0.55, 0.6, 1.1, 0.6, 0x2e3236); } /* litter bin */ }
    /* black K-style info board on the pavement */
    { const e = at(60) - 8.6; box(e, 60, 1.1, 0.12, 2.2, 0.12, BLACK); box(e, 60, 1.9, 0.1, 1.3, 1.0, 0x111214); box(e, 60.0, 1.9, 0.12, 1.1, 0.84, 0xf2f2ee); }
    /* Union Jack flags on poles along the promenade (east side) */
    for (let n = -4; n <= 190; n += 16) { const e = at(n) + 17.5; box(e, n, 4.5, 0.12, 9.0, 0.12, 0xe8e8e4);
      const f0 = [e + 0.08, n, 8.6], f1 = [e + 0.08, n + 1.8, 8.5], f2 = [e + 0.08, n + 1.8, 7.5], f3 = [e + 0.08, n, 7.6];
      solid.quad(f0, f1, f2, f3, 0x1d3f8f);
      solid.quad([e + 0.1, n, 8.25], [e + 0.1, n + 1.8, 8.15], [e + 0.1, n + 1.8, 7.95], [e + 0.1, n, 8.05], 0xffffff);
      solid.quad([e + 0.1, n + 0.82, 8.6], [e + 0.1, n + 1.0, 8.6], [e + 0.1, n + 1.0, 7.5], [e + 0.1, n + 0.82, 7.55], 0xffffff);
      solid.quad([e + 0.12, n + 0.86, 8.6], [e + 0.12, n + 0.96, 8.6], [e + 0.12, n + 0.96, 7.5], [e + 0.12, n + 0.86, 7.55], 0xcf142b); }
    /* a few parked cars and pedestrians (static, simple) */
    const carCols = [0xb9bcc2, 0x2a3d66, 0x8c1f24, 0xe6e6e2];
    for (let i = 0, n = 0; n <= 180; n += 26, i++) { const e = at(n) - 5.6; box(e, n, 0.75, 1.8, 0.9, 4.2, carCols[i % 4]); box(e, n - 0.2, 1.45, 1.6, 0.6, 2.2, 0x22303c); }
    for (let i = 0, n = -6; n <= 186; n += 17, i++) { const e = at(n) - 10.4 + (i % 3) * 0.5; box(e, n, 0.85, 0.45, 1.3, 0.3, [0x3b4a6b, 0x7a3b3b, 0x3d5a3d, 0x555555][i % 4]); box(e, n, 1.62, 0.26, 0.26, 0.26, 0xd9b08c); }
  });

  /* ---------- build meshes ---------- */
  const sm = solid.build(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); if (sm) { sm.name = 'v148-solid'; grp.add(sm); }
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const gm = glow.build(glowMat); if (gm) { gm.name = 'v148-glow'; grp.add(gm); }
  run('signs', () => { for (const s of signs) { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.round(1024 * (s.y1 - s.y0) / Math.max(1, s.s1 - s.s0))); s.draw(c.getContext('2d'), c.width, c.height);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
      const a = s.P(s.s0, s.d, s.y0), b = s.P(s.s1, s.d, s.y0), cc = s.P(s.s1, s.d, s.y1), d = s.P(s.s0, s.d, s.y1);
      const g = new T.BufferGeometry(); const V = []; const W = p => { const q = warp(p[0], p[1]); return [q.x, p[2], q.z]; };
      const A = W(a), B = W(b), C = W(cc), D = W(d); V.push(...A, ...B, ...C, ...A, ...C, ...D); g.setAttribute('position', new T.Float32BufferAttribute(V, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals();
      grp.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }))); } });
  let last = -9;
  function update(t) { if (t - last < 0.5) return; last = t; }
  info.signs = signs.length; console.info('[IE] v148 ready', info);
  return { info, update };
}
