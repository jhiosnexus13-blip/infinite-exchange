/* JHIOS world v189 — CYBER-ROBOTIC JHIOS HQ (preview).
   Replaces the v117 synthwave trading-city interior of the underground JHIOS office
   (world-v109-office.js keeps the hatch, password gate, enter/exit and containment).
   v191 adds wing rooms (approval, memory, world lab, music, screening, hangar, lookout, guest).
   Inspired by the FunHouse / NeuroForge shared-space layout: central lounge, war room,
   sound & media lab, archive, glass bot pods, panoramic night window with the real
   moon phase, plus an in-office HQ HUD (zone switcher + HQ comms).
   Lean: MeshBasic / additive only, no lights, shared box/cylinder geometry, a handful
   of cached materials, canvas textures, merged static geometry per material. */

import { buildHqWings, DOOR_CUTS, officeRole } from './world-v191-hq-wings.js?v=193';

export function buildCyberOffice({ T, g, LITE, P, OX, OZ, FY, W, D, info, CL, CAM }) {
  const H = 7.2;                       /* ceiling height (office scale, not the old 24 m hangar) */
  const root = new T.Group(); root.name = 'v189-cyber-hq'; g.add(root);

  /* ---------- shared resources ---------- */
  const BOX = new T.BoxGeometry(1, 1, 1);
  const CYL = new T.CylinderGeometry(1, 1, 1, 14);
  const CYL8 = new T.CylinderGeometry(1, 1, 1, 8);
  const SPH = new T.SphereGeometry(1, 14, 10);
  const PLN = new T.PlaneGeometry(1, 1);
  const MC = new Map();
  const mat = (c, o) => {
    const k = c + (o ? JSON.stringify(o) : '');
    if (!MC.has(k)) MC.set(k, new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o || {})));
    return MC.get(k);
  };
  const glow = (c, op = 0.9) => mat(c, { transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending });

  /* static geometry is collected per material and merged once (few draw calls) */
  const buckets = new Map();
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
  function put(geo, mtl, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s);
    const gg = geo.clone().applyMatrix4(_m);
    const key = mtl.uuid;
    if (!buckets.has(key)) buckets.set(key, { mtl, list: [] });
    buckets.get(key).list.push(gg);
  }
  function mergeList(list) {
    let n = 0; for (const x of list) n += x.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o = 0;
    const idx = [];
    for (const x of list) {
      const p = x.attributes.position, nn = x.attributes.normal, u = x.attributes.uv;
      pos.set(p.array.subarray(0, p.count * 3), o * 3);
      if (nn) nor.set(nn.array.subarray(0, nn.count * 3), o * 3);
      if (u) uv.set(u.array.subarray(0, u.count * 2), o * 2);
      if (x.index) { for (let i = 0; i < x.index.count; i++) idx.push(x.index.array[i] + o); }
      else { for (let i = 0; i < p.count; i++) idx.push(i + o); }
      o += p.count;
      x.dispose();
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    out.setIndex(idx);
    return out;
  }
  function flush() {
    for (const { mtl, list } of buckets.values()) {
      const mesh = new T.Mesh(mergeList(list), mtl);
      mesh.frustumCulled = false;
      root.add(mesh);
    }
    buckets.clear();
  }
  /* live (animated) meshes stay separate */
  function live(geo, mtl, x, y, z, sx = 1, sy = 1, sz = 1, parent = root) {
    const m = new T.Mesh(geo, mtl);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
  }

  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const k = c.getContext('2d'); if (draw) draw(k, w, h);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    return { canvas: c, ctx: k, tex: tx };
  }
  function plane(tx, w, h, x, y, z, ry = 0, o = {}) {
    const m = new T.Mesh(PLN, new T.MeshBasicMaterial(Object.assign({ map: tx, fog: false, side: T.DoubleSide }, o)));
    m.position.set(x, y, z); m.rotation.y = ry; m.scale.set(w, h, 1); root.add(m); return m;
  }
  /* crisp sign / screen panel with a frame */
  function sign(lines, w, h, x, y, z, ry, o = {}) {
    const cw = o.cw || 512, ch = o.ch || Math.max(64, Math.round(cw * h / w));
    const t = canvasTex(cw, ch, (k) => {
      k.fillStyle = o.bg || '#070d18'; k.fillRect(0, 0, cw, ch);
      if (o.border !== false) { k.strokeStyle = o.border || '#35e6ff'; k.lineWidth = Math.max(3, cw / 120); k.strokeRect(k.lineWidth / 2, k.lineWidth / 2, cw - k.lineWidth, ch - k.lineWidth); }
      k.textAlign = o.align || 'center'; k.textBaseline = 'middle';
      const total = lines.reduce((a, l) => a + (l.s || 40) * 1.25, 0);
      let yy = ch / 2 - total / 2;
      for (const l of lines) {
        const s = l.s || 40; yy += s * 0.625;
        k.fillStyle = l.c || o.fg || '#dff8ff';
        k.font = (l.b === false ? '' : 'bold ') + s + 'px ' + (o.font || 'ui-monospace, Menlo, monospace');
        k.fillText(l.t, o.align === 'left' ? cw * 0.06 : cw / 2, yy, cw * 0.92);
        yy += s * 0.625;
      }
    });
    if (!o.noFrame) put(BOX, mat(0x0b1018), x - Math.sin(ry) * 0.04, y, z - Math.cos(ry) * 0.04, w + 0.12, h + 0.12, 0.06, ry); /* v189c: frame rotates with the panel */
    return { mesh: plane(t.tex, w, h, x, y, z, ry, o.mat || {}), t };
  }

  /* ---------- palette ---------- */
  const C = {
    floor: 0x2a313d, wall: 0x2a3650, wallLo: 0x222c42, ceil: 0x2a3344,
    steel: 0x66717f, steelHi: 0x8b96a4, carbon: 0x3a4454, dark: 0x161b24,
    cyan: 0x35e6ff, indigo: 0x6c63ff, purple: 0xa66bff, amber: 0xffb15a, coral: 0xff7a59,
    terra: 0xdc7550, terraDk: 0xb35a3a, wood: 0x8a6244, green: 0x3dffb0, leaf: 0x2fbf8f,
  };

  /* ---------- floor: dark anodised titanium with glowing circuit seams ---------- */
  const floorTex = canvasTex(LITE ? 512 : 1024, LITE ? 512 : 1024, (k, w, h) => {
    const grd = k.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#2c333f'); grd.addColorStop(0.5, '#343c4a'); grd.addColorStop(1, '#29303b');
    k.fillStyle = grd; k.fillRect(0, 0, w, h);
    /* brushed streaks */
    for (let i = 0; i < 900; i++) {
      const y = (i * 97) % h, x = (i * 53) % w;
      k.fillStyle = i % 2 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.05)';
      k.fillRect(x, y, 30 + (i % 40), 1);
    }
    /* tile seams (brushed-metal trim) */
    const cell = w / 8;
    k.strokeStyle = 'rgba(120,135,155,0.35)'; k.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { k.beginPath(); k.moveTo(i * cell, 0); k.lineTo(i * cell, h); k.stroke(); k.beginPath(); k.moveTo(0, i * cell); k.lineTo(w, i * cell); k.stroke(); }
    /* circuit traces */
    k.lineCap = 'round';
    const trace = (col, pts, lw) => { k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.stroke(); };
    for (let i = 0; i < 26; i++) {
      const x0 = ((i * 173) % w), y0 = ((i * 311) % h);
      const col = i % 3 === 0 ? 'rgba(108,99,255,0.55)' : 'rgba(53,230,255,0.6)';
      const dx = (i % 2 ? 1 : -1) * cell * 0.9;
      trace(col, [[x0, y0], [x0 + dx, y0], [x0 + dx, y0 + cell * 0.6], [x0 + dx * 1.6, y0 + cell * 0.6]], 2.2);
      k.fillStyle = col; k.beginPath(); k.arc(x0, y0, 4, 0, 7); k.fill();
      k.beginPath(); k.arc(x0 + dx * 1.6, y0 + cell * 0.6, 4, 0, 7); k.fill();
    }
  });
  floorTex.tex.wrapS = floorTex.tex.wrapT = T.RepeatWrapping;
  floorTex.tex.repeat.set(3, 2.5);
  floorTex.tex.anisotropy = 4;
  /* solid floor slab (top at y=0) + textured top 1.5 cm above: no z-fighting, nothing to fall through */
  put(BOX, mat(C.floor), 0, -0.15, 0, W, 0.3, D);
  const fl = new T.Mesh(PLN, new T.MeshBasicMaterial({ map: floorTex.tex, fog: false }));
  fl.rotation.x = -Math.PI / 2; fl.position.y = 0.015; fl.scale.set(W, D, 1); root.add(fl);

  /* ---------- walls, ceiling, recessed LED strips ---------- */
  const wallTex = canvasTex(512, 256, (k, w, h) => {
    const grd = k.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#31405e'); grd.addColorStop(0.6, '#2c3a56'); grd.addColorStop(1, '#24304a');
    k.fillStyle = grd; k.fillRect(0, 0, w, h);
    k.strokeStyle = 'rgba(90,110,140,0.28)'; k.lineWidth = 2;
    for (let x = 0; x <= w; x += 64) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x, h); k.stroke(); }
    k.beginPath(); k.moveTo(0, h * 0.72); k.lineTo(w, h * 0.72); k.stroke();
    /* faint circuit etch */
    k.strokeStyle = 'rgba(53,230,255,0.10)'; k.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) { const x = 20 + i * 62, y = 30 + (i % 3) * 40; k.beginPath(); k.moveTo(x, y); k.lineTo(x + 24, y); k.lineTo(x + 24, y + 30); k.stroke(); }
  });
  wallTex.tex.wrapS = wallTex.tex.wrapT = T.RepeatWrapping;
  const wallMat = new T.MeshBasicMaterial({ map: wallTex.tex, fog: false });
  const OPEN = 6.2;
  function wallSpans(lo, hi, cuts) {
    const gaps = cuts.map(c => [Math.max(c.a, lo), Math.min(c.b, hi)]).filter(g => g[1] - g[0] > 0.2).sort((p, q) => p[0] - q[0]);
    const solid = [];
    let c = lo;
    for (const [a, b] of gaps) {
      if (a - c > 0.08) solid.push([c, a]);
      c = Math.max(c, b);
    }
    if (hi - c > 0.08) solid.push([c, hi]);
    return { solid, gaps };
  }
  const wallRuns = [
    { x: 0, z: -D / 2, ry: 0, horiz: true, lo: -W / 2, hi: W / 2, at: -D / 2, axis: 'x' },
    { x: 0, z: D / 2, ry: Math.PI, horiz: true, lo: -W / 2, hi: W / 2, at: D / 2, axis: 'x' },
    { x: -W / 2, z: 0, ry: Math.PI / 2, horiz: false, lo: -D / 2, hi: D / 2, at: -W / 2, axis: 'z' },
    { x: W / 2, z: 0, ry: -Math.PI / 2, horiz: false, lo: -D / 2, hi: D / 2, at: W / 2, axis: 'z' },
  ];
  for (const run of wallRuns) {
    const cuts = DOOR_CUTS.filter(c => c.axis === run.axis && Math.abs(c.at - run.at) < 0.2);
    const { solid, gaps } = wallSpans(run.lo, run.hi, cuts);
    const inx = run.x === 0 ? 0 : (run.x < 0 ? 0.11 : -0.11);
    const inz = run.z === 0 ? 0 : (run.z < 0 ? 0.11 : -0.11);
    const place = (along0, along1, y, sy) => {
      const mid = (along0 + along1) / 2;
      const len = along1 - along0;
      if (run.horiz) put(BOX, mat(C.wallLo), mid, y, run.z, len, sy, 0.2);
      else put(BOX, mat(C.wallLo), run.x, y, mid, 0.2, sy, len);
    };
    for (const [a, b] of solid) {
      const len = b - a, mid = (a + b) / 2;
      const t = wallTex.tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(len / 8, H / 4);
      const m = new T.Mesh(PLN, new T.MeshBasicMaterial({ map: t, fog: false }));
      m.position.set(run.horiz ? mid + inx : run.x + inx, H / 2, run.horiz ? run.z + inz : mid + inz);
      m.rotation.y = run.ry; m.scale.set(len, H, 1); root.add(m);
      place(a, b, H / 2, H);
      const sk = run.x === 0 ? 0 : (run.x < 0 ? 0.16 : -0.16);
      const szk = run.z === 0 ? 0 : (run.z < 0 ? 0.16 : -0.16);
      if (run.horiz) {
        put(BOX, mat(C.steel), mid + sk, 0.12, run.z + szk, len, 0.24, 0.08);
        put(BOX, mat(C.cyan), mid, 0.32, run.z + szk * 1.3, Math.max(0.2, len - 0.2), 0.05, 0.05);
      } else {
        put(BOX, mat(C.steel), run.x + sk, 0.12, mid + szk, 0.08, 0.24, len);
        put(BOX, mat(C.cyan), run.x + sk * 1.3, 0.32, mid, 0.05, 0.05, Math.max(0.2, len - 0.2));
      }
    }
    for (const [a, b] of gaps) {
      const mid = (a + b) / 2, len = b - a, hy = (OPEN + H) / 2, hs = H - OPEN;
      const t = wallTex.tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(len / 8, hs / 4);
      const m = new T.Mesh(PLN, new T.MeshBasicMaterial({ map: t, fog: false }));
      m.position.set(run.horiz ? mid + inx : run.x + inx, hy, run.horiz ? run.z + inz : mid + inz);
      m.rotation.y = run.ry; m.scale.set(len, hs, 1); root.add(m);
      place(a, b, hy, hs);
      if (run.horiz) {
        put(BOX, mat(C.cyan), a, OPEN / 2, run.z, 0.1, OPEN, 0.22);
        put(BOX, mat(C.cyan), b, OPEN / 2, run.z, 0.1, OPEN, 0.22);
      } else {
        put(BOX, mat(C.cyan), run.x, OPEN / 2, a, 0.22, OPEN, 0.1);
        put(BOX, mat(C.cyan), run.x, OPEN / 2, b, 0.22, OPEN, 0.1);
      }
    }
    const skP = run.x === 0 ? 0 : (run.x < 0 ? 0.2 : -0.2);
    const szP = run.z === 0 ? 0 : (run.z < 0 ? 0.2 : -0.2);
    if (run.horiz) put(BOX, mat(C.purple), run.x + skP, H - 0.55, run.z + szP, (run.hi - run.lo) - 0.4, 0.06, 0.05);
    else put(BOX, mat(C.purple), run.x + skP, H - 0.55, run.z + szP, 0.05, 0.06, (run.hi - run.lo) - 0.4);
  }
  put(BOX, mat(C.ceil), 0, H + 0.1, 0, W + 0.2, 0.2, D + 0.2);
  /* ceiling light coves */
  for (const zz of [-12, -4, 4, 12]) {
    put(BOX, mat(0x1a2130), 0, H - 0.08, zz, W - 3, 0.16, 1.0);
    put(BOX, mat(0x6fb6cc), 0, H - 0.17, zz, W - 4, 0.03, 0.22);
  }
  for (const xx of [-16, 16]) put(BOX, mat(C.amber), xx, H - 0.18, 0, 0.16, 0.03, D - 6);
  /* ceiling beams */
  for (let x = -W / 2 + 4; x < W / 2; x += 8) put(BOX, mat(C.carbon), x, H - 0.12, 0, 0.3, 0.24, D);

  /* ---------- north wall: panoramic cyber window, GY night skyline, real-time moon ---------- */
  function moonPhase(date) {
    /* synodic month from a known new moon (2000-01-06 18:14 UTC) */
    const syn = 29.530588853;
    const ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
    const d = date.getTime() / 86400000 - ref;
    let p = (d / syn) % 1; if (p < 0) p += 1;
    return p;
  }
  const phase = moonPhase(new Date());
  const phaseName = (p) => p < 0.03 || p > 0.97 ? 'New Moon' : p < 0.22 ? 'Waxing Crescent' : p < 0.28 ? 'First Quarter' : p < 0.47 ? 'Waxing Gibbous' : p < 0.53 ? 'Full Moon' : p < 0.72 ? 'Waning Gibbous' : p < 0.78 ? 'Last Quarter' : 'Waning Crescent';
  const stars = [];
  const winTex = canvasTex(LITE ? 1024 : 1536, LITE ? 384 : 576, (k, w, h) => {
    const sky = k.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#04071a'); sky.addColorStop(0.55, '#0a1230'); sky.addColorStop(0.8, '#14204a'); sky.addColorStop(1, '#1b2450');
    k.fillStyle = sky; k.fillRect(0, 0, w, h);
    /* milky band */
    k.fillStyle = 'rgba(120,130,220,0.06)'; k.beginPath(); k.ellipse(w * 0.35, h * 0.3, w * 0.4, h * 0.12, -0.3, 0, 7); k.fill();
    for (let i = 0; i < 260; i++) {
      const x = (i * 389) % w, y = (i * 211) % Math.round(h * 0.72), r = (i % 7 === 0) ? 1.8 : 1.0;
      stars.push([x, y, r, i]);
      k.fillStyle = i % 5 === 0 ? 'rgba(190,220,255,0.9)' : 'rgba(255,255,255,0.75)';
      k.beginPath(); k.arc(x, y, r, 0, 7); k.fill();
    }
    /* moon */
    const mx = w * 0.74, my = h * 0.24, R = h * 0.11;
    const halo = k.createRadialGradient(mx, my, R * 0.8, mx, my, R * 2.6);
    halo.addColorStop(0, 'rgba(200,215,255,0.28)'); halo.addColorStop(1, 'rgba(200,215,255,0)');
    k.fillStyle = halo; k.beginPath(); k.arc(mx, my, R * 2.6, 0, 7); k.fill();
    k.fillStyle = '#1a2140'; k.beginPath(); k.arc(mx, my, R, 0, 7); k.fill();
    /* lit portion: waxing lit on the right (northern hemisphere view) */
    const illum = (1 - Math.cos(phase * Math.PI * 2)) / 2;
    const waxing = phase < 0.5;
    k.save(); k.beginPath(); k.arc(mx, my, R, 0, 7); k.clip();
    k.fillStyle = '#eef1ff';
    k.beginPath();
    if (waxing) k.arc(mx, my, R, -Math.PI / 2, Math.PI / 2, false); else k.arc(mx, my, R, Math.PI / 2, -Math.PI / 2, false);
    k.closePath(); k.fill();
    /* terminator ellipse: |cos| scaled width */
    const ew = Math.abs(Math.cos(phase * Math.PI * 2)) * R;
    k.fillStyle = illum > 0.5 ? '#eef1ff' : '#1a2140';
    k.beginPath(); k.ellipse(mx, my, ew, R, 0, 0, 7); k.fill();
    /* craters */
    k.fillStyle = 'rgba(120,130,160,0.22)';
    for (const [cx, cy, cr] of [[-0.3, -0.2, 0.16], [0.25, 0.1, 0.12], [0.05, 0.45, 0.1], [-0.15, 0.25, 0.07], [0.4, -0.35, 0.08]]) {
      k.beginPath(); k.arc(mx + cx * R, my + cy * R, cr * R, 0, 7); k.fill();
    }
    k.restore();
    /* sea horizon + Great Yarmouth skyline silhouette */
    const hz = h * 0.80;
    k.fillStyle = '#0a1530'; k.fillRect(0, hz, w, h - hz);
    k.strokeStyle = 'rgba(90,170,255,0.25)'; k.lineWidth = 1;
    for (let y = hz + 8; y < h; y += 9) { k.beginPath(); k.moveTo(0, y); k.lineTo(w, y + 2); k.stroke(); }
    const blds = [];
    for (let i = 0, x = 0; x < w; i++) { const bw = 26 + ((i * 37) % 40); blds.push([x, bw, 30 + ((i * 53) % 70)]); x += bw + 3; }
    for (const [x, bw, bh] of blds) {
      k.fillStyle = '#070b1c'; k.fillRect(x, hz - bh, bw, bh + 4);
      for (let yy = hz - bh + 6; yy < hz - 4; yy += 9) for (let xx = x + 4; xx < x + bw - 5; xx += 8) {
        if (((xx * 7 + yy * 3) % 5) > 1) { k.fillStyle = ((xx + yy) % 9 === 0) ? 'rgba(255,190,110,0.9)' : 'rgba(150,220,255,0.75)'; k.fillRect(xx, yy, 3, 4); }
      }
    }
    /* landmarks: Pleasure Beach big wheel (left), Britannia-style pier lights, wind-farm turbines far out */
    const wx = w * 0.2, wy = hz - 78, wr = 62;
    k.strokeStyle = 'rgba(255,120,200,0.85)'; k.lineWidth = 3; k.beginPath(); k.arc(wx, wy, wr, 0, 7); k.stroke();
    k.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.beginPath(); k.moveTo(wx, wy); k.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr); k.stroke(); }
    k.strokeStyle = 'rgba(255,120,200,0.7)'; k.beginPath(); k.moveTo(wx - 22, hz); k.lineTo(wx, wy); k.lineTo(wx + 22, hz); k.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.fillStyle = i % 2 ? '#ffe08a' : '#7fe9ff'; k.beginPath(); k.arc(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, 3, 0, 7); k.fill(); }
    /* seafront lamp row */
    for (let x = 10; x < w; x += 46) { k.fillStyle = 'rgba(255,200,120,0.9)'; k.fillRect(x, hz - 14, 2, 14); k.beginPath(); k.arc(x + 1, hz - 15, 3, 0, 7); k.fill(); }
    k.fillStyle = 'rgba(180,220,255,0.75)'; k.font = 'bold ' + Math.round(h * 0.035) + 'px ui-monospace, monospace'; k.textAlign = 'left';
    k.fillText('GREAT YARMOUTH  ·  NORTH SEA  ·  ' + phaseName(phase).toUpperCase(), 18, h - 14);
  });
  const WIN_W = 30, WIN_H = 5.2, WIN_Y = 3.55;
  const winMesh = plane(winTex.tex, WIN_W, WIN_H, 0, WIN_Y, D / 2 - 0.14, Math.PI);
  /* window frame + mullions */
  put(BOX, mat(C.steel), 0, WIN_Y + WIN_H / 2 + 0.12, D / 2 - 0.2, WIN_W + 0.5, 0.24, 0.18);
  put(BOX, mat(C.steel), 0, WIN_Y - WIN_H / 2 - 0.12, D / 2 - 0.2, WIN_W + 0.5, 0.24, 0.18);
  for (const xx of [-WIN_W / 2 - 0.12, WIN_W / 2 + 0.12]) put(BOX, mat(C.steel), xx, WIN_Y, D / 2 - 0.2, 0.24, WIN_H + 0.5, 0.18);
  for (const xx of [-10, -5, 0, 5, 10]) put(BOX, mat(C.steelHi), xx, WIN_Y, D / 2 - 0.17, 0.08, WIN_H, 0.06);
  put(BOX, mat(C.cyan), 0, WIN_Y - WIN_H / 2 - 0.3, D / 2 - 0.24, WIN_W, 0.05, 0.05);
  /* side walls of the window bay: north wall panels either side */
  sign([{ t: 'JHIOS HQ', s: 70 }, { t: 'CYBER-ROBOTIC OPERATIONS', s: 30, c: '#ffb15a' }], 6.4, 1.4, -19.2, 4.6, D / 2 - 0.16, Math.PI, { border: '#35e6ff' });
  sign([{ t: 'MOON · LIVE PHASE', s: 34, c: '#cfd8ff' }, { t: phaseName(phase).toUpperCase(), s: 44, c: '#ffb15a' }], 4.2, 1.2, W / 2 - 0.16, 4.8, 15.0, -Math.PI / 2, { border: '#a66bff' });

  /* ---------- helpers for furniture ---------- */
  const pulseStrips = [];   /* materials pulsed on "Release the Bots" */
  function planter(x, z, s = 1) {
    put(CYL8, mat(C.carbon), x, 0.28 * s, z, 0.34 * s, 0.56 * s, 0.34 * s);
    put(CYL8, mat(C.cyan), x, 0.5 * s, z, 0.36 * s, 0.04 * s, 0.36 * s);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26, r = 0.12 * s;
      put(BOX, mat(i % 2 ? C.leaf : 0x49e0b0), x + Math.cos(a) * r, (0.95 + (i % 3) * 0.12) * s, z + Math.sin(a) * r, 0.08 * s, 0.9 * s, 0.22 * s, a, 0.25);
    }
    put(SPH, glow(0x49e0b0, 0.25), x, 1.0 * s, z, 0.5 * s, 0.6 * s, 0.5 * s);
  }
  function chair(x, z, ry, col = 0x232b3a) {
    put(BOX, mat(col), x, 0.48, z, 0.62, 0.12, 0.6, ry);
    put(BOX, mat(col), x - Math.sin(ry) * 0.28, 0.86, z - Math.cos(ry) * 0.28, 0.62, 0.7, 0.1, ry);
    put(CYL8, mat(C.steel), x, 0.24, z, 0.06, 0.44, 0.06);
    put(CYL8, mat(C.carbon), x, 0.04, z, 0.34, 0.05, 0.34);
  }

  /* animated screens */
  const screens = [];
  let s_mesh = null;
  function screen(kind, w, h, x, y, z, ry, o = {}) {
    const cw = o.cw || 384, ch = o.ch || Math.round(cw * h / w);
    const t = canvasTex(cw, ch);
    const m = plane(t.tex, w, h, x, y, z, ry); s_mesh = m;
    if (!o.noFrame) put(BOX, mat(0x070a10), x - Math.sin(ry) * 0.05, y, z - Math.cos(ry) * 0.05, w + 0.14, h + 0.14, 0.08, ry); /* v189c: frame rotates with the screen */
    const s = { mesh: s_mesh, kind, t, cw, ch, seed: screens.length * 1.7, title: o.title || '', accent: o.accent || '#35e6ff', lines: o.lines || [] };
    screens.push(s);
    paintScreen(s, 0);
    return s;
  }
  function paintScreen(s, t) {
    const k = s.t.ctx, w = s.cw, h = s.ch;
    k.fillStyle = '#040a14'; k.fillRect(0, 0, w, h);
    k.strokeStyle = s.accent; k.lineWidth = 3; k.strokeRect(2, 2, w - 4, h - 4);
    k.fillStyle = s.accent; k.font = 'bold ' + Math.round(h * 0.09) + 'px ui-monospace, monospace'; k.textAlign = 'left'; k.textBaseline = 'top';
    if (s.title) k.fillText(s.title, 12, 8);
    const top = s.title ? h * 0.2 : 10;
    if (s.kind === 'code') {
      const cols = ['#35e6ff', '#a66bff', '#3dffb0', '#ffb15a', '#dfe8ff'];
      const rows = Math.floor((h - top - 8) / (h * 0.075));
      for (let i = 0; i < rows; i++) {
        const n = 3 + ((i * 7 + Math.floor(t * 2) + s.seed * 3) % 6);
        let x = 12;
        for (let j = 0; j < n; j++) {
          const ww = 10 + ((i * 13 + j * 29 + Math.floor(t)) % 40);
          k.fillStyle = cols[(i + j) % cols.length]; k.globalAlpha = 0.8;
          k.fillRect(x, top + i * h * 0.075, ww, h * 0.04); x += ww + 8;
          if (x > w - 20) break;
        }
      }
      k.globalAlpha = 1;
      if (Math.floor(t * 2) % 2) { k.fillStyle = '#dff8ff'; k.fillRect(14, top + (rows - 1) * h * 0.075, 8, h * 0.045); }
    } else if (s.kind === 'tele') {
      /* telemetry: scrolling line graph + bars */
      k.strokeStyle = 'rgba(53,230,255,0.18)'; k.lineWidth = 1;
      for (let y = top; y < h - 8; y += (h - top) / 4) { k.beginPath(); k.moveTo(8, y); k.lineTo(w - 8, y); k.stroke(); }
      k.strokeStyle = '#35e6ff'; k.lineWidth = 2.5; k.beginPath();
      for (let x = 8; x < w - 8; x += 4) { const y = top + (h - top) * 0.45 + Math.sin(x * 0.05 + t * 2.2 + s.seed) * h * 0.12 + Math.sin(x * 0.013 - t) * h * 0.08; x === 8 ? k.moveTo(x, y) : k.lineTo(x, y); }
      k.stroke();
      k.strokeStyle = '#ff7a59'; k.lineWidth = 2; k.beginPath();
      for (let x = 8; x < w - 8; x += 4) { const y = top + (h - top) * 0.6 + Math.sin(x * 0.03 - t * 1.4 + s.seed) * h * 0.1; x === 8 ? k.moveTo(x, y) : k.lineTo(x, y); }
      k.stroke();
    } else if (s.kind === 'wave') {
      const mid = (top + h) / 2, n = LITE ? 28 : 48, bw = (w - 20) / n;
      for (let i = 0; i < n; i++) {
        const a = Math.abs(Math.sin(i * 0.45 + t * 3 + s.seed) * Math.cos(i * 0.17 - t * 1.3)) * (h - top) * 0.42 + 3;
        k.fillStyle = i % 6 === 0 ? '#ff7a59' : (i % 3 === 0 ? '#a66bff' : '#35e6ff');
        k.fillRect(10 + i * bw, mid - a, bw * 0.7, a * 2);
      }
    } else if (s.kind === 'map') {
      /* wireframe Great Yarmouth / Infinite Exchange mini map */
      k.fillStyle = '#061a2c'; k.fillRect(0, 0, w, h);
      k.strokeStyle = 'rgba(53,230,255,0.38)'; k.lineWidth = 1;
      for (let x = 0; x < w; x += 24) { k.beginPath(); k.moveTo(x, top); k.lineTo(x, h); k.stroke(); }
      for (let y = top; y < h; y += 24) { k.beginPath(); k.moveTo(0, y); k.lineTo(w, y); k.stroke(); }
      /* sea on the east */
      k.fillStyle = 'rgba(30,110,200,0.75)'; k.beginPath(); k.moveTo(w * 0.72, top); k.lineTo(w, top); k.lineTo(w, h); k.lineTo(w * 0.66, h); k.closePath(); k.fill();
      /* river Yare */
      k.strokeStyle = 'rgba(120,200,255,1)'; k.lineWidth = 7; k.beginPath(); k.moveTo(w * 0.5, h); k.bezierCurveTo(w * 0.56, h * 0.7, w * 0.46, h * 0.5, w * 0.58, top); k.stroke();
      /* streets */
      k.strokeStyle = 'rgba(200,160,255,1)'; k.lineWidth = 2.5;
      for (let i = 0; i < 9; i++) { const y = top + 10 + i * (h - top - 16) / 9; k.beginPath(); k.moveTo(w * 0.08, y); k.lineTo(w * 0.68 - i * 2, y + 6); k.stroke(); }
      for (let i = 0; i < 7; i++) { const x = w * 0.1 + i * w * 0.085; k.beginPath(); k.moveTo(x, top + 4); k.lineTo(x + 10, h - 6); k.stroke(); }
      /* sweep */
      const sx = (t * 0.25 % 1) * w;
      k.fillStyle = 'rgba(61,255,176,0.12)'; k.fillRect(sx, top, 18, h - top);
      /* blips */
      for (let i = 0; i < 6; i++) {
        const x = w * (0.15 + ((i * 37) % 50) / 100), y = top + (h - top) * (0.12 + ((i * 29) % 70) / 100);
        const p = 3 + 2 * Math.sin(t * 3 + i);
        k.fillStyle = i % 2 ? '#ffb15a' : '#3dffb0'; k.beginPath(); k.arc(x, y, p, 0, 7); k.fill();
      }
    } else if (s.kind === 'status') {
      k.font = Math.round(h * 0.085) + 'px ui-monospace, monospace';
      s.lines.forEach((l, i) => {
        const y = top + i * h * 0.12;
        k.fillStyle = '#cfd8ff'; k.fillText(l[0], 14, y);
        k.fillStyle = l[2] || '#3dffb0'; k.fillText(l[1], w * 0.58, y);
      });
    }
    /* scanlines */
    k.fillStyle = 'rgba(255,255,255,0.025)'; for (let y = 0; y < h; y += 4) k.fillRect(0, y, w, 1);
    s.t.tex.needsUpdate = true;
  }

  /* ================================================================
     01 · THE CYBER LOUNGE (central hub)  x -9..9, z -8..8
     ================================================================ */
  /* geometric cyber rug */
  const rugTex = canvasTex(512, 384, (k, w, h) => {
    k.fillStyle = '#1a1d3a'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#6c63ff'; k.lineWidth = 8; k.strokeRect(10, 10, w - 20, h - 20);
    k.strokeStyle = '#35e6ff'; k.lineWidth = 3; k.strokeRect(26, 26, w - 52, h - 52);
    k.strokeStyle = 'rgba(255,177,90,0.55)'; k.lineWidth = 2;
    for (let i = -h; i < w; i += 36) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i + h, h); k.stroke(); }
    k.fillStyle = 'rgba(255,122,89,0.18)'; k.beginPath(); k.moveTo(w / 2, h * 0.2); k.lineTo(w * 0.7, h / 2); k.lineTo(w / 2, h * 0.8); k.lineTo(w * 0.3, h / 2); k.closePath(); k.fill();
  });
  const rug = new T.Mesh(PLN, new T.MeshBasicMaterial({ map: rugTex.tex, fog: false }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.03, 0.6); rug.scale.set(8.4, 6.2, 1); root.add(rug);

  /* terracotta / coral lounge sofa (north side of rug, facing south) */
  function sofa(x, z, ry, seats = 3) {
    const w = seats * 0.95 + 0.3;
    put(BOX, mat(C.terraDk), x, 0.2, z, w, 0.22, 1.05, ry);
    put(BOX, mat(C.terra), x, 0.42, z, w, 0.26, 1.0, ry);
    put(BOX, mat(C.terraDk), x - Math.sin(ry) * 0.42, 0.82, z - Math.cos(ry) * 0.42, w, 0.72, 0.24, ry);
    for (const s of [-1, 1]) {
      const ax = x + Math.cos(ry) * s * (w / 2 - 0.1), az = z - Math.sin(ry) * s * (w / 2 - 0.1);
      put(BOX, mat(C.terraDk), ax, 0.62, az, 0.2, 0.5, 1.0, ry);
    }
    for (let i = 0; i < seats; i++) {
      const o = (i - (seats - 1) / 2) * 0.95;
      put(BOX, mat(i % 2 ? 0xd9744c : C.terra), x + Math.cos(ry) * o + Math.sin(ry) * 0.06, 0.58, z - Math.sin(ry) * o + Math.cos(ry) * 0.06, 0.86, 0.1, 0.78, ry);
    }
    /* cyan base glow line */
    put(BOX, mat(C.cyan), x + Math.sin(ry) * 0.53, 0.1, z + Math.cos(ry) * 0.53, w - 0.1, 0.03, 0.03, ry);
  }
  sofa(1.2, 3.0, Math.PI, 3);
  put(BOX, mat(0x2f8f86), 0.2, 0.78, 2.75, 0.42, 0.42, 0.16, 0.2);   /* teal cushion */
  put(BOX, mat(C.amber), 2.2, 0.78, 2.75, 0.4, 0.4, 0.16, -0.15);
  /* armchair (south-east of rug) */
  sofa(3.3, -1.7, 0.35, 1);

  /* holographic coffee table */
  put(BOX, mat(C.carbon), 0.6, 0.2, 0.6, 2.2, 0.4, 1.1);
  put(BOX, mat(C.steelHi), 0.6, 0.42, 0.6, 2.3, 0.05, 1.2);
  put(BOX, mat(C.cyan), 0.6, 0.455, 0.6, 2.1, 0.012, 1.0);
  const holoTable = live(CYL, glow(0x35e6ff, 0.22), 0.6, 1.0, 0.6, 0.55, 1.1, 0.55);
  const holoCore = live(SPH, glow(0xa66bff, 0.55), 0.6, 1.15, 0.6, 0.22, 0.22, 0.22);
  const holoRing = live(new T.TorusGeometry(0.42, 0.02, 6, 28), glow(0xffb15a, 0.8), 0.6, 1.2, 0.6); holoRing.rotation.x = Math.PI / 2;
  put(BOX, mat(0x1f6f6a), 0.0, 0.49, 0.5, 0.42, 0.08, 0.3, 0.2);   /* book */
  put(BOX, mat(C.coral), 1.25, 0.5, 0.75, 0.16, 0.12, 0.16);       /* mug */

  /* operator desk (west side) with dual animated monitors */
  function desk(x, z, ry, w = 3.0, d = 1.2, top = 0x5a4030) {
    put(BOX, mat(top), x, 0.76, z, w, 0.08, d, ry);
    put(BOX, mat(C.carbon), x, 0.36, z, w - 0.2, 0.72, d - 0.2, ry);
    put(BOX, mat(C.cyan), x + Math.sin(ry) * (d / 2 + 0.01), 0.66, z + Math.cos(ry) * (d / 2 + 0.01), w - 0.3, 0.03, 0.02, ry);
  }
  desk(-6.0, 2.4, 0, 3.4, 1.2);
  screen('tele', 1.35, 0.82, -6.75, 1.55, 2.78, 0, { title: 'HQ TELEMETRY' });
  screen('code', 1.35, 0.82, -5.25, 1.55, 2.78, 0, { title: 'JHIOS // OPS', accent: '#a66bff' });
  for (const xx of [-6.75, -5.25]) put(BOX, mat(C.steel), xx, 1.0, 2.8, 0.08, 0.42, 0.08);
  put(BOX, mat(0x1a1f28), -6.0, 0.81, 2.2, 1.1, 0.03, 0.32);   /* keyboard */
  chair(-6.0, 1.2, Math.PI, 0x2b3350);
  /* small desk lamp, warm */
  put(CYL8, mat(C.steel), -4.6, 0.95, 2.7, 0.03, 0.36, 0.03);
  put(SPH, mat(0xffd39a), -4.6, 1.16, 2.7, 0.12, 0.1, 0.12);

  /* holographic vinyl / audio deck (JHIOS Soundtracks / SCR3WFAC3 nod), front of lounge */
  put(BOX, mat(C.wood), -5.6, 0.45, -2.6, 2.2, 0.9, 0.9);
  for (let i = 0; i < 9; i++) put(BOX, mat([C.coral, C.cyan, C.amber, C.purple, C.green][i % 5]), -6.5 + i * 0.22, 0.45, -2.14, 0.16, 0.62, 0.02);
  put(BOX, mat(C.carbon), -5.6, 0.93, -2.6, 2.3, 0.06, 1.0);
  const vinyl = live(CYL, mat(0x0a0a0e), -6.0, 0.98, -2.6, 0.42, 0.03, 0.42);
  live(CYL, mat(C.coral), -6.0, 1.0, -2.6, 0.14, 0.012, 0.14);
  const vinyl2 = live(CYL, mat(0x0a0a0e), -5.1, 0.98, -2.6, 0.36, 0.03, 0.36);
  const tonearm = live(BOX, mat(C.steelHi), -5.55, 1.02, -2.25, 0.03, 0.03, 0.6);
  const audioHolo = live(PLN, new T.MeshBasicMaterial({ map: canvasTex(256, 96, (k, w, h) => {
    k.clearRect(0, 0, w, h); k.strokeStyle = '#35e6ff'; k.lineWidth = 4; k.beginPath();
    for (let x = 0; x < w; x += 3) { const y = h / 2 + Math.sin(x * 0.08) * 22 * Math.sin(x * 0.013); x ? k.lineTo(x, y) : k.moveTo(x, y); }
    k.stroke(); k.fillStyle = '#ffb15a'; k.font = 'bold 20px ui-monospace, monospace'; k.textAlign = 'center'; k.fillText('JHIOS SOUNDTRACKS', w / 2, 20);
  }).tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), -5.6, 1.75, -2.6, 2.0, 0.75, 1);

  /* bookshelf on the north side of the lounge */
  function bookshelf(x, z, ry, w = 2.4, h = 3.2) {
    put(BOX, mat(C.wood), x, h / 2, z, w, h, 0.5, ry);
    const nx = Math.sin(ry), nz = Math.cos(ry);
    for (let s = 0; s < 4; s++) {
      const y = 0.45 + s * 0.72;
      put(BOX, mat(0x3b281c), x + nx * 0.02, y - 0.3, z + nz * 0.02, w - 0.1, 0.05, 0.52, ry);
      for (let i = 0; i < 10; i++) {
        const o = -w / 2 + 0.2 + i * (w - 0.4) / 10;
        const bh = 0.42 + ((i * 7 + s * 3) % 4) * 0.05;
        put(BOX, mat([0xc8643f, 0x2f8f86, 0xd9a441, 0x6c63ff, 0x8a3b3b, 0x3d6f8f][(i + s) % 6]), x + Math.cos(ry) * o + nx * 0.06, y - 0.27 + bh / 2, z - Math.sin(ry) * o + nz * 0.06, 0.14, bh, 0.36, ry);
      }
    }
    put(BOX, mat(C.amber), x + nx * 0.27, h - 0.05, z + nz * 0.27, w, 0.04, 0.04, ry);
  }
  bookshelf(-2.6, 7.4, Math.PI, 2.6, 3.2);
  planter(-4.6, 7.2, 1.0);
  planter(5.6, 6.8, 1.1);
  planter(-8.2, -4.6, 0.9);
  planter(7.8, -5.2, 0.9);

  /* framed picture with warm string lights (echo of the ref) */
  put(BOX, mat(C.steel), 2.1, 6.2, 8.0, 0.07, 2.0, 0.07); put(BOX, mat(C.steel), 4.7, 6.2, 8.0, 0.07, 2.0, 0.07);
  sign([{ t: 'SCR3WFAC3', s: 64, c: '#ffb15a' }, { t: 'JHIOS  ·  INFINITE EXCHANGE', s: 26, c: '#cfd8ff' }], 3.6, 1.8, 3.4, 4.3, 8.0, Math.PI, { border: '#ffb15a', bg: '#1a1430' });
  const bulbs = [];
  for (let i = 0; i < 22; i++) {
    const x = -8 + i * 0.78, y = 5.75 + Math.sin(i * 0.9) * 0.12;
    const b = live(SPH, mat(i % 3 === 0 ? 0xffd39a : 0xffe9c2), x, y, 7.82, 0.06, 0.06, 0.06);
    bulbs.push(b);
  }
  /* wall clock */
  const clock = canvasTex(256, 256, (k, w, h) => {
    k.fillStyle = '#0b1020'; k.beginPath(); k.arc(128, 128, 120, 0, 7); k.fill();
    k.strokeStyle = '#ffb15a'; k.lineWidth = 10; k.stroke();
    k.strokeStyle = '#cfd8ff'; k.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.beginPath(); k.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); k.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); k.stroke(); }
  });
  plane(clock.tex, 1.1, 1.1, 7.0, 4.4, 7.84, Math.PI, { transparent: true });
  const hourH = live(BOX, mat(0xffe9c2), 7.0, 4.4, 7.8, 0.05, 0.3, 0.01);
  const minH = live(BOX, mat(0x35e6ff), 7.0, 4.4, 7.79, 0.035, 0.42, 0.01);

  /* articulated robotic crow on a brushed-steel T-pylon */
  const crow = new T.Group(); crow.position.set(6.6, 0, 1.4); root.add(crow);
  live(CYL, mat(C.steelHi), 0, 0.04, 0, 0.55, 0.08, 0.55, crow);
  live(CYL8, mat(C.steel), 0, 0.95, 0, 0.07, 1.8, 0.07, crow);
  live(CYL8, mat(C.steelHi), 0, 1.86, 0, 0.05, 1.1, 0.05, crow).rotation.z = Math.PI / 2;
  live(CYL8, mat(C.cyan), 0, 0.2, 0, 0.5, 0.03, 0.5, crow);
  const crowBody = new T.Group(); crowBody.position.set(0, 1.9, 0); crow.add(crowBody);
  const cb = (geo, mtl, x, y, z, sx, sy, sz, parent = crowBody) => live(geo, mtl, x, y, z, sx, sy, sz, parent);
  cb(SPH, mat(0x2b303c), 0, 0.2, 0, 0.2, 0.24, 0.36);
  cb(BOX, mat(C.steel), 0, 0.12, -0.02, 0.3, 0.06, 0.4);
  cb(BOX, mat(0x2b303c), 0, 0.26, -0.42, 0.1, 0.06, 0.34).rotation.x = -0.25;  /* tail */
  for (const s of [-1, 1]) cb(CYL8, mat(C.steelHi), s * 0.07, 0.03, 0.05, 0.02, 0.12, 0.02);
  const crowHead = new T.Group(); crowHead.position.set(0, 0.42, 0.26); crowBody.add(crowHead);
  cb(SPH, mat(0x333a48), 0, 0, 0, 0.15, 0.14, 0.16, crowHead);
  const beak = cb(new T.ConeGeometry(1, 1, 6), mat(C.steelHi), 0, -0.02, 0.24, 0.05, 0.26, 0.05, crowHead); beak.rotation.x = Math.PI / 2;
  const eyes = [-1, 1].map(s => cb(SPH, mat(0x35e6ff), s * 0.1, 0.03, 0.08, 0.035, 0.035, 0.035, crowHead));
  const wings = [-1, 1].map(s => {
    const wp = new T.Group(); wp.position.set(s * 0.17, 0.26, 0); crowBody.add(wp);
    cb(BOX, mat(0x2b303c), s * 0.05, -0.06, -0.04, 0.08, 0.2, 0.46, wp);
    cb(BOX, mat(C.steel), s * 0.095, -0.02, -0.04, 0.012, 0.04, 0.4, wp);
    return { wp, s };
  });
  sign([{ t: 'CROW PERCH', s: 40, c: '#cfd8ff' }], 1.3, 0.32, 6.6, 0.3, 2.0, 0, { border: '#59636f', cw: 256, ch: 64 });

  /* zone markers on the floor + hanging signs */
  function zoneSign(txt, sub, x, y, z, ry, col = '#35e6ff') {
    sign([{ t: txt, s: 46, c: col }, { t: sub, s: 24, c: '#cfd8ff' }], 3.4, 0.9, x, y, z, ry, { border: col });
  }

  /* ================================================================
     02 · WAR ROOM (west)  x -23..-10, z -7..7
     ================================================================ */
  const warRug = new T.Mesh(new T.CircleGeometry(4.6, 40), new T.MeshBasicMaterial({ color: 0x26304a, fog: false }));
  warRug.rotation.x = -Math.PI / 2; warRug.position.set(-16.5, 0.028, 0); root.add(warRug);
  const warRing = new T.Mesh(new T.RingGeometry(4.4, 4.6, 48), glow(0x6c63ff, 0.8));
  warRing.rotation.x = -Math.PI / 2; warRing.position.set(-16.5, 0.034, 0); root.add(warRing);
  /* holographic tactical table */
  put(CYL, mat(0x2c3546), -16.5, 0.45, 0, 1.9, 0.9, 1.9);
  put(CYL, mat(C.steel), -16.5, 0.92, 0, 2.05, 0.06, 2.05);
  put(CYL, mat(C.cyan), -16.5, 0.955, 0, 1.95, 0.012, 1.95);
  const tacMap = screen('map', 3.2, 3.2, -16.5, 0.975, 0, 0, { noFrame: true, cw: 512, ch: 512, title: '' });
  tacMap.mesh.rotation.x = -Math.PI / 2; tacMap.mesh.rotation.y = 0;
  tacMap.mesh.position.y = 1.0;
  const tacGlow = new T.Mesh(new T.CircleGeometry(1.72, 40), glow(0x35e6ff, 0.22)); tacGlow.rotation.x = -Math.PI / 2; tacGlow.position.set(-16.5, 1.012, 0); root.add(tacGlow);
  const tacRim = new T.Mesh(new T.RingGeometry(1.62, 1.74, 48), new T.MeshBasicMaterial({ color: 0x7ff0ff, fog: false, side: T.DoubleSide })); tacRim.rotation.x = -Math.PI / 2; tacRim.position.set(-16.5, 1.006, 0); root.add(tacRim);
  const tacHolo = live(CYL, glow(0x35e6ff, 0.12), -16.5, 1.9, 0, 1.7, 1.8, 1.7);
  /* side consoles filling the floor around the table */
  for (const [cx, cz, cry] of [[-21.6, -3.6, Math.PI / 2], [-21.6, 3.6, Math.PI / 2], [-12.2, -5.2, -Math.PI / 2]]) {
    put(BOX, mat(0x3a465c), cx, 0.5, cz, 2.2, 1.0, 0.9, cry);
    put(BOX, mat(C.steelHi), cx, 1.02, cz, 2.3, 0.05, 1.0, cry);
    put(BOX, mat(C.cyan), cx + Math.sin(cry) * 0.46, 0.8, cz + Math.cos(cry) * 0.46, 2.0, 0.03, 0.02, cry);
    for (let k = 0; k < 5; k++) put(BOX, mat(k % 2 ? C.amber : C.green), cx + Math.cos(cry) * (-0.8 + k * 0.4) + Math.sin(cry) * 0.2, 1.06, cz - Math.sin(cry) * (-0.8 + k * 0.4) + Math.cos(cry) * 0.2, 0.12, 0.02, 0.12);
    screen(cx < -20 ? 'tele' : 'code', 1.5, 0.8, cx - Math.sin(cry) * 0.3, 1.75, cz - Math.cos(cry) * 0.3, cry, { title: 'CONSOLE', cw: 256, ch: 140 });
  }
  const tacGlobe = live(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x6c63ff, wireframe: true, transparent: true, opacity: 0.7, fog: false }), -16.5, 2.3, 0, 0.55, 0.55, 0.55);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; chair(-16.5 + Math.cos(a) * 2.9, Math.sin(a) * 2.9, Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI, 0x232b3a); }
  /* floating curved status screens on the west wall */
  screen('status', 3.2, 1.9, -23.7, 3.6, 0, Math.PI / 2, { title: 'WAR ROOM · FLEET', lines: [['Social drafts', 'DRAFT ONLY'], ['World', 'PREVIEW PR', '#ffb15a'], ['Hub', '1BOT V2'], ['Scouts', 'STANDBY', '#cfd8ff'], ['Approvals', 'JOE ONLY', '#ff7a59']] });
  screen('tele', 2.6, 1.6, -23.7, 3.5, -4.0, Math.PI / 2, { title: 'SIGNAL', accent: '#a66bff' });
  screen('code', 2.6, 1.6, -23.7, 3.5, 4.0, Math.PI / 2, { title: 'SYSTEMS', accent: '#3dffb0' });
  zoneSign('02 · WAR ROOM', 'TACTICAL HOLO-TABLE', -23.82, 5.4, 0, Math.PI / 2, '#a66bff');
  put(BOX, mat(C.purple), -16.5, 6.45, -7.62, 3.6, 0.04, 0.04);

  /* ================================================================
     03 · SOUND & MEDIA LAB (east)  x 10..23, z -7..7
     ================================================================ */
  const labRug = new T.Mesh(PLN, new T.MeshBasicMaterial({ color: 0x283044, fog: false }));
  labRug.rotation.x = -Math.PI / 2; labRug.position.set(16.5, 0.028, 0); labRug.scale.set(11, 12, 1); root.add(labRug);
  /* mixing console */
  put(BOX, mat(0x2c3546), 16.2, 0.45, -0.6, 3.6, 0.9, 1.5);
  const consoleTop = put(BOX, mat(0x3c475a), 16.2, 0.93, -0.6, 3.7, 0.08, 1.6);
  for (let i = 0; i < 12; i++) {
    const x = 14.7 + i * 0.27;
    put(BOX, mat(0x232b3a), x, 0.975, -0.4, 0.05, 0.012, 0.7);
    put(BOX, mat(i % 3 === 0 ? C.coral : C.cyan), x, 0.99, -0.4 + (((i * 5) % 7) - 3) * 0.09, 0.12, 0.03, 0.06);
    put(SPH, mat([C.green, C.amber, C.coral][i % 3]), x, 0.985, -1.15, 0.035, 0.02, 0.035);
  }
  chair(16.2, -2.2, 0, 0x2b2030);
  /* waveform monitors behind console */
  screen('wave', 2.6, 1.5, 15.0, 2.3, 0.35, Math.PI, { title: 'JHIOS SOUNDTRACKS' });
  screen('wave', 2.6, 1.5, 17.8, 2.3, 0.35, Math.PI, { title: 'SCR3WFAC3 · VISUALISER', accent: '#ff7a59' });
  put(BOX, mat(C.steel), 16.4, 1.3, 0.35, 5.8, 0.08, 0.5);
  put(BOX, mat(C.carbon), 16.4, 0.65, 0.45, 5.6, 1.3, 0.3);
  /* server racks on east wall */
  for (let r = 0; r < 3; r++) {
    const z = -4.5 + r * 2.2;
    put(BOX, mat(0x263044), 23.2, 1.5, z, 1.1, 3.0, 1.8);
    put(BOX, mat(C.steel), 22.62, 1.5, z, 0.04, 2.9, 1.7);
    for (let u = 0; u < 9; u++) {
      put(BOX, mat(0x303a4e), 22.58, 0.25 + u * 0.31, z, 0.03, 0.22, 1.5);
      for (let l = 0; l < 3; l++) put(BOX, mat((u + l + r) % 4 === 0 ? C.amber : ((u + l) % 3 ? C.green : C.cyan)), 22.55, 0.25 + u * 0.31, z - 0.5 + l * 0.18, 0.02, 0.04, 0.06);
    }
  }
  /* studio monitors / speakers */
  for (const x of [13.2, 19.6]) { put(BOX, mat(0x232b3a), x, 1.9, 0.3, 0.6, 0.9, 0.5); put(CYL, mat(C.steel), x, 2.05, 0.02, 0.18, 0.18, 0.04, 0, Math.PI / 2); put(CYL, mat(C.coral), x, 1.62, 0.02, 0.08, 0.08, 0.04, 0, Math.PI / 2); }
  /* big visualiser wall on south side of lab */
  screen('wave', 6.0, 2.0, 16.5, 3.6, -7.7, 0, { title: 'SCR3WFAC3  //  JHIOS SOUNDTRACKS  //  SPECTRUM', accent: '#ffb15a', cw: 768, ch: 256 });
  zoneSign('03 · SOUND & MEDIA LAB', 'PRODUCTION · SERVERS · VISUALS', 23.82, 5.4, -3.2, -Math.PI / 2, '#ff7a59');

  /* ================================================================
     04 · THE ARCHIVE (north-west)  x -23..-8, z 9..19
     ================================================================ */
  /* data-monolith shelves: glowing codex racks, constructive 1–665 archive */
  const codexCols = [C.cyan, C.purple, C.amber, C.green, 0x7fb8ff];
  for (let s = 0; s < 3; s++) {
    const x = -21.5 + s * 4.6;
    put(BOX, mat(0x263044), x, 2.1, 18.9, 3.8, 4.2, 0.9);
    put(BOX, mat(C.steel), x, 4.25, 18.9, 4.0, 0.1, 1.0);
    for (let row = 0; row < 4; row++) {
      const y = 0.55 + row * 0.95;
      put(BOX, mat(C.steel), x, y - 0.36, 18.45, 3.7, 0.05, 0.1);
      for (let i = 0; i < 12; i++) {
        const bx = x - 1.65 + i * 0.3;
        const col = codexCols[(i + row + s) % codexCols.length];
        put(BOX, mat(0x2a3448), bx, y, 18.5, 0.22, 0.62, 0.5);
        put(BOX, mat(col), bx, y, 18.24, 0.16, 0.04, 0.02);
        put(BOX, mat(col), bx, y - 0.2, 18.24, 0.16, 0.015, 0.02);
      }
    }
    put(BOX, mat(C.cyan), x, 0.08, 18.4, 3.8, 0.03, 0.04);
  }
  /* central archive plinth with floating codex */
  put(CYL8, mat(C.carbon), -15.5, 0.5, 13.2, 0.8, 1.0, 0.8);
  put(CYL8, mat(C.amber), -15.5, 1.01, 13.2, 0.84, 0.03, 0.84);
  const codex = live(BOX, glow(0xffb15a, 0.55), -15.5, 1.75, 13.2, 0.7, 0.1, 0.5);
  const codexH = live(PLN, new T.MeshBasicMaterial({ map: canvasTex(256, 160, (k, w, h) => {
    k.strokeStyle = '#ffb15a'; k.lineWidth = 4; k.strokeRect(4, 4, w - 8, h - 8);
    k.fillStyle = '#ffe2b8'; k.font = 'bold 34px ui-monospace, monospace'; k.textAlign = 'center'; k.fillText('JHIOS', w / 2, 62);
    k.fillStyle = '#cfd8ff'; k.font = '24px ui-monospace, monospace'; k.fillText('ARCHIVE · 1–665', w / 2, 104);
  }).tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), -15.5, 2.35, 13.2, 1.6, 1.0, 1);
  zoneSign('04 · THE ARCHIVE', 'DATA MONOLITHS · CODEX RACKS', -23.75, 3.4, 13.8, Math.PI / 2, '#ffb15a');
  planter(-9.2, 17.8, 1.0);

  /* ================================================================
     05 · BOT PODS (north-east + east edge) — glass-partitioned workstations
     ================================================================ */
  const PODS = [
    { name: 'JOE', role: 'OPERATOR', col: 0xffb15a, hex: '#ffb15a' },
    { name: '1BOT V2', role: 'HUB', col: 0x3dffb0, hex: '#3dffb0' },
    { name: 'ANGELINTEL', role: 'INTEL', col: 0xa66bff, hex: '#a66bff' },
    { name: 'FACEBOOK BOT', role: 'SOCIAL · DRAFTS', col: 0x4d7cff, hex: '#4d7cff' },
    { name: 'INSTAGRAM BOT', role: 'SOCIAL · DRAFTS', col: 0xff5fbf, hex: '#ff5fbf' },
    { name: 'YOUTUBE BOT', role: 'VIDEO · DRAFTS', col: 0xff4d4d, hex: '#ff4d4d' },
    { name: 'SCOUT NORTH', role: 'WORLD SCOUT', col: 0x7fe9ff, hex: '#7fe9ff' },
    { name: 'SCOUT SEAFRONT', role: 'WORLD SCOUT', col: 0xff8a3d, hex: '#ff8a3d' },
    { name: 'SCOUT SYSTEMS', role: 'WORLD SCOUT', col: 0x66ffaa, hex: '#66ffaa' },
    { name: 'SCOUT FREE ROAM', role: 'WORLD SCOUT', col: 0x9b7bff, hex: '#9b7bff' },
    { name: 'SCOUT UX', role: 'WORLD SCOUT', col: 0xffe066, hex: '#ffe066' },
    { name: 'SCOUT MUSIC', role: 'WORLD SCOUT', col: 0xff6ad5, hex: '#ff6ad5' },
  ];
  const podGlass = new T.MeshBasicMaterial({ color: 0x6fd8ff, transparent: true, opacity: 0.10, depthWrite: false, side: T.DoubleSide, fog: false });
  const podPulse = [];  /* per-pod glow strips */
  const bots = [];
  const podPos = [];
  /* row A: 6 pods along north, backs to the window? Window is centre north; pods sit right of window: x 8..23.5 at z 16.6, facing south */
  for (let i = 0; i < 6; i++) podPos.push({ x: 8.6 + i * 2.75, z: 16.7, ry: Math.PI });
  /* row B: 6 pods along the south-east / east, z -17.., facing north — keep south entry clear: place along south wall east of cabinets? south cabinets at ±8,-13.5.
     Use east wall column instead: x 21.3, z -16..8 facing west, plus south row. Simpler: second row z 11.6 facing north, x 8.6.. */
  for (let i = 0; i < 6; i++) podPos.push({ x: 8.6 + i * 2.75, z: 11.2, ry: 0 });

  const glassList = [];
  PODS.forEach((b, i) => {
    const { x, z, ry } = podPos[i];
    const fx_ = Math.sin(ry), fz = Math.cos(ry);       /* forward (toward aisle) */
    const pw = 2.55, pd = 2.3;
    /* floor pad */
    put(BOX, mat(0x2a3448), x, 0.035, z, pw, 0.03, pd);
    /* desk at back of pod */
    const dx = x - fx_ * 0.55, dz = z - fz * 0.55;
    put(BOX, mat(0x3a465c), dx, 0.74, dz, 2.0, 0.07, 0.8, ry);
    put(BOX, mat(C.carbon), dx, 0.36, dz - fz * 0.0, 1.8, 0.7, 0.6, ry);
    const strip = live(BOX, new T.MeshBasicMaterial({ color: b.col, fog: false }), dx + fx_ * 0.41, 0.66, dz + fz * 0.41, Math.abs(fz) > 0.5 ? 1.8 : 0.03, 0.035, Math.abs(fz) > 0.5 ? 0.03 : 1.8);
    podPulse.push({ mesh: strip, col: b.col, ph: i * 0.5 });
    /* holo screen above desk */
    screen(i % 3 === 0 ? 'code' : (i % 3 === 1 ? 'tele' : 'wave'), 1.3, 0.75, dx - fx_ * 0.3, 1.55, dz - fz * 0.3, ry, { accent: b.hex, cw: 256, ch: 150 });
    /* nameplate */
    sign([{ t: b.name, s: 44, c: b.hex }, { t: b.role, s: 24, c: '#cfd8ff' }], 1.35, 0.4, x, 2.95, z + fz * (pd / 2 + 0.02), ry, { border: b.hex, cw: 384, ch: 112, noFrame: true });
    /* glass side partitions */
    for (const s of [-1, 1]) {
      const gx = x + Math.cos(ry) * s * pw / 2, gz = z - Math.sin(ry) * s * pw / 2;
      const gp = new T.Mesh(PLN, podGlass); gp.position.set(gx, 1.25, gz); gp.rotation.y = ry + Math.PI / 2; gp.scale.set(pd, 2.5, 1); glassList.push(gp);
      put(BOX, mat(C.steel), gx, 2.52, gz, 0.05, 0.05, pd, ry + Math.PI / 2);
      put(BOX, mat(b.col), gx, 0.06, gz, 0.04, 0.03, pd, ry + Math.PI / 2);
    }
    /* v189b: recognisable small robot — base, torso + chest light, arms, head with glowing visor */
    const bot = new T.Group(); bot.position.set(x + fx_ * 0.35, 0, z + fz * 0.35); bot.rotation.y = ry; root.add(bot); /* v189b: face the aisle */
    const bcol = new T.MeshBasicMaterial({ color: b.col, fog: false });
    live(CYL, mat(C.carbon), 0, 0.05, 0, 0.36, 0.1, 0.36, bot);            /* base */
    live(CYL, bcol, 0, 0.105, 0, 0.37, 0.02, 0.37, bot);                   /* base light ring */
    live(CYL8, mat(C.steel), 0, 0.36, 0, 0.09, 0.44, 0.09, bot);           /* stem */
    const body = live(BOX, mat(0x6d7a90), 0, 0.86, 0, 0.52, 0.56, 0.36, bot);   /* torso */
    live(BOX, mat(0x3a4456), 0, 0.86, 0.185, 0.4, 0.42, 0.02, bot);        /* chest plate */
    live(BOX, bcol, 0, 0.9, 0.2, 0.2, 0.14, 0.02, bot);                    /* chest light */
    live(CYL8, mat(C.steelHi), 0, 1.18, 0, 0.06, 0.1, 0.06, bot);          /* neck */
    const head = new T.Group(); head.position.set(0, 1.4, 0); bot.add(head);
    live(BOX, mat(0x8794aa), 0, 0, 0, 0.44, 0.34, 0.36, head);             /* head */
    live(BOX, mat(0x070b12), 0, 0.01, 0.185, 0.38, 0.16, 0.02, head);      /* visor band */
    live(BOX, bcol, 0, 0.01, 0.2, 0.3, 0.08, 0.015, head);                 /* glowing visor */
    for (const s of [-1, 1]) {
      live(CYL8, bcol, s * 0.235, 0.02, 0, 0.035, 0.035, 0.035, head).rotation.z = Math.PI / 2; /* ear lights */
      live(SPH, mat(C.steelHi), s * 0.31, 1.08, 0, 0.07, 0.07, 0.07, bot);  /* shoulder */
      const arm = live(BOX, mat(0x6d7a90), s * 0.34, 0.86, 0.08, 0.1, 0.4, 0.1, bot); arm.rotation.x = -0.45;
      live(BOX, mat(C.steelHi), s * 0.34, 0.66, 0.2, 0.11, 0.08, 0.11, bot); /* hand */
    }
    live(CYL8, mat(C.steelHi), 0.12, 0.24, 0, 0.012, 0.14, 0.012, head);
    live(SPH, bcol, 0.12, 0.33, 0, 0.035, 0.035, 0.035, head);             /* antenna tip */
    const halo = live(new T.TorusGeometry(0.42, 0.018, 6, 24), glow(b.col, 0.55), 0, 0.13, 0, 1, 1, 1, bot); halo.rotation.x = Math.PI / 2;
    bots.push({ bot, head, body, halo, ph: i * 0.8, name: b.name });
  });
  for (const gp of glassList) root.add(gp);
  zoneSign('05 · BOT PODS', 'JHIOS AGENT WORKSTATIONS', 23.82, 5.4, 12.9, -Math.PI / 2, '#3dffb0');

  /* lounge title */
  zoneSign('01 · THE CYBER LOUNGE', 'SHARED SPACE · JHIOS HQ', -6.6, 4.6, -19.82, 0, '#35e6ff');

  /* ---------- south entry: EXIT pad (kept at the v109 exit spot z -12.4) ---------- */
  const exitPad = new T.Mesh(PLN, new T.MeshBasicMaterial({ color: 0x3dffb0, transparent: true, opacity: 0.35, fog: false }));
  exitPad.rotation.x = -Math.PI / 2; exitPad.position.set(0, 0.03, -12.4); exitPad.scale.set(2.6, 2.2, 1); root.add(exitPad);
  put(BOX, mat(C.steel), -0.9, 0.55, -12.44, 0.08, 1.1, 0.08); put(BOX, mat(C.steel), 0.9, 0.55, -12.44, 0.08, 1.1, 0.08);
  sign([{ t: 'EXIT  ↑  HATCH', s: 40, c: '#3dffb0' }], 2.2, 0.45, 0, 1.15, -12.4, 0, { cw: 400, ch: 90, border: '#3dffb0' });
  sign([{ t: 'JHIOS HQ', s: 60, c: '#35e6ff' }, { t: 'CYBER-ROBOTIC OFFICE', s: 28, c: '#ffb15a' }], 5.0, 1.2, 0, 4.6, -D / 2 + 0.16, 0, { border: '#35e6ff' });

  flush();

  let hqWings = { zones: {}, rects: [], update() {} };
  try { hqWings = buildHqWings({ T, root, LITE, info, P, OX, OZ }); }
  catch (e) { console.warn('[IE] v191 wings failed', e); }

  /* ================================================================
     HQ HUD — zone switcher (left) + HQ comms (right)
     ================================================================ */
  const ZONES = {
    lounge: { label: 'The Lounge', x: 0.2, z: -6.4, yaw: Math.PI },
    war: { label: 'War Room', x: -16.5, z: -5.0, yaw: Math.PI, pitch: -0.24 },
    sound: { label: 'Sound Lab', x: 16.4, z: -6.6, yaw: Math.PI },
    archive: { label: 'The Archive', x: -15.5, z: 10.2, yaw: Math.PI },
    pods: { label: 'Bot Pods', x: 15.4, z: 12.9, yaw: Math.PI, pitch: 0.2 },
    ...hqWings.zones,
  };
  const css = document.createElement('style');
  css.id = 'v189css';
  css.textContent = [
    '#v189hud{position:fixed;inset:0;z-index:40;pointer-events:none;font-family:ui-monospace,Menlo,monospace;display:none}',
    '#v189hud.on{display:block}',
    '#v189hud .pnl{pointer-events:auto;position:absolute;background:rgba(9,12,24,.86);border:1px solid rgba(53,230,255,.45);border-radius:12px;color:#dfe8ff;box-shadow:0 0 18px rgba(53,230,255,.12);backdrop-filter:blur(4px)}',
    '#v189zones{left:calc(.6rem + env(safe-area-inset-left));top:calc(13rem + env(safe-area-inset-top));width:150px;padding:8px}',
    '#v189zones .body{max-height:46vh;overflow:auto}',
    '#v189zones .hd,#v189comms .hd{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:.12em;color:#35e6ff;margin-bottom:6px}',
    '#v189hud button{font:600 12px ui-monospace,Menlo,monospace;cursor:pointer;border-radius:8px}',
    '#v189zones button{display:block;width:100%;text-align:left;margin:4px 0;padding:8px 9px;background:#121a2e;color:#dfe8ff;border:1px solid #2a3a5c}',
    '#v189zones button.cur{border-color:#ffb15a;color:#ffb15a;background:#1d1a2a}',
    '#v189zones button.exit{border-color:#3dffb0;color:#3dffb0;margin-top:8px}',
    '#v189comms{right:calc(60px + env(safe-area-inset-right));top:calc(166px + env(safe-area-inset-top));width:240px;padding:9px}',
    '#v189comms .rel{width:100%;padding:9px;background:linear-gradient(90deg,#ff8a5c,#ffb15a);color:#1a0f08;border:0;font-weight:800;letter-spacing:.04em}',
    '#v189comms .bots{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0}',
    '#v189comms .bots span{font-size:10px;padding:2px 6px;border-radius:10px;background:#121a2e;border:1px solid #2a3a5c}',
    '#v189feed{max-height:150px;overflow:auto;font-size:11px;line-height:1.35;border-top:1px solid #22304d;padding-top:6px}',
    '#v189feed div{margin:0 0 5px}#v189feed b{color:#ffb15a}#v189feed i{color:#7f8db0;font-style:normal;font-size:10px}',
    '#v189form{display:flex;gap:5px;margin-top:6px}',
    '#v189form input{flex:1;min-width:0;background:#060a14;border:1px solid #2a3a5c;color:#dfe8ff;border-radius:8px;padding:7px;font:12px ui-monospace,Menlo,monospace}',
    '#v189form button{padding:7px 10px;background:#12243a;color:#35e6ff;border:1px solid #35e6ff}',
    '#v189hud .tog{background:transparent;border:0;color:#8fa3c8;font-size:14px;padding:0 4px}',
    '#v189hud .mini{display:none}',
    '@media (max-width:760px),(pointer:coarse){',
    '#v189zones{width:124px;top:calc(9.6rem + env(safe-area-inset-top));padding:6px}#v189zones button{padding:6px 7px;font-size:11px}',
    '#v189comms{width:170px;right:calc(56px + env(safe-area-inset-right));top:calc(112px + env(safe-area-inset-top));padding:7px}#v189feed{max-height:96px}',
    '}',
    '#v189comms.col .body,#v189zones.col .body,#v189comms.hid{display:none}',
    '#v189comms .hd{cursor:move;touch-action:none}',
    '#v189comms .tog{border:1px solid #2a3a5c!important;border-radius:6px;padding:2px 7px!important;color:#dfe8ff!important;font-size:11px!important}',
    '#v189reopen{pointer-events:auto;position:absolute;right:calc(60px + env(safe-area-inset-right));top:calc(166px + env(safe-area-inset-top));display:none;padding:8px 11px;background:rgba(9,12,24,.9);color:#ffb15a;border:1px solid #ffb15a}',
    '#v189reopen.on{display:block}',
    '#v189card{pointer-events:auto;position:absolute;left:50%;top:calc(5.2rem + env(safe-area-inset-top));transform:translateX(-50%);width:min(340px,86vw);display:none;padding:10px 12px;background:rgba(9,12,24,.93);border:1px solid rgba(255,177,90,.6);border-radius:12px;color:#dfe8ff;font-size:12px;line-height:1.4}',
    '#v189card.on{display:block}#v189card h4{margin:0 18px 4px 0;color:#ffb15a;font-size:13px}#v189card .x{position:absolute;right:6px;top:4px;background:transparent;border:0;color:#dfe8ff;font-size:16px}',
    '#v189use{pointer-events:auto;position:absolute;left:50%;bottom:calc(var(--player-h,64px) + 118px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;padding:9px 14px;background:#070d18ee;color:#ffb15a;border:1px solid #ffb15a}',
    '#v189use.on{display:block}',
  ].join('\n');
  document.head.appendChild(css);

  const hud = document.createElement('div'); hud.id = 'v189hud';
  hud.innerHTML = '<div class="pnl" id="v189zones"><div class="hd"><span>JHIOS HQ</span><button type="button" class="tog" data-col="z" aria-label="Collapse zones">≡</button></div><div class="body">' +
    Object.entries(ZONES).map(([k, z]) => '<button type="button" data-z="' + k + '">' + z.label + '</button>').join('') +
    '<button type="button" class="exit" data-exit>Exit to World</button><button type="button" data-invite>Invite a guest</button></div></div>' +
    '<div class="pnl" id="v189comms"><div class="hd"><span>HQ COMMS</span><button type="button" class="tog" data-hide="c" aria-label="Hide HQ menu">Hide ✕</button></div><div class="body">' +
    '<button type="button" class="rel" id="v189rel">▶ Release the Bots</button>' +
    '<div class="bots">' + PODS.map(p => '<span style="color:' + p.hex + '">' + p.name + '</span>').join('') + '</div>' +
    '<div id="v189feed" aria-live="polite"></div>' +
    '<div id="v189pair" style="display:none;font-size:11px;line-height:1.4;margin:6px 0;padding:6px;border:1px dashed #ffb15a;border-radius:8px"></div>' +
    '<form id="v189form"><select id="v189to" aria-label="Send to" style="max-width:84px;background:#060a14;color:#dfe8ff;border:1px solid #2a3a5c;border-radius:8px;font:11px ui-monospace,monospace"><option value="all">All bots</option>' + ['1Bot V2','AngelIntel','Facebook Bot','Instagram Bot','YouTube Bot','World Scouts'].map(n => '<option>' + n + '</option>').join('') + '</select><input id="v189msg" maxlength="180" placeholder="Message HQ comms…" autocomplete="off"><button type="submit">Send</button></form>' +
    '</div></div>' +
    '<button type="button" id="v189reopen">☰ HQ Menu</button>' +
    '<div class="pnl" id="v189card" role="dialog"><button type="button" class="x" aria-label="Close">✕</button><h4></h4><div class="txt"></div></div>' +
    '<button type="button" id="v189use"></button>';
  document.body.appendChild(hud);
  const feed = hud.querySelector('#v189feed');
  const stamp = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });
  function post(who, text, col) {
    const d = document.createElement('div');
    const b = document.createElement('b'); b.textContent = who; if (col) b.style.color = col;
    const i = document.createElement('i'); i.textContent = ' · ' + stamp();
    const s = document.createElement('div'); s.textContent = text;
    d.appendChild(b); d.appendChild(i); d.appendChild(s); feed.appendChild(d);
    while (feed.children.length > 40) feed.removeChild(feed.firstChild);
    feed.scrollTop = feed.scrollHeight;
  }
  post('HQ', 'SIMULATION. Local only. Nothing here is posted or sent.', '#35e6ff');

  const roleNow = () => officeRole(typeof location !== 'undefined' ? location.search : '', (() => { try { return sessionStorage.getItem('ie_office_role'); } catch (_) { return null; } })());
  const isGuest = () => roleNow() === 'guest';
  function applyOfficeRole() {
    const g = isGuest();
    for (const id of ['approval', 'memory']) {
      const b = hud.querySelector('[data-z="' + id + '"]');
      if (b) b.hidden = g;
    }
    const comms = hud.querySelector('#v189comms');
    if (comms) comms.hidden = g;
  }
  applyOfficeRole();

  let exitFn = null, curZone = 'lounge', pulseT = -10;
  const isInside = () => !!(info && info.inside === 'jhios-office');
  function goZone(k) {
    const z = ZONES[k]; if (!z || !isInside()) return false;
    if (isGuest() && (k === 'approval' || k === 'memory')) return false;
    P.pos.set(OX + z.x, FY + 1.7, OZ + z.z); P.yaw = z.yaw; P.pitch = z.pitch ?? 0.02;
    curZone = k;
    hud.querySelectorAll('[data-z]').forEach(b => b.classList.toggle('cur', b.dataset.z === k));
    return true;
  }
    function releaseBots() {
    pulseT = performance.now() / 1000;
        post('HQ', 'Release the Bots: sync pulse sent across all pods.', '#ffb15a');
    info.releases = (info.releases || 0) + 1;
  }
  /* v189c: HQ menu hide/show + drag, remembered in this browser */
  const commsEl = hud.querySelector('#v189comms'), reopenEl = hud.querySelector('#v189reopen');
  const LSKEY = 'ie_hq_menu_v189';
  let menuState = {};
  try { menuState = JSON.parse(localStorage.getItem(LSKEY) || '{}') || {}; } catch (_) { menuState = {}; }
  const saveMenu = () => { try { localStorage.setItem(LSKEY, JSON.stringify(menuState)); } catch (_) {} };
  function placeComms(x, y) {
    const w = commsEl.offsetWidth || 220, h = commsEl.offsetHeight || 200;
    x = Math.max(4, Math.min(innerWidth - w - 4, x)); y = Math.max(4, Math.min(innerHeight - Math.min(h, 80) - 4, y));
    commsEl.style.left = x + 'px'; commsEl.style.top = y + 'px'; commsEl.style.right = 'auto';
  }
  function setHidden(h) {
    commsEl.classList.toggle('hid', h); reopenEl.classList.toggle('on', h && shown);
    menuState.hidden = h; saveMenu();
  }
  if (menuState.pos && Number.isFinite(menuState.pos.x)) requestAnimationFrame(() => placeComms(menuState.pos.x, menuState.pos.y));
  if (menuState.hidden) commsEl.classList.add('hid');
  addEventListener('resize', () => { if (menuState.pos) placeComms(menuState.pos.x, menuState.pos.y); });
  (() => {
    const hd = commsEl.querySelector('.hd'); let drag = null;
    hd.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const r = commsEl.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
      try { hd.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault(); e.stopPropagation();
    });
    hd.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; placeComms(e.clientX - drag.dx, e.clientY - drag.dy); e.stopPropagation(); });
    const end = (e) => { if (!drag) return; drag = null; const r = commsEl.getBoundingClientRect(); menuState.pos = { x: Math.round(r.left), y: Math.round(r.top) }; saveMenu(); };
    hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
  })();
  reopenEl.addEventListener('click', (e) => { e.stopPropagation(); setHidden(false); });

  hud.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.hide) { setHidden(true); return; }
    if (b.hasAttribute('data-invite')) {
      const link = location.origin + '/world?invite=office';
      const done = () => post('HQ', 'Invite link copied: ' + link, '#3dffb0');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, () => showCard('Invite link', link)); else showCard('Invite link', link);
      return;
    }
    if (b.classList.contains('x') && b.closest('#v189card')) { card.classList.remove('on'); return; }
    if (b.dataset.z) goZone(b.dataset.z);
    else if (b.hasAttribute('data-exit')) { if (exitFn) exitFn(); }
    else if (b.id === 'v189rel') { if (!isGuest()) releaseBots(); }
    else if (b.dataset.col) { (b.dataset.col === 'z' ? hud.querySelector('#v189zones') : hud.querySelector('#v189comms')).classList.toggle('col'); }
  });
  /* v189d: real private HQ chat via /api/hq (per-user channels, paired devices only) */
  const hq = { token: null, approved: false, since: 0, timer: null, paired: false };
  try { hq.token = localStorage.getItem('ie_hq_device'); } catch (_) {}
  if (!hq.token || !/^[A-Za-z0-9_-]{24,128}$/.test(hq.token)) {
    const a = new Uint8Array(24); crypto.getRandomValues(a);
    hq.token = [...a].map(x => x.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem('ie_hq_device', hq.token); } catch (_) {}
  }
  async function hqCall(body) {
    const r = await fetch('/api/hq', { method: 'POST', headers: { 'content-type': 'application/json', 'X-HQ-Device': hq.token }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (_) {}
    return { status: r.status, j };
  }
  const pairBox = hud.querySelector('#v189pair');
  function showPair(code) {
    pairBox.style.display = 'block'; pairBox.textContent = '';
    const d = document.createElement('div');
    d.textContent = code ? 'This device is not paired. Pairing code: ' + code + '. Tell 1Bot V2 that code to approve it.' : 'This device is not paired.';
    pairBox.appendChild(d);
    const b = document.createElement('button'); b.type = 'button'; b.id = 'v189newch'; b.textContent = 'Create my own channel'; b.style.marginTop = '5px';
    pairBox.appendChild(b);
  }
  async function hqInit() {
    if (hq.paired) return;
    hq.paired = true;
    try {
      const { j } = await hqCall({ action: 'pair' });
      hq.approved = !!j.approved;
      if (hq.approved) { pairBox.style.display = 'none'; startPoll(); }
      else showPair(j.code);
    } catch (_) { hq.paired = false; showPair(null); }
  }
  function startPoll() { if (hq.timer) return; hq.timer = setInterval(pollReplies, 4000); pollReplies(); }
  async function pollReplies() {
    if (!hq.approved || !isInside() || document.hidden) return;
    try {
      const { j } = await hqCall({ action: 'poll', since: hq.since });
      for (const r of j.replies || []) { hq.since = Math.max(hq.since, r.k); post(r.from || 'Bot', r.text, '#3dffb0'); }
    } catch (_) {}
  }
  pairBox.addEventListener('click', async (e) => {
    if (!e.target.closest('#v189newch')) return;
    e.stopPropagation();
    const { status, j } = await hqCall({ action: 'create_channel' });
    if (status !== 200) { post('HQ', j.error || 'Could not create a channel.', '#ff7a59'); return; }
    hq.approved = true; pairBox.style.display = 'block';
    pairBox.textContent = 'Your private channel is ready. Your channel admin key (shown once, give it only to your own bot so it can connect its webhook): ' + j.adminKey;
    startPoll();
  });
  hud.querySelector('#v189form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = hud.querySelector('#v189msg'); const v = inp.value.trim(); if (!v) return;
    if (!hq.approved) { await hqInit(); if (!hq.approved) { post('HQ', 'Pair this device before sending.', '#ffb15a'); return; } }
    const to = hud.querySelector('#v189to').value;
    inp.value = '';
    post('You → ' + (to === 'all' ? 'All bots' : to), v, '#35e6ff');
    try {
      const { status, j } = await hqCall({ action: 'send', to, text: v });
      if (status === 403) { hq.approved = false; hq.paired = false; showPair(null); post('HQ', 'This device is not paired.', '#ffb15a'); }
      else if (status === 429) post('HQ', 'Slow down a moment before sending again.', '#ffb15a');
      else if (status !== 200) post('HQ', 'Message not sent (' + (j.error || status) + ').', '#ff7a59');
      else if (j.connected === false) post('HQ', j.note || "The bot link isn't connected yet.", '#ffb15a');
      else if (j.forwarded === false) post('HQ', 'Saved, but the bot link did not accept it.', '#ffb15a');
    } catch (_) { post('HQ', 'Message not sent (offline?).', '#ff7a59'); }
  });
  /* collapse comms by default on small screens so the view stays clear */
  if (Math.min(innerWidth, innerHeight) < 760 || matchMedia('(pointer:coarse)').matches) hud.querySelector('#v189comms').classList.add('col');

  /* debug / test hook (read-only helpers) */

  let shown = false, lastScreen = 0, lastStars = 0;
  const clockTick = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: 'numeric', hour12: false, timeZone: 'Europe/London' }).formatToParts(now);
    const hh = +parts.find(p => p.type === 'hour').value, mm = +parts.find(p => p.type === 'minute').value;
    const ma = (mm / 60) * Math.PI * 2, ha = ((hh % 12) / 12 + mm / 720) * Math.PI * 2;
    minH.rotation.z = -ma; minH.position.set(7.0 - Math.sin(ma) * 0.2, 4.4 + Math.cos(ma) * 0.2, 7.79);
    hourH.rotation.z = -ha; hourH.position.set(7.0 - Math.sin(ha) * 0.14, 4.4 + Math.cos(ha) * 0.14, 7.8);
  };
  clockTick();

  /* ================================================================
     v189c: interactions — click / tap a screen, console, desk, pod, table, archive or the crow perch,
     or walk up and press F / Enter / tap the USE button. Info cards use public JHIOS facts only.
     ================================================================ */
  const card = hud.querySelector('#v189card'), useBtn = hud.querySelector('#v189use');
  const spots = [];
  const hitMat = new T.MeshBasicMaterial({ visible: false });
  function spot(id, label, x, y, z, r, text, act) {
    const hit = new T.Mesh(BOX, hitMat); hit.position.set(x, y, z); hit.scale.set(r[0], r[1], r[2]);
    hit.userData.v189spot = id; hit.userData.reach = 9;
    const sp = { id, label, x, z, text, act, hit, used: 0 };
    hit.userData.action = () => { activate(sp); };
    root.add(hit); if (CL) CL.push(hit);
    spots.push(sp); return sp;
  }
  function showCard(title, text) {
    card.querySelector('h4').textContent = title; card.querySelector('.txt').textContent = text; card.classList.add('on');
    clearTimeout(showCard.t); showCard.t = setTimeout(() => card.classList.remove('on'), 9000);
  }
  function activate(sp) {
    sp.used++; info.v189.lastUse = sp.id;
    if (sp.act) sp.act(sp); else showCard(sp.label, sp.text);
  }
  spot('lounge-telemetry', 'HQ Telemetry', -6.75, 1.55, 2.78, [1.4, 0.9, 0.3], 'Live-style telemetry for the JHIOS HQ. Figures here are illustrative, not a live feed.');
  spot('lounge-ops', 'JHIOS // OPS', -5.25, 1.55, 2.78, [1.4, 0.9, 0.3], 'Operations desk for the Infinite Exchange 3D world at infiniteexchange.online/world.');
  spot('lounge-desk', 'Operator Desk', -6.0, 0.8, 2.4, [3.4, 0.9, 1.2], 'Joe\'s operator desk. Social posts stay draft-only until Joe approves them.');
  spot('vinyl-deck', 'JHIOS Soundtracks Deck', -5.6, 1.0, -2.6, [2.3, 1.2, 1.0], 'JHIOS Soundtracks and SCR3WFAC3. Music by Joseph Hrabec, released through Ditto and DistroKid.');
  spot('war-table', 'War Room Holo-Table', -16.5, 1.0, 0, [3.6, 1.4, 3.6], 'Holographic map of Great Yarmouth and the Infinite Exchange world. World changes go to a preview first and only go live when Joe says so.');
  spot('war-console-1', 'War Room Console', -21.6, 1.2, -3.6, [1.2, 2.0, 2.4], 'Signal console. Fleet status: social bots prepare drafts only.');
  spot('war-console-2', 'War Room Console', -21.6, 1.2, 3.6, [1.2, 2.0, 2.4], 'Systems console. Watches preview deploys of the world.');
  spot('war-console-3', 'War Room Console', -12.2, 1.2, -5.2, [2.4, 2.0, 1.4], 'Planning console for the JHIOS team.');
  spot('war-screen', 'War Room Fleet Screen', -23.6, 3.6, 0, [0.4, 2.0, 3.3], 'Fleet board: hub 1Bot V2, social drafts only, approvals by Joe only.');
  spot('sound-console', 'Sound & Media Console', 16.2, 1.0, -0.6, [3.7, 1.2, 1.6], 'Mixing console for JHIOS Soundtracks and SCR3WFAC3 productions.');
  spot('sound-screens', 'Sound Lab Waveform Screens', 16.4, 2.3, 0.35, [5.6, 1.6, 0.4], 'Waveform monitors for JHIOS Soundtracks and SCR3WFAC3 visualisers.');
  spot('archive', 'The Archive', -15.5, 1.4, 13.2, [2.0, 2.4, 2.0], 'The JHIOS archive: the keeper codex, entries 1 to 665.');
  spot('archive-racks', 'Archive Codex Racks', -16.9, 2.1, 18.4, [13.5, 4.2, 1.2], 'Illuminated data-monolith shelves holding the JHIOS codex.');
  PODS.forEach((b, i) => {
    const { x, z } = podPos[i];
    spot('pod-' + i, b.name, x, 1.2, z, [2.4, 2.4, 2.2], b.name + ' · ' + b.role + '. ' + (b.name.includes('BOT') && /FACEBOOK|INSTAGRAM|YOUTUBE/.test(b.name) ? 'Prepares drafts for Joe to review; nothing posts without his yes.' : 'Part of Joe\'s JHIOS team.'));
  });
  spot('crow-perch', 'Crow Perch · Fly', 6.6, 1.4, 1.4, [1.4, 2.6, 1.4], '', () => startCrow());
  info.v189 = { spots: spots.map(s => s.id), activate: (id) => { const s = spots.find(q => q.id === id); if (s) activate(s); return !!s; }, zones: Object.keys(ZONES), goZone, releaseBots, moonPhase: phase, moonName: phaseName(phase), pods: PODS.map(p => p.name), get zone() { return curZone; } };

  /* nearest spot for the USE button / F key */
  let nearSpot = null;
  useBtn.addEventListener('click', (e) => { e.stopPropagation(); if (nearSpot) activate(nearSpot); });
  addEventListener('keydown', (e) => {
    if (!isInside() || crowFly.on || !nearSpot || e.repeat) return;
    if (e.code !== 'KeyF' && e.code !== 'Enter' && e.code !== 'NumpadEnter') return;
    const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return;
    if (Math.hypot(P.pos.x - OX, P.pos.z - (OZ - 12.4)) < 3.6) return; /* exit pad keeps F */
    e.preventDefault(); e.stopImmediatePropagation(); activate(nearSpot);
  }, true);

  /* ================================================================
     v189c: crow flight — take control of the robotic crow and fly over Great Yarmouth, bird's-eye view.
     Reuses the world's touch sticks / keys like the v157 free flight. Exit returns to the office by the perch.
     ================================================================ */
  const crowFly = { on: false, yaw: 0, pitch: -0.75, spd: 0 };
  info.crow = crowFly;
  const flyUI = document.createElement('div'); flyUI.id = 'v189fly';
  flyUI.style.cssText = 'position:fixed;z-index:150;left:50%;top:calc(4.6rem + env(safe-area-inset-top));transform:translateX(-50%);display:none;gap:8px;align-items:center;font:600 12px ui-monospace,Menlo,monospace';
  flyUI.innerHTML = '<span style="padding:7px 10px;background:#070d18dd;color:#dfe8ff;border:1px solid #35e6ff;border-radius:8px">🐦 Crow flight · W/S fly · Shift boost · A/D turn · R/F up/down · drag to look</span>' +
    '<button type="button" data-up style="padding:9px 12px;border-radius:8px;border:1px solid #35e6ff;background:#070d18ee;color:#35e6ff">▲ Up</button>' +
    '<button type="button" data-dn style="padding:9px 12px;border-radius:8px;border:1px solid #35e6ff;background:#070d18ee;color:#35e6ff">▼ Down</button>' +
    '<button type="button" data-land style="padding:9px 12px;border-radius:8px;border:1px solid #ffb15a;background:#1a120aee;color:#ffb15a">Exit crow · back to office</button>';
  document.body.appendChild(flyUI);
  const hold = (sel, key) => { const b = flyUI.querySelector(sel); const on = (e) => { e.preventDefault(); e.stopPropagation(); crowFly[key] = 1; }; const off = () => { crowFly[key] = 0; };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); };
  hold('[data-up]', 'up'); hold('[data-dn]', 'dn');
  flyUI.querySelector('[data-land]').addEventListener('click', (e) => { e.stopPropagation(); stopCrow(); });
  const FK = { KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyR: 'up', KeyF: 'dn', ShiftLeft: 'boost', ShiftRight: 'boost' };
  addEventListener('keydown', (e) => { if (!crowFly.on) return; if (e.code === 'Escape') { stopCrow(); return; } if (FK[e.code]) { crowFly[FK[e.code]] = 1; if (e.code === 'KeyF') { e.stopImmediatePropagation(); } } }, true);
  addEventListener('keyup', (e) => { if (FK[e.code]) crowFly[FK[e.code]] = 0; }, true);
  let lookDrag = null;
  addEventListener('pointerdown', (e) => { if (crowFly.on && e.target && e.target.tagName === 'CANVAS') lookDrag = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener('pointermove', (e) => { if (!crowFly.on || !lookDrag) return; crowFly.yaw -= (e.clientX - lookDrag.x) * 0.005; crowFly.pitch = Math.max(-1.45, Math.min(0.6, crowFly.pitch - (e.clientY - lookDrag.y) * 0.004)); lookDrag = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener('pointerup', () => { lookDrag = null; }, true);
  const stickY = (id) => { const el = document.getElementById(id); const k = el && el.querySelector('.knob'); const m = k && /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(k.style.transform || ''); return m ? [Math.max(-1, Math.min(1, parseFloat(m[1]) / 34)), Math.max(-1, Math.min(1, parseFloat(m[2]) / 34))] : [0, 0]; };
  /* start above the office hatch area, high over town */
  const HOME = (() => { try { const h = document.getElementById('v109office'); } catch (_) {} return null; })();
  let hatchXZ = null;
  function startCrow() {
    if (crowFly.on || !isInside()) return;
    crowFly.on = true; info.crowFly = true;
    card.classList.remove('on'); useBtn.classList.remove('on');
    g.visible = false;
    if (fx0clear()) { /* keep collisions off while flying */ }
    const start = hatchXZ || [P.pos.x, P.pos.z];
    crowFly.yaw = 0; crowFly.pitch = -0.42; crowFly.spd = 0;
    P.pos.set(crowFly.hx ?? 0, 95, (crowFly.hz ?? 0) + 40); P.yaw = crowFly.yaw; P.pitch = crowFly.pitch;
    window.__trainRiding = true;
    flyUI.style.display = 'flex'; hud.classList.remove('on');
    info.crowStarts = (info.crowStarts || 0) + 1;
  }
  const fx0clear = () => true;
  function stopCrow() {
    if (!crowFly.on) return;
    crowFly.on = false; info.crowFly = false; crowFly.up = crowFly.dn = crowFly.fwd = crowFly.back = 0;
    window.__trainRiding = false;
    g.visible = true;
    P.pos.set(OX + 6.6, FY + 1.7, OZ + 3.6); P.yaw = Math.PI; P.pitch = 0.02;
    flyUI.style.display = 'none'; hud.classList.add('on');
    info.crowExits = (info.crowExits || 0) + 1;
  }
  info.v189crow = { start: startCrow, stop: stopCrow, setHatch(x, z) { crowFly.hx = x; crowFly.hz = z; } };
  let lastFlyT = performance.now();
  function flyStep() {
    const now = performance.now(); const dt = Math.min(0.05, (now - lastFlyT) / 1000); lastFlyT = now;
    let fwd = (crowFly.fwd ? 1 : 0) - (crowFly.back ? 1 : 0), turn = (crowFly.right ? 1 : 0) - (crowFly.left ? 1 : 0);
    const [lx, ly] = stickY('stickL'); if (!fwd && Math.abs(ly) > 0.15) fwd = -ly; if (!turn && Math.abs(lx) > 0.15) turn = lx;
    crowFly.yaw -= turn * 1.6 * dt;
    const targetSpd = fwd * (crowFly.boost ? 220 : 110);
    crowFly.spd += (targetSpd - crowFly.spd) * Math.min(1, dt * 6);
    P.pos.x += -Math.sin(crowFly.yaw) * crowFly.spd * dt; P.pos.z += -Math.cos(crowFly.yaw) * crowFly.spd * dt;
    P.pos.y += ((crowFly.up ? 1 : 0) - (crowFly.dn ? 1 : 0)) * 55 * dt;
    P.pos.y = Math.max(12, Math.min(420, P.pos.y));
    P.pos.x = Math.max(-1900, Math.min(900, P.pos.x)); P.pos.z = Math.max(-4900, Math.min(3800, P.pos.z));
    P.yaw = crowFly.yaw; P.pitch = crowFly.pitch;
    if (CAM) { CAM.position.copy(P.pos); CAM.rotation.set(P.pitch, P.yaw, 0, 'YXZ'); }
  }


  function update(t, inside) {
    if (inside !== shown) {
      shown = inside; hud.classList.toggle('on', inside);
      if (inside) { hqInit(); applyOfficeRole(); curZone = 'lounge'; hud.querySelectorAll('[data-z]').forEach(b => b.classList.toggle('cur', b.dataset.z === 'lounge')); }
    }
    if (crowFly.on) { flyStep(); return; }
    if (!inside) { try { hqWings.update(0, false); } catch (_) {} useBtn.classList.remove('on'); card.classList.remove('on'); reopenEl.classList.remove('on'); return; }
    try { hqWings.update(t, true); } catch (_) {}
    reopenEl.classList.toggle('on', !!menuState.hidden);
    { /* nearest interactive spot */
      let best = null, bd = 3.4;
      for (const sp of spots) { const d = Math.hypot(P.pos.x - (OX + sp.x), P.pos.z - (OZ + sp.z)); if (d < bd) { bd = d; best = sp; } }
      const nearExitPad = Math.hypot(P.pos.x - OX, P.pos.z - (OZ - 12.4)) < 3.6;
      nearSpot = nearExitPad ? null : best;
      if (nearSpot) { useBtn.textContent = (nearSpot.id === 'crow-perch' ? '🐦 Fly the crow' : 'Use · ' + nearSpot.label) + ' — tap / F'; useBtn.classList.add('on'); }
      else useBtn.classList.remove('on');
    }
    const now = performance.now() / 1000;
    try { hqWings.update(now, true); } catch (e) { console.warn('[IE] v191 update', e); hqWings.update = () => {}; }
    /* screens */
    if (now - lastScreen > (LITE ? 0.33 : 0.16)) { lastScreen = now; for (const s of screens) paintScreen(s, now); }
    /* twinkling stars: subtle brightness shimmer on the window */
    if (now - lastStars > 0.2) {
      lastStars = now;
      const k = winTex.ctx;
      for (let j = 0; j < 40; j++) {
        const [x, y, r, i] = stars[(j * 6 + Math.floor(now * 3)) % stars.length];
        const a = 0.35 + 0.65 * Math.abs(Math.sin(now * 1.7 + i));
        k.fillStyle = '#0a1230'; k.fillRect(x - 2, y - 2, 5, 5);
        k.fillStyle = 'rgba(230,240,255,' + a.toFixed(2) + ')'; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill();
      }
      winTex.tex.needsUpdate = true;
    }
    /* lounge holograms */
    holoCore.rotation.y = now * 0.8; holoRing.rotation.z = now * 0.6;
    holoCore.position.y = 1.15 + Math.sin(now * 1.5) * 0.06;
    holoTable.material.opacity = 0.18 + 0.06 * Math.sin(now * 2);
    vinyl.rotation.y = now * 3.2; vinyl2.rotation.y = -now * 2.4;
    audioHolo.position.y = 1.75 + Math.sin(now * 1.2) * 0.05;
    tacGlobe.rotation.y = now * 0.5; tacGlobe.rotation.x = 0.3;
    codex.rotation.y = now * 0.4; codex.position.y = 1.75 + Math.sin(now * 1.1) * 0.06;
    /* string lights shimmer */
    for (let i = 0; i < bulbs.length; i++) { const s = 0.055 + 0.012 * Math.sin(now * 2 + i); bulbs[i].scale.set(s, s, s); }
    /* robotic crow idle: head turns, wings flex, eyes blink */
    crowHead.rotation.y = Math.sin(now * 0.7) * 0.55;
    crowHead.rotation.x = Math.sin(now * 1.9) * 0.08;
    for (const w of wings) w.wp.rotation.z = w.s * (0.05 + 0.12 * Math.max(0, Math.sin(now * 1.3)));
    const blink = (now % 4.2) < 0.14 ? 0.15 : 1;
    for (const e of eyes) e.scale.set(0.035, 0.035 * blink, 0.035);
    /* bot units idle bob + head glance */
    for (const b of bots) {
      b.bot.position.y = Math.sin(now * 1.6 + b.ph) * 0.04;
      b.head.rotation.y = Math.sin(now * 0.6 + b.ph) * 0.4;
      b.halo.rotation.z = now * 0.8 + b.ph;
    }
    /* pod strips: idle glow, sync pulse after Release the Bots */
    const since = now - pulseT;
    for (const p of podPulse) {
      if (since < 4) { const w = Math.max(0, Math.sin(since * 6 - p.ph)); p.mesh.scale.y = 0.035 + w * 0.08; }
      else p.mesh.scale.y = 0.035;
    }
    if (Math.floor(now) % 30 === 0) clockTick();
  }

  return { update, goZone, releaseBots, setExit(fn) { exitFn = fn; }, hud, get rects() { return hqWings.rects; } };
}
