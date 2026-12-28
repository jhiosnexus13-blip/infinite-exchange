/* v182: dress the flyable airfield craft and the river boats with checked GLBs.
   Kill switch IE_V182=false. Procedural meshes stay until a GLB has real geometry.
   Plane and light helicopter replace the v157 visuals and stay flyable (the group still moves).
   Small boats replace the v80 box hulls. The people in those boats stay.
   The 30 m tug is added only where fx.waterHit already says the Yare is wide enough.
   Not placed: Norfolk wherry, steam drifter, Shannon/Trent lifeboat (no free GLB),
   and the wind-farm crew boat (the Outer Harbour is not in this model). */
export function initV182({ T, S, warp, fx }) {
  const info = { dressed: [], boats: 0 };
  window.__fx182 = info;
  if (window.IE_V182 === false) { info.off = true; return { info, update() {} }; }
  const spins = [];
  let loaderP = null;
  const loader = () => (loaderP || (loaderP = import('three/addons/loaders/GLTFLoader.js').then(m => new m.GLTFLoader())));
  const load = url => loader().then(L => new Promise((res, rej) => L.load(url, g => res(g.scene), undefined, rej)));
  const sane = o => { let n = 0; o.traverse(c => { if (c.isMesh && c.geometry && c.geometry.attributes.position && c.geometry.attributes.position.count) n++; });
    const L = new T.Box3().setFromObject(o).getSize(new T.Vector3()).length(); return n > 0 && L > 2 && L < 80; };
  function seat(obj) {
    obj.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(obj);
    if (isFinite(box.min.y)) obj.position.y -= box.min.y;
    obj.traverse(c => { c.frustumCulled = false; c.userData.v182 = true; });
    return obj;
  }
  function hideProc(root) { root.traverse(c => { if (c.isMesh && !c.userData.v182) c.visible = false; }); }
  function dress(root, url, spinOf) {
    if (!root || root.userData.v182try) return;
    root.userData.v182try = true;
    load(url).then(src => {
      src.rotation.y = Math.PI; /* v157 noses point to local -Z. Facing of these files is UNCERTAIN. */
      if (!sane(src)) throw new Error('bad size');
      seat(src);
      root.add(src);
      hideProc(root);
      src.traverse(c => { const sp = spinOf(c.name || ''); if (sp) spins.push([c, sp[0], sp[1]]); });
      info.dressed.push(root.name);
    }).catch(e => { root.userData.v182try = false; info.err = (info.err ? info.err + '; ' : '') + root.name + ' ' + e; });
  }
  const urls = ['/assets/models/v182-fishing-boat.glb', '/assets/models/v182-speedboat.glb', '/assets/models/v182-rescue-boat.glb'];
  let boatTry = false;
  function dressBoats() {
    if (boatTry) return;
    const npc = S.getObjectByName('v80-npc');
    if (!npc) return;
    const hulls = [];
    npc.traverse(o => { if (o.isMesh && o.scale && o.scale.z > 4 && o.scale.z < 4.5 && o.scale.x > 1.4 && o.scale.x < 1.8) hulls.push(o); });
    if (!hulls.length) return;
    boatTry = true;
    hulls.slice(0, urls.length).forEach((hull, i) => {
      load(urls[i]).then(src => {
        src.rotation.y = Math.PI;
        if (!sane(src)) throw new Error('bad size');
        seat(src);
        src.position.y -= 0.15; /* sit a little in the water. Waterline is UNCERTAIN. */
        hull.parent.add(src);
        hull.visible = false;
        info.boats++;
      }).catch(e => { info.err = (info.err ? info.err + '; ' : '') + 'boat ' + e; });
    });
  }
  let tugTry = false;
  function placeTug() {
    if (tugTry || !fx.waterHit) return;
    const H = fx.waterHit;
    let spot = null;
    for (const [e0, n0] of [[-967, 300], [-975, 420], [-960, 180], [-940, 973]]) {
      for (let d = 0; d < 200 && !spot; d += 6) for (const s of [1, -1]) {
        const e = e0 + s * d;
        if (H(e, n0) && H(e, n0 + 20) && H(e, n0 - 20) && H(e + 8, n0) && H(e - 8, n0)) spot = [e, n0];
      }
    }
    if (!spot) return;
    tugTry = true;
    load('/assets/models/v182-harbour-tug.glb').then(src => {
      src.rotation.y = Math.PI;
      if (!sane(src)) throw new Error('bad size');
      seat(src);
      const p = warp(spot[0], spot[1]);
      const g = new T.Group(); g.name = 'v182-tug'; g.position.set(p.x, 0.1, p.z); g.add(src); S.add(g);
      info.tug = spot;
    }).catch(e => { tugTry = false; info.err = (info.err ? info.err + '; ' : '') + 'tug ' + e; });
  }
  let wait = 0, retryAcc = 0;
  return { info, update(t, dt) {
    wait += dt || 0; retryAcc += dt || 0;
    if (wait < 40 || retryAcc >= 2.0) {
      if (retryAcc >= 2.0) retryAcc = 0;
      const plane = S.getObjectByName('v157-plane'), heli = S.getObjectByName('v157-heli');
      dress(plane, '/assets/models/v182-light-plane.glb', name => /propeller/i.test(name) ? ['z', 40] : null);
      dress(heli, '/assets/models/v182-light-heli.glb', name => /main[ _-]?rotor/i.test(name) ? ['y', 30] : /tail[ _-]?rotor/i.test(name) ? ['x', 50] : null);
      if (wait > 2) { dressBoats(); placeTug(); }
    }
    for (const [o, ax, w] of spins) o.rotation[ax] += w * (dt || 0);
  } };
}
