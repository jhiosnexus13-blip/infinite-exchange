/* v163 (13 Dec 2026, preview only). IE_V163=false removes it.
   Solid seafront land train (Pleasure Beach to North Drive).
   Greater Anglia shuttle on the Wherry line out of the station, as far as the map.
   First 1C and 8, circulating, with a bell.
   Joyland and Pleasure Beach rides you can board. Town Hall pots.
   Gorleston cliff stairs, Ocean Rooms, arcade. Dirt track off Barnard Bridge. */
export function initV163({ T, S, warp, fx, P, LITE }) {
  const info = { errs: [], rides: [] }; window.__fx163 = info;
  if (window.IE_V163 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v163'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {} } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const BX = new T.BoxGeometry(1, 1, 1);
  const mat = c => new T.MeshBasicMaterial({ color: c });
  const box = (g, c, w, h, d, x, y, z, ry = 0) => { const m = new T.Mesh(BX, mat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const sign = (text, e, n, yaw, w = 4, h = 1.1, lift = 3) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext('2d'); g.fillStyle = '#14181c'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 64px Arial,sans-serif';
    const lines = String(text).split('\n'); lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + 0.5) / lines.length, c.width * 0.92));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }));
    const [x, z] = W(e, n); m.position.set(x, gAt(x, z) + lift, z); m.rotation.y = yaw; grp.add(m); return m;
  };
  const ribbon = (pts, width, color, lift = 0.08) => { for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = W(pts[i][0], pts[i][1]), [x1, z1] = W(pts[i + 1][0], pts[i + 1][1]);
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz) || 0.1;
    const m = new T.Mesh(BX, mat(color)); m.scale.set(width, 0.07, len);
    m.position.set((x0 + x1) / 2, (gAt(x0, z0) + gAt(x1, z1)) / 2 + lift, (z0 + z1) / 2);
    m.rotation.y = Math.atan2(dx, dz); grp.add(m);
  } };
  function fromWorld(wpts) {
    const cum = [0];
    for (let i = 1; i < wpts.length; i++) cum.push(cum[i - 1] + Math.hypot(wpts[i].x - wpts[i - 1].x, wpts[i].z - wpts[i - 1].z, wpts[i].y - wpts[i - 1].y));
    const L = cum[cum.length - 1] || 1;
    const at = s => { s = ((s % L) + L) % L; let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      const a = wpts[lo], b = wpts[Math.min(hi, wpts.length - 1)], f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, dx: b.x - a.x, dz: b.z - a.z }; };
    return { L, at };
  }
  const enPath = pts => fromWorld(pts.map(([e, n, y]) => { const [x, z] = W(e, n); return { x, z, y: y == null ? gAt(x, z) : y }; }));
  function loopPath(e, n, rx, rn, base, amp) {
    const [cx, cz] = W(e, n), pts = [];
    for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rn;
      pts.push({ x, z, y: gAt(x, z) + base + Math.max(0, Math.cos(a)) * amp }); }
    return fromWorld(pts);
  }
  function drawTrack(path, color, posts) {
    let prev = path.at(0);
    for (let i = 1; i <= 36; i++) { const q = path.at(path.L * i / 36), dx = q.x - prev.x, dz = q.z - prev.z, len = Math.hypot(dx, dz) || 0.2;
      const m = new T.Mesh(BX, mat(color)); m.scale.set(1.1, 0.22, len); m.position.set((prev.x + q.x) / 2, (prev.y + q.y) / 2, (prev.z + q.z) / 2); m.rotation.y = Math.atan2(dx, dz); grp.add(m);
      if (posts && i % 3 === 0) { const gy = gAt(q.x, q.z); box(grp, 0x6b5344, 0.25, Math.max(0.4, q.y - gy), 0.25, q.x, gy + (q.y - gy) / 2, q.z); }
      prev = q; }
  }
  const player = () => P || (window.__world && window.__world.player);
  const yawOf = q => Math.atan2(q.dx, q.dz);

  /* ---------- solid land train on the existing floors ---------- */
  function dressTrain() {
    const floors = fx.train && fx.train.api && fx.train.api.floor && fx.train.api.floor.children;
    if (!floors || floors.length < 4) return false;
    const wire = S.getObjectByName('seafront-train-wire'), rings = S.getObjectByName('seafront-train-stops');
    if (wire) wire.visible = false; if (rings) rings.visible = false;
    floors.forEach((fl, i) => {
      const g = new T.Group();
      box(g, 0x2a2a2a, 2.35, 0.28, i ? 6.0 : 4.4, 0, 0.22, 0);
      if (i === 0) { box(g, 0xc8102e, 2.15, 1.35, 2.4, 0, 1.05, 0.7); box(g, 0xf4efe4, 2.2, 0.9, 1.5, 0, 0.7, -0.9); box(g, 0x111, 1.5, 0.55, 0.08, 0, 1.15, 1.85); }
      else { box(g, 0xf7f3ea, 2.25, 0.9, 5.5, 0, 0.75, 0); box(g, 0xc8102e, 2.45, 0.12, 5.7, 0, 2.15, 0); for (const z of [-1.5, 0.2, 1.8]) box(g, 0x6a3a22, 1.9, 0.45, 0.1, 0, 0.85, z); }
      fl.add(g);
    });
    info.landTrain = 'solid, Pleasure Beach to North Drive'; return true;
  }

  /* ---------- Wherry line, station to the edge of the map ---------- */
  const railPts = [[-1120, 960], [-1240, 900], [-1360, 760], [-1480, 540], [-1540, 280], [-1520, 40], [-1460, -180]];
  ribbon(railPts, 3.2, 0x4a463f, 0.05); ribbon(railPts, 0.18, 0x9aa0a6, 0.16);
  const rail = enPath(railPts.concat(railPts.slice(1, -1).reverse()));
  const dmu = new T.Group();
  box(dmu, 0xf4f6f8, 2.8, 3.5, 22, 0, 2.1, 0); box(dmu, 0xc8102e, 2.82, 3.5, 1.3, 0, 2.1, 0); box(dmu, 0x1c242c, 2.5, 0.9, 16, 0, 2.6, 0);
  grp.add(dmu);
  const railBus = { s: 0, wait: 0, since: 20 };
  const [stx, stz] = W(-1100, 950); info.station = true;
  sign('GREATER ANGLIA\nWherry Line', -1105, 968, 0.4, 6, 1.6, 4);

  /* ---------- First buses ---------- */
  const ROUTES = [
    { id: '1C', name: 'Coastal Clipper 1C', open: true, speed: 7, stops: [[0, -1040, 'Pleasure Beach'], [0, -430, 'Wellington Pier'], [0, 140, 'Tower'], [6, 490, 'Joyland'], [8, 560, 'Britannia Pier'], [12, 1400, 'Venetian Waterways'], [18, 2280, 'North Drive']] },
    { id: '8', name: 'First 8', open: false, speed: 8, stops: [[-80, 2400, 'Newtown'], [-175, 1840, 'Salisbury Road'], [-670, 900, 'Northgate'], [-562, 533, 'Market Gates'], [-760, 312, 'Town Hall'], [-700, 40, 'Southtown'], [-420, -3000, 'Gorleston High Street']] }
  ];
  const buses = [];
  for (const r of ROUTES) {
    const chain = r.stops.concat(r.stops.slice(1, -1).reverse());
    r.path = enPath(chain.map(([e, n]) => [e, n]));
    r.worldStops = r.stops.map(([e, n, name]) => { const [x, z] = W(e, n); sign(name, e + 3, n, 0.2, 3.2, 0.7, 2.6); box(grp, 0xd71920, 0.15, 2.4, 0.15, x, gAt(x, z) + 1.2, z); return { x, z, name }; });
    for (let k = 0; k < 2; k++) {
      const g = new T.Group();
      box(g, r.open ? 0xf6f1e6 : 0xd71920, 2.5, 2.5, 11, 0, 1.7, 0);
      if (!r.open) box(g, 0xf6f1e6, 2.52, 0.28, 11, 0, 3.05, 0);
      box(g, 0x14181c, 2.2, 0.7, 7.5, 0, 2.35, -0.4);
      grp.add(g);
      buses.push({ g, route: r, s: r.path.L * (k / 2), wait: 0, since: 10, bell: false });
    }
  }
  info.buses = buses.length;

  /* ---------- rides ---------- */
  const cars = [];
  function addRide(name, path, speed, color, e, n) {
    drawTrack(path, color, name === 'Roller Coaster');
    const car = new T.Mesh(BX, mat(0xf2c14e)); car.scale.set(1.4, 1.1, 2.4); grp.add(car);
    const q = path.at(0); car.position.set(q.x, q.y + 0.7, q.z);
    const [x, z] = W(e, n); const spot = { x, z, name };
    cars.push({ name, path, car, speed, s: 0, spot }); info.rides.push(name);
  }
  addRide('Roller Coaster', loopPath(-18, -1090, 32, 18, 2, 11), 7, 0x6b5344, -18, -1072);
  addRide('Big Apple', loopPath(16, -1010, 12, 8, 1.2, 3), 4, 0x3a7d32, 16, -1010);
  if (window.IE_V164 === false) { // v164 replaces these with the Virginia Reel and the coaster coast
    addRide('Tyrolean Tubs', loopPath(78, 472, 14, 10, 0.6, 0.4), 3, 0x2f6b8a, 78, 472);
    addRide('Spook Express', loopPath(80, 489, 6, 5, 8, 1.2), 3.5, 0x4a3060, 80, 489);
  }
  const drop = { name: 'Sky Drop', s: 0, speed: 1 };
  { const [x, z] = W(28, -1100), y = gAt(x, z); box(grp, 0x2a2e34, 1.2, 22, 1.2, x, y + 11, z); drop.car = box(grp, 0xf2c14e, 2.2, 1.2, 2.2, x, y + 2, z); drop.x = x; drop.z = z; drop.base = y; info.rides.push('Sky Drop'); }
  const gallop = { name: 'Gallopers', a: 0 };
  { const [x, z] = W(24, -1055), y = gAt(x, z); gallop.root = new T.Group(); gallop.root.position.set(x, y, z); grp.add(gallop.root);
    box(gallop.root, 0x8a1e2a, 10, 0.4, 10, 0, 0.3, 0); gallop.arm = new T.Group(); gallop.root.add(gallop.arm);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; box(gallop.arm, 0xf4efe4, 0.5, 1.3, 1.1, Math.cos(a) * 3.6, 1.3, Math.sin(a) * 3.6); }
    info.rides.push('Gallopers'); }
  const spins = [];
  const shed = (name, e, n, spin) => { const [x, z] = W(e, n), y = gAt(x, z); box(grp, 0x3a4550, 7, 4, 8, x, y + 2, z); sign(name, e, n + 5, 0, 6, 1, 4.6);
    if (spin) { const a = new T.Group(); a.position.set(x, y, z); box(a, 0xf2c14e, 0.4, 0.4, 6, 0, 3.2, 0); grp.add(a); spins.push(a); } };
  [['Dodgems', 8, -1135], ['Cups & Saucers', 30, -1148, 1], ['Flying Dumbo', 34, -1028, 1], ['Family Star', -6, -1170, 1], ['Whirlwind', -34, -1145, 1], ['Disko', 18, -1188, 1], ['Lightning 360', -24, -1185], ['Yo-Yo', 38, -1092, 1], ['Pendulum', -38, -1096], ['Haunted Hotel', -10, -1008], ['Ghost Ship', 22, -1210], ['Fun Factory', 2, -1004], ['Floaty Boaty', 36, -998], ['Raft Ride', -30, -1006], ['Reverse Time', 14, -978], ['Twister', -16, -976], ['Polar Express', 0, -1235], ['Snails & Fairy Tales', 22, -978], ['Bonanza', -22, -1235], ['4D Cinema', 16, -1238], ['Monorail', -42, -1105]].forEach(s => shed(...s));
  sign('JOYLAND', 96, 500, -Math.PI / 2, 8, 1.4, 6);
  { const [x, z] = W(98, 500); const wheel = new T.Group(); wheel.position.set(x, gAt(x, z) + 5, z); wheel.rotation.y = Math.PI / 2; const ring = new T.Mesh(new T.TorusGeometry(4, 0.15, 6, 20), mat(0xf4f6f8)); wheel.add(ring); grp.add(wheel); spins.push(ring); }
  const pirate = new T.Group(); { const [x, z] = W(66, 506); pirate.position.set(x, gAt(x, z) + 2.2, z); box(pirate, 0x6b3a1e, 2, 1.4, 6, 0, 0, 0); grp.add(pirate); }
  box(grp, 0x1a4a6a, 6, 4, 3, ...(() => { const [x, z] = W(72, 489); return [x, gAt(x, z) + 2, z]; })());
  sign("NEPTUNE'S\nKINGDOM", 72, 486, Math.PI, 5, 1.4, 4.2);

  /* ---------- Town Hall pots and the Hall Quay stop is on route 8 ---------- */
  for (let i = 0; i < 8; i++) { const e = -792 + i * 4.2, n = 302 + i * 1.6, [x, z] = W(e, n), y = gAt(x, z);
    box(grp, 0xa15a32, 0.55, 0.45, 0.55, x, y + 0.28, z); box(grp, [0xd8323c, 0xf2c21a, 0xf08cb0, 0x2f6b4f][i % 4], 0.5, 0.35, 0.5, x, y + 0.62, z); }
  info.pots = 8;

  /* ---------- Gorleston: Cliff Hotel, stairs, Ocean Rooms, arcade ---------- */
  { const [x, z] = W(-375, -3624), y = gAt(x, z); box(grp, 0xf4efe4, 16, 9, 12, x, y + 4.5, z); sign('CLIFF HOTEL', -375, -3614, 0, 8, 1.2, y + 8); }
  { const [x, z] = W(-250, -3560), y = gAt(x, z); box(grp, 0xd9d3c5, 18, 7, 12, x, y + 3.5, z); sign('OCEAN ROOMS', -250, -3552, 0, 8, 1.2, 6); }
  { const [x, z] = W(-228, -3560), y = gAt(x, z); box(grp, 0x1a1a1a, 10, 5, 8, x, y + 2.5, z); sign('AMUSEMENTS', -228, -3554, 0, 6, 1, 5); }
  for (let i = 0; i < 22; i++) {
    const f = i / 21, e = -250 + (-375 - -250) * f, n = -3560 + (-3624 - -3560) * f, [x, z] = W(e, n), y = gAt(x, z);
    box(grp, 0xb7b1a6, 2.2, 0.18, 0.7, x, y + 0.12, z);
  }
  info.gorleston = true;

  /* ---------- dirt track, Barnard Bridge to the old High School, behind Morrisons ---------- */
  ribbon([[-60, 2210], [-78, 2080], [-100, 1960], [-125, 1860], [-148, 1832], [-140, 1802]], 3.4, 0x8a7048, 0.05);
  sign('THE GOLFERS', -180, 1836, 0.3, 4, 0.8, 3);
  sign('MORRISONS', -153, 1828, 0, 4, 0.8, 3.2);
  sign('GREAT YARMOUTH\nHIGH SCHOOL', -133, 1790, 0, 7, 1.5, 4);
  info.track = true;

  /* ---------- UI ---------- */
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:143;display:none;gap:8px';
  const btn = document.createElement('button'); btn.type = 'button';
  btn.style.cssText = 'padding:12px 16px;font:bold 15px Arial,sans-serif;background:#0b0e12;color:#ffe9a8;border:2px solid #ffcc66;border-radius:8px';
  const btn2 = document.createElement('button'); btn2.type = 'button'; btn2.style.cssText = btn.style.cssText;
  bar.append(btn, btn2); document.body.appendChild(bar);
  let seat = null, near = null;
  function bell() {
    try { const AC = window.AudioContext || window.webkitAudioContext; const ac = bell.ac || (bell.ac = new AC());
      [880, 1320].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        const t0 = ac.currentTime + i * 0.12; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35); o.start(t0); o.stop(t0 + 0.36); });
    } catch (e) { info.errs.push('bell ' + e); }
  }
  function alight() { const p = player(); if (!seat || !p) return; const s = seat; seat = null; info.seat = null;
    if (s.bus) s.bus.bell = false; p.pos.y = gAt(p.pos.x, p.pos.z) + 1.7; }
  btn.onclick = () => { if (seat && seat.bus) { seat.bus.bell = true; bell(); info.bell = true; } else if (seat) alight(); else if (near) board(near); };
  btn2.onclick = () => { if (seat) alight(); };
  addEventListener('keydown', e => { if (e.code !== 'KeyF' && e.code !== 'KeyB') return; if (window.__ieInside) return; if (e.code === 'KeyB' && seat && seat.bus) { seat.bus.bell = true; bell(); e.preventDefault(); } else if (e.code === 'KeyF' && !seat && near) { board(near); e.preventDefault(); } else if (e.code === 'KeyF' && seat && !seat.bus) { alight(); e.preventDefault(); } }, true);
  function board(n) { const p = player(); if (!p || seat) return; seat = n.kind === 'bus' ? { bus: n.bus } : n.kind === 'rail' ? { rail: true } : { ride: n.ride }; info.seat = n.name; if (n.kind === 'rail') railBus.wait = 0; }

  const spins2 = spins;
  return { info, update(t, dt) {
    if (!info.dressed) info.dressed = dressTrain();
    if (!info.wheel && fx.wheelGrp) { fx.wheelGrp.rotation.y = Math.PI / 2; info.wheel = 'disk faces the beach and Marine Parade'; }
    if (window.IE_V164 === false) pirate.rotation.z = Math.sin(t * 0.8) * 0.35; else pirate.visible = false;
    spins2.forEach((a, i) => { a.rotation.y += dt * (0.4 + (i % 3) * 0.15); });
    gallop.a += dt * 0.6; gallop.arm.rotation.y = gallop.a;
    const q0 = drop.base + 2 + (1 - Math.abs(Math.sin(t * 0.35))) * 18; drop.car.position.y = q0;
    cars.forEach(c => { if (!(seat && seat.ride === c)) c.s += dt * c.speed; const q = c.path.at(c.s); c.car.position.set(q.x, q.y + 0.7, q.z); c.car.rotation.y = yawOf(q); });
    const rq = rail.at(railBus.s); dmu.position.set(rq.x, rq.y + 0.2, rq.z); dmu.rotation.y = yawOf(rq);
    if (railBus.wait > 0) railBus.wait -= dt; else railBus.s += dt * 9;
    buses.forEach(b => { if (b.wait > 0) b.wait -= dt; else b.s += dt * b.route.speed; const q = b.route.path.at(b.s); b.g.position.set(q.x, q.y, q.z); b.g.rotation.y = yawOf(q); b.since += dt;
      if (b.wait <= 0) { const hit = b.route.worldStops.find(s => Math.hypot(s.x - q.x, s.z - q.z) < 7); if (hit && b.since > 12) { b.wait = 4; b.since = 0; b.at = hit.name; if (seat && seat.bus === b && b.bell) { b.bell = false; alight(); } } } });
    const p = player(); if (!p || window.__ieInside) { bar.style.display = 'none'; return; }
    if (seat) {
      window.__trainRiding = true;
      if (seat.bus) { const b = seat.bus, q = b.route.path.at(b.s); p.pos.set(q.x + 0.4, q.y + 2.3, q.z); p.yaw = yawOf(q); }
      else if (seat.rail) { const q = rail.at(railBus.s); p.pos.set(q.x, q.y + 2.4, q.z); p.yaw = yawOf(q); }
      else if (seat.ride === gallop) { const a = gallop.a, x = gallop.root.position.x + Math.cos(a) * 3.6, z = gallop.root.position.z + Math.sin(a) * 3.6; p.pos.set(x, gallop.root.position.y + 2.1, z); }
      else if (seat.ride && seat.ride.path) { const c = seat.ride; c.s += dt * c.speed; const q = c.path.at(c.s); c.car.position.set(q.x, q.y + 0.7, q.z); p.pos.set(q.x, q.y + 1.6, q.z); p.yaw = yawOf(q); }
      else if (seat.ride === drop) { p.pos.set(drop.x, drop.car.position.y + 0.8, drop.z); }
      btn2.style.display = 'block'; btn2.textContent = 'GET OFF  (F)';
      if (seat.bus) { btn.style.display = 'block'; btn.textContent = seat.bus.bell ? 'BELL RUNG' : 'BELL  (B)'; } else btn.style.display = 'none';
      bar.style.display = 'flex'; return;
    }
    btn2.style.display = 'none'; near = null;
    for (const b of buses) { if (Math.hypot(b.g.position.x - p.pos.x, b.g.position.z - p.pos.z) < 7) { near = { kind: 'bus', bus: b, name: b.route.name }; break; } }
    if (!near) for (const s of ROUTES.flatMap(r => r.worldStops.map(w => ({ w, r })))) { if (Math.hypot(s.w.x - p.pos.x, s.w.z - p.pos.z) < 5) {
      const b = buses.filter(x => x.route === s.r).sort((a, c) => Math.hypot(a.g.position.x - p.pos.x, a.g.position.z - p.pos.z) - Math.hypot(c.g.position.x - p.pos.x, c.g.position.z - p.pos.z))[0];
      if (b && Math.hypot(b.g.position.x - p.pos.x, b.g.position.z - p.pos.z) < 16) near = { kind: 'bus', bus: b, name: s.r.name + ' · ' + s.w.name }; break; } }
    if (!near && Math.hypot(stx - p.pos.x, stz - p.pos.z) < 8) near = { kind: 'rail', name: 'Greater Anglia' };
    if (!near) for (const c of cars) { const q = c.path.at(0); if (Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 5 || Math.hypot(c.car.position.x - p.pos.x, c.car.position.z - p.pos.z) < 3) { near = { kind: 'ride', ride: c, name: c.name }; break; } }
    if (!near && Math.hypot(gallop.root.position.x - p.pos.x, gallop.root.position.z - p.pos.z) < 6) near = { kind: 'ride', ride: gallop, name: 'Gallopers' };
    if (!near && Math.hypot(drop.x - p.pos.x, drop.z - p.pos.z) < 4) near = { kind: 'ride', ride: drop, name: 'Sky Drop' };
    if (near) { btn.style.display = 'block'; btn.textContent = 'RIDE  ' + near.name + '  (F)'; bar.style.display = 'flex'; } else bar.style.display = 'none';
  } };
}
