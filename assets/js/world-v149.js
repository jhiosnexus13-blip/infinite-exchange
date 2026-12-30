/* v149 — Atlantis Tower + residential block stand on the ROOFTOP CAR PARK of the Tower Complex (preview only). IE_V149=false is the kill switch.
   Joe's correction (11 Dec 2026): the complex (OSM way 176937085, 32 Marine Parade; its east face is the v148 shopfront row) has a flat rooftop car park; the tower (way 176937091) and the balconied block stand on that deck.
   Built here: deck slab at DECK = 9.0 m (UNCERTAIN: ~2 storeys; the OSM building extrudes at 9 m), dark fascia band overhanging the rear on slim round columns, parapet, white dashed bays + yellow arrows, parked cars,
   the 5-storey block rebuilt on the deck (dark grey-blue clad, glass-balustrade balconies; charcoal-brick rear with a grid of small windows, recessed white-door strip, small metal balconies),
   the rear ground level (red/orange brick, grey piers, big dark window, hazard stripe, spiky guard + gate, grey box) and the long access ramp along the rear (west) wall rising north -> south to the deck with grey concrete parapet,
   louvred vent, mesh cage + red fire box and dark double doors under it. Ramp + deck are walkable (window.__groundParts + fx.corr/corrSolid), ramp is 3.6 m wide so vehicle-sized (no vehicle engine exists).
   Tower height unchanged: shaft base ~9 m deck, spire tip ~55 m from ground (v146/v147). Also: tower recoloured cream/blue/tan, Viper panel moved off the tower top to the Tower Complex front (panel untouched),
   and v146/v148 meshes are re-skinned to baked-shade Basic materials so they don't go dark in REAL mode. Everything is plain meshes (no sprites): shows in every graphics layer. Heights/layout of the rear + ramp are ESTIMATES from Joe's photos. */
