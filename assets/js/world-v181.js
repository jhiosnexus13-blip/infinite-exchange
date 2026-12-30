/* v181 (1Bot V2): vehicles visible and in step on phone and desktop. Kill switch window.IE_V181=false.
   Every 1.5 s, for each v163 bus and the v163 DMU:
   - frustumCulled=false on the vehicle and everything under it (a moving, scaled GLB clone can carry a stale bounding sphere and get culled),
     and bounding spheres recomputed once after scale;
   - if a swapped GLB has no visible mesh or a broken size, fall back to the procedural vehicle (kept by v175 since v181).
   Also: v175 only accepts a GLB with real meshes, and reads the graphics level before v116 sets it so buses and train get the same choice.
   Barnard Bridge: moved onto OSM way 36856986 in world-v115-bridges.js / world-v131.js / world-v163.js (IE_V181 gates).
   Airfield jump: a map stop next to the v157 helicopter (OSM helipad 200291206), so the heli and plane are one tap away. */

/* v181 follow-up (14 Dec): GLB draw check + Barnard east ramp join. */
function vehiclesV181b(T, S, fx, info) {
  const R = fx.renderer; info.draw = info.draw || {}; info.reasons = info.reasons || {}; info.shaderErr = 0;
  if (R && R.debug && !R.debug.v181hook) { const prev = R.debug.onShaderError; R.debug.onShaderError = function (gl, p, vs, fs) { info.shaderErr++; try { prev && prev.apply(this, arguments); } catch (e) {} }; R.debug.v181hook = true; }
  const pend = new Map(); /* vehicle -> { glb:[objects], proc, t0, err0, draws, lastFrame } */
  const drawn = new Set();
  const hookDraw = o => o.traverse(c => { if (c.isMesh && !c.userData.v181draw) { c.userData.v181draw = true; const pa = c.onAfterRender; c.onAfterRender = function () { drawn.add(o); if (pa && pa !== Object3D_noop) try { pa.apply(this, arguments); } catch (e) {} }; } });
  const shown = (o, vis) => o.traverse(c => { if (c.isMesh) c.visible = vis; });
  const visChain = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const start = (veh, glbs, proc, kind) => {
    if (veh.userData.v181b) return; veh.userData.v181b = 'pending';
    for (const g of glbs) hookDraw(g); /* GLB stays drawn on top of the procedural one until it proves it draws */
    proc(true);
    pend.set(veh, { glbs, proc, kind, t0: performance.now(), err0: info.shaderErr, draws: 0 });
  };
  const fail = (veh, st, why) => { if (st.kind === 'train' && veh.userData.realTrainV175) { ok(veh, st); return; } /* v195i: loaded GLB train stays; old train only if the GLB failed to load */ for (const g of st.glbs) { shown(g, false); g.visible = false; } st.proc(true); veh.userData.v181b = 'fallback'; info.reasons[st.kind] = why; info.fallback = (info.fallback || 0) + 1; pend.delete(veh); };
  const ok = (veh, st) => { for (const g of st.glbs) { g.visible = true; shown(g, true); } st.proc(false); veh.userData.v181b = 'glb'; info.draw[st.kind] = 'drawn'; pend.delete(veh); };
  const scan = () => {
    const root = S.getObjectByName('v163'); let k = 0;
    if (root) root.traverse(o => {
      if (!o.userData || !o.userData.seat || !o.userData.realBusV175 || o.userData.v181b) return;
      const proc = o.userData.v175proc; if (!proc) return;
      const glb = o.children.find(c => !proc.includes(c)); if (!glb) return;
      start(o, [glb], on => { for (const c of proc) { if (on && c.parent !== o) o.add(c); if (!on && c.parent === o) o.remove(c); c.visible = on; } }, 'bus' + (k++));
    });
    const dmu = S.getObjectByName('v163-dmu');
    if (dmu && dmu.userData.realTrainV175 && !dmu.userData.v181b) {
      const clones = dmu.children.filter(c => c.visible), orig = dmu.children.filter(c => !c.visible);
      if (clones.length && orig.length) start(dmu, clones, on => { for (const c of orig) c.visible = on; }, 'train');
    }
    info.pending = pend.size;
  };
  const fr = new T.Frustum(), pm = new T.Matrix4(), wp = new T.Vector3(), sph = new T.Sphere();
  const inView = veh => { const cam = fx.camera || (R && R.xr ? null : null) || window.__cam; if (!cam) return true;
    try { pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); veh.getWorldPosition(wp); sph.set(wp, 25); return fr.intersectsSphere(sph); } catch (e) { return true; } };
  const tick = () => {
    const frame = R && R.info && R.info.render ? R.info.render.frame : 0;
    for (const [veh, st] of pend) {
      const age = performance.now() - st.t0;
      const drew = st.glbs.every(g => drawn.has(g));
      if (drew) {
        /* confirm over two different rendered frames, then swap */
        if (st.lastFrame == null) { st.lastFrame = frame; for (const g of st.glbs) drawn.delete(g); }
        else if (frame !== st.lastFrame && ++st.draws >= 2) {
          if (info.shaderErr > st.err0) fail(veh, st, 'shader error');
          else if (!st.glbs.every(g => visChain(g) || true)) fail(veh, st, 'hidden');
          else ok(veh, st);
          continue;
        }
      }
      if (age > 5000) {
        if (info.shaderErr > st.err0) fail(veh, st, 'shader error');
        else if (drew || st.draws >= 1) ok(veh, st); /* drew at least once */
        else if (inView(veh)) fail(veh, st, 'GLB in view but never drawn in 5 s');
        else st.t0 = performance.now(); /* off screen: keep both, check again later */
      }
    }
  };
  return { scan, tick };
}
const Object3D_noop = function () {};

