/* v177 (preview only). IE_V177=false removes this module.
   Jellicoe Road beside the racecourse, matched to the Feb 2026 drone photo
   (cycle lanes, zebra, zigzags) and to the OSM yard footprints.
   The old strip here was about 7 m wide. The asphalt is 30 m, n 2646–2676.
   South houses are unlabelled. No house numbers. */
export function initV177({ T, S, warp, fx, LITE }) {
  const info = { road: false, yards: 0, houses: 0 };
  window.__fx177 = info;
  if (window.IE_V177 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v177'; S.add(grp);
  const B = new Map();
  const slot = k => { let s = B.get(k); if (!s) B.set(k, s = { p: [], u: [] }); return s; };
  const q = (k, pts, uv) => {
    const s = slot(k), o = s.p.length / 3;
    for (const i of [0, 1, 2, 0, 2, 3]) { s.p.push(pts[i][0], pts[i][1], pts[i][2]); s.u.push(uv[i][0], uv[i][1]); }
    return o;
  };
  const tri = (k, a, b, c, ua, ub, uc) => {
    const s = slot(k);
    s.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    s.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  };
  const W = (e, n, y) => { const p = warp(e, n); return [p.x, y, p.z]; };
  const uvBox = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]];

  function addBox(k, e, n, y0, w, h, d, tile) {
    const t = tile || 0.5;
    const p = warp(e, n), x = p.x, z = p.z, y1 = y0 + h, hw = w / 2, hd = d / 2;
    const c = [
      [x - hw, y0, z - hd], [x + hw, y0, z - hd], [x + hw, y1, z - hd], [x - hw, y1, z - hd],
      [x - hw, y0, z + hd], [x + hw, y0, z + hd], [x + hw, y1, z + hd], [x - hw, y1, z + hd]
    ];
    q(k, [c[0], c[1], c[2], c[3]], uvBox(w / t, h / t));
    q(k, [c[5], c[4], c[7], c[6]], uvBox(w / t, h / t));
    q(k, [c[4], c[0], c[3], c[7]], uvBox(d / t, h / t));
    q(k, [c[1], c[5], c[6], c[2]], uvBox(d / t, h / t));
    q(k, [c[3], c[2], c[6], c[7]], uvBox(w / t, d / t));
    q(k, [c[4], c[5], c[1], c[0]], uvBox(w / t, d / t));
  }

  function roofEW(k, e0, e1, n0, n1, ye, rise, tile) {
    const nc = (n0 + n1) / 2, yt = ye + rise, t = tile || 0.42;
    const s0 = W(e0, n0, ye), s1 = W(e1, n0, ye), r0 = W(e0, nc, yt), r1 = W(e1, nc, yt);
    const nS = W(e0, n1, ye), nN = W(e1, n1, ye);
    const du = (e1 - e0) / t, dv = Math.hypot((n1 - n0) / 2, rise) / t;
    q(k, [s0, s1, r1, r0], uvBox(du, dv));
    q(k, [nN, nS, r0, r1], uvBox(du, dv));
    tri(k, s0, r0, nS, [0, 0], [0.5, 1], [1, 0]);
    tri(k, s1, nN, r1, [0, 0], [1, 0], [0.5, 1]);
  }
  function roofNS(k, e0, e1, n0, n1, ye, rise, tile) {
    const em = (e0 + e1) / 2, yt = ye + rise, t = tile || 0.42;
    const w0 = W(e0, n0, ye), w1 = W(e0, n1, ye), r0 = W(em, n0, yt), r1 = W(em, n1, yt);
    const e0b = W(e1, n0, ye), e1b = W(e1, n1, ye);
    const du = (n1 - n0) / t, dv = Math.hypot((e1 - e0) / 2, rise) / t;
    q(k, [w0, w1, r1, r0], uvBox(du, dv));
    q(k, [e1b, e0b, r0, r1], uvBox(du, dv));
    tri(k, w0, e0b, r0, [0, 0], [1, 0], [0.5, 1]);
    tri(k, w1, r1, e1b, [0, 0], [0.5, 1], [1, 0]);
  }

  const loadTex = (url, srgb = true) => {
    const t = new T.TextureLoader().load(url);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = srgb ? T.SRGBColorSpace : T.LinearSRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  function pantile() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#9a3f28'; g.fillRect(0, 0, 256, 128);
    for (let row = 0; row < 4; row++) {
      const y = row * 32, off = (row % 2) * 32;
      for (let x = -32; x < 288; x += 64) {
        g.fillStyle = ((row + (x / 32)) & 1) ? '#c56a3e' : '#8d3824';
        g.beginPath(); g.ellipse(x + off + 32, y + 18, 30, 13, 0, Math.PI, 0); g.fill();
        g.strokeStyle = '#5c2416'; g.lineWidth = 2; g.stroke();
      }
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
  }
  function sheet() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#8b9298'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#6a7178'; g.lineWidth = 2;
    for (let x = 0; x < 128; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
  }

  function marks(E0, E1, N0, N1, zebra) {
    const CW = 2048, CH = 768, c = document.createElement('canvas');
    c.width = CW; c.height = CH;
    const g = c.getContext('2d');
    const LEN = E1 - E0, WID = N1 - N0;
    const X = e => (e - E0) / LEN * CW;
    const Y = n => (1 - (n - N0) / WID) * CH;
    const ym = m => Y(N0 + m);
    g.clearRect(0, 0, CW, CH);
    if (WID < 20 && window.IE_V179 !== false) { /* v179 (1Bot): real ~13 m Jellicoe Road (Esri z19): centre dashes, kerb zigzags and the zebra, no cycle lanes */
      const tx = () => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
      g.strokeStyle = '#f4f1e8'; g.lineWidth = Math.max(2, 0.1 / WID * CH);
      g.setLineDash([X(E0 + 4) - X(E0), X(E0 + 9) - X(E0 + 4)]); g.beginPath(); g.moveTo(0, ym(WID / 2)); g.lineTo(CW, ym(WID / 2)); g.stroke(); g.setLineDash([]);
      g.lineWidth = Math.max(2, 0.12 / WID * CH);
      const zg = (eA, eB, m0, m1) => { g.beginPath(); let up = true; for (let e = eA; e <= eB; e += 2.0) { g.lineTo(X(e), ym(up ? m0 : m1)); up = !up; } g.stroke(); };
      for (const [a, b] of [[zebra - 30, zebra - 5], [zebra + 5, zebra + 30]]) { zg(a, b, 0.3, 0.75); zg(a, b, WID - 0.75, WID - 0.3); zg(a, b, WID / 2 - 0.25, WID / 2 + 0.25); }
      g.fillStyle = '#f7f4ec'; for (let i = 0; i < 8; i++) { const e = zebra - 3.6 + i * 0.95; g.fillRect(X(e), ym(WID - 0.3), X(e + 0.48) - X(e), ym(0.3) - ym(WID - 0.3)); }
      g.setLineDash([6, 6]); for (const e of [zebra - 4.6, zebra + 4.6]) { g.beginPath(); g.moveTo(X(e), ym(WID - 0.3)); g.lineTo(X(e), ym(0.3)); g.stroke(); } g.setLineDash([]);
      return tx();
    }
    g.fillStyle = 'rgba(42,44,48,0.55)';
    g.fillRect(0, ym(2.05), CW, ym(0) - ym(2.05));
    g.fillRect(0, ym(WID), CW, ym(WID - 2.05) - ym(WID));
    g.fillStyle = 'rgba(168,170,166,0.28)';
    g.fillRect(0, ym(WID / 2 + 3.1), CW, ym(WID / 2 - 3.1) - ym(WID / 2 + 3.1));
    g.strokeStyle = '#f4f1e8'; g.lineWidth = Math.max(2, 0.12 / WID * CH); g.lineCap = 'butt';
    const hline = m => { g.beginPath(); g.moveTo(0, ym(m)); g.lineTo(CW, ym(m)); g.stroke(); };
    hline(0.15); hline(WID - 0.15); hline(2.05); hline(WID - 2.05);
    g.lineWidth = Math.max(2, 0.1 / WID * CH);
    g.setLineDash([X(E0 + 3) - X(E0), X(E0 + 7) - X(E0 + 3)]);
    hline(WID * 0.30); hline(WID * 0.70);
    g.setLineDash([]);
    /* centre chevrons, broken at the zebra */
    g.strokeStyle = '#f7f4ec';
    g.lineWidth = Math.max(2, 0.14 / WID * CH);
    const hatch = (eA, eB) => {
      for (let e = eA; e < eB; e += 2.4) {
        g.beginPath();
        g.moveTo(X(e), ym(WID / 2 - 2.6));
        g.lineTo(X(e + 2.2), ym(WID / 2 + 2.6));
        g.stroke();
      }
    };
    hatch(E0 + 6, zebra - 18); hatch(zebra + 18, E1 - 6);
    /* zigzags on the approach, both sides of the centre */
    const zig = (eA, eB, m0, m1) => {
      g.beginPath();
      let up = true;
      for (let e = eA; e <= eB; e += 2.1) {
        g.lineTo(X(e), ym(up ? m0 : m1));
        up = !up;
      }
      g.stroke();
    };
    g.lineWidth = Math.max(2, 0.16 / WID * CH);
    zig(zebra - 42, zebra - 6, 3.1, 6.4);
    zig(zebra + 6, zebra + 42, 3.1, 6.4);
    zig(zebra - 42, zebra - 6, WID - 6.4, WID - 3.1);
    zig(zebra + 6, zebra + 42, WID - 6.4, WID - 3.1);
    /* zebra bars run across the road */
    g.fillStyle = '#f7f4ec';
    for (let i = 0; i < 8; i++) {
      const e = zebra - 3.6 + i * 0.95;
      g.fillRect(X(e), ym(WID - 0.6), X(e + 0.48) - X(e), ym(0.6) - ym(WID - 0.6));
    }
    /* cycle symbols */
    const bike = (e, m) => {
      const x = X(e), y = ym(m), s = 7;
      g.strokeStyle = '#f4f1e8'; g.lineWidth = 2; g.beginPath();
      g.arc(x - s, y, s * 0.72, 0, Math.PI * 2);
      g.arc(x + s, y, s * 0.72, 0, Math.PI * 2);
      g.moveTo(x - s, y); g.lineTo(x + s * 0.15, y - s); g.lineTo(x + s, y);
      g.moveTo(x + s * 0.15, y - s); g.lineTo(x - s * 0.2, y - s * 0.15);
      g.stroke();
    };
    for (let e = E0 + 18; e < E1 - 10; e += 42) {
      if (Math.abs(e - zebra) < 16) continue;
      bike(e, 1.05); bike(e + 14, WID - 1.05);
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function bounds(pts) {
    let e0 = 1e9, e1 = -1e9, n0 = 1e9, n1 = -1e9;
    for (let i = 0; i < pts.length; i += 2) {
      e0 = Math.min(e0, pts[i]); e1 = Math.max(e1, pts[i]);
      n0 = Math.min(n0, pts[i + 1]); n1 = Math.max(n1, pts[i + 1]);
    }
    return { e0, e1, n0, n1, w: e1 - e0, d: n1 - n0, cn: (n0 + n1) / 2 };
  }
  function block(pts, kind) {
    const b = bounds(pts);
    const brick = kind === 'shed' ? 'buff' : kind === 'front' ? 'render' : 'brick'; /* v179: street-front terrace is cream render (Joe) */
    const roof = kind === 'shed' ? 'grey' : 'pantile';
    const eaves = kind === 'front' ? 3.15 : kind === 'barn' ? 3.55 : 4.05;
    const rise = kind === 'shed' ? 1.45 : 1.65;
    addBox(brick, (b.e0 + b.e1) / 2, (b.n0 + b.n1) / 2, 0.12, b.w, eaves - 0.12, b.d, 0.55);
    if (kind === 'front' && b.w > b.d + 2) {
      const bay = 5.4, n = Math.max(1, Math.round(b.w / bay));
      const bw = b.w / n;
      for (let i = 0; i < n; i++) {
        const e0 = b.e0 + i * bw, e1 = e0 + bw;
        roofNS(roof, e0, e1, b.n0, b.n1, eaves, rise, 0.38);
        if (!LITE) addBox('glass', (e0 + e1) / 2, b.n0 - 0.06, 1.35, Math.min(1.5, bw * 0.42), 1.15, 0.08, 1);
      }
    } else if (b.w >= b.d) roofEW(roof, b.e0, b.e1, b.n0, b.n1, eaves, rise, 0.4);
    else roofNS(roof, b.e0, b.e1, b.n0, b.n1, eaves, rise, 0.4);
    col(b.e0, b.n0, b.e1, b.n1, eaves + rise);
    info.yards++;
  }
  function col(e0, n0, e1, n1, h) {
    if (!fx.COL || !fx.COLC) return;
    const rec = { p: [[e0, n0], [e1, n0], [e1, n1], [e0, n1]], x0: Math.min(e0, e1), x1: Math.max(e0, e1), y0: Math.min(n0, n1), y1: Math.max(n0, n1), h };
    const C = fx.COLC;
    for (let i = Math.floor(rec.x0 / C); i <= Math.floor(rec.x1 / C); i++)
      for (let j = Math.floor(rec.y0 / C); j <= Math.floor(rec.y1 / C); j++) {
        const k = i + ':' + j; (fx.COL.get(k) || fx.COL.set(k, []).get(k)).push(rec);
      }
  }
  function terrace(e0, e1, N0) {
    const front = N0 - 4.3 - 5.0;
    const depth = 8.4, bay = 5.3;
    q('asphalt', [W(e0, N0 - 0.02, 0.086), W(e1, N0 - 0.02, 0.086), W(e1, N0 - 2.2, 0.086), W(e0, N0 - 2.2, 0.086)], [[0, 0], [(e1 - e0) / 4, 0], [(e1 - e0) / 4, 0.5], [0, 0.5]]);
    q('pave', [W(e0, N0 - 2.2, 0.13), W(e1, N0 - 2.2, 0.13), W(e1, N0 - 4.25, 0.13), W(e0, N0 - 4.25, 0.13)], [[0, 0], [(e1 - e0) / 4, 0], [(e1 - e0) / 4, 0.5], [0, 0.5]]);
    if (window.IE_V178 !== false) return; /* v178: the real OS outlines stand here, not a repeated terrace */
    q('grass', [W(e0, N0 - 4.25, 0.1), W(e1, N0 - 4.25, 0.1), W(e1, front + 0.1, 0.1), W(e0, front + 0.1, 0.1)], [[0, 0], [(e1 - e0) / 3, 0], [(e1 - e0) / 3, 1.4], [0, 1.4]]);
    const n = Math.max(1, Math.round((e1 - e0) / bay));
    const bw = (e1 - e0) / n;
    for (let i = 0; i < n; i++) {
      const a = e0 + i * bw, b = a + bw, mid = (a + b) / 2;
      addBox('brick', mid, front - depth / 2, 0.12, bw - 0.08, 5.15, depth, 0.48);
      roofEW('slate', a, b, front - depth, front, 5.27, 2.15, 0.46);
      addBox('brick', mid, front - depth / 2, 7.35, 0.55, 1.15, 0.7, 0.4);
      if (!LITE) {
        addBox('glass', mid - bw * 0.22, front + 0.05, 1.15, 0.95, 1.9, 0.08, 1);
        addBox('glass', mid + bw * 0.22, front + 0.05, 3.55, 1.15, 1.15, 0.08, 1);
        addBox('glass', mid - bw * 0.22, front + 0.05, 3.55, 1.15, 1.15, 0.08, 1);
      }
      const wallN = N0 - 4.15;
      if (i % 2 === 0) addBox('hedge', mid, (front + wallN) / 2, 0.15, bw * 0.7, 1.05, 0.7, 0.8);
      addBox('wall', mid, wallN, 0.12, bw - 0.35, 0.62, 0.28, 0.4);
      info.houses++;
    }
    col(e0, front - depth, e1, front, 7.4);
  }
  function cars(E0, E1, N0, zebra) {
    const cols = ['carA', 'carB', 'carC', 'carD', 'carE'];
    const runs = [[-530, -492], [-466, -400], [-374, -258], [-178, -110]];
    let k = 0;
    for (let e = E0 + 16; e < E1 - 12; e += LITE ? 28 : 16) {
      if (!runs.some(([a, b]) => e > a + 4 && e < b - 4)) continue;
      if (Math.abs(e - zebra) < 10) continue;
      const c = cols[k % cols.length]; k++;
      addBox(c, e, N0 - 1.15, 0.2, 4.15, 1.05, 1.75, 2);
      addBox('glass', e - 0.15, N0 - 1.15, 1.2, 2.1, 0.7, 1.6, 2);
      if (k > (LITE ? 6 : 14)) break;
    }
  }

  function flush() {
    const brickMap = loadTex('/assets/textures/cc0/brick-color.jpg');
    const brickN = loadTex('/assets/textures/cc0/brick-normal.jpg', false);
    const brickR = loadTex('/assets/textures/cc0/brick-rough.jpg', false);
    const asp = loadTex('/assets/textures/cc0/asphalt-color.jpg');
    const aspN = loadTex('/assets/textures/cc0/asphalt-normal.jpg', false);
    const aspR = loadTex('/assets/textures/cc0/asphalt-rough.jpg', false);
    const con = loadTex('/assets/textures/cc0/concrete-color.jpg');
    const conN = loadTex('/assets/textures/cc0/concrete-normal.jpg', false);
    const conR = loadTex('/assets/textures/cc0/concrete-rough.jpg', false);
    const grass = loadTex('/assets/textures/cc0/grass-color.jpg');
    const grassN = loadTex('/assets/textures/cc0/grass-normal.jpg', false);
    const pan = pantile(), grey = sheet();
    const std = (maps, extra) => new T.MeshStandardMaterial(Object.assign({
      map: maps.map, normalMap: maps.normal || null, roughnessMap: maps.rough || null,
      roughness: 0.86, metalness: 0.02, side: T.DoubleSide
    }, extra || {}));
    const mats = {
      asphalt: std({ map: asp, normal: aspN, rough: aspR }, { roughness: 0.93, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      marks: new T.MeshBasicMaterial({ map: B.get('marksTex'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, side: T.DoubleSide }),
      pave: std({ map: con, normal: conN, rough: conR }, { roughness: 0.94 }),
      brick: std({ map: brickMap, normal: brickN, rough: brickR }, { color: 0xffffff, roughness: 0.9 }),
      render: std({ map: con, normal: conN, rough: conR }, { color: 0xf1e6c8, roughness: 0.92 }),
      buff: std({ map: brickMap, normal: brickN, rough: brickR }, { color: 0xe6d2a4, roughness: 0.9 }),
      pantile: std({ map: pan }, { roughness: 0.84, color: 0xffffff }),
      slate: std({ map: grey }, { color: 0x5e636a, roughness: 0.82 }),
      grey: std({ map: grey }, { color: 0xd5d8dc, roughness: 0.62, metalness: 0.18 }),
      glass: new T.MeshStandardMaterial({ color: 0x243038, roughness: 0.18, metalness: 0.45, side: T.DoubleSide }),
      hedge: std({ map: grass, normal: grassN }, { color: 0x9aaa78, roughness: 0.95 }),
      wall: std({ map: brickMap, normal: brickN, rough: brickR }, { color: 0xc9b39a }),
      grass: std({ map: grass, normal: grassN }, { roughness: 0.95 }),
      kerb: std({ map: con }, { color: 0xc8c2b6, roughness: 0.9 }),
      carA: new T.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.45, metalness: 0.35 }),
      carB: new T.MeshStandardMaterial({ color: 0xb7bcc2, roughness: 0.4, metalness: 0.4 }),
      carC: new T.MeshStandardMaterial({ color: 0x1d3d73, roughness: 0.42, metalness: 0.35 }),
      carD: new T.MeshStandardMaterial({ color: 0x6e1d22, roughness: 0.42, metalness: 0.3 }),
      carE: new T.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.4, metalness: 0.35 }),
      tact: new T.MeshStandardMaterial({ color: 0xc45c58, roughness: 0.95 }),
      amber: new T.MeshStandardMaterial({ color: 0xffc14a, emissive: 0xff9a1a, emissiveIntensity: 0.7, roughness: 0.35 })
    };
    for (const [k, s] of B) {
      if (k === 'marksTex' || !s.p || !s.p.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(s.p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(s.u, 2));
      g.computeVertexNormals();
      const m = new T.Mesh(g, mats[k] || mats.brick);
      m.name = 'v177-' + k;
      m.castShadow = k === 'brick' || k === 'buff';
      m.receiveShadow = true;
      m.raycast = () => {};
      grp.add(m);
    }
  }

  fetch('/assets/data/v177-jellicoe.json?v=179').then(r => r.json()).then(D => {
    const { e0, e1, n0, n1, zebraE } = D.road;
    const yR = 0.09;
    const A = W(e0, n1, yR), Bp = W(e1, n1, yR), C = W(e1, n0, yR), Dp = W(e0, n0, yR);
    q('asphalt', [A, Bp, C, Dp], [[0, (n1) / 4], [(e1 - e0) / 4, n1 / 4], [(e1 - e0) / 4, n0 / 4], [0, n0 / 4]]);
    const tex = marks(e0, e1, n0, n1, zebraE);
    B.set('marksTex', tex);
    q('marks', [W(e0, n1, 0.115), W(e1, n1, 0.115), W(e1, n0, 0.115), W(e0, n0, 0.115)], [[0, 1], [1, 1], [1, 0], [0, 0]]);
    /* north pavement stops short of the stable walls. South bay, path and grass are per terrace. */
    q('pave', [W(e0, n1 + 0.95, 0.13), W(e1, n1 + 0.95, 0.13), W(e1, n1 + 0.12, 0.13), W(e0, n1 + 0.12, 0.13)], [[0, 0.4], [(e1 - e0) / 4, 0.4], [(e1 - e0) / 4, 0], [0, 0]]);
    q('kerb', [W(e0, n0 + 0.08, 0.1), W(e1, n0 + 0.08, 0.1), W(e1, n0 - 0.12, 0.18), W(e0, n0 - 0.12, 0.18)], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    q('kerb', [W(e0, n1 + 0.12, 0.18), W(e1, n1 + 0.12, 0.18), W(e1, n1 - 0.08, 0.1), W(e0, n1 - 0.08, 0.1)], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    q('tact', [W(zebraE - 4.2, n0 - 0.15, 0.14), W(zebraE + 4.2, n0 - 0.15, 0.14), W(zebraE + 4.2, n0 - 2.5, 0.14), W(zebraE - 4.2, n0 - 2.5, 0.14)], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    q('tact', [W(zebraE - 4.2, n1 + 2.5, 0.14), W(zebraE + 4.2, n1 + 2.5, 0.14), W(zebraE + 4.2, n1 + 0.15, 0.14), W(zebraE - 4.2, n1 + 0.15, 0.14)], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const pts of D.yards) {
      const b = bounds(pts);
      block(pts, b.cn < 2688 ? 'front' : b.cn < 2712 ? 'barn' : 'shed');
    }
    for (const run of [[-530, -492], [-466, -400], [-374, -258], [-178, -110]]) terrace(run[0], run[1], n0);
    if (window.IE_V188 === false) cars(e0, e1, n0, zebraE);
    /* belisha beacons */
    for (const [e, n] of [[zebraE - 4.6, n0 - 1.3], [zebraE + 4.6, n1 + 1.3]]) {
      for (const [y, colr] of [[0.15, 'kerb'], [1.15, 'carA']]) addBox(colr, e, n, y, 0.16, 1.0, 0.16, 1);
      addBox('amber', e, n, 2.15, 0.36, 0.36, 0.36, 1);
    }
    if (!LITE) for (let e = e0 + 12; e < e1; e += 34) {
      addBox('kerb', e, n0 - 3.3, 0.12, 0.14, 6.3, 0.14, 1);
      addBox('carA', e, n0 - 3.3, 6.35, 0.7, 0.1, 0.28, 1);
    }
    flush();
    const gp = window.__groundParts || (window.__groundParts = []);
    gp.unshift((x, z) => {
      const e = x, n = -z;
      if (e >= e0 - 2 && e <= e1 + 2 && n >= n0 - 3 && n <= n1 + 3) return 0.09;
      return null;
    });
    const J = fx.extraJumps || (fx.extraJumps = {});
    const a = warp(-200, 2654), b = warp(-420, 2662);
    J.jellicoe_road = [a.x, a.z, [b.x, b.z, 0.02, 0.2], true];
    const want = (location.search.match(/[?&]jump=([a-z0-9_]+)/i) || [])[1];
    if (want === 'jellicoe_road' && window.__world && window.__world.teleport) {
      try { window.__world.teleport(a.x, a.z, [b.x, b.z, 0.02, 0.2], true); } catch (_) {}
    }
    info.road = true;
    const btn = () => {
      const nav = document.querySelector('.wmap-jumps');
      if (!nav) return setTimeout(btn, 800);
      if (nav.querySelector('[data-jump="jellicoe_road"]')) return;
      const el = document.createElement('button');
      el.type = 'button'; el.dataset.jump = 'jellicoe_road'; el.textContent = 'Jellicoe Road';
      nav.appendChild(el);
    };
    setTimeout(btn, 1200);
  }).catch(e => { info.err = String(e); console.warn('v177', e); });

  return { info, update() {} };
}
