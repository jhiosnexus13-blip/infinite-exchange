/* v162 (13 Dec 2026, preview only). IE_V162=false removes it.
   Station portrait goes back up. Fire-station mess and the Minster can be walked into.
   Marram on the Newtown end and the north half of the Waterways dunes, not the main beach.
   Portuguese pavement outside Christchurch. North Gate rebuilt on Northgate Street.
   Joyland Snails as the 1949 ride. Pitch stripes only. Underpass bank stays grass. */
export function initV162({ T, S, warp, fx, P, LITE }) {
  const info = { errs: [] }; window.__fx162 = info;
  if (window.IE_V162 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v162'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const BX = new T.BoxGeometry(1, 1, 1);
  const M = new Map(); const mat = (c, o) => { const k = c + (o ? 1 : 0); if (!M.has(k + (o && o.map ? 't' : ''))) M.set(k + (o && o.map ? 't' + Math.random() : ''), new T.MeshBasicMaterial(Object.assign({ color: c }, o))); return new T.MeshBasicMaterial(Object.assign({ color: c }, o)); };
  const box = (g, c, w, h, d, x, y, z, ry = 0) => { const m = new T.Mesh(BX, new T.MeshBasicMaterial({ color: c })); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const plane = (canvas, e, n, yaw, w, h, lift) => { const t = new T.CanvasTexture(canvas); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, side: T.FrontSide }));
    const [x, z] = W(e, n); m.position.set(x, gAt(x, z) + lift + h / 2, z); m.rotation.y = yaw; grp.add(m); return m; };
  const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const EAST = -Math.PI / 2;

  /* Queen portrait, station front. Painted over in 2026; Joe wants it back. */
  const queen = cv(1400, 360, (g, w, h) => {
    g.fillStyle = '#4b2d78'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4f4f2'; g.fillRect(40, 40, 220, 280);
    g.fillStyle = '#d8d4cc'; g.beginPath(); g.arc(150, 140, 48, 0, 7); g.fill();
    g.strokeStyle = '#c8a24a'; g.lineWidth = 6; g.beginPath(); g.arc(150, 110, 36, Math.PI, 0); g.stroke();
    g.fillStyle = '#9aa3ad'; g.fillRect(300, 160, 220, 90); g.fillStyle = '#222'; g.fillRect(320, 175, 50, 60);
    g.fillStyle = '#c8102e'; g.beginPath(); g.moveTo(620, 40); g.lineTo(980, 180); g.lineTo(620, 320); g.fill();
    g.fillStyle = '#012169'; g.fillRect(700, 80, 180, 200);
    g.fillStyle = '#efeae2'; g.fillRect(1040, 80, 160, 200); g.fillStyle = '#222'; g.fillRect(1090, 40, 16, 80);
    g.fillStyle = '#d8d4cc'; g.beginPath(); g.arc(1240, 150, 46, 0, 7); g.fill();
    g.fillStyle = '#1a1a1a'; g.fillRect(1200, 100, 80, 28);
    g.fillStyle = '#fff'; g.font = '22px sans-serif'; g.fillText('1952', 90, 40); g.fillText('2022', 1180, 40);
  });
  const an = 1.643, de = Math.cos(an), dn = Math.sin(an);
  /* v193f: the screen stood 20 m north of the concourse, straight across platforms 2-4. Moved to the station's east (road-side) front wall. */
  plane(queen, -1053.0, 957.3, Math.PI / 2, 22, 3.1, 0.6);
  info.queen = true;

  /* Portuguese pavement, Christchurch piazza, King Street. About 30 m2. */
  const calcada = cv(512, 512, (g, w, h) => {
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
      const wave = Math.sin(x * 0.05 + y * 0.02) > 0;
      g.fillStyle = ((x + y) / 8 | 0) % 2 ? (wave ? '#f4f1ea' : '#1c1c1c') : (wave ? '#1c1c1c' : '#f4f1ea');
      g.fillRect(x, y, 7, 7);
    }
    g.strokeStyle = '#f4f1ea'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 150, 0, 7); g.stroke();
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(190, 230, 28, 0, 7); g.arc(320, 230, 28, 0, 7); g.fill();
    g.fillRect(170, 260, 40, 70); g.fillRect(300, 260, 40, 70);
    g.font = 'bold 28px serif'; g.fillText('1386', 220, 80);
  });
  const pav = plane(calcada, -515, 214, 0, 5.6, 5.6, 0.02); pav.rotation.x = -Math.PI / 2; pav.rotation.y = 0; const [px, pz] = W(-515, 214); pav.position.set(px, gAt(px, pz) + 0.04, pz);
  info.pavement = true;

  /* North Gate, across Northgate Street just north of the King's Arms. Footing UNCERTAIN. */
  const gate = (e, n, yaw) => { const [x, z] = W(e, n), y = gAt(x, z);
    box(grp, 0x8d8a82, 2.2, 6.5, 2.2, x - Math.cos(yaw) * 3.2, y + 3.2, z - Math.sin(yaw) * 3.2);
    box(grp, 0x8d8a82, 2.2, 6.5, 2.2, x + Math.cos(yaw) * 3.2, y + 3.2, z + Math.sin(yaw) * 3.2);
    box(grp, 0x6e6b64, 8.2, 1.1, 1.6, x, y + 5.6, z, yaw); };
  info.northgate = 'not placed; the old footing was a guess in the street';

  /* Nurses: four plain figures on a plinth in front of the King's Arms mural. No faces. */
  info.nurses = 'mural only';

  /* Joyland Snails, 1949 ride, around the green mountain. */
  const snails = [];
  for (let i = 0; i < 5; i++) {
    const g = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), new T.MeshBasicMaterial({ color: 0xc98a4a })); body.scale.set(1.6, 0.7, 1); g.add(body);
    const shell = new T.Mesh(new T.SphereGeometry(0.62, 12, 10), new T.MeshBasicMaterial({ color: [0x3a7d3a, 0xd94a3a, 0xf2c14e, 0x3a5f9a, 0x8a4a2a][i] })); shell.position.set(-0.35, 0.35, 0); g.add(shell);
    grp.add(g); snails.push(g);
  }
  info.snails = 5;

  /* Underpass grass banks. The path itself is not paved. */
  for (const side of [-1, 1]) { const [x, z] = W(-673 + side * 7, -83), y = gAt(x, z); box(grp, 0x4c7a34, 6, 1.15, 16, x, y + 0.45, z); }
  info.bank = true;

  /* Pitch mowing stripes only. Racecourse turf is left as the two solid greens. */
  fetch('/assets/data/v159-greens.json?v=163').then(r => r.json()).then(D => {
    const stripe = cv(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)'; g.fillRect(0, i * h / 8, w, h / 8); } });
    const t = new T.CanvasTexture(stripe); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping;
    for (const it of D.items) { if (it.role !== 'soccer' || it.p.length < 4) continue;
      const sh = new T.Shape(it.p.map(([e, n]) => { const [x, z] = W(e, n); return new T.Vector2(x, z); }));
      const geo = new T.ShapeGeometry(sh); geo.rotateX(Math.PI / 2);
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      let y = 0; it.p.forEach(([e, n]) => { const [x, z] = W(e, n); y += gAt(x, z); }); m.position.y = y / it.p.length + 0.11; grp.add(m);
    }
    info.stripes = true;
  }).catch(e => info.errs.push('stripes ' + e));

  /* Marram. Dense from the Newtown end down to halfway along the Waterways.
     The main seafront beach, south of that, stays almost bare. */
  const blade = () => { const g = new T.PlaneGeometry(0.16, 0.5); g.translate(0, 0.25, 0); return g; };
  const a = blade(), b = blade(); b.rotateY(Math.PI / 2);
  const tuft = new T.BufferGeometry();
  const pa = a.attributes.position.array, pb = b.attributes.position.array, pos = new Float32Array(pa.length + pb.length);
  pos.set(pa, 0); pos.set(pb, pa.length); tuft.setAttribute('position', new T.BufferAttribute(pos, 3));
  const ia = a.index.array, ib = b.index.array, idx = new Uint16Array(ia.length + ib.length);
  idx.set(ia, 0); for (let i = 0; i < ib.length; i++) idx[ia.length + i] = ib[i] + pa.length / 3;
  tuft.setIndex(new T.BufferAttribute(idx, 1));
  const spots = [];
  /* East of North Drive (centre e 152, carriageway and both pavements out to ~e 168)
     and east of the waterways paths. Nothing on the Iron Duke, Jellicoe, or the roads. */
  const pushBand = (e0, e1, n0, n1, step) => { for (let n = n0; n <= n1; n += step) for (let e = e0; e <= e1; e += step * 0.85) {
    if (e < 200) continue;
    if (Math.abs(e - 152) < 22) continue;
    if (((e * 3 + n) | 0) % 3 === 0) continue;
    spots.push([e, n, 0.7 + ((e * n) % 7) / 10]);
  } };
  pushBand(178, 250, 1424, 1900, LITE ? 8 : 5);
  pushBand(178, 255, 1900, 2780, LITE ? 9 : 5.5);
  const im = new T.InstancedMesh(tuft, new T.MeshBasicMaterial({ color: 0x6d8a3e, side: T.DoubleSide }), spots.length);
  const MX = new T.Matrix4(), V = new T.Vector3();
  const Q = new T.Quaternion(); spots.forEach(([e, n, s], i) => { const [x, z] = W(e, n); V.set(x, gAt(x, z), z); MX.compose(V, Q, new T.Vector3(s, 0.7 + s * 0.4, s)); im.setMatrixAt(i, MX); });
  grp.add(im); info.marram = spots.length;

  /* Interiors: mess room and Minster nave, same pattern as the cinema. */
  const FY = -250;
  const mess = new T.Group(); mess.visible = false; mess.position.set(-2400, FY, -4200); S.add(mess);
  const nave = new T.Group(); nave.visible = false; nave.position.set(-2900, FY, -4200); S.add(nave);
  const room = (g, w, d, h, wall) => { box(g, 0x2a2622, w, 0.2, d, 0, -0.1, 0); box(g, 0x1a1816, w, 0.2, d, 0, h, 0);
    box(g, wall, w, h, 0.3, 0, h / 2, -d / 2); box(g, wall, w, h, 0.3, 0, h / 2, d / 2); box(g, wall, 0.3, h, d, -w / 2, h / 2, 0); box(g, wall, 0.3, h, d, w / 2, h / 2, 0); };
  room(mess, 16, 12, 3.4, 0x6a1e1e);
  box(mess, 0x4a3028, 4, 0.8, 1.6, 0, 0.4, 0); box(mess, 0x3a3a3a, 3.2, 0.9, 0.7, -4, 0.45, -3);
  const fireArt = cv(1100, 420, (g, w, h) => {
    g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#b01e1e'; g.fillRect(80, 180, 380, 120); g.fillRect(640, 170, 380, 130);
    g.fillStyle = '#222'; g.fillRect(60, 280, 80, 50); g.fillRect(400, 280, 80, 50); g.fillRect(620, 280, 80, 50); g.fillRect(960, 280, 80, 50);
    g.fillStyle = '#c8c4bc'; g.fillRect(700, 120, 200, 60);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 36px serif'; g.fillText('AESTIMEMUR AGENDO', 280, 70);
  });
  const ft = new T.CanvasTexture(fireArt); ft.colorSpace = T.SRGBColorSpace;
  const fm = new T.Mesh(new T.PlaneGeometry(8, 2.6), new T.MeshBasicMaterial({ map: ft })); fm.position.set(0, 2.1, -5.7); mess.add(fm);
  room(nave, 18, 40, 12, 0xc4bfb4);
  for (let i = 0; i < 6; i++) { box(nave, 0x8a8680, 0.7, 8, 0.7, -4, 4, -12 + i * 5); box(nave, 0x8a8680, 0.7, 8, 0.7, 4, 4, -12 + i * 5); }
  for (let i = 0; i < 8; i++) { box(nave, 0x5a3a24, 3.2, 0.9, 0.5, -6.2, 0.5, -14 + i * 3.6); box(nave, 0x5a3a24, 3.2, 0.9, 0.5, 6.2, 0.5, -14 + i * 3.6); }
  const cloth = cv(640, 900, (g, w, h) => {
    const cols = ['#c23b3b', '#e6c15a', '#2f6b4f', '#1d4e89', '#f4f1ea', '#8a3b6a'];
    for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect((i % 3) * w / 3, (i / 3 | 0) * h / 4, w / 3 - 6, h / 4 - 6); }
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
  });
  const ct = new T.CanvasTexture(cloth); ct.colorSpace = T.SRGBColorSpace;
  const hang = new T.Mesh(new T.PlaneGeometry(4.2, 7), new T.MeshBasicMaterial({ map: ct, side: T.DoubleSide })); hang.position.set(-8.6, 5, -2); hang.rotation.y = Math.PI / 2; nave.add(hang);
  box(nave, 0x222, 0.08, 7.2, 0.08, -8.7, 5, -2);

  /* v193: Great Yarmouth Minster interior moved to lazy-loaded world-v193-interiors.js (no duplicate room) */
  const doors = [
    { key: 'mess', e: -536, n: -338, room: mess, x: -2400, z: -4200, face: 4 }
  ];
  doors.forEach(d => { const [x, z] = W(d.e, d.n); d.x0 = x; d.z0 = z; });
  let inside = null, busy = 0;
  (window.__groundParts = window.__groundParts || []).unshift((x, z) => inside ? FY : null);
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:50%;bottom:34%;transform:translateX(-50%);z-index:142;display:none';
  const btn = document.createElement('button'); btn.type = 'button';
  btn.style.cssText = 'padding:12px 18px;font:bold 15px Arial,sans-serif;background:#0b0e12;color:#ffe9a8;border:2px solid #ffcc66;border-radius:8px';
  bar.appendChild(btn); document.body.appendChild(bar);
  const player = () => P || (window.__world && window.__world.player);
  function enter(d) { const p = player(); if (!p || inside || busy) return; busy = 1; bar.style.display = 'none';
    setTimeout(() => { inside = d; d.room.visible = true; window.__ieInside = true; info.inside = d.key; p.pos.set(d.x, FY + 1.7, d.z + d.face); p.yaw = Math.PI; p.pitch = 0; if (fx) fx.cullT = 0; busy = 0; }, 160); }
  function exit() { const p = player(); if (!inside || busy || !p) return; const d = inside; busy = 1;
    setTimeout(() => { d.room.visible = false; inside = null; window.__ieInside = false; info.inside = null; p.pos.set(d.x0, 1.7 + gAt(d.x0, d.z0), d.z0 + 3); p.yaw = 0; if (fx) fx.cullT = 0; busy = 0; bar.style.display = 'none'; }, 160); }
  btn.onclick = () => { if (inside) exit(); else if (info._near) enter(info._near); };
  addEventListener('keydown', e => { if (e.code !== 'KeyF' && e.code !== 'Enter') return; if (inside) { e.preventDefault(); exit(); } else if (info._near) { e.preventDefault(); enter(info._near); } }, true);
  let sn = 0;
  return { info, update(t) {
    snails.forEach((g, i) => { if (window.IE_V164 !== false) { g.visible = false; return; } const a = t * 0.25 + i * 1.25, e = 80 + Math.cos(a) * 7, n = 489 + Math.sin(a) * 5, [x, z] = W(e, n);
      g.position.set(x, gAt(x, z) + 1.1, z); g.rotation.y = -a; });
    if (sn++ < 6) { const p = im.instanceMatrix; /* heights already set */ }
    const p = player(); if (!p) return;
    if (inside) { const d = inside; if (Math.hypot(p.pos.x - d.x, p.pos.z - d.z) < 3 && p.pos.z > d.z + d.face - 1) { btn.textContent = 'LEAVE  (F)'; bar.style.display = 'block'; info._near = null; } else bar.style.display = 'none'; return; }
    let near = null; for (const d of doors) if (Math.hypot(p.pos.x - d.x0, p.pos.z - d.z0) < 3.2) near = d;
    info._near = near; if (near) { btn.textContent = near.key === 'mess' ? 'MESS ROOM  (F)' : 'ENTER MINSTER  (F)'; bar.style.display = 'block'; } else bar.style.display = 'none';
  } };
}
