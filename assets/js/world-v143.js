/* v143 — lean preview pass from Joseph's 9 Dec notes + ChatGPT v142 review (preview only; IE_V143=false is the kill switch).
   1. Arc Cinema: SHOWTIMES link at the front door (official listings) + a simple empty explorable interior (foyer, concession, Screen 1). No film playback.
   2. Venue links: proximity "official site" button for venues whose URL is confirmed in the repo or Joe's brief (Arc, Joyland, Pleasure Beach).
   3. Giant Wheel: opaque low-poly wheel that follows the existing wheel (position, spin) so it shows in LITE / SOLID / REAL as well as NEON.
   4. CERN room + Dance Of The Ancients dream box: more of each room's own look (beam pipe, detector, control desk, cryo tanks; sand, standing stones,
      fire-pit rocks, logs, torches, night sky). People / dance figures untouched.
   Other v143 changes live in their own files (office keys + size, YouTube stop-and-close, Market Gates corridor, Wellington ghost shell, disclaimer boards). */
export function initV143({ T, S, warp, fx, P, LITE }) {
  const info = { arc: 0, links: [], wheel: 0, cern: 0, dance: 0, errs: [] }; fx.v143Info = info; window.__fx143 = info;
  const run = (k, f) => { try { f(); } catch (e) { info.errs.push(k + ': ' + e); console.warn('v143', k, e); } };
  const MC = new Map(), M = (c, o = {}) => { const key = c + JSON.stringify(o); if (!MC.has(key)) MC.set(key, new T.MeshBasicMaterial(Object.assign({ color: c }, o))); return MC.get(key); };
  const BX = new T.BoxGeometry(1, 1, 1);
  const box = (g, c, w, h, d, x, y, z, ry = 0, o) => { const m = new T.Mesh(BX, M(c, o)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const cyl = (g, c, r1, r2, h, x, y, z, seg = 10, o) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), M(c, o)); m.position.set(x, y, z); g.add(m); return m; };
  const board = (g, lines, w, h, x, y, z, ry, bg, fg) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w)); const k = c.getContext('2d');
    k.fillStyle = bg; k.fillRect(0, 0, c.width, c.height); k.fillStyle = fg; k.textAlign = 'center'; k.textBaseline = 'middle'; const ls = String(lines).split('\n'), px = Math.floor(c.height * 0.62 / ls.length);
    ls.forEach((l, i) => { let s = px; k.font = `bold ${s}px Arial, sans-serif`; while (k.measureText(l).width > c.width * 0.92 && s > 8) k.font = `bold ${--s}px Arial, sans-serif`; k.fillText(l, c.width / 2, c.height * (i + 0.5) / ls.length); });
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, fog: false, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  const indoorsElse = () => !!((window.__fx87 && window.__fx87.inside) || (window.__jhiosOffice && window.__jhiosOffice.inside) || (window.__fx128 && window.__fx128.inside) || (window.__b23 && window.__b23.inside));
  const openUrl = u => { try { window.open(u, '_blank', 'noopener'); } catch (_) { location.href = u; } };

  /* ---------- shared prompt (primary + optional link button) ---------- */
  const bar = document.createElement('div'); bar.id = 'v143act';
  bar.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:141;display:none;gap:8px;flex-wrap:wrap;justify-content:center;pointer-events:auto';
  const mkBtn = () => { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'padding:12px 18px;font:bold 15px Arial,sans-serif;background:#0b0e12;color:#ffe9a8;border:2px solid #ffcc66;border-radius:8px;cursor:pointer;touch-action:manipulation'; bar.appendChild(b); return b; };
  const b1 = mkBtn(), b2 = mkBtn(); document.body.appendChild(bar);
  let a1 = null, a2 = null;
  const fire = (f) => e => { if (e) { e.preventDefault(); e.stopPropagation(); } if (f()) f()(); };
  b1.onclick = b1.ontouchend = fire(() => a1); b2.onclick = b2.ontouchend = fire(() => a2);
  const prompt = (t1, f1, t2, f2) => { a1 = f1; a2 = f2 || null; if (b1.textContent !== t1) b1.textContent = t1; b2.style.display = t2 ? 'block' : 'none'; if (t2 && b2.textContent !== t2) b2.textContent = t2; bar.style.display = 'flex'; };
  const hide = () => { if (bar.style.display !== 'none') bar.style.display = 'none'; a1 = a2 = null; };
  addEventListener('keydown', e => { if (bar.style.display !== 'flex' || !a1 || typing()) return; if (e.code !== 'Enter' && e.code !== 'NumpadEnter' && e.code !== 'KeyF') return; e.preventDefault(); e.stopImmediatePropagation(); a1(); }, true);

  /* ---------- 1. Arc Cinema interior + SHOWTIMES ---------- */
  const SHOW = 'https://greatyarmouth.arccinema.co.uk/whatson';
  const AX = -1200, AZ = -4600, AFY = -250, AW = 30, AD = 38, AH = 8;
  let arcIn = false, busy = 0, exitT = 0, arcClr = null; const arc = new T.Group(); arc.name = 'v143-arc-interior'; arc.position.set(AX, AFY, AZ); arc.visible = false; S.add(arc);
  const a0 = warp(21, 618), aB = warp(55, 673), door = { x: (a0.x + aB.x) / 2, z: a0.z + 2.6 };
  run('arc', () => { const g = arc;
    box(g, 0x2a0d14, AW, 0.2, AD, 0, -0.1, 0); box(g, 0x14100e, AW, 0.2, AD, 0, AH + 0.1, 0);
    for (const [x, z, w, d] of [[0, -AD / 2, AW, 0.3], [0, AD / 2, AW, 0.3], [-AW / 2, 0, 0.3, AD], [AW / 2, 0, 0.3, AD]]) box(g, 0x3b2a25, w, AH, d, x, AH / 2, z, 0, { side: T.DoubleSide });
    /* foyer (z +4 .. +19): patterned carpet strip, concession counter, ticket desk, poster frames */
    box(g, 0x5a1424, 8, 0.02, 14, 0, 0.02, 11.5);
    box(g, 0x2b2b30, 10, 1.1, 1.4, -6.5, 0.55, 8); box(g, 0xd9c9a3, 10.2, 0.08, 1.6, -6.5, 1.12, 8);
    board(g, 'CONCESSIONS\nPOPCORN · DRINKS · SWEETS', 8, 1.6, -6.5, 4.2, 5.4, 0, '#1a1a1a', '#ffcc66');
    for (let i = 0; i < 3; i++) cyl(g, 0xfff1c8, 0.35, 0.35, 0.8, -9.5 + i * 1.4, 1.55, 8, 10);
    box(g, 0x2b2b30, 4, 1.1, 1.2, 9, 0.55, 12, Math.PI / 2); board(g, 'TICKETS', 3, 0.7, 10.9, 2.6, 12, -Math.PI / 2, '#0d3b66', '#ffffff');
    for (let i = 0; i < 4; i++) { const z = 15 - i * 3.2; box(g, 0x111111, 0.1, 2.6, 1.8, -14.8, 2.6, z); box(g, [0x2d5f9a, 0x9b2323, 0x2f6b5a, 0x6b4a22][i], 0.06, 2.3, 1.5, -14.72, 2.6, z); }
    board(g, 'SHOWTIMES\nsee today\'s listings · tap SHOWTIMES', 5, 1.4, 6, 4, 18.8, Math.PI, '#1a1a1a', '#ffcc66');
    board(g, 'THE ARC · GREAT YARMOUTH', 9, 1.2, 0, 6.4, 18.8, Math.PI, '#0d3b66', '#ffffff');
    for (const x of [-10, 0, 10]) box(g, 0xfff0c0, 6, 0.06, 0.3, x, AH - 0.05, 12);
    /* dividing wall at z +4 with a wide doorway to Screen 1 */
    box(g, 0x3b2a25, 11, AH, 0.3, -9.5, AH / 2, 4); box(g, 0x3b2a25, 11, AH, 0.3, 9.5, AH / 2, 4); box(g, 0x3b2a25, 8, AH - 3.2, 0.3, 0, 3.2 + (AH - 3.2) / 2, 4);
    board(g, 'SCREEN 1', 3, 0.6, 0, 3.6, 4.2, Math.PI, '#07020a', '#ffcc66');
    /* Screen 1 (z -19 .. +4): blank screen, stepped seat rows, aisle lights */
    box(g, 0x0a0a0a, AW - 0.6, 0.02, 22, 0, 0.02, -7.5);
    box(g, 0xf4f4f0, 20, 8 * 0.42, 0.1, 0, 4.2, -18.6); box(g, 0x111111, 21, 0.4, 0.2, 0, 2.3, -18.5);
    for (let row = 0; row < 7; row++) { const z = -12 + row * 2.1, y = row * 0.28;
      box(g, 0x2b2020, 22, y + 0.02, 2, 0, (y + 0.02) / 2, z);
      for (const side of [-1, 1]) for (let s = 0; s < 8; s++) { const x = side * (1.6 + s * 1.1); box(g, 0x8a1424, 0.9, 0.5, 0.8, x, y + 0.3, z + 0.3); box(g, 0x8a1424, 0.9, 0.8, 0.15, x, y + 0.75, z + 0.7); }
      for (const side of [-1, 1]) box(g, 0xffcc66, 0.15, 0.05, 0.15, side * 0.9, y + 0.06, z); }
    board(g, 'EXIT', 1.6, 0.5, 0, 6.6, 18.7, Math.PI, '#0b3b16', '#ffffff');
    info.arc = 1; });
  (window.__groundParts = window.__groundParts || []).unshift(() => arcIn ? AFY : null);
  const fadeOn = () => { const f = fx.bm && fx.bm.fade; if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } };
  function arcEnter() { if (arcIn || busy) return; busy = 1; fadeOn(); hide();
    setTimeout(() => { arcIn = true; arc.visible = true; window.__ieInside = true; info.inside = 'arc'; fx.clear = fx.clear || []; arcClr = [AX, AZ, 40]; fx.clear.push(arcClr);
      P.pos.set(AX, AFY + 1.7, AZ + 16); P.yaw = 0; P.pitch = 0.02; fx.cullT = 0; busy = 0; }, 180); }
  function arcClear() { if (!arcIn) return false; arcIn = false; arc.visible = false; window.__ieInside = false; info.inside = null; if (fx.clear && arcClr) { const i = fx.clear.indexOf(arcClr); if (i >= 0) fx.clear.splice(i, 1); } arcClr = null; hide(); busy = 0; exitT = performance.now(); fx.cullT = 0; return true; }
  function arcExit() { if (!arcIn || busy) return; busy = 1; fadeOn();
    setTimeout(() => { arcClear(); P.pos.set(door.x, 1.7, door.z + 3); P.yaw = Math.PI; P.pitch = 0.05; }, 180); }
  const prevClear = fx.clearRoomState; fx.clearRoomState = () => { const a = arcClear(); const b = prevClear ? prevClear() : false; return a || b; };

  /* ---------- 2. venue links (confirmed only) ---------- */
  const LINKS = [];
  let linksDone = false; const links = () => run('links', () => { if (!fx.landmarks) return; linksDone = true;
    const jl = warp(78, 490); LINKS.push({ name: 'Joyland', x: jl.x, z: jl.z, r: 30, url: 'https://www.joyland.org.uk/' }); // URL from Joe's 9 Dec brief
    const pb = fx.landmarks && fx.landmarks.pleasure_beach; // landmark = the Giant Wheel (Sea Life Centre Gardens); the park sits ~140 m south of it (UNCERTAIN offset)
    if (pb && pb.pos) LINKS.push({ name: 'Pleasure Beach', x: pb.pos.x + 3, z: pb.pos.z + 138, r: 50, url: 'https://pleasure-beach.co.uk/' }); // URL from assets/data/pleasure-beach.json sources
    info.links = LINKS.map(l => l.name).concat('Arc Cinema (door prompt)'); });

  /* ---------- 3. opaque Giant Wheel that follows the NEON wheel ---------- */
  let W = null; const _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3();
  function buildWheel() { const wg = fx.wheelGrp, wh = fx.wheel; if (!wg || !wh) return false;
    const rim = wh.children[0]; const r = rim && rim.geometry && rim.geometry.attributes.position ? Math.hypot(rim.geometry.attributes.position.getX(0), rim.geometry.attributes.position.getY(0)) : 20;
    const root = new T.Group(); root.name = 'v143-wheel'; S.add(root); const spin = new T.Group(); root.add(spin);
    const white = M(0xf1f1ee), steel = M(0x9aa3ab), red = M(0xc8102e);
    for (const z of [-0.9, 0.9]) { const t = new T.Mesh(new T.TorusGeometry(r, 0.32, 5, LITE ? 32 : 48), white); t.position.z = z; spin.add(t); }
    const NS = 16; for (let i = 0; i < NS; i++) { const a = i / NS * Math.PI * 2; for (const z of [-0.9, 0.9]) { const s = new T.Mesh(BX, steel); s.scale.set(0.16, r, 0.16); s.position.set(Math.cos(a) * r / 2, Math.sin(a) * r / 2, z); s.rotation.z = a - Math.PI / 2; spin.add(s); } }
    { const h = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 2.6, 12), steel); h.rotation.x = Math.PI / 2; spin.add(h); }
    const cabs = []; const NC = 18; for (let i = 0; i < NC; i++) { const a = i / NC * Math.PI * 2, c = new T.Group(); c.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); spin.add(c);
      const b = new T.Mesh(BX, i % 2 ? red : white); b.scale.set(1.5, 1.6, 1.4); b.position.y = -1.0; c.add(b); cabs.push(c); }
    const legs = new T.Group(); root.add(legs);
    W = { root, spin, cabs, legs, r, legH: -1 }; info.wheel = 1; return true; }
  function wheelLegs(h) { const L = W.legs; while (L.children.length) L.remove(L.children[0]); const m = M(0xdfe3e6);
    for (const z of [-1.8, 1.8]) for (const s of [-1, 1]) { const dx = s * W.r * 0.42, len = Math.hypot(dx, h), b = new T.Mesh(BX, m); b.scale.set(0.5, len, 0.5); b.position.set(dx / 2, -h / 2, z); b.rotation.z = Math.atan2(dx, h); L.add(b); }
    W.legH = h; }
  function syncWheel() { if (!W) { if (!buildWheel()) return; } const wg = fx.wheelGrp, wh = fx.wheel; wg.updateWorldMatrix(true, false); wg.matrixWorld.decompose(_p, _q, _s);
    W.root.position.copy(_p); W.root.quaternion.copy(_q); W.root.scale.copy(_s); W.spin.rotation.copy(wh.rotation);
    const z = wh.rotation.z; for (const c of W.cabs) c.rotation.z = -z;
    const h = _p.y / (_s.y || 1); if (Math.abs(h - W.legH) > 0.5) wheelLegs(h);
    W.root.visible = Math.hypot(P.pos.x - _p.x, P.pos.z - _p.z) < 2600 && !arcIn; }

  /* ---------- 4. CERN + Dance rooms ---------- */
  function cern(g) { const k = 40 / 28, RM = 9.5 * k, HC = 6.5;
    { const gp = new T.Group(); gp.rotation.y = Math.PI / 2; const t = new T.Mesh(new T.TorusGeometry(RM, 0.24, 8, 72, Math.PI * 1.2), M(0xaab4bd)); t.rotation.x = Math.PI / 2; t.position.y = 2.2; gp.add(t); g.add(gp); }
    for (const rr of [RM - 1.35, RM + 1.35]) { const l = new T.Mesh(new T.RingGeometry(rr - 0.08, rr + 0.08, 72), M(0xffcc00, { side: T.DoubleSide })); l.rotation.x = -Math.PI / 2; l.position.y = 0.04; g.add(l); }
    { const a = 0.2 * Math.PI, d = new T.Group(); d.position.set(Math.cos(a) * RM, 2.75, Math.sin(a) * RM); d.rotation.y = -a + Math.PI / 2; g.add(d);
      for (const [rad, len, col, seg] of [[2.65, 4.0, 0x9b2323, 12], [2.25, 4.8, 0x2d5f9a, 12], [1.2, 5.2, 0xc9a227, 16], [0.5, 5.6, 0xaab4bd, 12]]) { const m = new T.Mesh(new T.CylinderGeometry(rad, rad, len, seg), M(col)); m.rotation.z = Math.PI / 2; d.add(m); }
      box(d, 0xffcc00, 4.6, 0.3, 3.2, 0, -2.6, 0); board(d, 'DETECTOR · POINT 5', 3.2, 0.5, 0, 3.0, 0, 0, '#0b1a2a', '#ffcc00'); }
    { const a = 1.62 * Math.PI, x = Math.cos(a) * (RM - 3.6), z = Math.sin(a) * (RM - 3.6), ry = -a - Math.PI / 2; const d = new T.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
      box(d, 0x2b2f36, 5.4, 0.9, 1.2, 0, 0.45, 0); box(d, 0x1a1d22, 5.6, 0.06, 1.4, 0, 0.93, 0);
      ['BEAM 1 ▶ 6.8 TeV\nSTABLE', 'VERSIONS OF REALITY\nRUN 3 · LIVE', 'CRYO 1.9 K\nALL SECTORS OK'].forEach((t, i) => { const s = board(d, t, 1.6, 0.95, (i - 1) * 1.8, 1.6, -0.35, 0, '#04121a', '#3dff9a'); s.rotation.x = -0.2; }); }
    for (const [x, z] of [[17, 17], [-17, 17], [17, -17], [-17, -17]]) { cyl(g, 0xb8c2cc, 1.1, 1.1, 5.2, x, 2.6, z, 14); cyl(g, 0x2d5f9a, 1.13, 1.13, 0.4, x, 3.6, z, 14); }
    for (const [x, z, w, d] of [[0, -19.2, 36, 0.6], [0, 19.2, 36, 0.6], [-19.2, 0, 0.6, 36], [19.2, 0, 0.6, 36]]) { box(g, 0x6b6f75, w, 0.12, d, x, 5.6, z); box(g, 0xc77a1e, w * 0.98 || 0.4, 0.1, d * 0.98 || 0.4, x, 5.7, z); }
    for (const x of [-12, -6, 0, 6, 12]) box(g, 0xe8f4ff, 0.3, 0.05, 30, x, HC - 0.06, 0);
    board(g, 'LHC // EXPERIMENTAL CAVERN', 6, 0.8, 19.3, 4.6, 6, -Math.PI / 2, '#0b1a2a', '#e8fff2');
    info.cern = 1; }
  function dance(g) { const HD = 12;
    { const s = new T.Mesh(new T.CircleGeometry(20.5, 48), M(0xb98e58)); s.rotation.x = -Math.PI / 2; s.position.y = 0.01; g.add(s); }
    const stone = M(0x7d7a73), stone2 = M(0x8f8b82);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.4) continue; const h = 3.2 + (i % 3) * 0.6, m = new T.Mesh(BX, i % 2 ? stone : stone2); m.scale.set(1.3, h, 0.8); m.position.set(Math.cos(a) * 11.6, h / 2, Math.sin(a) * 11.6); m.rotation.y = -a + Math.PI / 2; g.add(m); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = new T.Mesh(new T.DodecahedronGeometry(0.42, 0), stone); m.position.set(Math.cos(a) * 2.4, 0.25, Math.sin(a) * 2.4); g.add(m); }
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.6) continue; const m = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 2.4, 8), M(0x5a3d24)); m.rotation.z = Math.PI / 2; m.rotation.y = -a; m.position.set(Math.cos(a) * 9.2, 0.32, Math.sin(a) * 9.2); g.add(m); }
    for (const [x, z] of [[14, 14], [-14, 14], [14, -14], [-14, -14]]) { cyl(g, 0x3a2a1c, 0.12, 0.15, 2.6, x, 1.3, z, 6); const f = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 8), M(0xffa53a)); f.position.set(x, 2.95, z); g.add(f); }
    { const n = LITE ? 160 : 320, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 19; pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = HD - 0.8 - Math.random() * 0.4; pos[i * 3 + 2] = Math.sin(a) * rr; }
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); g.add(new T.Points(pg, new T.PointsMaterial({ color: 0xfff6dc, size: 0.14, fog: false })));
      const moon = new T.Mesh(new T.CircleGeometry(1.4, 24), M(0xfff3d0, { side: T.DoubleSide, fog: false })); moon.rotation.x = Math.PI / 2; moon.position.set(-8, HD - 0.9, -8); g.add(moon); }
    info.dance = 1; }
  let roomsTry = 0; function rooms() { if (info.cern && info.dance) return; if (++roomsTry > 120) return;
    const c = S.getObjectByName('v87-cern'), d = S.getObjectByName('v87-dance');
    if (c && !info.cern && window.IE_V143_CERN !== false) run('cern', () => cern(c));
    if (d && !info.dance && window.IE_V143_DANCE !== false) run('dance', () => dance(d));
    if (!info.cern || !info.dance) setTimeout(rooms, 1000); }
  setTimeout(rooms, 1500);

  let tk = 0;
  function update(t) {
    if (window.IE_V143_WHEEL !== false) { try { syncWheel(); } catch (e) { info.errs.push('wheel: ' + e); } }
    if (arcIn) { P.pos.x = Math.max(AX - AW / 2 + 0.8, Math.min(AX + AW / 2 - 0.8, P.pos.x)); P.pos.z = Math.max(AZ - AD / 2 + 0.8, Math.min(AZ + AD / 2 - 0.8, P.pos.z)); if (P.pos.y < AFY + 1) P.pos.y = AFY + 1.7;
      const lz = P.pos.z - AZ, lx = P.pos.x - AX;
      if (lz > 15.5 && Math.abs(lx) < 4) prompt('EXIT ARC CINEMA — tap / Enter / F', arcExit, 'SHOWTIMES ↗', () => openUrl(SHOW));
      else if (lz > 14 && lx > 3) prompt('SHOWTIMES ↗ — tap / Enter / F', () => openUrl(SHOW)); else hide(); return; }
    if (t - tk < 0.2) return; tk = t;
    if (!linksDone) links();
    if (busy || performance.now() - exitT < 1000 || indoorsElse() || window.__ieInside || !P || !P.pos || P.pos.y > 20) { hide(); return; }
    if (Math.hypot(P.pos.x - door.x, P.pos.z - door.z) < 4.5) { prompt('ENTER ARC CINEMA — tap / Enter / F', arcEnter, 'SHOWTIMES ↗', () => openUrl(SHOW)); return; }
    for (const l of LINKS) if (Math.hypot(P.pos.x - l.x, P.pos.z - l.z) < l.r) { prompt(l.name + ' — official site ↗', () => openUrl(l.url)); return; }
    hide();
  }
  console.info('[IE] v143 ready', info);
  return { info, update, arcEnter, arcExit };
}
