/* v164 — Joyland ride physics (preview only). IE_V164=false restores the fixed-speed loops.
   Tyrolean Tubs: Horace Cole's powered Virginia Reel. A motor holds them on the metal climb.
   On the drops they freewheel under gravity. The tub is loose in the trough, so curvature kicks it into a spin, and the spin can reverse.
   Spook Express: chain lift, then it coasts. Speed comes from height.
   Snails: a slow electric scenic. They bank into the bends, they do not spin.
   Pirate ship: a driven pendulum, not a sine wave.
   Jet cars: powered circle. The lean is v²/rg. */
const G = 9.81;

export function stepVehicle(v, slope, curv, powered, vMotor, dt) {
  const sinT = slope / Math.hypot(1, slope);
  let a = -G * sinT;
  if (powered) a += Math.max(-3, Math.min(3, (vMotor - v.speed) * 4));
  a -= (powered ? 0.35 : 0.12) * v.speed;
  v.speed = Math.min(4.4, Math.max(powered ? 0.35 : 0.2, v.speed + a * dt)); // kiddie ride, not a full-size reel
  v.s += v.speed * dt;
  v.omega += curv * v.speed * v.speed * 0.15 * dt;
  v.omega *= Math.exp(-0.7 * dt);
  v.spin += v.omega * dt;
  return v;
}

export function stepPendulum(p, dt) {
  const drive = Math.abs(p.th) < p.amp && Math.abs(p.w) < 1.8 ? 0.85 * Math.sign(p.w || 1) : 0;
  const acc = -(G / p.L) * Math.sin(p.th) - 0.1 * p.w + drive;
  p.w += acc * dt;
  p.th += p.w * dt;
  return p;
}

function wrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }

