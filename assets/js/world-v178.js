/* v178 (preview only). IE_V178=false restores the flat 6 m default and the guessed Newtown blocks.
   1. OSM buildings with no height use assets/data/v178-heights.json (EA LiDAR DSM minus DTM, applied in world-v69.js).
   2. Newtown houses that were identical guessed plots are the OS OpenMap Local outlines in assets/data/v178-newtown.json.
      No names, no door numbers. 23 Sturdee stays the hand-built terrace. */
export function initV178({ T, S, warp, fx, LITE }) {
  const info = { houses: 0, src: 'OS OpenMap Local OGL + EA LiDAR OGL' };
  window.__fx178 = info;
  if (window.IE_V178 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v178-newtown'; S.add(grp);
  const brick = new T.MeshLambertMaterial({ color: 0x9a5a3e, side: T.DoubleSide });
  const cream = new T.MeshLambertMaterial({ color: 0xe4d7c2, side: T.DoubleSide });
  const slate = new T.MeshLambertMaterial({ color: 0x4a5158, side: T.DoubleSide });
  const tile = new T.MeshLambertMaterial({ color: 0x8d3f24, side: T.DoubleSide });
  const bags = new Map();
  const put = (mat, arr) => { (bags.get(mat) || bags.set(mat, []).get(mat)).push(...arr); };
  const tri = (mat, a, b, c) => put(mat, [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z]);
  const W = (e, n, y) => { const p = warp(e, n); return { x: p.x, y, z: p.z }; };

  function house(b) {
    const raw = b.pts, pts = [];
    for (let i = 0; i < raw.length; i += 2) pts.push([raw[i], raw[i + 1]]);
    if (pts.length < 3) return;
    let A = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }
    if (A < 0) pts.reverse();
    A = Math.abs(A) / 2;
    let bl = 0, bs = 1e9, tx = 1, ty = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      if (L > bl && L > 0.5) { bl = L; tx = dx / L; ty = dy / L; }
      if (L < bs && L > 0.8) bs = L;
    }
    const ratio = bl / (bs || bl || 1);
    if (ratio < 2.2 && bl < 22) { const ox = tx; tx = -ty; ty = ox; }
    const nx = -ty, ny = tx;
    const dotn = p => p[0] * nx + p[1] * ny, dott = p => p[0] * tx + p[1] * ty;
    let mn = 1e9, mx = -1e9;
    for (const p of pts) { const s = dotn(p); if (s < mn) mn = s; if (s > mx) mx = s; }
    const mid = (mn + mx) / 2, half = (mx - mn) / 2;
    const roofH = (b.h > 2.4 && b.h < 16) ? b.h : 6.2;
    const flat = half > 8 || roofH > 11 || A > 280;
    const eaves = flat ? roofH : Math.max(2.7, roofH - Math.min(1.7, half * 0.34));
    const rise = flat ? 0.12 : Math.min(2.1, Math.max(0.7, roofH - eaves));
    const wall = ((b.cx * 5 + b.cy) | 0) % 5 === 0 ? cream : brick;
    const roof = (!flat && ((b.cy / 30) | 0) % 4 === 0) ? tile : slate;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length];
      const A0 = W(a[0], a[1], 0.02), B0 = W(c[0], c[1], 0.02), B1 = W(c[0], c[1], eaves), A1 = W(a[0], a[1], eaves);
      tri(wall, A0, B0, B1); tri(wall, A0, B1, A1);
    }
    const hits = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length], s0 = dotn(a), s1 = dotn(c);
      if ((s0 - mid) * (s1 - mid) > 0.04) continue;
      const d = s1 - s0; if (Math.abs(d) < 1e-4) continue;
      const f = (mid - s0) / d; if (f < -0.02 || f > 1.02) continue;
      hits.push([a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f]);
    }
    hits.sort((p, q) => dott(p) - dott(q));
    if (hits.length < 2) {
      const c = pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]);
      const cc = W(c[0] / pts.length, c[1] / pts.length, eaves + 0.08);
      for (let i = 0; i < pts.length; i++) tri(roof, W(pts[i][0], pts[i][1], eaves), W(pts[(i + 1) % pts.length][0], pts[(i + 1) % pts.length][1], eaves), cc);
    } else {
      const r0 = hits[0], r1 = hits[hits.length - 1], u0 = dott(r0), span = (dott(r1) - u0) || 1;
      const ridge = u => { const f = Math.max(0, Math.min(1, (u - u0) / span)); return [r0[0] + (r1[0] - r0[0]) * f, r0[1] + (r1[1] - r0[1]) * f]; };
      for (const sign of [-1, 1]) {
        const side = pts.filter(p => sign * (dotn(p) - mid) >= -0.15).slice().sort((a, b) => dott(a) - dott(b));
        for (let i = 0; i < side.length - 1; i++) {
          const a = side[i], c = side[i + 1], ra = ridge(dott(a)), rb = ridge(dott(c));
          tri(roof, W(a[0], a[1], eaves), W(c[0], c[1], eaves), W(rb[0], rb[1], eaves + rise));
          tri(roof, W(a[0], a[1], eaves), W(rb[0], rb[1], eaves + rise), W(ra[0], ra[1], eaves + rise));
        }
      }
    }
    if (fx.COL && fx.COLC) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      const rec = { p: pts, x0, x1, y0, y1, h: eaves + rise };
      for (let i = Math.floor(x0 / fx.COLC); i <= Math.floor(x1 / fx.COLC); i++)
        for (let j = Math.floor(y0 / fx.COLC); j <= Math.floor(y1 / fx.COLC); j++) {
          const k = i + ':' + j; (fx.COL.get(k) || fx.COL.set(k, []).get(k)).push(rec);
        }
    }
    info.houses++;
  }

  fetch('/assets/data/v178-newtown.json?v=179').then(r => r.json()).then(D => window.IE_V180 === false ? D.buildings || [] : import('./world-v180.js?v=180').then(m => m.filterOutlines(D.buildings || [], fx))).then(list => { /* v180: skip outlines on hand-built sites */
    const step = LITE ? 80 : 160;
    let i = 0;
    const run = () => {
      const end = Math.min(list.length, i + step);
      for (; i < end; i++) house(list[i]);
      if (i < list.length) return setTimeout(run, 0);
      for (const [mat, arr] of bags) {
        if (!arr.length) continue;
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
        g.computeVertexNormals();
        const m = new T.Mesh(g, mat); m.raycast = () => {}; grp.add(m);
      }
      bags.clear();
      info.done = true;
    };
    run();
  }).catch(e => { info.err = String(e); });
  return { info, update() {} };
}
