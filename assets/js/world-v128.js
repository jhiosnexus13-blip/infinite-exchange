/* v128/v129/v134 — street fronts + cheap shared enterable interiors for ordinary OSM buildings (preview only).
   IE_V128_FRONTS=false  no doors / canopies / ground-floor windows
   IE_V128_ENTER=false   fronts stay visual only (no walk-in)
   Fronts: 4 shared InstancedMeshes (frames, doors, glass, canopies), streamed within ~110 m (80 m on phones), capped.
   Enter: ONE shared off-map room, built lazily, with several prop-set variants picked deterministically per building
   (lounge, kitchen, cafe, pub, office, bedroom, arcade, workshop). Front and back door exits.
   v129: Newtown homes (Sturdee Avenue terrace, Lewi G's house and the rest) get the same fronts and interiors.
   v130: two-storey houses share a cheap upstairs + staircase (bungalows and shops stay single-storey).
   v134: back doors onto the garden/alley; EXIT from any room; front-door numbers from OSM addr:housenumber only
   (no guessed numbers: a plot without an OSM tag stays unnumbered).
   A building may hand off to fx.interiorFor(d) (the Sturdee bedroom module).
   Landmarks / plaza clear zones and rooms owned by v87 / the office are still skipped. No facade shader. */
const on = k => window['IE_V128_' + k] !== false;

