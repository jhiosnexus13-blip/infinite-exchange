/* v174: realism pass — real-scale vinish.dev City Bus GLB (CC BY 4.0), 
   ambientCG PBR normals/roughness on roads, grass texture on greens.
   Bus pathing, seat logic, Wherry, viewpoint, murals stay exactly as before.
   IE_V174=false removes the bus swap and texture upgrades. */
export async function initV174({ T, S, warp, fx, P }) {
  const info = { done: false, bus: false, roads: false, grass: false };
  window.__fx174 = info;
  if (window.IE_V174 === false) { info.off = true; return { info, update() {} }; }

  const loadTex = (url, srgb = true) => {
    const t = new T.TextureLoader().load(url);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = srgb ? T.SRGBColorSpace : T.LinearSRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  // Upgrade roads with full PBR (normals + roughness) if v121 meshes exist
  const upgradeRoads = () => {
    const road = S.getObjectByName('v121-carriageway');
    const pave = S.getObjectByName('v121-pavement');
    if (!road || !pave) return false;
    const uvOf = (geo, scale) => {
      const pos = geo.attributes.position; if (!pos) return;
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = pos.getX(i) / scale;
        uv[i * 2 + 1] = pos.getZ(i) / scale;
      }
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    };
    try {
      uvOf(road.geometry, 8);
      uvOf(pave.geometry, 5);
      const aColor = loadTex('/assets/textures/cc0/asphalt-color.jpg');
      const aNorm = loadTex('/assets/textures/cc0/asphalt-normal.jpg', false);
      const aRough = loadTex('/assets/textures/cc0/asphalt-rough.jpg', false);
      const cColor = loadTex('/assets/textures/cc0/concrete-color.jpg');
      const cNorm = loadTex('/assets/textures/cc0/concrete-normal.jpg', false);
      const cRough = loadTex('/assets/textures/cc0/concrete-rough.jpg', false);
      road.material = new T.MeshStandardMaterial({
        color: 0x464a50, map: aColor, normalMap: aNorm, roughnessMap: aRough,
        roughness: 0.92, metalness: 0.0, envMapIntensity: 0.10, side: T.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6
      });
      pave.material = new T.MeshStandardMaterial({
        color: 0x98948b, map: cColor, normalMap: cNorm, roughnessMap: cRough,
        roughness: 0.95, metalness: 0, envMapIntensity: 0.08, side: T.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
      });
      info.roads = true;
      return true;
    } catch (e) { info.roadErr = String(e); return false; }
  };

  // Soft grass on named greens if present
  const upgradeGrass = () => {
    let n = 0;
    S.traverse(o => {
      if (o.name && /green|pitch|turf|park|dune|marram/i.test(o.name) && o.material && o.geometry) {
        try {
          const gColor = loadTex('/assets/textures/cc0/grass-color.jpg');
          const gNorm = loadTex('/assets/textures/cc0/grass-normal.jpg', false);
          const gRough = loadTex('/assets/textures/cc0/grass-rough.jpg', false);
          gColor.repeat.set(4, 4);
          o.material = new T.MeshStandardMaterial({
            map: gColor, normalMap: gNorm, roughnessMap: gRough,
            roughness: 0.88, metalness: 0
          });
          n++;
        } catch (_) {}
      }
    });
    info.grass = n;
    return n > 0;
  };

  // Swap procedural buses for the real-scale GLB
  const swapBuses = async () => {
    /* v175 owns the real buses (city + open-top) and the correct forward axis. */
    if (window.IE_V175 !== false) { info.bus = 'handed to v175'; return Promise.resolve(false); }
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();
    return new Promise((resolve) => {
      loader.load('/assets/models/city-bus.glb', (gltf) => {
        const template = gltf.scene;
        // Model is ~12.17 m long, 2.98 wide, 3.19 high. Orient so +Z is forward if needed.
        // Typical GLB buses face +Z or +X; we will correct yaw per instance if required.
        template.traverse(c => {
          if (c.isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
            if (c.material) c.material.roughness = Math.min(c.material.roughness || 0.6, 0.85);
          }
        });
        // Approximate seat position inside (driver side rear of cab / first passenger row)
        const seatLocal = new T.Vector3(0.7, 1.15, 3.8); // tweak after visual check

        const v163 = S.getObjectByName('v163');
        if (!v163) { info.busErr = 'no v163 group'; resolve(false); return; }

        let swapped = 0;
        v163.children.forEach(child => {
          if (child.userData && child.userData.seat) {
            // This is a bus group. Clear old boxes and add clone of real model.
            while (child.children.length) child.remove(child.children[0]);
            const clone = template.clone(true);
            // Scale slightly if needed (model is already real-world metres)
            clone.scale.set(1, 1, 1);
            // Rotate so the long axis aligns with the group's forward (assume group faces +Z)
            clone.rotation.y = Math.PI; // common for models that face -Z
            child.add(clone);
            child.userData.seat = seatLocal.clone();
            child.userData.realBus = true;
            swapped++;
          }
        });
        info.bus = swapped;
        info.busSrc = 'vinish.dev City Bus (CC BY 4.0)';
        resolve(swapped > 0);
      }, undefined, (err) => { info.busErr = String(err); resolve(false); });
    });
  };

  // Run upgrades after a short delay so other modules have built the meshes
  setTimeout(() => {
    upgradeRoads();
    upgradeGrass();
    swapBuses().then(() => { info.done = true; });
  }, 1800);

  return {
    info,
    update() {}
  };
}
