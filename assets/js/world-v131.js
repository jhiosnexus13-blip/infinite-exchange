/* v131 — lean fix pass (preview only). Instanced street-front kit, Newtown park alley,
   community-centre trim, unlabelled Sturdee-curve mid-terrace, Cunningham flats,
   Barnard underpass mural. Houses are never labelled or numbered.
   Toggles (default on): IE_V131=false disables all; IE_V131_FRONTS, IE_V131_PARK,
   IE_V131_TERRACE, IE_V131_FLATS, IE_V131_BARNARD. */
const on = k => window['IE_V131_' + k] !== false;

export function initV131({ T, S, CAM, P, LITE, warp, fx }) {
  const info = { fronts: 0, park: false, flats: false, terrace: false, barnard: false, ready: true };
  if (window.IE_V131 === false) { info.off = true; return { info, update() {} }; }
  fx.v131Info = info; window.__fx131 = info;
  const grp = new T.Group(); grp.name = 'v131'; S.add(grp);
  const phone = !!(LITE || (typeof matchMedia === 'function' && matchMedia('(max-width:640px)').matches));
  const M = (c, x) => new T.MeshBasicMaterial(Object.assign({ color: c, fog: true }, x || {}));
  const box = (c, w, h, d, e, n, y, ry = 0, par = grp) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof c === 'number' ? M(c) : c);
    const p = warp(e, n); m.position.set(p.x, y, p.z); m.rotation.y = ry; par.add(m); return m;
  };
  const solid = (e0, n0, e1, n1, ylo, yhi) => fx.addSolid && fx.addSolid([[e0, n0], [e1, n0], [e1, n1], [e0, n1]], ylo, yhi);
  const gp = window.__groundParts = window.__groundParts || [];

  if (on('FRONTS')) initFronts(T, S, P, LITE, warp, fx, info, phone);
  if (on('PARK')) buildParkAlley(T, S, LITE, warp, fx, info, grp, box, M, solid, gp, phone);
  if (on('FLATS')) buildCunninghamFlats(T, S, LITE, warp, fx, info, grp, box, M, solid, gp, phone);
  if (on('TERRACE')) buildSturdeeTerrace(T, S, LITE, warp, fx, info, grp, box, M, solid);
  if (on('BARNARD')) buildBarnard(T, S, LITE, warp, fx, info, grp, box, M, solid, phone);

  return { info, update() { if (fx.v131Fronts) fx.v131Fronts(); } };
}

