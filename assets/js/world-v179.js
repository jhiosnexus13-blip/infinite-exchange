/* v179 (1Bot V2): seat fixed-height street furniture on the real ground.
   v178's OS Newtown outlines and any v130 fill/signs were built at absolute y; this moves each one
   by the DTM ground height (window.__groundParts.__terr) under it, once, after they exist. Merged meshes shift per vertex,
   single meshes by position, instanced posts per instance. Kill switch: window.IE_V179=false (also turns off the v179 single-roof, lite-bus and Jellicoe-marking changes). */
export function initV179({ T, S, fx }) {
  const info = { seated: 0, groups: [] }; window.__fx179 = info;
  if (/[?&]dbg=1/.test(location.search)) Object.defineProperty(info, 'S', { value: S, enumerable: false }); /* debug only */
  const G = ['v178-newtown', 'v130-fill', 'v130-signs']; /* v178 already grounds the v141 plates, posts and the 23 Sturdee graffiti */
  const v = new T.Vector3(), m4 = new T.Matrix4();
  const seat = (o, terr) => {
    if (o.userData.v178seat) return; o.userData.v178seat = true;
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); o.localToWorld(v); const d = terr(v.x, v.z) || 0; m4.elements[13] += d; o.setMatrixAt(i, m4); }
      o.instanceMatrix.needsUpdate = true; info.seated++; return;
    }
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    if (g.boundingSphere.radius > 25 && !o.parent.userData.v178merged) {
      /* merged batch (many plates/houses in one buffer): shift each vertex by the ground under it */
      if (g.userData && g.userData.v178) return; g.userData = g.userData || {}; g.userData.v178 = true;
      const p = g.attributes.position; o.updateMatrixWorld(true);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); p.setY(i, p.getY(i) + (terr(v.x, v.z) || 0)); }
      p.needsUpdate = true; g.computeBoundingSphere(); info.seated++; return;
    }
    o.getWorldPosition(v); o.position.y += terr(v.x, v.z) || 0; info.seated++;
  };
  let done = false, t0 = null, pass = 0;
  return { info, update(t) {
    if (done) return; if (t0 == null) t0 = t;
    const gq = window.__groundParts, terr = (fx && fx.earth && fx.earth.heightAt) ? ((x, z) => { const h = fx.earth.heightAt(x, z); return (h > -8 && h < 30) ? h : 0; }) : (gq && gq.__terr); if (!terr || t - t0 < (pass ? 30 : 12)) return;
    if (++pass >= 2) done = true; /* second pass at 30 s catches late-built plates */
    for (const name of G) { const g = S.getObjectByName(name); if (!g) continue; info.groups.push(name); g.updateMatrixWorld(true);
      const list = []; g.traverse(o => { if (o !== g && (o.isMesh || o.isInstancedMesh)) list.push(o); });
      for (const o of list) { try { seat(o, (x, z) => terr(x, z)); } catch (e) { info.err = String(e); } } }
  } };
}
