/* v131/v132/v134 — lean fix pass (preview only). Instanced street-front kit, Newtown park alley,
   community-centre trim, Sturdee-curve terrace, Cunningham flats,
   Barnard underpass mural. Names are never painted; front doors may show an OSM housenumber.
   v132: kit no longer spawns facade boxes in the road (road-clearance + trim-only);
   drop the black upper-instance layer; continuous enterable Sturdee-curve row;
   Cunningham flats on the N–S avenue; OOPS!/A/J on the west wall of the centre.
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
  const mk = (col, n) => {
    const m = new T.InstancedMesh(unit, new T.MeshBasicMaterial({ color: col, fog: true }), n);
    m.count = 0; m.frustumCulled = false; m.raycast = () => {};
    grp.add(m); return m;
  };
  /* v132: drop the large two-tone facade slabs (7.2×3.3 upper quads were black /
     mis-rotated and read as buildings in the carriageway). Only attach trim to
     existing v128 door footprints, and skip any piece that overlaps a road. */
  const lintel = mk(0x8a3a28, CAP * 4), zig = mk(0x8a3a28, CAP * 6);
  const wall = mk(0xc9a24a, CAP * 2), brick = mk(0x9a4a32, CAP * 3), pillar = mk(0x9a4a32, CAP * 3);
  const lawn = mk(0x4a7a38, CAP), binG = mk(0x2f6b3a, CAP), binK = mk(0x1e1e20, CAP);
  const o3 = new T.Object3D();
  const put = (im, i, x, y, z, ry, sx, sy, sz) => {
    if (i >= im.instanceMatrix.count) return i;
    o3.position.set(x, y, z); o3.rotation.set(0, ry, 0); o3.scale.set(sx, sy, sz); o3.updateMatrix();
    im.setMatrixAt(i, o3.matrix); return i + 1;
  };
  /* road-segment hash from the OSM bake; clearance = half-width + buffer */
  let onRoad = () => false;
  const dseg = (e, n, e0, n0, e1, n1) => {
    const dx = e1 - e0, dy = n1 - n0, l = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((e - e0) * dx + (n - n0) * dy) / l));
    return Math.hypot(e - e0 - t * dx, n - n0 - t * dy);
  };
  fetch('/assets/data/gy-roads-v121.json?v=179').then(r => r.json()).then(D => {
    const CELL = 32, grid = new Map();
    const add = (e0, n0, e1, n1, hw) => {
      const rec = [e0, n0, e1, n1, hw];
      const x0 = Math.floor(Math.min(e0, e1) / CELL), x1 = Math.floor(Math.max(e0, e1) / CELL);
      const y0 = Math.floor(Math.min(n0, n1) / CELL), y1 = Math.floor(Math.max(n0, n1) / CELL);
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
        const k = i + ':' + j; (grid.get(k) || grid.set(k, []).get(k)).push(rec);
      }
    };
    for (const [, width, , , f] of D.roads) {
      for (let i = 0; i + 2 < f.length; i += 2) add(f[i], f[i + 1], f[i + 2], f[i + 3], width * 0.5);
    }
    onRoad = (e, n, buf = 1.6) => {
      const ci = Math.floor(e / CELL), cj = Math.floor(n / CELL);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const L = grid.get((ci + a) + ':' + (cj + b)); if (!L) continue;
        for (const [e0, n0, e1, n1, hw] of L) if (dseg(e, n, e0, n0, e1, n1) < hw + buf) return true;
      }
      return false;
    };
    info.roadsReady = true;
    try { rebuild(P.pos.x, P.pos.z); } catch (_) {}
  }).catch(() => {});
  const st = { cx: 1e9, cz: 1e9, t: -9, tries: 0 };
  function rebuild(px, pz) {
    const list = (fx.v128 && fx.v128.info && fx.v128.info.list && fx.v128.info.list()) || [];
    if (!list.length) { st.tries++; return; }
    let il = 0, iz = 0, iw = 0, ib = 0, ip = 0, ia = 0, ig = 0, ik = 0;
    const cand = [];
    for (const d of list) {
      const dx = d.x - px, dz = d.z - pz, d2 = dx * dx + dz * dz;
      if (d2 > R * R) continue; cand.push([d2, d]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    const n = Math.min(cand.length, CAP);
    /* GYnet palm terrace, one reserved Newtown house, and the custom Sturdee-curve row stay as built */
    const reserved = (e, nn) => (e > -150 && e < -130 && nn > 2447 && nn < 2483) || (e > -62 && e < -52 && nn > 2401 && nn < 2411) || (e > -141 && e < -116 && nn > 2410 && nn < 2474);
    let used = 0;
    for (let i = 0; i < n; i++) {
      const d = cand[i][1], ox = d.ox, oz = d.oz, ang = Math.atan2(ox, oz);
      if (d.side === 'back') continue;
      if (!d.b) continue; /* only attach to an existing footprint, never a free-floating box */
      const ee = d.x, nn = -d.z;
      if (reserved(ee, nn)) continue;
      if (onRoad(ee, nn, 1.2)) continue; /* door itself sits in a carriageway — skip */
      const y0 = d.y0 || 0, seed = (d.seed || 0) + ((d.x * 13 + d.z * 7) | 0);
      /* lintels over the v128 door / ground windows — thin, on the wall, road-tested */
      const lx = d.x + ox * 0.2, lz = d.z + oz * 0.2;
      if (!onRoad(lx, -lz, 0.8)) {
        il = put(lintel, il, lx, y0 + 2.15, lz, ang, 1.15, 0.14, 0.14);
        const t1e = lx + (-oz) * 3.2, t1n = -(lz + ox * 3.2), t2e = lx - (-oz) * 3.2, t2n = -(lz - ox * 3.2);
        if (!onRoad(t1e, t1n, 0.8)) il = put(lintel, il, d.x + ox * 0.2 + (-oz) * 3.2, y0 + 2.25, d.z + oz * 0.2 + ox * 3.2, ang, 1.5, 0.14, 0.14);
        if (!onRoad(t2e, t2n, 0.8)) il = put(lintel, il, d.x + ox * 0.2 - (-oz) * 3.2, y0 + 2.25, d.z + oz * 0.2 - ox * 3.2, ang, 1.5, 0.14, 0.14);
      }
      if ((seed & 3) !== 2) {
        for (let k = -2; k <= 2; k++) {
          const odd = k & 1;
          const zx = d.x + ox * 0.22 + (-oz) * k * 0.22, zz = d.z + oz * 0.22 + ox * k * 0.22;
          if (onRoad(zx, -zz, 0.8)) continue;
          iz = put(zig, iz, zx, y0 + 2.42 + (odd ? 0.1 : 0), zz, ang, 0.2, 0.2, 0.12);
        }
      }
      /* low front wall + pillars + lawn: only when the whole strip is clear of the carriageway */
      if ((seed & 5) !== 1) {
        const wx = d.x + ox * 2.7, wz = d.z + oz * 2.7;
        const corners = [[wx, wz], [wx + (-oz) * 2.7, wz + ox * 2.7], [wx - (-oz) * 2.7, wz - ox * 2.7], [d.x + ox * 1.7, d.z + oz * 1.7]];
        if (!corners.some(p => onRoad(p[0], -p[1], 1.4))) {
          const useRed = !!(seed & 8);
          if (!useRed) iw = put(wall, iw, wx, y0 + 0.4, wz, ang, 5.6, 0.7, 0.22);
          else ib = put(brick, ib, wx, y0 + 0.4, wz, ang, 5.6, 0.7, 0.22);
          for (const s of [-2.7, 0, 2.7]) ip = put(pillar, ip, wx + (-oz) * s, y0 + 0.55, wz + ox * s, ang, 0.32, 1.05, 0.32);
          ia = put(lawn, ia, d.x + ox * 1.7, y0 + 0.04, d.z + oz * 1.7, ang, 5.4, 0.06, 2.2);
        }
      }
      if ((seed % 5) < 2) {
        const bx = d.x + ox * 3.3 + (-oz) * 1.6, bz = d.z + oz * 3.3 + ox * 1.6;
        if (!onRoad(bx, -bz, 1.4)) {
          ig = put(binG, ig, bx, y0 + 0.5, bz, ang, 0.45, 0.95, 0.42);
          if ((seed % 5) === 0) ik = put(binK, ik, bx + (-oz) * 0.55, y0 + 0.5, bz + ox * 0.55, ang, 0.45, 0.95, 0.42);
        }
      }
      used++;
    }
    lintel.count = il; zig.count = iz; wall.count = iw; brick.count = ib;
    pillar.count = ip; lawn.count = ia; binG.count = ig; binK.count = ik;
    for (const im of [lintel, zig, wall, brick, pillar, lawn, binG, binK]) im.instanceMatrix.needsUpdate = true;
    info.fronts = used; st.cx = px; st.cz = pz;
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
  /* v132: stop the alley south of Cunningham Avenue (E–W arm at n≈2480, width 5.5)
     so the brick retaining walls no longer sit in the carriageway. A pavement then
     runs west, south of the road, around the bend to the N–S flats. */
  const EA = -51.2, EC = -49.8, NT = 2475.2, NJ = 2416.5, NB = 2347.5, DIP = 1.65;
  /* alley slab (sunken) */
  box(0x6a6560, 2.4, 0.08, NT - NB, EC, (NT + NB) / 2, 0.05 - DIP);
  /* brick retaining walls along the alley (stopped at NT, short of the road) */
  for (const s of [-1.35, 1.35]) box(0x8a4a33, 0.22, 1.7, NT - NB, EC + s, (NT + NB) / 2, 0.85 - DIP * 0.35);
  solid(EC + 1.2, NB + 1, EC + 1.5, NT - 0.4, -9, 9);
  solid(EC - 1.5, NB + 1, EC - 1.2, NT - 0.4, -9, 9);
  /* bow-top rail on the east wall */
  box(0x6f757a, 0.05, 0.05, NT - NB, EC + 1.45, (NT + NB) / 2, 1.55);
  for (let n = NB; n <= NT; n += 2.4) box(0x6f757a, 0.05, 0.9, 0.05, EC + 1.45, n, 1.1);
  /* v136: kerbs, worn surface edge, and lamps along Lewi G's back alley.
     Uncertain: the v121 OSM extract has no footway on this line (footways were not baked);
     the path still follows the existing park-to-Beatty / Cunningham route behind the reserved house east of the centre (width ~2.4–2.8 m, in line with local service ways). */
  box(0x9a968c, 0.22, 0.14, NT - NB, EC - 1.28, (NT + NB) / 2, 0.14 - DIP);
  box(0x9a968c, 0.22, 0.14, NT - NB, EC + 1.28, (NT + NB) / 2, 0.14 - DIP);
  for (const n of [NJ + 18, NJ - 28, NB + 22]) {
    box(0x3a3d42, 0.12, 4.2, 0.12, EC + 1.15, n, 2.1 - DIP * 0.3);
    box(0xfff2c0, 0.28, 0.22, 0.28, EC + 1.15, n, 4.25 - DIP * 0.3);
  }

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

  /* v132: pavement south of Cunningham E–W, then around the bend to the N–S flats.
     No walls on this link — a brick wall here was sitting in the carriageway. */
  box(0x6a6560, 40.4, 0.06, 2.0, -70.0, 2475.2, 0.08);
  box(0x6a6560, 2.2, 0.06, 20, -90.4, 2485.2, 0.08);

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
  /* v133: west/north/south snapped to the OSM footprint (e -95..-83, n 2403..2411); east stays at -70 for the larger hall. */
  const cx = -82.5, cy = 2407, north = 2411, south = 2403, west = -95, east = -70;
  /* grey/brown pitched-roof overlay — base along N–S, extruded along E–W, so it no longer hangs 9 m over the door */
  { const sh = new T.Shape([new T.Vector2(-(north - south) / 2 - 0.4, 0), new T.Vector2((north - south) / 2 + 0.4, 0), new T.Vector2(0, 2.4)]);
    const rg = new T.ExtrudeGeometry(sh, { depth: (east - west) + 0.8, bevelEnabled: false });
    rg.translate(0, 0, -((east - west) + 0.8) / 2);
    const p = warp(cx, cy); const m = new T.Mesh(rg, M(0x6a5344)); m.position.set(p.x, 3.2, p.z); m.rotation.y = Math.PI / 2; grp.add(m); }
  /* v136: small entrance canopy, 1.3 m deep and just wider than the door */
  box(0x3b3f45, 1.8, 0.08, 1.3, cx + 1.6, north + 0.72, 2.38);
  box(0x3b3f45, 0.07, 0.32, 1.3, cx + 1.6 - 0.86, north + 0.72, 2.2);
  box(0x3b3f45, 0.07, 0.32, 1.3, cx + 1.6 + 0.86, north + 0.72, 2.2);
  /* north-path windows: dark glass so they do not read as blank white */
  for (const de of [-9, -4.5, 4.5, 9]) box(0x1a2832, 1.5, 1.15, 0.08, cx + de, north + 0.06, 1.85);
  box(0xf2f4f6, 1.15, 2.15, 0.08, cx + 1.6, north + 0.07, 1.15); /* door */
  /* grated window for the tags — west wall of the community centre */
  box(0x1a2832, 0.08, 1.1, 1.4, west - 0.07, cy - 1.4, 1.7);
  for (const dy of [-0.35, 0, 0.35]) box(0x4a4a4e, 0.04, 0.04, 1.35, west - 0.12, cy - 1.4, 1.7 + dy);
  for (const dn of [-0.45, 0, 0.45]) box(0x4a4a4e, 0.04, 1.05, 0.04, west - 0.12, cy - 1.4 + dn, 1.7);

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

  /* OOPS! / A / J on the WEST wall of the community centre, under the grated window. Public wall, no names. */
  { const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(0,0,0,0)';
    g.font = 'bold 92px Impact,Arial Black,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#f4f4f0'; g.strokeStyle = '#d8d8d4'; g.lineWidth = 2;
    g.fillText('OOPS!', 40, 300); g.strokeText('OOPS!', 40, 300);
    if (window.IE_V141 === false) { /* v141: A and J moved to the rear of the Sturdee-curve house (world-v141.js); only OOPS! stays here */
    g.font = 'bold 70px Impact,Arial Black,sans-serif';
    g.fillText('A', 400, 220);
    g.font = 'bold 64px Impact,Arial Black,sans-serif';
    g.fillText('J', 300, 430); }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true }));
    const p = warp(west - 0.13, cy - 1.4); m.position.set(p.x, 1.15, p.z); m.rotation.y = -Math.PI / 2; grp.add(m); }

  info.park = true;
}