/* ---------------- instanced street-front kit, town-wide, streamed / capped ---------------- */
function initFronts(T, S, P, LITE, warp, fx, info, phone) {
  const CAP = phone ? 220 : 480, R = phone ? 80 : 110, MOVE = 18;
  const grp = new T.Group(); grp.name = 'v131-fronts'; S.add(grp);
  const unit = new T.BoxGeometry(1, 1, 1);
  const mk = (col, n, vc) => {
    const m = new T.InstancedMesh(unit, new T.MeshBasicMaterial({ color: col, fog: true }), n);
    m.count = 0; m.frustumCulled = false; m.raycast = () => {};
    if (vc) { m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.material.color.setHex(0xffffff); }
    grp.add(m); return m;
  };
  const brick = mk(0x9a4a32, CAP * 3), upper = mk(0xece4cf, CAP, true), lintel = mk(0x8a3a28, CAP * 4);
  const zig = mk(0x8a3a28, CAP * 6), wall = mk(0xc9a24a, CAP * 2), pillar = mk(0x9a4a32, CAP * 3);
  const lawn = mk(0x4a7a38, CAP), binG = mk(0x2f6b3a, CAP), binK = mk(0x1e1e20, CAP);
  const PASTELS = [0xece4cf, 0xe8d5c4, 0xd9c4b0, 0xc9d6c4, 0xc8d4e0, 0xd5c8e0, 0xe0b868, 0xd8c8b0];
  const o3 = new T.Object3D(), tmpC = new T.Color();
  const put = (im, i, x, y, z, ry, sx, sy, sz) => {
    if (i >= im.instanceMatrix.count) return i;
    o3.position.set(x, y, z); o3.rotation.set(0, ry, 0); o3.scale.set(sx, sy, sz); o3.updateMatrix();
    im.setMatrixAt(i, o3.matrix); return i + 1;
  };
  const st = { cx: 1e9, cz: 1e9, t: -9, tries: 0 };
  function rebuild(px, pz) {
    const list = (fx.v128 && fx.v128.info && fx.v128.info.list && fx.v128.info.list()) || [];
    if (!list.length) { st.tries++; return; }
    let ib = 0, iu = 0, il = 0, iz = 0, iw = 0, ip = 0, ia = 0, ig = 0, ik = 0;
    const cand = [];
    for (const d of list) {
      const dx = d.x - px, dz = d.z - pz, d2 = dx * dx + dz * dz;
      if (d2 > R * R) continue; cand.push([d2, d]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    const n = Math.min(cand.length, CAP);
    const reserved = (e, n) => (e > -150 && e < -130 && n > 2447 && n < 2483) || (e > -62 && e < -52 && n > 2401 && n < 2411);
    for (let i = 0; i < n; i++) {
      const d = cand[i][1], ox = d.ox, oz = d.oz, ang = Math.atan2(ox, oz);
      if (reserved(d.x, -d.z)) continue; /* GYnet palm terrace and one reserved Newtown house stay plain */
      const y0 = d.y0 || 0, seed = (d.seed || 0) + ((d.x * 13 + d.z * 7) | 0);
      const pastel = PASTELS[Math.abs(seed) % PASTELS.length];
      /* two-tone front slabs, slightly proud of the wall */
      const fx_ = d.x + ox * 0.16, fz_ = d.z + oz * 0.16;
      ib = put(brick, ib, fx_, y0 + 1.3, fz_, ang, 7.2, 2.55, 0.12);
      iu = put(upper, iu, fx_, y0 + 4.45, fz_, ang, 7.2, 3.3, 0.12);
      if (upper.setColorAt && iu) upper.setColorAt(iu - 1, tmpC.setHex(pastel));
      /* red-brick lintels over ground windows / door */
      il = put(lintel, il, d.x + ox * 0.2, y0 + 2.15, d.z + oz * 0.2, ang, 1.15, 0.14, 0.14);
      il = put(lintel, il, d.x + ox * 0.2 + (-oz) * 3.2, y0 + 2.25, d.z + oz * 0.2 + ox * 3.2, ang, 1.5, 0.14, 0.14);
      il = put(lintel, il, d.x + ox * 0.2 - (-oz) * 3.2, y0 + 2.25, d.z + oz * 0.2 - ox * 3.2, ang, 1.5, 0.14, 0.14);
      /* dog-tooth / zigzag above some doors */
      if ((seed & 3) !== 2) {
        for (let k = -2; k <= 2; k++) {
          const odd = k & 1;
          iz = put(zig, iz, d.x + ox * 0.22 + (-oz) * k * 0.22, y0 + 2.42 + (odd ? 0.1 : 0), d.z + oz * 0.22 + ox * k * 0.22, ang, 0.2, 0.2, 0.12);
        }
      }
      /* low front wall + pillars + lawn, skipped on tight pavements by seed */
      if ((seed & 5) !== 1) {
        const wx = d.x + ox * 2.7, wz = d.z + oz * 2.7;
        const wcol = (seed & 8) ? 0x9a4a32 : 0xc9a24a;
        /* wall mesh is yellow or red via two instanced sets: use wall for buff, pillar colour for red segments */
        const useRed = !!(seed & 8);
        if (!useRed) iw = put(wall, iw, wx, y0 + 0.4, wz, ang, 5.6, 0.7, 0.22);
        else ib = put(brick, ib, wx, y0 + 0.4, wz, ang, 5.6, 0.7, 0.22);
        for (const s of [-2.7, 0, 2.7]) ip = put(pillar, ip, wx + (-oz) * s, y0 + 0.55, wz + ox * s, ang, 0.32, 1.05, 0.32);
        ia = put(lawn, ia, d.x + ox * 1.7, y0 + 0.04, d.z + oz * 1.7, ang, 5.4, 0.06, 2.2);
      }
      /* bins on the pavement, not every house */
      if ((seed % 5) < 2) {
        const bx = d.x + ox * 3.3 + (-oz) * 1.6, bz = d.z + oz * 3.3 + ox * 1.6;
        ig = put(binG, ig, bx, y0 + 0.5, bz, ang, 0.45, 0.95, 0.42);
        if ((seed % 5) === 0) ik = put(binK, ik, bx + (-oz) * 0.55, y0 + 0.5, bz + ox * 0.55, ang, 0.45, 0.95, 0.42);
      }
    }
    brick.count = ib; upper.count = iu; lintel.count = il; zig.count = iz;
    wall.count = iw; pillar.count = ip; lawn.count = ia; binG.count = ig; binK.count = ik;
    for (const im of [brick, upper, lintel, zig, wall, pillar, lawn, binG, binK]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    info.fronts = n; st.cx = px; st.cz = pz;
  }
  fx.v131Fronts = () => {
    const px = P.pos.x, pz = P.pos.z, t = performance.now() / 1000;
    if (Math.hypot(px - st.cx, pz - st.cz) > MOVE || (t - st.t > 4 && !info.fronts && st.tries < 16)) {
      st.t = t; rebuild(px, pz);
    }
  };
  setTimeout(() => rebuild(P.pos.x, P.pos.z), 1800);
  setTimeout(() => rebuild(P.pos.x, P.pos.z), 4000);
}

/* ---------------- park path, steps, N–S alley, centre trim ---------------- */
function buildParkAlley(T, S, LITE, warp, fx, info, grp, box, M, solid, gp, phone) {
  /* Existing centre stays SOUTH of the park (confirmed). E–W path along the south
     edge continues east to the back of an unlabelled house, then steps down into
     a back alley: south to Beatty Close (steps + ramp), north to Cunningham flats. */
  const EA = -51.2, EC = -49.8, NT = 2478, NJ = 2416.5, NB = 2347.5, DIP = 1.65;
  /* alley slab (sunken) */
  box(0x6a6560, 2.4, 0.08, NT - NB, EC, (NT + NB) / 2, 0.05 - DIP);
  /* brick retaining walls along the alley */
  for (const s of [-1.35, 1.35]) box(0x8a4a33, 0.22, 1.7, NT - NB, EC + s, (NT + NB) / 2, 0.85 - DIP * 0.35);
  /* bow-top rail on the east wall */
  box(0x6f757a, 0.05, 0.05, NT - NB, EC + 1.45, (NT + NB) / 2, 1.55);
  for (let n = NB; n <= NT; n += 2.4) box(0x6f757a, 0.05, 0.9, 0.05, EC + 1.45, n, 1.1);

  /* E–W path from the park (e≈-66, n≈2416.5) to the house back, then steps down */
  /* E–W path continues east along the south of the park, to the back of the
     existing unlabelled house just east of the centre (that house is left plain). */
  box(0x6a6560, 14, 0.06, 2.1, -64, NJ, 0.08);

  /* steps down from the path into the alley (heading east, then down) */
  const STEPS = 6, rise = DIP / STEPS, run = 0.32;
  for (let i = 0; i < STEPS; i++) {
    box(0x8a8680, 2.3, 0.08, run + 0.04, EA + 0.2 + i * run, NJ, 0.08 - rise * (i + 1));
  }
  /* south end: steps + ramp up onto Beatty Close (link around e-79, n2345) */
  for (let i = 0; i < STEPS; i++) {
    box(0x8a8680, 2.3, 0.08, run + 0.04, EC, NB + 0.4 + i * run, 0.05 - DIP + rise * (i + 1));
  }
  box(0x6a6560, 2.4, 0.06, 6, EC - 0.2, NB + 3.6, 0.08); /* landing */
  box(0x6a6560, 28, 0.06, 2.3, -64, 2345.6, 0.08); /* link west to Beatty Close */

  const foot = y => (y == null ? 1.7 : y) - 1.7;
  const along = (x, z) => { const e = x, n = -z; return { e, n }; };
  gp.unshift((x, z, y) => {
    const e = x, n = -z;
    /* sunken alley N–S */
    if (n >= NB + 1.8 && n <= NT - 1.5 && Math.abs(e - EC) < 1.4) return foot(y) >= -DIP - 0.4 ? -DIP : null;
    /* north steps / south steps */
    if (Math.abs(n - NJ) < 1.4 && e > EA - 0.2 && e < EA + STEPS * run + 0.4) {
      const k = Math.max(0, Math.min(STEPS, (e - EA) / run)); return foot(y) >= -rise * k - 0.4 ? -rise * k : null;
    }
    if (Math.abs(e - EC) < 1.4 && n > NB && n < NB + STEPS * run + 1) {
      const k = Math.max(0, Math.min(STEPS, (n - NB) / run)); return foot(y) >= -DIP + rise * k - 0.4 ? -DIP + rise * k : null;
    }
    if (Math.abs(n - 2345.6) < 1.4 && e > -79 && e < -48) return 0.08;
    return null;
  });

  /* community centre trim: windows, door, roof edge, sign, tags — centre stays put */
  const cx = -83, cy = 2406.5, north = 2413.05, west = -96, east = -70;
  /* grey/brown pitched-roof overlay */
  { const sh = new T.Shape([new T.Vector2(-(east - west) / 2 - 0.5, 0), new T.Vector2((east - west) / 2 + 0.5, 0), new T.Vector2(0, 2.4)]);
    const rg = new T.ExtrudeGeometry(sh, { depth: (north - 2400) + 1.2, bevelEnabled: false });
    rg.translate(0, 0, -((north - 2400) + 1.2) / 2);
    const p = warp(cx, cy); const m = new T.Mesh(rg, M(0x6a5344)); m.position.set(p.x, 3.2, p.z); m.rotation.y = Math.PI / 2; grp.add(m); }
  /* white / light-grey windows + door on the north (path) face */
  for (const de of [-9, -4.5, 4.5, 9]) box(0xe8eef2, 1.5, 1.15, 0.08, cx + de, north + 0.06, 1.85);
  box(0xf2f4f6, 1.15, 2.15, 0.08, cx + 1.6, north + 0.07, 1.15); /* door */
  /* grated window for the tags */
  box(0xcfd6dc, 1.4, 1.1, 0.08, cx - 2.2, north + 0.07, 1.7);
  for (const dy of [-0.35, 0, 0.35]) box(0x4a4a4e, 1.35, 0.04, 0.04, cx - 2.2, north + 0.12, 1.7 + dy);
  for (const dx of [-0.45, 0, 0.45]) box(0x4a4a4e, 0.04, 1.05, 0.04, cx - 2.2 + dx, north + 0.12, 1.7);

  /* public building sign on the north face */
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 220;
    const g = c.getContext('2d');
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 1024, 220);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 196);
    g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 64px Arial,sans-serif'; g.fillText('NEWTOWN', 512, 80);
    g.font = 'bold 52px Arial,sans-serif'; g.fillText('Community Centre', 512, 150);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(4.6, 1.0), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, fog: true, depthWrite: true }));
    const p = warp(cx, north + 0.14); m.position.set(p.x, 3.05, p.z); grp.add(m); }

  /* keep the existing tags on the north wall, under the grated window: OOPS! , A beside, J under. Public wall, no names. */
  { const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(0,0,0,0)';
    g.font = 'bold 92px Impact,Arial Black,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#f4f4f0'; g.strokeStyle = '#d8d8d4'; g.lineWidth = 2;
    g.fillText('OOPS!', 40, 300); g.strokeText('OOPS!', 40, 300);
    g.font = 'bold 70px Impact,Arial Black,sans-serif';
    g.fillText('A', 400, 220);
    g.font = 'bold 64px Impact,Arial Black,sans-serif';
    g.fillText('J', 300, 430);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true }));
    const p = warp(cx - 2.2, north + 0.13); m.position.set(p.x, 1.15, p.z); grp.add(m); }

  info.park = true;
}