export function initV149({ T, S, warp, fx, LITE }) {
  const V151 = window.IE_V151 !== false; /* v151: relaxed ramp/deck ground rule so run speed can't drop you through; see world-v151.js */
  const V150 = window.IE_V150 !== false; /* v150 fixes: landing meets deck, rear details proud of brick, hazard loop, fascia trimmed at the opening, block 4 storeys */
  const info = { built: [], errs: [] }; fx.v149Info = info; window.__fx149 = info;
  if (window.IE_V149 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v149 ' + k, e); info.errs.push(k + ': ' + e); } };
  const DECK = 9.0, C = { e: -23.5, n: 110.5 }, ROT = -5 * Math.PI / 180, cR = Math.cos(ROT), sR = Math.sin(ROT);
  const L2W = (x, z) => [C.e + x * cR + z * sR, C.n - (-x * sR + z * cR)];
  const POLY = [[-57.1, 136.2], [-61.1, 89.8], [-53.1, 89.3], [-38.9, 88.1], [-9.6, 86.1], [-6.1, 132.3]]; /* OSM way 176937085, edge 0->1 = west (rear), 4->5 = east (Marine Parade) */
  const inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
  const dEdge = (p, x, y) => { let m = 1e9; for (let i = 0; i < p.length; i++) m = Math.min(m, dSeg(x, y, p[i], p[(i + 1) % p.length])); return m; };
  const cen = POLY.reduce((a, p) => [a[0] + p[0] / POLY.length, a[1] + p[1] / POLY.length], [0, 0]);
  const outN = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let nx = dy / l, ny = -dx / l; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) { nx = -nx; ny = -ny; } return [nx, ny]; };
  /* rear (west) edge frame: A = south end (idx1), u runs north, o points west (outward) */
  const A = POLY[1], Bn = POLY[0], LE = Math.hypot(Bn[0] - A[0], Bn[1] - A[1]), U = [(Bn[0] - A[0]) / LE, (Bn[1] - A[1]) / LE], O = [-U[1], U[0]];
  const EP = (s, d) => [A[0] + U[0] * s + O[0] * d, A[1] + U[1] * s + O[1] * d];
  const sd = (e, n) => [(e - A[0]) * U[0] + (n - A[1]) * U[1], (e - A[0]) * O[0] + (n - A[1]) * O[1]];
  const LAND = 6.5, LR = LE - LAND, RD0 = 0.35, RD1 = 4.0; /* landing at the south (deck) end, ramp length LR rising from the north end */
  const rampH = sN => DECK * Math.max(0, Math.min(1, sN / LR));
  /* ---------- merged builders (world frame) ---------- */
  function Merge() { const P = [], Cc = [], col = new T.Color();
    const W = (e, n, y) => { const p = warp(e, n); return [p.x, y, p.z]; };
    const tri = (a, b, c, hex) => { col.setHex(hex); for (const v of [a, b, c]) { const q = W(v[0], v[1], v[2]); P.push(q[0], q[1], q[2]); Cc.push(col.r, col.g, col.b); } };
    const quad = (a, b, c, d, hex) => { tri(a, b, c, hex); tri(a, c, d, hex); };
    return { tri, quad, build(mat) { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.computeBoundingSphere(); return new T.Mesh(g, mat); } }; }
  const solid = new Merge(), glow = new Merge(), signs = [];
  /* axis-aligned box in the tower's local frame (x seaward, z south) */
  const boxL = (M, x0, x1, z0, z1, y0, y1, hex) => { const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => L2W(x, z)); const lo = c.map(p => [p[0], p[1], y0]), hi = c.map(p => [p[0], p[1], y1]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(lo[i], lo[j], hi[j], hi[i], hex); } M.quad(hi[0], hi[1], hi[2], hi[3], hex); };
  const quadL = (M, x0, z0, x1, z1, y, hex) => { M.quad([...L2W(x0, z0), y], [...L2W(x1, z0), y], [...L2W(x1, z1), y], [...L2W(x0, z1), y], hex); };
  /* axis box in the rear-edge frame (s along edge from south, d outward) */
  const boxE = (M, s0, s1, d0, d1, y0, y1, hex) => { const c = [[s0, d0], [s1, d0], [s1, d1], [s0, d1]].map(([s, d]) => EP(s, d)); const lo = c.map(p => [p[0], p[1], y0]), hi = c.map(p => [p[0], p[1], y1]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(lo[i], lo[j], hi[j], hi[i], hex); } M.quad(hi[0], hi[1], hi[2], hi[3], hex); };
  const panelE = (M, s0, s1, d, y0, y1, hex) => M.quad([...EP(s0, d), y0], [...EP(s1, d), y0], [...EP(s1, d), y1], [...EP(s0, d), y1], hex);
  const DG = 0x3b3e43, DGF = 0x45484d, GRY = 0x8d9096, GRYD = 0x6b6f75, WHITE = 0xf1eee6, YEL = 0xf2c200, BRICK = 0xa4492f, BRICKD = 0x7e3527, CHAR = 0x3a3b3e, SLATE = 0x46505c, GLS = 0x9fc4d6, DARK = 0x1a1c22, GLASS = 0x2b3a4a;

  /* ---------- 1. deck slab, fascia, parapet, columns ---------- */
  run('deck', () => {
    const tris = T.ShapeUtils.triangulateShape(POLY.map(p => new T.Vector2(p[0], p[1])), []); for (const q of tris) solid.tri([...POLY[q[0]], DECK], [...POLY[q[1]], DECK], [...POLY[q[2]], DECK], 0x3e4146);
    for (let i = 0; i < POLY.length; i++) { const a = POLY[i], b = POLY[(i + 1) % POLY.length], nn = outN(a, b), east = i === 4, o = east ? 0 : 0.7;
      const a2 = [a[0] + nn[0] * o, a[1] + nn[1] * o], b2 = [b[0] + nn[0] * o, b[1] + nn[1] * o];
      /* v150: trim the overhanging fascia at the ramp landing opening (south end of the west edge) so it doesn't overlap the landing at deck height */
      const flen = Math.hypot(b[0] - a[0], b[1] - a[1]), fux = (b[0] - a[0]) / flen, fuy = (b[1] - a[1]) / flen;
      const fsegs = (V150 && i === 0) ? [[0, flen - LAND]] : [[0, flen]];
      for (const [t0, t1] of fsegs) { const a3 = [a[0] + fux * t0, a[1] + fuy * t0], b3 = [a[0] + fux * t1, a[1] + fuy * t1], a4 = [a3[0] + nn[0] * o, a3[1] + nn[1] * o], b4 = [b3[0] + nn[0] * o, b3[1] + nn[1] * o];
        solid.quad([...a4, DECK - 1.15], [...b4, DECK - 1.15], [...b4, DECK], [...a4, DECK], DGF); /* deep dark-grey slab edge */
        solid.quad([...a4, DECK], [...b4, DECK], [...b3, DECK], [...a3, DECK], DG); }
      /* low parapet wall (skip the open landing where the ramp arrives) */
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, ins = east ? 0.55 : 0.12, th = 0.3, H = 1.1;
      const segs = i === 0 ? [[0, len - LAND - 0.0]] : [[0, len]]; /* edge 0 runs north->south: keep the north part, open the last LAND m (south end) */
      for (const [s0, s1] of segs) { const p0 = [a[0] + ux * s0 - nn[0] * ins, a[1] + uy * s0 - nn[1] * ins], p1 = [a[0] + ux * s1 - nn[0] * ins, a[1] + uy * s1 - nn[1] * ins], q0 = [p0[0] - nn[0] * th, p0[1] - nn[1] * th], q1 = [p1[0] - nn[0] * th, p1[1] - nn[1] * th];
        const hex = east ? 0xe3dccb : GRYD; solid.quad([...p0, DECK], [...p1, DECK], [...p1, DECK + H], [...p0, DECK + H], hex); solid.quad([...q0, DECK], [...q1, DECK], [...q1, DECK + H], [...q0, DECK + H], hex); solid.quad([...p0, DECK + H], [...p1, DECK + H], [...q1, DECK + H], [...q0, DECK + H], 0xb9b7b0); }
      /* slim round grey columns under the overhang, every ~6 m (rear + side edges) */
      if (!east) for (let s = 3; s < len - 1; s += 6) { const cx = a[0] + ux * s + nn[0] * 0.25, cy = a[1] + uy * s + nn[1] * 0.25, r = 0.22; for (let k = 0; k < 8; k++) { const t0 = k / 8 * Math.PI * 2, t1 = (k + 1) / 8 * Math.PI * 2; solid.quad([cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, 0], [cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, 0], [cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, DECK - 1.15], [cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, DECK - 1.15], 0x8a8d92); } } }
    /* markings (local frame): white dashed bay lines + lane dashes + big yellow direction arrows, only where there is clear deck */
    const okPt = (x, z) => { const [e, n] = L2W(x, z); return inPoly(POLY, e, n) && dEdge(POLY, e, n) > 1.6 && !(x > -34 && x < 8.5 && z > -11.5 && z < 12.5); };
    const line = (x0, z0, x1, z1, w, hex) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), nx = -dz / l * w / 2, nz = dx / l * w / 2; solid.quad([...L2W(x0 + nx, z0 + nz), DECK + 0.03], [...L2W(x1 + nx, z1 + nz), DECK + 0.03], [...L2W(x1 - nx, z1 - nz), DECK + 0.03], [...L2W(x0 - nx, z0 - nz), DECK + 0.03], hex); };
    for (const [za, zb] of [[-22, -15.5], [14.5, 21]]) for (let x = -52; x <= 14; x += 2.6) if (okPt(x, za) && okPt(x, zb)) line(x, za, x, zb, 0.12, WHITE);
    for (const z of [-14, 13.5]) for (let x = -52; x < 14; x += 3) if (okPt(x, z) && okPt(x + 1.5, z)) line(x, z, x + 1.5, z, 0.12, WHITE);
    const arrow = (x, z, dir) => { const L = 3.4; line(x - dir * L / 2, z, x + dir * L * 0.2, z, 0.5, YEL); const a = L2W(x + dir * L / 2, z), b = L2W(x + dir * L * 0.1, z - 0.9), c = L2W(x + dir * L * 0.1, z + 0.9); solid.tri([...a, DECK + 0.03], [...b, DECK + 0.03], [...c, DECK + 0.03], YEL); };
    for (const [x, z, d] of [[-30, -12.8, 1], [-44, 15.8, -1], [-18, 17.5, 1], [-18, -18.5, -1], [-46, -12.8, 1], [-30, 12.8, -1]]) if (okPt(x, z)) arrow(x, z, d);
    /* a few parked cars + lamp posts */
    const cars = [0xb9bcc2, 0x2a3d66, 0x8c1f24, 0xe6e6e2, 0x3a4a3a]; let ci = 0;
    for (const [x, z] of [[-48, -18.6], [-40.4, -18.6], [-25.2, -18.6], [-14.8, -18.6], [-45.4, 18.4], [-32.4, 18.4], [-22, 18.4], [-12, 18.4], [10.5, -3], [10.5, 5]]) if (okPt(x, z)) { const hex = cars[ci++ % cars.length]; boxL(solid, x - 1.0, x + 1.0, z - 2.2, z + 2.2, DECK + 0.15, DECK + 0.95, hex); boxL(solid, x - 0.85, x + 0.85, z - 1.1, z + 1.0, DECK + 0.95, DECK + 1.45, 0x22303c); }
    for (const [x, z] of [[-50, 0], [-30, -17], [-30, 17], [-14, -17], [-14, 17], [10, -9], [10, 9]]) if (okPt(x, z)) { boxL(solid, x - 0.07, x + 0.07, z - 0.07, z + 0.07, DECK, DECK + 5.2, 0x2b2d31); boxL(glow, x - 0.3, x + 0.3, z - 0.3, z + 0.3, DECK + 5.2, DECK + 5.45, 0xfff1c8); (window.__ieLampRegistry ||= []).push({src:'v149 car park',ver:149,owner:()=>(S.getObjectByName('v149-deck')),base:[warp(...L2W(x,z)).x,DECK,warp(...L2W(x,z)).z],head:[warp(...L2W(x,z)).x,DECK+5.325,warp(...L2W(x,z)).z],bridge:true,merged:()=>S.getObjectByName('v149-deck')?.children||[]}); window.__ieLampChanged?.(); }
    /* collision: tower + block keep their v146 solids (v146 'solids' + block solid below); deck edge handled in corrSolid */
  });

  /* ---------- 2. residential block on the deck (5 storeys, west/inland of the tower) ---------- */
  run('block', () => { const X0 = -33, X1 = 0, Z0 = -10.5, Z1 = 11.5, FH = 3.1, NF = V150 ? 4 : 5, H = FH * NF, y0 = DECK, TOPY = y0 + H, ZM = (Z0 + Z1) / 2;
    boxL(solid, X0, X1, Z0, Z1, y0, TOPY, SLATE); boxL(solid, X0 - 0.15, X1 + 0.15, Z0 - 0.15, Z1 + 0.15, TOPY, TOPY + 0.45, 0x2c3138);
    boxL(solid, X0 - 0.45, X1 + 0.45, Z0 - 0.45, Z1 + 0.45, y0, y0 + 0.75, 0x23272d); /* dark soffit / overhang band at deck level */
    /* rear (west) face: dark charcoal brick, regular grid of small dark-framed square windows in two pairs of columns, recessed white-door strip with glass balustrades, small metal balconies on the left (north) corner */
    boxL(solid, X0 - 0.06, X0, Z0, Z1, y0 + 0.75, TOPY, CHAR);
    for (let f = 0; f < NF; f++) { const y = y0 + 1.0 + f * FH;
      for (const z of [ZM - 8.4, ZM - 5.4, ZM + 5.4, ZM + 8.4]) { boxL(solid, X0 - 0.14, X0 - 0.06, z - 0.7, z + 0.7, y + 0.5, y + 1.9, DARK); boxL(solid, X0 - 0.17, X0 - 0.14, z - 0.55, z + 0.55, y + 0.65, y + 1.75, GLASS); boxL(glow, X0 - 0.2, X0 - 0.17, z - 0.5, z + 0.5, y + 0.7, y + 1.7, 0xffd9a0); }
      boxL(solid, X0 - 0.12, X0 - 0.06, ZM - 1.6, ZM + 1.6, y + 0.1, y + 2.4, 0x14161a); /* recessed strip */
      boxL(solid, X0 - 0.2, X0 - 0.12, ZM - 1.2, ZM + 1.2, y + 0.15, y + 2.2, WHITE); boxL(solid, X0 - 0.22, X0 - 0.2, ZM - 0.05, ZM + 0.05, y + 0.15, y + 2.2, 0x777777);
      boxL(solid, X0 - 0.7, X0 - 0.5, ZM - 1.5, ZM + 1.5, y + 0.2, y + 1.2, GLS); /* glass balustrade */
      boxL(solid, X0 - 0.9, X0 - 0.06, Z0 + 0.3, Z0 + 1.9, y - 0.05, y + 0.1, 0x55595e); boxL(solid, X0 - 0.9, X0 - 0.82, Z0 + 0.3, Z0 + 1.9, y + 0.05, y + 1.0, 0x1a1c20); } /* small metal balcony, left corner */
    /* north/south/east faces: glass-balustrade balconies stacked up the side */
    for (const [zf, out] of [[Z1, 1], [Z0, -1]]) for (let f = 0; f < NF; f++) { const y = y0 + 0.9 + f * FH; for (let x = X0 + 2.5; x < X1 - 1.5; x += 4.6) { boxL(solid, x - 1.0, x + 1.0, zf, zf + out * 0.06, y + 0.55, y + 2.0, GLASS); boxL(glow, x - 0.9, x + 0.9, zf + out * 0.06, zf + out * 0.09, y + 0.65, y + 1.9, 0xffd9a0);
      boxL(solid, x - 1.4, x + 1.4, Math.min(zf, zf + out * 1.5), Math.max(zf, zf + out * 1.5), y + 0.35, y + 0.5, 0xbdb8ab); boxL(solid, x - 1.4, x + 1.4, zf + out * 1.45, zf + out * 1.5, y + 0.5, y + 1.45, GLS); } }
    /* roof: two antenna masts + plant */
    for (const [x, z, h] of [[-24, -4, 6.5], [-12, 5, 5.2]]) { boxL(solid, x - 0.05, x + 0.05, z - 0.05, z + 0.05, TOPY + 0.45, TOPY + 0.45 + h, 0xcfd2d6); boxL(solid, x - 0.6, x + 0.6, z - 0.03, z + 0.03, TOPY + 0.45 + h * 0.8, TOPY + 0.45 + h * 0.8 + 0.12, 0xcfd2d6); }
    boxL(solid, -29, -26, 2, 4.5, TOPY + 0.45, TOPY + 1.7, 0x8a9098); boxL(solid, -18, -14.5, -6, -3, TOPY + 0.45, TOPY + 1.5, 0x8a9098);
    if (fx.addSolid) fx.addSolid([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]].map(([x, z]) => L2W(x, z)));
    info.block = { storeysAboveDeck: NF, topH: TOPY };
  });

  /* ---------- 3. rear ground level (west face, under the deck) ---------- */
  run('rear', () => { const FASC = DECK - 1.15, hz = 4.4;
    boxE(solid, 0, LE, -0.05, 0.12, 0, FASC, 0x8b8d90); /* painted grey wall up to the slab */
    boxE(solid, 0, LE, -0.1, 0.18, 0, hz, BRICK); boxE(solid, 0, LE, -0.12, 0.2, hz, hz + 0.35, GRY); /* red/orange brick base + grey horizontal band */
    for (let s = 1; s < LE; s += 5) boxE(solid, s - 0.25, s + 0.25, -0.2, 0.25, 0, hz + 0.35, 0x4a4d52); /* dark grey vertical piers */
    /* north end (ramp is still low): big dark-glazed window in grey frame, yellow/black hazard strip, spiky anti-climb guard + grey metal gate, small grey box */
    const nE = s => LE - s; /* distance from north end -> s */
    boxE(solid, nE(11), nE(5.5), -0.22, 0.3, 0.9, 3.5, 0x6b6f75); boxE(solid, nE(10.6), nE(5.9), -0.3, 0.32, 1.2, 3.2, 0x16202a); boxE(glow, nE(10.4), nE(6.1), -0.34, -0.3, 1.3, 3.1, 0x3b5a73);
    for (let s = nE(11.4); V150 ? s < nE(4.8) : s > nE(4.8); s += V150 ? 0.7 : -0.7) boxE(solid, s - 0.17, s + 0.17, -0.25, 0.3, 0.1, 0.5, s * 7 % 2 > 1 ? YEL : 0x111111); /* hazard stripe */
    boxE(solid, nE(3.6), nE(0.8), -0.3, 0.3, 0, 2.3, 0x6e7479); boxE(solid, nE(3.2), nE(1.2), -0.34, 0.3, 0.1, 2.15, 0x555a60); /* grey metal gate */
    for (let s = nE(3.7); s < nE(0.7) + 0.01; s += 0.3) { const [e, n] = EP(s, -0.36), [e2, n2] = EP(s + 0.15, -0.5); solid.tri([e, n, 2.3], [e + (e2 - e) * 0.6, n + (n2 - n) * 0.6, 2.3], [e2, n2, 2.85], 0x9a9da2); } /* spiky fan guard */
    boxE(solid, nE(12.5), nE(11.6), -0.3, 0.1, 0, 0.8, 0x777b80);
    /* under-ramp wall (south of the glazing): louvred vent, mesh cage with red fire box, pair of dark double doors in brick */
    boxE(solid, 24, 41, -0.12, 0.3, 0, hz, BRICKD);
    boxE(solid, 21.2, 23.8, -0.2, 0.22, 1.7, 3.5, 0x777b80); for (let y = 1.85; y < 3.4; y += 0.22) boxE(solid, 21.35, 23.65, -0.32, 0.22, y, y + 0.1, 0x2a2d31); /* louvre */
    boxE(solid, 28, 31.5, -0.5, 0.2, 0, 2.6, 0x4e5257); for (let s = 28.2; s < 31.5; s += 0.35) boxE(solid, s, s + 0.05, -0.55, 0.2, 0.05, 2.55, 0x9aa0a6); boxE(solid, 29.2, 30.3, V150 ? 0.31 : -0.45, V150 ? 0.42 : -0.2, 0.9, 1.7, 0xc01820); /* mesh cage + red fire box */
    boxE(solid, 34.5, 37.8, -0.28, 0.25, 0, 2.6, 0x23262b); boxE(solid, 34.6, 36.1, V150 ? 0.31 : -0.32, V150 ? 0.35 : -0.28, 0.1, 2.5, 0x14161a); boxE(solid, 36.2, 37.7, V150 ? 0.31 : -0.32, V150 ? 0.35 : -0.28, 0.1, 2.5, 0x14161a);
    info.rear = true; });

  /* ---------- 4. access ramp along the rear (west) wall, rising from the north end up to the deck at the south end ---------- */
  run('ramp', () => { const N = 24, surf = [], span = LR;
    for (let k = 0; k <= N; k++) { const sN = span * k / N, s = LE - sN, h = rampH(sN); surf.push({ s, h }); }
    for (let k = 0; k < N; k++) { const a = surf[k], b = surf[k + 1];
      const q = (s, d, y) => [...EP(s, d), y];
      solid.quad(q(a.s, RD0, a.h), q(b.s, RD0, b.h), q(b.s, RD1, b.h), q(a.s, RD1, a.h), 0x4a4d52); /* tarmac-grey surface */
      solid.quad(q(a.s, RD0, a.h - 0.5), q(b.s, RD0, b.h - 0.5), q(b.s, RD1, b.h - 0.5), q(a.s, RD1, a.h - 0.5), 0x5a5d62); /* underside slab */
      for (const [d, hex] of [[RD1, GRY], [RD1 - 0.3, GRY]]) solid.quad(q(a.s, d, a.h), q(b.s, d, b.h), q(b.s, d, b.h + 1.1), q(a.s, d, a.h + 1.1), hex); /* grey-painted concrete parapet, both faces */
      solid.quad(q(a.s, RD1, a.h + 1.1), q(b.s, RD1, b.h + 1.1), q(b.s, RD1 - 0.3, b.h + 1.1), q(a.s, RD1 - 0.3, a.h + 1.1), 0xb9b7b0);
      solid.quad(q(a.s, RD1, a.h - 0.5), q(b.s, RD1, b.h - 0.5), q(b.s, RD1, b.h), q(a.s, RD1, a.h), 0x6e7277); /* slab edge */
      if (k % 4 === 0) { for (const d of [RD1 - 0.2]) { const r = 0.2, [cx, cy] = EP(a.s, d + 0.0); for (let j = 0; j < 6; j++) { const t0 = j / 6 * Math.PI * 2, t1 = (j + 1) / 6 * Math.PI * 2; solid.quad([cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, 0], [cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, 0], [cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, a.h - 0.5], [cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, a.h - 0.5], 0x8a8d92); } } } /* slim support columns */
      /* dashed white centre line */ if (k % 2 === 0) solid.quad(q(a.s, 2.1, a.h + 0.03), q((a.s + b.s) / 2, 2.1, (a.h + b.h) / 2 + 0.03), q((a.s + b.s) / 2, 2.25, (a.h + b.h) / 2 + 0.03), q(a.s, 2.25, a.h + 0.03), WHITE); }
    /* flat landing at the deck end (no outer parapet gap so it joins the deck; parapet kept on the outer side) */
    { const q = (s, d, y) => [...EP(s, d), y]; solid.quad(q(0, V150 ? 0 : RD0, DECK), q(LAND, V150 ? 0 : RD0, DECK), q(LAND, RD1, DECK), q(0, RD1, DECK), 0x4a4d52); for (const d of [RD1, RD1 - 0.3]) solid.quad(q(0, d, DECK), q(LAND, d, DECK), q(LAND, d, DECK + 1.1), q(0, d, DECK + 1.1), GRY); solid.quad(q(0, RD1, DECK + 1.1), q(LAND, RD1, DECK + 1.1), q(LAND, RD1 - 0.3, DECK + 1.1), q(0, RD1 - 0.3, DECK + 1.1), 0xb9b7b0);
      solid.quad(q(0, RD1, DECK - 0.5), q(LAND, RD1, DECK - 0.5), q(LAND, RD1, DECK), q(0, RD1, DECK), 0x6e7277); solid.quad(q(0, RD1, DECK - 0.5), q(0, RD0, DECK - 0.5), q(0, RD0, DECK), q(0, RD1, DECK), 0x6e7277); }
    /* collision: outer parapet strip, banded so it only blocks people standing on the ramp (not the ground-level pocket under it) */
    if (fx.addSolid && !V151) for (let k = 0; k < N; k += 2) { const a = surf[k], b = surf[Math.min(N, k + 2)], lo = Math.min(a.h, b.h) - (V151 ? 2.2 : 1.2); const p = [EP(a.s, RD1 - 0.3), EP(a.s, RD1 + 0.1), EP(b.s, RD1 + 0.1), EP(b.s, RD1 - 0.3)]; fx.addSolid(p, lo, 60); }
    if (fx.addSolid && !V151) fx.addSolid([EP(LAND, RD1 - 0.3), EP(LAND, RD1 + 0.1), EP(0, RD1 + 0.1), EP(0, RD1 - 0.3)], DECK - 1.6, 60);
    info.ramp = { lengthM: Math.round(LR + LAND), widthM: RD1 - RD0, rise: DECK, gradient: +(DECK / LR).toFixed(2) }; });

  /* ---------- walkability ---------- */
  run('walk', () => {
    const gp = window.__groundParts = window.__groundParts || [];
    gp.unshift((x, z, y) => { const e = x, n = -z; if (e < -66 || e > -4 || n < 82 || n > 140) return null;
      const [s, d] = sd(e, n);
      if (d >= (V150 && s <= LAND + 0.05 ? 0 : RD0) && d <= RD1 && s >= -0.2 && s <= LE) { const h = s <= LAND ? DECK : rampH(LE - s); if (V151 ? (h <= 1.5 || y >= h + 0.2) : (h <= 0.6 || y >= h + 1.0)) return h; return null; } /* ground-level people stay under the slab */
      if (inPoly(POLY, e, n) && y > DECK - (V151 ? 2.5 : 1.0)) return DECK;
      return null; });
    /* collision: a corridor polygon (deck outline pushed out ~1 m) hands the decision to fx.corrSolid, which keeps the building solid at ground level, makes the deck edge a wall (open at the landing) */
    const OFF = POLY.map((p, i) => { const a = POLY[(i + POLY.length - 1) % POLY.length], b = POLY[(i + 1) % POLY.length], n1 = outN(a, p), n2 = outN(p, b); let nx = n1[0] + n2[0], ny = n1[1] + n2[1]; const l = Math.hypot(nx, ny) || 1; return [p[0] + nx / l * 1.1, p[1] + ny / l * 1.1]; });
    (fx.corr || (fx.corr = [])).push(OFF);
    const mine = (e, n, r) => { const fy = window.__footY ?? 0; if (V151 && fy > 0.5 && fx.v151Ramp && fx.v151Ramp(e, n)) return false; /* v151: the ramp strip is open to anyone on it; edges are held by the v151 region clamp */ if (fy < DECK - (V151 ? 3.2 : 1.6)) return true;
      const [s, d] = sd(e, n); if (s >= -1.2 && s <= LAND + 1 && d >= -1.6 && d <= RD1) return false; /* open landing */
      return !inPoly(POLY, e, n) || dEdge(POLY, e, n) < 0.45; };
    let prev = fx.corrSolid; Object.defineProperty(fx, 'corrSolid', { configurable: true, get() { return (e, n, r) => { if (inPoly(OFF, e, n)) return mine(e, n, r); return prev ? prev(e, n, r) : false; }; }, set(v) { prev = v; } });
    info.walk = true; });

  /* ---------- meshes ---------- */
  const sm = solid.build(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); const gm = glow.build(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  const grp = new T.Group(); grp.name = 'v149-deck'; S.add(grp); if (sm) { sm.name = 'v149-solid'; grp.add(sm); } if (gm) { gm.name = 'v149-glow'; gm.renderOrder = 2; grp.add(gm); }
  /* ---------- baked-shade re-skin (v146 tower, v148 fronts, this module): vertex colours x fake sun, Basic material dimmed at night, so REAL mode can't turn them black ---------- */
  const shaded = []; const Ld = new T.Vector3(0.45, 0.75, 0.35).normalize();
  const bake = (mesh) => { if (!mesh || mesh.userData.v149 || !mesh.geometry || !mesh.geometry.attributes.color) return false; const g = mesh.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), nn = new T.Vector3();
    for (let i = 0; i + 8 < p.length; i += 9) { a.set(p[i], p[i + 1], p[i + 2]); b.set(p[i + 3], p[i + 4], p[i + 5]); d.set(p[i + 6], p[i + 7], p[i + 8]); nn.crossVectors(b.sub(a), d.sub(a)).normalize(); const f = 0.62 + 0.38 * Math.abs(nn.dot(Ld)); for (let k = 0; k < 9; k++) c[i + k] *= f; }
    g.attributes.color.needsUpdate = true; if (mesh.material && mesh.material.isMeshLambertMaterial) { const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); mesh.material = m; shaded.push(m); } mesh.userData.v149 = true; return true; };
  if (sm) { bake(sm); sm.userData.v149 = true; shaded.push(sm.material); }
  { let k = 0; const go = () => { let n = 0; for (const nm of ['v146-atlantis-solid', 'v148-solid']) { const m = S.getObjectByName(nm); if (m) { if (bake(m)) n++; else if (m.userData.v149) n++; } } info.reskinned = n; if (n < 2 && k++ < 80) setTimeout(go, 800); }; go(); }
  /* ---------- Viper Room panel: off the tower top, onto the Tower Complex front at ground level (panel content untouched) ---------- */
  run('viper', () => { let k = 0; const mv = () => { const g = fx.viper && fx.viper.grp; if (!g) { if (k++ < 90) setTimeout(mv, 1000); return; }
      const F = { e: -9.6 + 0.0756 * 4.3 + 1.0, n: 86.1 + 0.9977 * 4.3 }; const p = warp(F.e, F.n); g.removeFromParent(); S.add(g); g.position.set(p.x, 6.1, p.z); g.rotation.set(0, Math.PI / 2, 0); g.scale.setScalar(0.55); info.viper = { e: F.e, n: F.n, y: 6.1 }; };
    mv(); });
  let last = -9;
  function update(t) { if (t - last < 0.5) return; last = t; const day = fx.env && fx.env.state ? fx.env.state.day : 1; const night = Math.max(0, Math.min(1, (0.55 - day) / 0.35)); const k = 1 - 0.62 * night; for (const m of shaded) if (m) m.color.setScalar(k); }
  console.info('[IE] v149 ready', info);
  return { info, update };
}
