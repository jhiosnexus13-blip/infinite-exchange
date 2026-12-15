/* v183 (1Bot V2): preview only. Kill switch window.IE_V183=false.
   1. Rotor/propeller spin: v182 stops its whole update (including the GLB spin loop) once its discovery clock passes 40 s
      (ChatGPT checkpoint, 14 Dec). v183 keeps the v182 GLB propeller/rotors and the v157 procedural propeller/rotors turning
      whenever nothing else turned them that frame. It never adds a second turn on top of v182 or v157.
   2. Barnard east ramp walk surface: v181 shifted the east ramp mesh sideways by 0..2.41 m, but the v115 deck ground part
      still used the old centreline. The ramp mesh shift and the walk-surface shift are switched on together here: v181's
      delayed mesh shift is deferred until both can be applied in the same frame. Deck, west ramp and underpass unchanged. */
export function initV183({ T, S, fx }) {
  const info = { spinTop: 0, shifted: false }; window.__fx183 = info;
  if (window.IE_V183 === false) { info.off = true; return { info, update() {} }; }
  if (/[?&]dbg=1/.test(location.search)) Object.defineProperty(info, 'S', { value: S, enumerable: false });

  /* ---------- 1. spins ---------- */
  const spins = []; /* [obj, axis, speed] */
  const seen = new WeakSet();
  const add = (o, ax, w) => { if (o && !seen.has(o)) { seen.add(o); spins.push([o, ax, w, null, false]); } };
  let scanT = 0;
  const scan = () => {
    for (const nm of ['v157-plane', 'v157-heli']) {
      const c = S.getObjectByName(nm); if (!c) continue;
      for (const [o, ax, w] of c.userData.spin || []) add(o, ax, w); /* procedural */
      c.traverse(o => { if (!o.userData || !o.userData.v182) return; const n = o.name || '';
        if (/propeller/i.test(n) && nm === 'v157-plane') add(o, 'z', 40);
        else if (/main[ _-]?rotor/i.test(n)) add(o, 'y', 30);
        else if (/tail[ _-]?rotor/i.test(n)) add(o, 'x', 50); });
    }
    info.spins = spins.length;
  };
  const spinStep = dt => {
    scanT += dt; if (scanT > 1 || !spins.length) { scanT = 0; scan(); }
    for (const s of spins) {
      const [o, ax, w] = s, cur = o.rotation[ax];
      if (s[3] != null && Math.abs(cur - s[3]) < 1e-9 && dt > 0 && s[4]) { o.rotation[ax] = cur + w * dt; info.spinTop++; }
      if (s[3] != null && Math.abs(cur - s[3]) > 1e-9) s[4] = true; /* only keep going what has been turning */
      s[3] = o.rotation[ax];
    }
  };

  /* ---------- 2. Barnard east ramp walk surface ---------- */
  const gp = window.__groundParts;
  const B = () => window.__barnardV181;
  let rampFn = null, walkOn = false;
  const findRampFn = () => { const b = B(); if (!b || !gp) return null;
    for (const f of gp) { if (f === rampFn || f === gp.__terr) continue;
      try { /* the v115 Barnard deck part returns DT on the deck centre and null beside it */
        if (f(b.BE, -b.BN, b.DT + 2) === b.DT && f(b.BE + 40 * Math.sin(b.TH), -(b.BN + 40 * Math.cos(b.TH)), b.DT + 2) == null) return f;
      } catch (e) {} }
    return null; };
  const wrapWalk = () => {
    if (walkOn) return true;
    const b = B(); if (!b) return false;
    rampFn = rampFn || findRampFn(); if (!rampFn) return false;
    const TH = b.TH, C = Math.cos(TH), Sn = Math.sin(TH), HALF = b.HALF, RAMP = 48, OFF = 2.41;
    const orig = rampFn, i = gp.indexOf(orig); if (i < 0) return false;
    const wrapped = (x, z, y) => {
      const de = x - b.BE, dn = -z - b.BN, al = de * C + dn * Sn;
      if (al > HALF && al <= HALF + RAMP + 1) {
        const pe = -de * Sn + dn * C, f = Math.min(1, (al - HALF) / RAMP) * OFF;
        /* move the query back by the mesh shift, in world (e, n): perp dir (-sin TH, cos TH) */
        return orig(x + f * Sn, z + f * C, y);
      }
      return orig(x, z, y);
    };
    gp[i] = wrapped; rampFn = wrapped; walkOn = true; info.walk = true; return true;
  };
  const meshShifted = () => !!(window.__fx181 && window.__fx181.eastRamp);
  const shiftMesh = () => { /* same shear as v181 barnardEastRamp */
    const g = S.getObjectByName('v115-bridges'), b = B(); if (!g || !b) return false;
    const OFF = 2.41, TH = b.TH, C = Math.cos(TH), Sn = Math.sin(TH), HALF = b.HALF, RAMP = 48, v = new T.Vector3(); let n = 0;
    for (const m of g.children) {
      if (!m.isMesh || !m.geometry) continue;
      const al = (m.position.x - b.BE) * C + (-m.position.z - b.BN) * Sn;
      const pe = -(m.position.x - b.BE) * Sn + (-m.position.z - b.BN) * C;
      if (m.name !== 'v181-barnard-ramp' && (al < HALF + 2 || al > HALF + RAMP + 2) || (m.name === 'v181-barnard-ramp' && (al < HALF - 1 || al > HALF + 1)) || Math.abs(pe) > 12 || Math.hypot(m.position.x - b.BE, -m.position.z - b.BN) > 80) continue;
      const pos = m.geometry.attributes.position; m.updateMatrix(); const inv = new T.Matrix4().copy(m.matrix).invert();
      for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k).applyMatrix4(m.matrix);
        const a = (v.x - b.BE) * C + (-v.z - b.BN) * Sn, f = Math.max(0, Math.min(1, (a - HALF) / RAMP)) * OFF;
        v.x += f * -Sn; v.z -= f * C; v.applyMatrix4(inv); pos.setXYZ(k, v.x, v.y, v.z); }
      pos.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); n++;
    }
    if (window.__fx181) window.__fx181.eastRamp = n; info.meshBy = 'v183'; return n > 0;
  };
  const t0 = performance.now();
  const rampStep = () => {
    if (info.shifted) return;
    if (window.IE_V181 === false) { info.shifted = 'v181 off'; return; }
    if (!B()) return; /* v115 sets it when the bridges build */
    const g = S.getObjectByName('v115-bridges'); if (!g) return;
    rampFn = rampFn || findRampFn(); if (!rampFn) return;
    if (performance.now() - t0 < 6500) return; /* v181 defers its own shift when IE_V183 is on */
    if (shiftMesh()) { wrapWalk(); info.shifted = 'together'; }
  };

  return { info, update(t, dt) {
    dt = Math.min(dt || 0.016, 0.1);
    try { spinStep(dt); } catch (e) { info.spinErr = String(e); }
    try { rampStep(); } catch (e) { info.rampErr = String(e); }
  } };
}