export function initV164({ T, S, warp, P }) {
  const info = { tub: null, spook: null, ship: null }; window.__fx164 = info;
  if (window.IE_V164 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v164'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {} } return 0; };
  const BX = new T.BoxGeometry(1, 1, 1);
  const mesh = (c, w, h, d, x, y, z) => { const m = new T.Mesh(BX, new T.MeshBasicMaterial({ color: c })); m.scale.set(w, h, d); m.position.set(x, y, z); return m; };

  function track(spec) {
    const pts = spec.map(([e, n, h, powered]) => { const p = warp(e, n); return { x: p.x, z: p.z, y: gAt(p.x, p.z) + h, powered: !!powered, h }; });
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], c = pts[(i + 2) % pts.length];
      const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 0.01;
      const horiz = Math.hypot(b.x - a.x, b.z - a.z) || 0.01;
      const h0 = Math.atan2(b.x - a.x, b.z - a.z), h1 = Math.atan2(c.x - b.x, c.z - b.z);
      seg.push({ a, b, len, s0: L, slope: (b.y - a.y) / horiz, curv: wrap(h1 - h0) / len, powered: a.powered });
      L += len;
    }
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i], a = s.a, b = s.b;
      const m = mesh(0x3a3430, 1.3, 0.18, s.len, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); grp.add(m);
    }
    function sample(s) {
      s = ((s % L) + L) % L; let i = 0; while (i < seg.length - 1 && seg[i + 1].s0 <= s) i++;
      const g = seg[i], f = (s - g.s0) / g.len, a = g.a, b = g.b;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, yaw: Math.atan2(b.x - a.x, b.z - a.z), slope: g.slope, curv: g.curv, powered: g.powered };
    }
    return { L, sample };
  }

  const tubsT = track([
    [68, 460, 0.45, 1], [74, 456, 0.5, 1], [82, 455, 2.4, 1], [90, 460, 3.6, 1],
    [94, 468, 1.1, 0], [88, 476, 0.7, 0], [78, 478, 1.8, 0], [68, 470, 0.45, 0]
  ]);
  const spookT = track([
    [74, 486, 7.0, 0], [80, 483, 9.6, 1], [87, 488, 10.4, 1], [86, 495, 7.6, 0], [76, 495, 7.0, 0]
  ]);
  const snailT = track([
    [64, 478, 0.35, 1], [72, 468, 0.35, 1], [84, 466, 0.4, 1], [96, 476, 0.35, 1],
    [98, 490, 0.35, 1], [88, 500, 0.4, 1], [74, 498, 0.35, 1], [64, 488, 0.35, 1]
  ]);

  const makeTub = (i, n, col) => { const g = new T.Group();
    const rim = new T.Mesh(new T.CylinderGeometry(0.85, 0.95, 0.55, 16), new T.MeshBasicMaterial({ color: col })); rim.position.y = 0.4; g.add(rim);
    const seat = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.2, 8), new T.MeshBasicMaterial({ color: 0x6b3a1e })); seat.position.y = 0.55; g.add(seat);
    grp.add(g); return { g, s: tubsT.L * i / n, speed: 1.2, omega: 0, spin: i, powered: true }; };
  const tubs = [0xc45a2a, 0x2f6b8a, 0x3a7d32, 0xf2c14e].map((c, i) => makeTub(i, 4, c));
  const spook = { g: new T.Group(), s: 0, speed: 1.1, omega: 0, spin: 0 };
  spook.g.add(mesh(0x4a3060, 1.3, 0.8, 2.2, 0, 0.5, 0)); grp.add(spook.g);
  const snails = [0x3a7d32, 0xd94a3a, 0xf2c14e, 0x3a5f9a].map((c, i) => {
    const g = new T.Group(); g.add(mesh(0xc98a4a, 1.5, 0.55, 0.9, 0.2, 0.35, 0)); g.add(mesh(c, 0.7, 0.7, 0.7, -0.35, 0.55, 0)); grp.add(g);
    return { g, s: snailT.L * i / 4, speed: 1.2, omega: 0, spin: 0 };
  });

  const shipPivot = new T.Group();
  { const p = warp(66, 506), y = gAt(p.x, p.z); shipPivot.position.set(p.x, y + 4.2, p.z); grp.add(shipPivot);
    shipPivot.add(mesh(0x6b3a1e, 2.1, 1.2, 6, 0, -2.2, 0)); }
  const ship = { th: 0.15, w: 0, L: 4.2, amp: 1.05 };

  const jets = [];
  { const p = warp(80, 489), y = gAt(p.x, p.z) + 1.5;
    for (let i = 0; i < 6; i++) { const g = new T.Group(); g.add(mesh(0xd94a3a, 0.8, 0.45, 1.4, 0, 0.3, 0)); grp.add(g); jets.push({ g, a: i / 6 * Math.PI * 2, cx: p.x, cz: p.z, y }); } }
  info.jets = { r: 4.5, v: 3.2 };

  let seat = null;
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:144;display:none';
  bar.id = 'v164-bar';
  const btn = document.createElement('button'); btn.type = 'button';
  btn.style.cssText = 'min-height:44px;min-width:44px;padding:10px 16px;font:bold 15px Arial,sans-serif;background:#0b0e12;color:#ffe9a8;border:2px solid #ffcc66;border-radius:10px;cursor:pointer;touch-action:manipulation';
  bar.appendChild(btn); document.body.appendChild(bar);
  ['pointerdown', 'touchstart'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  const player = () => P || (window.__world && window.__world.player);
  const busy = () => window.__ieInside || (window.__fx163 && window.__fx163.seat);
  const hint164 = (a, fb) => (window.__ieInput && window.__ieInput.hint) ? window.__ieInput.hint(a) : fb;
  btn.onclick = (e) => { if (e) e.stopPropagation(); if (seat) leave(); else if (info._near) sit(info._near); };
  addEventListener('keydown', e => { if (busy()) return; const ae = document.activeElement; if (ae && (/INPUT|TEXTAREA|SELECT/.test(ae.tagName) || ae.isContentEditable)) return;
    if (e.code === 'Escape' && seat) { e.preventDefault(); leave(); return; }
    if (e.code === 'KeyF') { if (seat) { e.preventDefault(); leave(); } else if (info._near) { e.preventDefault(); sit(info._near); } }
  }, true);
  const h164 = {
    isActive: () => !!seat, isNear: () => !!info._near, exit: () => { if (!seat) return false; leave(); return true; },
    interact: () => { if (seat) { leave(); return true; } if (info._near) { sit(info._near); return true; } return false; }
  };
  (window.__iePendingVehicles = window.__iePendingVehicles || []).push(['v164', h164]);
  if (window.__ieInput && window.__ieInput.registerVehicle) window.__ieInput.registerVehicle('v164', h164);
  function sit(n) { seat = n; info.seat = n.name; }
  function leave() { const p = player(); seat = null; info.seat = null; if (p) p.pos.y = gAt(p.pos.x, p.pos.z) + 1.7; }

  function runCars(list, tr, motor, dt) {
    for (const c of list) { const sm = tr.sample(c.s); stepVehicle(c, sm.slope, sm.curv, sm.powered, motor, dt); }
    for (const a of list) for (const b of list) { if (a === b) continue; let d = b.s - a.s; if (d < 0) d += tr.L; if (d < tr.L / 2 && d < 3.2 && a.speed > b.speed) a.speed = b.speed; }
    for (const c of list) { const q = tr.sample(c.s); c.g.position.set(q.x, q.y + 0.35, q.z); c.g.rotation.y = q.yaw + c.spin; c.g.rotation.z = Math.max(-0.35, Math.min(0.35, q.curv * c.speed * c.speed / G)); c.q = q; }
  }

  return { info, update(t, dt) {
    dt = Math.min(dt || 0.016, 0.05);
    runCars(tubs, tubsT, 2.1, dt);
    const sp = spookT.sample(spook.s); stepVehicle(spook, sp.slope, 0, sp.powered, 1.15, dt);
    { const q = spookT.sample(spook.s); spook.g.position.set(q.x, q.y + 0.4, q.z); spook.g.rotation.y = q.yaw; spook.q = q; }
    runCars(snails, snailT, 1.35, dt);
    snails.forEach(c => { c.spin = 0; c.omega = 0; c.g.rotation.y = c.q.yaw; c.g.rotation.z = Math.max(-0.25, Math.min(0.25, c.q.curv * c.speed * c.speed / G)); });
    stepPendulum(ship, dt); shipPivot.rotation.z = ship.th;
    const lean = Math.atan((info.jets.v * info.jets.v) / (info.jets.r * G));
    jets.forEach(j => { j.a += dt * info.jets.v / info.jets.r; j.g.position.set(j.cx + Math.cos(j.a) * info.jets.r, j.y, j.cz + Math.sin(j.a) * info.jets.r); j.g.rotation.y = j.a; j.g.rotation.z = lean; });
    const lead = tubs[0]; info.tub = { v: +lead.speed.toFixed(2), spin: +lead.omega.toFixed(2) }; info.spook = { v: +spook.speed.toFixed(2) }; info.ship = { deg: +(ship.th * 180 / Math.PI).toFixed(1) };
    const p = player(); if (!p || busy()) { bar.style.display = 'none'; return; }
    if (seat) {
      window.__trainRiding = true;
      const q = seat.q; if (q) { p.pos.set(q.x, q.y + 1.15, q.z); }
      btn.textContent = 'GET OFF (' + hint164('back', 'F/Esc') + ')'; bar.style.display = 'block'; info._near = null; return;
    }
    let near = null;
    const consider = (list, name) => { for (const c of list) if (c.q && Math.hypot(c.q.x - p.pos.x, c.q.z - p.pos.z) < 2.4) near = Object.assign(c, { name }); };
    consider(tubs, 'Tyrolean Tub'); consider([spook], 'Spook Express'); consider(snails, 'Snail');
    info._near = near;
    if (near) { btn.textContent = 'RIDE  ' + near.name + '  (F)'; bar.style.display = 'block'; } else bar.style.display = 'none';
  } };
}
