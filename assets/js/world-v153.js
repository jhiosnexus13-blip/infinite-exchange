/* v153 (Dec 2026, preview only). IE_V153=false disables (and v131 goes back to the 4-house curve terrace + 5 m rear plots).
   1. Sturdee Avenue: the v131 terrace now continues SW along the OSM Sturdee Avenue way from the old stop (n~2415) to the
      Beatty Close mouth (the gap beside The Avenue pub); same 5.9 x 8.1 m footprints and spacing as the existing row, no distortion.
      OSM has NO building outlines on the Sturdee curve (checked Dec 2026), so footprints are the row's own proportions, tested
      offline against every OSM / baked footprint and every road (0 overlaps).
   2. Rear of the unlabelled mid-terrace: full-depth garden, timber party fences, a 1.8 m brick rear wall with a gate gap, two bollards
      flanking the gate. UNCERTAIN: garden depth/brick wall/bollard spots are inferred from the OSM service lane behind the row, not surveyed.
      The A and J graffiti (v141) is untouched.
   3. Floating lore label for that house, text only (no number, no street).
   4. Newtown rear gardens + fences (assets/data/newtown-gardens-v153.json, baked offline): lawn/patio plots behind OSM semis/houses and
      the v130 fill plots, 1.8 m timber close-board fences, brick on the Sturdee rear boundary. Merged vertex-colour meshes in 160 m cells,
      distance-culled. Collision: fences are thick solids with 2.6 m gate gaps, and gardens that would otherwise be sealed get extra gaps
      (checked by a flood fill so every garden can be walked out of; 7 sealed ones were dropped). Plain meshes, no sprites. */
