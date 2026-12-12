/* v135 — lean cleanup pass (preview only). Harbour stray slabs, west-edge haze,
   Arc Cinema closed feedback, Tower missing-texture slabs, Beatty tilted greys,
   Britannia deck z-fight. Toggles: IE_V135=false disables all. */
export function initV135({ T, S, CAM, P, LITE, warp, fx }) {
  const info = { harbour: 0, beatty: 0, tower: 0, arc: false, haze: false, ready: true };
  if (window.IE_V135 === false) { info.off = true; return { info, update() {} }; }
  fx.v135Info = info; window.__fx135 = info;
  const bb = new T.Box3(), sz = new T.Vector3(), wp = new T.Vector3();
  const colOf = m => m.material && !Array.isArray(m.material) && m.material.color ? m.material.color : null;
  const retry = (fn, n = 18, ms = 700) => { const go = k => { if (fn() || k >= n) return; setTimeout(() => go(k + 1), ms); }; go(0); };

  /* ---- west-edge haze + ground skirt so the walkable cutoff is not a hard black plain ---- */
  { const haze = new T.Group(); haze.name = 'v135-haze'; S.add(haze);
    const mk = (w, h, col, op) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: true, side: T.DoubleSide, toneMapped: false }));
    const wall = mk(8200, 280, 0x8a97a0, 0.28); wall.position.set(-1520, 40, -400); wall.rotation.y = Math.PI / 2; wall.raycast = () => {}; haze.add(wall);
    const skirt = mk(500, 8200, 0x2a322c, 1); skirt.rotation.x = -Math.PI / 2; skirt.position.set(-1720, -0.2, -400); skirt.raycast = () => {}; haze.add(skirt);
    info.haze = true;
  }

  /* ---- hide huge tilted cream slabs / floating black polys at Harbour Mouth ---- */
  retry(() => {
    const hs = fx.harbourSpawn; if (!hs) return false;
    let n = 0;
    S.updateMatrixWorld(true);
    S.traverse(m => {
      if (!m.isMesh || !m.visible || (m.userData && m.userData.v135keep)) return;
      if (m.parent && /v69|harbour|lighthouse|river|v114-terrain|v121/.test(m.parent.name || m.name || '')) return;
      if (m.name === 'v114-terrain' || (m.parent && m.parent.name === 'v114-terrain')) return;
      m.getWorldPosition(wp);
      if (Math.hypot(wp.x - hs[0], wp.z - hs[1]) > 320) return;
      bb.setFromObject(m); bb.getSize(sz);
      const c = colOf(m); if (!c) return;
      const hsl = {}; c.getHSL(hsl);
      const tilt = Math.abs(m.rotation.x % Math.PI) > 0.2 && Math.abs(Math.abs(m.rotation.x) - Math.PI / 2) > 0.2;
      const huge = Math.max(sz.x, sz.z) > 36 && sz.y < 8;
      const cream = hsl.l > 0.7 && hsl.s < 0.35;
      const blackFloat = hsl.l < 0.12 && bb.min.y > 1.4 && Math.max(sz.x, sz.z) > 6 && sz.y < 3;
      if ((tilt && huge && cream) || blackFloat || (cream && huge && bb.min.y > 3)) { m.visible = false; n++; }
    });
    info.harbour = n; return true;
  }, 16, 800);

  /* ---- grey tilted slabs at Beatty Close ---- */
  retry(() => {
    let n = 0;
    S.traverse(m => {
      if (!m.isMesh || !m.visible) return;
      m.getWorldPosition(wp);
      if (wp.x > -80 || wp.x < -240 || wp.z > -2280 || wp.z < -2450) return;
      bb.setFromObject(m); bb.getSize(sz);
      const c = colOf(m); if (!c) return;
      const hsl = {}; c.getHSL(hsl);
      const tilt = Math.abs(m.rotation.x % Math.PI) > 0.18 && Math.abs(Math.abs(m.rotation.x) - Math.PI / 2) > 0.18;
      if (tilt && hsl.s < 0.2 && hsl.l > 0.25 && hsl.l < 0.75 && Math.max(sz.x, sz.z) > 6 && sz.y < 4) { m.visible = false; n++; }
    });
    info.beatty = n; return true;
  }, 12, 900);

  /* ---- Tower Complex: magenta / teal slabs that look like a missing texture ---- */
  retry(() => {
    const L = fx.landmarks && fx.landmarks.tower_complex; if (!L || !L.pos) return false;
    let n = 0;
    S.traverse(m => {
      if (!m.isMesh || !m.visible) return;
      m.getWorldPosition(wp);
      if (Math.hypot(wp.x - L.pos.x, wp.z - L.pos.z) > 80) return;
      const mats = [].concat(m.material || []);
      for (const mat of mats) {
        if (!mat) continue;
        const missing = mat.map === null && mat.userData && mat.userData.expectMap;
        const c = mat.color;
        if (!c && !missing) continue;
        const hsl = {}; if (c) c.getHSL(hsl);
        /* classic missing-texture magenta, or unlit saturated teal/magenta slabs */
        /* magenta only — do not retint the intentional light-blue glazed drum */
        const mag = c && hsl.s > 0.55 && hsl.h > 0.78 && hsl.h < 0.98;
        if (missing || (mag && !mat.map && !mat.isShaderMaterial && !mat.userData.v135ok)) {
          mat.color && mat.color.setHex(0xd9c9a3);
          mat.emissive && mat.emissive.setHex(0x000000);
          mat.needsUpdate = true; n++;
        }
      }
    });
    info.tower = n; return true;
  }, 14, 800);

  /* ---- Britannia left-horizon z-fighting: push coplanar pier decks apart ---- */
  retry(() => {
    let n = 0;
    S.traverse(m => {
      if (!m.isMesh || !m.material) return;
      m.getWorldPosition(wp);
      if (wp.x < 180 || wp.x > 400 || wp.z > -420 || wp.z < -620) return;
      const mats = [].concat(m.material);
      for (const mat of mats) {
        if (!mat || mat.polygonOffset) continue;
        mat.polygonOffset = true; mat.polygonOffsetFactor = 1; mat.polygonOffsetUnits = 1; mat.needsUpdate = true; n++;
      }
    });
    info.britannia = n; return n > 0;
  }, 8, 1200);

  /* ---- Arc Cinema doorway: closed, with a readable sign and a tap/F prompt ---- */
  { const doorX = (() => { const a = warp(21, 618), b = warp(55, 673); return { x: (a.x + b.x) / 2, z: a.z + 2.6, lookz: a.z }; })();
    const sign = new T.Mesh(new T.PlaneGeometry(3.2, 0.7), new T.MeshBasicMaterial({ color: 0x1a1a1a, fog: false, toneMapped: false, side: T.DoubleSide }));
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#f4efe4'; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(window.IE_V143 === false ? 'CLOSED' : 'SHOWTIMES', 256, 70);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    sign.material = new T.MeshBasicMaterial({ map: tx, fog: false, toneMapped: false, side: T.DoubleSide });
    sign.position.set(doorX.x, 2.35, doorX.z); S.add(sign);
    const btn = document.createElement('button'); btn.type = 'button';
    btn.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:140;display:none;padding:12px 20px;font:bold 16px Arial,sans-serif;background:#0b0e12;color:#e8e2d2;border:2px solid #b9a97f;border-radius:8px;cursor:pointer';
    btn.textContent = 'Arc Cinema — closed';
    document.body.appendChild(btn);
    let shown = 0;
    const near = () => {
      if (!P || !P.pos) return false;
      if (window.__ieInside) return false;
      const dx = P.pos.x - doorX.x, dz = P.pos.z - doorX.z;
      return dx * dx + dz * dz < 16;
    };
    info.arc = true;
    info._arc = { btn, near: window.IE_V143 === false ? near : () => false, shown: () => shown }; /* v143: world-v143.js owns the Arc door prompt (enter + SHOWTIMES) */
    addEventListener('keydown', e => { if (btn.style.display !== 'block') return; if (e.code === 'KeyF' || e.code === 'Enter') { e.preventDefault(); } });
  }

  return {
    info,
    update() {
      const a = info._arc; if (!a) return;
      const on = a.near();
      a.btn.style.display = on ? 'block' : 'none';
    }
  };
}
