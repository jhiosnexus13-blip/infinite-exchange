/* v181 (1Bot V2): vehicles visible and in step on phone and desktop. Kill switch window.IE_V181=false.
   Every 1.5 s, for each v163 bus and the v163 DMU:
   - frustumCulled=false on the vehicle and everything under it (a moving, scaled GLB clone can carry a stale bounding sphere and get culled),
     and bounding spheres recomputed once after scale;
   - if a swapped GLB has no visible mesh or a broken size, fall back to the procedural vehicle (kept by v175 since v181).
   Also: v175 only accepts a GLB with real meshes, and reads the graphics level before v116 sets it so buses and train get the same choice.
   Barnard Bridge: moved onto OSM way 36856986 in world-v115-bridges.js / world-v131.js / world-v163.js (IE_V181 gates).
   Airfield jump: a map stop next to the v157 helicopter (OSM helipad 200291206), so the heli and plane are one tap away. */
export function initV181({ T, S, warp, fx }) {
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
          else if (o.userData.v175proc) { o.remove(glb); for (const c of o.userData.v175proc) o.add(c); o.userData.realBusV175 = false; o.userData.v181fallback = true; info.fallback++; }
        }
      }
      prepRoot(o); info.checked++;
    });
    const dmu = S.getObjectByName('v163-dmu');
    if (dmu) {
      if (dmu.userData.realTrainV175 && !dmu.userData.v181ok) {
        const cars = dmu.children.filter(c => c.visible);
        if (cars.length && cars.every(okModel)) { dmu.userData.v181ok = true; dmu.userData.v181 = false; }
        else { dmu.children.forEach(c => { c.visible = !c.isGroup || !c.scale || c.scale.x === 1; }); info.fallback++; dmu.userData.v181ok = true; }
      }
      prepRoot(dmu);
    }
  };
  let last = -9;
  return { info, update(t) { if (t - last < 1.5) return; last = t; try { check(); } catch (e) { info.err = String(e); } } };
}