export function initV153({ T, S, warp, fx, LITE, LBL }) {
  const info = { built: [], errs: [] }; fx.v153Info = info; window.__fx153 = info;
  if (window.IE_V153 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v153 ' + k, e); info.errs.push(k + ': ' + e); } };
  const Ld = new T.Vector3(0.45, 0.75, 0.35).normalize(); const shaded = [];
  const mat = () => { const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); shaded.push(m); return m; };
  function Merge() {
    const P = [], Cc = [], col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    const W = v => { const p = warp(v[0], v[1]); return [p.x, v[2], p.z]; };
    const tri = (A, B, C, hex) => { col.setHex(hex); const q = [W(A), W(B), W(C)]; a.set(...q[0]); b.set(...q[1]); c.set(...q[2]); const nn = b.sub(a).cross(c.sub(a)).normalize(); const f = 0.62 + 0.38 * Math.abs(nn.dot(Ld));
      for (const v of q) { P.push(v[0], v[1], v[2]); Cc.push(col.r * f, col.g * f, col.b * f); } };
    const quad = (A, B, C, D, hex) => { tri(A, B, C, hex); tri(A, C, D, hex); };
    return { tri, quad, n: () => P.length / 3, build() { if (!P.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.computeBoundingSphere(); const m = new T.Mesh(g, mat()); m.raycast = () => {}; return m; } };
  }
  const grp = new T.Group(); grp.name = 'v153'; S.add(grp);
  const cells = new Map(); /* 160 m cells -> { lawn: Merge, fence: Merge } */
  const cellOf = (e, n) => { const k = Math.floor(e / 160) + ':' + Math.floor(n / 160); let c = cells.get(k); if (!c) { c = { lawn: Merge(), fence: Merge(), e, n }; cells.set(k, c); } return c; };
  const hash = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

  /* ---- garden quads: patio strip beside the house, lawn behind ---- */
  const LAWN = [0x4d7c39, 0x477436, 0x548240, 0x4a7a38], PATIO = [0x9a9a94, 0x8f8f8a, 0xa2a29c];
  function garden(q, st) {
    const c = cellOf((q[0] + q[2]) / 2, (q[1] + q[3]) / 2).lawn, Y = 0.05;
    const P0 = [q[0], q[1]], P1 = [q[2], q[3]], P2 = [q[4], q[5]], P3 = [q[6], q[7]];
    const dep = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]) || 1, pd = LITE ? 0 : Math.min(st ? 3.2 : 2.4, dep * 0.4), t = pd / dep, h = hash(q[0], q[1]);
    const V = (p, y) => [p[0], p[1], y];
    const lc = LAWN[Math.floor(h * 4) % 4];
    if (t > 0) {
      const A = lerp(P0, P3, t), B = lerp(P1, P2, t);
      c.quad(V(P0, Y), V(P1, Y), V(B, Y), V(A, Y), PATIO[Math.floor(h * 3) % 3]);
      c.quad(V(A, Y), V(B, Y), V(P2, Y), V(P3, Y), lc);
    } else c.quad(V(P0, Y), V(P1, Y), V(P2, Y), V(P3, Y), lc);
  }

  /* ---- fences / walls (axis box between two ground points, thickness th, height 0..h) ---- */
  const TIM = [0x7a5a38, 0x73532f, 0x80603c, 0x6e4f30], TIM_LO = 0x5a4128, TIM_TOP = 0x8d6d46, BRK = 0x8f4630, BRK_TOP = 0x77736c, POST = 0x4a3724;
  function slab(m, ax, ay, bx, by, th, h, hex, hexTop, lowHex) {
    const L = Math.hypot(bx - ax, by - ay); if (L < 0.05) return; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy * th / 2, ny = ux * th / 2;
    const p = (x, y, z) => [x, y, z];
    const a0 = [ax + nx, ay + ny], a1 = [ax - nx, ay - ny], b0 = [bx + nx, by + ny], b1 = [bx - nx, by - ny];
    const low = lowHex && h > 1 ? 0.3 : 0;
    if (low) { m.quad(p(...a0, 0), p(...b0, 0), p(...b0, low), p(...a0, low), lowHex); m.quad(p(...b1, 0), p(...a1, 0), p(...a1, low), p(...b1, low), lowHex); }
    m.quad(p(...a0, low), p(...b0, low), p(...b0, h), p(...a0, h), hex); m.quad(p(...b1, low), p(...a1, low), p(...a1, h), p(...b1, h), hex);
    m.quad(p(...a0, h), p(...b0, h), p(...b1, h), p(...a1, h), hexTop);
    m.quad(p(...a1, 0), p(...a0, 0), p(...a0, h), p(...a1, h), hex); m.quad(p(...b0, 0), p(...b1, 0), p(...b1, h), p(...b0, h), hex);
  }
  function pillar(m, x, y, s, h, hex, top) { const k = s / 2; const q = [[x - k, y - k], [x + k, y - k], [x + k, y + k], [x - k, y + k]];
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; m.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], h], [a[0], a[1], h], hex); }
    m.quad([q[0][0], q[0][1], h], [q[1][0], q[1][1], h], [q[2][0], q[2][1], h], [q[3][0], q[3][1], h], top); }
  let GAP = 2.6; const solids = [];
  function fence(f) {
    const [ax, ay, bx, by, t, gap] = f, L = Math.hypot(bx - ax, by - ay); if (L < 0.4) return;
    const ux = (bx - ax) / L, uy = (by - ay) / L, c = cellOf((ax + bx) / 2, (ay + by) / 2).fence;
    const at = s => [ax + ux * s, ay + uy * s];
    const pieces = gap >= 0 ? [[0, gap - GAP / 2], [gap + GAP / 2, L]] : [[0, L]];
    const hh = hash(ax, ay), brick = t === 1 && window.IE_V154 === false, th /* v154: guessed brick rear boundary -> brown close-board */ = brick ? 0.22 : 0.06, H = 1.8;
    for (const [s0, s1] of pieces) {
      if (s1 - s0 < 0.3) continue; const A = at(s0), B = at(s1);
      slab(c, A[0], A[1], B[0], B[1], th, H, brick ? BRK : TIM[Math.floor(hh * 4) % 4], brick ? BRK_TOP : TIM_TOP, brick ? 0 : TIM_LO);
      const nx = -uy * 0.35, ny = ux * 0.35;
      solids.push([[A[0] + nx, A[1] + ny], [B[0] + nx, B[1] + ny], [B[0] - nx, B[1] - ny], [A[0] - nx, A[1] - ny]]);
    }
    if (gap >= 0 && !LITE) for (const s of [gap - GAP / 2, gap + GAP / 2]) { const p = at(s); pillar(c, p[0], p[1], brick ? 0.4 : 0.14, brick ? 2.1 : 1.95, brick ? BRK : POST, brick ? BRK_TOP : TIM_TOP); }
  }

  /* ---- data ---- */
  const ready = f => { let n = 0; const go = () => { if ((fx.v131Info && fx.v131Info.terrace && fx.v130 !== undefined) || ++n > 30) setTimeout(f, 2500); else setTimeout(go, 700); }; go(); };
  fetch('/assets/data/newtown-gardens-v153.json?v=179').then(r => r.json()).then(D => ready(() => {
    GAP = D.gap || GAP; info.counts = { gardens: D.g.length, fences: D.f.length };
    /* drop gardens whose gate or interior would sit inside something this data did not know about (other modules' solids): never trap, never cut through */
    const C = window.__collide, drop = new Set(); info.dropped = [];
    if (C) {
      D.g.forEach((q, i) => { for (const t of [0.3, 0.55, 0.8]) { const e = (q[0] + q[2]) / 2 * (1 - t) + (q[6] + q[4]) / 2 * t, n = (q[1] + q[3]) / 2 * (1 - t) + (q[7] + q[5]) / 2 * t; if (C(e, -n, 0.3, true)) { drop.add(i); break; } } });
      for (const f of D.f) if (f[5] >= 0) { const L = Math.hypot(f[2] - f[0], f[3] - f[1]), x = f[0] + (f[2] - f[0]) / L * f[5], y = f[1] + (f[3] - f[1]) / L * f[5]; if (C(x, -y, 0.8, true)) for (const g of f[6]) drop.add(g); }
      info.dropped = [...drop];
    }
    run('gardens', () => { D.g.forEach((q, i) => { if (!drop.has(i)) garden(q, q[8] === 1); }); });
    run('fences', () => { for (const f of D.f) if (f[6].some(g => !drop.has(g))) fence(f); });
    run('mesh', () => { for (const c of cells.values()) for (const k of ['lawn', 'fence']) { const m = c[k].build(); if (m) { m.name = 'v153-' + k; m.userData.e = c.e; m.userData.n = c.n; m.renderOrder = 0; grp.add(m); } } info.meshes = grp.children.length; });
    run('solids', () => { if (fx.addSolid) for (const p of solids) fx.addSolid(p, -9, 2.4); info.solids = solids.length; });
    run('bollards', () => { if (window.IE_V154 !== false) { info.bollards = 0; return; } /* v154: guessed gate bollards removed */ const m = Merge(); const BC = 0x4a4d52, BW = 0xe8e8e4;
      for (const [e, n] of D.bol || []) {
        const r = 0.14, N = 8, pts = [...Array(N)].map((_, i) => [e + Math.cos(i / N * 6.2832) * r, n + Math.sin(i / N * 6.2832) * r]);
        for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; m.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 0.78], [a[0], a[1], 0.78], BC); m.quad([a[0], a[1], 0.78], [b[0], b[1], 0.78], [b[0], b[1], 0.86], [a[0], a[1], 0.86], BW); }
        m.quad([pts[0][0], pts[0][1], 0.86], [pts[2][0], pts[2][1], 0.86], [pts[4][0], pts[4][1], 0.86], [pts[6][0], pts[6][1], 0.86], BC);
        if (fx.addSolid) fx.addSolid([[e - 0.35, n - 0.35], [e + 0.35, n - 0.35], [e + 0.35, n + 0.35], [e - 0.35, n + 0.35]], -9, 1.2);
      }
      const mm = m.build(); if (mm) { mm.name = 'v153-bollards'; grp.add(mm); } info.bollards = (D.bol || []).length; });
  })).catch(e => { console.warn('v153 data', e); info.errs.push('data: ' + e); });

  /* ---- lore label over the mid-terrace (text only: no house number, no street) ---- */
  let tries = 0;
  const label = () => { const h = fx.v131Info && fx.v131Info.h23; if (!h) { if (++tries < 60) setTimeout(label, 1000); return; }
    run('label', () => { if (!LBL) return; const l = LBL("JOE'S OLD BEDROOM", '#ffd27a', 1.0); const p = warp(h.c[0], h.c[1]); l.position.set(p.x, 8.6, p.z); S.add(l); info.label = true; }); };
  setTimeout(label, 1500);

  /* ---- night dim + distance cull ---- */
  let lastDay = -1, nextCull = 0;
  function update(t) {
    const day = fx.env && fx.env.state ? fx.env.state.day : 1;
    if (Math.abs(day - lastDay) > 0.02) { lastDay = day; const night = Math.max(0, Math.min(1, (0.55 - day) / 0.35)), k = 1 - 0.62 * night; for (const m of shaded) m.color.setScalar(k); }
    if (t < nextCull) return; nextCull = t + 0.5;
    const W = window.__world, P = W && W.player; if (!P) return; const pe = P.pos.x, pn = -P.pos.z;
    for (const m of grp.children) { if (m.userData.e === undefined) continue; const d = Math.hypot(m.userData.e - pe, m.userData.n - pn); m.visible = d < (LITE ? 260 : 420); }
  }
  console.info('[IE] v153 ready', info);
  return { info, update };
}
