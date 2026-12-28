/* v185 (1Bot V2): ride the Giant Wheel (Sea Life Centre Gardens) in a carriage. Preview only. Kill switch window.IE_V185=false.
   Repairs nothing on the wheel itself: the v143 wheel, its 18 hanging cabs, position, size and the existing slow turn
   (world-fx: fx.wheel.rotation.z += dt * 0.08, about 79 s per revolution) stay as they are.
   Boarding: stand by the boarding deck at the base; prompt "RIDE THE GIANT WHEEL (F)" (touch: "(tap)").
   Riding: the camera sits at seat eye height in the lowest cab, which is swapped for an open carriage of thin bars while you ride
   (same size and colours), so you can look all round with the existing drag / mouse / stick look. The player position follows the cab,
   On boarding the view faces east, out of the wheel plane. and __trainRiding stops the ground snap, so movement keys cannot walk you out.
   Exit: "GET OFF" button (44 px) or Esc / F. You are always put back at the base boarding spot. */
export function initV185({ T, S, fx }) {
  const info = { riding: false }; window.__fx185 = info;
  if (window.IE_V185 === false) { info.off = true; return { info, update() {} }; }
  if (/[?&]dbg=1/.test(location.search)) Object.defineProperty(info, 'S', { value: S, enumerable: false });
  const P = () => window.__world && window.__world.player;
  const touch = () => document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches;
  let v143 = null, cab = null, rideCab = null, open = null, board = null, prompt = null, exitBtn = null;
  const findV143 = () => { if (v143) return v143; v143 = S.getObjectByName('v143-wheel'); return v143; };

  const mkBtn = (txt) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt;
    b.style.cssText = 'min-height:44px;min-width:44px;padding:10px 18px;border-radius:10px;border:2px solid #ffcc66;background:#0b0e12;color:#ffe9a8;font:bold 15px Arial,sans-serif;pointer-events:auto';
    b.addEventListener('pointerdown', e => e.stopPropagation()); return b; };
  const setupUI = () => {
    prompt = document.createElement('div'); prompt.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:143;display:none';
    const pb = mkBtn(''); pb.onclick = () => boardRide(); prompt.appendChild(pb); prompt.btn = pb; document.body.appendChild(prompt);
    exitBtn = mkBtn('GET OFF THE WHEEL'); exitBtn.style.cssText += ';position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:146;display:none';
    exitBtn.onclick = () => exitRide(); document.body.appendChild(exitBtn);
  };
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && info.riding) { exitRide(); e.preventDefault(); return; }
    if (e.code !== 'KeyF' || window.__ieInside) return;
    if (info.riding) { exitRide(); e.preventDefault(); }
    else if (nearBase()) { boardRide(); e.preventDefault(); }
  });

  const hubXZ = () => { const wg = fx.wheelGrp; return wg ? [wg.position.x, wg.position.z] : null; };
  function nearBase() { const P0 = P(), h = hubXZ(); if (!P0 || !h || info.riding || window.__trainRiding) return false;
    return Math.hypot(P0.pos.x - h[0], P0.pos.z - h[1]) < 16 && P0.pos.y < 6; }

  /* open carriage: thin bars, same 1.5 × 1.6 × 1.4 m size as the v143 cab, floor and roof slab thin, glass-free sides */
  const openCarriage = (cabGroup) => {
    const g = new T.Group(); g.name = 'v185-carriage';
    const body = cabGroup.children.find(c => c.isMesh); const col = body && body.material && body.material.color ? body.material.color.getHex() : 0xf1f1ee;
    const M = new T.MeshLambertMaterial({ color: col }), D = new T.MeshLambertMaterial({ color: 0x2a2d32 });
    const bar = (w, h, d, x, y, z, m = M) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); };
    for (const sz of [-0.66, 0.66]) bar(1.5, 0.08, 0.08, 0, -1.76, sz);   /* floor as an open edge frame, so looking down shows the ground below */
    for (const sx of [-0.71, 0.71]) bar(0.08, 0.08, 1.24, sx, -1.76, 0);
    bar(1.56, 0.08, 1.46, 0, -0.24, 0);          /* roof */
    for (const sx of [-0.72, 0.72]) for (const sz of [-0.67, 0.67]) bar(0.06, 1.52, 0.06, sx, -1.0, sz);  /* corner posts */
    for (const sy of [-1.42, -0.5]) for (const sz of [-0.68, 0.68]) bar(1.46, 0.035, 0.035, 0, sy, sz, D); /* side rails: low knee rail + high rail, clear of seat eye height (-1.2) */
    for (const sy of [-1.42, -0.5]) for (const sx of [-0.73, 0.73]) bar(0.035, 0.035, 1.36, sx, sy, 0, D);
    /* slim window bars on each side, offset from centre: frame the view (visible at the sides, also on portrait phones) without crossing it */
    for (const sz of [-0.16, 0.16]) for (const sx of [-0.73, 0.73]) bar(0.03, 1.0, 0.03, sx, -0.96, sz, D);
    for (const sx of [-0.25, 0.25]) for (const sz of [-0.68, 0.68]) bar(0.03, 1.0, 0.03, sx, -0.96, sz, D);
    bar(0.9, 0.08, 0.3, 0, -1.5, 0.5, D);       /* bench seat, against the back so it doesn't fill the downward view */
    bar(0.08, 0.5, 0.08, 0, -0.02, 0, D);        /* hanger to the rim pivot */
    cabGroup.add(g); return g;
  };

  function boardRide() {
    const w = findV143(), P0 = P(); if (!w || !P0 || info.riding) return;
    const spin = w.children.find(c => c.isGroup); if (!spin) return;
    const cabs = spin.children.filter(c => c.isGroup && c.children.some(k => k.isMesh));
    if (!cabs.length) return;
    board = P0.pos.clone();
    /* lowest cab */
    let best = null, by = 1e9; const v = new T.Vector3();
    for (const c of cabs) { c.getWorldPosition(v); if (v.y < by) { by = v.y; best = c; } }
    cab = best; rideCab = cab.children.find(c => c.isMesh);
    open = cab.children.find(c => c.name === 'v185-carriage') || openCarriage(cab);
    open.visible = true; if (rideCab) rideCab.visible = false;
    info.riding = true; window.__trainRiding = true;
    P0.pitch = 0; P0.yaw = -Math.PI / 2; /* face east, out of the wheel plane (N–S), so the next cab is not straight ahead */
    prompt.style.display = 'none'; exitBtn.textContent = touch() ? 'GET OFF THE WHEEL (tap)' : 'GET OFF THE WHEEL (Esc)'; exitBtn.style.display = 'block';
    seat();
  }
  function exitRide() {
    const P0 = P(); if (!info.riding) return;
    info.riding = false;
    if (rideCab) rideCab.visible = true; if (open) open.visible = false;
    exitBtn.style.display = 'none';
    if (P0 && board) { P0.pos.copy(board); }
    window.__trainRiding = false;
  }
  const seat = () => {
    const P0 = P(); if (!P0 || !cab) return;
    cab.updateWorldMatrix(true, false);
    const v = new T.Vector3(0, -1.2, 0).applyMatrix4(cab.matrixWorld); /* seat eye height: cab floor -1.76 + ~0.55 seat */
    P0.pos.copy(v);
  };

  const h185 = {
    isActive: () => !!info.riding,
    isNear: () => nearBase(),
    exit: () => { if (!info.riding) return false; exitRide(); return true; },
    interact: () => { if (info.riding) { exitRide(); return true; } if (nearBase()) { boardRide(); return true; } return false; }
  };
  (window.__iePendingVehicles = window.__iePendingVehicles || []).push(['wheel', h185]);
  if (window.__ieInput && window.__ieInput.registerVehicle) window.__ieInput.registerVehicle('wheel', h185);
  let uiDone = false;
  return { info, update() {
    if (!uiDone) { setupUI(); uiDone = true; }
    if (info.riding) {
      if (window.__mapOpen) { exitRide(); return; }
      window.__trainRiding = true; seat(); return;
    }
    if (window.__fx185exit) { window.__fx185exit = false; }
    const n = nearBase();
    if (prompt) { prompt.style.display = n ? 'block' : 'none'; if (n) prompt.btn.textContent = 'RIDE THE GIANT WHEEL ' + (touch() ? '(tap)' : '(F)'); }
  } };
}
