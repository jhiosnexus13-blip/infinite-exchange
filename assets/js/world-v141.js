/* v141 — Joe's v140 walk-through fixes (preview only). IE_V141=false is the kill switch (also restores the old rules in v116/v130/v131/world-streets/world-fx).
   1. Floating music players on every graphics layer: gating lives in world-v116.js / world-fx.js (keepPlayers, window.IE_V141).
   2+3. Street-name signs rebuilt: low, wide plaque on two silver posts at the kerb, or flat on a wall where a building stands at the corner.
        The name is ALWAYS taken from the nearest OSM street (assets/data/gy-roads-v121.json, from OSM), and a sign is only placed when that street
        really is the nearest one at the spot (root cause of the "Cunningham Avenue at Beatty Close" bug: v130 took the first vertex of each name in a 30 m
        bucket, so a sign could land on another street; v131/world-streets also hard-coded names). Caps: 90 plates on phone/LITE, 220 desktop.
   4. 'A' and 'J' moved from the community centre to the rear upstairs window of 23 Sturdee Avenue (OOPS! stays on the centre). No text names the room.
   5. Chaucer Road houses: 2.6 m a storey, pitched slate roofs, chimneys, party walls (world-streets.js); gap-fill plots get pitched roofs (world-v130.js).
   6. Fishermen's Hospital (OSM way 175649064), Nelson's Monument (OSM way 201845724). Custom House: not identified in OSM, skipped. */
const SIGN = { plate: '#ffffff', text: '#111111', edge: '#111111', post: 0xc4c9cd, wallY: 2.4, postPlateY: 1.0 }; /* plaque colour lives here (swap '#ffffff' for green '#1f5c3a' + text '#f4f4ee' if Joe asks) */