export function initV181({ T, S, warp, fx, CAM }) {
  const info = { culled: 0, fallback: 0, checked: 0 }; window.__fx181 = info;
  if (window.IE_V181 === false) { info.off = true; return { info, update() {} }; }
  if (/[?&]dbg=1/.test(location.search)) Object.defineProperty(info, 'S', { value: S, enumerable: false });
  /* jump stop beside the v157 helicopter pad (e-904.75 n3626.95), looking north at it */
  if (warp) { const a = warp(-904.75, 3612), f = warp(-904.75, 3626.95); const J = fx.extraJumps || (fx.extraJumps = {}); J.airfield = [a.x, a.z, [f.x, f.z, 0.02]];
    let k = 0; const add = () => { const nav = document.querySelector('.wmap-jumps'); if (!nav) { if (++k < 40) setTimeout(add, 800); return; }
      if (!nav.querySelector('[data-jump="airfield"]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.jump = 'airfield'; b.textContent = 'Airfield (heli + plane)'; nav.appendChild(b); info.jump = true; } };
    add(); }
  const box = new T.Box3(), sz = new T.Vector3();
  const prepRoot = o => {
    if (o.userData.v181) return; o.userData.v181 = true;
    o.traverse(c => { c.frustumCulled = false; if (c.isMesh && c.geometry) { try { c.geometry.computeBoundingSphere(); c.geometry.computeBoundingBox(); } catch (e) {} } });
    info.culled++;
  };
  const okModel = o => { let n = 0; o.traverse(c => { if (c.isMesh && c.visible && c.geometry && c.geometry.attributes.position) n++; }); if (!n) return false;
    box.setFromObject(o); box.getSize(sz); const L = sz.length(); return L > 2 && L < 120 && isFinite(L); };
  const check = () => {
    const root = S.getObjectByName('v163');
    if (root) root.traverse(o => {
      if (!o.userData || !o.userData.seat) return;
      if (o.userData.realBusV175) {
        const glb = o.children.find(c => !(o.userData.v175proc || []).includes(c));
        if (glb && !glb.userData.v181ok) {
          if (okModel(glb)) { glb.userData.v181ok = true; glb.userData.v181 = false; prepRoot(glb); }
          else if (window.IE_V188 === false && o.userData.v175proc) { o.remove(glb); for (const c of o.userData.v175proc) o.add(c); o.userData.realBusV175 = false; o.userData.v181fallback = true; info.fallback++; }
        }
      }
      prepRoot(o); info.checked++;
    });
    const dmu = S.getObjectByName('v163-dmu');
    if (dmu) {
      if (dmu.userData.realTrainV175 && !dmu.userData.v181ok && !dmu.userData.v181b) {
        const cars = dmu.children.filter(c => c.visible);
        if (cars.length && cars.every(okModel)) { dmu.userData.v181ok = true; dmu.userData.v181 = false; }
        else { /* v195i: the GLB loaded, so keep the newer Commuter_Train; the procedural train is only for a load failure */ for (const c of dmu.children) c.visible = c.name === 'Commuter_Train' || c.children.some(q => q.name === 'Commuter_Train'); info.fallback++; dmu.userData.v181ok = true; }
      }
      prepRoot(dmu);
    }
  };
  let last = -9, lastB = -9;
  const vb = vehiclesV181b(T, S, Object.assign(Object.create(fx), { camera: CAM }), info);
  setTimeout(() => { try { staticBuses(T, S, warp, info); } catch (e) { info.staticErr = String(e); } try { deviceUI(info); } catch (e) { info.uiErr = String(e); } }, 7000);
  [16000, 30000].forEach(ms => setTimeout(() => { try { if (info.static && !info.static.beatty && window.IE_V181 !== false) beattyRedBus(T, S, info); } catch (e) { info.staticErr = String(e); } }, ms));
  setTimeout(() => { if (window.IE_V183 !== false) { info.eastRampDeferred = 'v183 shifts mesh + walk together'; return; } try { barnardEastRamp(T, S, info); } catch (e) { info.rampErr = String(e); } }, 6000); /* v183 hook */
  return { info, update(t) { try { vb.tick(); } catch (e) { info.errB = String(e); }
    if (t - lastB > 0.25) { lastB = t; try { vb.scan(); } catch (e) { info.errB = String(e); } }
    if (t - last < 1.5) return; last = t; try { check(); } catch (e) { info.err = String(e); } } };
}

/* Barnard Bridge east ramp (v115, IE_V181): the ramp follows the bridge way 36856986 heading, the yellow approach follows
   way 36856983, so the east ramp end (≈ e -44.9) sits 2.41 m sideways (bridge-local perp) off the approach line.
   Shear the east ramp pieces sideways by 2.41 m × (distance from the deck end / 48 m): deck end unchanged, end lands on the approach. */
function barnardEastRamp(T, S, info) {
  const g = S.getObjectByName('v115-bridges'), B = window.__barnardV181; if (!g || !B) return;
  const OFF = 2.41, TH = B.TH, C = Math.cos(TH), Sn = Math.sin(TH), HALF = B.HALF, RAMP = 48;
  const v = new T.Vector3(); let n = 0;
  for (const m of g.children) {
    if (!m.isMesh || !m.geometry) continue;
    const al = (m.position.x - B.BE) * C + (-m.position.z - B.BN) * Sn;
    const pe = -(m.position.x - B.BE) * Sn + (-m.position.z - B.BN) * C;
    if (m.name !== 'v181-barnard-ramp' && (al < HALF + 2 || al > HALF + RAMP + 2) || (m.name === 'v181-barnard-ramp' && (al < HALF - 1 || al > HALF + 1)) || Math.abs(pe) > 12 || Math.hypot(m.position.x - B.BE, -m.position.z - B.BN) > 80) continue; /* Barnard east ramp pieces only (not Jellicoe) */
    const pos = m.geometry.attributes.position; m.updateMatrix();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrix);
      const a = (v.x - B.BE) * C + (-v.z - B.BN) * Sn;
      const f = Math.max(0, Math.min(1, (a - HALF) / RAMP)) * OFF; /* +perp = world (-sin TH? ) */
      /* perp direction in (e, n): (-sin TH, cos TH); world z = -n */
      v.x += f * -Sn; v.z -= f * C;
      v.applyMatrix4(new T.Matrix4().copy(m.matrix).invert()); pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); n++;
  }
  info.eastRamp = n;
}

/* ---- v181 follow-up 2: static bus blocks, red Beatty Road bus, device hints, panels ---- */
function staticBuses(T, S, warp, info) {
  const V = T.Vector3, M4 = T.Matrix4, out = info.static = { hidden: [], swapped: [], removed: 0 };
  const near = (p, e, n, r) => Math.hypot(p.x - e, -p.z - n) < r;
  const spots = []; /* {e, n, ry, deck} */
  /* v139 parked double-decker (instanced boxes) at e-494.5 n452 */
  S.traverse(m => { if (!m.isInstancedMesh) return; const mm = new M4(), p = new V(); let hit = 0;
    for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, mm); p.setFromMatrixPosition(mm).applyMatrix4(m.matrixWorld); const sc = new V().setFromMatrixScale(mm);
      if (near(p, -494.5, 452, 1.5) && Math.max(sc.x, sc.z) > 9 && Math.max(sc.x, sc.z) < 12) { mm.scale(new V(0, 0, 0)); m.setMatrixAt(i, mm); hit++; } }
    if (hit) { m.instanceMatrix.needsUpdate = true; out.hidden.push(['v139 double-decker', hit]); if (!spots.some(s => s.e === -494.5)) spots.push({ e: -494.5, n: 452, ry: Math.PI / 2 }); } });
  /* v65 parked single-decker at e-490.5 n452 (boxes), and the v69 red double-decker at the bottom of Beatty Road (e-224.5 n2638) */
  const kill = (e, n, r, tag, keep) => { const list = []; S.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const p = m.getWorldPosition(new V()); if (!near(p, e, n, r)) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const s = m.geometry.boundingBox.getSize(new V()), sc = m.getWorldScale(new V()); const L = Math.max(s.x * sc.x, s.z * sc.z);
      if (L < 0.25 || L > 12.5) return; if (s.y * sc.y > 5) return; let par = m.parent; while (par) { if (par.name === 'v163' || par.name === 'v138-undercroft' || (par.userData && par.userData.seat)) return; par = par.parent; }
      list.push(m); });
    if (list.length >= 3) { list.forEach(m => { m.visible = false; }); if (keep) spots.push({ e, n, ry: 0.05 }); else out.removed += list.length; out.hidden.push([tag, list.length]); } };
  kill(-490.5, 452, 6.2, 'v65 single-decker', true);
  /* v65 also merges by colour: collapse the parked single-decker vertices (2.6 × 11.25 m, up to ~3.2 m) and swap in the GLB */
  let m65 = 0; S.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) return;
    let par = m.parent; while (par) { if (par.name === 'v138-undercroft' || par.name === 'v163' || par.name === 'v181-static-buses') return; par = par.parent; }
    const pos = m.geometry.attributes.position, v = new V(); m.updateMatrixWorld(true); const inside = i => { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); return Math.abs(v.x + 490.5) < 1.7 && Math.abs(-v.z - 452) < 6.0 && v.y > -0.5 && v.y < 3.6; };
    let hit = 0; for (let i = 0; i < pos.count; i++) if (inside(i)) hit++; if (hit < 8 || hit > pos.count * 0.5) return;
    for (let i = 0; i < pos.count; i++) if (inside(i)) pos.setXYZ(i, pos.getX(i), -50, pos.getZ(i)); pos.needsUpdate = true; m.geometry.computeBoundingSphere(); m65 += hit; });
  if (m65) { out.hidden.push(['v65 single-decker (merged)', m65]); if (!spots.some(q => q.e === -490.5)) spots.push({ e: -490.5, n: 452, ry: 0.05 }); }
  kill(-224.5, 2638, 6.2, 'v69 red Beatty Road bus', false);
  /* v69 merges its boxes by colour, so the Beatty Road red bus (e-224.5 n2638, 2.6 × 10.85 m, up to ~4.3 m) is collapsed vertex by vertex */
  let merged = 0; S.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) return;
    if (m.parent && m.parent.name === 'v181-static-buses') return; const pos = m.geometry.attributes.position; const v = new V(); m.updateMatrixWorld(true);
    let hit = 0; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (Math.abs(v.x + 224.5) < 1.7 && Math.abs(-v.z - 2638) < 5.9 && v.y > -0.5 && v.y < 4.8) hit++; }
    if (hit < 8 || hit > pos.count * 0.5) return; /* never collapse a big merged mesh wholesale */
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (Math.abs(v.x + 224.5) < 1.7 && Math.abs(-v.z - 2638) < 5.9 && v.y > -0.5 && v.y < 4.8) pos.setXYZ(i, pos.getX(i), -50, pos.getZ(i)); }
    pos.needsUpdate = true; m.geometry.computeBoundingSphere(); merged += hit; });
  if (merged) { out.hidden.push(['v69 red Beatty Road bus (merged)', merged]); out.removed += merged; }
  if (!spots.length) return;
  /* procedural fallback bus (same box style as the old blocks, plain), swapped for the GLB once it has drawn */
  const grp = new T.Group(); grp.name = 'v181-static-buses'; S.add(grp);
  const mkProc = deck => { const g = new T.Group(), M = c => new T.MeshLambertMaterial({ color: c });
    const add = (c, w, h, d, y) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.y = y; g.add(m); };
    add(0x5b2a86, 2.55, deck ? 3.9 : 2.6, 11.0, deck ? 2.25 : 1.6); add(0x1b2430, 2.6, 0.85, 10.2, 2.15); if (deck) add(0x1b2430, 2.6, 0.85, 10.2, 3.6); return g; };
  /* v190: exclude Market Gates stationary parked buses (-494.5 / -490.5, 452) so only real circulating 3D buses use the station */
  const filteredSpots = spots.filter(s => !(Math.abs(s.n - 452) < 12 && s.e > -505 && s.e < -480));
  const placed = filteredSpots.map(s => { const g = new T.Group(), proc = mkProc(s.e === -494.5); if (window.IE_V188 === false) g.add(proc); else { proc.visible = false; g.visible = false; } const p = warp(s.e, s.n); g.position.set(p.x, 0, p.z); g.rotation.y = s.ry; grp.add(g); return { g, proc, s }; });
  out.placed = placed.length;
  import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().load('/assets/models/city-bus.glb', gl => {
    const src = gl.scene; let n = 0; src.traverse(c => { if (c.isMesh) n++; }); const L = new T.Box3().setFromObject(src).getSize(new V()).length();
    if (!n || !(L > 2 && L < 80)) { out.glb = 'invalid, procedural kept'; return; }
    const R = window.__fx181R; const pend = [];
    for (const q of placed) { const c = src.clone(true); c.traverse(o => { o.frustumCulled = false; }); q.g.add(c); if (window.IE_V188 !== false) { q.proc.visible = false; q.g.visible = true; out.swapped.push([q.s.e, q.s.n]); } else pend.push({ q, c, drawn: 0, t0: performance.now() }); }
    const tick = () => { for (let i = pend.length - 1; i >= 0; i--) { const P = pend[i];
        if (!P.hooked) { P.hooked = true; P.c.traverse(m => { if (m.isMesh) { const pa = m.onAfterRender; m.onAfterRender = function () { P.drawn++; if (pa) pa.apply(this, arguments); }; } }); continue; }
        if (P.drawn >= 2) { P.q.proc.visible = false; out.swapped.push([P.q.s.e, P.q.s.n]); pend.splice(i, 1); }
        else if (performance.now() - P.t0 > 8000) { P.q.g.remove(P.c); P.q.proc.visible = true; out.glb = 'not drawn, procedural kept'; pend.splice(i, 1); } }
      if (pend.length) requestAnimationFrame(tick); };
    tick();
  }, undefined, () => { out.glb = 'load failed, procedural kept'; })).catch(() => { out.glb = 'loader failed, procedural kept'; });
}