/* ---------------- Cunningham Avenue flats, same language as Beatty Close ---------------- */
function buildCunninghamFlats(T, S, LITE, warp, fx, info, grp, box, M, solid, gp, phone) {
  const x0 = -88, x1 = -46, L = x1 - x0, xc = (x0 + x1) / 2, nf = 2474, D = 9, nc = nf - D / 2, H = 5.8;
  const BR = 0x8a4a33, CR = 0xe9e2cf, WH = 0xf4f6f8, GR = 0x8c9298, TL = 0x34302e;
  box(BR, L, H, D, xc, nc, H / 2);
  /* pitched roof */
  { const sh = new T.Shape([new T.Vector2(-(D + 0.6) / 2, 0), new T.Vector2((D + 0.6) / 2, 0), new T.Vector2(0, 3.2)]);
    const rg = new T.ExtrudeGeometry(sh, { depth: L + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(L + 0.6) / 2);
    const p = warp(xc, nc); const m = new T.Mesh(rg, M(TL)); m.position.set(p.x, H, p.z); m.rotation.y = Math.PI / 2; grp.add(m); }
  for (const s2 of [-1, 1]) {
    const sl = Math.hypot(D / 2 + 0.3, 3.2), ang = Math.atan2(3.2, D / 2 + 0.3);
    box(WH, 0.18, 0.3, sl, x0 - 0.35, nc + s2 * (D / 2 + 0.3) / 2, H + 1.6, 0);
  }
  for (let x = x0 + 4; x < x1 - 2; x += 9.5) box(0x8f5a40, 0.9, 1.6, 0.9, x, nc, H + 3.2);
  for (let x = x0 + 2.4; x < x1 - 1; x += 4.8) for (const y of [1.5, 4.3]) box(WH, 1.3, 1.2, 0.1, x, nf + 0.06, y);
  for (const y of [1.5, 4.3]) box(WH, 0.1, 1.1, 1.7, x0 - 0.06, nc - 1.2, y);
  box(CR, L, 0.25, 1.7, xc, nf + 0.85, 2.9); box(CR, L, 0.9, 0.14, xc, nf + 1.7, 3.45);
  box(GR, L, 0.06, 0.06, xc, nf + 1.7, 4.15);
  for (let x = x0; x <= x1; x += 2) box(GR, 0.05, 0.3, 0.05, x, nf + 1.7, 4.0);
  for (let x = x0 + 1; x <= x1; x += 6.4) box(CR, 0.25, 2.8, 0.25, x, nf + 1.55, 1.4);
  /* two outside stairs onto the walkway (visual + a cheap ground ramp) */
  for (const sx of [x0 + 6, x1 - 10]) {
    box(CR, 1.6, 0.25, 1.6, sx - 0.8, nf + 2.6, 2.9);
    const len = Math.hypot(4, 2.9);
    const m = box(GR, 0.18, len, 1.1, sx + 2, nf + 2.6, 1.45, 0);
    m.rotation.z = Math.atan2(2.9, 4);
    box(CR, 0.2, 1.1, 1.6, sx - 1.6, nf + 2.6, 2.4);
  }
  solid(x0, nc - D / 2, x1, nf + 0.4, -9, 9);
  gp.unshift((x, z) => {
    const e = x, n = -z;
    if (e > x0 - 0.4 && e < x1 + 0.4 && n > nf + 0.2 && n < nf + 2.0 && Math.abs((n) - (nf + 1.1)) < 1.0)
      return 2.9; /* first-floor walkway */
    return null;
  });
  /* street-name plaque on the west gable — a street sign, not a home label */
  { const c = document.createElement('canvas'); c.width = 512; c.height = 86;
    const k = c.getContext('2d');
    k.fillStyle = '#1f5c3a'; k.fillRect(0, 0, 512, 86);
    k.strokeStyle = '#f4f4ee'; k.lineWidth = 6; k.strokeRect(8, 8, 496, 70);
    k.fillStyle = '#f4f4ee'; k.font = 'bold 40px Arial,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText('CUNNINGHAM AVENUE', 256, 46);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const bs = new T.Mesh(new T.PlaneGeometry(2.2, 0.36), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }));
    const bw = warp(x0 - 0.12, nc + 1.5); bs.position.set(bw.x, 2.9, bw.z); bs.rotation.y = -Math.PI / 2; S.add(bs); }
  info.flats = true;
}

/* ---------------- unlabelled 4-house cream terrace on the Sturdee curve ---------------- */
function buildSturdeeTerrace(T, S, LITE, warp, fx, info, grp, box, M, solid) {
  /* Mid-terrace of four, east side of the Sturdee Avenue curve, north of the
     community centre. Cream render upper, red-brick ground, grey roof. No number, no name. */
  const U = [-0.35538791648674556, -0.9347189036363873];
  const N = [0.9347189036363873, -0.35538791648674556];
  const mid = [-129.46913123772703, 2434.157273856011];
  const SS = [-9, -3, 3, 9], HW = 2.95, HD = 4.05, H = 6.2, MID = 2;
  const at = (s, u, v) => [mid[0] + U[0] * s + N[0] * v, mid[1] + U[1] * s + N[1] * v];
  const ry = Math.atan2(-N[0], N[1]); /* front faces the road (−N) */
  const CREAM = 0xece4cf, BRICK = 0x9a4a32, ROOF = 0x5b6068, WH = 0xf4f6f8, DOOR = 0xf2f4f6;
  const ptsOf = s => {
    const c = at(s, 0, 0);
    return [[-HW, -HD], [HW, -HD], [HW, HD], [-HW, HD]].map(([u, v]) => [c[0] + U[0] * u + N[0] * v, c[1] + U[1] * u + N[1] * v]);
  };
  for (let i = 0; i < 4; i++) {
    const s = SS[i], c = at(s, 0, 0);
    box(BRICK, HW * 2, 2.7, HD * 2, c[0], c[1], 1.35, ry);
    box(CREAM, HW * 2 + 0.04, 3.3, HD * 2 + 0.04, c[0], c[1], 4.35, ry);
    /* grey pitched roof */
    { const sh = new T.Shape([new T.Vector2(-HD - 0.3, 0), new T.Vector2(HD + 0.3, 0), new T.Vector2(0, 2.4)]);
      const rg = new T.ExtrudeGeometry(sh, { depth: HW * 2 + 0.4, bevelEnabled: false }); rg.translate(0, 0, -(HW * 2 + 0.4) / 2);
      const p = warp(c[0], c[1]); const m = new T.Mesh(rg, M(ROOF)); m.position.set(p.x, H, p.z); m.rotation.y = ry; grp.add(m); }
    box(0x9a4a32, 0.7, 1.4, 0.55, ...at(s, 0, 0.4), H + 2.2, ry); /* chimney */
    /* front door (white uPVC) + zigzag + lintels + windows */
    const door = at(s, 0, -HD - 0.08);
    box(DOOR, 0.95, 2.05, 0.08, door[0], door[1], 1.05, ry);
    box(WH, 1.15, 0.12, 0.1, ...at(s, 0, -HD - 0.1), 2.18, ry);
    /* red-brick zigzag / dog-tooth above the door */
    for (let k = -2; k <= 2; k++) box(0x8a3a28, 0.2, 0.2, 0.12, ...at(s, k * 0.22, -HD - 0.14), 2.42 + (k & 1 ? 0.1 : 0), ry);
    /* windows + red-brick lintels, both floors */
    for (const u of [-1.7, 1.7]) {
      box(WH, 1.15, 1.1, 0.08, ...at(s, u, -HD - 0.08), 1.55, ry);
      box(0x8a3a28, 1.3, 0.14, 0.12, ...at(s, u, -HD - 0.12), 2.2, ry);
      box(WH, 1.15, 1.1, 0.08, ...at(s, u, -HD - 0.08), 4.35, ry);
      box(0x8a3a28, 1.3, 0.14, 0.12, ...at(s, u, -HD - 0.12), 5.0, ry);
    }
    /* low brick front wall with pillars, lawn, bins */
    box(0x9a4a32, HW * 2 - 0.6, 0.7, 0.22, ...at(s, 0, -HD - 2.6), 0.35, ry);
    for (const u of [-HW + 0.15, HW - 0.15]) box(0x9a4a32, 0.34, 1.05, 0.34, ...at(s, u, -HD - 2.6), 0.52, ry);
    box(0x4a7a38, HW * 2 - 0.8, 0.06, 2.2, ...at(s, 0, -HD - 1.4), 0.04, ry);
    box(0x2f6b3a, 0.45, 0.95, 0.42, ...at(s, 1.5, -HD - 3.15), 0.48, ry);
    box(0x1e1e20, 0.45, 0.95, 0.42, ...at(s, 2.05, -HD - 3.15), 0.48, ry);
    const pts = ptsOf(s);
    const rec = { p: pts, x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])), h: H, storeys: 2 };
    if (i === MID) rec.special = 'bedroom-23';
    if (fx.COL && fx.COLC) {
      for (let a = Math.floor(rec.x0 / fx.COLC); a <= Math.floor(rec.x1 / fx.COLC); a++)
        for (let b = Math.floor(rec.y0 / fx.COLC); b <= Math.floor(rec.y1 / fx.COLC); b++) {
          const k = a + ':' + b;
          (fx.COL.get(k) || fx.COL.set(k, []).get(k)).push(rec);
        }
    }
    solid(rec.x0, rec.y0, rec.x1, rec.y1, -9, 9);
  }
  /* diamond motif on both gable ends of the block */
  const diamond = (s, end) => {
    const m = box(0x8a3a28, 0.7, 0.7, 0.1, ...at(s, end * (HW + 0.06), 0.2), 4.6, ry);
    m.rotation.x = 0; m.rotation.z = Math.PI / 4;
  };
  diamond(SS[0], 1); diamond(SS[3], -1);
  try { if (fx.v128 && fx.v128.info) fx.v128.info.dirty = 1; } catch (_) {}
  info.terrace = true;
  info.house23 = { e: -130.54, n: 2431.35 };
}