export function initV141({ T, S, warp, fx, LITE, LOW }) {
  const info = { signs: 0, wall: 0, post: 0, skipped: 0, spots: 0, built: [], errs: [] }; fx.v141Info = info; window.__fx141 = info;
  if (window.IE_V141 === false) { info.off = true; return { info, update() {} }; }
  const on = k => window['IE_V141_' + k] !== false;
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v141 ' + k, e); info.errs.push(k + ': ' + e); } };
  const M = c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
  const root = new T.Group(); root.name = 'v141'; S.add(root);
  const W = (e, n) => warp(e, n);
  const hypot = Math.hypot;

  /* ======== 2+3. street-name signs ======== */
  function signs(D) {
    const CAP = LITE ? 90 : 220, names = D.names, roads = [], segs = [], cell = 24, grid = new Map(), K = (i, j) => i + ':' + j;
    for (const r of D.roads) { const name = names[r[3]]; if (!name) continue; const c = r[4], pts = []; for (let i = 0; i < c.length; i += 2) pts.push([c[i], c[i + 1]]);
      if (pts.length < 2) continue; const rd = { name, w: r[1] || 5, pts }; roads.push(rd);
      for (let i = 0; i < pts.length - 1; i++) { const s = { a: pts[i], b: pts[i + 1], name, w: rd.w }; segs.push(s);
        const x0 = Math.min(s.a[0], s.b[0]), x1 = Math.max(s.a[0], s.b[0]), y0 = Math.min(s.a[1], s.b[1]), y1 = Math.max(s.a[1], s.b[1]);
        for (let a = Math.floor(x0 / cell); a <= Math.floor(x1 / cell); a++) for (let b = Math.floor(y0 / cell); b <= Math.floor(y1 / cell); b++) { const k = K(a, b); (grid.get(k) || grid.set(k, []).get(k)).push(s); } } }
    const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
    /* nearest named street (and the nearest OTHER name) at a point, from the baked OSM names */
    const nearest = (p, R = 30) => { const best = new Map(); for (let a = Math.floor((p[0] - R) / cell); a <= Math.floor((p[0] + R) / cell); a++) for (let b = Math.floor((p[1] - R) / cell); b <= Math.floor((p[1] + R) / cell); b++) for (const s of grid.get(K(a, b)) || []) { const d = dseg(p, s.a, s.b); if (d < (best.get(s.name) ?? 1e9)) best.set(s.name, d); }
      const o = [...best.entries()].sort((x, y) => x[1] - y[1]); return { name: o[0] && o[0][0], d: o[0] ? o[0][1] : 1e9, name2: o[1] && o[1][0], d2: o[1] ? o[1][1] : 1e9 }; };
    const COLC = fx.COLC || 32;
    const lists = (e, n) => { const out = [], i0 = Math.floor(e / COLC), j0 = Math.floor(n / COLC); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const l = fx.COL && fx.COL.get(i + ':' + j); if (l) for (const r of l) if (r.p && !out.includes(r)) out.push(r); } return out; };
    const wallNear = (p, maxD) => { let best = null; for (const r of lists(p[0], p[1])) { const q = r.p; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 2) continue;
          const dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, t = Math.max(0, Math.min(L, (p[0] - a[0]) * dx + (p[1] - a[1]) * dy)), cx = a[0] + dx * t, cy = a[1] + dy * t, d = hypot(p[0] - cx, p[1] - cy);
          if (d < maxD && (!best || d < best.d)) { let nx = dy, ny = -dx; if ((p[0] - cx) * nx + (p[1] - cy) * ny < 0) { nx = -nx; ny = -ny; } if (d < 0.05) { continue; } best = { d, q: [cx, cy], n: [nx, ny], t: [dx, dy], L: t, len: L }; } } } return best; };
    const insideAny = p => lists(p[0], p[1]).some(r => fx.inPoly && fx.inPoly(r.p, p[0], p[1]));
    /* plate textures + merged geometry per name (one draw call per street name) */
    const mats = new Map(), geoms = new Map(), posts = [];
    const plateW = nm => Math.max(0.95, Math.min(1.9, 0.5 + nm.length * 0.075)), plateH = w => w / 6.2;
    const matFor = nm => { if (mats.has(nm)) return mats.get(nm); const c = document.createElement('canvas'); c.width = 768; c.height = 124; const x = c.getContext('2d');
      x.fillStyle = SIGN.plate; x.fillRect(0, 0, 768, 124); x.strokeStyle = SIGN.edge; x.lineWidth = 7; x.strokeRect(5, 5, 758, 114);
      x.fillStyle = SIGN.text; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = 78; x.font = 'bold ' + px + 'px Arial,Helvetica,sans-serif'; const txt = nm.toUpperCase(); while (x.measureText(txt).width > 700 && px > 20) x.font = 'bold ' + (--px) + 'px Arial,Helvetica,sans-serif'; x.fillText(txt, 384, 66);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 2; const m = new T.MeshBasicMaterial({ map: tx, side: T.FrontSide }); mats.set(nm, m); return m; };
    const gY = (e, n) => { if (window.IE_V178_GROUND === false || !fx.earth || !fx.earth.heightAt) return 0; const p = W(e, n), h = fx.earth.heightAt(p.x, p.z); return (h > -8 && h < 12) ? h : 0; };
    const quad = (nm, e, n, y, te, tn, off) => { /* plate, readable from both sides */
      const w = plateW(nm), h = plateH(w), g = geoms.get(nm) || geoms.set(nm, { P: [], U: [], I: [] }).get(nm), y0 = y + gY(e, n);
      const ne = -tn, nn = te;
      const emit = (flip) => {
        const k = g.P.length / 3, nd = flip ? -0.015 : 0.015;
        for (const [s, v, u, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
          const q = W(e + te * s * w / 2 + ne * nd + (off ? off[0] : 0), n + tn * s * w / 2 + nn * nd + (off ? off[1] : 0));
          g.P.push(q.x, y0 + v * h / 2, q.z); g.U.push(flip ? 1 - u : u, vv);
        }
        if (!flip) g.I.push(k, k + 1, k + 2, k, k + 2, k + 3);
        else g.I.push(k, k + 2, k + 1, k, k + 3, k + 2);
      };
      emit(false); emit(true); return w; };
    let total = 0;
    const addWall = (nm, wl, y) => { quad(nm, wl.q[0] + wl.n[0] * 0.05, wl.q[1] + wl.n[1] * 0.05, y, wl.t[0], wl.t[1]); info.wall++; total++; };
    const addPost = (nm, e, n, te, tn, face) => { const w = quad(nm, e, n, SIGN.postPlateY, te, tn); for (const s of [-1, 1]) posts.push([e + te * s * (w / 2 - 0.1), n + tn * s * (w / 2 - 0.1)]); info.post++; total++; };
    /* explicit spots first (flats gables, Chaucer wall): name from the nearest OSM street, never hard-coded */
    const spots = [...(window.__signSpots || []), ...(fx.signSpots || [])];
    for (const s of spots) { const nr = nearest([s.e, s.n], 40); if (!nr.name || nr.d > 30) { info.skipped++; continue; }
      const t = [-s.face[1], s.face[0]]; quad(nr.name, s.e, s.n, s.y || SIGN.wallY, t[0], t[1]); info.spots++; info.wall++; total++; (info.spotNames || (info.spotNames = [])).push(s.src + ': ' + nr.name + ' (' + Math.round(nr.d) + ' m)'); }
    /* junction signs: at each road end that meets another named street */
    const nearOther = (p, name, R) => { let b = 1e9; for (let a = Math.floor((p[0] - R) / cell); a <= Math.floor((p[0] + R) / cell); a++) for (let c = Math.floor((p[1] - R) / cell); c <= Math.floor((p[1] + R) / cell); c++) for (const s of grid.get(K(a, c)) || []) if (s.name !== name) b = Math.min(b, dseg(p, s.a, s.b)); return b; };
    const cands = [];
    for (const rd of roads) for (const endIdx of [0, rd.pts.length - 1]) { const E = rd.pts[endIdx], dir = endIdx === 0 ? 1 : -1;
      if (nearOther(E, rd.name, 12) > 7) continue; /* this road end does not meet another named street */
      let acc = 0, p = null, tg = null;
      for (let i = endIdx; i + dir >= 0 && i + dir < rd.pts.length; i += dir) { const a = rd.pts[i], b = rd.pts[i + dir], L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; tg = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        if (acc + L >= 6) { const f = (6 - acc) / L; p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; break; } acc += L; p = b; }
      if (!tg || !p) continue; cands.push({ name: rd.name, E, p, tg, hw: rd.w / 2 + 0.9 }); }
    const inN = e => e[0] > -640 && e[0] < 180 && e[1] > 2080 && e[1] < 2860;
    const news = [], rest = [];
    for (const c of cands) (inN(c.E) ? news : rest).push(c);
    news.sort((a, b) => a.E[1] - b.E[1]); rest.sort((a, b) => a.E[1] - b.E[1]);
    const mixed = [];
    for (let i = 0; i < news.length || i < rest.length; i++) { if (i < rest.length) mixed.push(rest[i]); if (i < news.length) mixed.push(news[i]); }
    const placed = []; let side = 1;
    for (const c of mixed) { if (total >= CAP) break; if (placed.some(q => hypot(q[0] - c.p[0], q[1] - c.p[1]) < 15)) continue;
      const nx = -c.tg[1], ny = c.tg[0]; let done = false;
      for (const sd of [side, -side]) { const P = [c.p[0] + nx * sd * c.hw, c.p[1] + ny * sd * c.hw], nr = nearest(P, 30);
        if (nr.name !== c.name || nr.d < c.hw - 1.4 || nr.d > c.hw + 2.2 || nr.d2 < 3.2) continue; /* the street must really be the nearest one here */
        if (insideAny(P)) continue;
        const wl = wallNear(P, 2.2); if (wl && wl.len >= 3 && wl.n[0] * -nx * sd + wl.n[1] * -ny * sd > 0.4 && nearest([wl.q[0] + wl.n[0] * 0.05, wl.q[1] + wl.n[1] * 0.05], 12).name === c.name) addWall(c.name, wl, SIGN.wallY);
        else addPost(c.name, P[0], P[1], c.tg[0], c.tg[1]);
        placed.push(c.p); side = -sd; done = true; break; }
      if (!done) info.skipped++; }
    for (const [nm, g] of geoms) { const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(g.P, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(g.U, 2)); bg.setIndex(g.I); const m = new T.Mesh(bg, matFor(nm)); m.raycast = () => {}; m.frustumCulled = false; root.add(m); }
    if (posts.length) { const im = new T.InstancedMesh(new T.CylinderGeometry(0.03, 0.035, 1.3, 6), new T.MeshBasicMaterial({ color: SIGN.post }), posts.length), d = new T.Object3D(); posts.forEach((q, i) => { const w = W(q[0], q[1]); d.position.set(w.x, 0.58 + gY(q[0], q[1]), w.z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.frustumCulled = false; im.raycast = () => {}; root.add(im); }
    info.signs = total; info.names = geoms.size;
  }
  if (on('SIGNS')) run('signs-boot', () => { const go = (n) => { if (fx.geo && fx.geo.done === false && n < 90) return setTimeout(() => go(n + 1), 1000);
      fetch('/assets/data/gy-roads-v121.json?v=179').then(r => r.json()).then(D => run('signs', () => signs(D))).catch(e => info.errs.push('signs data: ' + e)); }; setTimeout(() => go(0), 1500); });

  /* ======== 4. 'A' + 'J' on the back of 23 Sturdee Avenue, around the rear upstairs window ======== */
  if (on('GRAFFITI')) run('graffiti23', () => { let tries = 0;
    const go = () => { const h = fx.v131Info && fx.v131Info.h23; if (!h) { if (++tries < 60) setTimeout(go, 1000); return; }
      const at = (u, v) => [h.c[0] + h.te * u + h.ne * v, h.c[1] + h.tn * u + h.nn * v], ry = Math.atan2(h.ne, -h.nn);
      const gnd = (fx.earth && fx.earth.heightAt) ? fx.earth.heightAt(W(h.c[0], h.c[1]).x, W(h.c[0], h.c[1]).z) : 0;
      const WY = 4.35 + ((gnd > -8 && gnd < 12) ? gnd : 0), FACE = h.HD + 0.03;
      const grp = new T.Group(); grp.name = 'v141-back-23'; root.add(grp);
      const box = (c, w, hh, d, u, v, y) => { const q = at(u, v), p = W(q[0], q[1]), m = new T.Mesh(new T.BoxGeometry(w, hh, d), M(c)); m.position.set(p.x, y, p.z); m.rotation.y = ry; m.raycast = () => {}; grp.add(m); return m; };
      /* two plain rear upstairs windows (white frame, dark glass); the left one sits over the single-storey extension */
      for (const u of [-1.5, 1.5]) { box(0xf4f6f8, 1.2, 1.15, 0.1, u, FACE + 0.03, WY); box(0x1a2832, 0.98, 0.93, 0.12, u, FACE + 0.035, WY); box(0xf4f6f8, 0.06, 0.93, 0.13, u, FACE + 0.04, WY); box(0xf4f6f8, 1.4, 0.08, 0.2, u, FACE + 0.08, WY - 0.62); }
      /* spray letters flanking the left window; nothing names the room */
      const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); g.clearRect(0, 0, 512, 384); g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.lineJoin = 'round';
      const tag = (ch, x, y, size, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = 'bold ' + size + 'px Impact,Arial Black,sans-serif'; g.lineWidth = 9; g.strokeStyle = '#f2f2ee'; g.strokeText(ch, 0, 0); g.fillStyle = '#17171c'; g.fillText(ch, 0, 0);
        g.fillRect(-size * 0.12, 6, 5, 22); g.fillRect(size * 0.1, 6, 4, 14); g.restore(); };
      tag('A', 78, 232, 190, -0.06); tag('J', 438, 262, 176, 0.07);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const pm = new T.Mesh(new T.PlaneGeometry(3.6, 2.7), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: T.DoubleSide }));
      const q = at(-1.5, FACE + 0.02), p = W(q[0], q[1]); pm.position.set(p.x, WY, p.z); pm.rotation.y = ry; pm.raycast = () => {}; grp.add(pm);
      info.graffiti = 'back of 23 Sturdee, left rear upstairs window'; };
    setTimeout(go, 1500); });

  /* ======== 6. Fishermen's Hospital + Nelson's Monument (OSM) ======== */
  const solid = p => { if (fx.addSolid) fx.addSolid(p.map(q => [q[0], q[1]])); };
  const mesh = (g, c, e, n, y, ry = 0) => { const p = W(e, n), m = new T.Mesh(g, M(c)); m.position.set(p.x, y, p.z); m.rotation.y = ry; m.raycast = () => {}; root.add(m); return m; };
  if (on('LANDMARKS')) run('fishermens', () => { /* OSM 175649064, the U of the almshouses, open to the west. Single storey. Eaves height is UNCERTAIN. */
    const P = [[-634.2, 731.3], [-639.1, 731.5], [-639.1, 733.6], [-639.4, 745.1], [-614.9, 742.7], [-614.5, 715.2], [-614.7, 706.1], [-635.5, 707.6], [-637.6, 707.7], [-638.5, 721.9], [-633.4, 721.9], [-633.0, 713.0], [-619.9, 712.7], [-620.2, 725.2], [-620.5, 738.4], [-633.8, 739.6]];
    const EAVES = 3.5, ROOFY = 4.05, pos = [], col = [], c = new T.Color();
    const tri = (a, ya, b, yb, d, yd, hex) => { for (const [q, y] of [[a, ya], [b, yb], [d, yd]]) { const w = W(q[0], q[1]); pos.push(w.x, y, w.z); c.setHex(hex); col.push(c.r, c.g, c.b); } };
    const n = P.length;
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; tri(a, 0, b, 0, b, EAVES, 0x8d4034); tri(a, 0, b, EAVES, a, EAVES, 0x9b4a3a); }
    let tris = []; try { tris = T.ShapeUtils.triangulateShape(P.map(q => new T.Vector2(q[0], q[1])), []); } catch (e) { tris = []; }
    for (const t of tris) tri(P[t[0]], ROOFY, P[t[1]], ROOFY, P[t[2]], ROOFY, 0xa5522e);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.raycast = () => {}; root.add(m);
    const outN = i => { const a = P[i], b = P[(i + 1) % n], L = hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; const mx = (a[0] + b[0]) / 2 + nx * 0.5, my = (a[1] + b[1]) / 2 + ny * 0.5; let ins = false; for (let k = 0, j = n - 1; k < n; j = k++) { const [xi, yi] = P[k], [xj, yj] = P[j]; if ((yi > my) !== (yj > my) && mx < (xj - xi) * (my - yi) / (yj - yi) + xi) ins = !ins; } return ins ? [-nx, -ny] : [nx, ny]; };
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 4) continue; const o = outN(i), bays = Math.max(1, Math.round(L / 3.2)), ry = Math.atan2(o[0], -o[1]);
      for (let k = 0; k < bays; k++) { const t = (k + 0.5) / bays, e = a[0] + (b[0] - a[0]) * t + o[0] * 0.06, nn = a[1] + (b[1] - a[1]) * t + o[1] * 0.06; mesh(new T.BoxGeometry(0.95, 1.25, 0.08), 0xf4f6f8, e, nn, 1.85, ry); mesh(new T.BoxGeometry(0.75, 1.05, 0.1), 0x1f2a34, e + o[0] * 0.02, nn + o[1] * 0.02, 1.85, ry); } }
    solid(P); info.fishermens = 'OSM 175649064; single-storey U, eaves UNCERTAIN'; });
  /* v142: world-v85.js already builds the Britannia Nelson's Monument on the same OSM way; this second column is the duplicate. IE_V142=false restores it. */
  if (on('LANDMARKS') && (window.IE_V142 === false || window.IE_V85_NELSON_OLD === true)) run('nelson', () => { /* Nelson's Monument (Norfolk Naval Pillar), OSM way 201845724 + node 330169817. Doric column: ~44 m overall is the published figure; plinth/shaft split and the crowning statue are UNCERTAIN (statue shown as a plain stone cap, no figure). */
    const e = -196.2, n = -1664.7, stone = 0xd9d2c0;
    mesh(new T.BoxGeometry(4.3, 4.6, 4.3), stone, e, n, 2.3); mesh(new T.BoxGeometry(3.7, 1.2, 3.7), 0xcdc5b0, e, n, 5.2);
    mesh(new T.CylinderGeometry(1.2, 1.6, 27, 14), 0xdcd5c3, e, n, 19.3); for (const y of [8, 20, 31]) mesh(new T.CylinderGeometry(1.5, 1.5, 0.35, 14), 0xcdc5b0, e, n, y);
    mesh(new T.BoxGeometry(3.1, 0.9, 3.1), stone, e, n, 33.2); mesh(new T.CylinderGeometry(1.1, 1.1, 1.8, 10), 0xcdc5b0, e, n, 34.6); mesh(new T.ConeGeometry(1.0, 3.2, 8), 0x8d8f8a, e, n, 37.1);
    solid([[e - 2.2, n - 2.2], [e + 2.2, n - 2.2], [e + 2.2, n + 2.2], [e - 2.2, n + 2.2]]); info.nelson = 'OSM 201845724; column split + statue UNCERTAIN'; });
  info.customHouse = 'skipped: not identified in OSM (no name/heritage tag found); UNCERTAIN';
  return { info, update() {} };
}