/* ---------------- Cunningham Avenue flats, lining the N–S avenue ---------------- */
function buildCunninghamFlats(T, S, LITE, warp, fx, info, grp, box, M, solid, gp, phone) {
  /* v132: Cunningham Avenue runs N–S at e≈-95, just east of the Sturdee curve /
     community-centre block. Flats line the EAST side, clear of the 5.5 m carriageway
     (kerb ≈ e=-92.25). The park-alley pavement reaches the south gable. */
  const ef = -90.0, D = 9, xc = ef + D / 2, n0 = 2494, n1 = 2540, L = n1 - n0, nc = (n0 + n1) / 2, H = 5.8;
  const BR = 0x8a4a33, CR = 0xe9e2cf, WH = 0xf4f6f8, GR = 0x8c9298, TL = 0x34302e;
  box(BR, D, H, L, xc, nc, H / 2);
  /* pitched roof, ridge running N–S */
  { const sh = new T.Shape([new T.Vector2(-(D + 0.6) / 2, 0), new T.Vector2((D + 0.6) / 2, 0), new T.Vector2(0, 3.2)]);
    const rg = new T.ExtrudeGeometry(sh, { depth: L + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(L + 0.6) / 2);
    const p = warp(xc, nc); const m = new T.Mesh(rg, M(TL)); m.position.set(p.x, H, p.z); grp.add(m); }
  for (const s2 of [-1, 1]) {
    const sl = Math.hypot(D / 2 + 0.3, 3.2);
    box(WH, sl, 0.3, 0.18, xc + s2 * (D / 2 + 0.3) / 2, n0 - 0.35, H + 1.6, 0);
  }
  for (let n = n0 + 4; n < n1 - 2; n += 9.5) box(0x8f5a40, 0.9, 1.6, 0.9, xc, n, H + 3.2);
  /* windows on the west (road) face, plus a couple on the south gable */
  for (let n = n0 + 2.4; n < n1 - 1; n += 4.8) for (const y of [1.5, 4.3]) box(WH, 0.1, 1.2, 1.3, ef - 0.06, n, y);
  for (const y of [1.5, 4.3]) box(WH, 1.7, 1.1, 0.1, xc - 1.2, n0 - 0.06, y);
  /* first-floor walkway on the west face, entirely west of the wall */
  box(CR, 1.7, 0.25, L, ef - 0.85, nc, 2.9);
  box(CR, 0.14, 0.9, L, ef - 1.7, nc, 3.45);
  box(GR, 0.06, 0.06, L, ef - 1.7, nc, 4.15);
  for (let n = n0; n <= n1; n += 2) box(GR, 0.05, 0.3, 0.05, ef - 1.7, n, 4.0);
  for (let n = n0 + 1; n <= n1; n += 6.4) box(CR, 0.25, 2.8, 0.25, ef - 1.55, n, 1.4);
  /* outside stairs at the south and north ends, in front of the walkway, not through the wall */
  for (const sn of [n0 + 5, n1 - 5]) {
    for (let i = 0; i < 8; i++) box(CR, 0.36, 0.14, 1.5, ef - 0.25 - i * 0.36, sn, 2.9 - (i + 1) * (2.9 / 8));
    box(CR, 0.2, 1.1, 1.6, ef - 0.15, sn - 0.95, 2.4);
  }
  /* collision is the block only, east of the road, not the walkway or stairs */
  solid(ef, n0, ef + D, n1, -9, 9);
  gp.unshift((x, z) => {
    const e = x, n = -z;
    if (e > ef - 1.8 && e < ef - 0.15 && n > n0 + 0.2 && n < n1 - 0.2) return 2.9;
    return null;
  });
  if (window.IE_V141 !== false) (fx.signSpots || (fx.signSpots = [])).push({ e: xc + 1.5, n: n0 - 0.12, face: [0, -1], y: 2.5, src: 'cunningham-flats' });
  else {
  /* (old) street-name plaque on the south gable — a street sign, not a home label */
  { const c = document.createElement('canvas'); c.width = 512; c.height = 86;
    const k = c.getContext('2d');
    k.fillStyle = '#1f5c3a'; k.fillRect(0, 0, 512, 86);
    k.strokeStyle = '#f4f4ee'; k.lineWidth = 6; k.strokeRect(8, 8, 496, 70);
    k.fillStyle = '#f4f4ee'; k.font = 'bold 40px Arial,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText('CUNNINGHAM AVENUE', 256, 46);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const bs = new T.Mesh(new T.PlaneGeometry(2.2, 0.36), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }));
    const bw = warp(xc + 1.5, n0 - 0.12); bs.position.set(bw.x, 2.9, bw.z); S.add(bs); }
  }
  info.flats = true;
}

/* ---------------- unlabelled cream terrace on the Sturdee curve ---------------- */
function buildSturdeeTerrace(T, S, LITE, warp, fx, info, grp, box, M, solid) {
  /* Continuous unlabelled terrace on the east side of the Sturdee Avenue curve,
     north of the community centre. The streets filler never placed plots on the
     short curve segments, which left gaps and exposed party walls. One mid-terrace
     (the house on the curve behind the centre) has the special interior; the rest
     share the ordinary v128 room hookup. No number, no name. */
  const V153 = window.IE_V153 !== false; /* v153: extend the terrace SW along the OSM Sturdee Avenue way (nodes (-174,2396), (-191,2388)) up to the Beatty Close mouth */
  const ST = [[-132.1, 2620.4], [-131.5, 2468.1], [-135.4, 2447.4], [-142.7, 2428.2], [-154.7, 2412.0], [-165.8, 2400.8]]; if (V153) ST.push([-174, 2396], [-191, 2388]);
  const NLO = V153 ? 2380 : 2414;
  const HW = 2.95, HD = 4.05, H = 6.2, OFF = 6.2, STEP = HW * 2, ICON = [-130.54, 2431.35];
  const CREAM = 0xece4cf, BRICK = 0x9a4a32, ROOF = 0x5b6068, WH = 0xf4f6f8, DOOR = 0xf2f4f6;
  const samples = [];
  let acc = 0;
  for (let i = 0; i < ST.length - 1; i++) {
    const a = ST[i], b = ST[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const te = (b[0] - a[0]) / L, tn = (b[1] - a[1]) / L;
    let ne = -tn, nn = te; if (ne < 0) { ne = -ne; nn = -nn; }
    for (let s = 0; s < L; s += 0.4) samples.push({ e: a[0] + te * s, n: a[1] + tn * s, te, tn, ne, nn, s: acc + s });
    acc += L;
  }
  const atS = s => {
    let lo = samples[0], hi = samples[samples.length - 1];
    for (const q of samples) { if (q.s <= s) lo = q; if (q.s >= s && q.s < hi.s) hi = q; }
    if (hi.s === lo.s) return lo;
    const a = (s - lo.s) / (hi.s - lo.s);
    const te = lo.te + (hi.te - lo.te) * a, tn = lo.tn + (hi.tn - lo.tn) * a, l = Math.hypot(te, tn) || 1;
    let ne = lo.ne + (hi.ne - lo.ne) * a, nn = lo.nn + (hi.nn - lo.nn) * a, ln = Math.hypot(ne, nn) || 1;
    return { e: lo.e + (hi.e - lo.e) * a, n: lo.n + (hi.n - lo.n) * a, te: te / l, tn: tn / l, ne: ne / ln, nn: nn / ln };
  };
  /* last east-side filler block on the straight ends around n≈2474; stop before it and before the centre */
  const houses = [];
  const sMin = samples.find(q => q.n <= 2472 && q.n >= NLO);
  const sMaxList = samples.filter(q => q.n <= 2472 && q.n >= NLO);
  if (!sMin || !sMaxList.length) return;
  let s = sMaxList[0].s + STEP / 2, sEnd = sMaxList[sMaxList.length - 1].s - STEP / 2;
  /* samples are north-to-south along Sturdee, so s increases as n drops */
  if (s > sEnd) { const t = s; s = sEnd; sEnd = t; }
  while (s <= sEnd + 0.01) {
    const q = atS(s);
    const c = [q.e + q.ne * (OFF + HD), q.n + q.nn * (OFF + HD)];
    if (c[1] < (V153 ? 2379 : 2415) || c[1] > 2473 || (V153 && c[0] < -178)) { s += STEP; continue; } /* v153: c[0] < -178 keeps the first house clear of the Beatty Close mouth (the alley next to the pub) */
    /* keep clear of the park (e -105..-66, n 2419..2452) and the centre */
    const back = [c[0] + q.ne * HD, c[1] + q.nn * HD];
    if (back[0] > -108 && back[0] < -66 && back[1] > 2419 && back[1] < 2452) { s += STEP; continue; }
    houses.push({ c, te: q.te, tn: q.tn, ne: q.ne, nn: q.nn, s });
    s += STEP;
  }
  /* snap the nearest house to the confirmed mid-terrace on the curve */
  let midI = 0, midD = 1e9;
  for (let i = 0; i < houses.length; i++) {
    const d = Math.hypot(houses[i].c[0] - ICON[0], houses[i].c[1] - ICON[1]);
    if (d < midD) { midD = d; midI = i; }
  }
  if (houses[midI]) {
    /* keep the original tangent at the iconic plot so the special interior lines up */
    houses[midI].c = ICON.slice();
    houses[midI].te = -0.35538791648674556; houses[midI].tn = -0.9347189036363873;
    houses[midI].ne = 0.9347189036363873; houses[midI].nn = -0.35538791648674556;
  }
  info.houses153 = V153 ? houses.map(h => ({ c: h.c.slice(), te: h.te, tn: h.tn, ne: h.ne, nn: h.nn })) : null; info.mid153 = midI; info.HW153 = HW; info.HD153 = HD;
  info.h23 = houses[midI] ? { c: houses[midI].c.slice(), te: houses[midI].te, tn: houses[midI].tn, ne: houses[midI].ne, nn: houses[midI].nn, HW, HD, H } : null; /* v141: back of 23 Sturdee */
  const at = (h, u, v) => [h.c[0] + h.te * u + h.ne * v, h.c[1] + h.tn * u + h.nn * v];
  const EXT_BRICK = M(0x8f4630), EXT_ROOF = M(0x3a3a3e), EXT_WIN = M(0x1a2832), EXT_LAWN = M(0x4a7a38), EXT_FENCE = M(0x7a5a38), EXT_CONC = M(0x9a9a96);
  for (let i = 0; i < houses.length; i++) {
    const h = houses[i], ry = Math.atan2(-h.ne, h.nn); /* front faces the road (−N) */
    box(BRICK, HW * 2, 2.7, HD * 2, h.c[0], h.c[1], 1.35, ry);
    box(CREAM, HW * 2 + 0.04, 3.3, HD * 2 + 0.04, h.c[0], h.c[1], 4.35, ry);
    { const sh = new T.Shape([new T.Vector2(-HD - 0.3, 0), new T.Vector2(HD + 0.3, 0), new T.Vector2(0, 2.4)]);
      const rg = new T.ExtrudeGeometry(sh, { depth: HW * 2 + 0.4, bevelEnabled: false }); rg.translate(0, 0, -(HW * 2 + 0.4) / 2);
      const p = warp(h.c[0], h.c[1]); const m = new T.Mesh(rg, M(ROOF)); m.position.set(p.x, H, p.z); m.rotation.y = ry; grp.add(m); }
    box(0x9a4a32, 0.7, 1.4, 0.55, ...at(h, 0, 0.4), H + 2.2, ry);
    const door = at(h, 0, -HD - 0.08);
    box(DOOR, 0.95, 2.05, 0.08, door[0], door[1], 1.05, ry);
    box(WH, 1.15, 0.12, 0.1, ...at(h, 0, -HD - 0.1), 2.18, ry);
    const backDoor = at(h, 0, HD + 0.08);
    box(DOOR, 0.95, 2.05, 0.08, backDoor[0], backDoor[1], 1.05, ry);
    box(WH, 1.15, 0.12, 0.1, ...at(h, 0, HD + 0.1), 2.18, ry);
    for (let k = -2; k <= 2; k++) box(0x8a3a28, 0.2, 0.2, 0.12, ...at(h, k * 0.22, -HD - 0.14), 2.42 + (k & 1 ? 0.1 : 0), ry);
    for (const u of [-1.7, 1.7]) {
      box(WH, 1.15, 1.1, 0.08, ...at(h, u, -HD - 0.08), 1.55, ry);
      box(0x8a3a28, 1.3, 0.14, 0.12, ...at(h, u, -HD - 0.12), 2.2, ry);
      box(WH, 1.15, 1.1, 0.08, ...at(h, u, -HD - 0.08), 4.35, ry);
      box(0x8a3a28, 1.3, 0.14, 0.12, ...at(h, u, -HD - 0.12), 5.0, ry);
    }
    box(0x9a4a32, HW * 2 - 0.6, 0.7, 0.22, ...at(h, 0, -HD - 2.6), 0.35, ry);
    for (const u of [-HW + 0.15, HW - 0.15]) box(0x9a4a32, 0.34, 1.05, 0.34, ...at(h, u, -HD - 2.6), 0.52, ry);
    box(0x4a7a38, HW * 2 - 0.8, 0.06, 2.2, ...at(h, 0, -HD - 1.4), 0.04, ry);
    box(0x2f6b3a, 0.45, 0.95, 0.42, ...at(h, 1.5, -HD - 3.15), 0.48, ry);
    box(0x1e1e20, 0.45, 0.95, 0.42, ...at(h, 2.05, -HD - 3.15), 0.48, ry);
    /* v137: single-storey brick rear extension (left of the back door), timber fences, lawn and a concrete rear alley */
    { const EW = 1.9, ED = 2.6, eu = -1.95, ev = HD + ED / 2 - 0.05;
      box(EXT_BRICK, EW, 2.6, ED, ...at(h, eu, ev), 1.3, ry);
      box(EXT_ROOF, EW + 0.3, 0.14, ED + 0.3, ...at(h, eu, ev), 2.67, ry);
      box(EXT_WIN, 0.08, 1.0, 1.0, ...at(h, eu - EW / 2 - 0.02, ev), 1.5, ry + Math.PI / 2);
      if (!V153) { /* v153 draws the full-depth garden, party fences, rear brick wall and alley gate (world-v153.js) */
      box(EXT_LAWN, HW * 2 - 0.2, 0.05, 5.0, ...at(h, 0, HD + 2.6), 0.03, ry);
      box(EXT_FENCE, 0.06, 1.8, 5.2, ...at(h, HW, HD + 2.6), 0.9, ry);
      box(EXT_FENCE, HW * 2, 1.8, 0.06, ...at(h, 0, HD + 5.2), 0.9, ry);
      box(EXT_CONC, HW * 2, 0.05, 2.6, ...at(h, 0, HD + 6.6), 0.04, ry); }
      if (fx.addSolid) fx.addSolid([at(h, eu - EW / 2, HD), at(h, eu + EW / 2, HD), at(h, eu + EW / 2, HD + ED), at(h, eu - EW / 2, HD + ED)], -9, 9); }
    const pts = [[-HW, -HD], [HW, -HD], [HW, HD], [-HW, HD]].map(([u, v]) => at(h, u, v));
    const rec = { p: pts, x0: Math.min(...pts.map(q => q[0])), x1: Math.max(...pts.map(q => q[0])), y0: Math.min(...pts.map(q => q[1])), y1: Math.max(...pts.map(q => q[1])), h: H, storeys: 2 };
    if (i === midI) rec.special = 'bedroom-23';
    /* pin the enterable doors so frontOf cannot pick a gable; back faces the garden/alley */
    const len = HW * 2;
    rec.f128 = { e0: pts[0][0], n0: pts[0][1], dx: h.te, dy: h.tn, len, nx: -h.ne, ny: -h.nn, out: 0.05, door: len * 0.5 };
    rec.b128 = { e0: pts[3][0], n0: pts[3][1], dx: h.te, dy: h.tn, len, nx: h.ne, ny: h.nn, out: 0.05, door: len * 0.5 };
    if (fx.COL && fx.COLC) {
      for (let a = Math.floor(rec.x0 / fx.COLC); a <= Math.floor(rec.x1 / fx.COLC); a++)
        for (let b = Math.floor(rec.y0 / fx.COLC); b <= Math.floor(rec.y1 / fx.COLC); b++) {
          const k = a + ':' + b;
          (fx.COL.get(k) || fx.COL.set(k, []).get(k)).push(rec);
        }
    }
    /* polygon solid (not the AABB) so the approach to the door stays walkable on the curve */
    if (fx.addSolid) fx.addSolid(pts, -9, 9);
  }
  const diamond = (h, end) => {
    const m = box(0x8a3a28, 0.7, 0.7, 0.1, ...at(h, end * (HW + 0.06), 0.2), 4.6, Math.atan2(-h.ne, h.nn));
    m.rotation.z = Math.PI / 4;
  };
  if (houses.length) { diamond(houses[0], 1); diamond(houses[houses.length - 1], -1); }
  try { if (fx.v128 && fx.v128.info) fx.v128.info.dirty = 1; } catch (_) {}
  info.terrace = true;
  info.house23 = { e: ICON[0], n: ICON[1] };
  info.terraceN = houses.length;
}

/* ---------------- Barnard underpass mural + path + west terraces ---------------- */
function buildBarnard(T, S, LITE, warp, fx, info, grp, box, M, solid, phone) {
  /* v181: path follows OSM footway 156142990 (old railway) under the real bridge (OSM 36856986); heading ≈5° east of north */
  const B81 = window.IE_V181 !== false ? { BE: -105.3, BN: 2134.0, DT: 5.5, HALF: 12.7, TH: Math.atan2(2132.7 - 2135.3, -92.7 + 117.9) } : null; /* same numbers as v115 */
  const BE = B81 ? -101.2 : -63, BN = B81 ? 2134.0 : 2131.24, DT = B81 ? B81.DT : 6.6, PY = B81 ? -0.0887 : 0;
  const along = (d, s = 0) => [BE - d * Math.sin(PY) + s * Math.cos(PY), BN + d * Math.cos(PY) + s * Math.sin(PY)];
  /* dirt track under the deck, N–S along the old railway */
  box(0x6b5340, 6.2, 0.07, 42, BE, BN, 0.07, PY);
  box(0x5a4636, 5.2, 0.04, 28, BE, BN, 0.1, PY);
  /* long grass either side of the track */
  for (const s of [-4.2, 4.2]) {
    box(0x3d5a2e, 2.8, 0.35, 36, ...along(0, s), 0.22, PY);
    if (!phone) for (let d = -16; d < 16; d += 1.8)
      box(0x4a6a32, 0.08, 0.7 + ((Math.abs(d * 13) | 0) % 5) * 0.06, 0.08, ...along(d, s + ((Math.abs(d * 5) | 0) % 7) * 0.08), 0.45);
  }
  /* palisade fence along the west of the track / field edge (v181: 1.1 m spacing, fewer posts) */
  for (let d = -20; d <= 22; d += B81 ? 1.1 : 0.55) box(0x3a3d42, 0.05, 1.7, 0.05, ...along(d, -5.6), 0.85);
  box(0x3a3d42, 0.05, 0.05, 42, ...along(1, -5.6), 1.65, PY);
  box(0x3a3d42, 0.05, 0.05, 42, ...along(1, -5.6), 1.15, PY);

  /* youth-club mural on both inner abutment walls (under the deck, facing the path) */
  const mural = makeMural(T);
  if (B81) { /* v181: murals on the two brick abutment faces, ~24.7 m apart (real span), not two skins 6 m apart */
    const a = B81.HALF - 0.35, c = Math.cos(B81.TH), sn = Math.sin(B81.TH);
    for (const [k, ry] of [[-1, Math.PI / 2 + B81.TH], [1, -Math.PI / 2 + B81.TH]]) {
      const m = new T.Mesh(new T.PlaneGeometry(10.5, 4.0), mural);
      const p = warp(B81.BE + k * a * c, B81.BN + k * a * sn); m.position.set(p.x, 2.1, p.z); m.rotation.y = ry; grp.add(m);
    }
  } else {
  for (const [e, ry] of [[BE - 3.15, Math.PI / 2], [BE + 3.15, -Math.PI / 2]]) {
    const m = new T.Mesh(new T.PlaneGeometry(10.5, 4.2), mural);
    const p = warp(e, BN); m.position.set(p.x, 2.2, p.z); m.rotation.y = ry; grp.add(m);
  }
  /* concrete lining already exists from v115; a slight inner concrete skin */
  box(0x9a9a94, 0.18, 5.2, 14, BE - 3.35, BN, 2.6);
  box(0x9a9a94, 0.18, 5.2, 14, BE + 3.35, BN, 2.6);
  }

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