/* ---------------- Barnard underpass mural + path + west terraces ---------------- */
function buildBarnard(T, S, LITE, warp, fx, info, grp, box, M, solid, phone) {
  const BE = -63, BN = 2131.24, DT = 6.6;
  /* dirt track under the deck, N–S along the old railway */
  box(0x6b5340, 6.2, 0.07, 42, BE, BN, 0.07);
  box(0x5a4636, 5.2, 0.04, 28, BE, BN, 0.1);
  /* long grass either side of the track */
  for (const s of [-4.2, 4.2]) {
    box(0x3d5a2e, 2.8, 0.35, 36, BE + s, BN, 0.22);
    if (!phone) for (let n = BN - 16; n < BN + 16; n += 1.8)
      box(0x4a6a32, 0.08, 0.7 + ((n * 13) % 5) * 0.06, 0.08, BE + s + ((n * 5) % 7) * 0.08, n, 0.45);
  }
  /* palisade fence along the west of the track / field edge */
  for (let n = BN - 20; n <= BN + 22; n += 0.55) box(0x3a3d42, 0.05, 1.7, 0.05, BE - 5.6, n, 0.85);
  box(0x3a3d42, 0.05, 0.05, 42, BE - 5.6, BN, 1.65);
  box(0x3a3d42, 0.05, 0.05, 42, BE - 5.6, BN, 1.15);

  /* youth-club mural on both inner abutment walls (under the deck, facing the path) */
  const mural = makeMural(T);
  for (const [e, ry] of [[BE - 3.15, Math.PI / 2], [BE + 3.15, -Math.PI / 2]]) {
    const m = new T.Mesh(new T.PlaneGeometry(10.5, 4.2), mural);
    const p = warp(e, BN); m.position.set(p.x, 2.2, p.z); m.rotation.y = ry; grp.add(m);
  }
  /* concrete lining already exists from v115; a slight inner concrete skin */
  box(0x9a9a94, 0.18, 5.2, 14, BE - 3.35, BN, 2.6);
  box(0x9a9a94, 0.18, 5.2, 14, BE + 3.35, BN, 2.6);

  /* terraces west of the sports ground, backs (east) onto the field. Unlabelled. */
  const frontE = -96, backE = -86, rowN0 = 2142, houseN = 7.2;
  for (let i = 0; i < 4; i++) {
    const n = rowN0 + i * (houseN + 1.0), special = i === 3; /* northernmost end-terrace, by the bridge path */
    const midN = n + houseN / 2, midE = (frontE + backE) / 2;
    if (special) {
      box(0xe8e4d8, backE - frontE, 5.4, houseN, midE, midN, 2.7); /* off-white render */
      box(0x2a2a2c, (backE - frontE) + 0.6, 0.3, houseN + 0.5, midE, midN, 5.55); /* dark roof */
      box(0x9a4a32, 1.6, 2.2, 1.5, frontE - 0.9, midN, 1.1); /* small brick porch */
      box(0xf4f4f0, 0.9, 2.0, 0.08, frontE - 1.55, midN, 1.05); /* white door */
      box(0x9a4a32, 6.5, 0.65, 0.22, frontE - 3.2, midN, 0.35); /* low wall */
      box(0x5a5a58, 3.4, 0.05, 4.2, frontE - 5.0, midN + 2.4, 0.06); /* driveway */
    } else {
      box(0x9a4a32, backE - frontE, 2.6, houseN, midE, midN, 1.3);
      box(0xece4cf, backE - frontE, 3.0, houseN, midE, midN, 4.1);
      box(0x5b6068, (backE - frontE) + 0.5, 0.25, houseN + 0.4, midE, midN, 5.7);
      box(0xf4f4f0, 0.9, 2.0, 0.08, frontE - 0.06, midN, 1.05);
    }
    /* back gardens onto the field */
    box(0x4a7a38, 7.5, 0.05, houseN - 0.4, backE + 4.0, midN, 0.05);
    box(0x6b4a32, 0.1, 1.5, houseN - 0.2, backE + 0.2, midN, 0.75);
    box(0x6b4a32, 0.1, 1.5, houseN - 0.2, backE + 7.6, midN, 0.75);
    solid(frontE - 1, n, backE + 0.4, n + houseN, -9, 9);
  }
  info.barnard = true;
}