function beattyRedBus(T, S, info) {
  const V = T.Vector3; let merged = 0;
  S.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) return; let par = m, ok = false; while (par) { if (par.name === 'v69') ok = true; par = par.parent; } if (!ok) return;
    const pos = m.geometry.attributes.position, v = new V(); m.updateMatrixWorld(true);
    const inside = i => { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); return Math.abs(v.x + 224.5) < 1.7 && Math.abs(-v.z - 2638) < 5.9 && v.y > -0.5 && v.y < 4.8; };
    let hit = 0; for (let i = 0; i < pos.count; i++) if (inside(i)) hit++; if (hit < 8) return;
    for (let i = 0; i < pos.count; i++) if (inside(i)) pos.setXYZ(i, pos.getX(i), -50, pos.getZ(i)); pos.needsUpdate = true; m.geometry.computeBoundingSphere(); merged += hit; });
  if (merged) { info.static.beatty = merged; info.static.hidden.push(['v69 red Beatty Road bus (merged, retry)', merged]); }
}
function deviceUI(info) {
  const touch = () => document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches;
  const st = document.createElement('style'); st.id = 'v181-ui';
  st.textContent = `
  .wtrain-menu{max-height:min(60dvh,420px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
  .v181x{display:block;position:sticky;top:0;float:right;min-width:44px;min-height:44px;margin:0 0 2px 6px;border-radius:10px;border:1px solid #00e5ff;background:#04141a;color:#e8fbff;font:700 22px/1 system-ui;z-index:2}
  #v181hud{position:fixed;z-index:95;right:calc(.5rem + env(safe-area-inset-right));top:calc(222px + env(safe-area-inset-top));min-width:44px;min-height:44px;border-radius:10px;border:1px solid #00ff9d;background:rgba(4,16,12,.85);color:#dffff0;font:700 12px system-ui}
  body.v181-hudoff .hud,body.v181-hudoff .wpanel,body.v181-hudoff #minimap,body.v181-hudoff .wtrain,body.v181-hudoff .wchips,body.v181-hudoff #wxhud,body.v181-hudoff .wcredits,body.v181-hudoff #v66op,body.v181-hudoff .wpresence,body.v181-hudoff .wsoc,body.v181-hudoff #wlite{visibility:hidden!important}`;
  document.head.appendChild(st);
  /* STOPS menu: tap-sized × and Esc */
  const closeStops = () => { const m = document.querySelector('.wtrain-menu'); if (m && !m.hidden) { const b = document.querySelector('.tstops'); if (b) b.click(); else m.hidden = true; return true; } return false; };
  const dress = () => { const m = document.querySelector('.wtrain-menu'); if (!m || m.hidden || m.querySelector('.v181x')) return; const x = document.createElement('button'); x.type = 'button'; x.className = 'v181x'; x.setAttribute('aria-label', 'Close stops'); x.textContent = '×';
    x.addEventListener('click', e => { e.stopPropagation(); closeStops(); }); m.insertBefore(x, m.firstChild); };
  new MutationObserver(dress).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  /* HUD show / hide */
  const hb = document.createElement('button'); hb.type = 'button'; hb.id = 'v181hud'; hb.textContent = 'HUD'; hb.setAttribute('aria-pressed', 'false');
  hb.addEventListener('click', e => { e.stopPropagation(); const off = document.body.classList.toggle('v181-hudoff'); hb.setAttribute('aria-pressed', String(off)); hb.textContent = off ? 'HUD ✕' : 'HUD'; });
  hb.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(hb);
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; closeStops(); });
  /* hints: touch wording on touch devices */
  const fixHints = () => { if (!touch()) return;
    document.querySelectorAll('button').forEach(b => { const t = b.textContent; if (/\(F\)|F \/ tap/.test(t)) b.textContent = t.replace(/\s*\(F\)/, '  (tap)').replace('F / tap', 'tap'); });
    document.querySelectorAll('#v81g').forEach(el => { if (el.childNodes.length === 1 && /\[F\]/.test(el.textContent)) el.textContent = el.textContent.replace('[F]', '[tap]'); });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const hits = [];
    while ((n = w.nextNode())) if (/press F\b/.test(n.nodeValue)) hits.push(n); hits.forEach(n => { n.nodeValue = n.nodeValue.replace(/press F\b/g, 'tap'); }); };
  setInterval(fixHints, 1500); info.ui = true;
}