export function initV128({ T, S, CAM, P, LITE, warp, fx }) {
  const info = { fronts: 0, enters: 0, exits: 0, inside: false, doors: 0, ready: true };
  fx.v128Info = info; window.__fx128 = info;
  if (!on('FRONTS')) return { info, update() {} };

  const R = LITE ? 80 : 110, CAP = LITE ? 260 : 520, MOVE = 40;
  const grp = new T.Group(); grp.name = 'v128-fronts'; S.add(grp);
  const box = new T.BoxGeometry(1, 1, 1);
  const mk = (col, n, vc) => { const m = new T.InstancedMesh(box, new T.MeshBasicMaterial({ color: col, fog: true }), n); m.count = 0; m.frustumCulled = false; if (vc) { m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.material.color.setHex(0xffffff); } grp.add(m); return m; };
  const frames = mk(0xd9d2c2, CAP * 6), doors = mk(0xffffff, CAP * 2, true), glass = mk(0x1d2c38, CAP * 3), canopies = mk(0x3b3f45, CAP);
  frames.name = 'v128-frames'; doors.name = 'v128-doors'; glass.name = 'v128-glass'; canopies.name = 'v128-canopy';
  const DOORCOL = [0x7a1f1f, 0x1f3d6b, 0x1f4d34, 0x2b2b30, 0x6b4a22, 0x5a2a5e, 0x8a8f95].map(h => new T.Color(h));
  const dummy = new T.Object3D(), tmpC = new T.Color();
  const put = (im, i, x, y, z, ry, sx, sy, sz) => { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); };

  const hAt = (x, z) => { try { return fx.earth && fx.earth.heightAt ? Math.max(0, Math.min(3, fx.earth.heightAt(x, z))) : 0; } catch (_) { return 0; } };
  const freeAt = (e, n, self) => { const l = fx.COL.get(Math.floor(e / fx.COLC) + ':' + Math.floor(n / fx.COLC)); if (!l) return true; for (const b of l) if (b !== self && b.h > 0 && e > b.x0 && e < b.x1 && n > b.y0 && n < b.y1 && fx.inPoly(b.p, e, n)) return false; return true; };

  /* pick the best street-facing edge once per building, cached on the collision record */
  function frontOf(b) {
    if (b.f128 !== undefined) return b.f128;
    b.f128 = null; const p = b.p; if (!p || p.length < 3 || b.h < 3.2) return null;
    let cx = 0, cn = 0; for (const [e, n] of p) { cx += e; cn += n; } cx /= p.length; cn /= p.length;
    let best = null, bs = -1;
    for (let i = 0; i < p.length; i++) {
      const [e0, n0] = p[i], [e1, n1] = p[(i + 1) % p.length], dx = e1 - e0, dy = n1 - n0, len = Math.hypot(dx, dy); if (len < 4.2) continue;
      const nx = dy / len, ny = -dx / len, me = (e0 + e1) / 2, mn = (n0 + n1) / 2; /* CCW footprint -> outward normal */
      if (!freeAt(me + nx * 1.1, mn + ny * 1.1, b) || !freeAt(me + nx * 2.2, mn + ny * 2.2, b)) continue; /* party walls / back-to-backs / courtyards stay blank */
      const sc = len + (freeAt(me + nx * 7, mn + ny * 7, b) ? 8 : 0); if (sc > bs) { bs = sc; best = { e0, n0, dx: dx / len, dy: dy / len, len, nx, ny, out: Math.max(0, Math.min(1, 0.025 * ((me - cx) * nx + (mn - cn) * ny))) /* v69 skins are scaled 1.025 about the centroid, so the wall stands this far outside the footprint */ }; }
    }
    if (best) { /* door slot centre: middle of the edge, nudged off the exact centre so neighbouring plots don't mirror */
      best.door = Math.max(1.1, Math.min(best.len - 1.1, best.len * (0.36 + (((b.x0 * 7 + b.y0 * 13) | 0) & 7) * 0.04))); }
    return (b.f128 = best);
  }

  /* opposite free edge (garden / alley). Looser clearance than the street front. */
  function backOf(b) {
    if (b.b128 !== undefined) return b.b128;
    b.b128 = null;
    const f = frontOf(b), p = b.p;
    if (!f || !p || p.length < 3) return null;
    let cx = 0, cn = 0; for (const [e, n] of p) { cx += e; cn += n; } cx /= p.length; cn /= p.length;
    const fe = f.e0 + f.dx * f.len / 2, fn = f.n0 + f.dy * f.len / 2;
    let best = null, bs = -1e9;
    for (let i = 0; i < p.length; i++) {
      const [e0, n0] = p[i], [e1, n1] = p[(i + 1) % p.length], dx = e1 - e0, dy = n1 - n0, len = Math.hypot(dx, dy); if (len < 3.2) continue;
      const nx = dy / len, ny = -dx / len, me = (e0 + e1) / 2, mn = (n0 + n1) / 2;
      if (Math.hypot(me - fe, mn - fn) < 1.2) continue;
      const opp = nx * f.nx + ny * f.ny; if (opp > -0.15) continue;
      if (!freeAt(me + nx * 0.9, mn + ny * 0.9, b)) continue;
      const sc = len + (opp < -0.7 ? 6 : 0) + (freeAt(me + nx * 2.0, mn + ny * 2.0, b) ? 4 : 0);
      if (sc > bs) {
        bs = sc;
        best = { e0, n0, dx: dx / len, dy: dy / len, len, nx, ny,
          out: Math.max(0, Math.min(1, 0.025 * ((me - cx) * nx + (mn - cn) * ny))),
          door: Math.max(1.0, Math.min(len - 1.0, len * 0.5)) };
      }
    }
    return (b.b128 = best);
  }

  /* town-wide OSM addr:housenumber plates (front doors only; never invent a missing number) */
  const HCELL = 20;
  let hgrid = null;
  const usedNum = new Set();
  const numTex = new Map();
  const numGrp = new T.Group(); numGrp.name = 'v128-nums'; grp.add(numGrp);
  function indexNums(pts) {
    hgrid = new Map();
    for (const rec of pts) {
      const k = Math.floor(rec.e / HCELL) + ':' + Math.floor(rec.n / HCELL);
      (hgrid.get(k) || hgrid.set(k, []).get(k)).push(rec);
    }
  }
  function nearby(e, n, r) {
    const out = [], r2 = r * r;
    if (!hgrid) return out;
    const i0 = Math.floor((e - r) / HCELL), i1 = Math.floor((e + r) / HCELL);
    const j0 = Math.floor((n - r) / HCELL), j1 = Math.floor((n + r) / HCELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const L = hgrid.get(i + ':' + j); if (!L) continue;
      for (const rec of L) if ((rec.e - e) ** 2 + (rec.n - n) ** 2 <= r2) out.push(rec);
    }
    return out;
  }
  function numFor(b, de, dn) {
    if (b && b.num) return String(b.num);
    if (!hgrid) return null;
    let best = null, bd = 1e9;
    const cx = (b.x0 + b.x1) / 2, cn = (b.y0 + b.y1) / 2;
    for (const rec of nearby(cx, cn, 24)) {
      if (usedNum.has(rec)) continue;
      const inside = b.p && fx.inPoly && fx.inPoly(b.p, rec.e, rec.n);
      if (!inside) continue;
      const d = Math.hypot(rec.e - de, rec.n - dn);
      if (d < bd) { bd = d; best = rec; }
    }
    if (best) { usedNum.add(best); return best.num; }
    for (const rec of nearby(de, dn, 8)) {
      if (usedNum.has(rec)) continue;
      const inBuf = (rec.e > b.x0 - 3 && rec.e < b.x1 + 3 && rec.n > b.y0 - 3 && rec.n < b.y1 + 3)
        || (b.p && fx.inPoly && fx.inPoly(b.p, rec.e, rec.n));
      if (!inBuf) continue;
      const d = Math.hypot(rec.e - de, rec.n - dn);
      if (d < bd && d <= 8) { bd = d; best = rec; }
    }
    if (best) { usedNum.add(best); return best.num; }
    return null;
  }
  function plateMat(num) {
    let tex = numTex.get(num);
    if (!tex) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1c1c1c'; ctx.fillRect(0, 0, 128, 64);
      ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 122, 58);
      ctx.fillStyle = '#f4efe4';
      const sz = num.length > 3 ? 28 : num.length > 2 ? 34 : 40;
      ctx.font = 'bold ' + sz + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(num, 64, 34);
      tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.needsUpdate = true;
      numTex.set(num, tex);
    }
    return new T.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false, depthWrite: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  }
  function clearPlates() {
    while (numGrp.children.length) {
      const m = numGrp.children[0]; numGrp.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (m.material && m.material !== undefined) m.material.dispose();
    }
  }
  function putPlate(num, x, y, z, ang, ox, oz, tx, tz) {
    const m = new T.Mesh(new T.PlaneGeometry(0.55, 0.32), plateMat(num));
    m.position.set(x + tx * 0.85 + ox * 0.28, y + 0.08, z + tz * 0.85 + oz * 0.28);
    m.rotation.y = ang; m.renderOrder = 3; numGrp.add(m);
  }
  fetch('/assets/data/gy-housenumbers-v134.json?v=141').then(r => r.json()).then(d => {
    if (d && d.points) { indexNums(d.points); info.housenumbers = d.count; st.cx = 1e9; }
  }).catch(() => {});

  const lmOK = (x, z) => { const L = fx.landmarks; if (L) for (const k in L) { const q = L[k].pos; if (q && (x - q.x) ** 2 + (z - q.z) ** 2 < 34 * 34) return false; }
    if (fx.clear) for (const [cx, cz, cr] of fx.clear) if ((x - cx) ** 2 + (z - cz) ** 2 < (cr + 4) ** 2) return false; return true; };

  const st = { cx: 1e9, cz: 1e9, t: -9, doors: [], tries: 0 }; info.list = () => st.doors;
  function rebuild(px, pz) {
    if (!fx.COL || !fx.COL.size) return;
    const seen = new Set(), list = [], c0 = Math.floor((px - R) / fx.COLC), c1 = Math.floor((px + R) / fx.COLC), n0 = Math.floor((-pz - R) / fx.COLC), n1 = Math.floor((-pz + R) / fx.COLC);
    for (let i = c0; i <= c1; i++) for (let j = n0; j <= n1; j++) { const l = fx.COL.get(i + ':' + j); if (l) for (const b of l) if (b.h > 0 && !seen.has(b)) { seen.add(b); list.push(b); } }
    const cand = [];
    for (const b of list) { const f = frontOf(b); if (!f) continue; const dm = f.e0 + f.dx * f.door, dn = f.n0 + f.dy * f.door; const d2 = (dm - px) ** 2 + (-dn - pz) ** 2; if (d2 > R * R) continue; cand.push([d2, b, f]); }
    cand.sort((a, c) => a[0] - c[0]); if (cand.length > CAP) cand.length = CAP;
    let nf = 0, nd = 0, ng = 0, nc = 0; st.doors = []; usedNum.clear(); clearPlates();
    for (const [, b, f] of cand) {
      const wx = e => e, ang = Math.atan2(f.nx, -f.ny); /* world outward = (nx, -ny) */
      const ox = f.nx, oz = -f.ny, tx = f.dx, tz = -f.dy; /* tangent in world */
      const at = s => { const e = f.e0 + f.dx * s, n = f.n0 + f.dy * s, w = warp(e, n); return [w.x + ox * f.out, w.z + oz * f.out, e, n]; };
      const [dxw, dzw, de, dn] = at(f.door); if (!lmOK(dxw, dzw)) continue;
      const y0 = hAt(dxw, dzw), dh = Math.min(2.15, b.h - 0.8), seed = (((b.x0 * 3 + b.y0 * 5) | 0) & 63) / 64;
      if (nd >= CAP) break;
      /* door frame + door + canopy */
      put(frames, nf++, dxw + ox * 0.06, y0 + (dh + 0.2) / 2, dzw + oz * 0.06, ang, 1.35, dh + 0.2, 0.1);
      put(doors, nd, dxw + ox * 0.12, y0 + dh / 2, dzw + oz * 0.12, ang, 1.0, dh, 0.14);
      tmpC.copy(DOORCOL[Math.floor(seed * DOORCOL.length) % DOORCOL.length]); doors.setColorAt(nd, tmpC); nd++;
      put(canopies, nc++, dxw + ox * 0.5, y0 + dh + 0.32, dzw + oz * 0.5, ang, 1.9, 0.12, 1.0);
      /* ground-floor windows: slots every ~3.4 m either side of the door, never across the door */
      let wn = 0;
      for (let s = f.door - 3.4; s > 1.0 && wn < 2; s -= 3.4, wn++) { const [wx_, wz_] = at(s); if (ng < CAP * 3 && nf < CAP * 4) { put(frames, nf++, wx_ + ox * 0.06, y0 + 1.5, wz_ + oz * 0.06, ang, 1.5, 1.3, 0.1); put(glass, ng++, wx_ + ox * 0.1, y0 + 1.5, wz_ + oz * 0.1, ang, 1.28, 1.08, 0.12); } }
      wn = 0;
      for (let s = f.door + 3.4; s < f.len - 1.0 && wn < 2; s += 3.4, wn++) { const [wx_, wz_] = at(s); if (ng < CAP * 3 && nf < CAP * 4) { put(frames, nf++, wx_ + ox * 0.06, y0 + 1.5, wz_ + oz * 0.06, ang, 1.5, 1.3, 0.1); put(glass, ng++, wx_ + ox * 0.1, y0 + 1.5, wz_ + oz * 0.1, ang, 1.28, 1.08, 0.12); } }
      const num = numFor(b, de, dn);
      if (num) putPlate(num, dxw, y0 + 1.15, dzw, ang, ox, oz, tx, tz);
      st.doors.push({ x: dxw, z: dzw, ox, oz, b, y0, seed, side: 'front', num: num || null });
      const bk = backOf(b);
      if (bk && nd < CAP * 2) {
        const atB = s => { const e = bk.e0 + bk.dx * s, n = bk.n0 + bk.dy * s, w = warp(e, n); return [w.x + bk.nx * bk.out, w.z + (-bk.ny) * bk.out, e, n]; };
        const [bx, bz] = atB(bk.door);
        if (lmOK(bx, bz)) {
          const box_ = bk.nx, boz = -bk.ny, bang = Math.atan2(box_, boz);
          const by0 = hAt(bx, bz), bdh = Math.min(2.05, b.h - 0.8);
          put(frames, nf++, bx + box_ * 0.06, by0 + (bdh + 0.2) / 2, bz + boz * 0.06, bang, 1.25, bdh + 0.2, 0.1);
          put(doors, nd, bx + box_ * 0.12, by0 + bdh / 2, bz + boz * 0.12, bang, 0.95, bdh, 0.14);
          tmpC.copy(DOORCOL[Math.floor(seed * DOORCOL.length) % DOORCOL.length]); doors.setColorAt(nd, tmpC); nd++;
          st.doors.push({ x: bx, z: bz, ox: box_, oz: boz, b, y0: by0, seed, side: 'back' });
        }
      }
    }
    usedNum.clear();
    /* pair front/back doors on the same footprint so indoor exits can pick either */
    const byB = new Map();
    for (const d of st.doors) { const arr = byB.get(d.b) || []; arr.push(d); byB.set(d.b, arr); }
    for (const arr of byB.values()) {
      const fr = arr.find(d => d.side !== 'back'), ba = arr.find(d => d.side === 'back');
      if (fr && ba) { fr.mate = ba; ba.mate = fr; }
    }
    frames.count = nf; doors.count = nd; glass.count = ng; canopies.count = nc;
    for (const im of [frames, doors, glass, canopies]) { im.instanceMatrix.needsUpdate = true; } if (doors.instanceColor) doors.instanceColor.needsUpdate = true;
    info.fronts = nd; info.doors = st.doors.length; info.glass = ng; st.cx = px; st.cz = pz;
  }

  /* ---------------- one shared off-map room; v129 swaps a cheap prop-set variant per building ---------------- */
  const RX = -1300, RZ = -4600, FY = -230, W = 12, D = 10, HH = 3.2;
  const KINDS = ['lounge', 'kitchen', 'cafe', 'pub', 'office', 'bedroom', 'arcade', 'workshop'];
  let room = null, cur = null, busy = 0, exitAt = 0, dwell = 0;
  const fadeOn = () => { const f = fx.bm && fx.bm.fade; if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } };
  function kindOf(d) {
    const b = d.b || {}, h = b.h || 6, area = Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0));
    let k = Math.abs(((b.x0 * 13 + b.y0 * 29) | 0) + ((d.seed * 97) | 0)) % 8;
    if (area > 420 || h > 10) k = [2, 3, 4, 6][k % 4];
    else if (area < 90) k = [0, 5, 1, 7][k % 4];
    return KINDS[k];
  }
  function isTwoStorey(d) {
    const b = d.b || {}, h = b.h || 0;
    if (h < 5 || h > 10.5) return false;
    const area = Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0));
    if (area > 420) return false;
    const cx = (b.x0 + b.x1) / 2, cn = (b.y0 + b.y1) / 2;
    if (cn > 2352 && cn < 2366 && cx > -135 && cx < -95) return false; /* Beatty Close north bungalows */
    if (Math.abs(cx + 148) < 10 && cn > 2290 && cn < 2328) return false;
    if (Math.abs(cx + 82) < 10 && cn > 2290 && cn < 2328) return false;
    return true;
  }
  function buildRoom() {
    const g = new T.Group(); g.name = 'v128-room'; g.position.set(RX, FY, RZ); g.visible = false; S.add(g);
    const M = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, depthWrite: true, transparent: false, fog: false, toneMapped: false });
    const shell = [M(0xd8d0c0), M(0xd8d0c0), M(0xf4f1ea), M(0x8a6a46), M(0xcfc7b6), M(0xcfc7b6)];
    const box = new T.Mesh(new T.BoxGeometry(W, HH, D), shell); box.position.y = HH / 2; g.add(box);
    /* v131/v136: opaque ceiling cap with a stair-well cut so the flight stays visible from upstairs */
    const hx0 = 4.3 - 0.7, hx1 = 4.3 + 0.7, hz0 = 0.5, hz1 = 2.95;
    const capM = M(0xefe8dc);
    const capSlab = (w, d, x, z) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.16, d), capM); m.position.set(x, HH - 0.02, z); g.add(m); return m; };
    capSlab(hx0 - (-W / 2), D - 0.02, (-W / 2 + hx0) / 2, 0);
    capSlab(W / 2 - hx1, D - 0.02, (hx1 + W / 2) / 2, 0);
    capSlab(hx1 - hx0, hz0 - (-D / 2), (hx0 + hx1) / 2, (-D / 2 + hz0) / 2);
    capSlab(hx1 - hx0, D / 2 - hz1, (hx0 + hx1) / 2, (hz1 + D / 2) / 2);
    const outer = new T.Mesh(new T.BoxGeometry(W + 0.8, HH + 1.0, D + 0.8), new T.MeshBasicMaterial({ color: 0x0b0c0e, side: T.DoubleSide, depthWrite: true, transparent: false, fog: false, toneMapped: false }));
    outer.position.y = HH / 2; outer.renderOrder = -2; g.add(outer);
    const B = (a, b, c) => new T.BoxGeometry(a, b, c);
    const add = (par, geo, col, x, y, z, ry = 0) => { const m = new T.Mesh(geo, M(col)); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };
    /* shared front + back doors, window glow, ceiling light */
    add(g, B(1.0, 2.1, 0.08), 0x2b2b30, 0, 1.05, D / 2 - 0.05);
    add(g, B(1.2, 2.25, 0.04), 0xd9d2c2, 0, 1.12, D / 2 - 0.03);
    add(g, B(1.0, 2.1, 0.08), 0x2b2b30, 0, 1.05, -D / 2 + 0.05);
    add(g, B(1.2, 2.25, 0.04), 0xd9d2c2, 0, 1.12, -D / 2 + 0.03);
    add(g, B(0.06, 1.1, 1.8), 0xbfe4ff, -5.97, 1.7, -0.5);
    const ceil = add(g, B(0.9, 0.06, 0.9), 0xfff4d0, 0, HH - 0.05, 0);
    /* v136: wall switch by the front door (HUD / L actually toggles) */
    const sw = add(g, B(0.04, 0.12, 0.08), 0xe8e4dc, 0.7, 1.25, D / 2 - 0.08);
    const variants = {}, blockers = {};
    const kit = (name, wall, floor, light, fn) => {
      const v = new T.Group(); v.name = 'v129-' + name; v.visible = false; v.userData = { wall, floor, light }; g.add(v);
      const A = (geo, col, x, y, z, ry, hx, hz) => { add(v, geo, col, x, y, z, ry || 0); if (hx) (blockers[name] || (blockers[name] = [])).push({ x, z, hx, hz }); };
      fn(A); variants[name] = v;
    };
    kit('lounge', 0xe6dccb, 0x8a6a46, 0xfff4d0, A => {
      A(B(3.2, 0.02, 2.4), 0x9a3b3b, 0, 0.012, -0.4);
      A(B(2.4, 0.5, 0.95), 0x40607e, -2.4, 0.25, -3.7, 0, 1.4, 0.7);
      A(B(2.4, 0.45, 0.18), 0x40607e, -2.4, 0.7, -4.1);
      A(B(1.1, 0.4, 0.7), 0x5b4129, 0, 0.2, -0.2, 0, 0.8, 0.6);
      A(B(1.8, 0.7, 0.4), 0x2b2b30, 3.6, 0.35, -4.5, 0, 1.0, 0.4);
      A(B(1.2, 0.7, 0.08), 0x1a1a22, 3.6, 1.15, -4.55);
      A(new T.CylinderGeometry(0.22, 0.18, 0.4, 8), 0x7a4a2a, -5.0, 0.2, 2.0);
      A(new T.SphereGeometry(0.4, 8, 6), 0x2f7a3b, -5.0, 0.8, 2.0);
      A(new T.SphereGeometry(0.16, 8, 6), 0xffe9a8, -3.6, 1.15, -3.0);
    });
    kit('kitchen', 0xe8efe8, 0xc9b89a, 0xfff8e8, A => {
      A(B(8, 1.0, 0.7), 0xded7ca, 0, 0.5, -4.5, 0, 4.0, 0.5);
      A(B(8, 0.08, 0.7), 0x8a8f95, 0, 1.02, -4.5);
      A(B(0.7, 2.2, 0.7), 0xcfd4d8, -5.2, 1.1, -4.5, 0, 0.5, 0.5);
      A(B(2.2, 0.9, 1.0), 0xeee6d8, 0.2, 0.45, -0.8, 0, 1.3, 0.7);
      A(B(1.4, 0.75, 0.9), 0x5b4129, 3.6, 0.38, 1.4, 0, 0.9, 0.7);
      A(B(0.08, 0.7, 0.7), 0x88c4e0, -1.6, 1.7, -4.55);
      A(B(0.08, 0.7, 0.7), 0x88c4e0, 1.6, 1.7, -4.55);
    });
    kit('cafe', 0xf0e4d4, 0x6b4a32, 0xffe8c8, A => {
      A(B(0.8, 1.15, 5.5), 0x5b3a28, -4.6, 0.58, -0.6, 0, 0.6, 2.8);
      A(B(0.7, 1.0, 0.7), 0x3d2a1c, -4.6, 1.65, -2.8);
      A(B(0.9, 1.1, 0.9), 0xeee6d8, -2.0, 0.55, 1.6, 0, 0.6, 0.6);
      A(B(0.9, 1.1, 0.9), 0xeee6d8, 1.4, 0.55, 0.2, 0, 0.6, 0.6);
      A(B(0.9, 1.1, 0.9), 0xeee6d8, 3.4, 0.55, -2.4, 0, 0.6, 0.6);
      A(B(0.7, 0.08, 0.7), 0x7a1f1f, -2.0, 1.12, 1.6);
      A(B(0.7, 0.08, 0.7), 0x7a1f1f, 1.4, 1.12, 0.2);
      A(B(1.6, 1.2, 0.5), 0xd8c4a0, 4.6, 0.6, -4.3, 0, 0.9, 0.4);
    });
    kit('pub', 0x4a3024, 0x3a2a20, 0xffc878, A => {
      A(B(8.5, 1.15, 0.9), 0x5b3a22, 0, 0.58, -4.3, 0, 4.2, 0.6);
      A(B(8.5, 1.4, 0.3), 0x2b1a12, 0, 1.9, -4.55);
      for (let i = 0; i < 8; i++) A(B(0.12, 0.28, 0.12), [0x7a1f1f, 0xccaa99, 0x2f7a3b, 0xc4a35a][i % 4], -3.2 + i * 0.8, 1.55, -4.45);
      A(B(0.9, 1.0, 0.9), 0x3d2418, -3.0, 0.5, -0.6, 0, 0.6, 0.6);
      A(B(0.9, 1.0, 0.9), 0x3d2418, 1.2, 0.5, 0.8, 0, 0.6, 0.6);
      A(B(0.35, 0.7, 0.35), 0x2b2b30, -3.0, 0.35, -1.4);
      A(B(0.35, 0.7, 0.35), 0x2b2b30, 1.2, 0.35, 0.0);
      A(B(0.12, 1.8, 2.2), 0x1a120c, 5.7, 1.4, -1.0);
    });
    kit('office', 0xd8dee6, 0x6a6560, 0xe8f0ff, A => {
      A(B(2.4, 0.75, 1.1), 0x5b5149, -2.4, 0.38, -2.2, 0.4, 1.4, 0.9);
      A(B(0.55, 1.1, 0.55), 0x2b2b30, -2.0, 0.55, -1.2);
      A(B(0.7, 0.45, 0.08), 0x1a1a22, -2.2, 1.15, -2.5, 0.4);
      A(B(1.0, 1.3, 0.5), 0x6a6e74, 4.4, 0.65, -4.3, 0, 0.7, 0.4);
      A(B(1.0, 1.3, 0.5), 0x6a6e74, 5.1, 0.65, -3.4, 0, 0.6, 0.4);
      A(B(0.4, 2.0, 2.6), 0x5b4129, 5.5, 1.0, 1.2, 0, 0.4, 1.4);
      A(B(1.6, 0.02, 1.2), 0x3b4f7a, 1.2, 0.012, 1.6);
    });
    kit('bedroom', 0xe8d8d0, 0x9a8a78, 0xffe0d0, A => {
      A(B(2.2, 0.5, 1.8), 0x6b3b4a, -2.6, 0.28, -2.6, 0, 1.3, 1.1);
      A(B(2.2, 0.25, 0.4), 0xe8e2d2, -2.6, 0.65, -3.3);
      A(B(0.45, 0.45, 0.45), 0x5b4129, -4.0, 0.23, -2.6, 0, 0.35, 0.35);
      A(B(0.45, 0.45, 0.45), 0x5b4129, -1.2, 0.23, -2.6, 0, 0.35, 0.35);
      A(B(1.2, 2.1, 0.55), 0x5b5149, 4.8, 1.05, -4.3, 0, 0.7, 0.4);
      A(B(2.0, 0.02, 1.4), 0x7a5d2b, 1.6, 0.012, 1.2);
      A(new T.SphereGeometry(0.14, 8, 6), 0xffe9a8, -4.0, 0.7, -2.6);
    });
    kit('arcade', 0x1a1230, 0x2a2438, 0xff66cc, A => {
      for (let i = 0; i < 3; i++) { A(B(0.9, 1.6, 0.8), [0x2a1a44, 0x1a2a44, 0x1a2040][i], -3.6 + i * 2.2, 0.8, -3.6, 0, 0.6, 0.55); A(B(0.8, 0.55, 0.08), [0xff2e4a, 0x3b7bff, 0x00ff9d][i], -3.6 + i * 2.2, 1.35, -3.2); }
      for (let i = 0; i < 2; i++) { A(B(0.9, 1.6, 0.8), 0x241a38, 2.2 + i * 2.0, 0.8, 0.4, 0, 0.6, 0.55); A(B(0.8, 0.55, 0.08), [0xffc83a, 0xff66cc][i], 2.2 + i * 2.0, 1.35, 0.8); }
      A(B(2.2, 1.0, 0.7), 0x3b2a5e, -4.4, 0.5, 2.0, 0, 1.2, 0.5);
      A(B(0.2, 0.2, 0.2), 0xff66cc, 0, 3.0, 0);
    });
    kit('workshop', 0xc8c0b0, 0x6a5a48, 0xffe8a0, A => {
      A(B(3.6, 0.9, 0.9), 0x5b4129, -2.2, 0.45, -4.2, 0, 1.9, 0.6);
      A(B(0.5, 0.3, 0.8), 0x8a8f95, -1.2, 1.0, -4.2);
      A(B(0.08, 1.6, 3.0), 0x4a4038, 5.7, 1.4, -1.4);
      A(B(1.0, 0.8, 1.0), 0x3b3f45, 3.8, 0.4, -3.8, 0, 0.6, 0.6);
      A(B(0.8, 0.6, 0.8), 0x6a4a22, 4.6, 0.3, -2.4, 0, 0.5, 0.5);
      A(new T.CylinderGeometry(0.45, 0.45, 0.3, 12), 0x2b2b30, -4.4, 0.15, 1.6);
      A(B(1.2, 1.2, 0.8), 0x7a6a50, 3.2, 0.6, 1.8, 0, 0.7, 0.5);
    });
    room = { g, shell, floor: shell[3], wall: [shell[0], shell[1], shell[4], shell[5]], ceil, variants, blockers };
    /* v130: one shared upstairs + stair, shown only for two-storey houses */
    const up = new T.Group(); up.name = 'v128-up'; up.visible = false; up.position.y = HH; g.add(up);
    const stair = new T.Group(); stair.name = 'v128-stair'; stair.visible = false; g.add(stair);
    const xS = 4.3, z0 = 2.8, STEPS = 8, rise = HH / STEPS, run = 2.2 / STEPS;
    for (let i = 0; i < STEPS; i++) add(stair, B(1.1, 0.08, run + 0.02), 0x6a5a48, xS, rise * (i + 1) - 0.04, z0 - run * i - run / 2);
    add(stair, B(0.08, HH, 0.08), 0x4a4038, xS - 0.58, HH / 2, z0 - 1.1);
    add(up, B(W - 2.6, 0.08, D - 0.2), 0x8a6a46, -1.3, 0.04, 0);
    add(up, B(2.4, 0.08, D - 3.2), 0x8a6a46, 4.3, 0.04, -1.7);
    add(up, B(2.0, 0.45, 1.5), 0x6b3b4a, -2.4, 0.25, -2.4);
    add(up, B(1.1, 1.6, 0.5), 0x5b5149, 3.0, 0.8, -4.3);
    /* v137: rug, standing lamp (on the LIGHTS switch), clutter and a landing door */
    add(up, B(2.6, 0.02, 1.8), 0x7a3a3a, -1.8, 0.09, 0.6);
    add(up, B(0.3, 0.02, 1.9), 0xd8c8a0, -1.8, 0.1, 0.6);
    add(up, B(0.06, 1.4, 0.06), 0x2b2b30, -4.8, 0.7, -3.4);
    const lampShade = add(up, B(0.34, 0.3, 0.34), 0xfff0c8, -4.8, 1.5, -3.4);
    add(up, B(0.4, 0.04, 0.4), 0x2b2b30, -4.8, 0.02, -3.4);
    add(up, B(0.7, 0.3, 0.5), 0x6a5a40, -3.6, 0.19, 3.9);
    add(up, B(0.5, 0.5, 0.5), 0x8a6a3a, -2.9, 0.29, 4.1);
    add(up, B(0.6, 0.1, 0.45), 0xcfd2d6, -1.0, 0.13, 3.7);
    add(up, B(0.4, 0.08, 0.3), 0x3a5a8a, 0.1, 0.12, 3.9);
    add(up, B(0.06, 2.0, 0.9), 0x2b2b30, 5.94, 1.04, -1.7);
    add(up, B(0.04, 2.15, 1.1), 0xd9d2c2, 5.96, 1.08, -1.7);
    add(up, B(0.08, 1.0, 1.2), 0xbfe4ff, -5.97, 1.5, 1.0);
    room.lampShade = lampShade; room.up = up; room.stair = stair; room.xS = xS; room.z0 = z0; room.zTop = z0 - 2.2;
  }

  (window.__groundParts = window.__groundParts || []).unshift((x, z) => {
    if (!cur) return null;
    if (cur.special) return null;
    if (!cur.two) return FY;
    const lx = x - RX, lz = z - RZ, xS = 4.3, z0 = 2.8, zTop = z0 - 2.2;
    if (lx > xS - 0.7 && lx < xS + 0.7 && lz < z0 + 0.15 && lz > zTop - 0.25) {
      const t = Math.max(0, Math.min(1, (z0 - lz) / (z0 - zTop)));
      return FY + t * HH;
    }
    if (Math.abs(lx) < 5.2 && Math.abs(lz) < 4.3 && P.pos.y - FY > HH * 0.55) {
      const onWell = lx > xS - 0.85 && lx < xS + 0.85 && lz > zTop - 0.2 && lz < z0 + 0.3;
      if (!onWell) return FY + HH;
    }
    return FY;
  });

  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'v128tip'; document.body.appendChild(btn);
  btn.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:140;display:none;padding:12px 20px;font:bold 16px Arial,sans-serif;background:#0b0e12;color:#e8e2d2;border:2px solid #b9a97f;border-radius:8px;cursor:pointer;pointer-events:auto;touch-action:manipulation';
  let act = null;
  const show = (txt, fn) => { act = fn; if (btn.textContent !== txt) btn.textContent = txt; btn.style.display = 'block'; };
  const hide = () => { act = null; btn.style.display = 'none'; };
  const go = e => { if (e) { e.preventDefault(); e.stopPropagation(); } if (act) act(); };
  btn.onclick = go; btn.ontouchend = go;
  addEventListener('keydown', e => {
    if (!cur && btn.style.display !== 'block') return;
    if (cur && cur.special) return; /* special interiors handle their own F / Enter */
    if (e.code === 'KeyF' || e.code === 'Enter' || e.code === 'NumpadEnter') {
      e.preventDefault();
      if (cur) leave(); else go(e);
    }
  });

  const clearOK = (x, z) => { const C = window.__collide; return !C || !C(x, z, 0.8); };
  function enter(d) {
    if (cur || busy || !on('ENTER')) return;
    const sp = fx.interiorFor && fx.interiorFor(d);
    if (sp) { d.special = sp; cur = d; info.inside = true; window.__ieInside = true; info.kind = 'special'; info.enters++; sp.enter(d); return; }
    busy = 1; hide(); fadeOn(); info.enters++;
    try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); } catch (_) {}
    setTimeout(() => {
      try {
        if (!room) buildRoom();
        const kind = kindOf(d); d.kind = kind; info.kind = kind;
        const two = isTwoStorey(d); d.two = two; info.two = two;
        if (room.up) room.up.visible = two; if (room.stair) room.stair.visible = two;
        for (const k in room.variants) room.variants[k].visible = k === kind;
        const u = room.variants[kind].userData;
        room.wall.forEach(m => m.color.setHex(u.wall)); room.floor.color.setHex(u.floor); room.ceil.material.color.setHex(u.light);
        room.lightCol = u.light; applyLights();
        room.g.visible = true; cur = d; info.inside = true; window.__ieInside = true; fx.cullT = 0;
        try { (fx.ieSwitch || (window.__ieSwitch)).show(false); } catch (_) {}
        const back = d.side === 'back';
        P.pos.set(RX, FY + 1.7, RZ + (back ? -2.4 : 2.4)); P.yaw = back ? Math.PI : 0; P.pitch = 0;
      } catch (err) { console.warn('v128 enter', err); cur = null; info.inside = false; }
      busy = 0; dwell = 0; exitAt = performance.now();
    }, 180);
  }
  function pickExit() {
    const d = cur; if (!d) return null;
    const lz = P.pos.z - RZ, mate = d.mate || null;
    if (lz < -3.3 && mate) return mate;
    if (lz > 3.3 && d.side === 'back' && mate) return mate;
    return d;
  }
  function leave() {
    if (!cur || busy) return;
    if (cur.special) { const sp = cur.special; cur = null; info.inside = false; window.__ieInside = false; hide(); try { (window.__ieSwitch || {}).hide && window.__ieSwitch.hide(); } catch (_) {} sp.leave(); return; }
    busy = 1; hide(); fadeOn(); info.exits++; const d = pickExit() || cur;
    setTimeout(() => {
      let x = d.x + d.ox * 1.7, z = d.z + d.oz * 1.7;
      for (const k of [1.7, 2.4, 3.2, 4.2]) { x = d.x + d.ox * k; z = d.z + d.oz * k; if (clearOK(x, z)) break; if (clearOK(x - d.oz * 1.2, z + d.ox * 1.2)) { x = x - d.oz * 1.2; z = z + d.ox * 1.2; break; } if (clearOK(x + d.oz * 1.2, z - d.ox * 1.2)) { x = x + d.oz * 1.2; z = z - d.ox * 1.2; break; } }
      cur = null; info.inside = false; window.__ieInside = false; if (room) room.g.visible = false;
      try { (window.__ieSwitch || {}).hide && window.__ieSwitch.hide(); } catch (_) {}
      P.pos.set(x, 1.7 + hAt(x, z), z); P.yaw = Math.atan2(-d.ox, -d.oz); P.pitch = 0; fx.cullT = 0; busy = 0; exitAt = performance.now(); dwell = 0; st.cx = 1e9;
    }, 180);
  }
  let wrapped = false;
  const wrapClear = () => { if (wrapped || !fx.clearRoomState) return; wrapped = true; const o = fx.clearRoomState; fx.clearRoomState = function () { if (cur) { if (cur.special) { try { cur.special.leave(); } catch (_) {} } cur = null; info.inside = false; window.__ieInside = false; if (room) room.g.visible = false; busy = 0; hide(); exitAt = performance.now(); } return o.apply(this, arguments); }; };

  let tk = 0;
  function update(t) {
    wrapClear();
    if (info.dirty) { info.dirty = 0; st.cx = 1e9; }
    if (cur && cur.special) return;
    if (cur) { /* inside: clamp to the room, push off the table, exit at the door */
      let x = P.pos.x, z = P.pos.z; x = Math.max(RX - 5.2, Math.min(RX + 5.2, x)); z = Math.max(RZ - 4.2, Math.min(RZ + 4.3, z));
      const bl = (cur && cur.kind && room && room.blockers[cur.kind]) || [];
      for (const b of bl) { const dx = x - (RX + b.x), dz = z - (RZ + b.z); if (Math.abs(dx) < b.hx + 0.45 && Math.abs(dz) < b.hz + 0.45) { if (Math.abs(dx) / (b.hx + 0.45) > Math.abs(dz) / (b.hz + 0.45)) x = RX + b.x + Math.sign(dx || 1) * (b.hx + 0.45); else z = RZ + b.z + Math.sign(dz || 1) * (b.hz + 0.45); } }
      P.pos.x = x; P.pos.z = z; if (P.pos.y < FY + 1) P.pos.y = FY + 1.7;
      const nearFront = Math.abs(x - RX) < 1.4 && z > RZ + 3.3;
      const nearBack = Math.abs(x - RX) < 1.4 && z < RZ - 3.3;
      const fz = -Math.cos(P.yaw);
      if (!busy) show('EXIT — tap / Enter / F', leave);
      if (nearFront && !busy) {
        dwell = (z > RZ + 4.0 && fz > 0.55) ? dwell + 1 / 60 : 0;
        if (dwell > 0.4 && performance.now() - exitAt > 900) leave();
      } else if (nearBack && !busy) {
        dwell = (z < RZ - 4.0 && fz < -0.55) ? dwell + 1 / 60 : 0;
        if (dwell > 0.4 && performance.now() - exitAt > 900) leave();
      } else dwell = 0;
      return;
    }
    const px = P.pos.x, pz = P.pos.z;
    if (window.__trainRiding) { hide(); return; }
    const moved = Math.hypot(px - st.cx, pz - st.cz) > MOVE, loading = fx.geo && !fx.geo.done && t - st.t > 3, retry = !st.doors.length && st.tries < 12 && t - st.t > 6;
    if (moved || loading || retry) { st.t = t; st.tries++; rebuild(px, pz); }
    if (t - tk < 0.12) return; tk = t;
    if (busy || performance.now() - exitAt < 1300 || !on('ENTER') || P.pos.y > 8) { if (!busy) hide(); return; }
    const fx_ = -Math.sin(P.yaw), fz_ = -Math.cos(P.yaw); let hit = null, hd = 9;
    for (const d of st.doors) { const dx = px - d.x, dz = pz - d.z; if (dx * dx + dz * dz > 25) continue; const dn = dx * d.ox + dz * d.oz, dl = Math.abs(dx * -d.oz + dz * d.ox); if (dn > -0.2 && dn < 2.6 && dl < 1.7 && dn < hd) { hd = dn; hit = d; hit.fz = -(fx_ * d.ox + fz_ * d.oz); hit.dn = dn; hit.dl = dl; } }
    if (hit) { show('ENTER — tap / F', () => enter(hit)); dwell = (hit.dn < 1.5 && hit.dl < 1.1 && hit.fz > 0.6) ? dwell + 0.12 : 0; if (dwell > 0.36) { dwell = 0; enter(hit); } } else { hide(); dwell = 0; }
  }
  function applyLights() {
    if (!room || !room.ceil) return;
    const on = !(window.__ieSwitch) || window.__ieSwitch.lights !== false;
    room.ceil.material.color.setHex(on ? (room.lightCol || 0xfff4d0) : 0x2a2818);
    if (room.lampShade) room.lampShade.material.color.setHex(on ? 0xfff0c8 : 0x2a2818);
    room.ceil.visible = true;
  }
  try { (window.__ieSwitch || (fx.ieSwitch)).watch && (window.__ieSwitch || fx.ieSwitch).watch(applyLights); } catch (_) {}
  function resetInside() {
    cur = null; info.inside = false; window.__ieInside = false;
    if (room) room.g.visible = false; busy = 0; hide(); exitAt = performance.now();
    try { (window.__ieSwitch || {}).hide && window.__ieSwitch.hide(); } catch (_) {}
  }
  return { info, update, enter, leave, resetInside, applyLights };
}