function makeMural(T) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 420;
  const g = c.getContext('2d');
  g.fillStyle = '#6a7a8a'; g.fillRect(0, 0, 1024, 420);
  /* weathered concrete wash */
  g.fillStyle = 'rgba(180,180,170,0.35)'; g.fillRect(0, 0, 1024, 420);
  /* yellow sun */
  g.fillStyle = '#f5d031'; g.beginPath(); g.arc(140, 90, 55, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    g.strokeStyle = '#f5d031'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(140 + Math.cos(a) * 64, 90 + Math.sin(a) * 64);
    g.lineTo(140 + Math.cos(a) * 86, 90 + Math.sin(a) * 86); g.stroke();
  }
  /* white smiley outline */
  g.strokeStyle = '#f4f4f0'; g.lineWidth = 7;
  g.beginPath(); g.arc(300, 110, 48, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(282, 98, 5, 0, Math.PI * 2); g.fillStyle = '#f4f4f0'; g.fill();
  g.beginPath(); g.arc(318, 98, 5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(300, 118, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  /* green peace sign */
  g.strokeStyle = '#2faf4a'; g.lineWidth = 8;
  g.beginPath(); g.arc(430, 110, 46, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(430, 64); g.lineTo(430, 156);
  g.moveTo(430, 110); g.lineTo(430 - 32, 110 + 32);
  g.moveTo(430, 110); g.lineTo(430 + 32, 110 + 32); g.stroke();
  /* yellow pineapple, blue crown */
  g.fillStyle = '#f0c430';
  g.beginPath(); g.ellipse(560, 130, 28, 48, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c9a020'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(540, 95 + i * 16); g.lineTo(580, 110 + i * 16); g.stroke(); }
  g.fillStyle = '#2a6ad4';
  for (let i = -2; i <= 2; i++) {
    g.beginPath(); g.moveTo(560 + i * 10, 82); g.lineTo(560 + i * 10 - 6, 58); g.lineTo(560 + i * 10 + 6, 58); g.fill();
  }
  /* row of cartoon dog heads */
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 90, y = 250;
    g.fillStyle = ['#e8d2a8', '#c4a06a', '#f0e0c0', '#d8b07a', '#eee0c4', '#c9a872'][i];
    g.beginPath(); g.arc(x, y, 28, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x - 22, y - 22, 10, 14, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + 22, y - 22, 10, 14, 0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x - 8, y - 4, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 8, y - 4, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x, y + 8, 6, 4, 0, 0, Math.PI * 2); g.fill();
  }
  /* blue train */
  g.fillStyle = '#1f6feb';
  g.fillRect(720, 230, 160, 48); g.fillRect(700, 250, 28, 28);
  g.fillStyle = '#cfe8ff'; g.fillRect(735, 240, 28, 22); g.fillRect(775, 240, 28, 22); g.fillRect(815, 240, 28, 22);
  g.fillStyle = '#222'; g.beginPath(); g.arc(745, 285, 12, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(850, 285, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#3a3a3a'; g.fillRect(860, 220, 12, 16);
  /* tags */
  const tags = [['DOPE', 80, 360, '#ffef5a'], ['MOWN', 250, 380, '#f4f4f0'], ['GOAL!', 430, 365, '#7dff6a'], ['GRIFF', 640, 355, '#ff8fc8'], ['DON', 850, 375, '#9ad8ff']];
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const [txt, x, y, col] of tags) {
    g.save(); g.translate(x, y); g.rotate((x % 17 - 8) * 0.012);
    g.font = 'bold 48px Impact,Arial Black,sans-serif';
    g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 3;
    g.strokeText(txt, 0, 0); g.fillText(txt, 0, 0); g.restore();
  }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  return new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, fog: true, depthWrite: true, toneMapped: false });
}
